import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface EmausPhoto3DProps {
  imageSrc?: string;
}

/**
 * Interactive Three.js 3D stylized presentation of the Emaús brotherhood photograph:
 * - Natural 4:3 portrait plane with custom warm golden vignette & subtle sunset sheen shader
 * - Sculpted metallic 24k gold 3D bevel frame crowned with a small luminous golden cross
 * - Ascending golden stardust embers echoing the glowing EMAUS letters
 * - Gentle breathing levitation + interactive 3D tilt parallax on mouse/touch move
 */
export const EmausPhoto3D: React.FC<EmausPhoto3DProps> = ({
  imageSrc = '/images/emaus-hermanos.jpeg',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth || 480;
    const height = el.clientHeight || 310;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0.05, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    el.appendChild(renderer.domElement);

    // Lighting for sculpted golden 3D frame
    const ambient = new THREE.AmbientLight('#ffe8c2', 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff2cc', 2.4);
    keyLight.position.set(4, 6, 8);
    scene.add(keyLight);

    const warmRim = new THREE.PointLight('#fb923c', 16, 18, 1.5);
    warmRim.position.set(-4, -2, 3);
    scene.add(warmRim);

    const topGoldLight = new THREE.PointLight('#fde047', 12, 16, 1.5);
    topGoldLight.position.set(0, 4, 4);
    scene.add(topGoldLight);

    // Procedural radial glow sprite texture
    const makeGlowTex = () => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d')!;
      const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
      g.addColorStop(0, 'rgba(255, 250, 220, 1)');
      g.addColorStop(0.35, 'rgba(251, 191, 36, 0.6)');
      g.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      const t = new THREE.CanvasTexture(c);
      t.needsUpdate = true;
      return t;
    };
    const glowTex = makeGlowTex();

    // Soft warm sunrise aura behind the 3D frame
    const backAura = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#f59e0b',
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    backAura.scale.set(7.8, 5.8, 1);
    backAura.position.set(0, 0, -0.7);
    scene.add(backAura);

    // Root frame group
    const frameGroup = new THREE.Group();
    scene.add(frameGroup);

    // Exact 4:3 proportions matching 1600x1200 image
    const photoW = 4.08;
    const photoH = 3.06;

    // Custom GLSL Shader for subtle warm golden vignette & gentle moving light sheen over the crisp photo
    const textureLoader = new THREE.TextureLoader();
    const photoTex = textureLoader.load(imageSrc);
    photoTex.colorSpace = THREE.SRGBColorSpace;
    photoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const photoUniforms = {
      uMap: { value: photoTex },
      uTime: { value: 0 },
    };

    const photoMat = new THREE.ShaderMaterial({
      uniforms: photoUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          // Subtle graceful convex curvature for 3D gallery depth
          vec3 pos = position;
          float distFromCenter = length(uv - 0.5);
          pos.z += (0.25 - distFromCenter * distFromCenter) * 0.16;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uTime;
        varying vec2 vUv;

        void main() {
          vec4 tex = texture2D(uMap, vUv);
          vec3 color = tex.rgb;

          // Subtle warm golden hour color harmony (keeps faces natural and bright)
          color = mix(color, color * vec3(1.04, 1.01, 0.96), 0.35);

          // Soft warm vignette around outer corners
          float edgeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
          float edgeY = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
          float vignette = mix(0.76, 1.0, edgeX * edgeY);
          color *= vignette;

          // Delicate diagonal golden light sheen sweeping gently every ~7 seconds
          float sweepPos = mod(uTime * 0.24, 2.6) - 0.8;
          float diag = vUv.x * 0.75 + vUv.y * 0.5;
          float sheen = exp(-pow((diag - sweepPos) * 7.5, 2.0)) * 0.16;
          color += vec3(1.0, 0.88, 0.62) * sheen;

          // Inner fine golden border highlight
          float borderDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
          float innerGlow = (1.0 - smoothstep(0.0, 0.025, borderDist)) * 0.28;
          color += vec3(0.98, 0.78, 0.35) * innerGlow;

          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });

    const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(photoW, photoH, 24, 18), photoMat);
    photoPlane.position.z = 0.04;
    frameGroup.add(photoPlane);

    // Sculpted 3D Metallic Gold Frame
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#f2c14e',
      metalness: 0.9,
      roughness: 0.2,
      emissive: '#784408',
      emissiveIntensity: 0.22,
    });

    const brightGoldMat = new THREE.MeshStandardMaterial({
      color: '#ffe599',
      metalness: 0.95,
      roughness: 0.14,
      emissive: '#b4690e',
      emissiveIntensity: 0.3,
    });

    const backPlate = new THREE.Mesh(
      new THREE.BoxGeometry(photoW + 0.16, photoH + 0.16, 0.12),
      new THREE.MeshStandardMaterial({ color: '#1b1424', metalness: 0.5, roughness: 0.5 })
    );
    backPlate.position.z = -0.05;
    frameGroup.add(backPlate);

    const barThick = 0.11;
    const barDepth = 0.18;
    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(photoW + barThick * 2, barThick, barDepth),
      goldMat
    );
    topBar.position.set(0, photoH / 2 + barThick / 2, 0.02);

    const bottomBar = new THREE.Mesh(
      new THREE.BoxGeometry(photoW + barThick * 2, barThick, barDepth),
      goldMat
    );
    bottomBar.position.set(0, -(photoH / 2 + barThick / 2), 0.02);

    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, photoH, barDepth), goldMat);
    leftBar.position.set(-(photoW / 2 + barThick / 2), 0, 0.02);

    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, photoH, barDepth), goldMat);
    rightBar.position.set(photoW / 2 + barThick / 2, 0, 0.02);

    frameGroup.add(topBar, bottomBar, leftBar, rightBar);

    // 4 Golden corner jewel accents
    const cornerGeo = new THREE.OctahedronGeometry(0.095, 0);
    const cornerCoords: Array<[number, number]> = [
      [-photoW / 2 - barThick / 2, photoH / 2 + barThick / 2],
      [photoW / 2 + barThick / 2, photoH / 2 + barThick / 2],
      [-photoW / 2 - barThick / 2, -(photoH / 2 + barThick / 2)],
      [photoW / 2 + barThick / 2, -(photoH / 2 + barThick / 2)],
    ];
    cornerCoords.forEach(([cx, cy]) => {
      const jewel = new THREE.Mesh(cornerGeo, brightGoldMat);
      jewel.position.set(cx, cy, 0.12);
      frameGroup.add(jewel);
    });

    // Small sacred golden cross crowning the top center of the frame
    const crossGroup = new THREE.Group();
    crossGroup.position.set(0, photoH / 2 + barThick + 0.18, 0.08);
    const cv = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.36, 0.045), brightGoldMat);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.045), brightGoldMat);
    ch.position.y = 0.06;
    crossGroup.add(cv, ch);
    frameGroup.add(crossGroup);

    // Floating warm golden embers / stardust around the portrait
    const particleCount = 70;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 6.8;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.8;
      positions[i * 3 + 2] = (Math.random() - 0.35) * 1.8;
      speeds[i] = 0.14 + Math.random() * 0.22;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.16,
      map: glowTex,
      color: '#fde68a',
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Interactive tilt tracking (mouse / touch)
    const targetTilt = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      targetTilt.y = THREE.MathUtils.clamp(nx * 0.18, -0.2, 0.2);
      targetTilt.x = THREE.MathUtils.clamp(ny * 0.12, -0.14, 0.14);
    };
    const onPointerLeave = () => {
      targetTilt.x = 0;
      targetTilt.y = 0;
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      const w = el.clientWidth || 480;
      const h = el.clientHeight || 310;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let disposed = false;

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      photoUniforms.uTime.value = t;

      // Gentle levitation + smooth 3D tilt parallax
      frameGroup.position.y = Math.sin(t * 0.9) * 0.055;
      const idleRotY = Math.sin(t * 0.55) * 0.07;
      const idleRotX = Math.cos(t * 0.45) * 0.025;
      frameGroup.rotation.y = THREE.MathUtils.lerp(
        frameGroup.rotation.y,
        idleRotY + targetTilt.y,
        dt * 4.5
      );
      frameGroup.rotation.x = THREE.MathUtils.lerp(
        frameGroup.rotation.x,
        idleRotX + targetTilt.x,
        dt * 4.5
      );

      // Drift warm stardust upward
      const posAttr = dust.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) + dt * speeds[i];
        if (y > 2.4) y = -2.4;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      photoTex.dispose();
      glowTex.dispose();
      photoMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [imageSrc]);

  return (
    <div
      ref={containerRef}
      className="w-full aspect-[4/3] max-h-[300px] sm:max-h-[340px] rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing"
      aria-label="Fotografía 3D estilizada con hermanos de Emaús"
    />
  );
};

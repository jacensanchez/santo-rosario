import * as THREE from 'three';

export interface AnimatedEmblemHandle {
  group: THREE.Group;
  glowSprite: THREE.Sprite;
  update: (elapsed: number) => void;
}

/**
 * Builds a sculptural 3D Sacred Heart of Jesus in Flames (Sagrado Corazón de Jesús)
 * for the "Camino de Emaús" theme (Luke 24:32 — "¿No ardía nuestro corazón?"):
 * - Beveled 3D ruby-crimson heart with golden filigree rim
 * - Braided golden crown of thorns wrapping diagonally around the heart
 * - Multi-layered animated 3D flames rising organically from the heart
 * - Radiant golden cross emerging from the flame
 * - 16 glory rays & gentle rhythmic heartbeat animation
 */
export function createSacredHeartEmblem(glowTexture: THREE.Texture): AnimatedEmblemHandle {
  const group = new THREE.Group();
  const heartGroup = new THREE.Group();
  group.add(heartGroup);

  // --- MATERIALS ---
  const heartMat = new THREE.MeshPhysicalMaterial({
    color: '#b91c34',
    emissive: '#991b1b',
    emissiveIntensity: 0.72,
    metalness: 0.18,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 0.95,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#fde08d',
    emissive: '#f59e0b',
    emissiveIntensity: 0.65,
    metalness: 0.92,
    roughness: 0.16,
  });

  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: '#fb7185',
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const flameMidMat = new THREE.MeshBasicMaterial({
    color: '#fb923c',
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const flameCoreMat = new THREE.MeshBasicMaterial({
    color: '#fef08a',
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const rayMat = new THREE.MeshBasicMaterial({
    color: '#fde08d',
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // --- 1. RADIANT BACKLIGHT AURA & GLORY RAYS ---
  const spriteMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: '#fb923c',
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowSprite = new THREE.Sprite(spriteMat);
  glowSprite.scale.set(6.4, 6.4, 1);
  glowSprite.position.set(0, 0.1, -0.45);
  group.add(glowSprite);

  // Inner bright fire aura right behind the flames
  const fireHaloMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: '#fde047',
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fireHalo = new THREE.Sprite(fireHaloMat);
  fireHalo.scale.set(2.8, 3.0, 1);
  fireHalo.position.set(0, 0.9, -0.15);
  group.add(fireHalo);

  // 16 alternating Glory Rays radiating around the Sacred Heart
  const raysGroup = new THREE.Group();
  raysGroup.position.set(0, -0.05, -0.35);
  const rayGeo = new THREE.ConeGeometry(0.045, 1.0, 4);
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const dist = isMajor ? 1.62 : 1.44;
    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, 0);
    ray.rotation.z = angle - Math.PI / 2;
    ray.scale.set(isMajor ? 1.1 : 0.72, isMajor ? 1.15 : 0.68, 1);
    raysGroup.add(ray);
  }
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.014, 10, 80), rayMat);
  raysGroup.add(outerRing);
  group.add(raysGroup);

  // --- 2. SCULPTED 3D HEART GEOMETRY ---
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -1.12);
  // Right sweeping curve up to top lobe & central cleft
  heartShape.bezierCurveTo(0.28, -0.84, 0.96, -0.36, 0.96, 0.16);
  heartShape.bezierCurveTo(0.96, 0.64, 0.48, 0.82, 0.0, 0.42);
  // Left top lobe & sweeping curve back to tip
  heartShape.bezierCurveTo(-0.48, 0.82, -0.96, 0.64, -0.96, 0.16);
  heartShape.bezierCurveTo(-0.96, -0.36, -0.28, -0.84, 0, -1.12);

  const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelSegments: 8,
    steps: 2,
    bevelSize: 0.16,
    bevelThickness: 0.18,
    curveSegments: 36,
  });
  // Center extrusion depth cleanly around z = 0
  heartGeo.translate(0, -0.1, -0.17);

  const heartMesh = new THREE.Mesh(heartGeo, heartMat);
  heartGroup.add(heartMesh);

  // Delicate golden calligraphic outline tracing the Sacred Heart front edge
  const outlinePts = heartShape.getPoints(64).map((p) => new THREE.Vector3(p.x, p.y - 0.1, 0.22));
  const outlineCurve = new THREE.CatmullRomCurve3(outlinePts, true);
  const outlineTube = new THREE.Mesh(
    new THREE.TubeGeometry(outlineCurve, 80, 0.024, 8, true),
    goldMat
  );
  heartGroup.add(outlineTube);

  // --- 3. GOLDEN CROWN OF THORNS WRAPPING DIAGONALLY ---
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, -0.18, 0);
  crownGroup.rotation.z = -0.24;
  crownGroup.rotation.x = 0.22;

  const band1 = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.032, 10, 56), goldMat);
  band1.scale.set(1.06, 0.34, 0.52);
  const band2 = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.022, 10, 56), goldMat);
  band2.scale.set(1.04, 0.3, 0.54);
  band2.rotation.z = 0.09;
  crownGroup.add(band1, band2);

  // Delicate thorns around the front half of the braided crown
  const thornGeo = new THREE.ConeGeometry(0.028, 0.22, 5);
  for (let i = 0; i < 10; i++) {
    const a = -0.35 + (i / 9) * (Math.PI + 0.7);
    const tx = Math.cos(a) * 0.99;
    const ty = Math.sin(a) * 0.31;
    const tz = Math.sin(a) * 0.5;
    if (tz < -0.15) continue;
    const thorn = new THREE.Mesh(thornGeo, goldMat);
    thorn.position.set(tx, ty, tz);
    thorn.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.85;
    thorn.rotation.x = 0.45;
    crownGroup.add(thorn);
  }
  heartGroup.add(crownGroup);

  // --- 4. MULTI-LAYERED ANIMATED 3D FLAMES RISING FROM THE HEART ---
  interface FlameTongue {
    mesh: THREE.Mesh;
    baseY: number;
    baseScaleY: number;
    baseRotZ: number;
    phase: number;
    speed: number;
  }

  const flames: FlameTongue[] = [];
  const flamesGroup = new THREE.Group();
  flamesGroup.position.set(0, 0.34, 0.02);

  // Create sculpted organic teardrop flame geometry using LatheGeometry
  const createFlameGeo = (height: number, radius: number): THREE.LatheGeometry => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(radius * 0.72, height * 0.14),
      new THREE.Vector2(radius, height * 0.34),
      new THREE.Vector2(radius * 0.68, height * 0.62),
      new THREE.Vector2(radius * 0.26, height * 0.86),
      new THREE.Vector2(0.001, height),
    ];
    return new THREE.LatheGeometry(pts, 14);
  };

  const flameSpecs = [
    // Center tall bright tongue
    { x: 0, y: 0.0, z: 0.02, h: 1.28, r: 0.32, rotZ: 0, mat: flameCoreMat, phase: 0, speed: 3.4 },
    // Mid-layer warm orange flames curving gently inward/outward
    { x: -0.22, y: -0.04, z: 0.0, h: 1.04, r: 0.27, rotZ: 0.16, mat: flameMidMat, phase: 1.1, speed: 3.9 },
    { x: 0.22, y: -0.04, z: 0.0, h: 1.02, r: 0.27, rotZ: -0.16, mat: flameMidMat, phase: 2.3, speed: 3.7 },
    // Outer crimson-orange dancing flames
    { x: -0.42, y: -0.1, z: -0.04, h: 0.82, r: 0.22, rotZ: 0.3, mat: flameOuterMat, phase: 0.7, speed: 4.3 },
    { x: 0.42, y: -0.1, z: -0.04, h: 0.82, r: 0.22, rotZ: -0.3, mat: flameOuterMat, phase: 3.1, speed: 4.1 },
    { x: -0.1, y: -0.02, z: 0.08, h: 0.72, r: 0.2, rotZ: 0.08, mat: flameCoreMat, phase: 1.9, speed: 4.6 },
    { x: 0.11, y: -0.02, z: 0.08, h: 0.7, r: 0.19, rotZ: -0.09, mat: flameCoreMat, phase: 4.2, speed: 4.4 },
  ];

  flameSpecs.forEach((s) => {
    const geo = createFlameGeo(s.h, s.r);
    const mesh = new THREE.Mesh(geo, s.mat);
    mesh.position.set(s.x, s.y, s.z);
    mesh.rotation.z = s.rotZ;
    flamesGroup.add(mesh);
    flames.push({
      mesh,
      baseY: s.y,
      baseScaleY: 1,
      baseRotZ: s.rotZ,
      phase: s.phase,
      speed: s.speed,
    });
  });

  // Rising golden embers above the flame
  interface EmberSpark {
    sprite: THREE.Sprite;
    phase: number;
    offsetX: number;
    speed: number;
  }
  const embers: EmberSpark[] = [];
  for (let i = 0; i < 8; i++) {
    const emMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: i % 2 === 0 ? '#fef08a' : '#fb923c',
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(emMat);
    sp.scale.set(0.18, 0.18, 1);
    flamesGroup.add(sp);
    embers.push({
      sprite: sp,
      phase: (i / 8) * Math.PI * 2,
      offsetX: (i - 3.5) * 0.14,
      speed: 0.55 + (i % 3) * 0.18,
    });
  }

  heartGroup.add(flamesGroup);

  // --- 5. RADIANT GOLDEN CROSS CROWNING THE FLAME ---
  const crossGroup = new THREE.Group();
  crossGroup.position.set(0, 1.56, 0.06);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.74, 0.055), goldMat);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.085, 0.055), goldMat);
  crossH.position.y = 0.13;
  crossGroup.add(crossV, crossH);
  heartGroup.add(crossGroup);

  // Slightly scale to fill the crown center gracefully
  group.scale.setScalar(1.06);

  return {
    group,
    glowSprite,
    update: (elapsed: number) => {
      // Gentle loving heartbeat (subtle double pulse every ~1.9 seconds)
      const beatCycle = (elapsed * 0.55) % 1;
      const beat1 = Math.exp(-Math.pow((beatCycle - 0.12) * 16, 2)) * 0.045;
      const beat2 = Math.exp(-Math.pow((beatCycle - 0.28) * 18, 2)) * 0.025;
      const pulse = 1 + beat1 + beat2;
      heartGroup.scale.setScalar(pulse);

      // Living flame flicker & graceful sway
      for (const f of flames) {
        const wave = Math.sin(elapsed * f.speed + f.phase);
        const wave2 = Math.cos(elapsed * (f.speed * 0.65) + f.phase * 1.4);
        f.mesh.scale.y = f.baseScaleY * (0.9 + wave * 0.13 + wave2 * 0.05);
        f.mesh.scale.x = 1 - wave * 0.06;
        f.mesh.rotation.z = f.baseRotZ + wave2 * 0.09;
        f.mesh.position.y = f.baseY + wave * 0.025;
      }

      // Rising glowing embers
      for (const e of embers) {
        const t = (elapsed * e.speed + e.phase) % 1;
        e.sprite.position.set(
          e.offsetX + Math.sin(elapsed * 2.2 + e.phase) * 0.12,
          0.35 + t * 1.45,
          0.08
        );
        const fade = Math.sin(t * Math.PI);
        (e.sprite.material as THREE.SpriteMaterial).opacity = fade * 0.85;
        const sc = 0.1 + fade * 0.14;
        e.sprite.scale.set(sc, sc, 1);
      }

      // Slow majestic halo rotation behind heart
      raysGroup.rotation.z = elapsed * 0.06;
      fireHalo.scale.setScalar(2.7 + Math.sin(elapsed * 4.2) * 0.22);
    },
  };
}

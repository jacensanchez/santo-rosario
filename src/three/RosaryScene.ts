import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { CameraMode, MysterySetId, RosaryMaterialId, ThemePalette } from '../types/rosary';
import { BeadLayoutNode, generateRosaryLayout, RosaryLayoutData } from './rosaryLayout';
import {
  createOliveWoodTexture,
  ROSARY_MATERIAL_PRESETS,
  RosaryMaterialPreset,
} from './rosaryMaterials';
import { AnimatedEmblemHandle, createSacredHeartEmblem } from './sacredHeartEmblem';
import { createVirginMaryEmblem } from './virginMaryEmblem';
import { createVotiveCandle, VotiveCandleHandle } from './votiveCandle';

interface BeadVisual {
  node: BeadLayoutNode;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  coreMaterial: THREE.MeshPhysicalMaterial;
  baseScale: number;
  currentScale: number;
}

interface BurstParticle {
  mesh: THREE.Sprite;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
  baseScale: number;
}

export interface RosarySceneCallbacks {
  onSelectBead?: (beadId: string) => void;
  onHoverBead?: (beadId: string | null, screenPos?: { x: number; y: number }) => void;
  onReady?: () => void;
}

/**
 * High-craft Three.js 3D Rosary Engine
 * - 5 artisanal PBR materials (Oro y Zafiro, Madera de Olivo, Perla Mariana, Cristal Amatista, Plata y Ónix)
 * - Real UnrealBloomPass post-processing with toggleable Eco / Power-Saver mode
 * - Floating 3D Sacred Emblem inside the crown tailored to each Mystery Set
 * - Spring-damper pendulum physics for organic, tactile inertia when advancing beads
 * - Smooth camera choreography (Focus vs Overview) + free OrbitControls & raycasting
 */
export class RosaryScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private callbacks: RosarySceneCallbacks;

  private layout: RosaryLayoutData;
  private rosaryRoot: THREE.Group;
  private beadVisuals = new Map<string, BeadVisual>();
  private hitMeshes: THREE.Object3D[] = [];

  // Shared metal & wood resources for live material switching
  private metalMat!: THREE.MeshStandardMaterial;
  private brightMetalMat!: THREE.MeshStandardMaterial;
  private crucifixInlayMat!: THREE.MeshStandardMaterial;
  private woodTexture: THREE.CanvasTexture;
  private activeMaterial: RosaryMaterialPreset = ROSARY_MATERIAL_PRESETS['oro-zafiro'];

  // Central 3D Sacred Emblem inside the crown (Sacred Heart in Flames for Emaús, Virgin Mary for others)
  private emblemRoot: THREE.Group;
  private activeEmblem: AnimatedEmblemHandle | null = null;
  private votiveCandle: VotiveCandleHandle;
  private currentMysterySetId: MysterySetId = 'gozosos';

  // Active highlights & lights
  private activeLight: THREE.PointLight;
  private activeHaloGroup: THREE.Group;
  private activeHaloRing1: THREE.Mesh;
  private activeHaloRing2: THREE.Mesh;
  private activeGlowSprite: THREE.Sprite;
  private ambientKeyLight: THREE.DirectionalLight;
  private rimLight: THREE.PointLight;

  // Ambient stardust & prayer bursts
  private stardustPoints!: THREE.Points;
  private burstParticles: BurstParticle[] = [];
  private glowTexture: THREE.Texture;

  // State
  private activeBeadId = 'crucifix';
  private completedBeadIds = new Set<string>();
  private hoveredBeadId: string | null = null;
  private cameraMode: CameraMode = 'focus';
  private bloomEnabled = false;
  private emblemEnabled = false;
  private pendulumEnabled = false;
  private emausMode = false;
  private candleVisible = false;
  private themePrimary = new THREE.Color('#f5c451');
  private themeAccent = new THREE.Color('#ff9e44');
  private themeGlow = new THREE.Color('#ffe394');
  private themeCompleted = new THREE.Color('#f6c343');
  private themeUnprayed = new THREE.Color('#2c3554');
  private targetBgColor = new THREE.Color('#090d1f');

  // Spring-damper pendulum physics for organic movement
  private swingAngle = new THREE.Vector3(0, 0, 0);
  private swingVelocity = new THREE.Vector3(0, 0, 0);

  // Camera transition targets
  private isCameraLerping = true;
  private desiredCamPos = new THREE.Vector3(0, -4.8, 7.5);
  private desiredTarget = new THREE.Vector3(0, -5.8, 0);
  private userIsDragging = false;
  private celebratingUntil = 0;

  // Raycasting
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2(-999, -999);
  private pointerDownPos = { x: 0, y: 0 };
  private lastDragX = 0;

  // Animation loop
  private rafId = 0;
  private clock = new THREE.Clock();
  private disposed = false;
  private hasSignaledReady = false;

  constructor(
    container: HTMLElement,
    palette: ThemePalette,
    initialMysterySetId: MysterySetId,
    initialMaterialId: RosaryMaterialId,
    initialBloom: boolean,
    initialEmblem: boolean,
    initialPendulum: boolean,
    callbacks: RosarySceneCallbacks = {}
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.currentMysterySetId = initialMysterySetId;
    this.activeMaterial = ROSARY_MATERIAL_PRESETS[initialMaterialId] ?? ROSARY_MATERIAL_PRESETS['oro-zafiro'];
    this.bloomEnabled = initialBloom;
    this.emblemEnabled = initialEmblem;
    this.pendulumEnabled = initialPendulum;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(palette.backgroundTop);
    this.scene.fog = new THREE.FogExp2(palette.backgroundTop, 0.02);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    this.camera.position.set(0, 1.0, 23.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // Post-processing Composer with UnrealBloomPass
    this.composer = new EffectComposer(this.renderer);
    this.composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.composer.setSize(width, height);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.46, // strength: rich ethereal glow without washing out detail
      0.55, // radius
      0.66  // threshold: only luminous gems, active bead, halo & sacred emblem bloom
    );
    const outputPass = new OutputPass();
    this.composer.addPass(renderPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(outputPass);

    // Procedural Cathedral Studio Environment Map
    this.setupEnvironment();

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.8;
    this.controls.maxDistance = 48;
    this.controls.rotateSpeed = 0.72;
    this.controls.addEventListener('start', () => {
      this.userIsDragging = true;
      this.isCameraLerping = false;
    });
    this.controls.addEventListener('end', () => {
      this.userIsDragging = false;
    });

    // Lights
    const hemi = new THREE.HemisphereLight('#d4e0ff', '#1c1430', 0.82);
    this.scene.add(hemi);

    this.ambientKeyLight = new THREE.DirectionalLight('#fff3da', 2.2);
    this.ambientKeyLight.position.set(8, 14, 12);
    this.scene.add(this.ambientKeyLight);

    this.rimLight = new THREE.PointLight('#60a5fa', 28, 38, 1.5);
    this.rimLight.position.set(-10, 6, -9);
    this.scene.add(this.rimLight);

    const warmBottomLight = new THREE.PointLight('#f59e0b', 15, 25, 1.6);
    warmBottomLight.position.set(4, -9, 6);
    this.scene.add(warmBottomLight);

    // Procedural textures
    this.glowTexture = this.createRadialGlowTexture();
    this.woodTexture = createOliveWoodTexture();

    // Root pivoted slightly near top of crown for realistic suspended-pendulum swing
    this.rosaryRoot = new THREE.Group();
    this.scene.add(this.rosaryRoot);

    this.layout = generateRosaryLayout();
    this.buildRosaryMeshes();

    // Central 3D Sacred Emblem floating gently in the heart of the 5-decade crown
    this.emblemRoot = new THREE.Group();
    this.emblemRoot.position.set(0, 2.75, -1.15);
    this.emblemRoot.visible = this.emblemEnabled;
    this.rosaryRoot.add(this.emblemRoot);
    this.buildSacredEmblem(initialMysterySetId);

    // 3D Votive Altar Candle beside the lower Rosary when active prayer intentions are lit
    this.votiveCandle = createVotiveCandle(this.glowTexture);
    this.votiveCandle.group.position.set(-3.1, -5.65, 0.35);
    this.votiveCandle.group.visible = false;
    this.scene.add(this.votiveCandle.group);

    // Active bead luminous halo & dynamic point light
    this.activeLight = new THREE.PointLight('#ffe394', 18, 9.0, 1.8);
    this.rosaryRoot.add(this.activeLight);

    this.activeHaloGroup = new THREE.Group();
    const ringGeo1 = new THREE.TorusGeometry(0.56, 0.019, 12, 64);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: '#ffe394',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.activeHaloRing1 = new THREE.Mesh(ringGeo1, ringMat1);

    const ringGeo2 = new THREE.TorusGeometry(0.73, 0.011, 10, 64);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.activeHaloRing2 = new THREE.Mesh(ringGeo2, ringMat2);
    this.activeHaloRing2.rotation.x = Math.PI / 3;

    const spriteMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: '#ffe394',
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.activeGlowSprite = new THREE.Sprite(spriteMat);
    this.activeGlowSprite.scale.set(2.35, 2.35, 1);

    this.activeHaloGroup.add(this.activeHaloRing1, this.activeHaloRing2, this.activeGlowSprite);
    this.rosaryRoot.add(this.activeHaloGroup);

    // Ambient celestial stardust
    this.buildStardust();

    // Apply initial theme & material
    this.setTheme(palette, initialMysterySetId);
    this.setMaterial(initialMaterialId);
    this.computeCameraTargets(true);

    // Event listeners
    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);

    this.animate();
  }

  private setupEnvironment(): void {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#090e20');

    const panels: Array<{ pos: [number, number, number]; scale: [number, number, number]; color: string }> = [
      { pos: [0, 12, 6], scale: [18, 6, 1], color: '#fff3d1' },
      { pos: [-12, 4, 4], scale: [8, 12, 1], color: '#7ab8ff' },
      { pos: [12, 2, 4], scale: [8, 12, 1], color: '#ffd180' },
      { pos: [0, -12, 2], scale: [14, 5, 1], color: '#4c3575' },
    ];

    panels.forEach((p) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide })
      );
      mesh.position.set(...p.pos);
      mesh.scale.set(...p.scale);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
    });

    const rt = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = rt.texture;
    pmrem.dispose();
  }

  private createRadialGlowTexture(): THREE.Texture {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.22, 'rgba(255, 240, 195, 0.72)');
    grad.addColorStop(0.55, 'rgba(255, 200, 110, 0.18)');
    grad.addColorStop(1, 'rgba(255, 180, 90, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  private buildRosaryMeshes(): void {
    this.metalMat = new THREE.MeshStandardMaterial({
      color: this.activeMaterial.metalColor,
      metalness: this.activeMaterial.metalness,
      roughness: this.activeMaterial.metalRoughness,
      envMapIntensity: 1.45,
    });

    this.brightMetalMat = new THREE.MeshStandardMaterial({
      color: this.activeMaterial.brightMetalColor,
      metalness: Math.min(1, this.activeMaterial.metalness + 0.03),
      roughness: Math.max(0.08, this.activeMaterial.metalRoughness - 0.05),
      envMapIntensity: 1.65,
    });

    this.crucifixInlayMat = new THREE.MeshStandardMaterial({
      color: this.activeMaterial.crucifixInlayColor,
      metalness: 0.65,
      roughness: 0.2,
      emissive: '#f5c451',
      emissiveIntensity: 0.38,
    });

    // Build metallic chain connectors
    const chainGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 8);
    const up = new THREE.Vector3(0, 1, 0);
    for (const seg of this.layout.chains) {
      const diff = new THREE.Vector3().subVectors(seg.to, seg.from);
      const len = diff.length();
      if (len < 0.05) continue;

      const mesh = new THREE.Mesh(chainGeo, this.metalMat);
      mesh.position.copy(seg.from).add(seg.to).multiplyScalar(0.5);
      mesh.scale.set(1, len, 1);
      mesh.quaternion.setFromUnitVectors(up, diff.clone().normalize());
      this.rosaryRoot.add(mesh);

      if (len > 0.78) {
        const link = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), this.brightMetalMat);
        link.position.copy(mesh.position);
        this.rosaryRoot.add(link);
      }
    }

    const smallSphereGeo = new THREE.SphereGeometry(0.225, 28, 24);
    const largeSphereGeo = new THREE.SphereGeometry(0.33, 32, 28);
    const smallCapGeo = new THREE.ConeGeometry(0.11, 0.09, 14);
    const largeCapGeo = new THREE.ConeGeometry(0.16, 0.12, 16);
    const largeBandGeo = new THREE.TorusGeometry(0.338, 0.024, 10, 32);

    for (const node of this.layout.nodes) {
      const group = new THREE.Group();
      group.position.copy(node.position);

      let coreMaterial: THREE.MeshPhysicalMaterial;
      let hitMesh: THREE.Mesh;

      if (node.kind === 'crucifix') {
        coreMaterial = new THREE.MeshPhysicalMaterial({
          color: this.activeMaterial.metalColor,
          metalness: this.activeMaterial.metalness,
          roughness: this.activeMaterial.metalRoughness,
          clearcoat: 0.75,
          clearcoatRoughness: 0.14,
          emissive: '#3d2807',
          emissiveIntensity: 0.28,
        });

        const vBeam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 0.13), coreMaterial);
        vBeam.position.y = 0.02;
        const hBeam = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 0.13), coreMaterial);
        hBeam.position.y = 0.34;
        const vInlay = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.32, 0.155), this.crucifixInlayMat);
        vInlay.position.y = 0.02;
        const hInlay = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.09, 0.155), this.crucifixInlayMat);
        hInlay.position.y = 0.34;

        const nimbus = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.024, 12, 36), this.brightMetalMat);
        nimbus.position.set(0, 0.34, -0.05);

        const topLoop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 20), this.brightMetalMat);
        topLoop.position.set(0, 0.83, 0);

        hitMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.9, 12, 12),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hitMesh.userData.beadId = node.id;

        group.add(vBeam, hBeam, vInlay, hInlay, nimbus, topLoop, hitMesh);
      } else if (node.kind === 'medallion') {
        coreMaterial = new THREE.MeshPhysicalMaterial({
          color: '#253257',
          metalness: 0.35,
          roughness: 0.14,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          emissive: '#111a33',
          emissiveIntensity: 0.3,
        });

        const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.075, 16, 40), this.brightMetalMat);
        bezel.scale.set(0.86, 1.08, 1.0);

        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.11, 36), coreMaterial);
        disc.rotation.x = Math.PI / 2;
        disc.scale.set(0.84, 1.0, 1.05);

        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.15), this.brightMetalMat);
        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.15), this.brightMetalMat);
        crossH.position.y = 0.06;

        hitMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.62, 12, 12),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hitMesh.userData.beadId = node.id;

        group.add(bezel, disc, crossV, crossH, hitMesh);
      } else {
        const isLarge = node.kind === 'large';
        coreMaterial = new THREE.MeshPhysicalMaterial({
          color: this.themeUnprayed.clone(),
          metalness: isLarge ? 0.36 : 0.24,
          roughness: 0.16,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          reflectivity: 0.95,
          ior: 1.52,
          thickness: 0.45,
          emissive: '#090e20',
          emissiveIntensity: 0.25,
        });

        const beadMesh = new THREE.Mesh(isLarge ? largeSphereGeo : smallSphereGeo, coreMaterial);
        beadMesh.userData.beadId = node.id;
        group.add(beadMesh);

        const orientGroup = new THREE.Group();
        orientGroup.quaternion.setFromUnitVectors(up, node.tangent.clone().normalize());

        const capOffset = isLarge ? 0.32 : 0.215;
        const capGeo = isLarge ? largeCapGeo : smallCapGeo;

        const capTop = new THREE.Mesh(capGeo, this.metalMat);
        capTop.position.y = capOffset;
        capTop.rotation.x = Math.PI;

        const capBottom = new THREE.Mesh(capGeo, this.metalMat);
        capBottom.position.y = -capOffset;

        orientGroup.add(capTop, capBottom);

        if (isLarge) {
          const band = new THREE.Mesh(largeBandGeo, this.brightMetalMat);
          band.rotation.x = Math.PI / 2;
          orientGroup.add(band);
        }

        group.add(orientGroup);

        hitMesh = new THREE.Mesh(
          new THREE.SphereGeometry(isLarge ? 0.46 : 0.34, 10, 10),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hitMesh.userData.beadId = node.id;
        group.add(hitMesh);
      }

      this.rosaryRoot.add(group);
      this.hitMeshes.push(hitMesh);
      this.beadVisuals.set(node.id, {
        node,
        group,
        hitMesh,
        coreMaterial,
        baseScale: 1,
        currentScale: 1,
      });
    }
  }

  /**
   * Builds the central 3D Sacred Emblem floating serenely inside the 5-decade crown:
   * - In "Camino de Emaús" theme: Sacred Heart of Jesus in Flames (Sagrado Corazón en Llamas)
   * - In all other themes (except Clásico): Stylized Virgin Mary silhouette in golden 3D strokes
   */
  private buildSacredEmblem(_setId: MysterySetId): void {
    while (this.emblemRoot.children.length > 0) {
      const child = this.emblemRoot.children[0];
      this.emblemRoot.remove(child);
    }

    if (this.emausMode) {
      this.activeEmblem = createSacredHeartEmblem(this.glowTexture);
      this.emblemRoot.add(this.activeEmblem.group);
      return;
    }

    this.activeEmblem = createVirginMaryEmblem(this.glowTexture, this.themePrimary);
    this.emblemRoot.add(this.activeEmblem.group);
  }

  private buildStardust(): void {
    const count = 280;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 24;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.25,
      map: this.glowTexture,
      color: '#ffe8ad',
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.stardustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.stardustPoints);
  }

  private spawnPrayerBurst(origin: THREE.Vector3, count = 14, spread = 1.0): void {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: i % 2 === 0 ? this.themeGlow.clone() : this.themePrimary.clone(),
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(origin).add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.25,
          (Math.random() - 0.5) * 0.25,
          (Math.random() - 0.5) * 0.25
        )
      );
      const baseScale = 0.22 + Math.random() * 0.34;
      sprite.scale.set(baseScale, baseScale, 1);

      const angle = Math.random() * Math.PI * 2;
      const speed = (0.45 + Math.random() * 1.15) * spread;
      const velocity = new THREE.Vector3(
        Math.cos(angle) * speed * 0.65,
        0.55 + Math.random() * 1.35 * spread,
        Math.sin(angle) * speed * 0.65
      );

      this.rosaryRoot.add(sprite);
      this.burstParticles.push({
        mesh: sprite,
        velocity,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.9,
        baseScale,
      });
    }
  }

  /** Imparts a subtle, tactile spring-pendulum impulse to the suspended Rosary when pendulum physics are active */
  public addPendulumImpulse(ix: number, iy: number, iz: number): void {
    if (!this.pendulumEnabled) return;
    this.swingVelocity.x = THREE.MathUtils.clamp(this.swingVelocity.x + ix, -1.1, 1.1);
    this.swingVelocity.y = THREE.MathUtils.clamp(this.swingVelocity.y + iy, -1.4, 1.4);
    this.swingVelocity.z = THREE.MathUtils.clamp(this.swingVelocity.z + iz, -0.8, 0.8);
  }

  public setTheme(palette: ThemePalette, mysterySetId?: MysterySetId): void {
    this.themePrimary.set(palette.primaryHex);
    this.themeAccent.set(palette.accentHex);
    this.themeGlow.set(palette.glowHex);
    this.themeCompleted.set(palette.completedBeadHex);
    this.themeUnprayed.set(palette.unprayedBeadHex);
    this.targetBgColor.set(palette.backgroundTop);

    this.activeLight.color.copy(this.themeGlow);
    (this.activeHaloRing1.material as THREE.MeshBasicMaterial).color.copy(this.themeGlow);
    (this.activeGlowSprite.material as THREE.SpriteMaterial).color.copy(this.themePrimary);
    this.rimLight.color.copy(this.themeAccent);

    const dustMat = this.stardustPoints.material as THREE.PointsMaterial;
    dustMat.color.copy(this.themeGlow);

    if (mysterySetId && mysterySetId !== this.currentMysterySetId) {
      this.currentMysterySetId = mysterySetId;
      this.addPendulumImpulse(0.08, 0.42, 0.05);
    }
    // Keep Virgin Mary's sacred gold intact while softly harmonizing her celestial backlight aura
    if (this.activeEmblem && !this.emausMode) {
      (this.activeEmblem.glowSprite.material as THREE.SpriteMaterial).color
        .copy(this.themePrimary)
        .lerp(new THREE.Color('#ffd87a'), 0.6);
    }

    this.refreshBeadMaterials();
  }

  public setMaterial(materialId: RosaryMaterialId): void {
    const preset = ROSARY_MATERIAL_PRESETS[materialId];
    if (!preset) return;
    this.activeMaterial = preset;

    // Update shared metallic hardware (chains, caps, mystery bands, medallion bezel)
    this.metalMat.color.set(preset.metalColor);
    this.metalMat.metalness = preset.metalness;
    this.metalMat.roughness = preset.metalRoughness;

    this.brightMetalMat.color.set(preset.brightMetalColor);
    this.brightMetalMat.metalness = Math.min(1, preset.metalness + 0.04);
    this.brightMetalMat.roughness = Math.max(0.08, preset.metalRoughness - 0.05);

    this.crucifixInlayMat.color.set(preset.crucifixInlayColor);
    this.crucifixInlayMat.emissive.copy(this.themePrimary);

    this.refreshBeadMaterials();
    this.addPendulumImpulse(0.05, 0.32, 0.03);
  }

  public setBloomEnabled(enabled: boolean): void {
    this.bloomEnabled = enabled;
  }

  public setEmblemEnabled(enabled: boolean): void {
    this.emblemEnabled = enabled;
    this.emblemRoot.visible = enabled;
  }

  public setEmausMode(enabled: boolean): void {
    if (this.emausMode === enabled) return;
    this.emausMode = enabled;
    this.buildSacredEmblem(this.currentMysterySetId);
  }

  public setCandleVisible(visible: boolean): void {
    this.candleVisible = visible;
    this.votiveCandle.group.visible = visible;
  }

  public triggerResurrectionGlow(): void {
    const center = new THREE.Vector3(0, 2.5, 0.2);
    this.spawnPrayerBurst(center, 28, 1.65);
    const crucifix = this.beadVisuals.get('crucifix');
    if (crucifix) this.spawnPrayerBurst(crucifix.node.position, 16, 1.25);
    const medallion = this.beadVisuals.get('medallion');
    if (medallion) this.spawnPrayerBurst(medallion.node.position, 16, 1.25);
    this.addPendulumImpulse(0.08, 0.55, 0.05);
  }

  public setPendulumEnabled(enabled: boolean): void {
    this.pendulumEnabled = enabled;
    if (!enabled) {
      this.swingAngle.set(0, 0, 0);
      this.swingVelocity.set(0, 0, 0);
    } else {
      this.addPendulumImpulse(0.06, 0.28, 0.04);
    }
  }

  public setProgress(activeBeadId: string, completedBeadIds: string[], animateBurst = false): void {
    const changed = this.activeBeadId !== activeBeadId;
    this.activeBeadId = activeBeadId;
    this.completedBeadIds = new Set(completedBeadIds);

    this.refreshBeadMaterials();

    const activeVisual = this.beadVisuals.get(activeBeadId);
    if (activeVisual) {
      if (animateBurst) {
        this.spawnPrayerBurst(
          activeVisual.node.position,
          activeVisual.node.kind === 'large' ? 24 : 12,
          1.0
        );
        // Gentle physical nudge in direction of the newly prayed bead
        const px = activeVisual.node.position.x;
        this.addPendulumImpulse(
          0.07,
          px >= 0 ? -0.22 : 0.22,
          px >= 0 ? -0.05 : 0.05
        );
      }
      if (changed) {
        this.computeCameraTargets(false);
      }
    }
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    this.computeCameraTargets(false);
  }

  public recenterCamera(): void {
    this.computeCameraTargets(false);
  }

  public triggerCelebration(): void {
    this.celebratingUntil = this.clock.getElapsedTime() + 6.5;
    this.cameraMode = 'overview';
    this.computeCameraTargets(false);
    this.addPendulumImpulse(0.12, 0.85, 0.06);

    const keyBeads = ['medallion', 'd1-of', 'd2-of', 'd3-of', 'd4-of', 'd5-of', 'crucifix'];
    keyBeads.forEach((id) => {
      const v = this.beadVisuals.get(id);
      if (v) this.spawnPrayerBurst(v.node.position, 18, 1.5);
    });
  }

  private refreshBeadMaterials(): void {
    const preset = this.activeMaterial;
    const unprayedBase = preset.beadUnprayedColor
      ? new THREE.Color(preset.beadUnprayedColor)
      : this.themeUnprayed;
    const completedBase = preset.beadCompletedTint
      ? new THREE.Color(preset.beadCompletedTint).lerp(this.themeCompleted, 0.42)
      : this.themeCompleted;

    this.beadVisuals.forEach((visual, id) => {
      const isActive = id === this.activeBeadId;
      const isCompleted = this.completedBeadIds.has(id);
      const mat = visual.coreMaterial;

      if (visual.node.kind === 'crucifix') {
        const wantMap = preset.useWoodGrain ? this.woodTexture : null;
        if (mat.map !== wantMap) {
          mat.map = wantMap;
          mat.needsUpdate = true;
        }
        mat.color.set(preset.useWoodGrain ? '#9e6b43' : isActive ? preset.brightMetalColor : preset.metalColor);
        mat.metalness = preset.useWoodGrain ? 0.08 : preset.metalness;
        mat.roughness = preset.useWoodGrain ? 0.46 : preset.metalRoughness;
        mat.emissive.copy(
          isActive ? this.themePrimary : isCompleted ? completedBase : new THREE.Color('#2a1c08')
        );
        mat.emissiveIntensity = isActive ? 0.82 : isCompleted ? 0.4 : 0.16;
        return;
      }

      if (visual.node.kind === 'medallion') {
        mat.color.copy(isActive || isCompleted ? completedBase : unprayedBase);
        mat.emissive.copy(
          isActive ? this.themeGlow : isCompleted ? this.themePrimary : new THREE.Color('#0c1428')
        );
        mat.emissiveIntensity = isActive ? 0.92 : isCompleted ? 0.48 : 0.2;
        return;
      }

      // Apply procedural wood grain map when Madera de Olivo is selected
      const wantBeadMap = preset.useWoodGrain ? this.woodTexture : null;
      if (mat.map !== wantBeadMap) {
        mat.map = wantBeadMap;
        mat.needsUpdate = true;
      }

      mat.clearcoat = preset.beadClearcoat;
      mat.iridescence = preset.beadIridescence;
      mat.transmission = isActive ? 0 : preset.beadTransmission;

      if (isActive) {
        mat.color.copy(this.themeGlow);
        mat.emissive.copy(this.themePrimary);
        mat.emissiveIntensity = 1.18;
        mat.metalness = Math.max(0.15, preset.beadMetalness);
        mat.roughness = Math.min(0.16, preset.beadRoughness);
      } else if (isCompleted) {
        mat.color.copy(completedBase);
        mat.emissive.copy(this.themeAccent);
        mat.emissiveIntensity = preset.useWoodGrain ? 0.42 : 0.56;
        mat.metalness = preset.beadMetalness;
        mat.roughness = preset.beadRoughness;
      } else {
        mat.color.copy(unprayedBase);
        mat.emissive.copy(unprayedBase).multiplyScalar(preset.useWoodGrain ? 0.22 : 0.4);
        mat.emissiveIntensity = preset.useWoodGrain ? 0.24 : 0.42;
        mat.metalness = preset.beadMetalness;
        mat.roughness = preset.beadRoughness;
      }
    });
  }

  private computeCameraTargets(immediate: boolean): void {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const isSideLayout = width >= 768;
    const isWideDesktop = width >= 1200;
    const isPortraitPhone = !isSideLayout && width / Math.max(height, 1) < 0.75;

    if (this.cameraMode === 'overview') {
      const xOffset = isWideDesktop ? 3.2 : isSideLayout ? 3.6 : 0;
      const yOffset = isSideLayout ? 0.35 : isPortraitPhone ? -5.6 : -3.55;
      const dist = isWideDesktop ? 23.5 : isSideLayout ? 25.5 : isPortraitPhone ? 41.5 : 33.5;
      this.desiredTarget.set(xOffset, yOffset, 0);
      this.desiredCamPos.set(xOffset * 0.72, yOffset + 0.4, dist);
    } else {
      const activeVisual = this.beadVisuals.get(this.activeBeadId);
      if (activeVisual) {
        const p = activeVisual.node.position;
        const xShift = isWideDesktop ? 1.7 : isSideLayout ? 1.95 : 0;
        const yShift = isSideLayout ? 0.0 : -1.7;
        this.desiredTarget.set(p.x + xShift, p.y + yShift, p.z);

        const camX = p.x * 0.72 + xShift + (p.x >= 0 ? 1.15 : -1.15);
        const camY = p.y + yShift + 0.55;
        const camZ = p.z + (isWideDesktop ? 7.2 : isSideLayout ? 8.0 : 8.9);
        this.desiredCamPos.set(camX, camY, camZ);
      }
    }

    if (immediate) {
      this.camera.position.copy(this.desiredCamPos);
      this.controls.target.copy(this.desiredTarget);
      this.controls.update();
    } else {
      this.isCameraLerping = true;
    }
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
    this.bloomPass.setSize(width, height);
    this.computeCameraTargets(false);
  };

  private updatePointerCoords(event: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerMove = (event: PointerEvent): void => {
    if (this.userIsDragging) {
      const dx = event.clientX - this.lastDragX;
      this.lastDragX = event.clientX;
      this.addPendulumImpulse(0, dx * 0.0022, -dx * 0.0008);
    }

    this.updatePointerCoords(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitMeshes, false);

    const newHoverId = hits.length > 0 ? (hits[0].object.userData.beadId as string) : null;
    if (newHoverId !== this.hoveredBeadId) {
      this.hoveredBeadId = newHoverId;
      this.renderer.domElement.style.cursor = newHoverId ? 'pointer' : 'grab';
      this.callbacks.onHoverBead?.(newHoverId, { x: event.clientX, y: event.clientY });
    } else if (newHoverId) {
      this.callbacks.onHoverBead?.(newHoverId, { x: event.clientX, y: event.clientY });
    }
  };

  private handlePointerDown = (event: PointerEvent): void => {
    this.pointerDownPos = { x: event.clientX, y: event.clientY };
    this.lastDragX = event.clientX;
  };

  private handlePointerUp = (event: PointerEvent): void => {
    const dx = event.clientX - this.pointerDownPos.x;
    const dy = event.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    this.updatePointerCoords(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitMeshes, false);
    if (hits.length > 0) {
      const beadId = hits[0].object.userData.beadId as string;
      this.callbacks.onSelectBead?.(beadId);
    }
  };

  private animate = (): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    // Smooth background color transition
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(this.targetBgColor, delta * 2.5);
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.copy(this.scene.background);
      }
    }

    // Spring-damper pendulum physics (only when enabled; otherwise calm classic levitation)
    if (this.pendulumEnabled) {
      const k = 7.5;
      const c = 3.1;
      const ax = -k * this.swingAngle.x - c * this.swingVelocity.x;
      const ay = -k * this.swingAngle.y - c * this.swingVelocity.y;
      const az = -k * this.swingAngle.z - c * this.swingVelocity.z;
      this.swingVelocity.x += ax * delta;
      this.swingVelocity.y += ay * delta;
      this.swingVelocity.z += az * delta;
      this.swingAngle.x += this.swingVelocity.x * delta;
      this.swingAngle.y += this.swingVelocity.y * delta;
      this.swingAngle.z += this.swingVelocity.z * delta;
    } else {
      this.swingAngle.lerp(new THREE.Vector3(0, 0, 0), delta * 6);
      this.swingVelocity.set(0, 0, 0);
    }

    // Gentle sacred levitation + optional pendulum inertia
    const isCelebrating = elapsed < this.celebratingUntil;
    this.rosaryRoot.position.y = Math.sin(elapsed * 0.72) * 0.13;
    if (isCelebrating) {
      this.rosaryRoot.rotation.y += delta * 0.55;
      this.rosaryRoot.rotation.x = this.swingAngle.x;
      this.rosaryRoot.rotation.z = this.swingAngle.z;
      if (Math.random() < 0.16) {
        const nodes = this.layout.nodes;
        const randomNode = nodes[Math.floor(Math.random() * nodes.length)];
        this.spawnPrayerBurst(randomNode.position, 3, 1.2);
      }
    } else if (this.pendulumEnabled) {
      const idleRotY = Math.sin(elapsed * 0.35) * 0.06;
      const idleRotZ = Math.cos(elapsed * 0.42) * 0.014;
      this.rosaryRoot.rotation.x = THREE.MathUtils.lerp(
        this.rosaryRoot.rotation.x,
        this.swingAngle.x,
        0.3
      );
      this.rosaryRoot.rotation.y = THREE.MathUtils.lerp(
        this.rosaryRoot.rotation.y,
        idleRotY + this.swingAngle.y,
        0.25
      );
      this.rosaryRoot.rotation.z = THREE.MathUtils.lerp(
        this.rosaryRoot.rotation.z,
        idleRotZ + this.swingAngle.z,
        0.3
      );
    } else {
      const targetRotY = Math.sin(elapsed * 0.35) * 0.07;
      this.rosaryRoot.rotation.x = THREE.MathUtils.lerp(this.rosaryRoot.rotation.x, 0, delta * 5);
      this.rosaryRoot.rotation.y = THREE.MathUtils.lerp(
        this.rosaryRoot.rotation.y,
        targetRotY,
        delta * 1.5
      );
      this.rosaryRoot.rotation.z = THREE.MathUtils.lerp(this.rosaryRoot.rotation.z, 0, delta * 5);
    }

    // Serene breathing, gentle 3D sway & per-emblem animations (flames/heartbeat or twinkling Marian stars)
    if (this.emblemEnabled) {
      this.emblemRoot.rotation.z = Math.sin(elapsed * 0.45) * 0.016;
      this.emblemRoot.rotation.y = Math.sin(elapsed * 0.5) * 0.18;
      const emblemScale = 1 + Math.sin(elapsed * 1.4) * 0.025;
      this.emblemRoot.scale.setScalar(emblemScale);
      this.activeEmblem?.update(elapsed);
    }

    // Animate 3D Votive Candle flame when lit for intentions
    if (this.candleVisible) {
      this.votiveCandle.update(elapsed);
    }

    // Animate active bead halo, light & scale pulses
    const activeVisual = this.beadVisuals.get(this.activeBeadId);
    if (activeVisual) {
      this.activeLight.position.copy(activeVisual.node.position).add(new THREE.Vector3(0, 0, 1.1));
      this.activeHaloGroup.position.copy(activeVisual.node.position);

      const haloScaleBase =
        activeVisual.node.kind === 'crucifix'
          ? 1.55
          : activeVisual.node.kind === 'medallion'
            ? 1.25
            : activeVisual.node.kind === 'large'
              ? 1.05
              : 0.78;

      const pulse = 1 + Math.sin(elapsed * 3.1) * 0.09;
      this.activeHaloGroup.scale.setScalar(haloScaleBase * pulse);
      this.activeHaloRing1.rotation.z = elapsed * 0.85;
      this.activeHaloRing1.rotation.x = Math.sin(elapsed * 0.9) * 0.45;
      this.activeHaloRing2.rotation.y = -elapsed * 1.05;
      this.activeLight.intensity = 16 + Math.sin(elapsed * 3.1) * 4;
    }

    // Smooth bead hover/active scaling
    this.beadVisuals.forEach((v, id) => {
      const isActive = id === this.activeBeadId;
      const isHovered = id === this.hoveredBeadId;
      const targetScale = isActive
        ? 1.18 + Math.sin(elapsed * 3.1) * 0.05
        : isHovered
          ? 1.16
          : 1.0;
      v.currentScale = THREE.MathUtils.lerp(v.currentScale, targetScale, delta * 9);
      v.group.scale.setScalar(v.currentScale);
    });

    // Drift celestial stardust gently upward
    const posAttr = this.stardustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      let y = posAttr.getY(i) + delta * (0.12 + (i % 5) * 0.03);
      if (y > 12) y = -12;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
    this.stardustPoints.rotation.y = elapsed * 0.025;

    // Update prayer burst particles
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const p = this.burstParticles[i];
      p.life += delta;
      if (p.life >= p.maxLife) {
        this.rosaryRoot.remove(p.mesh);
        (p.mesh.material as THREE.SpriteMaterial).dispose();
        this.burstParticles.splice(i, 1);
        continue;
      }
      const ratio = p.life / p.maxLife;
      p.mesh.position.addScaledVector(p.velocity, delta);
      p.velocity.multiplyScalar(0.975);
      const fade = Math.sin(ratio * Math.PI);
      (p.mesh.material as THREE.SpriteMaterial).opacity = fade * 0.9;
      const sc = p.baseScale * (1 + ratio * 0.6);
      p.mesh.scale.set(sc, sc, 1);
    }

    // Smooth camera choreography
    if (this.isCameraLerping && !this.userIsDragging) {
      const lerpFactor = 1 - Math.exp(-delta * 3.8);
      this.camera.position.lerp(this.desiredCamPos, lerpFactor);
      this.controls.target.lerp(this.desiredTarget, lerpFactor);

      if (
        this.camera.position.distanceTo(this.desiredCamPos) < 0.02 &&
        this.controls.target.distanceTo(this.desiredTarget) < 0.02
      ) {
        this.isCameraLerping = false;
      }
    }

    this.controls.update();

    if (this.bloomEnabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (!this.hasSignaledReady) {
      this.hasSignaledReady = true;
      this.callbacks.onReady?.();
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.controls.dispose();
    this.glowTexture.dispose();
    this.woodTexture.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

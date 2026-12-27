import * as THREE from 'three';
import { AnimatedEmblemHandle } from './sacredHeartEmblem';

/**
 * Designs a graceful, stylized, gallery-grade 3D Virgin Mary (Virgen María)
 * in luminous golden calligraphic strokes + soft ethereal silhouette fill:
 * - Tender, serene bowed-head Marian profile (immediately recognizable, classic sacred art)
 * - Sweeping S-curved veil & flowing mantle with inner golden drapery folds
 * - Delicate folded hands raised in prayer with soft rays of grace
 * - Subtle translucent golden-ivory silhouette backdrop so her form reads effortlessly in 3D
 * - Crown of 12 twinkling stars & slender crescent moon at her feet (Revelation 12:1)
 */
export function createVirginMaryEmblem(
  glowTexture: THREE.Texture,
  accentColor: THREE.Color
): AnimatedEmblemHandle {
  const group = new THREE.Group();

  // Primary luminous 24k sacred gold for master contour strokes
  const primaryGoldMat = new THREE.MeshStandardMaterial({
    color: '#ffe596',
    emissive: '#f5b83d',
    emissiveIntensity: 0.88,
    metalness: 0.9,
    roughness: 0.15,
    transparent: true,
    opacity: 0.96,
  });

  // Fine champagne gold for delicate inner veil folds, eyelash, and calligraphy details
  const fineGoldMat = new THREE.MeshStandardMaterial({
    color: '#fff4cf',
    emissive: '#f6c85f',
    emissiveIntensity: 0.72,
    metalness: 0.85,
    roughness: 0.18,
    transparent: true,
    opacity: 0.84,
  });

  // Soft translucent golden-ivory silhouette wash so Mary's figure is immediately legible against space
  const silhouetteFillMat = new THREE.MeshBasicMaterial({
    color: '#ffe8a8',
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Ethereal additive gold for mandorla oval, head halo, and rays of grace
  const haloMat = new THREE.MeshBasicMaterial({
    color: '#ffe8a6',
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const starMat = new THREE.MeshBasicMaterial({
    color: '#fff9e0',
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const addStroke = (
    points: Array<[number, number, number]>,
    radius: number,
    material: THREE.Material = primaryGoldMat,
    tubularSegments = 52,
    closed = false
  ) => {
    const vecs = points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(vecs, closed, 'centripetal', 0.5);
    const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, 8, closed);
    const mesh = new THREE.Mesh(geo, material);
    group.add(mesh);
  };

  // --- 1. HEAVENLY BACKLIGHT AURA ---
  const spriteMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: accentColor.clone().lerp(new THREE.Color('#ffd87a'), 0.62),
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowSprite = new THREE.Sprite(spriteMat);
  glowSprite.scale.set(6.2, 6.8, 1);
  glowSprite.position.set(0, 0.05, -0.4);
  group.add(glowSprite);

  // Soft radiant glow behind her head and praying hands
  const graceGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: '#ffebb3',
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  graceGlow.scale.set(2.4, 2.4, 1);
  graceGlow.position.set(0.05, 0.65, -0.14);
  group.add(graceGlow);

  // --- 2. TRANSLUCENT SILHOUETTE FILL (INSTANT RECOGNIZABILITY) ---
  // Smooth closed profile of the Virgin Mary (facing gently right in humble prayer)
  const silPoints: Array<[number, number]> = [
    [0.1, 1.3],     // top of forehead under veil
    [0.21, 1.15],   // brow
    [0.25, 1.07],   // upper bridge
    [0.33, 0.94],   // delicate nose tip
    [0.27, 0.89],   // under nose
    [0.29, 0.82],   // serene lips
    [0.24, 0.72],   // gentle chin
    [0.14, 0.62],   // neck front
    [0.36, 0.48],   // upper chest meeting praying hands
    [0.57, 0.56],   // fingertips raised in prayer
    [0.51, 0.32],   // outer palm
    [0.44, 0.16],   // wrist / front mantle
    [0.72, -0.35],  // sweeping right cloak
    [0.98, -1.04],  // lower right cloak
    [1.12, -1.42],  // right hem corner
    [0.55, -1.52],  // flowing hem wave
    [0.0, -1.45],   // center hem
    [-0.6, -1.53],  // left hem wave
    [-1.22, -1.42], // left hem corner
    [-1.08, -0.78], // sweeping left mantle
    [-0.86, -0.05], // left mid-mantle
    [-0.68, 0.62],  // left shoulder veil
    [-0.56, 1.12],  // back of head veil
    [-0.3, 1.44],   // crown arch back
    [-0.02, 1.48],  // top of veil
  ];

  const silCurve = new THREE.SplineCurve(silPoints.map(([x, y]) => new THREE.Vector2(x, y)));
  const silShape = new THREE.Shape(silCurve.getPoints(120));
  const silMesh = new THREE.Mesh(new THREE.ShapeGeometry(silShape), silhouetteFillMat);
  silMesh.position.z = -0.04;
  group.add(silMesh);

  // --- 3. DELICATE OUTER MANDORLA & RAYS OF GRACE ---
  const mandorlaPts: Array<[number, number, number]> = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    mandorlaPts.push([Math.cos(a) * 1.92, Math.sin(a) * 2.34, -0.2]);
  }
  addStroke(mandorlaPts, 0.013, haloMat, 72, true);

  // Subtle downward & outward golden rays of grace (Miraculous Medal inspiration)
  const rayAngles = [-2.55, -2.3, -2.05, -1.12, -0.84, -0.56, 0.25, 0.6, 2.52, 2.86];
  rayAngles.forEach((ang, idx) => {
    const r0 = 0.72;
    const r1 = idx % 2 === 0 ? 1.84 : 1.54;
    addStroke(
      [
        [Math.cos(ang) * r0, 0.2 + Math.sin(ang) * r0, -0.18],
        [Math.cos(ang) * ((r0 + r1) * 0.5), 0.2 + Math.sin(ang) * ((r0 + r1) * 0.5), -0.18],
        [Math.cos(ang) * r1, 0.2 + Math.sin(ang) * r1, -0.18],
      ],
      0.008,
      haloMat,
      10
    );
  });

  // --- 4. HEAD HALO & CROWN OF 12 TWINKLING STARS (Apocalipsis 12, 1) ---
  const headHalo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.014, 10, 64), fineGoldMat);
  headHalo.position.set(-0.08, 1.04, -0.1);
  group.add(headHalo);

  const stars: Array<{ group: THREE.Group; phase: number }> = [];
  const starCoreGeo = new THREE.OctahedronGeometry(0.044, 0);
  const starRayGeo = new THREE.OctahedronGeometry(0.08, 0);
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const angle = Math.PI * 0.06 + t * Math.PI * 0.92;
    const r = 0.94;
    const sx = -0.06 + Math.cos(angle) * r;
    const sy = 1.02 + Math.sin(angle) * r * 0.92;

    const sg = new THREE.Group();
    sg.position.set(sx, sy, -0.04);

    const core = new THREE.Mesh(starCoreGeo, starMat);
    const vSpk = new THREE.Mesh(starRayGeo, starMat);
    vSpk.scale.set(0.24, 1.45, 0.24);
    const hSpk = new THREE.Mesh(starRayGeo, starMat);
    hSpk.scale.set(1.45, 0.24, 0.24);
    sg.add(core, vSpk, hSpk);
    group.add(sg);
    stars.push({ group: sg, phase: i * 0.55 });
  }

  // --- 5. MASTER GOLDEN CALLIGRAPHIC SILHOUETTE ---
  // A. Graceful bowed-head Marian profile (forehead -> delicate nose -> serene lips -> chin -> slender neck)
  addStroke(
    [
      [0.11, 1.29, 0.07],
      [0.21, 1.15, 0.09],
      [0.25, 1.06, 0.1],
      [0.33, 0.94, 0.11],
      [0.27, 0.89, 0.1],
      [0.295, 0.825, 0.1],
      [0.245, 0.72, 0.1],
      [0.11, 0.62, 0.09],
      [0.04, 0.51, 0.08],
    ],
    0.025,
    primaryGoldMat,
    48
  );

  // Serene closed eye & gentle eyelash in humble contemplation
  addStroke(
    [
      [0.145, 1.015, 0.12],
      [0.195, 0.992, 0.125],
      [0.245, 1.005, 0.12],
    ],
    0.011,
    fineGoldMat,
    16
  );

  // Delicate hair wave peeking softly beneath the veil at temple
  addStroke(
    [
      [0.13, 1.25, 0.09],
      [0.03, 1.15, 0.1],
      [-0.03, 0.98, 0.09],
    ],
    0.013,
    fineGoldMat,
    18
  );

  // B. Inner Veil framing her cheek and flowing across her shoulder (iconic Marian curve)
  addStroke(
    [
      [0.12, 1.3, 0.06],
      [-0.02, 1.26, 0.08],
      [-0.14, 1.04, 0.09],
      [-0.16, 0.74, 0.1],
      [-0.04, 0.48, 0.11],
      [0.22, 0.34, 0.1],
    ],
    0.024,
    primaryGoldMat,
    42
  );

  // C. Grand Outer Sweeping Veil & Mantle (Crown -> Left flowing cloak -> Bottom hem)
  addStroke(
    [
      [0.12, 1.3, 0.04],
      [-0.04, 1.48, 0.03],
      [-0.32, 1.44, 0.02],
      [-0.56, 1.12, 0.02],
      [-0.68, 0.62, 0.02],
      [-0.86, -0.05, 0.0],
      [-1.08, -0.78, -0.02],
      [-1.22, -1.42, -0.03],
    ],
    0.033,
    primaryGoldMat,
    64
  );

  // D. Graceful Front Cloak flowing from beneath her praying hands down to right hem
  addStroke(
    [
      [0.44, 0.16, 0.05],
      [0.64, -0.22, 0.04],
      [0.86, -0.72, 0.01],
      [1.04, -1.18, -0.01],
      [1.12, -1.42, -0.03],
    ],
    0.031,
    primaryGoldMat,
    48
  );

  // E. Flowing Bottom Mantle Hem
  addStroke(
    [
      [-1.22, -1.42, -0.03],
      [-0.6, -1.53, 0.0],
      [0.0, -1.45, 0.02],
      [0.56, -1.52, 0.0],
      [1.12, -1.42, -0.03],
    ],
    0.025,
    primaryGoldMat,
    44
  );

  // --- 6. PRAYING HANDS IN GRACEFUL THREE-QUARTER PROFILE ---
  // Outer graceful hand & raised fingertips
  addStroke(
    [
      [0.16, 0.08, 0.11],
      [0.34, 0.14, 0.13],
      [0.48, 0.28, 0.14],
      [0.57, 0.56, 0.15],
    ],
    0.024,
    primaryGoldMat,
    32
  );
  // Inner hand contour curving gently back toward chest
  addStroke(
    [
      [0.57, 0.56, 0.15],
      [0.42, 0.44, 0.14],
      [0.28, 0.3, 0.13],
      [0.14, 0.23, 0.11],
    ],
    0.021,
    primaryGoldMat,
    28
  );
  // Delicate palm center line
  addStroke(
    [
      [0.24, 0.18, 0.14],
      [0.4, 0.34, 0.15],
      [0.55, 0.54, 0.15],
    ],
    0.011,
    fineGoldMat,
    18
  );
  // Flowing sleeve drape falling smoothly from her wrist
  addStroke(
    [
      [-0.46, 0.38, 0.07],
      [-0.36, 0.04, 0.09],
      [-0.1, -0.08, 0.11],
      [0.16, 0.08, 0.11],
    ],
    0.021,
    fineGoldMat,
    32
  );

  // --- 7. ELEGANT CALLIGRAPHIC MANTLE DRAPERY FOLDS ---
  addStroke(
    [
      [-0.56, 0.62, 0.05],
      [-0.54, -0.02, 0.06],
      [-0.32, -0.74, 0.05],
      [-0.08, -1.44, 0.02],
    ],
    0.018,
    fineGoldMat,
    40
  );
  addStroke(
    [
      [-0.16, -0.1, 0.08],
      [0.08, -0.62, 0.06],
      [0.42, -1.14, 0.03],
      [0.64, -1.5, 0.0],
    ],
    0.018,
    fineGoldMat,
    38
  );
  addStroke(
    [
      [-0.78, -0.24, 0.03],
      [-0.86, -0.84, 0.01],
      [-0.74, -1.5, -0.01],
    ],
    0.015,
    fineGoldMat,
    28
  );

  // --- 8. SLENDER GOLDEN CRESCENT MOON AT HER FEET (Apocalipsis 12, 1) ---
  addStroke(
    [
      [-0.98, -1.58, -0.02],
      [-0.5, -1.86, 0.0],
      [0.0, -1.96, 0.01],
      [0.5, -1.86, 0.0],
      [0.98, -1.58, -0.02],
    ],
    0.023,
    primaryGoldMat,
    36
  );
  addStroke(
    [
      [-0.98, -1.58, -0.02],
      [-0.48, -1.73, 0.0],
      [0.0, -1.8, 0.01],
      [0.48, -1.73, 0.0],
      [0.98, -1.58, -0.02],
    ],
    0.014,
    fineGoldMat,
    36
  );

  // Scale generously so Mary fills the center of the 5-decade crown with majestic grace
  group.scale.setScalar(1.06);

  return {
    group,
    glowSprite,
    update: (elapsed: number) => {
      // Gentle twinkling of the 12 Marian crown stars
      for (const s of stars) {
        const twinkle = 0.84 + Math.sin(elapsed * 2.4 + s.phase) * 0.22;
        s.group.scale.setScalar(twinkle);
      }
      graceGlow.scale.setScalar(2.35 + Math.sin(elapsed * 1.6) * 0.18);
    },
  };
}

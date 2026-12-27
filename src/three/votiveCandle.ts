import * as THREE from 'three';

export interface VotiveCandleHandle {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

/**
 * Builds a serene 3D Votive Altar Candle (Vela de Intención) that lights up beside the Rosary
 * whenever the user has active prayer intentions.
 */
export function createVotiveCandle(glowTexture: THREE.Texture): VotiveCandleHandle {
  const group = new THREE.Group();

  // Golden brass saucer / votive holder
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d9a441',
    metalness: 0.9,
    roughness: 0.24,
  });

  const holderBase = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.14, 24), brassMat);
  holderBase.position.y = -0.78;
  const holderRim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 10, 32), brassMat);
  holderRim.rotation.x = Math.PI / 2;
  holderRim.position.y = -0.71;

  // Warm ivory beeswax pillar with soft subsurface glow
  const waxMat = new THREE.MeshPhysicalMaterial({
    color: '#fff3d6',
    emissive: '#f59e0b',
    emissiveIntensity: 0.28,
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.25,
    transmission: 0.18,
    thickness: 0.5,
  });
  const waxBody = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 1.15, 24), waxMat);
  waxBody.position.y = -0.14;

  // Melted top cup rim
  const waxRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 10, 24), waxMat);
  waxRim.rotation.x = Math.PI / 2;
  waxRim.position.y = 0.43;

  // Delicate dark wick
  const wick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.016, 0.14, 8),
    new THREE.MeshBasicMaterial({ color: '#1f1612' })
  );
  wick.position.y = 0.5;

  // Sculpted organic 3D candle flame (outer amber + inner bright cream-gold)
  const makeFlameGeo = (h: number, r: number) =>
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.001, 0),
        new THREE.Vector2(r * 0.78, h * 0.18),
        new THREE.Vector2(r, h * 0.38),
        new THREE.Vector2(r * 0.55, h * 0.72),
        new THREE.Vector2(0.001, h),
      ],
      14
    );

  const outerFlame = new THREE.Mesh(
    makeFlameGeo(0.56, 0.135),
    new THREE.MeshBasicMaterial({
      color: '#fb923c',
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  outerFlame.position.y = 0.54;

  const innerFlame = new THREE.Mesh(
    makeFlameGeo(0.36, 0.075),
    new THREE.MeshBasicMaterial({
      color: '#fef9c3',
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  innerFlame.position.y = 0.56;

  // Warm soft candlelight halo sprite & point light
  const haloSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: '#fdba74',
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  haloSprite.scale.set(2.4, 2.4, 1);
  haloSprite.position.y = 0.78;

  const candleLight = new THREE.PointLight('#ffb74d', 8, 7.5, 1.8);
  candleLight.position.set(0, 0.85, 0.25);

  group.add(
    holderBase,
    holderRim,
    waxBody,
    waxRim,
    wick,
    outerFlame,
    innerFlame,
    haloSprite,
    candleLight
  );

  return {
    group,
    update: (elapsed: number) => {
      const flicker =
        Math.sin(elapsed * 5.8) * 0.08 +
        Math.cos(elapsed * 9.3) * 0.05 +
        Math.sin(elapsed * 3.1) * 0.04;
      outerFlame.scale.set(1 - flicker * 0.4, 1 + flicker, 1 - flicker * 0.4);
      outerFlame.rotation.z = Math.sin(elapsed * 4.4) * 0.09;
      innerFlame.scale.set(1, 1 + flicker * 0.8, 1);
      innerFlame.rotation.z = Math.sin(elapsed * 4.9 + 0.5) * 0.06;
      haloSprite.scale.setScalar(2.35 + flicker * 1.1);
      candleLight.intensity = 7.8 + flicker * 6.5;
    },
  };
}

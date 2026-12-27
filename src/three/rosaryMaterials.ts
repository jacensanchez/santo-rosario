import * as THREE from 'three';
import { RosaryMaterialId, RosaryThemeId } from '../types/rosary';

export interface RosaryThemePreset {
  id: RosaryThemeId;
  name: string;
  badge?: string;
  description: string;
  materialId: RosaryMaterialId;
  bloomEnabled: boolean;
  emblemEnabled: boolean;
  pendulumEnabled: boolean;
}

export const ROSARY_THEMES: Record<RosaryThemeId, RosaryThemePreset> = {
  clasico: {
    id: 'clasico',
    name: 'Clásico',
    badge: 'Original',
    description: 'Apariencia tradicional limpia en Oro y Zafiro, sin efectos adicionales.',
    materialId: 'oro-zafiro',
    bloomEnabled: false,
    emblemEnabled: false,
    pendulumEnabled: false,
  },
  emaus: {
    id: 'emaus',
    name: 'Camino de Emaús',
    badge: 'Lucas 24',
    description: 'Ámbar de atardecer, Sagrado Corazón de Jesús en llamas 3D, Bloom cálido y péndulo.',
    materialId: 'emaus-camino',
    bloomEnabled: true,
    emblemEnabled: true,
    pendulumEnabled: true,
  },
  'catedral-luminosa': {
    id: 'catedral-luminosa',
    name: 'Catedral Luminosa',
    badge: 'Virgen María 3D',
    description: 'Oro y Zafiro con la Virgen María en trazos dorados 3D, resplandor Bloom y péndulo.',
    materialId: 'oro-zafiro',
    bloomEnabled: true,
    emblemEnabled: true,
    pendulumEnabled: true,
  },
  'perla-mariana': {
    id: 'perla-mariana',
    name: 'Perla Mariana',
    description: 'Perlas blancas nacaradas, oro champán, Virgen María en trazos dorados y Bloom.',
    materialId: 'perla-mariana',
    bloomEnabled: true,
    emblemEnabled: true,
    pendulumEnabled: true,
  },
  'tierra-santa': {
    id: 'tierra-santa',
    name: 'Tierra Santa',
    description: 'Madera de olivo tallada, bronce cálido, Virgen María en trazos dorados y péndulo.',
    materialId: 'madera-olivo',
    bloomEnabled: false,
    emblemEnabled: true,
    pendulumEnabled: true,
  },
  'cristal-amatista': {
    id: 'cristal-amatista',
    name: 'Cristal Amatista',
    description: 'Gemas violetas traslúcidas, plata bruñida, Virgen María en trazos dorados y Bloom.',
    materialId: 'cristal-amatista',
    bloomEnabled: true,
    emblemEnabled: true,
    pendulumEnabled: true,
  },
  'plata-onix': {
    id: 'plata-onix',
    name: 'Plata y Ónix',
    description: 'Ónix nocturno espejado, plata fina, Virgen María en trazos dorados y Bloom.',
    materialId: 'plata-onix',
    bloomEnabled: true,
    emblemEnabled: true,
    pendulumEnabled: true,
  },
};

export const ROSARY_THEME_ORDER: RosaryThemeId[] = [
  'clasico',
  'emaus',
  'catedral-luminosa',
  'perla-mariana',
  'tierra-santa',
  'cristal-amatista',
  'plata-onix',
];

export interface RosaryMaterialPreset {
  id: RosaryMaterialId;
  name: string;
  subtitle: string;
  swatchPrimary: string;
  swatchMetal: string;
  metalColor: string;
  brightMetalColor: string;
  metalness: number;
  metalRoughness: number;
  beadUnprayedColor: string | null; // null = use active mystery theme's unprayed color
  beadCompletedTint: string | null; // null = use active mystery theme's completed color
  beadMetalness: number;
  beadRoughness: number;
  beadClearcoat: number;
  beadIridescence: number;
  beadTransmission: number;
  crucifixInlayColor: string;
  useWoodGrain?: boolean;
}

export const ROSARY_MATERIAL_PRESETS: Record<RosaryMaterialId, RosaryMaterialPreset> = {
  'oro-zafiro': {
    id: 'oro-zafiro',
    name: 'Oro y Zafiro',
    subtitle: 'Clásico celestial con reflejos dorados',
    swatchPrimary: '#28365e',
    swatchMetal: '#f5c451',
    metalColor: '#e5b85c',
    brightMetalColor: '#f7d682',
    metalness: 0.92,
    metalRoughness: 0.19,
    beadUnprayedColor: null,
    beadCompletedTint: null,
    beadMetalness: 0.28,
    beadRoughness: 0.16,
    beadClearcoat: 1.0,
    beadIridescence: 0.12,
    beadTransmission: 0,
    crucifixInlayColor: '#fff4cf',
  },
  'madera-olivo': {
    id: 'madera-olivo',
    name: 'Madera de Olivo',
    subtitle: 'Tallado artesanal estilo Tierra Santa',
    swatchPrimary: '#7c5333',
    swatchMetal: '#b98d52',
    metalColor: '#a97e46',
    brightMetalColor: '#cfa568',
    metalness: 0.82,
    metalRoughness: 0.34,
    beadUnprayedColor: '#6d472a',
    beadCompletedTint: '#d89b48',
    beadMetalness: 0.05,
    beadRoughness: 0.48,
    beadClearcoat: 0.35,
    beadIridescence: 0,
    beadTransmission: 0,
    crucifixInlayColor: '#e8c796',
    useWoodGrain: true,
  },
  'perla-mariana': {
    id: 'perla-mariana',
    name: 'Perla Mariana',
    subtitle: 'Nácar blanco iridiscente y oro champán',
    swatchPrimary: '#ede8dc',
    swatchMetal: '#eed39c',
    metalColor: '#e2c792',
    brightMetalColor: '#fae5ba',
    metalness: 0.9,
    metalRoughness: 0.16,
    beadUnprayedColor: '#d9dce8',
    beadCompletedTint: '#fff2cc',
    beadMetalness: 0.18,
    beadRoughness: 0.12,
    beadClearcoat: 1.0,
    beadIridescence: 0.85,
    beadTransmission: 0,
    crucifixInlayColor: '#ffffff',
  },
  'cristal-amatista': {
    id: 'cristal-amatista',
    name: 'Cristal Amatista',
    subtitle: 'Gema traslúcida violeta y plata bruñida',
    swatchPrimary: '#7c4dff',
    swatchMetal: '#cfd8e3',
    metalColor: '#bfc9d9',
    brightMetalColor: '#e6eef8',
    metalness: 0.95,
    metalRoughness: 0.15,
    beadUnprayedColor: '#4c2c7a',
    beadCompletedTint: '#c084fc',
    beadMetalness: 0.12,
    beadRoughness: 0.06,
    beadClearcoat: 1.0,
    beadIridescence: 0.45,
    beadTransmission: 0.55,
    crucifixInlayColor: '#f3e8ff',
  },
  'plata-onix': {
    id: 'plata-onix',
    name: 'Plata y Ónix',
    subtitle: 'Ónix nocturno pulido y plata fina',
    swatchPrimary: '#1a1e29',
    swatchMetal: '#dce4ef',
    metalColor: '#c3cddb',
    brightMetalColor: '#eef4fc',
    metalness: 0.96,
    metalRoughness: 0.13,
    beadUnprayedColor: '#171b26',
    beadCompletedTint: null,
    beadMetalness: 0.42,
    beadRoughness: 0.08,
    beadClearcoat: 1.0,
    beadIridescence: 0.2,
    beadTransmission: 0,
    crucifixInlayColor: '#e2ecfa',
  },
  'emaus-camino': {
    id: 'emaus-camino',
    name: 'Atardecer de Emaús',
    subtitle: 'Ámbar cálido, brasa dorada y oro antiguo',
    swatchPrimary: '#9a3412',
    swatchMetal: '#fbbf24',
    metalColor: '#e2a83e',
    brightMetalColor: '#fde68a',
    metalness: 0.92,
    metalRoughness: 0.2,
    beadUnprayedColor: '#592318',
    beadCompletedTint: '#fb923c',
    beadMetalness: 0.25,
    beadRoughness: 0.14,
    beadClearcoat: 1.0,
    beadIridescence: 0.35,
    beadTransmission: 0.18,
    crucifixInlayColor: '#fef3c7',
  },
};

export const ROSARY_MATERIAL_ORDER: RosaryMaterialId[] = [
  'oro-zafiro',
  'emaus-camino',
  'madera-olivo',
  'perla-mariana',
  'cristal-amatista',
  'plata-onix',
];

/**
 * Generates a warm organic olive-wood grain texture procedurally on an offscreen canvas.
 */
export function createOliveWoodTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, '#8a5d3b');
  baseGrad.addColorStop(0.5, '#6e4527');
  baseGrad.addColorStop(1, '#855835');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle flowing wood rings/veins
  for (let y = 0; y < h; y += 3) {
    ctx.beginPath();
    ctx.strokeStyle = y % 9 === 0 ? 'rgba(42, 22, 10, 0.34)' : 'rgba(218, 172, 118, 0.16)';
    ctx.lineWidth = y % 9 === 0 ? 1.8 : 1.1;
    for (let x = 0; x <= w; x += 8) {
      const wave =
        Math.sin(x * 0.045 + y * 0.06) * 5.5 +
        Math.cos(x * 0.02 - y * 0.03) * 3.0;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

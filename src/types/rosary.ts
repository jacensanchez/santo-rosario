export type MysterySetId = 'gozosos' | 'dolorosos' | 'gloriosos' | 'luminosos';

export type BeadKind =
  | 'crucifix'
  | 'large'
  | 'small'
  | 'medallion';

export type PrayerCategory =
  | 'opening'
  | 'creed'
  | 'our_father'
  | 'hail_mary'
  | 'glory_be'
  | 'mystery'
  | 'salve'
  | 'closing';

export interface MysteryInfo {
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  scripture: string;
  scriptureRef: string;
  fruit: string;
  reflection: string;
}

export interface ThemePalette {
  primaryHex: string;
  accentHex: string;
  glowHex: string;
  completedBeadHex: string;
  unprayedBeadHex: string;
  backgroundTop: string;
  backgroundBottom: string;
  badgeClasses: string;
  ringClasses: string;
  gradientButton: string;
}

export interface MysterySet {
  id: MysterySetId;
  name: string;
  shortName: string;
  daysLabel: string;
  daysOfWeek: number[]; // 0 = Sunday ... 6 = Saturday
  description: string;
  symbol: string;
  palette: ThemePalette;
  mysteries: MysteryInfo[];
}

export interface PrayerSection {
  role: 'guia' | 'respuesta' | 'todos' | 'meditacion';
  label: string;
  text: string;
}

export interface PrayerStep {
  index: number;
  beadId: string; // Maps to a physical 3D bead/element on the rosary
  beadKind: BeadKind;
  category: PrayerCategory;
  title: string;
  subtitle: string;
  decadeIndex: number | null; // 0 = intro, 1..5 = decades, 6 = closing
  hailMaryNumber: number | null; // 1..10 inside a decade, or 1..3 in intro
  mystery?: MysteryInfo;
  sections: PrayerSection[];
  spokenText: string;
  isMajorTransition?: boolean;
}

export interface IntentionItem {
  id: string;
  text: string;
  createdAt: number;
  offered: boolean;
}

export type CameraMode = 'focus' | 'overview';

export type RosaryMaterialId =
  | 'oro-zafiro'
  | 'madera-olivo'
  | 'perla-mariana'
  | 'cristal-amatista'
  | 'plata-onix'
  | 'emaus-camino';

export type RosaryThemeId =
  | 'clasico'
  | 'emaus'
  | 'catedral-luminosa'
  | 'perla-mariana'
  | 'tierra-santa'
  | 'cristal-amatista'
  | 'plata-onix';

export interface EmausProfile {
  enabled: boolean;
  communityLabel: string; // e.g., "R3 Hombres · Parroquia Santo Tomás de Villanueva"
}

export interface CustomMusicStation {
  id: string;
  label: string;
  url: string;
  videoId?: string;
  playlistId?: string;
  directAudioUrl?: string; // .mp3 / .m4a / .ogg / audio stream (native background playback)
}

export interface PrayerHistoryEntry {
  id: string;
  dateKey: string; // YYYY-MM-DD local date
  completedAt: number;
  mysterySetId: MysterySetId;
}

export type VoiceProvider = 'neural' | 'elevenlabs' | 'browser';
export type ElevenLabsModelId = 'eleven_flash_v2_5' | 'eleven_multilingual_v2';

export interface RosaryPreferences {
  soundEnabled: boolean;
  ambientEnabled: boolean;
  voiceEnabled: boolean;
  autoPrayEnabled: boolean;
  autoPrayDelaySec: number; // 2..10 seconds pause before starting & between prayers
  voiceProvider: VoiceProvider;
  neuralVoiceId: string;
  elevenLabsApiKey: string;
  elevenLabsVoiceId: string;
  elevenLabsModel: ElevenLabsModelId;
  voiceURI: string; // '' = auto-pick best local browser voice (offline fallback)
  voiceRate: number; // 0.75..1.15, default 0.90 (serene natural cadence)
  voicePitch: number; // 0.85..1.15, default 0.98
  hapticsEnabled: boolean;
  familyMode: boolean;
  candleEnabled: boolean;
  reminderEnabled: boolean;
  reminderTime: string; // HH:MM (24h), e.g. "20:00"
  musicVolume: number; // 0..100, default 22 (soft background below prayer voice)
  activeStationId: string; // 'default-emaus' or custom station id
  customStations: CustomMusicStation[];
  cameraMode: CameraMode;
  fontSize: 'normal' | 'large';
  themeId: RosaryThemeId;
  materialId: RosaryMaterialId;
  bloomEnabled: boolean;
  emblemEnabled: boolean;
  pendulumEnabled: boolean;
  emaus: EmausProfile;
}

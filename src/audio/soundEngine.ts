/**
 * Procedural Sacred Soundscape & Natural Neural Spanish Voice Service
 * Uses Web Audio API (no external audio assets required) + enhanced Web Speech API
 * with neural-voice ranking and contemplative phrase-by-phrase pacing.
 */

export interface RankedSpanishVoice {
  uri: string;
  name: string;
  cleanName: string;
  lang: string;
  regionLabel: string;
  qualityTier: 'natural' | 'high' | 'standard';
  qualityLabel: string;
  score: number;
  voice: SpeechSynthesisVoice;
}

export interface VoiceSettings {
  voiceURI: string; // '' = automatic best natural Spanish voice
  rate: number;
  pitch: number;
}

const REGION_MAP: Record<string, string> = {
  CO: 'Colombia',
  MX: 'México',
  ES: 'España',
  US: 'Latinoamérica (EE.UU.)',
  AR: 'Argentina',
  CL: 'Chile',
  PE: 'Perú',
  VE: 'Venezuela',
  EC: 'Ecuador',
  GT: 'Guatemala',
  CR: 'Costa Rica',
  PA: 'Panamá',
  UY: 'Uruguay',
  PY: 'Paraguay',
  BO: 'Bolivia',
  DO: 'Rep. Dominicana',
  PR: 'Puerto Rico',
  '419': 'Latinoamérica',
};

function getRegionLabel(lang: string): string {
  const parts = lang.replace('_', '-').split('-');
  if (parts.length < 2) return 'Español';
  const code = parts[1].toUpperCase();
  return REGION_MAP[code] ?? code;
}

function cleanVoiceDisplayName(name: string): string {
  return name
    .replace(/^Microsoft\s+/i, '')
    .replace(/\s+Online\s*\(Natural\)/i, '')
    .replace(/\s*\(Natural\)/i, '')
    .replace(/\s*-\s*Spanish.*$/i, '')
    .replace(/\s+Desktop$/i, '')
    .trim();
}

function scoreSpanishVoice(v: SpeechSynthesisVoice): {
  score: number;
  qualityTier: 'natural' | 'high' | 'standard';
  qualityLabel: string;
} {
  const name = v.name;
  const lower = name.toLowerCase();
  const lang = v.lang.toUpperCase();
  let score = 10;
  let qualityTier: 'natural' | 'high' | 'standard' = 'standard';
  let qualityLabel = 'Voz del sistema';

  // Tier 1: True Neural / Online Natural / Siri / Enhanced voices
  if (/(natural|neural|wavenet|chirp)/i.test(name)) {
    score += 120;
    qualityTier = 'natural';
    qualityLabel = 'Voz Natural IA';
  } else if (/(enhanced|premium|siri|eloquence)/i.test(name)) {
    score += 105;
    qualityTier = 'natural';
    qualityLabel = 'Voz Natural';
  } else if (/google/i.test(name)) {
    score += 85;
    qualityTier = 'high';
    qualityLabel = 'Alta Calidad';
  } else if (!v.localService) {
    score += 65;
    qualityTier = 'high';
    qualityLabel = 'Alta Calidad';
  }

  // Prefer warm, renowned Spanish neural voices (Salomé CO, Dalia MX, Gonzalo CO, Álvaro ES, Elena AR, Paloma US)
  if (/(salome|salomé|dalia|gonzalo|alvaro|álvaro|elena|paloma|jorge|paulina|mónica|monica|camila|lupe)/i.test(lower)) {
    score += 18;
  }

  // Regional warmth boost (LatAm / Colombia / Mexico / Neutral Spanish)
  if (lang.includes('CO')) score += 14;
  else if (lang.includes('MX') || lang.includes('US') || lang.includes('419')) score += 10;
  else if (lang.includes('ES')) score += 7;

  // Penalize legacy robotic SAPI5 desktop voices unless they are explicitly Natural/Online
  if (
    qualityTier === 'standard' &&
    /(helena|sabina|laura|pablo|raul|raúl)/i.test(lower) &&
    v.localService
  ) {
    score -= 35;
  }

  return { score, qualityTier, qualityLabel };
}

class RosarySoundEngine {
  private ctx: AudioContext | null = null;
  private ambientNodes: {
    gain: GainNode;
    oscillators: OscillatorNode[];
  } | null = null;
  private isAmbientRunning = false;
  private isSpeaking = false;
  private speechListeners = new Set<(speaking: boolean) => void>();
  private voiceListListeners = new Set<(voices: RankedSpanishVoice[]) => void>();
  private voiceSettings: VoiceSettings = {
    voiceURI: '',
    rate: 0.9,
    pitch: 0.98,
  };
  private speechSessionId = 0;
  private pauseTimer: number | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        const ranked = this.getSpanishVoices();
        this.voiceListListeners.forEach((fn) => fn(ranked));
      });
    }
  }

  public onSpeechStateChange(listener: (speaking: boolean) => void): () => void {
    this.speechListeners.add(listener);
    listener(this.isSpeaking);
    return () => {
      this.speechListeners.delete(listener);
    };
  }

  public onVoicesChanged(listener: (voices: RankedSpanishVoice[]) => void): () => void {
    this.voiceListListeners.add(listener);
    listener(this.getSpanishVoices());
    return () => {
      this.voiceListListeners.delete(listener);
    };
  }

  public setVoiceSettings(settings: Partial<VoiceSettings>): void {
    this.voiceSettings = { ...this.voiceSettings, ...settings };
  }

  public getSpanishVoices(): RankedSpanishVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    const all = window.speechSynthesis.getVoices();
    return all
      .filter((v) => v.lang.toLowerCase().startsWith('es'))
      .map((v) => {
        const { score, qualityTier, qualityLabel } = scoreSpanishVoice(v);
        return {
          uri: v.voiceURI,
          name: v.name,
          cleanName: cleanVoiceDisplayName(v.name) || v.name,
          lang: v.lang,
          regionLabel: getRegionLabel(v.lang),
          qualityTier,
          qualityLabel,
          score,
          voice: v,
        };
      })
      .sort((a, b) => b.score - a.score);
  }

  private resolveVoice(overrideURI?: string): SpeechSynthesisVoice | null {
    const ranked = this.getSpanishVoices();
    if (ranked.length === 0) return null;
    const desiredURI = overrideURI !== undefined ? overrideURI : this.voiceSettings.voiceURI;
    if (desiredURI) {
      const exact = ranked.find((r) => r.uri === desiredURI);
      if (exact) return exact.voice;
    }
    return ranked[0].voice;
  }

  private setSpeaking(value: boolean): void {
    if (this.isSpeaking === value) return;
    this.isSpeaking = value;
    this.speechListeners.forEach((fn) => fn(value));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** Soft crystalline chime for advancing an Ave María bead */
  public playBeadChime(pitchStep = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pentatonic = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];
    const baseFreq = pentatonic[Math.abs(pitchStep) % pentatonic.length];

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
    master.connect(ctx.destination);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * 2, now);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.22, now);
    osc2Gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    osc1.connect(master);
    osc2.connect(osc2Gain);
    osc2Gain.connect(master);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.5);
    osc2.stop(now + 1.5);
  }

  /** Deeper resonant sanctuary bell when entering a new Mystery or major section */
  public playMysteryBell(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const partials = [
      { freq: 293.66, amp: 0.16, decay: 3.4 },
      { freq: 587.33, amp: 0.09, decay: 2.6 },
      { freq: 880.0, amp: 0.05, decay: 2.0 },
      { freq: 1174.66, amp: 0.025, decay: 1.5 },
    ];

    partials.forEach(({ freq, amp, decay }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(amp, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
  }

  /** Radiant ascending chord upon completing the full Rosary */
  public playCompletionChord(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    notes.forEach((freq, i) => {
      const start = ctx.currentTime + i * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 3.6);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 3.7);
    });
  }

  /** Warm contemplative celestial drone pad */
  public setAmbient(enabled: boolean): void {
    if (enabled === this.isAmbientRunning) return;

    if (enabled) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.linearRampToValueAtTime(0.045, now + 2.0);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      const freqs = [73.42, 110.0, 146.83, 185.0];
      const oscillators: OscillatorNode[] = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime((idx - 1.5) * 4, now);
        const oscGain = ctx.createGain();
        oscGain.gain.setValueAtTime(idx < 2 ? 0.35 : 0.18, now);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start(now);
        return osc;
      });

      this.ambientNodes = { gain: masterGain, oscillators };
      this.isAmbientRunning = true;
    } else if (this.ambientNodes && this.ctx) {
      const { gain, oscillators } = this.ambientNodes;
      const now = this.ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.8);
      setTimeout(() => {
        oscillators.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // ignore already stopped
          }
        });
      }, 900);
      this.ambientNodes = null;
      this.isAmbientRunning = false;
    }
  }

  /**
   * Guided Spanish narration with natural neural-voice ranking and contemplative phrasing pauses.
   */
  public speak(
    text: string,
    options?: { onEnd?: () => void; overrideVoiceURI?: string }
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.stopSpeech();

    const sessionId = ++this.speechSessionId;
    // Split into serene sentence phrases so the voice breathes naturally instead of rushing
    const rawPhrases = text
      .split(/(?<=[.!?…;])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const phrases = rawPhrases.length > 0 ? rawPhrases : [text];
    const selectedVoice = this.resolveVoice(options?.overrideVoiceURI);

    this.setSpeaking(true);

    const speakPhraseAt = (index: number) => {
      if (sessionId !== this.speechSessionId) return;
      if (index >= phrases.length) {
        this.setSpeaking(false);
        options?.onEnd?.();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(phrases[index]);
      utterance.lang = selectedVoice?.lang || 'es-ES';
      utterance.rate = this.voiceSettings.rate;
      utterance.pitch = this.voiceSettings.pitch;
      utterance.volume = 1.0;

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onend = () => {
        if (sessionId !== this.speechSessionId) return;
        if (index + 1 < phrases.length) {
          // Gentle natural breathing pause between prayer sentences
          this.pauseTimer = window.setTimeout(() => speakPhraseAt(index + 1), 260);
        } else {
          this.setSpeaking(false);
          options?.onEnd?.();
        }
      };

      utterance.onerror = () => {
        if (sessionId !== this.speechSessionId) return;
        this.setSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    };

    speakPhraseAt(0);
  }

  public stopSpeech(): void {
    this.speechSessionId += 1;
    if (this.pauseTimer !== null) {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.setSpeaking(false);
  }
}

export const soundEngine = new RosarySoundEngine();

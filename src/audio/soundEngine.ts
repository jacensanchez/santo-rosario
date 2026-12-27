import { ElevenLabsModelId, VoiceProvider } from '../types/rosary';

/**
 * Procedural Sacred Soundscape + Hybrid AI Voice Service
 * Supports 3 voice engines:
 * 1. 'neural' (Free Microsoft Neural Spanish voices via /api/tts — no API key required, CDN + memory cached)
 * 2. 'elevenlabs' (ElevenLabs studio AI voices via user's API key or Vercel ELEVENLABS_API_KEY, memory cached)
 * 3. 'browser' (Local Web Speech API — 100% offline fallback with neural-voice ranking)
 */

export interface FreeNeuralVoice {
  id: string;
  name: string;
  region: string;
  gender: 'Femenina' | 'Masculina';
  style: string;
}

export interface ElevenLabsVoiceOption {
  id: string;
  name: string;
  description: string;
}

export const FREE_NEURAL_VOICES: FreeNeuralVoice[] = [
  {
    id: 'es-CO-SalomeNeural',
    name: 'Salomé',
    region: 'Colombia',
    gender: 'Femenina',
    style: 'Cálida, suave y serena',
  },
  {
    id: 'es-CO-GonzaloNeural',
    name: 'Gonzalo',
    region: 'Colombia',
    gender: 'Masculina',
    style: 'Pausada, cercana y clara',
  },
  {
    id: 'es-MX-DaliaNeural',
    name: 'Dalia',
    region: 'México',
    gender: 'Femenina',
    style: 'Dulce y contemplativa',
  },
  {
    id: 'es-MX-JorgeNeural',
    name: 'Jorge',
    region: 'México',
    gender: 'Masculina',
    style: 'Firme y acogedora',
  },
  {
    id: 'es-ES-ElviraNeural',
    name: 'Elvira',
    region: 'España',
    gender: 'Femenina',
    style: 'Clara y devota',
  },
  {
    id: 'es-ES-AlvaroNeural',
    name: 'Álvaro',
    region: 'España',
    gender: 'Masculina',
    style: 'Solemne y reposada',
  },
  {
    id: 'es-AR-ElenaNeural',
    name: 'Elena',
    region: 'Argentina',
    gender: 'Femenina',
    style: 'Expresiva y cálida',
  },
  {
    id: 'es-US-PalomaNeural',
    name: 'Paloma',
    region: 'Latinoamérica',
    gender: 'Femenina',
    style: 'Neutral y apacible',
  },
];

export const ELEVENLABS_PRESET_VOICES: ElevenLabsVoiceOption[] = [
  {
    id: 'EXAVITQu4vr4xnSDxMaL',
    name: 'Sarah',
    description: 'Femenina cálida y serena (Multilingüe)',
  },
  {
    id: '21m00Tcm4TlvDq8ikWAM',
    name: 'Rachel',
    description: 'Femenina suave y natural (Multilingüe)',
  },
  {
    id: 'onwK4e9ZLuTAKqWW03F9',
    name: 'Daniel',
    description: 'Masculina profunda y pausada (Multilingüe)',
  },
  {
    id: 'XrExE9yKIg1WjnnlVkGX',
    name: 'Matilda',
    description: 'Femenina narrativa dulce (Multilingüe)',
  },
  {
    id: 'JBFqnCBsd6RMkjVDRZzb',
    name: 'George',
    description: 'Masculina cálida narrativa (Multilingüe)',
  },
];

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
  provider: VoiceProvider;
  neuralVoiceId: string;
  elevenLabsApiKey: string;
  elevenLabsVoiceId: string;
  elevenLabsModel: ElevenLabsModelId;
  voiceURI: string;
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

  if (
    /(salome|salomé|dalia|gonzalo|alvaro|álvaro|elena|paloma|jorge|paulina|mónica|monica|camila|lupe)/i.test(
      lower
    )
  ) {
    score += 18;
  }

  if (lang.includes('CO')) score += 14;
  else if (lang.includes('MX') || lang.includes('US') || lang.includes('419')) score += 10;
  else if (lang.includes('ES')) score += 7;

  if (
    qualityTier === 'standard' &&
    /(helena|sabina|laura|pablo|raul|raúl)/i.test(lower) &&
    v.localService
  ) {
    score -= 35;
  }

  return { score, qualityTier, qualityLabel };
}

export async function fetchElevenLabsAccountVoices(
  apiKey: string
): Promise<ElevenLabsVoiceOption[]> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) throw new Error('Ingresa tu API Key de ElevenLabs primero.');
  const res = await fetch('https://api.elevenlabs.io/v1/voices', {
    headers: { 'xi-api-key': cleanKey },
  });
  if (!res.ok) {
    throw new Error(
      res.status === 401
        ? 'API Key de ElevenLabs inválida o sin permisos.'
        : `No se pudieron cargar las voces (${res.status}).`
    );
  }
  const data = (await res.json()) as {
    voices?: Array<{
      voice_id: string;
      name: string;
      labels?: Record<string, string>;
      category?: string;
    }>;
  };
  const list = data.voices ?? [];
  return list.slice(0, 30).map((v) => {
    const accent = v.labels?.accent || v.labels?.language || '';
    const desc = v.labels?.description || v.category || 'Voz de tu cuenta';
    return {
      id: v.voice_id,
      name: v.name,
      description: [desc, accent].filter(Boolean).join(' · '),
    };
  });
}

class RosarySoundEngine {
  private ctx: AudioContext | null = null;
  private ambientNodes: {
    gain: GainNode;
    oscillators: OscillatorNode[];
  } | null = null;
  private isAmbientRunning = false;

  // Speech & AI audio playback state
  private isSpeaking = false;
  private isLoadingAudio = false;
  private speechListeners = new Set<(speaking: boolean) => void>();
  private loadingListeners = new Set<(loading: boolean) => void>();
  private voiceListListeners = new Set<(voices: RankedSpanishVoice[]) => void>();
  private voiceSettings: VoiceSettings = {
    provider: 'neural',
    neuralVoiceId: 'es-CO-SalomeNeural',
    elevenLabsApiKey: '',
    elevenLabsVoiceId: 'EXAVITQu4vr4xnSDxMaL',
    elevenLabsModel: 'eleven_flash_v2_5',
    voiceURI: '',
    rate: 0.9,
    pitch: 0.98,
  };

  private speechSessionId = 0;
  private pauseTimer: number | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private activeFetchController: AbortController | null = null;
  // In-memory MP3 blob cache: Ave María / Padre Nuestro synthesize once and replay instantaneously!
  private audioBlobCache = new Map<string, string>();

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

  public onVoiceLoadingChange(listener: (loading: boolean) => void): () => void {
    this.loadingListeners.add(listener);
    listener(this.isLoadingAudio);
    return () => {
      this.loadingListeners.delete(listener);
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

  private resolveBrowserVoice(overrideURI?: string): SpeechSynthesisVoice | null {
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

  private setLoading(value: boolean): void {
    if (this.isLoadingAudio === value) return;
    this.isLoadingAudio = value;
    this.loadingListeners.forEach((fn) => fn(value));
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
            // ignore
          }
        });
      }, 900);
      this.ambientNodes = null;
      this.isAmbientRunning = false;
    }
  }

  private playCachedOrFetchedAudio(
    blobUrl: string,
    sessionId: number,
    onEnd?: () => void
  ): void {
    if (sessionId !== this.speechSessionId) return;

    const audio = new Audio(blobUrl);
    audio.volume = 1.0;
    this.activeAudio = audio;

    audio.onplay = () => {
      if (sessionId !== this.speechSessionId) return;
      this.setLoading(false);
      this.setSpeaking(true);
    };
    audio.onended = () => {
      if (sessionId !== this.speechSessionId) return;
      this.activeAudio = null;
      this.setSpeaking(false);
      onEnd?.();
    };
    audio.onerror = () => {
      if (sessionId !== this.speechSessionId) return;
      this.activeAudio = null;
      this.setLoading(false);
      this.setSpeaking(false);
    };

    void audio.play().catch(() => {
      if (sessionId !== this.speechSessionId) return;
      this.setLoading(false);
      this.setSpeaking(false);
    });
  }

  private speakWithBrowserFallback(
    text: string,
    sessionId: number,
    options?: { onEnd?: () => void; overrideVoiceURI?: string }
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (sessionId !== this.speechSessionId) return;

    const rawPhrases = text
      .split(/(?<=[.!?…;])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const phrases = rawPhrases.length > 0 ? rawPhrases : [text];
    const selectedVoice = this.resolveBrowserVoice(options?.overrideVoiceURI);

    this.setLoading(false);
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
      if (selectedVoice) utterance.voice = selectedVoice;

      utterance.onend = () => {
        if (sessionId !== this.speechSessionId) return;
        if (index + 1 < phrases.length) {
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

  /**
   * Speaks prayer text using the configured engine (Free Neural AI, ElevenLabs, or Local Browser),
   * with instant MP3 blob caching and graceful offline fallback.
   */
  public speak(
    text: string,
    options?: {
      onEnd?: () => void;
      onError?: (message: string) => void;
      overrideProvider?: VoiceProvider;
      overrideVoiceId?: string;
      overrideVoiceURI?: string;
    }
  ): void {
    if (typeof window === 'undefined') return;
    this.stopSpeech();

    const sessionId = ++this.speechSessionId;
    const provider = options?.overrideProvider ?? this.voiceSettings.provider;
    const cleanText = text.trim();
    if (!cleanText) return;

    // 1. Offline or explicit Browser engine
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (provider === 'browser' || isOffline) {
      this.speakWithBrowserFallback(cleanText, sessionId, {
        onEnd: options?.onEnd,
        overrideVoiceURI: options?.overrideVoiceURI,
      });
      return;
    }

    // 2. Cloud Neural AI (Free) or ElevenLabs Studio
    const voiceId =
      options?.overrideVoiceId ??
      (provider === 'elevenlabs'
        ? this.voiceSettings.elevenLabsVoiceId
        : this.voiceSettings.neuralVoiceId);

    const cacheKey =
      provider === 'elevenlabs'
        ? `el|${voiceId}|${this.voiceSettings.elevenLabsModel}|${cleanText}`
        : `neural|${voiceId}|${this.voiceSettings.rate.toFixed(2)}|${this.voiceSettings.pitch.toFixed(2)}|${cleanText}`;

    const cachedUrl = this.audioBlobCache.get(cacheKey);
    if (cachedUrl) {
      this.playCachedOrFetchedAudio(cachedUrl, sessionId, options?.onEnd);
      return;
    }

    const controller = new AbortController();
    this.activeFetchController = controller;
    this.setLoading(true);
    // Signal speaking early so background music ducks gently right before voice starts
    this.setSpeaking(true);

    const runFetch = async () => {
      try {
        let response: Response;

        if (provider === 'elevenlabs') {
          const localKey = this.voiceSettings.elevenLabsApiKey.trim();
          if (localKey) {
            // Direct ElevenLabs synthesis with user's local API key
            response = await fetch(
              `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
              {
                method: 'POST',
                signal: controller.signal,
                headers: {
                  'xi-api-key': localKey,
                  'Content-Type': 'application/json',
                  Accept: 'audio/mpeg',
                },
                body: JSON.stringify({
                  text: cleanText,
                  model_id: this.voiceSettings.elevenLabsModel,
                  voice_settings: {
                    stability: 0.62,
                    similarity_boost: 0.78,
                    style: 0.14,
                    use_speaker_boost: true,
                  },
                }),
              }
            );
          } else {
            // Try server-side Vercel ELEVENLABS_API_KEY
            response = await fetch('/api/tts', {
              method: 'POST',
              signal: controller.signal,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                provider: 'elevenlabs',
                text: cleanText,
                voice: voiceId,
                model: this.voiceSettings.elevenLabsModel,
              }),
            });
          }
        } else {
          // Free Neural AI voice via GET /api/tts (Edge CDN cacheable!)
          const params = new URLSearchParams({
            provider: 'neural',
            voice: voiceId,
            rate: this.voiceSettings.rate.toFixed(2),
            pitch: this.voiceSettings.pitch.toFixed(2),
            text: cleanText,
          });
          response = await fetch(`/api/tts?${params.toString()}`, {
            method: 'GET',
            signal: controller.signal,
          });
        }

        if (!response.ok) {
          let errMsg = `Error de voz (${response.status})`;
          try {
            const j = (await response.json()) as { error?: string; detail?: { message?: string } };
            errMsg = j.error || j.detail?.message || errMsg;
          } catch {
            // ignore non-json
          }
          throw new Error(errMsg);
        }

        const blob = await response.blob();
        if (sessionId !== this.speechSessionId) return;

        // Limit cache size gently (keep up to 80 unique prayers in memory)
        if (this.audioBlobCache.size > 80) {
          const oldestKey = this.audioBlobCache.keys().next().value;
          if (oldestKey) {
            const oldUrl = this.audioBlobCache.get(oldestKey);
            if (oldUrl) URL.revokeObjectURL(oldUrl);
            this.audioBlobCache.delete(oldestKey);
          }
        }

        const blobUrl = URL.createObjectURL(blob);
        this.audioBlobCache.set(cacheKey, blobUrl);
        this.playCachedOrFetchedAudio(blobUrl, sessionId, options?.onEnd);
      } catch (err) {
        if (sessionId !== this.speechSessionId) return;
        if ((err as Error)?.name === 'AbortError') return;

        this.setLoading(false);
        const msg = err instanceof Error ? err.message : 'Error al generar voz';
        options?.onError?.(msg);

        // Graceful fallback to local browser speech so prayer never stays silent unexpectedly
        if (!options?.onError) {
          this.speakWithBrowserFallback(cleanText, sessionId, { onEnd: options?.onEnd });
        } else {
          this.setSpeaking(false);
        }
      }
    };

    void runFetch();
  }

  public stopSpeech(): void {
    this.speechSessionId += 1;
    if (this.pauseTimer !== null) {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    if (this.activeFetchController) {
      this.activeFetchController.abort();
      this.activeFetchController = null;
    }
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.src = '';
      } catch {
        // ignore
      }
      this.activeAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.setLoading(false);
    this.setSpeaking(false);
  }
}

export const soundEngine = new RosarySoundEngine();

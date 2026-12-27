/**
 * Procedural Sacred Soundscape & Guided Voice Service
 * Uses Web Audio API (no external audio assets required) + Web Speech API.
 */

class RosarySoundEngine {
  private ctx: AudioContext | null = null;
  private ambientNodes: {
    gain: GainNode;
    oscillators: OscillatorNode[];
  } | null = null;
  private isAmbientRunning = false;
  private isSpeaking = false;
  private speechListeners = new Set<(speaking: boolean) => void>();

  public onSpeechStateChange(listener: (speaking: boolean) => void): () => void {
    this.speechListeners.add(listener);
    listener(this.isSpeaking);
    return () => {
      this.speechListeners.delete(listener);
    };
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
    // Pentatonic celestial scale (D major / B minor serene resonance)
    const pentatonic = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];
    const baseFreq = pentatonic[Math.abs(pitchStep) % pentatonic.length];

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
    master.connect(ctx.destination);

    // Fundamental + soft octave harmonic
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
      { freq: 293.66, amp: 0.16, decay: 3.4 }, // D4
      { freq: 587.33, amp: 0.09, decay: 2.6 }, // D5
      { freq: 880.0, amp: 0.05, decay: 2.0 },  // A5
      { freq: 1174.66, amp: 0.025, decay: 1.5 }, // D6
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

      // Warm D-major fifth pad (D2, A2, D3, F#3)
      const freqs = [73.42, 110.0, 146.83, 185.0];
      const oscillators: OscillatorNode[] = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        // Subtle detune for choir-like shimmer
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

  /** Guided Spanish narration via Web Speech API */
  public speak(text: string, onEnd?: () => void): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 0.92;
    utterance.pitch = 0.96;
    utterance.volume = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const spanishVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('es') && /natural|google|helena|sabina|paulina|monica/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('es'));

    if (spanishVoice) {
      utterance.voice = spanishVoice;
    }

    utterance.onstart = () => {
      this.setSpeaking(true);
    };
    utterance.onend = () => {
      this.setSpeaking(false);
      onEnd?.();
    };
    utterance.onerror = () => {
      this.setSpeaking(false);
    };

    // Signal immediately so background music ducks right before speech begins
    this.setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  public stopSpeech(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    this.setSpeaking(false);
  }
}

export const soundEngine = new RosarySoundEngine();

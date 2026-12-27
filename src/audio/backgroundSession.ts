export interface MediaSessionHandlers {
  onPlay?: () => void;
  onPause?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
}

/**
 * Native HTML5 <audio> controller for direct audio streams (.mp3 / .m4a / radio URLs)
 * plus OS Lock-Screen Media Session API controls (Play/Pause/Next/Prev).
 */
class BackgroundAudioSession {
  private audioEl: HTMLAudioElement | null = null;
  private isDirectActive = false;
  private targetVolume = 0.22;
  private isDucked = false;
  private rampTimer: number | null = null;

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      const audio = document.createElement('audio');
      audio.setAttribute('playsinline', 'true');
      audio.setAttribute('webkit-playsinline', 'true');
      audio.preload = 'auto';
      audio.loop = true;
      audio.volume = 0;
      this.audioEl = audio;
    }
    return this.audioEl;
  }

  private getEffectiveGain(): number {
    const base = Math.max(0, Math.min(1, this.targetVolume));
    return this.isDucked ? Math.max(0.03, base * 0.3) : base;
  }

  private rampGainTo(target: number, durationMs = 300): void {
    const audio = this.audioEl;
    if (!audio) return;

    if (this.rampTimer !== null) {
      window.clearInterval(this.rampTimer);
      this.rampTimer = null;
    }

    const start = audio.volume;
    const steps = Math.max(4, Math.round(durationMs / 40));
    let step = 0;

    this.rampTimer = window.setInterval(() => {
      step += 1;
      const next = start + (target - start) * (step / steps);
      audio.volume = Math.max(0, Math.min(1, next));
      if (step >= steps && this.rampTimer !== null) {
        window.clearInterval(this.rampTimer);
        this.rampTimer = null;
      }
    }, 40);
  }

  /** Updates native mobile lock-screen & notification bar media controls */
  public updateMediaSession(
    info: { title: string; artist: string; album?: string; playing: boolean },
    handlers?: MediaSessionHandlers
  ): void {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: info.title || 'Santo Rosario',
        artist: info.artist || 'Música Contemplativa · Emaús',
        album: info.album || 'Santo Rosario 3D',
        artwork: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      });
      navigator.mediaSession.playbackState = info.playing ? 'playing' : 'paused';

      if (handlers) {
        navigator.mediaSession.setActionHandler('play', () => handlers.onPlay?.());
        navigator.mediaSession.setActionHandler('pause', () => handlers.onPause?.());
        navigator.mediaSession.setActionHandler('nexttrack', () => handlers.onNext?.());
        navigator.mediaSession.setActionHandler('previoustrack', () => handlers.onPrev?.());
      }
    } catch {
      // ignore unsupported MediaSession properties
    }
  }

  /** Play a direct audio URL (.mp3 / .m4a / .ogg / radio stream) natively in foreground & background */
  public playDirectUrl(
    url: string,
    volumePercent: number,
    callbacks?: { onPlay?: () => void; onPause?: () => void; onError?: () => void }
  ): void {
    const audio = this.ensureAudioElement();
    if (!audio) return;

    this.isDirectActive = true;
    this.targetVolume = Math.max(0, Math.min(1, volumePercent / 100));
    audio.loop = true;

    if (audio.src !== url) {
      audio.src = url;
    }

    audio.onplay = () => callbacks?.onPlay?.();
    audio.onpause = () => callbacks?.onPause?.();
    audio.onerror = () => callbacks?.onError?.();

    audio.volume = this.getEffectiveGain();
    void audio.play().catch(() => {
      callbacks?.onError?.();
    });
  }

  public setVolumePercent(volumePercent: number, isMuted = false): void {
    this.targetVolume = isMuted ? 0 : Math.max(0, Math.min(1, volumePercent / 100));
    if (this.isDirectActive) {
      this.rampGainTo(this.getEffectiveGain(), 260);
    }
  }

  public setSpeechDucking(ducked: boolean): void {
    this.isDucked = ducked;
    if (this.isDirectActive) {
      this.rampGainTo(this.getEffectiveGain(), 280);
    }
  }

  public pauseDirectStream(): void {
    if (this.audioEl && this.isDirectActive) {
      this.audioEl.pause();
    }
  }

  public stopAll(): void {
    this.isDirectActive = false;
    if (this.rampTimer !== null) {
      window.clearInterval(this.rampTimer);
      this.rampTimer = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.volume = 0;
      } catch {
        // ignore
      }
    }
  }
}

export const backgroundAudioSession = new BackgroundAudioSession();

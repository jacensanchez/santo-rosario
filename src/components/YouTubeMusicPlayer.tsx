import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Link2,
  Music2,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Trash2,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { backgroundAudioSession } from '../audio/backgroundSession';
import { soundEngine } from '../audio/soundEngine';
import { CustomMusicStation, MysterySet } from '../types/rosary';

const DEFAULT_STATION_ID = 'default-emaus';
const YOUTUBE_PLAYLIST_ID = 'OLAK5uy_nZo5_x66a6fYR61e47iOcgYnFIkcctwbQ';
const PRIORITY_TRACK_IDS = [
  'UxIE8afBai4', // 1ª canción inicial garantizada
  'A4h2g-7T_sM', // 2ª canción garantizada
  '85rPkby2UGM', // 3ª canción garantizada
];
const YOUTUBE_INITIAL_VIDEO_ID = PRIORITY_TRACK_IDS[0];
const YOUTUBE_ALBUM_URL = `https://www.youtube.com/watch?v=${YOUTUBE_INITIAL_VIDEO_ID}&list=${YOUTUBE_PLAYLIST_ID}`;

// Buffer & anti-stall tuning constants
const STALL_SOFT_RECOVERY_MS = 5500;
const STALL_SKIP_MS = 12000;
const PREBUFFER_TARGET_SECONDS = 3.2;

function parseMediaUrl(
  rawUrl: string
): { videoId?: string; playlistId?: string; directAudioUrl?: string } | null {
  try {
    const trimmed = rawUrl.trim();
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(withProto);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const videoId = u.pathname.replace(/^\//, '').split('/')[0];
      const playlistId = u.searchParams.get('list') ?? undefined;
      return videoId ? { videoId, playlistId } : null;
    }

    if (host.endsWith('youtube.com')) {
      const videoId = u.searchParams.get('v') ?? undefined;
      const playlistId = u.searchParams.get('list') ?? undefined;
      if (videoId || playlistId) {
        return { videoId, playlistId };
      }
      const shortsMatch = u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/);
      if (shortsMatch?.[1]) {
        return { videoId: shortsMatch[1], playlistId };
      }
    }

    // Direct audio URL (.mp3, .m4a, .ogg, .wav, .aac, or icecast/radio stream)
    if (
      /\.(mp3|m4a|ogg|oga|wav|aac|opus)(\?.*)?$/i.test(u.pathname + u.search) ||
      /(stream|radio|audio|icecast|shoutcast)/i.test(u.pathname + u.hostname)
    ) {
      return { directAudioUrl: u.toString() };
    }

    return null;
  } catch {
    return null;
  }
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  nextVideo: () => void;
  previousVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  mute: () => void;
  unMute: () => void;
  setLoop: (loopPlaylists: boolean) => void;
  setPlaybackQuality?: (suggestedQuality: string) => void;
  getVideoLoadedFraction: () => number;
  getCurrentTime: () => number;
  getDuration: () => number;
  getVideoData: () => { video_id?: string; title?: string; author?: string };
  getPlaylist: () => string[] | null;
  getPlaylistIndex: () => number;
  cuePlaylist: (
    playlist: string[] | { listType: string; list: string; index?: number },
    index?: number
  ) => void;
  loadPlaylist: (
    playlist: string[] | { listType: string; list: string; index?: number },
    index?: number
  ) => void;
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    config: {
      height?: string | number;
      width?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayer }) => void;
        onStateChange?: (e: { data: number; target: YTPlayer }) => void;
        onError?: (e: { data: number; target: YTPlayer }) => void;
      };
    }
  ) => YTPlayer;
  PlayerState: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeAPI(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (window.YT) resolve(window.YT);
      else reject(new Error('YouTube API unavailable'));
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => reject(new Error('Failed to load YouTube IFrame API'));
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

interface YouTubeMusicPlayerProps {
  mysterySet: MysterySet;
  volume: number;
  activeStationId: string;
  customStations: CustomMusicStation[];
  rosaryReady: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onPlayingStateChange?: (isPlaying: boolean) => void;
  onMusicAutoStartSettled?: () => void;
  onVolumeChange: (volume: number) => void;
  onSelectStation: (stationId: string) => void;
  onAddCustomStation: (station: Omit<CustomMusicStation, 'id'>) => void;
  onRemoveCustomStation: (stationId: string) => void;
  onPlaybackStart?: () => void;
}

export const YouTubeMusicPlayer: React.FC<YouTubeMusicPlayerProps> = ({
  mysterySet,
  volume,
  activeStationId,
  customStations,
  rosaryReady,
  isMobileOpen,
  onCloseMobile,
  onPlayingStateChange,
  onMusicAutoStartSettled,
  onVolumeChange,
  onSelectStation,
  onAddCustomStation,
  onRemoveCustomStation,
  onPlaybackStart,
}) => {
  const playerMountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const currentAppliedVolRef = useRef<number>(0);
  const volRampTimerRef = useRef<number | null>(null);
  const errorSkipsRef = useRef<number>(0);
  const userWantsPlayRef = useRef<boolean>(true);
  const userPausedManuallyRef = useRef<boolean>(false);
  const autoStartAttemptedRef = useRef<boolean>(false);
  const isPrebufferingRef = useRef<boolean>(false);
  const bufferingStartedAtRef = useRef<number | null>(null);
  const softRecoveredRef = useRef<boolean>(false);

  // Deterministic two-phase queue for the default album:
  // 'priority' guarantees tracks 1..3 (UxIE8afBai4 -> A4h2g-7T_sM -> 85rPkby2UGM),
  // then 'album' seamlessly continues with OLAK5uy_... in normal order skipping duplicates.
  const queuePhaseRef = useRef<'priority' | 'album' | 'custom' | 'direct'>('priority');
  const priorityIndexRef = useRef<number>(0);
  const prevStationIdRef = useRef<string>(activeStationId);
  const activeStationIdRef = useRef<string>(activeStationId);
  activeStationIdRef.current = activeStationId;

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isPrebuffering, setIsPrebuffering] = useState(false);
  const [bufferFraction, setBufferFraction] = useState(0);
  const [playFraction, setPlayFraction] = useState(0);
  const [bufferedAheadSec, setBufferedAheadSec] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSpeechDucking, setIsSpeechDucking] = useState(false);
  const [trackTitle, setTrackTitle] = useState('Álbum de Oración');
  const [trackAuthor, setTrackAuthor] = useState('Música de fondo · YouTube');
  const [trackBadge, setTrackBadge] = useState<string>('Pista 1 · Inicial');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState('');
  const [labelDraft, setLabelDraft] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [showAddUrl, setShowAddUrl] = useState(false);

  const onPlaybackStartRef = useRef(onPlaybackStart);
  onPlaybackStartRef.current = onPlaybackStart;

  const onAutoStartSettledRef = useRef(onMusicAutoStartSettled);
  onAutoStartSettledRef.current = onMusicAutoStartSettled;
  const settledSignaledRef = useRef(false);

  const signalAutoStartSettled = useCallback(() => {
    if (settledSignaledRef.current) return;
    settledSignaledRef.current = true;
    onAutoStartSettledRef.current?.();
  }, []);

  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const isSpeechDuckingRef = useRef(isSpeechDucking);
  isSpeechDuckingRef.current = isSpeechDucking;

  const getDesiredVolume = useCallback(() => {
    if (isMutedRef.current) return 0;
    return isSpeechDuckingRef.current
      ? Math.max(4, Math.round(volumeRef.current * 0.32))
      : volumeRef.current;
  }, []);

  const rampVolumeTo = useCallback((targetVol: number, durationMs = 360) => {
    const player = playerRef.current;
    if (!player) return;

    if (volRampTimerRef.current !== null) {
      window.clearInterval(volRampTimerRef.current);
      volRampTimerRef.current = null;
    }

    const startVol = currentAppliedVolRef.current;
    const steps = Math.max(4, Math.round(durationMs / 35));
    let step = 0;

    volRampTimerRef.current = window.setInterval(() => {
      step += 1;
      const ratio = step / steps;
      const nextVol = Math.round(startVol + (targetVol - startVol) * ratio);
      try {
        player.setVolume(nextVol);
        currentAppliedVolRef.current = nextVol;
      } catch {
        // ignore if destroyed
      }
      if (step >= steps && volRampTimerRef.current !== null) {
        window.clearInterval(volRampTimerRef.current);
        volRampTimerRef.current = null;
      }
    }, 35);
  }, []);

  const syncTrackMetadata = useCallback((player: YTPlayer) => {
    try {
      const data = player.getVideoData();
      if (data?.title) {
        setTrackTitle(data.title);
      }
      if (data?.author) {
        setTrackAuthor(data.author.replace(/\s*-\s*Topic$/i, ''));
      }

      if (queuePhaseRef.current === 'priority') {
        const num = priorityIndexRef.current + 1;
        setTrackBadge(`Pista ${num} · Selección inicial`);
      } else {
        const list = player.getPlaylist();
        const idx = player.getPlaylistIndex();
        if (Array.isArray(list) && list.length > 0 && idx >= 0) {
          setTrackBadge(`Álbum · Pista ${idx + 1}/${list.length}`);
        } else {
          setTrackBadge('Música de fondo');
        }
      }
    } catch {
      // ignore while initializing
    }
  }, []);

  const advanceDefaultQueue = useCallback((player: YTPlayer) => {
    bufferingStartedAtRef.current = Date.now();
    softRecoveredRef.current = false;
    setBufferFraction(0);
    setPlayFraction(0);
    player.unMute();
    isPrebufferingRef.current = false;
    setIsPrebuffering(false);

    if (queuePhaseRef.current === 'priority') {
      if (priorityIndexRef.current + 1 < PRIORITY_TRACK_IDS.length) {
        priorityIndexRef.current += 1;
        player.loadVideoById(PRIORITY_TRACK_IDS[priorityIndexRef.current]);
        syncTrackMetadata(player);
        return;
      }
      // Finished the 3 priority opening songs -> continue seamlessly with the album in normal order
      queuePhaseRef.current = 'album';
      player.loadPlaylist({ listType: 'playlist', list: YOUTUBE_PLAYLIST_ID, index: 0 });
      player.setLoop(true);
      syncTrackMetadata(player);
      return;
    }

    player.nextVideo();
  }, [syncTrackMetadata]);

  // Subscribe to Web Speech / AI Voice narration state for automatic smooth audio ducking
  useEffect(() => {
    return soundEngine.onSpeechStateChange((speaking) => {
      setIsSpeechDucking(speaking);
      backgroundAudioSession.setSpeechDucking(speaking);
    });
  }, []);

  // Step 2 of startup sequence: Once the 3D Rosary is loaded AND YouTube player is ready, start background music automatically
  useEffect(() => {
    if (!rosaryReady || !isReady || autoStartAttemptedRef.current || userPausedManuallyRef.current) {
      return;
    }
    const player = playerRef.current;
    if (!player) return;

    autoStartAttemptedRef.current = true;
    userWantsPlayRef.current = true;

    try {
      currentAppliedVolRef.current = 0;
      player.unMute();
      player.setVolume(0);
      player.playVideo();
      rampVolumeTo(getDesiredVolume(), 900);
    } catch {
      // Autoplay blocked -> first-gesture unlock below will start it
    }

    // Ensure Auto-Pray never blocks indefinitely if browser restricts autoplay or user is offline
    const fallbackTimer = window.setTimeout(() => {
      signalAutoStartSettled();
    }, 1800);

    return () => window.clearTimeout(fallbackTimer);
  }, [rosaryReady, isReady, getDesiredVolume, rampVolumeTo, signalAutoStartSettled]);

  // Notify parent so mobile topbar music icon can show live animated equalizer
  useEffect(() => {
    onPlayingStateChange?.(isPlaying || isPrebuffering);
  }, [isPlaying, isPrebuffering, onPlayingStateChange]);

  // Mobile Background Continuity (Visibility Change + Media Session Lock-Screen Controls):
  // YouTube pauses its cross-origin iframe when leaving the app or locking the phone screen.
  // We keep a primed HTML5 <audio> Media Session so contemplative music continues seamlessly
  // in the background alongside spoken prayers, and resumes YouTube automatically on return!
  useEffect(() => {
    const onVisibilityChange = () => {
      if (queuePhaseRef.current === 'direct') return;

      if (document.visibilityState === 'hidden') {
        if (userWantsPlayRef.current && !userPausedManuallyRef.current) {
          backgroundAudioSession.enterBackgroundHandoff(volumeRef.current);
          backgroundAudioSession.updateMediaSession({
            title: `${trackTitle} · Segundo plano`,
            artist: 'Santo Rosario · Continuidad musical',
            album: 'Santo Rosario 3D',
            playing: true,
          });
        }
      } else if (document.visibilityState === 'visible') {
        if (userWantsPlayRef.current && !userPausedManuallyRef.current) {
          backgroundAudioSession.exitBackgroundHandoff(true);
          try {
            const p = playerRef.current;
            if (p) {
              p.unMute();
              p.playVideo();
              rampVolumeTo(getDesiredVolume(), 500);
            }
          } catch {
            // ignore
          }
        }
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [trackTitle, getDesiredVolume, rampVolumeTo]);

  // Keep native OS Lock-Screen Media Session metadata & controls synchronized
  useEffect(() => {
    backgroundAudioSession.updateMediaSession(
      {
        title: trackTitle,
        artist: trackAuthor,
        album: 'Santo Rosario · Emaús',
        playing: isPlaying,
      },
      {
        onPlay: () => {
          userPausedManuallyRef.current = false;
          userWantsPlayRef.current = true;
          if (queuePhaseRef.current === 'direct') {
            const st = customStations.find((s) => s.id === activeStationIdRef.current);
            if (st?.directAudioUrl) {
              backgroundAudioSession.playDirectUrl(st.directAudioUrl, volumeRef.current);
            }
          } else if (document.visibilityState === 'hidden') {
            backgroundAudioSession.enterBackgroundHandoff(volumeRef.current);
          } else {
            playerRef.current?.playVideo();
            backgroundAudioSession.primeForBackground(volumeRef.current);
          }
        },
        onPause: () => {
          userPausedManuallyRef.current = true;
          userWantsPlayRef.current = false;
          playerRef.current?.pauseVideo();
          backgroundAudioSession.stopAll();
          setIsPlaying(false);
        },
        onNext: () => {
          if (playerRef.current && queuePhaseRef.current !== 'direct') {
            advanceDefaultQueue(playerRef.current);
          }
        },
        onPrev: () => {
          if (playerRef.current && queuePhaseRef.current !== 'direct') {
            playerRef.current.previousVideo();
          }
        },
      }
    );
  }, [trackTitle, trackAuthor, isPlaying, customStations, advanceDefaultQueue]);

  // If browser autoplay policy blocked audio on initial load, start smoothly on the user's very first interaction anywhere
  // AND prime the native HTML5 background audio session so switching apps on mobile never loses music!
  useEffect(() => {
    if (!isReady || userPausedManuallyRef.current) return;

    const unlockPlayback = (ev: Event) => {
      if (userPausedManuallyRef.current) return;
      const target = ev.target as HTMLElement | null;
      if (target?.closest?.('[aria-label="Reproductor de música de fondo"]')) return;

      if (queuePhaseRef.current !== 'direct') {
        backgroundAudioSession.primeForBackground(volumeRef.current);
      }

      if (isPlaying) return;
      const player = playerRef.current;
      if (!player) return;
      userWantsPlayRef.current = true;
      try {
        player.unMute();
        currentAppliedVolRef.current = 0;
        player.setVolume(0);
        player.playVideo();
        rampVolumeTo(getDesiredVolume(), 650);
      } catch {
        // ignore
      }
    };

    window.addEventListener('pointerdown', unlockPlayback, { once: true, capture: true });
    window.addEventListener('keydown', unlockPlayback, { once: true, capture: true });
    return () => {
      window.removeEventListener('pointerdown', unlockPlayback, { capture: true });
      window.removeEventListener('keydown', unlockPlayback, { capture: true });
    };
  }, [isReady, isPlaying, getDesiredVolume, rampVolumeTo]);

  // Smoothly ramp YouTube & native background audio volume whenever user volume, mute, or voice ducking changes
  useEffect(() => {
    backgroundAudioSession.setVolumePercent(volume, isMuted);
    if (!isReady || isPrebufferingRef.current) return;
    rampVolumeTo(getDesiredVolume(), 320);
  }, [volume, isMuted, isSpeechDucking, isReady, getDesiredVolume, rampVolumeTo]);

  // Continuous Buffer Telemetry, Pre-Buffer Gate & Anti-Stall Watchdog (every 350ms)
  useEffect(() => {
    if (!isReady) return;

    const timer = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;

      try {
        const loadedFrac = Math.min(1, Math.max(0, player.getVideoLoadedFraction() || 0));
        const duration = player.getDuration() || 0;
        const current = player.getCurrentTime() || 0;
        const playFrac = duration > 0 ? Math.min(1, Math.max(0, current / duration)) : 0;
        const bufferedTotalSec = duration > 0 ? loadedFrac * duration : 0;
        const aheadSec = Math.max(0, bufferedTotalSec - current);

        setBufferFraction(loadedFrac);
        setPlayFraction(playFrac);
        setBufferedAheadSec(Math.round(aheadSec));

        // Release smart pre-buffer gate once we have a comfortable cushion (or >= 6% loaded)
        if (isPrebufferingRef.current && userWantsPlayRef.current) {
          const waitedMs = bufferingStartedAtRef.current
            ? Date.now() - bufferingStartedAtRef.current
            : 0;
          const hasCushion =
            aheadSec >= PREBUFFER_TARGET_SECONDS || loadedFrac >= 0.06 || waitedMs >= 2400;

          if (hasCushion) {
            isPrebufferingRef.current = false;
            setIsPrebuffering(false);
            player.unMute();
            currentAppliedVolRef.current = 0;
            player.setVolume(0);
            player.playVideo();
            rampVolumeTo(getDesiredVolume(), 550);
          }
        }

        // Anti-stall watchdog
        if (userWantsPlayRef.current && bufferingStartedAtRef.current !== null) {
          const stalledFor = Date.now() - bufferingStartedAtRef.current;
          if (stalledFor > STALL_SKIP_MS) {
            advanceDefaultQueue(player);
          } else if (stalledFor > STALL_SOFT_RECOVERY_MS && !softRecoveredRef.current) {
            softRecoveredRef.current = true;
            player.seekTo(Math.max(0, current), true);
            player.playVideo();
          }
        }
      } catch {
        // ignore transient player API errors
      }
    }, 350);

    return () => window.clearInterval(timer);
  }, [isReady, getDesiredVolume, rampVolumeTo, advanceDefaultQueue]);

  // Initialize YouTube IFrame Player directly on PRIORITY_TRACK_IDS[0] (UxIE8afBai4) — guaranteed Track 1!
  useEffect(() => {
    let cancelled = false;
    let instance: YTPlayer | null = null;

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !playerMountRef.current) return;

        playerMountRef.current.innerHTML = '';
        const slot = document.createElement('div');
        playerMountRef.current.appendChild(slot);

        // Determine initial source (respecting saved custom station if active)
        const savedCustom =
          activeStationIdRef.current !== DEFAULT_STATION_ID
            ? customStations.find((s) => s.id === activeStationIdRef.current)
            : undefined;

        const initialVideoId = savedCustom?.videoId ?? YOUTUBE_INITIAL_VIDEO_ID;
        const initPlayerVars: Record<string, string | number> = {
          autoplay: 0,
          controls: 1,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          enablejsapi: 1,
          origin: window.location.origin,
        };

        if (savedCustom) {
          queuePhaseRef.current = 'custom';
          if (savedCustom.playlistId) {
            initPlayerVars.listType = 'playlist';
            initPlayerVars.list = savedCustom.playlistId;
          }
        } else {
          queuePhaseRef.current = 'priority';
          priorityIndexRef.current = 0;
        }

        instance = new YT.Player(slot, {
          height: 135,
          width: 240,
          videoId: initialVideoId,
          playerVars: initPlayerVars,
          events: {
            onReady: (e) => {
              if (cancelled) return;
              playerRef.current = e.target;
              e.target.setPlaybackQuality?.('small');
              e.target.setVolume(volumeRef.current);
              currentAppliedVolRef.current = volumeRef.current;
              setIsReady(true);
              setErrorMsg(null);
              syncTrackMetadata(e.target);
            },
            onStateChange: (e) => {
              if (cancelled) return;
              const S = YT.PlayerState;

              if (e.data === S.PLAYING) {
                // In 'album' phase, skip any of the 3 opening songs that already played
                if (queuePhaseRef.current === 'album') {
                  const vid = e.target.getVideoData()?.video_id;
                  if (vid && PRIORITY_TRACK_IDS.includes(vid)) {
                    e.target.nextVideo();
                    return;
                  }
                }

                errorSkipsRef.current = 0;
                bufferingStartedAtRef.current = null;
                softRecoveredRef.current = false;

                if (isPrebufferingRef.current) {
                  const loaded = e.target.getVideoLoadedFraction?.() || 0;
                  const dur = e.target.getDuration?.() || 0;
                  const ahead = dur > 0 ? loaded * dur - (e.target.getCurrentTime?.() || 0) : 0;
                  if (ahead < PREBUFFER_TARGET_SECONDS && loaded < 0.06) {
                    e.target.pauseVideo();
                    bufferingStartedAtRef.current = Date.now();
                    return;
                  }
                  isPrebufferingRef.current = false;
                  setIsPrebuffering(false);
                  e.target.unMute();
                  currentAppliedVolRef.current = 0;
                  e.target.setVolume(0);
                  rampVolumeTo(getDesiredVolume(), 550);
                }

                setIsPlaying(true);
                setIsBuffering(false);
                setErrorMsg(null);
                syncTrackMetadata(e.target);
                onPlaybackStartRef.current?.();
                signalAutoStartSettled();
              } else if (e.data === S.BUFFERING) {
                if (bufferingStartedAtRef.current === null) {
                  bufferingStartedAtRef.current = Date.now();
                  softRecoveredRef.current = false;
                }
                setIsBuffering(true);
                syncTrackMetadata(e.target);
              } else if (e.data === S.ENDED) {
                // Automatically advance through priority tracks 1 -> 2 -> 3 -> rest of album!
                if (queuePhaseRef.current === 'priority' && userWantsPlayRef.current) {
                  advanceDefaultQueue(e.target);
                  return;
                }
                if (!isPrebufferingRef.current) {
                  setIsPlaying(false);
                  setIsBuffering(false);
                }
                syncTrackMetadata(e.target);
              } else if (e.data === S.PAUSED || e.data === S.CUED) {
                if (!isPrebufferingRef.current) {
                  if (e.data === S.PAUSED) bufferingStartedAtRef.current = null;
                  setIsPlaying(false);
                  setIsBuffering(false);
                }
                syncTrackMetadata(e.target);
              }
            },
            onError: (e) => {
              if (cancelled) return;
              isPrebufferingRef.current = false;
              setIsPrebuffering(false);
              setIsBuffering(false);
              bufferingStartedAtRef.current = null;
              if ((e.data === 101 || e.data === 150) && errorSkipsRef.current < 3) {
                errorSkipsRef.current += 1;
                try {
                  advanceDefaultQueue(e.target);
                } catch {
                  setErrorMsg('Algunas pistas requieren reproducirse en YouTube.');
                }
              } else {
                userWantsPlayRef.current = false;
                setIsPlaying(false);
                setErrorMsg('No se pudo cargar el audio embebido de YouTube.');
              }
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('Sin conexión para cargar el reproductor de YouTube.');
        }
      });

    return () => {
      cancelled = true;
      if (volRampTimerRef.current !== null) {
        window.clearInterval(volRampTimerRef.current);
      }
      try {
        instance?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
    };
    // Mount YouTube player once cleanly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch live YouTube source cleanly whenever activeStationId changes
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !isReady) return;
    if (prevStationIdRef.current === activeStationId) return;
    prevStationIdRef.current = activeStationId;

    setErrorMsg(null);
    setBufferFraction(0);
    setPlayFraction(0);
    bufferingStartedAtRef.current = Date.now();
    softRecoveredRef.current = false;
    isPrebufferingRef.current = false;
    setIsPrebuffering(false);
    player.unMute();
    userWantsPlayRef.current = true;

    if (activeStationId === DEFAULT_STATION_ID) {
      backgroundAudioSession.exitBackgroundHandoff(true);
      queuePhaseRef.current = 'priority';
      priorityIndexRef.current = 0;
      player.loadVideoById(PRIORITY_TRACK_IDS[0]);
      syncTrackMetadata(player);
      return;
    }

    const station = customStations.find((s) => s.id === activeStationId);
    if (!station) return;

    if (station.directAudioUrl) {
      // Native HTML5 <audio> direct stream (plays 100% identically in foreground & background!)
      queuePhaseRef.current = 'direct';
      try {
        player.pauseVideo();
      } catch {
        // ignore
      }
      setTrackTitle(station.label);
      setTrackAuthor('Audio directo · 2º plano nativo');
      setTrackBadge('Stream nativo 2º plano');
      backgroundAudioSession.playDirectUrl(station.directAudioUrl, volumeRef.current, {
        onPlay: () => {
          setIsPlaying(true);
          setIsBuffering(false);
          setErrorMsg(null);
          onPlaybackStartRef.current?.();
          signalAutoStartSettled();
        },
        onPause: () => {
          setIsPlaying(false);
          setIsBuffering(false);
        },
        onError: () => {
          setIsPlaying(false);
          setErrorMsg('No se pudo reproducir este enlace de audio directo.');
        },
      });
      return;
    }

    backgroundAudioSession.exitBackgroundHandoff(true);
    queuePhaseRef.current = 'custom';
    if (station.playlistId) {
      player.loadPlaylist({ listType: 'playlist', list: station.playlistId, index: 0 });
      player.setLoop(true);
    } else if (station.videoId) {
      player.loadVideoById(station.videoId);
    }
  }, [activeStationId, customStations, isReady, syncTrackMetadata, signalAutoStartSettled]);

  const startWithSmartBuffer = (player: YTPlayer) => {
    setErrorMsg(null);
    userWantsPlayRef.current = true;
    const loaded = player.getVideoLoadedFraction?.() || 0;
    const duration = player.getDuration?.() || 0;
    const current = player.getCurrentTime?.() || 0;
    const ahead = duration > 0 ? loaded * duration - current : 0;

    if (ahead >= PREBUFFER_TARGET_SECONDS || loaded >= 0.06) {
      isPrebufferingRef.current = false;
      setIsPrebuffering(false);
      player.unMute();
      currentAppliedVolRef.current = 0;
      player.setVolume(0);
      player.playVideo();
      rampVolumeTo(getDesiredVolume(), 450);
    } else {
      isPrebufferingRef.current = true;
      setIsPrebuffering(true);
      setIsBuffering(true);
      bufferingStartedAtRef.current = Date.now();
      softRecoveredRef.current = false;
      player.mute();
      player.playVideo();
    }
  };

  const handleTogglePlay = () => {
    if (queuePhaseRef.current === 'direct') {
      if (isPlaying) {
        userPausedManuallyRef.current = true;
        userWantsPlayRef.current = false;
        backgroundAudioSession.pauseDirectStream();
        setIsPlaying(false);
      } else {
        userPausedManuallyRef.current = false;
        userWantsPlayRef.current = true;
        const st = customStations.find((s) => s.id === activeStationId);
        if (st?.directAudioUrl) {
          backgroundAudioSession.playDirectUrl(st.directAudioUrl, volumeRef.current, {
            onPlay: () => setIsPlaying(true),
            onPause: () => setIsPlaying(false),
          });
        }
      }
      return;
    }

    const player = playerRef.current;
    if (!player || !isReady) return;
    if (isPlaying || isPrebuffering) {
      userPausedManuallyRef.current = true;
      userWantsPlayRef.current = false;
      isPrebufferingRef.current = false;
      bufferingStartedAtRef.current = null;
      setIsPrebuffering(false);
      setIsBuffering(false);
      setIsPlaying(false);
      player.pauseVideo();
      backgroundAudioSession.stopAll();
    } else {
      userPausedManuallyRef.current = false;
      backgroundAudioSession.primeForBackground(volumeRef.current);
      startWithSmartBuffer(player);
    }
  };

  const handlePrev = () => {
    const player = playerRef.current;
    if (!player || !isReady) return;
    userWantsPlayRef.current = true;
    bufferingStartedAtRef.current = Date.now();
    softRecoveredRef.current = false;
    setBufferFraction(0);
    setPlayFraction(0);
    player.unMute();
    isPrebufferingRef.current = false;
    setIsPrebuffering(false);

    if (queuePhaseRef.current === 'priority') {
      priorityIndexRef.current = Math.max(0, priorityIndexRef.current - 1);
      player.loadVideoById(PRIORITY_TRACK_IDS[priorityIndexRef.current]);
      syncTrackMetadata(player);
      return;
    }

    if (queuePhaseRef.current === 'album') {
      const idx = player.getPlaylistIndex?.() ?? 0;
      if (idx <= 0) {
        queuePhaseRef.current = 'priority';
        priorityIndexRef.current = PRIORITY_TRACK_IDS.length - 1;
        player.loadVideoById(PRIORITY_TRACK_IDS[priorityIndexRef.current]);
        syncTrackMetadata(player);
        return;
      }
    }

    player.previousVideo();
  };

  const handleNext = () => {
    const player = playerRef.current;
    if (!player || !isReady) return;
    userWantsPlayRef.current = true;
    advanceDefaultQueue(player);
  };

  const handleSaveCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseMediaUrl(urlDraft);
    if (!parsed) {
      setUrlError('Pega un enlace de YouTube o un enlace directo de audio (.mp3 / radio).');
      return;
    }
    const label =
      labelDraft.trim() ||
      (parsed.directAudioUrl
        ? 'Audio directo (2º plano)'
        : parsed.playlistId
          ? 'Mi lista de YouTube'
          : 'Mi canción de YouTube');
    onAddCustomStation({
      label,
      url: urlDraft.trim(),
      videoId: parsed.videoId,
      playlistId: parsed.playlistId,
      directAudioUrl: parsed.directAudioUrl,
    });
    setUrlDraft('');
    setLabelDraft('');
    setUrlError(null);
    setShowAddUrl(false);
  };

  const activeCustomStation = customStations.find((s) => s.id === activeStationId);
  const currentExternalUrl = activeCustomStation?.url ?? YOUTUBE_ALBUM_URL;

  const effectiveDisplayVol = isMuted
    ? 0
    : isSpeechDucking
      ? Math.max(4, Math.round(volume * 0.32))
      : volume;

  const bufferPercent = Math.round(bufferFraction * 100);

  const showExpandedPanel = isExpanded || isMobileOpen;

  return (
    <>
      {/* Keep YouTube IFrame persistently mounted off-screen so audio never stops when opening/closing mobile sheet */}
      <div
        ref={playerMountRef}
        className="fixed -left-[9999px] -top-[9999px] w-[240px] h-[135px] pointer-events-none overflow-hidden"
        aria-hidden="true"
      />

      {/* Mobile backdrop when player panel is opened from topbar */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/45 backdrop-blur-[2px] md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <div
        className={`${
          isMobileOpen
            ? 'fixed z-40 left-3 right-3 top-[66px] flex justify-center md:block'
            : 'hidden md:block'
        } md:fixed md:z-20 md:top-auto md:right-auto md:bottom-20 md:left-5 max-w-[calc(100vw-24px)]`}
        aria-label="Reproductor de música de fondo"
      >
        <div className="glass-sacred rounded-2xl border border-white/12 shadow-2xl overflow-hidden transition-all duration-300 w-full max-w-[340px] md:w-[238px] lg:w-[278px]">
          {/* Expandable Volume, Stations & Buffer Telemetry Panel */}
          {showExpandedPanel && (
            <div className="px-3.5 pt-3.5 pb-3 border-b border-white/10 space-y-3 animate-fade-up bg-black/20">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-widest text-amber-300/85 font-semibold truncate">
                    {trackBadge}
                  </div>
                  <div className="text-xs text-slate-300/80 truncate">{trackAuthor}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href={currentExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-amber-200 transition-colors"
                    title="Abrir en YouTube"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {isMobileOpen && (
                    <button
                      type="button"
                      onClick={onCloseMobile}
                      className="md:hidden p-1.5 rounded-lg bg-white/10 text-slate-200 cursor-pointer"
                      aria-label="Cerrar panel de música"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

            {/* Custom YouTube Station Picker & Add URL */}
            <div className="space-y-1.5 pt-1 border-t border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1">
                  <Link2 className="w-3 h-3 text-amber-300/80" />
                  Música / Enlace YouTube
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddUrl((s) => !s);
                    setUrlError(null);
                  }}
                  className="text-[10px] text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-0.5 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  {showAddUrl ? 'Cancelar' : 'Pegar enlace'}
                </button>
              </div>

              {showAddUrl ? (
                <form onSubmit={handleSaveCustomUrl} className="space-y-1.5">
                  <input
                    type="text"
                    value={urlDraft}
                    onChange={(e) => {
                      setUrlDraft(e.target.value);
                      if (urlError) setUrlError(null);
                    }}
                    placeholder="Enlace YouTube o audio .mp3 directo..."
                    className="w-full rounded-lg bg-white/8 border border-white/15 px-2.5 py-1.5 text-[11px] text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400/60"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={labelDraft}
                      onChange={(e) => setLabelDraft(e.target.value)}
                      placeholder="Nombre (opcional)"
                      maxLength={36}
                      className="flex-1 rounded-lg bg-white/8 border border-white/15 px-2.5 py-1 text-[11px] text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400/60"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-semibold hover:brightness-110 cursor-pointer"
                    >
                      Guardar
                    </button>
                  </div>
                  {urlError && <div className="text-[10px] text-rose-300">{urlError}</div>}
                </form>
              ) : (
                <div className="space-y-1 max-h-24 overflow-y-auto custom-scroll">
                  <button
                    type="button"
                    onClick={() => onSelectStation(DEFAULT_STATION_ID)}
                    className={`w-full text-left px-2 py-1 rounded-lg text-[11px] transition-colors truncate cursor-pointer ${
                      activeStationId === DEFAULT_STATION_ID
                        ? 'bg-amber-400/20 text-amber-100 font-semibold'
                        : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    ★ Álbum de Oración (Predeterminado)
                  </button>
                  {customStations.map((st) => (
                    <div key={st.id} className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectStation(st.id)}
                        className={`flex-1 text-left px-2 py-1 rounded-lg text-[11px] transition-colors truncate cursor-pointer ${
                          activeStationId === st.id
                            ? 'bg-amber-400/20 text-amber-100 font-semibold'
                            : 'text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        ♪ {st.label}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveCustomStation(st.id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-300 cursor-pointer"
                        title="Eliminar enlace guardado"
                        aria-label="Eliminar enlace guardado"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Volume Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300/85 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    className="text-slate-200 hover:text-amber-200 transition-colors cursor-pointer"
                    title={isMuted ? 'Activar sonido' : 'Silenciar música'}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                    ) : volume < 35 ? (
                      <Volume1 className="w-3.5 h-3.5 text-amber-300" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                    )}
                  </button>
                  <span>Volumen de fondo</span>
                </span>
                <span className="font-semibold tabular-nums text-amber-200">
                  {effectiveDisplayVol}%
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (isMuted && val > 0) setIsMuted(false);
                  onVolumeChange(val);
                }}
                aria-label="Volumen de la música de fondo"
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-white/15 accent-amber-400"
              />

              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>
                  Búfer: {bufferPercent}%{bufferedAheadSec > 0 ? ` (+${bufferedAheadSec}s)` : ''}
                </span>
                {isSpeechDucking ? (
                  <span className="text-amber-300 flex items-center gap-1 font-medium">
                    <AudioLines className="w-3 h-3" />
                    Atenuado por lectura
                  </span>
                ) : (
                  <span>2º plano + anti-cortes</span>
                )}
              </div>
            </div>

            {errorMsg && (
              <div className="text-[11px] text-rose-200/90 bg-rose-500/15 border border-rose-400/25 rounded-xl px-2.5 py-1.5">
                {errorMsg}
              </div>
            )}
          </div>
        )}

        {/* Always-Visible Compact Mini-Player Bar */}
        <div className="px-3 py-2 flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={!isReady}
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md transition-all active:scale-95 disabled:opacity-45 cursor-pointer"
            style={{
              background: `linear-gradient(135deg, ${mysterySet.palette.primaryHex}, ${mysterySet.palette.accentHex})`,
              color: '#090d1f',
            }}
            title={
              isPlaying || isPrebuffering
                ? 'Pausar música de fondo'
                : 'Reproducir álbum en segundo plano'
            }
            aria-label={
              isPlaying || isPrebuffering
                ? 'Pausar música de fondo'
                : 'Reproducir música de fondo'
            }
          >
            {isPrebuffering || isBuffering ? (
              <span className="w-4 h-4 rounded-full border-2 border-slate-950/30 border-t-slate-950 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current translate-x-[1px]" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              {isPlaying && !isBuffering ? (
                <span className="inline-flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
                  <span
                    className="w-[2.5px] h-full rounded-full eq-bar-1 origin-bottom"
                    style={{ backgroundColor: mysterySet.palette.primaryHex }}
                  />
                  <span
                    className="w-[2.5px] h-full rounded-full eq-bar-2 origin-bottom"
                    style={{ backgroundColor: mysterySet.palette.glowHex }}
                  />
                  <span
                    className="w-[2.5px] h-full rounded-full eq-bar-3 origin-bottom"
                    style={{ backgroundColor: mysterySet.palette.accentHex }}
                  />
                </span>
              ) : (
                <Music2 className="w-3 h-3 text-slate-400 shrink-0" />
              )}
              <span className="text-xs font-semibold text-amber-50 truncate">{trackTitle}</span>
            </div>
            <div className="text-[10px] text-slate-300/75 truncate">
              {isPrebuffering
                ? 'Precargando búfer de audio...'
                : isBuffering
                  ? `Almacenando en búfer (${bufferPercent}%)...`
                  : isSpeechDucking && isPlaying
                    ? 'Atenuado · Escuchando oración'
                    : isPlaying
                      ? `Música de fondo · ${effectiveDisplayVol}%`
                      : isReady
                        ? 'Toca ▶ para escuchar el álbum'
                        : 'Preparando álbum...'}
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              disabled={!isReady}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
              title="Canción anterior"
              aria-label="Canción anterior"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={!isReady}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
              title="Siguiente canción"
              aria-label="Siguiente canción"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              className="p-1.5 rounded-lg text-slate-300 hover:text-amber-200 hover:bg-white/10 transition-colors cursor-pointer"
              title={isExpanded ? 'Ocultar volumen y enlaces' : 'Ajustar volumen, búfer y enlaces'}
              aria-label="Ajustar volumen y enlaces"
            >
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Live Buffer & Playback Progress Micro-Rail */}
        <div className="h-[3px] w-full bg-white/8 relative overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-white/25 transition-all duration-300"
            style={{ width: `${Math.min(100, bufferPercent)}%` }}
          />
          <div
            className="absolute inset-y-0 left-0 transition-all duration-300"
            style={{
              width: `${Math.min(100, Math.round(playFraction * 100))}%`,
              background: `linear-gradient(90deg, ${mysterySet.palette.primaryHex}, ${mysterySet.palette.glowHex})`,
            }}
          />
        </div>
      </div>
    </div>
    </>
  );
};

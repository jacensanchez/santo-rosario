import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { AboutModal } from './components/AboutModal';
import { AppearanceModal } from './components/AppearanceModal';
import { DecadeProgressBar } from './components/DecadeProgressBar';
import { EmausModal } from './components/EmausModal';
import { IntentionsDrawer } from './components/IntentionsDrawer';
import { JourneyModal } from './components/JourneyModal';
import { MobileMenuSheet } from './components/MobileMenuSheet';
import { MysterySelectorModal } from './components/MysterySelectorModal';
import { PrayerCard, type AutoPrayStatus } from './components/PrayerCard';
import { RosaryCanvas, RosaryCanvasHandle } from './components/RosaryCanvas';
import { TopNavBar } from './components/TopNavBar';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';
import { YouTubeMusicPlayer } from './components/YouTubeMusicPlayer';
import { getRecommendedMysterySetId } from './data/rosaryData';
import { usePwaInstall } from './hooks/usePwaInstall';
import { getLocalDateKey, useRosaryState } from './hooks/useRosaryState';
import { ROSARY_THEMES } from './three/rosaryMaterials';
import {
  triggerHapticBead,
  triggerHapticCompletion,
  triggerHapticMystery,
} from './utils/haptics';

const REMINDER_FIRED_KEY = 'santo_rosario_reminder_last_day';

export const App: React.FC = () => {
  const rosary = useRosaryState();
  const pwa = usePwaInstall();
  const canvasRef = useRef<RosaryCanvasHandle | null>(null);

  const [isMysteryModalOpen, setIsMysteryModalOpen] = useState(false);
  const [isEmausOpen, setIsEmausOpen] = useState(false);
  const [isJourneyOpen, setIsJourneyOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);
  const [isIntentionsOpen, setIsIntentionsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileMusicOpen, setIsMobileMusicOpen] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isRosaryLoaded, setIsRosaryLoaded] = useState(false);
  const [isStartupMusicSettled, setIsStartupMusicSettled] = useState(false);
  const [installGuideMode, setInstallGuideMode] = useState<'ios' | 'manual' | null>(null);
  const [burstNonce, setBurstNonce] = useState(0);
  const [autoPrayStatus, setAutoPrayStatus] = useState<AutoPrayStatus>({
    active: false,
    phase: 'idle',
    secondsLeft: 0,
  });
  const justAutoAdvancedRef = useRef(false);
  const autoTimersRef = useRef<{ timeoutId: number | null; intervalId: number | null }>({
    timeoutId: null,
    intervalId: null,
  });

  const recommendedToday = getRecommendedMysterySetId();
  const isRecommendedToday = rosary.mysterySetId === recommendedToday;

  // Startup safety timeout: if offline or YouTube takes too long, allow Auto-Pray to begin cleanly after 3.2s
  useEffect(() => {
    if (!isRosaryLoaded || isStartupMusicSettled) return;
    const t = window.setTimeout(() => setIsStartupMusicSettled(true), 3200);
    return () => window.clearTimeout(t);
  }, [isRosaryLoaded, isStartupMusicSettled]);

  // Sync ambient celestial pad preference with Web Audio engine
  useEffect(() => {
    soundEngine.setAmbient(rosary.preferences.ambientEnabled);
    return () => {
      soundEngine.setAmbient(false);
    };
  }, [rosary.preferences.ambientEnabled]);

  // Sync hybrid AI voice settings (Free Neural, ElevenLabs, or Browser) with audio engine
  useEffect(() => {
    soundEngine.setVoiceSettings({
      provider: rosary.preferences.voiceProvider,
      neuralVoiceId: rosary.preferences.neuralVoiceId,
      elevenLabsApiKey: rosary.preferences.elevenLabsApiKey,
      elevenLabsVoiceId: rosary.preferences.elevenLabsVoiceId,
      elevenLabsModel: rosary.preferences.elevenLabsModel,
      voiceURI: rosary.preferences.voiceURI,
      rate: rosary.preferences.voiceRate,
      pitch: rosary.preferences.voicePitch,
    });
  }, [
    rosary.preferences.voiceProvider,
    rosary.preferences.neuralVoiceId,
    rosary.preferences.elevenLabsApiKey,
    rosary.preferences.elevenLabsVoiceId,
    rosary.preferences.elevenLabsModel,
    rosary.preferences.voiceURI,
    rosary.preferences.voiceRate,
    rosary.preferences.voicePitch,
  ]);

  // Guided voice auto-narration when voiceEnabled is active (skipped when Auto-Pray manages timing)
  useEffect(() => {
    if (rosary.preferences.autoPrayEnabled) return;
    if (rosary.preferences.voiceEnabled) {
      soundEngine.speak(rosary.currentStep.spokenText);
    } else {
      soundEngine.stopSpeech();
    }
  }, [rosary.preferences.voiceEnabled, rosary.preferences.autoPrayEnabled, rosary.currentStep]);

  // Keep mobile screen awake while hands-free Auto-Pray mode is active (Wake Lock API)
  useEffect(() => {
    if (!rosary.preferences.autoPrayEnabled) return;
    let sentinel: { release?: () => Promise<void> } | null = null;
    let cancelled = false;

    const requestLock = async () => {
      try {
        const nav = navigator as unknown as {
          wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
        };
        if (nav.wakeLock && !cancelled) {
          sentinel = await nav.wakeLock.request('screen');
        }
      } catch {
        // ignore unsupported browsers
      }
    };

    void requestLock();
    const onVis = () => {
      if (document.visibilityState === 'visible') void requestLock();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      void sentinel?.release?.();
    };
  }, [rosary.preferences.autoPrayEnabled]);

  // Daily Prayer Reminder scheduler (runs while app is open / installed PWA)
  useEffect(() => {
    if (!rosary.preferences.reminderEnabled) return;

    const checkReminder = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const todayKey = getLocalDateKey(now);
      const lastFired = window.localStorage.getItem(REMINDER_FIRED_KEY);

      if (hhmm === rosary.preferences.reminderTime && lastFired !== todayKey) {
        window.localStorage.setItem(REMINDER_FIRED_KEY, todayKey);
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          new Notification('Santo Rosario · Momento de Oración', {
            body: `Es hora de rezar los ${rosary.currentMysterySet.name}. ¡Jesucristo ha Resucitado!`,
            icon: '/icons/icon-192.png',
          });
        }
        if (rosary.preferences.soundEnabled) {
          soundEngine.playMysteryBell();
        }
      }
    };

    checkReminder();
    const id = window.setInterval(checkReminder, 30000);
    return () => window.clearInterval(id);
  }, [
    rosary.preferences.reminderEnabled,
    rosary.preferences.reminderTime,
    rosary.preferences.soundEnabled,
    rosary.currentMysterySet.name,
  ]);

  const handleToggleReminder = useCallback(async () => {
    const nextEnabled = !rosary.preferences.reminderEnabled;
    if (
      nextEnabled &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'default'
    ) {
      try {
        await Notification.requestPermission();
      } catch {
        // fallback gracefully
      }
    }
    rosary.updatePreferences({ reminderEnabled: nextEnabled });
  }, [rosary]);

  const handleNext = useCallback(() => {
    const { finished, next } = rosary.nextStep();
    setBurstNonce((n) => n + 1);

    if (finished) {
      if (rosary.preferences.autoPrayEnabled) {
        rosary.updatePreferences({ autoPrayEnabled: false });
      }
      triggerHapticCompletion(rosary.preferences.hapticsEnabled);
      if (rosary.preferences.soundEnabled) {
        soundEngine.playCompletionChord();
      }
      canvasRef.current?.triggerCelebration();
      return;
    }

    const isMajor =
      next.isMajorTransition || next.beadKind === 'large' || next.beadKind === 'medallion';

    if (isMajor) {
      triggerHapticMystery(rosary.preferences.hapticsEnabled);
    } else {
      triggerHapticBead(rosary.preferences.hapticsEnabled);
    }

    if (rosary.preferences.soundEnabled) {
      if (isMajor) {
        soundEngine.playMysteryBell();
      } else {
        soundEngine.playBeadChime(next.index);
      }
    }
  }, [rosary]);

  const handleNextRef = useRef(handleNext);
  handleNextRef.current = handleNext;

  // Hands-Free Auto-Pray State Machine:
  // 1) Wait a few seconds before starting -> 2) Speak current prayer -> 3) Wait a few seconds -> 4) Advance automatically
  useEffect(() => {
    const clearAutoTimers = () => {
      if (autoTimersRef.current.timeoutId !== null) {
        window.clearTimeout(autoTimersRef.current.timeoutId);
        autoTimersRef.current.timeoutId = null;
      }
      if (autoTimersRef.current.intervalId !== null) {
        window.clearInterval(autoTimersRef.current.intervalId);
        autoTimersRef.current.intervalId = null;
      }
    };

    const isModalBlocking =
      isMysteryModalOpen ||
      isEmausOpen ||
      isJourneyOpen ||
      isVoiceModalOpen ||
      isAppearanceOpen ||
      isIntentionsOpen ||
      isAboutOpen ||
      isMobileMenuOpen ||
      installGuideMode !== null ||
      rosary.isCompletedModalOpen;

    // Coordinated startup sequence: Rosary 3D loaded -> Music started/settled -> Auto-Pray begins!
    const startupSequenceReady = isRosaryLoaded && isStartupMusicSettled;

    if (!rosary.preferences.autoPrayEnabled || !startupSequenceReady || isModalBlocking) {
      clearAutoTimers();
      if (!rosary.preferences.autoPrayEnabled) {
        justAutoAdvancedRef.current = false;
        setAutoPrayStatus({ active: false, phase: 'idle', secondsLeft: 0 });
      }
      return;
    }

    let cancelled = false;
    const delaySec = Math.max(1, rosary.preferences.autoPrayDelaySec || 3);
    const cameFromAutoAdvance = justAutoAdvancedRef.current;
    justAutoAdvancedRef.current = false;

    const startCountdown = (
      phase: 'pre-delay' | 'post-delay',
      durationMs: number,
      onDone: () => void
    ) => {
      clearAutoTimers();
      const endAt = Date.now() + durationMs;
      setAutoPrayStatus({
        active: true,
        phase,
        secondsLeft: Math.max(1, Math.ceil(durationMs / 1000)),
      });

      autoTimersRef.current.intervalId = window.setInterval(() => {
        if (cancelled) return;
        const left = Math.max(1, Math.ceil((endAt - Date.now()) / 1000));
        setAutoPrayStatus({ active: true, phase, secondsLeft: left });
      }, 250);

      autoTimersRef.current.timeoutId = window.setTimeout(() => {
        clearAutoTimers();
        if (!cancelled) onDone();
      }, durationMs);
    };

    const beginSpeakingStep = () => {
      if (cancelled) return;
      setAutoPrayStatus({ active: true, phase: 'speaking', secondsLeft: 0 });
      soundEngine.speak(rosary.currentStep.spokenText, {
        onEnd: () => {
          if (cancelled) return;
          const isFinalStep = rosary.stepIndex >= rosary.steps.length - 1;
          startCountdown('post-delay', delaySec * 1000, () => {
            if (cancelled) return;
            justAutoAdvancedRef.current = !isFinalStep;
            handleNextRef.current();
          });
        },
      });
    };

    // Wait full contemplative delay when initiating Auto-Pray; brief 750ms beat after bell when auto-advancing
    if (cameFromAutoAdvance) {
      setAutoPrayStatus({ active: true, phase: 'speaking', secondsLeft: 0 });
      autoTimersRef.current.timeoutId = window.setTimeout(beginSpeakingStep, 750);
    } else {
      startCountdown('pre-delay', delaySec * 1000, beginSpeakingStep);
    }

    return () => {
      cancelled = true;
      clearAutoTimers();
      soundEngine.stopSpeech();
    };
  }, [
    rosary.preferences.autoPrayEnabled,
    rosary.preferences.autoPrayDelaySec,
    rosary.currentStep,
    rosary.stepIndex,
    rosary.steps.length,
    rosary.isCompletedModalOpen,
    isMysteryModalOpen,
    isEmausOpen,
    isJourneyOpen,
    isVoiceModalOpen,
    isAppearanceOpen,
    isIntentionsOpen,
    isAboutOpen,
    isMobileMenuOpen,
    installGuideMode,
    isRosaryLoaded,
    isStartupMusicSettled,
  ]);

  const handlePrev = useCallback(() => {
    triggerHapticBead(rosary.preferences.hapticsEnabled);
    rosary.prevStep();
  }, [rosary]);

  const handleSelectStep = useCallback(
    (idx: number) => {
      rosary.goToStep(idx);
      setBurstNonce((n) => n + 1);
      triggerHapticBead(rosary.preferences.hapticsEnabled);
      if (rosary.preferences.soundEnabled) {
        soundEngine.playBeadChime(idx);
      }
    },
    [rosary]
  );

  const handleSelectBead = useCallback(
    (beadId: string) => {
      rosary.goToBead(beadId);
      setBurstNonce((n) => n + 1);
      triggerHapticBead(rosary.preferences.hapticsEnabled);
      if (rosary.preferences.soundEnabled) {
        soundEngine.playBeadChime(beadId.length);
      }
    },
    [rosary]
  );

  const handleInstallApp = useCallback(async () => {
    const res = await pwa.promptInstall();
    if (res === 'ios' || res === 'manual') {
      setInstallGuideMode(res);
    }
  }, [pwa]);

  // Keyboard shortcuts: Space / Enter / Right Arrow to advance, Left Arrow to go back, Escape exits Family TV mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        isMysteryModalOpen ||
        isEmausOpen ||
        isJourneyOpen ||
        isVoiceModalOpen ||
        isAppearanceOpen ||
        isIntentionsOpen ||
        isAboutOpen ||
        installGuideMode !== null ||
        rosary.isCompletedModalOpen
      ) {
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;

      if (e.code === 'Escape' && rosary.preferences.familyMode) {
        rosary.updatePreferences({ familyMode: false });
        return;
      }

      if (e.code === 'Space' || e.code === 'ArrowRight' || e.code === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleNext,
    handlePrev,
    isMysteryModalOpen,
    isEmausOpen,
    isJourneyOpen,
    isVoiceModalOpen,
    isAppearanceOpen,
    isIntentionsOpen,
    isAboutOpen,
    installGuideMode,
    rosary,
  ]);

  const activeIntentionsCount = rosary.intentions.filter((i) => !i.offered).length;
  const candleVisible = rosary.preferences.candleEnabled && activeIntentionsCount > 0;

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Interactive 3D Three.js Rosary Stage */}
      <RosaryCanvas
        ref={canvasRef}
        palette={rosary.currentMysterySet.palette}
        mysterySetId={rosary.mysterySetId}
        materialId={rosary.preferences.materialId}
        bloomEnabled={rosary.preferences.bloomEnabled}
        emblemEnabled={rosary.preferences.emblemEnabled}
        pendulumEnabled={rosary.preferences.pendulumEnabled}
        emausEmblemMode={rosary.preferences.themeId === 'emaus'}
        candleVisible={candleVisible}
        activeBeadId={rosary.currentStep.beadId}
        completedBeadIds={rosary.completedBeadIds}
        cameraMode={rosary.preferences.cameraMode}
        steps={rosary.steps}
        burstNonce={burstNonce}
        onSelectBead={handleSelectBead}
        onReady={() => setIsRosaryLoaded(true)}
      />

      {/* Top Navigation & Controls */}
      <TopNavBar
        mysterySet={rosary.currentMysterySet}
        isRecommendedToday={isRecommendedToday}
        completedCount={rosary.completedCount}
        currentStreak={rosary.streaks.currentStreak}
        intentionsCount={activeIntentionsCount}
        preferences={rosary.preferences}
        canInstallApp={pwa.canInstallNative || pwa.isIosInstallable}
        isOnline={pwa.isOnline}
        isMusicPlaying={isMusicPlaying}
        onOpenMysterySelector={() => setIsMysteryModalOpen(true)}
        onOpenEmaus={() => setIsEmausOpen(true)}
        onOpenJourney={() => setIsJourneyOpen(true)}
        onOpenVoiceSettings={() => setIsVoiceModalOpen(true)}
        onOpenAppearance={() => setIsAppearanceOpen(true)}
        onOpenIntentions={() => setIsIntentionsOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onOpenMobileMusic={() => setIsMobileMusicOpen((v) => !v)}
        onInstallApp={handleInstallApp}
        onToggleFamilyMode={() =>
          rosary.updatePreferences({ familyMode: !rosary.preferences.familyMode })
        }
        onToggleCameraMode={() =>
          rosary.updatePreferences({
            cameraMode: rosary.preferences.cameraMode === 'focus' ? 'overview' : 'focus',
          })
        }
        onRecenterCamera={() => canvasRef.current?.recenterCamera()}
        onToggleSound={() =>
          rosary.updatePreferences({ soundEnabled: !rosary.preferences.soundEnabled })
        }
        onToggleAmbient={() =>
          rosary.updatePreferences({ ambientEnabled: !rosary.preferences.ambientEnabled })
        }
      />

      {/* Floating Glassmorphic Prayer Card (supports Swipe, Family TV Mode, Auto-Pray & Mobile Bottom Sheet) */}
      <PrayerCard
        step={rosary.currentStep}
        steps={rosary.steps}
        stepIndex={rosary.stepIndex}
        totalSteps={rosary.steps.length}
        progressPercent={rosary.progressPercent}
        mysterySet={rosary.currentMysterySet}
        preferences={rosary.preferences}
        autoPrayStatus={autoPrayStatus}
        intentions={rosary.intentions}
        onNext={handleNext}
        onPrev={handlePrev}
        onSelectStep={handleSelectStep}
        onReset={() => {
          soundEngine.stopSpeech();
          rosary.updatePreferences({ autoPrayEnabled: false });
          rosary.resetRosary();
        }}
        onSpeakNow={() => soundEngine.speak(rosary.currentStep.spokenText)}
        onToggleAutoPray={() => {
          const nextAuto = !rosary.preferences.autoPrayEnabled;
          if (!nextAuto) soundEngine.stopSpeech();
          rosary.updatePreferences({ autoPrayEnabled: nextAuto });
        }}
        onChangeAutoPrayDelay={(autoPrayDelaySec) =>
          rosary.updatePreferences({ autoPrayDelaySec })
        }
        onToggleFontSize={() =>
          rosary.updatePreferences({
            fontSize: rosary.preferences.fontSize === 'normal' ? 'large' : 'normal',
          })
        }
        onToggleFamilyMode={() =>
          rosary.updatePreferences({ familyMode: !rosary.preferences.familyMode })
        }
      />

      {/* Compact Background YouTube Album Player (desktop bottom-left; mobile header drawer) */}
      <YouTubeMusicPlayer
        mysterySet={rosary.currentMysterySet}
        volume={rosary.preferences.musicVolume}
        activeStationId={rosary.preferences.activeStationId}
        customStations={rosary.preferences.customStations}
        rosaryReady={isRosaryLoaded}
        isMobileOpen={isMobileMusicOpen}
        onCloseMobile={() => setIsMobileMusicOpen(false)}
        onPlayingStateChange={setIsMusicPlaying}
        onMusicAutoStartSettled={() => setIsStartupMusicSettled(true)}
        onVolumeChange={(musicVolume) => rosary.updatePreferences({ musicVolume })}
        onSelectStation={(activeStationId) => rosary.updatePreferences({ activeStationId })}
        onAddCustomStation={rosary.addCustomStation}
        onRemoveCustomStation={rosary.removeCustomStation}
        onPlaybackStart={() => {
          if (rosary.preferences.ambientEnabled) {
            rosary.updatePreferences({ ambientEnabled: false });
          }
        }}
      />

      {/* Bottom Interactive Decade Progress Bar */}
      <DecadeProgressBar
        steps={rosary.steps}
        currentStepIndex={rosary.stepIndex}
        mysterySet={rosary.currentMysterySet}
        progressPercent={rosary.progressPercent}
        onSelectStep={handleSelectStep}
      />

      {/* Modals & Drawers */}
      <MysterySelectorModal
        isOpen={isMysteryModalOpen}
        selectedSetId={rosary.mysterySetId}
        onSelect={(setId) => {
          rosary.selectMysterySet(setId, true);
          if (rosary.preferences.soundEnabled) {
            soundEngine.playMysteryBell();
          }
        }}
        onClose={() => setIsMysteryModalOpen(false)}
      />

      <AppearanceModal
        isOpen={isAppearanceOpen}
        themeId={rosary.preferences.themeId}
        bloomEnabled={rosary.preferences.bloomEnabled}
        emblemEnabled={rosary.preferences.emblemEnabled}
        pendulumEnabled={rosary.preferences.pendulumEnabled}
        onSelectTheme={(themeId) => {
          const theme = ROSARY_THEMES[themeId];
          rosary.updatePreferences({
            themeId,
            materialId: theme.materialId,
            bloomEnabled: theme.bloomEnabled,
            emblemEnabled: theme.emblemEnabled,
            pendulumEnabled: theme.pendulumEnabled,
            emaus:
              themeId === 'emaus'
                ? { ...rosary.preferences.emaus, enabled: true }
                : rosary.preferences.emaus,
          });
          if (rosary.preferences.soundEnabled) {
            soundEngine.playBeadChime(2);
          }
        }}
        onToggleBloom={() =>
          rosary.updatePreferences({ bloomEnabled: !rosary.preferences.bloomEnabled })
        }
        onToggleEmblem={() =>
          rosary.updatePreferences({ emblemEnabled: !rosary.preferences.emblemEnabled })
        }
        onTogglePendulum={() =>
          rosary.updatePreferences({ pendulumEnabled: !rosary.preferences.pendulumEnabled })
        }
        onClose={() => setIsAppearanceOpen(false)}
      />

      <EmausModal
        isOpen={isEmausOpen}
        profile={rosary.preferences.emaus}
        activeThemeId={rosary.preferences.themeId}
        onUpdateProfile={(patch) =>
          rosary.updatePreferences({
            emaus: { ...rosary.preferences.emaus, ...patch },
          })
        }
        onActivateEmausTheme={() => {
          const theme = ROSARY_THEMES.emaus;
          rosary.updatePreferences({
            themeId: 'emaus',
            materialId: theme.materialId,
            bloomEnabled: theme.bloomEnabled,
            emblemEnabled: theme.emblemEnabled,
            pendulumEnabled: theme.pendulumEnabled,
            emaus: { ...rosary.preferences.emaus, enabled: true },
          });
          if (rosary.preferences.soundEnabled) {
            soundEngine.playMysteryBell();
          }
          canvasRef.current?.triggerResurrectionGlow();
        }}
        onResurrectionResponse={() => {
          triggerHapticCompletion(rosary.preferences.hapticsEnabled);
          if (rosary.preferences.soundEnabled) {
            soundEngine.playCompletionChord();
          }
          canvasRef.current?.triggerResurrectionGlow();
        }}
        onSpeakPrayer={(text) => soundEngine.speak(text)}
        onClose={() => setIsEmausOpen(false)}
      />

      <JourneyModal
        isOpen={isJourneyOpen}
        history={rosary.history}
        completedCount={rosary.completedCount}
        currentStreak={rosary.streaks.currentStreak}
        bestStreak={rosary.streaks.bestStreak}
        reminderEnabled={rosary.preferences.reminderEnabled}
        reminderTime={rosary.preferences.reminderTime}
        currentMysterySet={rosary.currentMysterySet}
        emausProfile={rosary.preferences.emaus}
        onToggleReminder={() => void handleToggleReminder()}
        onChangeReminderTime={(reminderTime) => rosary.updatePreferences({ reminderTime })}
        onClose={() => setIsJourneyOpen(false)}
      />

      <VoiceSettingsModal
        isOpen={isVoiceModalOpen}
        voiceEnabled={rosary.preferences.voiceEnabled}
        autoPrayEnabled={rosary.preferences.autoPrayEnabled}
        autoPrayDelaySec={rosary.preferences.autoPrayDelaySec}
        voiceProvider={rosary.preferences.voiceProvider}
        neuralVoiceId={rosary.preferences.neuralVoiceId}
        elevenLabsApiKey={rosary.preferences.elevenLabsApiKey}
        elevenLabsVoiceId={rosary.preferences.elevenLabsVoiceId}
        elevenLabsModel={rosary.preferences.elevenLabsModel}
        selectedVoiceURI={rosary.preferences.voiceURI}
        voiceRate={rosary.preferences.voiceRate}
        voicePitch={rosary.preferences.voicePitch}
        onToggleVoiceEnabled={() =>
          rosary.updatePreferences({ voiceEnabled: !rosary.preferences.voiceEnabled })
        }
        onToggleAutoPray={() => {
          const nextAuto = !rosary.preferences.autoPrayEnabled;
          if (!nextAuto) soundEngine.stopSpeech();
          rosary.updatePreferences({ autoPrayEnabled: nextAuto });
        }}
        onChangeAutoPrayDelay={(autoPrayDelaySec) =>
          rosary.updatePreferences({ autoPrayDelaySec })
        }
        onChangeProvider={(voiceProvider) => rosary.updatePreferences({ voiceProvider })}
        onSelectNeuralVoice={(neuralVoiceId) => rosary.updatePreferences({ neuralVoiceId })}
        onChangeElevenLabsKey={(elevenLabsApiKey) => rosary.updatePreferences({ elevenLabsApiKey })}
        onSelectElevenLabsVoice={(elevenLabsVoiceId) =>
          rosary.updatePreferences({ elevenLabsVoiceId })
        }
        onChangeElevenLabsModel={(elevenLabsModel) => rosary.updatePreferences({ elevenLabsModel })}
        onSelectBrowserVoice={(voiceURI) => rosary.updatePreferences({ voiceURI })}
        onChangeRate={(voiceRate) => rosary.updatePreferences({ voiceRate })}
        onChangePitch={(voicePitch) => rosary.updatePreferences({ voicePitch })}
        onClose={() => setIsVoiceModalOpen(false)}
      />

      <IntentionsDrawer
        isOpen={isIntentionsOpen}
        intentions={rosary.intentions}
        emausEnabled={rosary.preferences.emaus.enabled}
        candleEnabled={rosary.preferences.candleEnabled}
        onToggleCandle={() =>
          rosary.updatePreferences({ candleEnabled: !rosary.preferences.candleEnabled })
        }
        onAdd={rosary.addIntention}
        onToggleOffered={rosary.toggleIntentionOffered}
        onRemove={rosary.removeIntention}
        onClose={() => setIsIntentionsOpen(false)}
      />

      <MobileMenuSheet
        isOpen={isMobileMenuOpen}
        mysterySet={rosary.currentMysterySet}
        preferences={rosary.preferences}
        currentStreak={rosary.streaks.currentStreak}
        intentionsCount={activeIntentionsCount}
        canInstallApp={pwa.showInstallOption}
        onClose={() => setIsMobileMenuOpen(false)}
        onOpenAppearance={() => setIsAppearanceOpen(true)}
        onOpenEmaus={() => setIsEmausOpen(true)}
        onOpenJourney={() => setIsJourneyOpen(true)}
        onOpenIntentions={() => setIsIntentionsOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        onToggleSound={() =>
          rosary.updatePreferences({ soundEnabled: !rosary.preferences.soundEnabled })
        }
        onToggleAmbient={() =>
          rosary.updatePreferences({ ambientEnabled: !rosary.preferences.ambientEnabled })
        }
        onToggleFamilyMode={() =>
          rosary.updatePreferences({ familyMode: !rosary.preferences.familyMode })
        }
        onInstallApp={handleInstallApp}
      />

      <AboutModal
        isOpen={isAboutOpen || rosary.isCompletedModalOpen}
        communityLabel={rosary.preferences.emaus.communityLabel}
        completion={
          rosary.isCompletedModalOpen
            ? {
                mysterySet: rosary.currentMysterySet,
                completedCount: rosary.completedCount,
                streakDays: rosary.streaks.currentStreak,
                emausProfile: rosary.preferences.emaus,
                onContemplate: () => {
                  rosary.setIsCompletedModalOpen(false);
                  rosary.updatePreferences({ cameraMode: 'overview' });
                },
                onStartNew: () => {
                  rosary.resetRosary();
                  rosary.updatePreferences({ cameraMode: 'focus' });
                },
              }
            : undefined
        }
        onClose={() => {
          setIsAboutOpen(false);
          rosary.setIsCompletedModalOpen(false);
        }}
      />

      {/* Smart PWA Install Guide (for WhatsApp WebView, iOS Safari, or browsers before native prompt) */}
      {installGuideMode !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cómo instalar Santo Rosario en tu teléfono"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fade-up"
          onClick={() => setInstallGuideMode(null)}
        >
          <div
            className="glass-sacred rounded-3xl max-w-sm w-full p-6 text-left space-y-4 border border-amber-300/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <h3 className="font-display text-lg font-semibold text-amber-50">
                {installGuideMode === 'ios'
                  ? 'Instalar en iPhone / iPad'
                  : 'Instalar Santo Rosario'}
              </h3>
              <p className="text-xs text-amber-200/80 mt-0.5">
                Ábrela como App desde tu pantalla de inicio
              </p>
            </div>

            {installGuideMode === 'ios' ? (
              <ol className="text-sm text-slate-200 space-y-2.5 leading-relaxed list-decimal list-inside">
                {pwa.isInAppBrowser && (
                  <li>
                    Si abriste este enlace desde <strong className="text-amber-200">WhatsApp</strong>,
                    toca el ícono de <strong className="text-amber-200">Safari</strong> (abajo a la
                    derecha).
                  </li>
                )}
                <li>
                  Toca el botón <strong className="text-amber-200">Compartir</strong> (cuadro con
                  flecha hacia arriba) en Safari.
                </li>
                <li>
                  Elige <strong className="text-amber-200">«Añadir a pantalla de inicio»</strong> y
                  toca <strong className="text-amber-200">Añadir</strong>.
                </li>
              </ol>
            ) : (
              <ol className="text-sm text-slate-200 space-y-2.5 leading-relaxed list-decimal list-inside">
                <li>
                  Si abriste este enlace desde <strong className="text-amber-200">WhatsApp</strong>,
                  toca los tres puntos <strong className="text-amber-200">⋮</strong> (arriba a la
                  derecha) y elige <strong className="text-amber-200">«Abrir en Chrome»</strong>.
                </li>
                <li>
                  En Chrome, toca <strong className="text-amber-200">⋮</strong> y selecciona{' '}
                  <strong className="text-amber-200">«Instalar aplicación»</strong> o{' '}
                  <strong className="text-amber-200">«Añadir a pantalla de inicio»</strong>.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setInstallGuideMode(null)}
              className="w-full py-2.5 rounded-xl bg-amber-400 text-slate-950 text-sm font-semibold hover:brightness-110 transition-all cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

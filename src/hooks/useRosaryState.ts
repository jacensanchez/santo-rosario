import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  buildRosarySteps,
  getRecommendedMysterySetId,
  MYSTERY_SETS,
} from '../data/rosaryData';
import {
  CustomMusicStation,
  IntentionItem,
  MysterySetId,
  PrayerHistoryEntry,
  PrayerStep,
  RosaryPreferences,
} from '../types/rosary';

const STORAGE_KEY = 'rosarium_3d_state_v1';

interface PersistedState {
  mysterySetId: MysterySetId;
  stepIndex: number;
  completedCount: number;
  history: PrayerHistoryEntry[];
  intentions: IntentionItem[];
  preferences: RosaryPreferences;
}

const DEFAULT_EMAUS_LABEL = 'R3 Hombres · Parroquia Santo Tomás de Villanueva';

const DEFAULT_PREFS: RosaryPreferences = {
  soundEnabled: true,
  ambientEnabled: false,
  voiceEnabled: false,
  autoPrayEnabled: false,
  autoPrayDelaySec: 3,
  voiceProvider: 'neural',
  neuralVoiceId: 'es-CO-SalomeNeural',
  elevenLabsApiKey: '',
  elevenLabsVoiceId: 'EXAVITQu4vr4xnSDxMaL',
  elevenLabsModel: 'eleven_flash_v2_5',
  voiceURI: '',
  voiceRate: 0.9,
  voicePitch: 0.98,
  hapticsEnabled: true,
  familyMode: false,
  candleEnabled: true,
  reminderEnabled: false,
  reminderTime: '20:00',
  musicVolume: 22,
  activeStationId: 'default-emaus',
  customStations: [],
  cameraMode: 'focus',
  fontSize: 'normal',
  themeId: 'clasico',
  materialId: 'oro-zafiro',
  bloomEnabled: false,
  emblemEnabled: false,
  pendulumEnabled: false,
  emaus: {
    enabled: true,
    communityLabel: DEFAULT_EMAUS_LABEL,
  },
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateStreaks(history: PrayerHistoryEntry[]): {
  currentStreak: number;
  bestStreak: number;
} {
  if (history.length === 0) return { currentStreak: 0, bestStreak: 0 };
  const uniqueDays = Array.from(new Set(history.map((h) => h.dateKey))).sort();

  // Compute best streak across all sorted unique days
  let bestStreak = 1;
  let run = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(`${uniqueDays[i - 1]}T12:00:00`);
    const curr = new Date(`${uniqueDays[i]}T12:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (diffDays === 1) {
      run += 1;
      if (run > bestStreak) bestStreak = run;
    } else if (diffDays > 1) {
      run = 1;
    }
  }

  // Compute current active streak ending today or yesterday
  const daySet = new Set(uniqueDays);
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const yesterday = new Date(today.getTime() - 86400000);
  const yesterdayKey = getLocalDateKey(yesterday);

  let cursor: Date | null = daySet.has(todayKey)
    ? today
    : daySet.has(yesterdayKey)
      ? yesterday
      : null;

  let currentStreak = 0;
  while (cursor && daySet.has(getLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor = new Date(cursor.getTime() - 86400000);
  }

  return { currentStreak, bestStreak };
}

function loadInitialState(): PersistedState {
  const recommended = getRecommendedMysterySetId();
  if (typeof window === 'undefined') {
    return {
      mysterySetId: recommended,
      stepIndex: 0,
      completedCount: 0,
      history: [],
      intentions: [],
      preferences: DEFAULT_PREFS,
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        mysterySetId: recommended,
        stepIndex: 0,
        completedCount: 0,
        history: [],
        intentions: [],
        preferences: DEFAULT_PREFS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const rawPrefs: Partial<RosaryPreferences> = parsed.preferences ?? {};
    const mergedEmaus = {
      enabled: rawPrefs.emaus?.enabled ?? DEFAULT_PREFS.emaus.enabled,
      communityLabel:
        rawPrefs.emaus?.communityLabel && rawPrefs.emaus.communityLabel.trim().length > 0
          ? rawPrefs.emaus.communityLabel
          : DEFAULT_EMAUS_LABEL,
    };
    const mergedPrefs: RosaryPreferences = rawPrefs.themeId
      ? {
          ...DEFAULT_PREFS,
          ...rawPrefs,
          customStations: Array.isArray(rawPrefs.customStations) ? rawPrefs.customStations : [],
          emaus: mergedEmaus,
        }
      : {
          ...DEFAULT_PREFS,
          soundEnabled: rawPrefs.soundEnabled ?? DEFAULT_PREFS.soundEnabled,
          ambientEnabled: rawPrefs.ambientEnabled ?? DEFAULT_PREFS.ambientEnabled,
          voiceEnabled: rawPrefs.voiceEnabled ?? DEFAULT_PREFS.voiceEnabled,
          musicVolume: rawPrefs.musicVolume ?? DEFAULT_PREFS.musicVolume,
          cameraMode: rawPrefs.cameraMode ?? DEFAULT_PREFS.cameraMode,
          fontSize: rawPrefs.fontSize ?? DEFAULT_PREFS.fontSize,
          emaus: mergedEmaus,
        };
    return {
      mysterySetId:
        parsed.mysterySetId && MYSTERY_SETS[parsed.mysterySetId]
          ? parsed.mysterySetId
          : recommended,
      stepIndex: typeof parsed.stepIndex === 'number' && parsed.stepIndex >= 0 ? parsed.stepIndex : 0,
      completedCount: typeof parsed.completedCount === 'number' ? parsed.completedCount : 0,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      intentions: Array.isArray(parsed.intentions) ? parsed.intentions : [],
      preferences: mergedPrefs,
    };
  } catch {
    return {
      mysterySetId: recommended,
      stepIndex: 0,
      completedCount: 0,
      history: [],
      intentions: [],
      preferences: DEFAULT_PREFS,
    };
  }
}

export function useRosaryState() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [isCompletedModalOpen, setIsCompletedModalOpen] = useState(false);

  const steps: PrayerStep[] = useMemo(
    () => buildRosarySteps(state.mysterySetId),
    [state.mysterySetId]
  );

  const safeStepIndex = Math.min(state.stepIndex, steps.length - 1);
  const currentStep = steps[safeStepIndex];
  const currentMysterySet = MYSTERY_SETS[state.mysterySetId];

  // Collect all unique beadIds completed strictly before currentStep
  const completedBeadIds = useMemo(() => {
    const ids = new Set<string>();
    for (let i = 0; i < safeStepIndex; i++) {
      ids.add(steps[i].beadId);
    }
    if (isCompletedModalOpen) {
      steps.forEach((s) => ids.add(s.beadId));
    }
    return Array.from(ids);
  }, [steps, safeStepIndex, isCompletedModalOpen]);

  // Persist to LocalStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const nextStep = useCallback((): { finished: boolean; next: PrayerStep } => {
    if (safeStepIndex >= steps.length - 1) {
      setIsCompletedModalOpen(true);
      const entry: PrayerHistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dateKey: getLocalDateKey(),
        completedAt: Date.now(),
        mysterySetId: state.mysterySetId,
      };
      setState((prev) => ({
        ...prev,
        completedCount: prev.completedCount + 1,
        history: [entry, ...prev.history],
      }));
      return { finished: true, next: steps[steps.length - 1] };
    }
    const nextIdx = safeStepIndex + 1;
    setState((prev) => ({ ...prev, stepIndex: nextIdx }));
    return { finished: false, next: steps[nextIdx] };
  }, [safeStepIndex, steps, state.mysterySetId]);

  const prevStep = useCallback(() => {
    setState((prev) => ({
      ...prev,
      stepIndex: Math.max(0, prev.stepIndex - 1),
    }));
  }, []);

  const goToStep = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(steps.length - 1, index));
      setIsCompletedModalOpen(false);
      setState((prev) => ({ ...prev, stepIndex: clamped }));
    },
    [steps.length]
  );

  const goToBead = useCallback(
    (beadId: string) => {
      const found = steps.findIndex((s) => s.beadId === beadId);
      if (found >= 0) {
        goToStep(found);
      }
    },
    [steps, goToStep]
  );

  const selectMysterySet = useCallback((setId: MysterySetId, resetProgress = true) => {
    setIsCompletedModalOpen(false);
    setState((prev) => ({
      ...prev,
      mysterySetId: setId,
      stepIndex: resetProgress ? 0 : prev.stepIndex,
    }));
  }, []);

  const resetRosary = useCallback(() => {
    setIsCompletedModalOpen(false);
    setState((prev) => ({ ...prev, stepIndex: 0 }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<RosaryPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const addIntention = useCallback((text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const item: IntentionItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text: clean,
      createdAt: Date.now(),
      offered: false,
    };
    setState((prev) => ({
      ...prev,
      intentions: [item, ...prev.intentions],
    }));
  }, []);

  const toggleIntentionOffered = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      intentions: prev.intentions.map((it) =>
        it.id === id ? { ...it, offered: !it.offered } : it
      ),
    }));
  }, []);

  const removeIntention = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      intentions: prev.intentions.filter((it) => it.id !== id),
    }));
  }, []);

  const addCustomStation = useCallback((station: Omit<CustomMusicStation, 'id'>) => {
    const id = `custom-${Date.now()}`;
    const newStation: CustomMusicStation = { ...station, id };
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        activeStationId: id,
        customStations: [newStation, ...prev.preferences.customStations].slice(0, 8),
      },
    }));
  }, []);

  const removeCustomStation = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        activeStationId:
          prev.preferences.activeStationId === id
            ? 'default-emaus'
            : prev.preferences.activeStationId,
        customStations: prev.preferences.customStations.filter((s) => s.id !== id),
      },
    }));
  }, []);

  const streaks = useMemo(() => calculateStreaks(state.history), [state.history]);
  const progressPercent = Math.round(((safeStepIndex + 1) / steps.length) * 100);

  return {
    mysterySetId: state.mysterySetId,
    currentMysterySet,
    steps,
    stepIndex: safeStepIndex,
    currentStep,
    completedBeadIds,
    completedCount: state.completedCount,
    history: state.history,
    streaks,
    intentions: state.intentions,
    preferences: state.preferences,
    progressPercent,
    isCompletedModalOpen,
    setIsCompletedModalOpen,
    nextStep,
    prevStep,
    goToStep,
    goToBead,
    selectMysterySet,
    resetRosary,
    updatePreferences,
    addIntention,
    toggleIntentionOffered,
    removeIntention,
    addCustomStation,
    removeCustomStation,
  };
}

import React, { useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Heart,
  Minimize2,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Tv,
  Type,
  Volume2,
} from 'lucide-react';
import { IntentionItem, MysterySet, PrayerStep, RosaryPreferences } from '../types/rosary';

export interface AutoPrayStatus {
  active: boolean;
  phase: 'idle' | 'pre-delay' | 'speaking' | 'post-delay';
  secondsLeft: number;
}

const AUTO_DELAY_OPTIONS = [2, 3, 5, 8];

interface PrayerCardProps {
  step: PrayerStep;
  steps: PrayerStep[];
  stepIndex: number;
  totalSteps: number;
  progressPercent: number;
  mysterySet: MysterySet;
  preferences: RosaryPreferences;
  autoPrayStatus: AutoPrayStatus;
  intentions: IntentionItem[];
  onNext: () => void;
  onPrev: () => void;
  onSelectStep: (index: number) => void;
  onReset: () => void;
  onSpeakNow: () => void;
  onToggleAutoPray: () => void;
  onChangeAutoPrayDelay: (seconds: number) => void;
  onToggleFontSize: () => void;
  onToggleFamilyMode: () => void;
}

const MOBILE_SEGMENTS = [
  { decadeIndex: 0, short: '✝' },
  { decadeIndex: 1, short: 'I' },
  { decadeIndex: 2, short: 'II' },
  { decadeIndex: 3, short: 'III' },
  { decadeIndex: 4, short: 'IV' },
  { decadeIndex: 5, short: 'V' },
  { decadeIndex: 6, short: '✦' },
];

export const PrayerCard: React.FC<PrayerCardProps> = ({
  step,
  steps,
  stepIndex,
  totalSteps,
  progressPercent,
  mysterySet,
  preferences,
  autoPrayStatus,
  intentions,
  onNext,
  onPrev,
  onSelectStep,
  onReset,
  onSpeakNow,
  onToggleAutoPray,
  onChangeAutoPrayDelay,
  onToggleFontSize,
  onToggleFamilyMode,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const touchRef = useRef<{
    x: number;
    y: number;
    time: number;
    axis: 'none' | 'x' | 'y';
    canDragVertical: boolean;
  } | null>(null);

  const isLastStep = stepIndex === totalSteps - 1;
  const isLargeFont = preferences.fontSize === 'large';
  const isFamilyMode = preferences.familyMode;

  const activeIntentions = intentions.filter((i) => !i.offered);
  const showIntentionWhisper =
    activeIntentions.length > 0 &&
    (step.category === 'mystery' || step.category === 'opening' || step.category === 'salve');

  // Mobile gestures:
  // - Horizontal swipe (← / →): advance or go back a bead
  // - Vertical swipe on mobile bottom sheet: swipe down to collapse, swipe up to expand
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.changedTouches[0];
    const target = e.target as HTMLElement | null;
    const startedOnScrollBody = Boolean(
      scrollBodyRef.current && target && scrollBodyRef.current.contains(target)
    );
    const scrollTop = scrollBodyRef.current?.scrollTop ?? 0;
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;

    touchRef.current = {
      x: t.clientX,
      y: t.clientY,
      time: Date.now(),
      axis: 'none',
      canDragVertical:
        isMobileViewport && !isFamilyMode && (!startedOnScrollBody || scrollTop <= 1 || collapsed),
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const state = touchRef.current;
    if (!state) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - state.x;
    const dy = t.clientY - state.y;

    if (state.axis === 'none') {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15 && state.canDragVertical) {
        // Only lock vertical drag if direction matches open->down or collapsed->up
        if ((!collapsed && dy > 0) || (collapsed && dy < 0)) {
          state.axis = 'y';
          setIsDraggingSheet(true);
        } else {
          state.axis = 'x';
        }
      } else {
        state.axis = 'x';
      }
    }

    if (state.axis === 'y') {
      if (!collapsed && dy > 0) {
        setDragOffsetY(Math.min(220, dy));
      } else if (collapsed && dy < 0) {
        setDragOffsetY(Math.max(-72, dy * 0.6));
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const state = touchRef.current;
    touchRef.current = null;
    if (!state) return;

    const t = e.changedTouches[0];
    const dx = t.clientX - state.x;
    const dy = t.clientY - state.y;
    const elapsed = Math.max(1, Date.now() - state.time);
    const velocityY = dy / elapsed; // px per ms

    if (state.axis === 'y') {
      setIsDraggingSheet(false);
      setDragOffsetY(0);

      if (!collapsed && (dy > 48 || (dy > 24 && velocityY > 0.35))) {
        setCollapsed(true);
      } else if (collapsed && (dy < -36 || (dy < -18 && velocityY < -0.3))) {
        setCollapsed(false);
      }
      return;
    }

    // Horizontal swipe to change prayer bead
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        onNext();
      } else if (stepIndex > 0) {
        onPrev();
      }
    }
  };

  // --- FAMILY / TV PROJECTION MODE ---
  if (isFamilyMode) {
    return (
      <section
        aria-label="Modo Rezo en Familia y TV"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="fixed inset-x-3 sm:inset-x-8 lg:inset-x-20 top-20 bottom-20 z-30 flex items-center justify-center animate-fade-up"
      >
        <div className="glass-sacred rounded-3xl w-full max-w-5xl max-h-full flex flex-col overflow-hidden border border-amber-300/20 shadow-2xl">
          <div
            className="h-1.5 w-full shrink-0"
            style={{
              background: `linear-gradient(90deg, transparent, ${mysterySet.palette.primaryHex}, ${mysterySet.palette.accentHex}, transparent)`,
            }}
          />

          {/* Family Header */}
          <div className="px-6 sm:px-8 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 shrink-0">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap mb-1">
                <span
                  className={`text-xs uppercase tracking-widest font-bold px-2.5 py-0.5 rounded-full border ${mysterySet.palette.badgeClasses}`}
                >
                  {step.decadeIndex === 0
                    ? 'Introducción'
                    : step.decadeIndex === 6
                      ? 'Clausura'
                      : `Decena ${step.decadeIndex} de 5`}
                </span>
                <span className="text-xs text-amber-200/80 font-semibold flex items-center gap-1.5">
                  <Tv className="w-3.5 h-3.5" />
                  Modo Familia / TV · Cuenta {stepIndex + 1} de {totalSteps}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-amber-50">
                {step.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-300/85 mt-0.5">{step.subtitle}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleAutoPray}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                  autoPrayStatus.active
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'bg-white/10 hover:bg-white/15 text-amber-100'
                }`}
              >
                {autoPrayStatus.active ? (
                  <PauseCircle className="w-4 h-4" />
                ) : (
                  <PlayCircle className="w-4 h-4" />
                )}
                {autoPrayStatus.active ? 'Pausar Auto' : 'Modo Auto'}
              </button>
              <button
                type="button"
                onClick={onSpeakNow}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-amber-100 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Escuchar
              </button>
              <button
                type="button"
                onClick={onToggleFamilyMode}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Minimize2 className="w-4 h-4" />
                Salir de Modo TV
              </button>
            </div>
          </div>

          {/* 10-bead large counter in Family Mode */}
          {step.category === 'hail_mary' &&
            step.decadeIndex !== null &&
            step.decadeIndex >= 1 &&
            step.decadeIndex <= 5 && (
              <div className="px-6 sm:px-8 pt-3 flex items-center justify-center gap-2.5 shrink-0">
                {Array.from({ length: 10 }).map((_, idx) => {
                  const num = idx + 1;
                  const currentNum = step.hailMaryNumber ?? 0;
                  const done = num < currentNum;
                  const active = num === currentNum;
                  return (
                    <span
                      key={num}
                      className={`rounded-full transition-all duration-300 ${
                        active ? 'w-4 h-4 scale-110' : done ? 'w-3 h-3' : 'w-2.5 h-2.5 bg-white/20'
                      }`}
                      style={
                        active || done
                          ? {
                              backgroundColor: active
                                ? mysterySet.palette.glowHex
                                : mysterySet.palette.primaryHex,
                              boxShadow: active
                                ? `0 0 14px ${mysterySet.palette.primaryHex}`
                                : undefined,
                            }
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            )}

          {/* Extra-large responsive Family Prayer Text */}
          <div
            key={step.index}
            className="px-6 sm:px-10 py-5 overflow-y-auto custom-scroll space-y-5 flex-1 animate-fade-up"
          >
            {step.sections.map((section, i) => {
              const isGuia = section.role === 'guia';
              const isRespuesta = section.role === 'respuesta';
              const isMed = section.role === 'meditacion';

              return (
                <div
                  key={i}
                  className={`rounded-2xl p-4 sm:p-5 border ${
                    isGuia
                      ? 'bg-amber-400/10 border-amber-300/30'
                      : isRespuesta
                        ? 'bg-sky-400/10 border-sky-300/30'
                        : isMed
                          ? 'bg-white/[0.05] border-white/15'
                          : 'bg-white/[0.04] border-white/15'
                  }`}
                >
                  <div
                    className={`text-xs sm:text-sm uppercase tracking-[0.18em] font-bold mb-1.5 ${
                      isGuia
                        ? 'text-amber-300'
                        : isRespuesta
                          ? 'text-sky-300'
                          : 'text-amber-200'
                    }`}
                  >
                    {isRespuesta ? 'TODOS · RESPUESTA' : section.label}
                  </div>
                  <p
                    className={`font-prayer leading-snug text-2xl sm:text-3xl lg:text-[38px] ${
                      isMed ? 'italic text-amber-50/90' : 'text-white'
                    }`}
                  >
                    {section.text}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Large Footer Actions */}
          <div className="px-6 sm:px-8 py-4 border-t border-white/10 bg-black/25 flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              disabled={stepIndex === 0}
              className="px-4 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 disabled:opacity-30 text-white transition-all cursor-pointer"
              aria-label="Cuenta anterior"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={onNext}
              className={`flex-1 py-4 px-6 rounded-2xl font-bold text-base sm:text-xl shadow-xl bg-gradient-to-r ${mysterySet.palette.gradientButton} hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer`}
            >
              {isLastStep ? (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Amén · Finalizar Rosario</span>
                </>
              ) : (
                <>
                  <span>Amén · Siguiente Cuenta</span>
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // --- STANDARD SIDE (DESKTOP) / UNIFIED BOTTOM SHEET (MOBILE) CARD ---
  const currentDecade = step.decadeIndex ?? 0;

  const jumpToDecade = (decadeIndex: number) => {
    const targetIdx = steps.findIndex((s) => s.decadeIndex === decadeIndex);
    if (targetIdx >= 0) {
      onSelectStep(targetIdx);
    }
  };

  return (
    <aside
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        touchRef.current = null;
        setIsDraggingSheet(false);
        setDragOffsetY(0);
      }}
      style={
        dragOffsetY !== 0
          ? {
              transform: `translateY(${dragOffsetY}px)`,
            }
          : undefined
      }
      className={`fixed z-20 ${
        isDraggingSheet ? 'transition-none' : 'transition-all duration-300 ease-out'
      } left-0 right-0 bottom-0 md:left-auto md:right-5 lg:right-7 md:bottom-auto md:top-1/2 md:-translate-y-1/2 ${
        collapsed ? 'md:w-72' : 'md:w-[375px] lg:w-[435px] xl:w-[465px]'
      }`}
    >
      <div className="glass-sacred rounded-t-3xl md:rounded-3xl border-b-0 md:border-b overflow-hidden flex flex-col max-h-[45vh] md:max-h-[70vh] pb-[env(safe-area-inset-bottom)] md:pb-0">
        {/* Subtle luminous top accent line */}
        <div
          className="h-1 w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, transparent, ${mysterySet.palette.primaryHex}, ${mysterySet.palette.accentHex}, transparent)`,
          }}
        />

        {/* Mobile-Only Sheet Handle & Integrated Compact Decade Strip (touch-none prevents browser pull-to-refresh) */}
        <div className="md:hidden touch-none px-4 pt-2 pb-1 flex flex-col items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="w-14 py-1 flex items-center justify-center cursor-pointer"
            aria-label={collapsed ? 'Expandir oración' : 'Minimizar para ver el Rosario 3D'}
          >
            <span className="w-12 h-1.5 rounded-full bg-white/30 active:bg-amber-300/70 transition-colors" />
          </button>
          <div className="w-full flex items-center justify-between gap-1">
            <div className="flex items-center gap-1 overflow-x-auto">
              {MOBILE_SEGMENTS.map((seg) => {
                const isActive = currentDecade === seg.decadeIndex;
                const isPast = currentDecade > seg.decadeIndex;
                return (
                  <button
                    key={seg.decadeIndex}
                    type="button"
                    onClick={() => jumpToDecade(seg.decadeIndex)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white/15 text-amber-100'
                        : isPast
                          ? 'text-amber-200/80'
                          : 'text-slate-400/80'
                    }`}
                    style={
                      isActive
                        ? { boxShadow: `inset 0 0 0 1px ${mysterySet.palette.primaryHex}77` }
                        : undefined
                    }
                  >
                    {seg.short}
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] font-semibold text-amber-200/90 tabular-nums shrink-0">
              {progressPercent}%
            </span>
          </div>
        </div>

        {/* Header Strip */}
        <div className="px-4 md:px-5 pt-1.5 md:pt-4 pb-2 md:pb-3 flex items-start justify-between gap-2.5 shrink-0">
          <div className="min-w-0">
            <div className="hidden md:flex items-center gap-2 flex-wrap mb-1">
              <span
                className={`text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full border ${mysterySet.palette.badgeClasses}`}
              >
                {step.decadeIndex === 0
                  ? 'Introducción'
                  : step.decadeIndex === 6
                    ? 'Clausura'
                    : `Decena ${step.decadeIndex} de 5`}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Cuenta {stepIndex + 1} / {totalSteps}
              </span>
            </div>

            <h2 className="font-display text-base md:text-xl font-semibold text-amber-50 leading-snug truncate md:whitespace-normal">
              {step.title}
            </h2>
            <p className="text-[11px] md:text-xs text-slate-300/80 mt-0.5 truncate">
              {step.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleAutoPray}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                autoPrayStatus.active
                  ? 'bg-amber-400/25 text-amber-100 ring-1 ring-amber-400/50'
                  : 'text-slate-300 hover:text-amber-200 hover:bg-white/10'
              }`}
              title={
                autoPrayStatus.active
                  ? 'Pausar Modo Automático manos libres'
                  : 'Activar Modo Automático (espera, reza y avanza solo)'
              }
              aria-label="Alternar Modo Automático"
            >
              {autoPrayStatus.active ? (
                <PauseCircle className="w-3.5 h-3.5 text-amber-300" />
              ) : (
                <PlayCircle className="w-3.5 h-3.5" />
              )}
              <span>Auto</span>
            </button>
            <button
              type="button"
              onClick={onSpeakNow}
              className="p-1.5 rounded-lg text-slate-300 hover:text-amber-200 hover:bg-white/10 transition-colors cursor-pointer"
              title="Escuchar esta oración"
              aria-label="Escuchar esta oración"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleFontSize}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isLargeFont
                  ? 'text-amber-300 bg-amber-400/15'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
              title="Cambiar tamaño de letra"
              aria-label="Cambiar tamaño de letra"
            >
              <Type className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title={collapsed ? 'Expandir panel de oración' : 'Minimizar para admirar el 3D'}
              aria-label="Minimizar o expandir tarjeta de oración"
            >
              {collapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Live Hands-Free Auto-Pray Status Strip */}
        {autoPrayStatus.active && (
          <div className="mx-4 md:mx-5 mb-2 rounded-2xl bg-amber-400/12 border border-amber-300/30 px-3 py-1.5 flex items-center justify-between gap-2 shrink-0 animate-fade-up">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse shrink-0" />
              <span className="text-[11px] font-medium text-amber-100 truncate">
                {autoPrayStatus.phase === 'pre-delay'
                  ? `Iniciando oración en ${autoPrayStatus.secondsLeft}s...`
                  : autoPrayStatus.phase === 'post-delay'
                    ? `Siguiente cuenta en ${autoPrayStatus.secondsLeft}s...`
                    : 'Modo Automático · Rezando...'}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {AUTO_DELAY_OPTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onChangeAutoPrayDelay(sec)}
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold cursor-pointer transition-colors ${
                    preferences.autoPrayDelaySec === sec
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/10 text-amber-100/80 hover:bg-white/20'
                  }`}
                  title={`Esperar ${sec} segundos entre oraciones`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Collapsible Prayer Body */}
        {!collapsed && (
          <>
            {step.category === 'hail_mary' &&
              step.decadeIndex !== null &&
              step.decadeIndex >= 1 &&
              step.decadeIndex <= 5 && (
                <div className="px-5 pb-2.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: 10 }).map((_, idx) => {
                      const num = idx + 1;
                      const currentNum = step.hailMaryNumber ?? 0;
                      const done = num < currentNum;
                      const active = num === currentNum;
                      return (
                        <span
                          key={num}
                          className={`rounded-full transition-all duration-300 ${
                            active
                              ? 'w-3 h-3 shadow-lg scale-110'
                              : done
                                ? 'w-2 h-2 opacity-90'
                                : 'w-2 h-2 bg-white/15'
                          }`}
                          style={
                            active || done
                              ? {
                                  backgroundColor: active
                                    ? mysterySet.palette.glowHex
                                    : mysterySet.palette.primaryHex,
                                  boxShadow: active
                                    ? `0 0 12px ${mysterySet.palette.primaryHex}`
                                    : undefined,
                                }
                              : undefined
                          }
                        />
                      );
                    })}
                  </div>
                  {step.mystery && (
                    <span
                      className="text-[11px] text-amber-200/80 italic truncate max-w-[205px]"
                      title={`Fruto: ${step.mystery.fruit}`}
                    >
                      Fruto: {step.mystery.fruit}
                    </span>
                  )}
                </div>
              )}

            {/* Scrollable Prayer Text */}
            <div
              ref={scrollBodyRef}
              key={step.index}
              className="px-5 py-2 overflow-y-auto custom-scroll space-y-3.5 animate-fade-up flex-1"
            >
              {showIntentionWhisper && (
                <div className="rounded-2xl bg-rose-500/10 border border-rose-400/20 px-3.5 py-2.5 flex items-start gap-2.5">
                  <Heart className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5 fill-rose-400/30" />
                  <div className="text-xs text-rose-100/90 leading-relaxed">
                    <span className="font-semibold text-rose-200">Ofrecemos por: </span>
                    {activeIntentions
                      .slice(0, 2)
                      .map((it) => it.text)
                      .join(' · ')}
                    {activeIntentions.length > 2 ? ` (+${activeIntentions.length - 2})` : ''}
                  </div>
                </div>
              )}

              {step.sections.map((section, i) => {
                if (section.role === 'meditacion') {
                  return (
                    <div
                      key={i}
                      className="rounded-2xl bg-white/[0.045] border border-white/10 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-semibold text-amber-300/90">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{section.label}</span>
                      </div>
                      <p
                        className={`font-prayer italic text-amber-50/90 leading-relaxed ${
                          isLargeFont ? 'text-xl' : 'text-[17px]'
                        }`}
                      >
                        {section.text}
                      </p>
                    </div>
                  );
                }

                const isGuia = section.role === 'guia';
                const isRespuesta = section.role === 'respuesta';

                return (
                  <div key={i} className="space-y-1">
                    <div
                      className={`text-[10px] uppercase tracking-widest font-semibold ${
                        isGuia
                          ? 'text-amber-300/90'
                          : isRespuesta
                            ? 'text-sky-200/80'
                            : 'text-amber-200/80'
                      }`}
                    >
                      {section.label}
                    </div>
                    <p
                      className={`font-prayer leading-relaxed ${
                        isLargeFont ? 'text-[22px] sm:text-2xl' : 'text-[19px] sm:text-[20px]'
                      } ${isGuia ? 'text-amber-50' : 'text-slate-100/92'}`}
                    >
                      {section.text}
                    </p>
                  </div>
                );
              })}

              {/* Subtle mobile swipe hint */}
              <div className="md:hidden text-[10px] text-center text-slate-400/70 pt-1">
                Desliza ← / → para cuentas · ↓ para bajar · ↑ para abrir
              </div>
            </div>
          </>
        )}

        {/* Action Controls Footer */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-black/20 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            disabled={stepIndex === 0}
            className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-slate-200 transition-all cursor-pointer"
            title="Cuenta anterior (Flecha izquierda)"
            aria-label="Cuenta anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onNext}
            className={`flex-1 py-3 px-4 rounded-2xl font-semibold text-sm sm:text-base shadow-lg bg-gradient-to-r ${mysterySet.palette.gradientButton} hover:brightness-110 active:scale-[0.985] transition-all flex items-center justify-center gap-2 cursor-pointer`}
          >
            {isLastStep ? (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Amén · Finalizar Rosario</span>
              </>
            ) : (
              <>
                <span>Amén · Siguiente Cuenta</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all cursor-pointer"
            title="Reiniciar Rosario desde la Señal de la Cruz"
            aria-label="Reiniciar Rosario"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

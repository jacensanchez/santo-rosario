import React, { useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Heart,
  Minimize2,
  RotateCcw,
  Sparkles,
  Tv,
  Type,
  Volume2,
} from 'lucide-react';
import { IntentionItem, MysterySet, PrayerStep, RosaryPreferences } from '../types/rosary';

interface PrayerCardProps {
  step: PrayerStep;
  stepIndex: number;
  totalSteps: number;
  mysterySet: MysterySet;
  preferences: RosaryPreferences;
  intentions: IntentionItem[];
  onNext: () => void;
  onPrev: () => void;
  onReset: () => void;
  onSpeakNow: () => void;
  onToggleFontSize: () => void;
  onToggleFamilyMode: () => void;
}

export const PrayerCard: React.FC<PrayerCardProps> = ({
  step,
  stepIndex,
  totalSteps,
  mysterySet,
  preferences,
  intentions,
  onNext,
  onPrev,
  onReset,
  onSpeakNow,
  onToggleFontSize,
  onToggleFamilyMode,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const isLastStep = stepIndex === totalSteps - 1;
  const isLargeFont = preferences.fontSize === 'large';
  const isFamilyMode = preferences.familyMode;

  const activeIntentions = intentions.filter((i) => !i.offered);
  const showIntentionWhisper =
    activeIntentions.length > 0 &&
    (step.category === 'mystery' || step.category === 'opening' || step.category === 'salve');

  // Mobile horizontal swipe gestures (left -> next bead, right -> previous bead)
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.changedTouches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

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

  // --- STANDARD SIDE / MOBILE CARD ---
  return (
    <aside
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`fixed z-20 transition-all duration-300 left-3 right-3 bottom-16 md:left-auto md:right-5 lg:right-7 md:bottom-auto md:top-1/2 md:-translate-y-1/2 ${
        collapsed ? 'md:w-72' : 'md:w-[375px] lg:w-[435px] xl:w-[465px]'
      }`}
    >
      <div className="glass-sacred rounded-3xl overflow-hidden flex flex-col max-h-[50vh] md:max-h-[70vh]">
        {/* Subtle luminous top accent line */}
        <div
          className="h-1 w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, transparent, ${mysterySet.palette.primaryHex}, ${mysterySet.palette.accentHex}, transparent)`,
          }}
        />

        {/* Header Strip */}
        <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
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

            <h2 className="font-display text-lg sm:text-xl font-semibold text-amber-50 leading-snug">
              {step.title}
            </h2>
            <p className="text-xs text-slate-300/80 mt-0.5 truncate">{step.subtitle}</p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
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
                Desliza ← / → para cambiar de cuenta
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

import React from 'react';
import { MysterySet, PrayerStep } from '../types/rosary';

interface DecadeProgressBarProps {
  steps: PrayerStep[];
  currentStepIndex: number;
  mysterySet: MysterySet;
  progressPercent: number;
  onSelectStep: (index: number) => void;
}

const SEGMENTS = [
  { decadeIndex: 0, label: 'Inicio', short: '✝' },
  { decadeIndex: 1, label: '1º Misterio', short: 'I' },
  { decadeIndex: 2, label: '2º Misterio', short: 'II' },
  { decadeIndex: 3, label: '3º Misterio', short: 'III' },
  { decadeIndex: 4, label: '4º Misterio', short: 'IV' },
  { decadeIndex: 5, label: '5º Misterio', short: 'V' },
  { decadeIndex: 6, label: 'Salve', short: '✦' },
];

export const DecadeProgressBar: React.FC<DecadeProgressBarProps> = ({
  steps,
  currentStepIndex,
  mysterySet,
  progressPercent,
  onSelectStep,
}) => {
  const currentDecade = steps[currentStepIndex]?.decadeIndex ?? 0;

  const jumpToDecade = (decadeIndex: number) => {
    const targetIdx = steps.findIndex((s) => s.decadeIndex === decadeIndex);
    if (targetIdx >= 0) {
      onSelectStep(targetIdx);
    }
  };

  return (
    <footer className="hidden md:block fixed bottom-0 inset-x-0 z-20 pointer-events-none px-3 pb-3 sm:px-6 sm:pb-4">
      <div className="max-w-5xl mx-auto flex flex-col items-center gap-2">
        {/* Interactive Segment Navigation */}
        <div className="pointer-events-auto glass-pill rounded-2xl px-2.5 py-1.5 flex items-center gap-1 sm:gap-1.5 shadow-xl max-w-full overflow-x-auto custom-scroll">
          {SEGMENTS.map((seg) => {
            const isActive = currentDecade === seg.decadeIndex;
            const isPast = currentDecade > seg.decadeIndex;
            return (
              <button
                key={seg.decadeIndex}
                type="button"
                onClick={() => jumpToDecade(seg.decadeIndex)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white/15 text-amber-100 shadow-inner'
                    : isPast
                      ? 'text-amber-200/80 hover:bg-white/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
                style={
                  isActive
                    ? {
                        boxShadow: `inset 0 0 0 1px ${mysterySet.palette.primaryHex}66`,
                      }
                    : undefined
                }
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor:
                      isActive || isPast
                        ? mysterySet.palette.primaryHex
                        : 'rgba(255,255,255,0.2)',
                    boxShadow: isActive
                      ? `0 0 8px ${mysterySet.palette.glowHex}`
                      : undefined,
                  }}
                />
                <span className="sm:hidden">{seg.short}</span>
                <span className="hidden sm:inline">{seg.label}</span>
              </button>
            );
          })}

          <div className="pl-2 pr-1.5 ml-1 border-l border-white/10 text-[11px] font-semibold text-amber-200/90 tabular-nums">
            {progressPercent}%
          </div>
        </div>

        {/* Subtle 3D interaction hint on desktop */}
        <div className="hidden lg:flex items-center gap-3 text-[11px] text-slate-400/75 tracking-wide">
          <span>Arrastra para rotar el Rosario 3D</span>
          <span>·</span>
          <span>Clic en cualquier cuenta para ir</span>
          <span>·</span>
          <span>Tecla Espacio para avanzar</span>
        </div>
      </div>
    </footer>
  );
};

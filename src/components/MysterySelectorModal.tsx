import React from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import {
  getDayNameEs,
  getRecommendedMysterySetId,
  MYSTERY_SET_ORDER,
  MYSTERY_SETS,
} from '../data/rosaryData';
import { MysterySetId } from '../types/rosary';

interface MysterySelectorModalProps {
  isOpen: boolean;
  selectedSetId: MysterySetId;
  onSelect: (setId: MysterySetId) => void;
  onClose: () => void;
}

export const MysterySelectorModal: React.FC<MysterySelectorModalProps> = ({
  isOpen,
  selectedSetId,
  onSelect,
  onClose,
}) => {
  if (!isOpen) return null;

  const todayName = getDayNameEs();
  const recommendedId = getRecommendedMysterySetId();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Seleccionar Misterios del Santo Rosario"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-fade-up"
      onClick={onClose}
    >
      <div
        className="glass-sacred rounded-3xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-amber-50">
              Misterios del Santo Rosario
            </h2>
            <p className="text-xs sm:text-sm text-slate-300/80 mt-0.5">
              Hoy es <span className="text-amber-200 font-medium">{todayName}</span> — la tradición
              sugiere los{' '}
              <span className="text-amber-200 font-medium">
                {MYSTERY_SETS[recommendedId].name}
              </span>
              .
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Cerrar selector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll grid grid-cols-1 md:grid-cols-2 gap-4">
          {MYSTERY_SET_ORDER.map((id) => {
            const set = MYSTERY_SETS[id];
            const isSelected = id === selectedSetId;
            const isToday = id === recommendedId;

            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelect(id);
                  onClose();
                }}
                className={`text-left rounded-2xl p-4 border transition-all cursor-pointer relative overflow-hidden group ${
                  isSelected
                    ? 'bg-white/10 border-amber-300/60 shadow-lg'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20'
                }`}
              >
                {/* Soft color aura */}
                <div
                  className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-25 group-hover:opacity-40 transition-opacity"
                  style={{ backgroundColor: set.palette.primaryHex }}
                />

                <div className="flex items-start justify-between gap-2 relative">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-base font-bold shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${set.palette.primaryHex}, ${set.palette.accentHex})`,
                        color: '#090d1f',
                      }}
                    >
                      {set.symbol}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold text-amber-50">
                        {set.name}
                      </h3>
                      <div className="text-xs text-slate-300/80">{set.daysLabel}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isToday && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full border font-medium flex items-center gap-1 ${set.palette.badgeClasses}`}
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        Hoy
                      </span>
                    )}
                    {isSelected && (
                      <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-200 flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-300/85 mt-3 leading-relaxed relative">
                  {set.description}
                </p>

                <ol className="mt-3 space-y-1 text-[11px] text-slate-300/75 relative">
                  {set.mysteries.map((m) => (
                    <li key={m.number} className="truncate">
                      <span className="text-amber-300/80 font-semibold mr-1.5">{m.number}.</span>
                      {m.title}
                    </li>
                  ))}
                </ol>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

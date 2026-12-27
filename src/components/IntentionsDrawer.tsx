import React, { useState } from 'react';
import { Check, Flame, Heart, Plus, Trash2, X } from 'lucide-react';
import { IntentionItem } from '../types/rosary';

interface IntentionsDrawerProps {
  isOpen: boolean;
  intentions: IntentionItem[];
  emausEnabled?: boolean;
  candleEnabled: boolean;
  onToggleCandle: () => void;
  onAdd: (text: string) => void;
  onToggleOffered: (id: string) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}

const BASE_SUGGESTIONS = [
  'Por la paz y unidad de mi familia',
  'Por la salud de los enfermos',
  'En acción de gracias por las bendiciones recibidas',
  'Por las almas del purgatorio',
];

const EMAUS_SUGGESTIONS = [
  'Por mis hermanos y hermanas caminantes de Emaús',
  'Por los próximos caminantes del retiro de Emaús',
  'Por los servidores de nuestra comunidad de Emaús',
];

export const IntentionsDrawer: React.FC<IntentionsDrawerProps> = ({
  isOpen,
  intentions,
  emausEnabled = false,
  candleEnabled,
  onToggleCandle,
  onAdd,
  onToggleOffered,
  onRemove,
  onClose,
}) => {
  const [draft, setDraft] = useState('');
  const activeCount = intentions.filter((i) => !i.offered).length;
  const suggestions = emausEnabled
    ? [...EMAUS_SUGGESTIONS, ...BASE_SUGGESTIONS.slice(0, 2)]
    : [...BASE_SUGGESTIONS, EMAUS_SUGGESTIONS[0]];

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAdd(draft);
    setDraft('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Intenciones de Oración"
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-sacred w-full max-w-md h-full flex flex-col border-l border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-300">
              <Heart className="w-4 h-4 fill-rose-400/30" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-amber-50">
                Intenciones de Oración
              </h2>
              <p className="text-xs text-slate-300/75">
                Se mostrarán suavemente al iniciar cada misterio
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Cerrar panel de intenciones"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3D Votive Candle Toggle Banner */}
        <div className="px-5 pt-4 pb-1">
          <button
            type="button"
            onClick={onToggleCandle}
            className={`w-full text-left px-3.5 py-2.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
              candleEnabled && activeCount > 0
                ? 'bg-amber-500/15 border-amber-400/35'
                : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Flame
                className={`w-4 h-4 shrink-0 ${
                  candleEnabled && activeCount > 0
                    ? 'text-amber-300 fill-amber-400/40'
                    : 'text-slate-400'
                }`}
              />
              <div>
                <div className="text-xs font-semibold text-amber-50">
                  Vela votiva 3D en el altar
                </div>
                <div className="text-[11px] text-slate-300/75">
                  {activeCount > 0
                    ? candleEnabled
                      ? 'Encendida acompañando tus intenciones activas'
                      : 'Apagada — toca para encenderla en el 3D'
                    : 'Se encenderá en 3D al añadir una intención'}
                </div>
              </div>
            </div>
            <span
              className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                candleEnabled ? 'bg-amber-400 justify-end' : 'bg-white/20 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-slate-950 shadow" />
            </span>
          </button>
        </div>

        {/* Add Form */}
        <form onSubmit={handleSubmit} className="p-5 border-b border-white/10 space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Escribe una intención personal..."
              maxLength={160}
              className="flex-1 rounded-xl bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400/60"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-semibold text-sm disabled:opacity-40 hover:brightness-110 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Añadir
            </button>
          </div>

          {intentions.length === 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] text-slate-400">Sugerencias rápidas:</div>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onAdd(s)}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-colors cursor-pointer"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* List */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-2.5">
          {intentions.length === 0 ? (
            <div className="text-center py-12 px-4">
              <Heart className="w-10 h-10 text-rose-400/30 mx-auto mb-3" />
              <p className="font-prayer text-lg text-slate-300">
                Guarda aquí las personas, agradecimientos o peticiones que deseas poner en manos de
                la Virgen María.
              </p>
            </div>
          ) : (
            intentions.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl p-3.5 border flex items-start gap-3 transition-all ${
                  item.offered
                    ? 'bg-white/[0.02] border-white/5 opacity-60'
                    : 'bg-white/[0.05] border-white/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleOffered(item.id)}
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    item.offered
                      ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200'
                      : 'border-white/25 hover:border-amber-300'
                  }`}
                  title={item.offered ? 'Marcar como pendiente' : 'Marcar como ofrecida'}
                >
                  {item.offered && <Check className="w-3 h-3" />}
                </button>
                <p
                  className={`flex-1 text-sm leading-relaxed ${
                    item.offered ? 'line-through text-slate-400' : 'text-slate-100'
                  }`}
                >
                  {item.text}
                </p>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Eliminar intención"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

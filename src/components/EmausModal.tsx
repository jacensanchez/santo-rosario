import React, { useState } from 'react';
import { BookOpen, Check, Flame, Sparkles, Volume2, X } from 'lucide-react';
import { EmausProfile, RosaryThemeId } from '../types/rosary';

interface EmausModalProps {
  isOpen: boolean;
  profile: EmausProfile;
  activeThemeId: RosaryThemeId;
  onUpdateProfile: (patch: Partial<EmausProfile>) => void;
  onActivateEmausTheme: () => void;
  onResurrectionResponse: () => void;
  onSpeakPrayer: (text: string) => void;
  onClose: () => void;
}

const EMAUS_PRAYER =
  'Quédate con nosotros, Señor, porque atardece y el día ya declina. Camina a nuestro lado en cada misterio del Santo Rosario, haz arder nuestro corazón con tu Palabra y permítenos reconocerte siempre al partir el Pan y en el rostro de nuestros hermanos. Amén.';

export const EmausModal: React.FC<EmausModalProps> = ({
  isOpen,
  profile,
  activeThemeId,
  onUpdateProfile,
  onActivateEmausTheme,
  onResurrectionResponse,
  onSpeakPrayer,
  onClose,
}) => {
  const [responded, setResponded] = useState(false);

  if (!isOpen) return null;

  const isEmausThemeActive = activeThemeId === 'emaus';

  const handleRespond = () => {
    setResponded(true);
    onResurrectionResponse();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rincón de Emaús — Lucas 24"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-md animate-fade-up"
      onClick={onClose}
    >
      <div
        className="glass-sacred rounded-3xl max-w-lg w-full overflow-hidden flex flex-col max-h-[88vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm Emmaus sunset glow */}
        <div
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-44 rounded-full blur-3xl opacity-30"
          style={{ background: 'linear-gradient(90deg, #f59e0b, #fb7185)' }}
        />

        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-slate-950 flex items-center justify-center shadow-lg">
              <Flame className="w-5 h-5 fill-slate-950/20" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-amber-50">
                Caminantes de Emaús
              </h2>
              <p className="text-xs text-amber-200/80">Lucas 24, 13–35 · Corazón Ardiente</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Cerrar Rincón de Emaús"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll space-y-5 relative">
          {/* Interactive Easter Greeting */}
          <div className="rounded-2xl p-4 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-rose-500/10 border border-amber-400/25 text-center space-y-3">
            <div className="text-[10px] uppercase tracking-[0.2em] text-amber-300/90 font-semibold">
              Saludo Fraterno de Emaús
            </div>
            <p className="font-display text-lg sm:text-xl font-semibold text-amber-50">
              «¡Jesucristo ha Resucitado!»
            </p>

            {!responded ? (
              <button
                type="button"
                onClick={handleRespond}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-slate-950 font-semibold text-sm shadow-lg hover:brightness-110 active:scale-[0.98] transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                ¡En verdad ha Resucitado!
              </button>
            ) : (
              <div className="space-y-1.5 animate-fade-up">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-100 text-xs font-semibold">
                  <Check className="w-3.5 h-3.5 text-amber-300" />
                  ¡En verdad ha Resucitado!
                </div>
                <p className="font-prayer italic text-base text-amber-100/90 pt-1">
                  «¿No ardía nuestro corazón mientras nos hablaba por el camino y nos explicaba las
                  Escrituras?» — Lc 24, 32
                </p>
              </div>
            )}
          </div>

          {/* Identity Badge & Optional Community/Retreat Name */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onUpdateProfile({ enabled: !profile.enabled })}
              className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                profile.enabled
                  ? 'bg-amber-400/12 border-amber-300/45'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-amber-50">
                    Insignia «Caminante de Emaús»
                  </div>
                  <div className="text-xs text-slate-300/75">
                    Muestra tu distintivo en la barra, sugerencias e himno de cierre
                  </div>
                </div>
              </div>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                  profile.enabled ? 'bg-amber-400 justify-end' : 'bg-white/20 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-slate-950 shadow" />
              </span>
            </button>

            <div className="space-y-1.5">
              <label
                htmlFor="emaus-community-input"
                className="block text-[11px] uppercase tracking-widest text-slate-300/80 font-semibold"
              >
                Tu Retiro o Parroquia (opcional)
              </label>
              <input
                id="emaus-community-input"
                type="text"
                value={profile.communityLabel}
                onChange={(e) =>
                  onUpdateProfile({
                    communityLabel: e.target.value,
                    enabled: e.target.value.trim().length > 0 ? true : profile.enabled,
                  })
                }
                maxLength={60}
                placeholder="Ej. R3 Hombres · Parroquia Santo Tomás de Villanueva"
                className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400/60"
              />
              <p className="text-[11px] text-slate-400">
                Se guarda solo en tu dispositivo para personalizar tu experiencia de oración.
              </p>
            </div>
          </div>

          {/* One-Click 3D Theme Activation */}
          <div className="rounded-2xl p-3.5 bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-amber-100">
                Tema 3D «Camino de Emaús»
              </div>
              <div className="text-[11px] text-slate-300/75">
                Cuentas ámbar de atardecer, Sagrado Corazón en llamas 3D y Bloom cálido
              </div>
            </div>
            <button
              type="button"
              onClick={onActivateEmausTheme}
              disabled={isEmausThemeActive}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                isEmausThemeActive
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 cursor-default'
                  : 'bg-amber-400/20 hover:bg-amber-400/30 text-amber-100 border border-amber-300/35'
              }`}
            >
              {isEmausThemeActive ? 'Activo ✓' : 'Aplicar tema'}
            </button>
          </div>

          {/* Prayer of the Emmaus Pilgrim */}
          <div className="rounded-2xl p-4 bg-white/[0.035] border border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-semibold text-amber-300/90">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Oración del Caminante (Lucas 24, 29)</span>
              </div>
              <button
                type="button"
                onClick={() => onSpeakPrayer(EMAUS_PRAYER)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-amber-200 hover:bg-white/10 transition-colors cursor-pointer"
                title="Escuchar oración de Emaús"
                aria-label="Escuchar oración de Emaús"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="font-prayer italic text-lg text-amber-50/95 leading-relaxed">
              «{EMAUS_PRAYER}»
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

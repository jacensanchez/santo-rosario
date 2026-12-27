import React from 'react';
import { Check, Compass, Orbit, Palette, Sparkles, X } from 'lucide-react';
import {
  ROSARY_MATERIAL_PRESETS,
  ROSARY_THEME_ORDER,
  ROSARY_THEMES,
} from '../three/rosaryMaterials';
import { RosaryThemeId } from '../types/rosary';

interface AppearanceModalProps {
  isOpen: boolean;
  themeId: RosaryThemeId;
  bloomEnabled: boolean;
  emblemEnabled: boolean;
  pendulumEnabled: boolean;
  onSelectTheme: (id: RosaryThemeId) => void;
  onToggleBloom: () => void;
  onToggleEmblem: () => void;
  onTogglePendulum: () => void;
  onClose: () => void;
}

export const AppearanceModal: React.FC<AppearanceModalProps> = ({
  isOpen,
  themeId,
  bloomEnabled,
  emblemEnabled,
  pendulumEnabled,
  onSelectTheme,
  onToggleBloom,
  onToggleEmblem,
  onTogglePendulum,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Selector de Temas y Efectos 3D"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-fade-up"
      onClick={onClose}
    >
      <div
        className="glass-sacred rounded-3xl max-w-xl w-full overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-200">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-amber-50">
                Temas y Efectos 3D
              </h2>
              <p className="text-xs text-slate-300/75">
                Mantén el estilo clásico o aplica temas con materiales y animaciones 3D
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Cerrar selector de temas"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto custom-scroll space-y-5">
          {/* Theme Presets */}
          <div className="space-y-2.5">
            <div className="text-[11px] uppercase tracking-widest text-amber-200/80 font-semibold">
              Elige un Tema
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ROSARY_THEME_ORDER.map((id) => {
                const theme = ROSARY_THEMES[id];
                const mat = ROSARY_MATERIAL_PRESETS[theme.materialId];
                const isSelected = id === themeId;

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectTheme(id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex flex-col gap-2.5 cursor-pointer ${
                      isSelected
                        ? 'bg-white/12 border-amber-300/60 shadow-lg'
                        : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.08] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {/* Dual-tone Bead + Metal Swatch */}
                        <div className="relative w-10 h-10 rounded-xl bg-black/35 border border-white/15 flex items-center justify-center shrink-0">
                          <span
                            className="w-5 h-5 rounded-full shadow-inner border border-white/25"
                            style={{
                              background: `radial-gradient(circle at 30% 30%, #ffffff55, ${mat.swatchPrimary} 70%)`,
                            }}
                          />
                          <span
                            className="w-3 h-3 rounded-full absolute bottom-1 right-1 border border-black/40 shadow"
                            style={{ backgroundColor: mat.swatchMetal }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm font-semibold text-amber-50 truncate">
                              {theme.name}
                            </span>
                            {theme.badge && (
                              <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-400/15 text-amber-200 border border-amber-300/30 font-semibold">
                                {theme.badge}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-200 flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-300/80 leading-relaxed">
                      {theme.description}
                    </p>

                    {/* Active effect tags included in this theme */}
                    <div className="flex flex-wrap gap-1 mt-auto">
                      {!theme.bloomEnabled && !theme.emblemEnabled && !theme.pendulumEnabled ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300/80 border border-white/10">
                          Clásico ligero
                        </span>
                      ) : (
                        <>
                          {theme.bloomEnabled && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/12 text-amber-200 border border-amber-400/25">
                              Bloom
                            </span>
                          )}
                          {theme.emblemEnabled && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-400/12 text-sky-200 border border-sky-400/25">
                              {theme.id === 'emaus' ? 'Corazón en Llamas 3D' : 'Virgen María 3D'}
                            </span>
                          )}
                          {theme.pendulumEnabled && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-400/12 text-emerald-200 border border-emerald-400/25">
                              Péndulo
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fine-grained optional toggles */}
          <div className="space-y-2 pt-1 border-t border-white/10">
            <div className="text-[11px] uppercase tracking-widest text-amber-200/80 font-semibold pt-2">
              Personalizar Efectos Individuales
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={onToggleBloom}
                className="w-full text-left px-3.5 py-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition-all flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-amber-50">
                      Resplandor Bloom Cinematográfico
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Brillo luminoso real en las cuentas activas y rezadas
                    </div>
                  </div>
                </div>
                <span
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    bloomEnabled ? 'bg-amber-400 justify-end' : 'bg-white/20 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-slate-950 shadow" />
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleEmblem}
                className="w-full text-left px-3.5 py-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition-all flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Compass className="w-4 h-4 text-sky-300 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-amber-50">
                      Imagen Central 3D (Virgen María / Sagrado Corazón)
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Silueta dorada de la Virgen María o Corazón en llamas en el tema Emaús
                    </div>
                  </div>
                </div>
                <span
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    emblemEnabled ? 'bg-amber-400 justify-end' : 'bg-white/20 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-slate-950 shadow" />
                </span>
              </button>

              <button
                type="button"
                onClick={onTogglePendulum}
                className="w-full text-left px-3.5 py-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition-all flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Orbit className="w-4 h-4 text-emerald-300 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-amber-50">
                      Física Suave de Péndulo
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Oscilación orgánica con inercia al pasar cada cuenta
                    </div>
                  </div>
                </div>
                <span
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    pendulumEnabled ? 'bg-amber-400 justify-end' : 'bg-white/20 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-slate-950 shadow" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

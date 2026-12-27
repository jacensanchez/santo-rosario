import React, { useEffect, useState } from 'react';
import { AudioLines, Check, Play, Sparkles, Volume2, X } from 'lucide-react';
import { RankedSpanishVoice, soundEngine } from '../audio/soundEngine';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  voiceEnabled: boolean;
  selectedVoiceURI: string;
  voiceRate: number;
  voicePitch: number;
  onToggleVoiceEnabled: () => void;
  onSelectVoice: (uri: string) => void;
  onChangeRate: (rate: number) => void;
  onChangePitch: (pitch: number) => void;
  onClose: () => void;
}

const SAMPLE_PRAYER =
  'Dios te salve, María, llena eres de gracia; el Señor es contigo. Bendita tú eres entre todas las mujeres.';

const RATE_PRESETS = [
  { label: 'Pausada', value: 0.82 },
  { label: 'Natural', value: 0.9 },
  { label: 'Fluida', value: 1.0 },
];

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  voiceEnabled,
  selectedVoiceURI,
  voiceRate,
  voicePitch,
  onToggleVoiceEnabled,
  onSelectVoice,
  onChangeRate,
  onChangePitch,
  onClose,
}) => {
  const [voices, setVoices] = useState<RankedSpanishVoice[]>([]);

  useEffect(() => {
    return soundEngine.onVoicesChanged(setVoices);
  }, []);

  if (!isOpen) return null;

  const hasNaturalVoices = voices.some((v) => v.qualityTier === 'natural' || v.qualityTier === 'high');

  const handleTestVoice = (uri: string) => {
    soundEngine.setVoiceSettings({
      voiceURI: uri,
      rate: voiceRate,
      pitch: voicePitch,
    });
    soundEngine.speak(SAMPLE_PRAYER, { overrideVoiceURI: uri });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Configurar voz natural para las oraciones"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-md animate-fade-up"
      onClick={onClose}
    >
      <div
        className="glass-sacred rounded-3xl max-w-lg w-full overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-200">
              <AudioLines className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-amber-50">
                Voz Guiada Natural
              </h2>
              <p className="text-xs text-slate-300/80">
                Priorizamos voces neuronales en español y ritmo pausado
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Cerrar ajustes de voz"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto custom-scroll space-y-5">
          {/* Auto-read toggle */}
          <button
            type="button"
            onClick={onToggleVoiceEnabled}
            className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
              voiceEnabled
                ? 'bg-amber-400/12 border-amber-300/45'
                : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Volume2 className="w-4 h-4 text-amber-300 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-amber-50">
                  Leer cada oración automáticamente
                </div>
                <div className="text-xs text-slate-300/75">
                  Atenúa la música de fondo suavemente mientras habla
                </div>
              </div>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                voiceEnabled ? 'bg-amber-400 justify-end' : 'bg-white/20 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-slate-950 shadow" />
            </span>
          </button>

          {/* Pace & Pitch controls */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-widest text-amber-200/85 font-semibold">
                Cadencia de lectura
              </span>
              <span className="text-xs text-amber-200 font-semibold tabular-nums">
                {voiceRate.toFixed(2)}x
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {RATE_PRESETS.map((p) => {
                const active = Math.abs(voiceRate - p.value) < 0.03;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => onChangeRate(p.value)}
                    className={`py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                      active
                        ? 'bg-amber-400/20 text-amber-100 border-amber-300/45'
                        : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1 pt-1">
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span>Tono de voz</span>
                <span className="tabular-nums text-amber-200">
                  {voicePitch < 0.95 ? 'Más cálido' : voicePitch > 1.03 ? 'Más claro' : 'Equilibrado'}
                </span>
              </div>
              <input
                type="range"
                min={0.86}
                max={1.1}
                step={0.02}
                value={voicePitch}
                onChange={(e) => onChangePitch(Number(e.target.value))}
                aria-label="Tono de la voz guiada"
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-white/15 accent-amber-400"
              />
            </div>
          </div>

          {/* Ranked Spanish Voices List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-widest text-amber-200/85 font-semibold">
                Voces en Español ({voices.length})
              </span>
              <button
                type="button"
                onClick={() => handleTestVoice(selectedVoiceURI)}
                className="text-xs text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                Probar actual
              </button>
            </div>

            {/* Automatic Best Neural Voice option */}
            <button
              type="button"
              onClick={() => {
                onSelectVoice('');
                handleTestVoice('');
              }}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                selectedVoiceURI === ''
                  ? 'bg-amber-400/15 border-amber-300/50'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="text-xs font-semibold text-amber-50">
                    Automática (Mejor voz natural disponible)
                  </span>
                </div>
                {voices[0] && (
                  <div className="text-[11px] text-slate-300/75 truncate mt-0.5">
                    Usando ahora: {voices[0].cleanName} · {voices[0].regionLabel}
                  </div>
                )}
              </div>
              {selectedVoiceURI === '' && <Check className="w-4 h-4 text-amber-300 shrink-0" />}
            </button>

            <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scroll pr-0.5">
              {voices.map((v) => {
                const isSelected = selectedVoiceURI === v.uri;
                return (
                  <div
                    key={v.uri}
                    className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 transition-all ${
                      isSelected
                        ? 'bg-white/12 border-amber-300/55'
                        : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectVoice(v.uri);
                        handleTestVoice(v.uri);
                      }}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-slate-100 truncate">
                          {v.cleanName}
                        </span>
                        <span
                          className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full font-semibold border ${
                            v.qualityTier === 'natural'
                              ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35'
                              : v.qualityTier === 'high'
                                ? 'bg-sky-500/20 text-sky-200 border-sky-400/35'
                                : 'bg-white/5 text-slate-400 border-white/10'
                          }`}
                        >
                          {v.qualityLabel}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">{v.regionLabel}</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTestVoice(v.uri)}
                      className="p-1.5 rounded-xl bg-white/8 hover:bg-amber-400/20 text-amber-200 transition-colors cursor-pointer shrink-0"
                      title={`Probar voz ${v.cleanName}`}
                      aria-label={`Probar voz ${v.cleanName}`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                );
              })}
            </div>

            {!hasNaturalVoices && (
              <div className="text-[11px] text-amber-100/80 bg-amber-500/10 border border-amber-400/20 rounded-xl px-3 py-2 leading-relaxed">
                <strong>Consejo:</strong> Para voces neuronales ultranaturales (Salomé, Dalia,
                Gonzalo o Google Español), abre la app en <strong>Microsoft Edge</strong>,{' '}
                <strong>Google Chrome</strong> o <strong>Safari iOS</strong> con conexión.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

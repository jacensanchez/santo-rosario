import React, { useEffect, useState } from 'react';
import {
  AudioLines,
  Check,
  ExternalLink,
  KeyRound,
  Loader2,
  Mic2,
  Play,
  RefreshCw,
  Smartphone,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  ELEVENLABS_PRESET_VOICES,
  ElevenLabsVoiceOption,
  fetchElevenLabsAccountVoices,
  FREE_NEURAL_VOICES,
  RankedSpanishVoice,
  soundEngine,
} from '../audio/soundEngine';
import { ElevenLabsModelId, VoiceProvider } from '../types/rosary';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  voiceEnabled: boolean;
  autoPrayEnabled: boolean;
  autoPrayDelaySec: number;
  voiceProvider: VoiceProvider;
  neuralVoiceId: string;
  elevenLabsApiKey: string;
  elevenLabsVoiceId: string;
  elevenLabsModel: ElevenLabsModelId;
  selectedVoiceURI: string;
  voiceRate: number;
  voicePitch: number;
  onToggleVoiceEnabled: () => void;
  onToggleAutoPray: () => void;
  onChangeAutoPrayDelay: (seconds: number) => void;
  onChangeProvider: (provider: VoiceProvider) => void;
  onSelectNeuralVoice: (id: string) => void;
  onChangeElevenLabsKey: (key: string) => void;
  onSelectElevenLabsVoice: (id: string) => void;
  onChangeElevenLabsModel: (model: ElevenLabsModelId) => void;
  onSelectBrowserVoice: (uri: string) => void;
  onChangeRate: (rate: number) => void;
  onChangePitch: (pitch: number) => void;
  onClose: () => void;
}

const SAMPLE_PRAYER =
  'Dios te salve, María, llena eres de gracia; el Señor es contigo. Bendita tú eres entre todas las mujeres.';

const RATE_PRESETS = [
  { label: 'Pausada', value: 0.84 },
  { label: 'Natural', value: 0.92 },
  { label: 'Fluida', value: 1.0 },
];

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  voiceEnabled,
  autoPrayEnabled,
  autoPrayDelaySec,
  voiceProvider,
  neuralVoiceId,
  elevenLabsApiKey,
  elevenLabsVoiceId,
  elevenLabsModel,
  selectedVoiceURI,
  voiceRate,
  voicePitch,
  onToggleVoiceEnabled,
  onToggleAutoPray,
  onChangeAutoPrayDelay,
  onChangeProvider,
  onSelectNeuralVoice,
  onChangeElevenLabsKey,
  onSelectElevenLabsVoice,
  onChangeElevenLabsModel,
  onSelectBrowserVoice,
  onChangeRate,
  onChangePitch,
  onClose,
}) => {
  const [browserVoices, setBrowserVoices] = useState<RankedSpanishVoice[]>([]);
  const [accountElevenVoices, setAccountElevenVoices] = useState<ElevenLabsVoiceOption[]>([]);
  const [isLoadingVoices, setIsLoadingVoices] = useState(false);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [customVoiceIdInput, setCustomVoiceIdInput] = useState('');

  useEffect(() => {
    const unsub1 = soundEngine.onVoicesChanged(setBrowserVoices);
    const unsub2 = soundEngine.onVoiceLoadingChange(setIsGeneratingPreview);
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  if (!isOpen) return null;

  const syncSettingsNow = (overrides?: Partial<{
    provider: VoiceProvider;
    neuralVoiceId: string;
    elevenLabsVoiceId: string;
    voiceURI: string;
  }>) => {
    soundEngine.setVoiceSettings({
      provider: overrides?.provider ?? voiceProvider,
      neuralVoiceId: overrides?.neuralVoiceId ?? neuralVoiceId,
      elevenLabsApiKey,
      elevenLabsVoiceId: overrides?.elevenLabsVoiceId ?? elevenLabsVoiceId,
      elevenLabsModel,
      voiceURI: overrides?.voiceURI ?? selectedVoiceURI,
      rate: voiceRate,
      pitch: voicePitch,
    });
  };

  const handleTestNeural = (id: string) => {
    setStatusError(null);
    syncSettingsNow({ provider: 'neural', neuralVoiceId: id });
    soundEngine.speak(SAMPLE_PRAYER, {
      overrideProvider: 'neural',
      overrideVoiceId: id,
      onError: (msg) => setStatusError(msg),
    });
  };

  const handleTestElevenLabs = (id: string) => {
    setStatusError(null);
    syncSettingsNow({ provider: 'elevenlabs', elevenLabsVoiceId: id });
    soundEngine.speak(SAMPLE_PRAYER, {
      overrideProvider: 'elevenlabs',
      overrideVoiceId: id,
      onError: (msg) => setStatusError(msg),
    });
  };

  const handleTestBrowser = (uri: string) => {
    setStatusError(null);
    syncSettingsNow({ provider: 'browser', voiceURI: uri });
    soundEngine.speak(SAMPLE_PRAYER, {
      overrideProvider: 'browser',
      overrideVoiceURI: uri,
    });
  };

  const handleLoadElevenLabsAccount = async () => {
    setStatusError(null);
    setIsLoadingVoices(true);
    try {
      const list = await fetchElevenLabsAccountVoices(elevenLabsApiKey);
      setAccountElevenVoices(list);
      if (list.length === 0) {
        setStatusError('No se encontraron voces en tu cuenta de ElevenLabs.');
      }
    } catch (e) {
      setStatusError(e instanceof Error ? e.message : 'Error cargando voces de ElevenLabs');
    } finally {
      setIsLoadingVoices(false);
    }
  };

  const allElevenVoices =
    accountElevenVoices.length > 0 ? accountElevenVoices : ELEVENLABS_PRESET_VOICES;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Configurar voz natural para las oraciones"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-md animate-fade-up"
      onClick={onClose}
    >
      <div
        className="glass-sacred rounded-3xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-200">
              {isGeneratingPreview ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <AudioLines className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-amber-50">
                Voz Guiada IA
              </h2>
              <p className="text-xs text-slate-300/80">
                Voces neuronales gratuitas, ElevenLabs o voz offline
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

        <div className="p-5 overflow-y-auto custom-scroll space-y-4">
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
                  Caché inteligente (cada Avemaría se genera solo 1 vez)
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

          {/* Hands-Free Automatic Rosary Mode */}
          <div
            className={`rounded-2xl border p-3.5 space-y-2.5 transition-all ${
              autoPrayEnabled
                ? 'bg-amber-500/15 border-amber-300/45'
                : 'bg-white/[0.03] border-white/10'
            }`}
          >
            <button
              type="button"
              onClick={onToggleAutoPray}
              className="w-full text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Play className="w-4 h-4 text-amber-300 shrink-0 fill-amber-300/30" />
                <div>
                  <div className="text-sm font-semibold text-amber-50">
                    Modo Automático (Manos Libres)
                  </div>
                  <div className="text-xs text-slate-300/75">
                    Espera unos segundos, reza y pasa solo a la siguiente cuenta
                  </div>
                </div>
              </div>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                  autoPrayEnabled ? 'bg-amber-400 justify-end' : 'bg-white/20 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-slate-950 shadow" />
              </span>
            </button>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
              <span className="text-[11px] text-slate-300">Pausa entre oraciones:</span>
              <div className="flex items-center gap-1.5">
                {[2, 3, 5, 8].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onChangeAutoPrayDelay(sec)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border transition-all ${
                      autoPrayDelaySec === sec
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3-Provider Selector Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/30 border border-white/10">
            <button
              type="button"
              onClick={() => {
                setStatusError(null);
                onChangeProvider('neural');
              }}
              className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                voiceProvider === 'neural'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>IA Gratis</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusError(null);
                onChangeProvider('elevenlabs');
              }}
              className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                voiceProvider === 'elevenlabs'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Mic2 className="w-3.5 h-3.5" />
              <span>ElevenLabs</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusError(null);
                onChangeProvider('browser');
              }}
              className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                voiceProvider === 'browser'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Offline</span>
            </button>
          </div>

          {statusError && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-3 py-2 text-xs text-rose-200">
              {statusError}
            </div>
          )}

          {/* === TAB 1: FREE NEURAL AI VOICES (NO API KEY!) === */}
          {voiceProvider === 'neural' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/25 px-3.5 py-2.5 text-xs text-emerald-100/90 leading-relaxed">
                <strong className="text-emerald-200">100% gratis y sin registro:</strong> voces
                neuronales humanas en español que funcionan igual en celular y computador.
              </div>

              {/* Cadence Presets */}
              <div className="grid grid-cols-3 gap-2">
                {RATE_PRESETS.map((p) => {
                  const active = Math.abs(voiceRate - p.value) < 0.03;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => onChangeRate(p.value)}
                      className={`py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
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

              <div className="space-y-1.5 max-h-60 overflow-y-auto custom-scroll pr-0.5">
                {FREE_NEURAL_VOICES.map((v) => {
                  const isSelected = neuralVoiceId === v.id;
                  return (
                    <div
                      key={v.id}
                      className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 transition-all ${
                        isSelected
                          ? 'bg-white/12 border-amber-300/55 shadow'
                          : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectNeuralVoice(v.id);
                          handleTestNeural(v.id);
                        }}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-semibold text-amber-50">{v.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-400/15 text-amber-200 border border-amber-300/30 font-medium">
                            {v.region}
                          </span>
                          <span className="text-[10px] text-slate-400">{v.gender}</span>
                        </div>
                        <div className="text-[11px] text-slate-300/75 mt-0.5">{v.style}</div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isSelected && <Check className="w-4 h-4 text-amber-300" />}
                        <button
                          type="button"
                          onClick={() => handleTestNeural(v.id)}
                          className="p-1.5 rounded-xl bg-white/8 hover:bg-amber-400/20 text-amber-200 transition-colors cursor-pointer"
                          title={`Probar voz ${v.name}`}
                          aria-label={`Probar voz ${v.name}`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === TAB 2: ELEVENLABS STUDIO AI VOICES === */}
          {voiceProvider === 'elevenlabs' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-white/[0.035] border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-amber-100 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                    API Key de ElevenLabs
                  </span>
                  <a
                    href="https://elevenlabs.io/app/settings/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-amber-300 hover:text-amber-200 flex items-center gap-1"
                  >
                    Obtener gratis (10k/mes)
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <input
                  type="password"
                  value={elevenLabsApiKey}
                  onChange={(e) => onChangeElevenLabsKey(e.target.value)}
                  placeholder="sk_... (se guarda solo en este dispositivo)"
                  className="w-full rounded-xl bg-white/8 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400/60"
                />

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onChangeElevenLabsModel('eleven_flash_v2_5')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        elevenLabsModel === 'eleven_flash_v2_5'
                          ? 'bg-amber-400/20 text-amber-100 border-amber-300/45'
                          : 'bg-white/5 text-slate-300 border-white/10'
                      }`}
                    >
                      Flash v2.5 (Rápida · 2× créditos)
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeElevenLabsModel('eleven_multilingual_v2')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        elevenLabsModel === 'eleven_multilingual_v2'
                          ? 'bg-amber-400/20 text-amber-100 border-amber-300/45'
                          : 'bg-white/5 text-slate-300 border-white/10'
                      }`}
                    >
                      Multilingual v2
                    </button>
                  </div>

                  {elevenLabsApiKey.trim().length > 10 && (
                    <button
                      type="button"
                      onClick={() => void handleLoadElevenLabsAccount()}
                      disabled={isLoadingVoices}
                      className="text-[11px] text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3 h-3 ${isLoadingVoices ? 'animate-spin' : ''}`} />
                      Cargar mis voces
                    </button>
                  )}
                </div>
              </div>

              {/* Voices list */}
              <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scroll pr-0.5">
                {allElevenVoices.map((v) => {
                  const isSelected = elevenLabsVoiceId === v.id;
                  return (
                    <div
                      key={v.id}
                      className={`rounded-2xl border px-3.5 py-2 flex items-center justify-between gap-2 transition-all ${
                        isSelected
                          ? 'bg-white/12 border-amber-300/55'
                          : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectElevenLabsVoice(v.id);
                          handleTestElevenLabs(v.id);
                        }}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-amber-50 truncate">{v.name}</div>
                        <div className="text-[11px] text-slate-400 truncate">{v.description}</div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isSelected && <Check className="w-4 h-4 text-amber-300" />}
                        <button
                          type="button"
                          onClick={() => handleTestElevenLabs(v.id)}
                          className="p-1.5 rounded-xl bg-white/8 hover:bg-amber-400/20 text-amber-200 transition-colors cursor-pointer"
                          title={`Probar voz ${v.name}`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Custom ElevenLabs Voice ID */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const id = customVoiceIdInput.trim();
                  if (!id) return;
                  onSelectElevenLabsVoice(id);
                  handleTestElevenLabs(id);
                  setCustomVoiceIdInput('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={customVoiceIdInput}
                  onChange={(e) => setCustomVoiceIdInput(e.target.value)}
                  placeholder="O pega cualquier Voice ID de ElevenLabs..."
                  className="flex-1 rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400/60"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-amber-100 cursor-pointer"
                >
                  Usar ID
                </button>
              </form>
            </div>
          )}

          {/* === TAB 3: OFFLINE LOCAL DEVICE VOICES === */}
          {voiceProvider === 'browser' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span>Tono de voz local</span>
                  <span className="text-amber-200">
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
                  aria-label="Tono de la voz local"
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-white/15 accent-amber-400"
                />
              </div>

              <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scroll pr-0.5">
                {browserVoices.map((v) => {
                  const isSelected = selectedVoiceURI === v.uri;
                  return (
                    <div
                      key={v.uri}
                      className={`rounded-2xl border px-3.5 py-2 flex items-center justify-between gap-2 transition-all ${
                        isSelected
                          ? 'bg-white/12 border-amber-300/55'
                          : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectBrowserVoice(v.uri);
                          handleTestBrowser(v.uri);
                        }}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-slate-100 truncate">
                          {v.cleanName}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {v.regionLabel} · {v.qualityLabel}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTestBrowser(v.uri)}
                        className="p-1.5 rounded-xl bg-white/8 hover:bg-amber-400/20 text-amber-200 transition-colors cursor-pointer shrink-0"
                        title={`Probar voz ${v.cleanName}`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

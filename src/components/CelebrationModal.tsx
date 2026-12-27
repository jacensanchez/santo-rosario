import React, { useState } from 'react';
import { Download, Eye, Flame, RotateCcw, Share2, Sparkles } from 'lucide-react';
import { EmausProfile, MysterySet } from '../types/rosary';
import { shareOrDownloadRosaryCard } from '../utils/shareCardGenerator';

interface CelebrationModalProps {
  isOpen: boolean;
  mysterySet: MysterySet;
  completedCount: number;
  streakDays: number;
  emausProfile: EmausProfile;
  onContemplate: () => void;
  onStartNew: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  mysterySet,
  completedCount,
  streakDays,
  emausProfile,
  onContemplate,
  onStartNew,
}) => {
  const [shareNote, setShareNote] = useState<string | null>(null);

  if (!isOpen) return null;

  const isEmaus = emausProfile.enabled;

  const handleShareCard = async (forceDownload: boolean) => {
    try {
      const outcome = await shareOrDownloadRosaryCard(
        {
          mysterySet,
          completedCount,
          streakDays,
          emausProfile,
        },
        forceDownload
      );
      setShareNote(
        outcome === 'shared'
          ? '¡Tarjeta compartida!'
          : 'Imagen guardada — lista para enviar por WhatsApp'
      );
      window.setTimeout(() => setShareNote(null), 3500);
    } catch {
      setShareNote('No se pudo generar la tarjeta.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Santo Rosario Completado"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-up"
    >
      <div className="glass-sacred rounded-3xl max-w-md w-full p-7 text-center relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full blur-3xl opacity-35"
          style={{ backgroundColor: mysterySet.palette.primaryHex }}
        />

        <div
          className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-2xl shadow-xl relative"
          style={{
            background: `linear-gradient(135deg, ${mysterySet.palette.primaryHex}, ${mysterySet.palette.accentHex})`,
            color: '#090d1f',
          }}
        >
          <Sparkles className="w-8 h-8" />
        </div>

        <h2 className="font-display text-2xl font-semibold text-amber-50 relative">
          ¡Santo Rosario Completado!
        </h2>
        <p className="text-xs uppercase tracking-widest text-amber-300/85 mt-1 font-semibold">
          {mysterySet.name}
        </p>

        <p className="font-prayer text-xl italic text-slate-200/95 mt-4 leading-relaxed">
          {isEmaus
            ? '«¿No ardía nuestro corazón mientras nos hablaba por el camino y nos explicaba las Escrituras?» — Lucas 24, 32'
            : '«El Rosario es la oración que acompaña siempre mi vida; es también la oración de los sencillos y de los santos… es la oración de mi corazón.»'}
        </p>

        {isEmaus && (
          <div className="mt-3 rounded-2xl bg-amber-400/12 border border-amber-300/30 px-3.5 py-2 inline-flex flex-col items-center gap-0.5">
            <span className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              ¡Jesucristo ha Resucitado! ¡En verdad ha Resucitado!
            </span>
            {emausProfile.communityLabel.trim() && (
              <span className="text-[11px] text-amber-100/80">
                {emausProfile.communityLabel.trim()}
              </span>
            )}
          </div>
        )}

        <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-amber-200">
          <Sparkles className="w-3.5 h-3.5" />
          <span>
            <strong className="text-white">{completedCount}</strong>{' '}
            {completedCount === 1 ? 'Santo Rosario' : 'Santos Rosarios'}
            {streakDays > 1 ? ` · Racha de ${streakDays} días` : ''}
          </span>
        </div>

        {/* Shareable WhatsApp Card Actions */}
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={() => void handleShareCard(false)}
            className="flex-1 py-2.5 px-3 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-100 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            Compartir WhatsApp
          </button>
          <button
            type="button"
            onClick={() => void handleShareCard(true)}
            className="py-2.5 px-3 rounded-2xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            title="Descargar imagen PNG"
          >
            <Download className="w-3.5 h-3.5" />
            PNG
          </button>
        </div>
        {shareNote && <div className="text-[11px] text-amber-200 mt-2">{shareNote}</div>}

        <div className="mt-3 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onContemplate}
            className="flex-1 py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            Contemplar 3D
          </button>
          <button
            type="button"
            onClick={onStartNew}
            className={`flex-1 py-3 px-4 rounded-2xl font-semibold text-sm bg-gradient-to-r ${mysterySet.palette.gradientButton} hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer`}
          >
            <RotateCcw className="w-4 h-4" />
            Rezar de nuevo
          </button>
        </div>
      </div>
    </div>
  );
};

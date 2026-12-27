import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Eye,
  Flame,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { EmausProfile, MysterySet } from '../types/rosary';
import { shareOrDownloadRosaryCard } from '../utils/shareCardGenerator';
import { EmausPhoto3D } from './EmausPhoto3D';

interface CompletionContext {
  mysterySet: MysterySet;
  completedCount: number;
  streakDays: number;
  emausProfile: EmausProfile;
  onContemplate: () => void;
  onStartNew: () => void;
}

interface AboutModalProps {
  isOpen: boolean;
  communityLabel: string;
  completion?: CompletionContext;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  communityLabel,
  completion,
  onClose,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const touchRef = useRef<{ y: number; time: number; allowDrag: boolean } | null>(null);

  // Gentle cinematic credits scroll (pauses automatically if user interacts with scrollbar or taps Pause)
  useEffect(() => {
    if (!isOpen || !autoScroll) return;
    const el = scrollRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTime = performance.now();

    const startDelay = window.setTimeout(() => {
      const step = (now: number) => {
        const dt = (now - lastTime) / 1000;
        lastTime = now;
        if (el.scrollTop + el.clientHeight < el.scrollHeight - 2) {
          el.scrollTop += dt * 18;
          rafId = requestAnimationFrame(step);
        } else {
          setAutoScroll(false);
        }
      };
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    }, 2200);

    return () => {
      window.clearTimeout(startDelay);
      cancelAnimationFrame(rafId);
    };
  }, [isOpen, autoScroll]);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
      setAutoScroll(true);
      setShareNote(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    const scrollTop = scrollRef.current?.scrollTop ?? 0;
    touchRef.current = {
      y: e.changedTouches[0].clientY,
      time: Date.now(),
      allowDrag: scrollTop <= 1,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const st = touchRef.current;
    if (!st || !st.allowDrag) return;
    const dy = e.changedTouches[0].clientY - st.y;
    if (dy > 8) {
      setAutoScroll(false);
      setIsDragging(true);
      setDragY(Math.min(320, dy));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const st = touchRef.current;
    touchRef.current = null;
    if (!st) return;
    const dy = e.changedTouches[0].clientY - st.y;
    const vel = dy / Math.max(1, Date.now() - st.time);
    setIsDragging(false);
    if (st.allowDrag && (dy > 70 || (dy > 32 && vel > 0.35))) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  const handleShareCard = async (forceDownload: boolean) => {
    if (!completion) return;
    try {
      const outcome = await shareOrDownloadRosaryCard(
        {
          mysterySet: completion.mysterySet,
          completedCount: completion.completedCount,
          streakDays: completion.streakDays,
          emausProfile: completion.emausProfile,
        },
        forceDownload
      );
      setShareNote(
        outcome === 'shared'
          ? '¡Tarjeta compartida con éxito!'
          : 'Imagen PNG guardada — lista para enviar por WhatsApp'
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
      aria-label={
        completion
          ? 'Santo Rosario Completado — Créditos e Inspiración de Emaús'
          : 'Acerca de Santo Rosario — Créditos e Inspiración de Emaús'
      }
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/72 backdrop-blur-md animate-fade-up"
      onClick={onClose}
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={dragY > 0 ? { transform: `translateY(${dragY}px)` } : undefined}
        className={`glass-sacred rounded-t-3xl md:rounded-3xl max-w-2xl w-full max-h-[92vh] md:max-h-[90vh] overflow-hidden flex flex-col relative border border-amber-300/20 ${
          isDragging ? 'transition-none' : 'transition-transform duration-250 ease-out'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm sacred top glow */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full blur-3xl opacity-30"
          style={{ background: 'linear-gradient(90deg, #f59e0b, #fb7185, #fde047)' }}
        />

        {/* Mobile drag handle */}
        <div className="md:hidden touch-none pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-white/30" />
        </div>

        {/* Header */}
        <div className="px-6 py-3.5 border-b border-white/10 flex items-center justify-between gap-2 relative shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 via-orange-400 to-rose-500 text-slate-950 flex items-center justify-center shadow-lg">
              {completion ? (
                <Sparkles className="w-4 h-4" />
              ) : (
                <Flame className="w-4 h-4 fill-slate-950/20" />
              )}
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-amber-50">
                {completion ? '¡Santo Rosario Completado!' : 'Acerca de Santo Rosario'}
              </h2>
              <p className="text-[11px] text-amber-200/80">
                {completion
                  ? `${completion.mysterySet.name} · Créditos y Gratitud`
                  : 'Inspiración, Gratitud y Créditos'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoScroll((s) => !s)}
              className="px-2.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 text-[11px] font-medium text-amber-100 flex items-center gap-1 cursor-pointer transition-colors"
              title={autoScroll ? 'Pausar créditos' : 'Reanudar desplazamiento suave'}
            >
              {autoScroll ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span className="hidden sm:inline">{autoScroll ? 'Pausar' : 'Créditos'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Cerrar créditos"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Credits Scrollable Content */}
        <div
          ref={scrollRef}
          onWheel={() => setAutoScroll(false)}
          onPointerDown={() => setAutoScroll(false)}
          className="px-6 sm:px-9 py-6 overflow-y-auto custom-scroll space-y-7 text-center relative flex-1"
        >
          {/* Completion Celebration Banner (shown automatically when finishing the full Rosary) */}
          {completion && (
            <div className="rounded-2xl bg-gradient-to-br from-amber-400/15 via-orange-500/10 to-rose-500/10 border border-amber-300/35 p-4 space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/30 border border-amber-300/30 text-xs text-amber-200 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {completion.completedCount}{' '}
                  {completion.completedCount === 1 ? 'Santo Rosario' : 'Santos Rosarios'}
                  {completion.streakDays > 1 ? ` · Racha de ${completion.streakDays} días` : ''}
                </span>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleShareCard(false)}
                  className="px-4 py-2 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Compartir en WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => void handleShareCard(true)}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-amber-100 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  Descargar PNG
                </button>
              </div>
              {shareNote && <div className="text-[11px] text-amber-200">{shareNote}</div>}
            </div>
          )}

          {/* Title & Scripture Opening */}
          <div className="space-y-2.5">
            <div className="text-[10px] uppercase tracking-[0.28em] text-amber-300/90 font-semibold">
              A Mayor Gloria de Dios y de la Virgen María
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-amber-50">
              SANTO <span className="text-amber-300 font-normal">ROSARIO</span>
            </h3>
            <p className="font-prayer italic text-lg sm:text-xl text-amber-100/90 max-w-lg mx-auto">
              «¿No ardía nuestro corazón mientras nos hablaba por el camino y nos explicaba las
              Escrituras?»
            </p>
            <div className="text-[11px] uppercase tracking-[0.2em] text-amber-300/75 font-semibold">
              Lucas 24, 32
            </div>
          </div>

          {/* Interactive 3D Stylized Emaús Brotherhood Portrait (Three.js) */}
          <div className="space-y-2">
            <div className="rounded-2xl bg-gradient-to-b from-amber-500/10 via-black/30 to-black/40 border border-amber-300/20 p-1.5 shadow-2xl">
              <EmausPhoto3D imageSrc="/images/emaus-hermanos.jpeg" />
            </div>
            <p className="text-[11px] text-amber-200/80 tracking-wide">
              Hermanos de Emaús · {communityLabel || 'R3 Hombres · Parroquia Santo Tomás de Villanueva'}
              <span className="hidden sm:inline text-slate-400"> · Mueve el cursor sobre el retrato 3D</span>
            </p>
          </div>

          {/* Divider */}
          <div className="flex items-center justify-center gap-3 text-amber-300/60">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-300/40" />
            <Sparkles className="w-3.5 h-3.5" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-300/40" />
          </div>

          {/* Section 1: Inspiration */}
          <div className="space-y-3 max-w-xl mx-auto">
            <div className="text-[11px] uppercase tracking-[0.25em] text-amber-300 font-semibold">
              Inspiración
            </div>
            <p className="font-prayer text-xl sm:text-[22px] text-slate-100/95 leading-relaxed">
              Esta aplicación nació inspirada en{' '}
              <strong className="text-amber-200 font-semibold">Emaús</strong>, ese encuentro
              inolvidable con Cristo vivo que enciende nuestros corazones, fortalece la fe y
              despierta nuevamente en el alma el deseo profundo de volver a la oración.
            </p>
            <p className="font-prayer text-xl sm:text-[22px] text-slate-200/90 leading-relaxed">
              Con esta herramienta podrás orar diariamente el Santo Rosario, contemplar cada misterio
              con serenidad y caminar, cuenta tras cuenta, cada día más cerca de Dios.
            </p>
          </div>

          {/* Divider */}
          <div className="flex items-center justify-center gap-3 text-rose-300/60">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-rose-300/40" />
            <Heart className="w-3.5 h-3.5 fill-rose-400/30" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-rose-300/40" />
          </div>

          {/* Section 2: Gratitude & Dedication (Credits Style) */}
          <div className="space-y-3.5 max-w-xl mx-auto">
            <div className="text-[11px] uppercase tracking-[0.25em] text-amber-300 font-semibold">
              Gratitud y Dedicatoria
            </div>
            <p className="font-prayer text-xl sm:text-[22px] text-amber-50/95 leading-relaxed">
              Con inmensa gratitud a mis queridos{' '}
              <strong className="text-amber-200 font-semibold">hermanos de Emaús</strong> y a cada
              uno de los <strong className="text-amber-200 font-semibold">ángeles</strong> que
              caminaron a mi lado, oraron incansablemente por mí e hicieron posible que pudiera
              vivir la gracia de asistir a{' '}
              <strong className="text-amber-200 font-semibold">Emaús</strong>.
            </p>
            <p className="font-prayer italic text-xl sm:text-2xl text-amber-200/95 leading-relaxed">
              «Su testimonio, su oración y su cariño de hermanos permanecerán siempre vivos en mi
              corazón.»
            </p>
          </div>

          {/* Credits Footer Block */}
          <div className="pt-4 space-y-3 border-t border-white/10 max-w-md mx-auto">
            <div>
              <div className="text-[10px] uppercase tracking-[0.24em] text-slate-400">
                Comunidad y Retiro
              </div>
              <div className="font-display text-sm sm:text-base font-semibold text-amber-100 mt-0.5">
                {communityLabel || 'R3 Hombres · Parroquia Santo Tomás de Villanueva'}
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-rose-500/15 border border-amber-400/30 px-4 py-3 space-y-1">
              <div className="font-display text-sm sm:text-base font-bold text-amber-200 tracking-wide">
                ¡Jesucristo ha Resucitado!
              </div>
              <div className="font-display text-xs sm:text-sm font-semibold text-amber-100/90">
                ¡En verdad ha Resucitado!
              </div>
            </div>

            <p className="text-[11px] text-slate-400 pt-1">
              Hecho con fe, gratitud y esperanza · Santo Rosario 3D
            </p>
          </div>
        </div>

        {/* Sticky Completion Actions Footer (when shown at the end of the Rosary) */}
        {completion && (
          <div className="px-5 py-3.5 border-t border-white/10 bg-black/30 flex gap-2.5 shrink-0 pb-[max(0.9rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={completion.onContemplate}
              className="flex-1 py-2.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Contemplar 3D
            </button>
            <button
              type="button"
              onClick={completion.onStartNew}
              className={`flex-1 py-2.5 px-4 rounded-2xl font-semibold text-xs sm:text-sm bg-gradient-to-r ${completion.mysterySet.palette.gradientButton} hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer`}
            >
              <RotateCcw className="w-4 h-4" />
              Rezar de nuevo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

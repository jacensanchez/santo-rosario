import React, { useRef, useState } from 'react';
import {
  CalendarDays,
  Camera,
  Crosshair,
  Download,
  Eye,
  Flame,
  Heart,
  Info,
  Music,
  Palette,
  Tv,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MysterySet, RosaryPreferences } from '../types/rosary';

interface MobileMenuSheetProps {
  isOpen: boolean;
  mysterySet: MysterySet;
  preferences: RosaryPreferences;
  currentStreak: number;
  intentionsCount: number;
  canInstallApp: boolean;
  onClose: () => void;
  onOpenAppearance: () => void;
  onOpenEmaus: () => void;
  onOpenJourney: () => void;
  onOpenIntentions: () => void;
  onOpenAbout: () => void;
  onToggleCameraMode: () => void;
  onRecenterCamera: () => void;
  onToggleSound: () => void;
  onToggleAmbient: () => void;
  onToggleFamilyMode: () => void;
  onInstallApp: () => void;
}

export const MobileMenuSheet: React.FC<MobileMenuSheetProps> = ({
  isOpen,
  mysterySet,
  preferences,
  currentStreak,
  intentionsCount,
  canInstallApp,
  onClose,
  onOpenAppearance,
  onOpenEmaus,
  onOpenJourney,
  onOpenIntentions,
  onOpenAbout,
  onToggleCameraMode,
  onRecenterCamera,
  onToggleSound,
  onToggleAmbient,
  onToggleFamilyMode,
  onInstallApp,
}) => {
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const sheetScrollRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ y: number; time: number; allowDrag: boolean } | null>(null);

  if (!isOpen) return null;

  const runAndClose = (fn: () => void) => {
    setDragY(0);
    setIsDragging(false);
    onClose();
    fn();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.changedTouches[0];
    const scrollTop = sheetScrollRef.current?.scrollTop ?? 0;
    touchStartRef.current = {
      y: t.clientY,
      time: Date.now(),
      allowDrag: scrollTop <= 1,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    if (!start || !start.allowDrag) return;
    const dy = e.changedTouches[0].clientY - start.y;
    if (dy > 6) {
      setIsDragging(true);
      setDragY(Math.min(360, dy));
    } else if (dy <= 0 && isDragging) {
      setDragY(0);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;

    const dy = e.changedTouches[0].clientY - start.y;
    const elapsed = Math.max(1, Date.now() - start.time);
    const velocity = dy / elapsed;

    setIsDragging(false);
    if (start.allowDrag && (dy > 68 || (dy > 32 && velocity > 0.35))) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  const emausLabel = preferences.emaus.communityLabel.trim() || 'Caminante de Emaús';
  const backdropOpacity = Math.max(0.12, 1 - dragY / 320);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menú de opciones de Santo Rosario"
      className="fixed inset-0 z-50 md:hidden flex items-end bg-black/55 backdrop-blur-sm animate-fade-up"
      style={isDragging ? { opacity: backdropOpacity } : undefined}
      onClick={onClose}
    >
      <div
        ref={sheetScrollRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartRef.current = null;
          setIsDragging(false);
          setDragY(0);
        }}
        style={
          dragY > 0
            ? { transform: `translateY(${dragY}px)` }
            : undefined
        }
        className={`glass-sacred w-full rounded-t-3xl border-t border-white/15 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 max-h-[82vh] overflow-y-auto ${
          isDragging ? 'transition-none' : 'transition-transform duration-250 ease-out'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Swipe-down handle (touch-none avoids pull-to-refresh) */}
        <div className="touch-none py-1 -mt-1 flex justify-center">
          <div className="w-12 h-1.5 rounded-full bg-white/30" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-amber-50">
              SANTO <span className="text-amber-300/90 font-normal">ROSARIO</span>
            </h2>
            {preferences.emaus.enabled && (
              <button
                type="button"
                onClick={() => runAndClose(onOpenEmaus)}
                className="text-[11px] text-amber-300/90 flex items-center gap-1 mt-0.5 cursor-pointer"
              >
                <Flame className="w-3 h-3 fill-amber-400/40 shrink-0" />
                <span className="truncate max-w-[260px]">{emausLabel}</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/8 text-slate-200 cursor-pointer"
            aria-label="Cerrar menú"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean 3-column Touch Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => runAndClose(onOpenAppearance)}
            className="rounded-2xl p-3 bg-white/[0.05] active:bg-white/12 border border-white/10 flex flex-col items-center gap-1.5 text-center cursor-pointer"
          >
            <Palette className="w-5 h-5 text-amber-300" />
            <span className="text-[11px] font-medium text-amber-50">Temas 3D</span>
          </button>

          <button
            type="button"
            onClick={() => runAndClose(onOpenEmaus)}
            className={`rounded-2xl p-3 border flex flex-col items-center gap-1.5 text-center cursor-pointer ${
              preferences.emaus.enabled
                ? 'bg-amber-500/15 border-amber-400/35'
                : 'bg-white/[0.05] border-white/10'
            }`}
          >
            <Flame className="w-5 h-5 text-amber-300 fill-amber-400/30" />
            <span className="text-[11px] font-medium text-amber-50">Emaús</span>
          </button>

          <button
            type="button"
            onClick={() => runAndClose(onOpenJourney)}
            className="rounded-2xl p-3 bg-white/[0.05] active:bg-white/12 border border-white/10 flex flex-col items-center gap-1.5 text-center cursor-pointer relative"
          >
            <CalendarDays className="w-5 h-5 text-amber-300" />
            <span className="text-[11px] font-medium text-amber-50">Mi Camino</span>
            {currentStreak > 0 && (
              <span className="absolute top-2 right-2 px-1.5 rounded-full text-[9px] font-bold bg-amber-400 text-slate-950">
                {currentStreak}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => runAndClose(onOpenIntentions)}
            className="rounded-2xl p-3 bg-white/[0.05] active:bg-white/12 border border-white/10 flex flex-col items-center gap-1.5 text-center cursor-pointer relative"
          >
            <Heart
              className={`w-5 h-5 ${
                intentionsCount > 0 ? 'text-rose-400 fill-rose-400/30' : 'text-rose-300'
              }`}
            />
            <span className="text-[11px] font-medium text-amber-50">Intenciones</span>
            {intentionsCount > 0 && (
              <span className="absolute top-2 right-2 px-1.5 rounded-full text-[9px] font-bold bg-rose-500 text-white">
                {intentionsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => runAndClose(onToggleCameraMode)}
            className="rounded-2xl p-3 bg-white/[0.05] active:bg-white/12 border border-white/10 flex flex-col items-center gap-1.5 text-center cursor-pointer"
          >
            {preferences.cameraMode === 'focus' ? (
              <Camera className="w-5 h-5 text-sky-300" />
            ) : (
              <Eye className="w-5 h-5 text-amber-300" />
            )}
            <span className="text-[11px] font-medium text-amber-50">
              {preferences.cameraMode === 'focus' ? 'Panorámica' : 'Enfoque'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => runAndClose(onRecenterCamera)}
            className="rounded-2xl p-3 bg-white/[0.05] active:bg-white/12 border border-white/10 flex flex-col items-center gap-1.5 text-center cursor-pointer"
          >
            <Crosshair className="w-5 h-5 text-slate-200" />
            <span className="text-[11px] font-medium text-amber-50">Recentrar</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`rounded-2xl p-3 border flex flex-col items-center gap-1.5 text-center cursor-pointer ${
              preferences.soundEnabled
                ? 'bg-amber-400/12 border-amber-400/30'
                : 'bg-white/[0.04] border-white/10 opacity-70'
            }`}
          >
            {preferences.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-amber-300" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
            <span className="text-[11px] font-medium text-amber-50">Campanas</span>
          </button>

          <button
            type="button"
            onClick={onToggleAmbient}
            className={`rounded-2xl p-3 border flex flex-col items-center gap-1.5 text-center cursor-pointer ${
              preferences.ambientEnabled
                ? 'bg-amber-400/15 border-amber-400/35'
                : 'bg-white/[0.05] border-white/10'
            }`}
          >
            <Music className="w-5 h-5 text-amber-200" />
            <span className="text-[11px] font-medium text-amber-50">Audio local</span>
          </button>

          <button
            type="button"
            onClick={() => runAndClose(onToggleFamilyMode)}
            className={`rounded-2xl p-3 border flex flex-col items-center gap-1.5 text-center cursor-pointer ${
              preferences.familyMode
                ? 'bg-amber-400/15 border-amber-400/35'
                : 'bg-white/[0.05] border-white/10'
            }`}
          >
            <Tv className="w-5 h-5 text-sky-200" />
            <span className="text-[11px] font-medium text-amber-50">Modo TV</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => runAndClose(onOpenAbout)}
          className="w-full py-2.5 px-4 rounded-2xl bg-white/[0.06] active:bg-white/12 border border-amber-300/25 text-amber-100 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Info className="w-4 h-4 text-amber-300" />
          Acerca de · Inspiración y Créditos de Emaús
        </button>

        {canInstallApp && (
          <button
            type="button"
            onClick={() => runAndClose(onInstallApp)}
            className="w-full py-3 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            style={{
              background: `linear-gradient(135deg, ${mysterySet.palette.primaryHex}, ${mysterySet.palette.accentHex})`,
              color: '#090d1f',
            }}
          >
            <Download className="w-4 h-4" />
            Instalar Santo Rosario como App
          </button>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import {
  AudioLines,
  CalendarDays,
  Camera,
  ChevronDown,
  Crosshair,
  Download,
  Eye,
  Flame,
  Heart,
  Info,
  Menu,
  Music,
  Music2,
  Palette,
  Sparkles,
  Tv,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { MysterySet, RosaryPreferences } from '../types/rosary';

interface TopNavBarProps {
  mysterySet: MysterySet;
  isRecommendedToday: boolean;
  completedCount: number;
  currentStreak: number;
  intentionsCount: number;
  preferences: RosaryPreferences;
  canInstallApp: boolean;
  isOnline: boolean;
  isMusicPlaying: boolean;
  onOpenMysterySelector: () => void;
  onOpenEmaus: () => void;
  onOpenJourney: () => void;
  onOpenVoiceSettings: () => void;
  onOpenAppearance: () => void;
  onOpenIntentions: () => void;
  onOpenAbout: () => void;
  onOpenMobileMenu: () => void;
  onOpenMobileMusic: () => void;
  onInstallApp: () => void;
  onToggleFamilyMode: () => void;
  onToggleCameraMode: () => void;
  onRecenterCamera: () => void;
  onToggleSound: () => void;
  onToggleAmbient: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  mysterySet,
  isRecommendedToday,
  completedCount,
  currentStreak,
  intentionsCount,
  preferences,
  canInstallApp,
  isOnline,
  isMusicPlaying,
  onOpenMysterySelector,
  onOpenEmaus,
  onOpenJourney,
  onOpenVoiceSettings,
  onOpenAppearance,
  onOpenIntentions,
  onOpenAbout,
  onOpenMobileMenu,
  onOpenMobileMusic,
  onInstallApp,
  onToggleFamilyMode,
  onToggleCameraMode,
  onRecenterCamera,
  onToggleSound,
  onToggleAmbient,
}) => {
  const emausShortLabel = preferences.emaus.communityLabel.trim() || 'Caminante de Emaús';

  return (
    <header className="fixed top-0 inset-x-0 z-20 pointer-events-none px-3 pt-[max(0.65rem,env(safe-area-inset-top))] pb-2 md:px-5 lg:px-7 md:py-4">
      {/* === MOBILE HEADER (< 768px): Ultra-clean 1-row bar (Mystery Pill + Music + Voice + Menu) === */}
      <div className="flex md:hidden items-center justify-between gap-2 w-full">
        <button
          type="button"
          onClick={onOpenMysterySelector}
          className="pointer-events-auto glass-pill active:scale-[0.98] transition-all pl-2 pr-3 py-1.5 rounded-2xl flex items-center gap-2 min-w-0 max-w-[60%] cursor-pointer shadow-lg"
          title="Cambiar Misterios del Santo Rosario"
        >
          <span
            className="w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shadow-inner shrink-0"
            style={{
              background: `linear-gradient(135deg, ${mysterySet.palette.primaryHex}, ${mysterySet.palette.accentHex})`,
              color: '#090d1f',
            }}
          >
            {mysterySet.symbol}
          </span>
          <div className="min-w-0 text-left leading-tight">
            <div className="font-display text-[10px] tracking-widest text-amber-200/85 uppercase truncate">
              Santo Rosario
            </div>
            <div className="text-xs font-semibold text-white truncate flex items-center gap-1">
              <span className="truncate">{mysterySet.shortName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            </div>
          </div>
        </button>

        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          {/* Mobile Music Drawer Toggle */}
          <button
            type="button"
            onClick={onOpenMobileMusic}
            className={`glass-pill h-10 px-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              isMusicPlaying
                ? 'ring-1 ring-amber-400/50 bg-amber-500/15 text-amber-200'
                : 'text-slate-200 active:bg-white/15'
            }`}
            aria-label="Abrir reproductor de música"
            title="Música de fondo"
          >
            {isMusicPlaying ? (
              <span className="inline-flex items-end gap-[2px] h-3.5" aria-hidden="true">
                <span
                  className="w-[2.5px] h-full rounded-full eq-bar-1 origin-bottom"
                  style={{ backgroundColor: mysterySet.palette.primaryHex }}
                />
                <span
                  className="w-[2.5px] h-full rounded-full eq-bar-2 origin-bottom"
                  style={{ backgroundColor: mysterySet.palette.glowHex }}
                />
                <span
                  className="w-[2.5px] h-full rounded-full eq-bar-3 origin-bottom"
                  style={{ backgroundColor: mysterySet.palette.accentHex }}
                />
              </span>
            ) : (
              <Music2 className="w-4 h-4" />
            )}
          </button>

          {/* Mobile Voice Settings Button */}
          <button
            type="button"
            onClick={onOpenVoiceSettings}
            className={`glass-pill w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              preferences.voiceEnabled
                ? 'ring-1 ring-amber-400/50 bg-amber-400/15 text-amber-200'
                : 'text-slate-200 active:bg-white/15'
            }`}
            aria-label="Configurar voz natural"
            title="Voz guiada"
          >
            <AudioLines className="w-4 h-4" />
          </button>

          {/* Mobile Menu Sheet Trigger */}
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="glass-pill w-10 h-10 rounded-xl flex items-center justify-center text-amber-100 active:bg-white/15 cursor-pointer relative"
            aria-label="Abrir menú de opciones"
            title="Menú"
          >
            <Menu className="w-4 h-4" />
            {(intentionsCount > 0 || !isOnline) && (
              <span className="w-2 h-2 rounded-full bg-rose-400 absolute top-2 right-2" />
            )}
          </button>
        </div>
      </div>

        {/* === MOBILE FLOATING 3D CAMERA CONTROLS (< 768px): Panorámica/Enfoque + Recentrar outside menu === */}
        <div className="md:hidden fixed right-3 top-[calc(max(0.65rem,env(safe-area-inset-top))+54px)] z-20 pointer-events-auto flex flex-col gap-1.5">
          <button
            type="button"
            onClick={onToggleCameraMode}
            className="glass-pill w-10 h-10 rounded-xl flex items-center justify-center active:scale-95 transition-all shadow-lg cursor-pointer"
            title={
              preferences.cameraMode === 'focus'
                ? 'Cambiar a Vista Panorámica del Rosario completo'
                : 'Cambiar a Vista Enfocada en la cuenta actual'
            }
            aria-label={
              preferences.cameraMode === 'focus'
                ? 'Cambiar a Vista Panorámica'
                : 'Cambiar a Vista Enfocada'
            }
          >
            {preferences.cameraMode === 'focus' ? (
              <Camera className="w-4 h-4 text-sky-300" />
            ) : (
              <Eye className="w-4 h-4 text-amber-300" />
            )}
          </button>

          <button
            type="button"
            onClick={onRecenterCamera}
            className="glass-pill w-10 h-10 rounded-xl flex items-center justify-center text-slate-200 active:scale-95 active:bg-white/15 transition-all shadow-lg cursor-pointer"
            title="Recentrar cámara 3D"
            aria-label="Recentrar cámara 3D"
          >
            <Crosshair className="w-4 h-4" />
          </button>
        </div>

      {/* === DESKTOP HEADER (>= 768px): Completely untouched === */}
      <div className="hidden md:flex w-full items-start justify-between gap-2">
        {/* Top-Left: Compact Brand + Mystery Selector (keeps upper-center Rosary clear) */}
        <div className="pointer-events-auto flex items-center gap-2 min-w-0">
          <div className="glass-pill px-3 py-1.5 rounded-2xl flex items-center gap-2 shadow-lg shrink-0">
            <span
              className="w-7 h-7 rounded-xl flex items-center justify-center text-sm font-bold shadow-inner shrink-0"
              style={{
                background: `linear-gradient(135deg, ${mysterySet.palette.primaryHex}, ${mysterySet.palette.accentHex})`,
                color: '#090d1f',
              }}
            >
              {mysterySet.symbol}
            </span>
            <div className="leading-tight min-w-0">
              <h1 className="font-display text-xs sm:text-sm font-semibold tracking-wider text-amber-50 whitespace-nowrap">
                SANTO <span className="text-amber-300/90 font-normal">ROSARIO</span>
              </h1>
              {preferences.emaus.enabled ? (
                <button
                  type="button"
                  onClick={onOpenEmaus}
                  className="text-[10px] text-amber-300/90 hover:text-amber-200 flex items-center gap-1 max-w-[140px] lg:max-w-[210px] truncate cursor-pointer transition-colors"
                  title={`Emaús · ${emausShortLabel}`}
                >
                  <Flame className="w-2.5 h-2.5 shrink-0 fill-amber-400/40" />
                  <span className="truncate">{emausShortLabel}</span>
                </button>
              ) : completedCount > 0 ? (
                <div className="text-[10px] text-amber-200/75 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" />
                  {completedCount} {completedCount === 1 ? 'rezado' : 'rezados'}
                </div>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenMysterySelector}
            className="glass-pill hover:bg-white/10 active:scale-[0.98] transition-all px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-left cursor-pointer group min-w-0"
            title="Cambiar Misterios del Santo Rosario"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-semibold text-white truncate">
                  {mysterySet.name}
                </span>
                {isRecommendedToday && (
                  <span
                    className={`hidden sm:inline text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${mysterySet.palette.badgeClasses}`}
                  >
                    Hoy
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-300/75 hidden sm:block truncate">
                {mysterySet.daysLabel}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-300 group-hover:text-white transition-transform group-hover:translate-y-0.5 shrink-0" />
          </button>

          {!isOnline && (
            <button
              type="button"
              onClick={onToggleAmbient}
              className="glass-pill px-2.5 py-1.5 rounded-xl flex items-center gap-1 text-[11px] font-medium text-amber-200 border border-amber-400/30 hover:bg-amber-400/15 transition-colors cursor-pointer shrink-0"
              title="Sin internet: puedes usar la atmósfera contemplativa local"
            >
              <WifiOff className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden lg:inline">Offline</span>
            </button>
          )}
        </div>

        {/* Top-Right: Compact Single-Row Menu directly above PrayerCard (never overlaps the 3D Rosary) */}
        <div className="pointer-events-auto flex items-center justify-end gap-1.5 shrink-0">
          {/* Themes & 3D Effects Selector */}
          <button
            type="button"
            onClick={onOpenAppearance}
            className="glass-pill hover:bg-white/10 transition-all p-2 xl:px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-medium text-amber-100 cursor-pointer"
            title="Temas y efectos 3D (Virgen María, Camino de Emaús, materiales)"
            aria-label="Selector de temas"
          >
            <Palette className="w-4 h-4 text-amber-300" />
            <span className="hidden xl:inline">Temas</span>
          </button>

          {/* Rincón de Emaús */}
          <button
            type="button"
            onClick={onOpenEmaus}
            className={`glass-pill transition-all p-2 rounded-xl cursor-pointer ${
              preferences.emaus.enabled
                ? 'text-amber-200 ring-1 ring-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25'
                : 'text-slate-300 hover:text-amber-200 hover:bg-white/10'
            }`}
            title={`Rincón de Emaús · ${emausShortLabel}`}
            aria-label="Rincón de Emaús"
          >
            <Flame
              className={`w-4 h-4 ${
                preferences.emaus.enabled ? 'text-amber-300 fill-amber-400/35' : 'text-amber-300/80'
              }`}
            />
          </button>

          {/* Mi Camino: Prayer Calendar & Streak */}
          <button
            type="button"
            onClick={onOpenJourney}
            className="glass-pill hover:bg-white/10 transition-all p-2 rounded-xl flex items-center gap-1 text-xs font-medium text-amber-100 cursor-pointer"
            title="Mi Camino · Calendario, racha y tarjeta WhatsApp"
            aria-label="Mi Camino de Oración"
          >
            <CalendarDays className="w-4 h-4 text-amber-300" />
            {currentStreak > 0 && (
              <span className="text-[11px] font-bold text-amber-200 tabular-nums">
                {currentStreak}
              </span>
            )}
          </button>

          {/* Family / TV Large-Screen Mode */}
          <button
            type="button"
            onClick={onToggleFamilyMode}
            className={`glass-pill transition-all p-2 rounded-xl cursor-pointer ${
              preferences.familyMode
                ? 'text-amber-200 ring-1 ring-amber-400/40 bg-amber-500/20'
                : 'text-slate-200 hover:text-white hover:bg-white/10'
            }`}
            title={
              preferences.familyMode
                ? 'Salir de Modo Familia / TV'
                : 'Modo Rezo en Familia / TV (letras extra grandes)'
            }
            aria-label="Modo Rezo en Familia o TV"
          >
            <Tv className="w-4 h-4" />
          </button>

          {/* Camera Mode Toggle */}
          <button
            type="button"
            onClick={onToggleCameraMode}
            className="glass-pill hover:bg-white/10 transition-all p-2 xl:px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-medium text-slate-100 cursor-pointer"
            title={
              preferences.cameraMode === 'focus'
                ? 'Cambiar a Vista Panorámica del Rosario completo'
                : 'Cambiar a Vista Enfocada en la cuenta actual'
            }
            aria-label="Alternar vista de cámara"
          >
            {preferences.cameraMode === 'focus' ? (
              <>
                <Eye className="w-4 h-4 text-amber-300" />
                <span className="hidden xl:inline">Enfoque</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4 text-sky-300" />
                <span className="hidden xl:inline">Panorámica</span>
              </>
            )}
          </button>

          {/* Recenter Camera */}
          <button
            type="button"
            onClick={onRecenterCamera}
            className="glass-pill hover:bg-white/10 transition-all p-2 rounded-xl text-slate-200 hover:text-white cursor-pointer"
            title="Recentrar cámara 3D"
            aria-label="Recentrar cámara 3D"
          >
            <Crosshair className="w-4 h-4" />
          </button>

          {/* Chime Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            className={`glass-pill transition-all p-2 rounded-xl cursor-pointer ${
              preferences.soundEnabled
                ? 'text-amber-200 hover:bg-white/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title={preferences.soundEnabled ? 'Silenciar campanas' : 'Activar campanas suaves'}
            aria-label="Alternar sonido de campanas"
          >
            {preferences.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          {/* Local Ambient Celestial Pad Toggle */}
          <button
            type="button"
            onClick={onToggleAmbient}
            className={`glass-pill transition-all p-2 rounded-xl cursor-pointer ${
              preferences.ambientEnabled
                ? 'text-amber-300 ring-1 ring-amber-400/40 bg-amber-400/15'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            title={
              preferences.ambientEnabled
                ? 'Apagar atmósfera local (funciona sin internet)'
                : 'Encender atmósfera contemplativa local (funciona sin internet)'
            }
            aria-label="Alternar música ambiental local"
          >
            <Music className="w-4 h-4" />
          </button>

          {/* Guided Natural Voice Settings & Toggle */}
          <button
            type="button"
            onClick={onOpenVoiceSettings}
            className={`glass-pill transition-all p-2 rounded-xl cursor-pointer ${
              preferences.voiceEnabled
                ? 'text-amber-200 ring-1 ring-amber-400/40 bg-amber-400/15'
                : 'text-slate-200 hover:bg-white/10'
            }`}
            title="Configurar voz natural y lectura guiada"
            aria-label="Configurar voz natural"
          >
            <AudioLines className="w-4 h-4" />
          </button>

          {/* Intentions Drawer Button */}
          <button
            type="button"
            onClick={onOpenIntentions}
            className="glass-pill hover:bg-white/10 transition-all p-2 xl:px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-medium text-slate-100 cursor-pointer relative"
            title="Mis Intenciones de Oración"
            aria-label="Mis Intenciones de Oración"
          >
            <Heart
              className={`w-4 h-4 ${
                intentionsCount > 0 ? 'text-rose-400 fill-rose-400/30' : 'text-rose-300'
              }`}
            />
            <span className="hidden xl:inline">Intenciones</span>
            {intentionsCount > 0 && (
              <span className="px-1.5 rounded-full text-[10px] font-bold bg-rose-500/85 text-white leading-tight">
                {intentionsCount}
              </span>
            )}
          </button>

          {/* About & Emaús Credits Button */}
          <button
            type="button"
            onClick={onOpenAbout}
            className="glass-pill hover:bg-white/10 transition-all p-2 rounded-xl text-slate-200 hover:text-amber-200 cursor-pointer"
            title="Acerca de · Inspiración y créditos de Emaús"
            aria-label="Acerca de Santo Rosario"
          >
            <Info className="w-4 h-4" />
          </button>

          {/* PWA Install App Button */}
          {canInstallApp && (
            <button
              type="button"
              onClick={onInstallApp}
              className="p-2 xl:px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-lg transition-all hover:brightness-110 active:scale-95 cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${mysterySet.palette.primaryHex}, ${mysterySet.palette.accentHex})`,
                color: '#090d1f',
              }}
              title="Instalar Santo Rosario como aplicación"
              aria-label="Instalar aplicación"
            >
              <Download className="w-4 h-4" />
              <span className="hidden xl:inline">Instalar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

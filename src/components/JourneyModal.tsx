import React, { useMemo, useState } from 'react';
import {
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Flame,
  Share2,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { MYSTERY_SET_ORDER, MYSTERY_SETS } from '../data/rosaryData';
import { EmausProfile, MysterySet, PrayerHistoryEntry } from '../types/rosary';
import { shareOrDownloadRosaryCard } from '../utils/shareCardGenerator';

interface JourneyModalProps {
  isOpen: boolean;
  history: PrayerHistoryEntry[];
  completedCount: number;
  currentStreak: number;
  bestStreak: number;
  reminderEnabled: boolean;
  reminderTime: string;
  currentMysterySet: MysterySet;
  emausProfile: EmausProfile;
  onToggleReminder: () => void;
  onChangeReminderTime: (time: string) => void;
  onClose: () => void;
}

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export const JourneyModal: React.FC<JourneyModalProps> = ({
  isOpen,
  history,
  completedCount,
  currentStreak,
  bestStreak,
  reminderEnabled,
  reminderTime,
  currentMysterySet,
  emausProfile,
  onToggleReminder,
  onChangeReminderTime,
  onClose,
}) => {
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const prayedDayCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of history) {
      map.set(entry.dateKey, (map.get(entry.dateKey) ?? 0) + 1);
    }
    return map;
  }, [history]);

  const mysteryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      gozosos: 0,
      luminosos: 0,
      dolorosos: 0,
      gloriosos: 0,
    };
    for (const entry of history) {
      counts[entry.mysterySetId] = (counts[entry.mysterySetId] ?? 0) + 1;
    }
    return counts;
  }, [history]);

  if (!isOpen) return null;

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthLabel = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(viewDate);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Monday-first offset (0 = Mon ... 6 = Sun)
  const firstDayJs = new Date(year, month, 1).getDay();
  const startOffset = firstDayJs === 0 ? 6 : firstDayJs - 1;

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;

  const handleShare = async (forceDownload: boolean) => {
    try {
      const outcome = await shareOrDownloadRosaryCard(
        {
          mysterySet: currentMysterySet,
          completedCount: Math.max(1, completedCount),
          streakDays: currentStreak,
          emausProfile,
        },
        forceDownload
      );
      setShareFeedback(
        outcome === 'shared'
          ? '¡Tarjeta compartida con éxito!'
          : 'Tarjeta PNG descargada — lista para enviar por WhatsApp'
      );
      window.setTimeout(() => setShareFeedback(null), 3500);
    } catch {
      setShareFeedback('No se pudo compartir en este dispositivo.');
      window.setTimeout(() => setShareFeedback(null), 3000);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mi Camino de Oración — Calendario y Racha"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-md animate-fade-up"
      onClick={onClose}
    >
      <div
        className="glass-sacred rounded-3xl max-w-xl w-full overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-200">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-amber-50">
                Mi Camino de Oración
              </h2>
              <p className="text-xs text-slate-300/80">
                Calendario mensual, racha diaria y recordatorio
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Cerrar Mi Camino"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto custom-scroll space-y-5">
          {/* Stats Summary Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3 text-center">
              <Flame className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <div className="text-xl font-bold text-amber-50 tabular-nums">{currentStreak}</div>
              <div className="text-[11px] text-slate-400">Racha actual</div>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3 text-center">
              <Trophy className="w-4 h-4 text-sky-300 mx-auto mb-1" />
              <div className="text-xl font-bold text-amber-50 tabular-nums">{bestStreak}</div>
              <div className="text-[11px] text-slate-400">Mejor racha</div>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3 text-center">
              <Sparkles className="w-4 h-4 text-amber-300 mx-auto mb-1" />
              <div className="text-xl font-bold text-amber-50 tabular-nums">{completedCount}</div>
              <div className="text-[11px] text-slate-400">Total rezados</div>
            </div>
          </div>

          {/* Monthly Calendar */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="font-display text-sm font-semibold text-amber-100 capitalize">
                {monthLabel}
              </div>
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((d) => (
                <div key={d} className="text-[10px] font-semibold text-slate-400 py-1">
                  {d}
                </div>
              ))}
              {Array.from({ length: startOffset }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(
                  2,
                  '0'
                )}`;
                const count = prayedDayCounts.get(key) ?? 0;
                const isToday = key === todayKey;

                return (
                  <div
                    key={key}
                    title={
                      count > 0
                        ? `${count} ${count === 1 ? 'rosario rezado' : 'rosarios rezados'}`
                        : undefined
                    }
                    className={`h-8 rounded-xl flex flex-col items-center justify-center text-xs tabular-nums transition-all ${
                      count > 0
                        ? 'bg-amber-400/20 text-amber-100 border border-amber-300/45 font-semibold shadow-sm'
                        : isToday
                          ? 'bg-white/10 text-white border border-white/25 font-medium'
                          : 'text-slate-400/80'
                    }`}
                  >
                    <span>{day}</span>
                    {count > 0 && (
                      <span className="w-1 h-1 rounded-full bg-amber-300 mt-0.5" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Breakdown by Mystery Set */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {MYSTERY_SET_ORDER.map((id) => {
              const set = MYSTERY_SETS[id];
              return (
                <div
                  key={id}
                  className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 flex items-center justify-between"
                >
                  <span className="text-[11px] text-slate-300 truncate">{set.shortName}</span>
                  <span
                    className="text-xs font-bold tabular-nums"
                    style={{ color: set.palette.primaryHex }}
                  >
                    {mysteryBreakdown[id] ?? 0}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Daily Prayer Reminder */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-sky-400/15 text-sky-300 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-amber-50">
                  Recordatorio diario de oración
                </div>
                <div className="text-[11px] text-slate-400">
                  Te avisa a tu hora elegida para rezar el Santo Rosario
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => onChangeReminderTime(e.target.value)}
                aria-label="Hora del recordatorio diario"
                className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400/60"
              />
              <button
                type="button"
                onClick={onToggleReminder}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center cursor-pointer ${
                  reminderEnabled ? 'bg-amber-400 justify-end' : 'bg-white/20 justify-start'
                }`}
                aria-label="Activar o desactivar recordatorio diario"
              >
                <span className="w-5 h-5 rounded-full bg-slate-950 shadow" />
              </button>
            </div>
          </div>

          {/* Share Card Action */}
          <div className="rounded-2xl bg-gradient-to-r from-amber-500/12 via-orange-500/10 to-rose-500/10 border border-amber-400/25 p-3.5 space-y-2.5">
            <div className="text-xs font-semibold text-amber-100">
              Tarjeta de Santo Rosario para WhatsApp
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleShare(false)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 hover:brightness-110 transition-all cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                Compartir por WhatsApp
              </button>
              <button
                type="button"
                onClick={() => void handleShare(true)}
                className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-amber-100 font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Descargar PNG
              </button>
            </div>
            {shareFeedback && (
              <div className="text-[11px] text-amber-200 text-center">{shareFeedback}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

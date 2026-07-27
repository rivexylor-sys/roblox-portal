import React, { useState, useEffect } from 'react';
import {
  Clock,
  Plus,
  Play,
  Square,
  CheckCircle2,
  Calendar,
  Flame,
  Award,
  FileText,
  UserCheck,
  ShieldAlert,
  X
} from 'lucide-react';
import { DutyLog, WhitelistedUser, Rank } from '../../types';
import { RobloxIcon } from '../RobloxIcon';

interface DutyTabProps {
  dutyLogs: DutyLog[];
  users: WhitelistedUser[];
  ranks: Rank[];
  currentUser: WhitelistedUser | null;
  currentRank: Rank | null;
  onAddDutyLog: (data: {
    robloxUsername: string;
    robloxId?: number;
    headshotUrl?: string;
    dutyType: 'patrol' | 'hosting' | 'training' | 'moderation' | 'general';
    durationMinutes: number;
    notes?: string;
  }) => Promise<void>;
  onToggleDuty: () => void;
}

export const DutyTab: React.FC<DutyTabProps> = ({
  dutyLogs,
  users,
  ranks,
  currentUser,
  currentRank,
  onAddDutyLog,
  onToggleDuty
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dutyType, setDutyType] = useState<'patrol' | 'hosting' | 'training' | 'moderation' | 'general'>('patrol');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Active Timer state
  const [timerActive, setTimerActive] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    let interval: any = null;
    if (timerActive) {
      interval = setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const handleStartTimer = () => {
    setTimerActive(true);
    setSecondsElapsed(0);
    if (currentUser?.dutyStatus !== 'on_duty') {
      onToggleDuty();
    }
  };

  const handleStopAndSaveTimer = () => {
    setTimerActive(false);
    const mins = Math.max(1, Math.round(secondsElapsed / 60));
    setDurationMinutes(mins);
    setIsModalOpen(true);
  };

  const handleSubmitLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setSubmitting(true);
    try {
      await onAddDutyLog({
        robloxUsername: currentUser.robloxUsername,
        robloxId: currentUser.robloxId,
        headshotUrl: currentUser.headshotUrl,
        dutyType,
        durationMinutes,
        notes: notes || 'Görevi başarıyla tamamlandı.'
      });
      setIsModalOpen(false);
      setNotes('');
      setSecondsElapsed(0);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getDutyTypeLabel = (type: string) => {
    switch (type) {
      case 'patrol': return 'Sektör Devriyesi';
      case 'hosting': return 'Etkinlik / Sunum';
      case 'training': return 'Eğitim / Sınav';
      case 'moderation': return 'Oyun İçi Moderasyon';
      default: return 'Genel Görev';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-extrabold text-slate-100">Görev ve Aktivite Takibi (Duty & Shift Logs)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Yetkili personel devriye saatleri, hosting faaliyetleri ve mesai kayıtları.
          </p>
        </div>

        {currentUser && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-950/50 border border-emerald-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Manuel Görev Kaydı Gir</span>
          </button>
        )}
      </div>

      {/* Active Duty Live Timer Box */}
      {currentUser && (
        <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="flex items-center gap-4 z-10">
            <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-emerald-400 shrink-0">
              <Clock className={`w-8 h-8 ${timerActive ? 'animate-pulse text-emerald-400' : 'text-slate-600'}`} />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                CANLI GÖREV ZAMANLAYICI
              </div>
              <div className="text-3xl font-black text-slate-100 font-mono tracking-tight">
                {formatTimer(secondsElapsed)}
              </div>
              <p className="text-xs text-slate-500">
                {timerActive ? 'Devriyeniz canlı olarak tutuluyor...' : 'Devriyeye başla butonuna basarak sürenizi başlatın.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto z-10">
            {!timerActive ? (
              <button
                onClick={handleStartTimer}
                className="w-full md:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Play className="w-4 h-4" />
                <span>Göreve Başla (Timer)</span>
              </button>
            ) : (
              <button
                onClick={handleStopAndSaveTimer}
                className="w-full md:w-auto px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-red-950/50 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Square className="w-4 h-4" />
                <span>Görevi Bitir ve Kaydet</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Duty History Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-400" />
          <span>Tamamlanan Görev Tutanakları</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-3">Personel</th>
                <th className="py-3 px-3">Görev Türü</th>
                <th className="py-3 px-3">Süre</th>
                <th className="py-3 px-3">Tarih</th>
                <th className="py-3 px-3">Açıklama / Not</th>
                <th className="py-3 px-3">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {dutyLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-950/50 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={log.headshotUrl}
                        alt={log.robloxUsername}
                        className="w-8 h-8 rounded-lg bg-slate-950 object-cover border border-slate-800"
                      />
                      <RobloxIcon className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span className="font-bold text-slate-200">{log.robloxUsername}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                      {getDutyTypeLabel(log.dutyType)}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-emerald-400">
                    {Math.floor(log.durationMinutes / 60)}s {log.durationMinutes % 60}dk
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-400">
                    {new Date(log.endTime).toLocaleDateString('tr-TR', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="py-3 px-3 text-slate-300 max-w-xs truncate">{log.notes}</td>
                  <td className="py-3 px-3">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1 w-fit">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Onaylandı
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Duty Log Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-slate-100 font-bold text-lg border-b border-slate-800 pb-3">
              <Clock className="w-5 h-5 text-emerald-400" />
              <span>Görev Tutanak Kaydı Ekle</span>
            </div>

            <form onSubmit={handleSubmitLog} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Görev Türü</label>
                <select
                  value={dutyType}
                  onChange={(e: any) => setDutyType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
                >
                  <option value="patrol">Sektör Devriyesi (Patrol)</option>
                  <option value="hosting">Etkinlik / Sunum (Hosting)</option>
                  <option value="training">Eğitim & Sınav (Training)</option>
                  <option value="moderation">Oyun İçi Moderasyon</option>
                  <option value="general">Genel Mesai</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Görev Süresi (Dakika)
                </label>
                <input
                  type="number"
                  min={5}
                  max={600}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Görev Raporu / Notlar</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Göreviniz esnasında gerçekleştirilen işlem ve devriye detayları..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl p-3 text-xs text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-950/50"
                >
                  {submitting ? 'Kaydediliyor...' : 'Kaydı Onayla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

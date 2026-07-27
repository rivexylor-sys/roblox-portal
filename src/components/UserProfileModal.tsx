import React from 'react';
import {
  X,
  ExternalLink,
  Shield,
  Clock,
  CheckCircle2,
  Calendar,
  Award,
  FileText
} from 'lucide-react';
import { WhitelistedUser, Rank, Decision, DutyLog } from '../types';
import { RobloxIcon } from './RobloxIcon';

interface UserProfileModalProps {
  user: WhitelistedUser | null;
  ranks: Rank[];
  decisions: Decision[];
  dutyLogs: DutyLog[];
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  user,
  ranks,
  decisions,
  dutyLogs,
  onClose
}) => {
  if (!user) return null;

  const rank = ranks.find((r) => r.id === user.rankId);
  const userDutyLogs = dutyLogs.filter((d) => d.robloxUsername.toLowerCase() === user.robloxUsername.toLowerCase());
  const userAcknowledgedDecisions = decisions.filter((d) => d.acknowledgedBy?.includes(user.robloxUsername));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-900/60 hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Cover Banner */}
        <div className="h-28 bg-gradient-to-r from-red-950 via-rose-900 to-slate-950 relative border-b border-slate-800">
          <div className="absolute -bottom-8 left-6">
            <img
              src={user.headshotUrl}
              alt={user.robloxUsername}
              className="w-20 h-20 rounded-2xl bg-slate-950 object-cover border-4 border-slate-900 shadow-2xl"
              onError={(e) => {
                (e.target as HTMLElement).setAttribute('src', 'https://tr.rbxcdn.com/30day-avatar-headshot-default/150/150/AvatarHeadshot/Png');
              }}
            />
          </div>
        </div>

        {/* User Profile Dossier Content */}
        <div className="p-6 pt-10 overflow-y-auto space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <RobloxIcon className="w-5 h-5 text-red-500" />
                <h2 className="text-2xl font-extrabold text-slate-100">{user.robloxUsername}</h2>
                {user.isAdmin && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950 border border-red-800 text-red-400">
                    ADMIN
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 font-mono">
                {user.robloxDisplayName} • Roblox ID: #{user.robloxId}
              </p>
            </div>

            {/* Rank Badge */}
            <div className="text-right">
              <span
                className="font-bold px-3 py-1 rounded-xl border text-xs"
                style={{
                  backgroundColor: `${rank?.color || '#3b82f6'}20`,
                  borderColor: `${rank?.color || '#3b82f6'}50`,
                  color: rank?.color || '#3b82f6'
                }}
              >
                {rank?.name || 'Üye'}
              </span>
              <div className="text-[10px] text-slate-500 font-mono mt-1">
                Kayıt Tarihi: {new Date(user.addedAt).toLocaleDateString('tr-TR')}
              </div>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-0.5">
              <span className="text-[11px] text-slate-500 font-semibold">Toplam Devriye</span>
              <div className="text-base font-extrabold text-emerald-400 font-mono">
                {Math.floor((user.dutyMinutesTotal || 0) / 60)}s {(user.dutyMinutesTotal || 0) % 60}dk
              </div>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-0.5">
              <span className="text-[11px] text-slate-500 font-semibold">Onaylanan Kararlar</span>
              <div className="text-base font-extrabold text-amber-400 font-mono">
                {userAcknowledgedDecisions.length} / {decisions.length}
              </div>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-0.5">
              <span className="text-[11px] text-slate-500 font-semibold">Son Giriş</span>
              <div className="text-xs font-bold text-slate-300 font-mono">
                {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString('tr-TR') : 'Henüz Yapmadı'}
              </div>
            </div>
          </div>

          {/* External Roblox Profile Link */}
          <div className="flex items-center gap-3">
            <a
              href={`https://www.roblox.com/users/${user.robloxId}/profile`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4 text-red-400" />
              <span>Roblox Resmi Profilini Aç</span>
            </a>
          </div>

          {/* User Duty Log History */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>Devriye ve Mesai Geçmişi ({userDutyLogs.length})</span>
            </h4>

            {userDutyLogs.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono bg-slate-950 p-3 rounded-xl">
                Henüz girilmiş görev kaydı bulunmuyor.
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {userDutyLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-slate-200">{log.notes}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {new Date(log.endTime).toLocaleDateString('tr-TR')}
                      </div>
                    </div>
                    <span className="font-mono font-bold text-emerald-400 text-xs shrink-0">
                      +{log.durationMinutes} dk
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

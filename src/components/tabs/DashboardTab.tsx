import React from 'react';
import {
  Users,
  ShieldCheck,
  FileText,
  Clock,
  Ban,
  Activity,
  Flame,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
  Square
} from 'lucide-react';
import { WhitelistedUser, Rank, Decision, DutyLog, AuditLog, SystemSettings } from '../../types';
import { RobloxIcon } from '../RobloxIcon';

interface DashboardTabProps {
  users: WhitelistedUser[];
  ranks: Rank[];
  decisions: Decision[];
  dutyLogs: DutyLog[];
  auditLogs: AuditLog[];
  blacklistCount: number;
  settings: SystemSettings;
  currentUser: WhitelistedUser | null;
  currentRank: Rank | null;
  onNavigateTab: (tab: any) => void;
  onToggleDuty: () => void;
  onSelectUser: (user: WhitelistedUser) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  users,
  ranks,
  decisions,
  dutyLogs,
  auditLogs,
  blacklistCount,
  settings,
  currentUser,
  currentRank,
  onNavigateTab,
  onToggleDuty,
  onSelectUser
}) => {
  const onDutyUsers = users.filter((u) => u.dutyStatus === 'on_duty' || u.dutyStatus === 'on_patrol');
  const activeDecisions = decisions.filter((d) => d.status === 'active');
  const userUnreadDecisions = currentUser
    ? decisions.filter((d) => !d.acknowledgedBy?.includes(currentUser.robloxUsername))
    : [];

  // Rank name resolver
  const getRankName = (rankId: string) => {
    return ranks.find((r) => r.id === rankId)?.name || 'Kayıtlı Üye';
  };

  const getRankColor = (rankId: string) => {
    return ranks.find((r) => r.id === rankId)?.color || '#3b82f6';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Global Announcement Banner if active */}
      {settings.announcementActive && settings.globalAnnouncement && (
        <div className="p-4 bg-gradient-to-r from-red-950/80 via-rose-900/60 to-slate-900 border border-red-800/80 rounded-2xl shadow-xl flex items-center justify-between gap-4 text-xs sm:text-sm text-red-200">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-red-900/80 text-red-400 shrink-0">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="font-bold text-red-400 block sm:inline mr-2">SİSTEM DUYURUSU:</span>
              <span>{settings.globalAnnouncement}</span>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('decisions')}
            className="shrink-0 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow transition-all hover:scale-105"
          >
            İncele
          </button>
        </div>
      )}

      {/* Hero Welcome & Quick Status */}
      <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 blur-[100px] pointer-events-none rounded-full" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-950 text-red-400 border border-red-800/60 font-mono uppercase tracking-wider">
                {settings.groupName || 'VANGUARD'} HQ
              </span>
              <span className="text-xs text-slate-400">Roblox Grup ID: #{settings.groupId}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              {currentUser ? `Hoş geldin, ${currentUser.robloxUsername}` : 'BloxCommand Yönetim Portalı'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Roblox grubunuzun onaylı yetkili listesini, resmi duyurularını, devriye saatlerini ve ceza sistemini tek bir panelden yönetin.
            </p>
          </div>

          {/* Quick Duty Control Widget */}
          {currentUser && (
            <div className="w-full sm:w-auto p-4 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={currentUser.headshotUrl}
                    alt={currentUser.robloxUsername}
                    className="w-10 h-10 rounded-xl bg-slate-800 object-cover border border-slate-700"
                  />
                  <span
                    className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${
                      currentUser.dutyStatus === 'on_duty' || currentUser.dutyStatus === 'on_patrol'
                        ? 'bg-emerald-500'
                        : 'bg-slate-600'
                    }`}
                  />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Görev Durumunuz</div>
                  <div className="text-xs font-bold text-slate-200">
                    {currentUser.dutyStatus === 'on_duty' || currentUser.dutyStatus === 'on_patrol' ? (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Aktif Görevde
                      </span>
                    ) : (
                      <span className="text-slate-400">Serbest (Görev Dışı)</span>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={onToggleDuty}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition-all ${
                  currentUser.dutyStatus === 'on_duty' || currentUser.dutyStatus === 'on_patrol'
                    ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-950/50'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/50'
                }`}
              >
                {currentUser.dutyStatus === 'on_duty' || currentUser.dutyStatus === 'on_patrol' ? (
                  <>
                    <Square className="w-3.5 h-3.5" /> Görevi Bitir
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Göreve Başla
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Overview Stat Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Whitelisted Users */}
        <div
          onClick={() => onNavigateTab('users')}
          className="p-4 bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl cursor-pointer transition-all hover:scale-[1.02] group shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">Kayıtlı Whitelist</span>
            <div className="p-2 bg-blue-950/80 text-blue-400 rounded-xl group-hover:bg-blue-900 transition-colors">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">{users.length}</div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Roblox Personeli</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-blue-400 transition-colors" />
          </div>
        </div>

        {/* Card 2: Active Duty Staff */}
        <div
          onClick={() => onNavigateTab('duty')}
          className="p-4 bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl cursor-pointer transition-all hover:scale-[1.02] group shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">Aktif Görevde</span>
            <div className="p-2 bg-emerald-950/80 text-emerald-400 rounded-xl group-hover:bg-emerald-900 transition-colors">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">{onDutyUsers.length}</div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Devriyedeki Yetkili</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-emerald-400 transition-colors" />
          </div>
        </div>

        {/* Card 3: Decisions & Announcements */}
        <div
          onClick={() => onNavigateTab('decisions')}
          className="p-4 bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl cursor-pointer transition-all hover:scale-[1.02] group shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">Kararlar / Duyurular</span>
            <div className="p-2 bg-amber-950/80 text-amber-400 rounded-xl group-hover:bg-amber-900 transition-colors">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono flex items-center gap-2">
            <span>{activeDecisions.length}</span>
            {userUnreadDecisions.length > 0 && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-600 text-white font-sans animate-bounce">
                {userUnreadDecisions.length} Okunmadı
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Resmi Yönerge</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-amber-400 transition-colors" />
          </div>
        </div>

        {/* Card 4: Blacklisted Users */}
        <div
          onClick={() => onNavigateTab('blacklist')}
          className="p-4 bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl cursor-pointer transition-all hover:scale-[1.02] group shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400">Kara Liste (Banned)</span>
            <div className="p-2 bg-red-950/80 text-red-400 rounded-xl group-hover:bg-red-900 transition-colors">
              <Ban className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-red-400 font-mono">{blacklistCount}</div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Yasaklı Roblox ID</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-red-400 transition-colors" />
          </div>
        </div>
      </div>

      {/* Main Grid: Active Staff & Recent Decisions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Recent Decisions Preview */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-red-500" />
              <h3 className="font-bold text-slate-100 text-base">Son Kararlar & Yönergeler</h3>
            </div>
            <button
              onClick={() => onNavigateTab('decisions')}
              className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1"
            >
              Tümünü Gör ({decisions.length})
            </button>
          </div>

          <div className="space-y-3">
            {decisions.slice(0, 3).map((d) => {
              const isAcknowledged = currentUser && d.acknowledgedBy?.includes(currentUser.robloxUsername);
              return (
                <div
                  key={d.id}
                  onClick={() => onNavigateTab('decisions')}
                  className="p-4 bg-slate-950/60 hover:bg-slate-950 border border-slate-800/80 hover:border-slate-700 rounded-xl cursor-pointer transition-all space-y-2 group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950/80 text-red-400 border border-red-800 uppercase tracking-wider">
                      {d.category}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {new Date(d.createdAt).toLocaleDateString('tr-TR')}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-200 group-hover:text-red-400 text-sm transition-colors">
                    {d.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{d.summary}</p>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-900">
                    <span className="flex items-center gap-1.5">
                      <img src={d.authorHeadshot} alt={d.authorUsername} className="w-4 h-4 rounded-full" />
                      <RobloxIcon className="w-3 h-3 text-red-500" />
                      <span>{d.authorUsername}</span>
                    </span>
                    <span className="flex items-center gap-1 text-slate-400 font-mono">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${isAcknowledged ? 'text-emerald-400' : 'text-slate-600'}`} />
                      <span>{d.acknowledgedBy?.length || 0} kişi onayladı</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (1 col): Top Active Staff Leaderboard */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-slate-100 text-base">Aktif Yetkili Sıralaması</h3>
            </div>
            <button
              onClick={() => onNavigateTab('duty')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              Görevler
            </button>
          </div>

          <div className="space-y-2.5">
            {[...users]
              .sort((a, b) => (b.dutyMinutesTotal || 0) - (a.dutyMinutesTotal || 0))
              .slice(0, 5)
              .map((u, idx) => {
                const rankColor = getRankColor(u.rankId);
                return (
                  <div
                    key={u.id}
                    onClick={() => onSelectUser(u)}
                    className="p-2.5 bg-slate-950/60 hover:bg-slate-950 border border-slate-800/80 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-all hover:scale-[1.01]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-slate-500 w-4 text-center">
                        #{idx + 1}
                      </span>
                      <img
                        src={u.headshotUrl}
                        alt={u.robloxUsername}
                        className="w-8 h-8 rounded-lg bg-slate-800 object-cover border border-slate-700"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-200 flex items-center gap-1">
                          <RobloxIcon className="w-3 h-3 text-red-500" />
                          <span>{u.robloxUsername}</span>
                        </div>
                        <div
                          className="text-[10px] font-semibold"
                          style={{ color: rankColor }}
                        >
                          {getRankName(u.rankId)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div className="text-xs font-extrabold text-emerald-400">
                        {Math.floor((u.dutyMinutesTotal || 0) / 60)}s {(u.dutyMinutesTotal || 0) % 60}dk
                      </div>
                      <div className="text-[10px] text-slate-500">Toplam Devriye</div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Recent System Activity Log Stream */}
      <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-slate-100 text-base">Son Sistem Aktivite Akışı</h3>
          </div>
          <button
            onClick={() => onNavigateTab('logs')}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold"
          >
            Tüm Logları İncele
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {auditLogs.slice(0, 6).map((log) => (
            <div
              key={log.id}
              className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl space-y-1 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-300 truncate">{log.action}</span>
                <span className="text-[10px] text-slate-500 font-mono shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-slate-400 text-[11px] line-clamp-2 leading-snug">{log.details}</p>
              <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-900 font-mono flex items-center gap-1">
                <span>Aktör:</span>
                <RobloxIcon className="w-3 h-3 text-red-500" />
                <span className="text-slate-300 font-semibold">{log.actorUsername}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

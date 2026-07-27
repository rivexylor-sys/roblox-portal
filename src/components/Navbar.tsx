import React, { useState } from 'react';
import {
  ShieldAlert,
  UserCheck,
  RefreshCw,
  LogOut,
  Key,
  Flame,
  Clock,
  Sparkles,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { RobloxIcon } from './RobloxIcon';
import { WhitelistedUser, Rank, SystemSettings } from '../types';

interface NavbarProps {
  currentUser: WhitelistedUser | null;
  currentRank: Rank | null;
  isAdmin: boolean;
  settings: SystemSettings;
  onOpenLogin: () => void;
  onLogout: () => void;
  onSyncData: () => Promise<void>;
  onToggleDuty: () => void;
  isSyncing: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  currentRank,
  isAdmin,
  settings,
  onOpenLogin,
  onLogout,
  onSyncData,
  onToggleDuty,
  isSyncing
}) => {
  const [syncDone, setSyncDone] = useState(false);

  const handleSyncClick = async () => {
    await onSyncData();
    setSyncDone(true);
    setTimeout(() => setSyncDone(false), 3000);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand & Group Info */}
        <div className="flex items-center gap-3">
          <div className="relative group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 via-rose-500 to-amber-500 p-[2px] shadow-lg shadow-red-950/40">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Flame className="w-5 h-5 text-red-500 animate-pulse" />
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-950 rounded-full" title="Sistem Çevrimiçi" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-slate-100 text-lg tracking-tight flex items-center gap-2">
                {settings.groupName || 'BloxCommand Vanguard'}
              </h1>
              <span className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 font-semibold tracking-wider">
                ROBLOX PORTAL
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <span>Grup ID: #{settings.groupId || '1234567'}</span>
              <span className="text-slate-600">•</span>
              <span className="text-emerald-400 font-medium">Roblox API Entegre</span>
            </p>
          </div>
        </div>

        {/* Action Controls & User Badge */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Roblox Data Sync Button */}
          <button
            onClick={handleSyncClick}
            disabled={isSyncing}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
              syncDone
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
            title="Roblox avatar ve profillerini senkronize et"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-red-400' : ''}`} />
            <span>{isSyncing ? 'Eşitleniyor...' : syncDone ? 'Eşitlendi ✓' : 'Veri Eşitle'}</span>
          </button>

          {currentUser ? (
            <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 rounded-xl p-1.5 pl-2.5">
              {/* User Avatar */}
              <div className="relative">
                <img
                  src={currentUser.headshotUrl}
                  alt={currentUser.robloxUsername}
                  className="w-8 h-8 rounded-lg object-cover bg-slate-800 border border-slate-700"
                  onError={(e) => {
                    (e.target as HTMLElement).setAttribute('src', 'https://tr.rbxcdn.com/30day-avatar-headshot-default/150/150/AvatarHeadshot/Png');
                  }}
                />
                {currentUser.dutyStatus === 'on_duty' && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full" title="Görevde" />
                )}
              </div>

              {/* User Details */}
              <div className="hidden sm:block text-left">
                <div className="flex items-center gap-1.5">
                  <RobloxIcon className="w-3.5 h-3.5 text-red-500" />
                  <span className="text-xs font-bold text-slate-200">{currentUser.robloxUsername}</span>
                  {(currentUser.isOwner || currentUser.robloxUsername.toLowerCase() === 'kayra00999tr') ? (
                    <span className="px-1.5 py-0.2 text-[9px] font-black rounded bg-amber-500/20 border border-amber-500/50 text-amber-300 tracking-wider">
                      👑 KURUCU
                    </span>
                  ) : isAdmin ? (
                    <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-red-950/80 border border-red-800 text-red-400 uppercase tracking-wider">
                      ADMIN
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span
                    className="font-semibold px-1.5 rounded py-0.2"
                    style={{ backgroundColor: `${currentRank?.color || '#3b82f6'}20`, color: currentRank?.color || '#3b82f6' }}
                  >
                    {currentRank?.name || 'Üye'}
                  </span>
                </div>
              </div>

              {/* Quick Duty Toggle Button */}
              <button
                onClick={onToggleDuty}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  currentUser.dutyStatus === 'on_duty' || currentUser.dutyStatus === 'on_patrol'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                    : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
                }`}
                title="Görev durumunu değiştir"
              >
                <Clock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {currentUser.dutyStatus === 'on_duty' || currentUser.dutyStatus === 'on_patrol' ? 'Görevde' : 'Serbest'}
                </span>
              </button>

              {/* Logout Button */}
              <button
                onClick={onLogout}
                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors"
                title="Çıkış Yap"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-lg shadow-red-950/50 border border-red-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <UserCheck className="w-4 h-4" />
              <span>Roblox ile Giriş Yap</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

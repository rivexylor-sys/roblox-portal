import React, { useState, useEffect } from 'react';
import {
  Ban,
  UserX,
  Search,
  ShieldAlert,
  Trash2,
  X,
  AlertTriangle,
  UserCheck
} from 'lucide-react';
import { BlacklistEntry, RobloxProfile } from '../../types';
import { lookupRobloxUser } from '../../lib/api';
import { RobloxIcon } from '../RobloxIcon';

interface BlacklistTabProps {
  blacklist: BlacklistEntry[];
  isAdmin: boolean;
  currentUserUsername?: string;
  onAddToBlacklist: (data: {
    robloxUsernameOrId: string;
    reason: string;
    bannedBy: string;
    severity?: 'global' | 'portal_only' | 'group_blacklisted';
  }) => Promise<void>;
  onRemoveFromBlacklist: (id: string) => Promise<void>;
}

export const BlacklistTab: React.FC<BlacklistTabProps> = ({
  blacklist,
  isAdmin,
  currentUserUsername,
  onAddToBlacklist,
  onRemoveFromBlacklist
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [userInput, setUserInput] = useState('');
  const [reason, setReason] = useState('');
  const [severity, setSeverity] = useState<'global' | 'portal_only' | 'group_blacklisted'>('global');
  const [previewProfile, setPreviewProfile] = useState<RobloxProfile | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!userInput || userInput.trim().length < 2) {
      setPreviewProfile(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLookingUp(true);
      try {
        const info = await lookupRobloxUser(userInput.trim());
        setPreviewProfile(info);
      } catch (e) {
        console.error(e);
      } finally {
        setLookingUp(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [userInput]);

  const filteredBlacklist = blacklist.filter(
    (b) =>
      b.robloxUsername.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.robloxId.toString().includes(searchQuery) ||
      b.reason.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmitBan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || !reason.trim()) return;

    setSubmitting(true);
    try {
      await onAddToBlacklist({
        robloxUsernameOrId: userInput.trim(),
        reason,
        bannedBy: currentUserUsername || 'Admin',
        severity
      });
      setIsModalOpen(false);
      setUserInput('');
      setReason('');
      setPreviewProfile(null);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <Ban className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-extrabold text-slate-100">Kara Liste & Yasaklılar (Blacklist / Ban)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Siteden veya grup sisteminden men edilmiş Roblox hesapları ve yasaklama nedenleri.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-red-950/50 border border-red-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserX className="w-4 h-4" />
            <span>Kullanıcıyı Kara Listeye Ekle (Ban)</span>
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="relative w-full max-w-md">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Yasaklı kullanıcı adı veya ID ara..."
          className="w-full bg-slate-900 border border-slate-800 focus:border-red-500 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
        />
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
      </div>

      {/* Blacklist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredBlacklist.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-2">
            <Ban className="w-8 h-8 text-slate-600 mx-auto" />
            <h3 className="text-slate-300 font-bold text-xs">Kara Listede Kayıtlı Kullanıcı Bulunmuyor</h3>
          </div>
        ) : (
          filteredBlacklist.map((ban) => (
            <div
              key={ban.id}
              className="bg-slate-900/90 border border-red-950 hover:border-red-900/80 rounded-2xl p-5 shadow-xl space-y-3 transition-all relative"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={ban.headshotUrl}
                    alt={ban.robloxUsername}
                    className="w-12 h-12 rounded-xl bg-slate-950 object-cover border border-red-900/60"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <RobloxIcon className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span className="font-bold text-slate-100 text-sm">{ban.robloxUsername}</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-red-950 text-red-400 border border-red-800 uppercase">
                        {ban.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono">Roblox ID: #{ban.robloxId}</p>
                  </div>
                </div>

                {isAdmin && (
                  <button
                    onClick={() => onRemoveFromBlacklist(ban.id)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-emerald-950 text-slate-300 hover:text-emerald-300 border border-slate-700 hover:border-emerald-800 rounded-xl text-xs font-semibold transition-all flex items-center gap-1"
                    title="Kara Listeden Çıkar (Unban)"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Unban</span>
                  </button>
                )}
              </div>

              {/* Ban Reason Box */}
              <div className="p-3 bg-red-950/30 border border-red-900/40 rounded-xl text-xs text-red-200 space-y-1">
                <span className="font-bold text-red-400 block text-[11px]">Yasaklama Nedeni:</span>
                <p className="leading-relaxed">{ban.reason}</p>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800/80">
                <span>Yasaklayan Admin: <strong className="text-slate-300">{ban.bannedBy}</strong></span>
                <span>{new Date(ban.bannedAt).toLocaleDateString('tr-TR')}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Ban Modal */}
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
              <UserX className="w-5 h-5 text-red-500" />
              <span>Kara Listeye Ekle (Ban)</span>
            </div>

            <form onSubmit={handleSubmitBan} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Roblox Kullanıcı Adı veya ID
                </label>
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Örn: BadUser_Rbx"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-100"
                />
              </div>

              {previewProfile && (
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-3">
                  <img
                    src={previewProfile.headshotUrl}
                    alt={previewProfile.username}
                    className="w-10 h-10 rounded-lg bg-slate-900 object-cover"
                  />
                  <div>
                    <div className="font-bold text-slate-100 text-xs">{previewProfile.displayName}</div>
                    <div className="text-[11px] text-slate-500 font-mono">Roblox ID: #{previewProfile.userId}</div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Yasaklama Nedeni</label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Kuralların ihlali, izinsiz devriye terk vb."
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl p-3 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Yasaklama Derecesi</label>
                <select
                  value={severity}
                  onChange={(e: any) => setSeverity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  <option value="global">Tam Yasaklama (Global Ban - Giriş Yapamaz)</option>
                  <option value="portal_only">Sadece Portal Giriş Yasağı</option>
                  <option value="group_blacklisted">Grup Kara Listesi</option>
                </select>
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
                  className="px-5 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-red-950/50"
                >
                  {submitting ? 'Kaydediliyor...' : 'Yasağı Onayla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Shield,
  Trash2,
  Edit2,
  Clock,
  ExternalLink,
  X,
  Check,
  ShieldAlert,
  UserCheck
} from 'lucide-react';
import { RobloxIcon } from '../RobloxIcon';
import { WhitelistedUser, Rank, RobloxProfile } from '../../types';
import { lookupRobloxUser } from '../../lib/api';

interface UsersTabProps {
  users: WhitelistedUser[];
  ranks: Rank[];
  isAdmin: boolean;
  currentUser: WhitelistedUser | null;
  onAddUser: (data: {
    robloxUsername: string;
    rankId: string;
    isAdmin?: boolean;
    note?: string;
  }) => Promise<void>;
  onUpdateUser: (id: string, data: Partial<WhitelistedUser>) => Promise<void>;
  onDeleteUser: (id: string) => Promise<void>;
  onAuthorizeUser?: (id: string, rankId: string, isAdmin?: boolean, password?: string) => Promise<void>;
  onRejectUser?: (id: string) => Promise<void>;
  onSelectUser: (user: WhitelistedUser) => void;
}

export const UsersTab: React.FC<UsersTabProps> = ({
  users,
  ranks,
  isAdmin,
  currentUser,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onAuthorizeUser,
  onRejectUser,
  onSelectUser
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRankFilter, setSelectedRankFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<WhitelistedUser | null>(null);

  // Pending user rank assignments state
  const [pendingUserRanks, setPendingUserRanks] = useState<{ [userId: string]: string }>({});
  const [pendingUserPasswords, setPendingUserPasswords] = useState<{ [userId: string]: string }>({});

  // Add User Form State
  const [newUsername, setNewUsername] = useState('');
  const [newRankId, setNewRankId] = useState(ranks[ranks.length - 1]?.id || '');
  const [newIsAdmin, setNewIsAdmin] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [previewProfile, setPreviewProfile] = useState<RobloxProfile | null>(null);
  const [addError, setAddError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Split users into authorized vs pending
  const pendingUsers = users.filter((u) => u.isAuthorized === false);
  const authorizedUsers = users.filter((u) => u.isAuthorized !== false);

  // Live Roblox lookup when typing username in Add modal
  useEffect(() => {
    if (!newUsername || newUsername.trim().length < 2) {
      setPreviewProfile(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLookingUp(true);
      try {
        const info = await lookupRobloxUser(newUsername.trim());
        setPreviewProfile(info);
      } catch (e) {
        console.error(e);
      } finally {
        setLookingUp(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [newUsername]);

  // Filtered Authorized Users
  const filteredUsers = authorizedUsers.filter((u) => {
    const matchesRank = selectedRankFilter === 'all' || u.rankId === selectedRankFilter;
    const matchesSearch =
      u.robloxUsername.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.robloxDisplayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.robloxId.toString().includes(searchQuery);
    return matchesRank && matchesSearch;
  });

  const handleAuthorizeClick = async (userId: string) => {
    if (!onAuthorizeUser) return;
    const assignedRankId = pendingUserRanks[userId] || ranks[ranks.length - 1]?.id;
    const assignedPassword = pendingUserPasswords[userId] || '123456';
    setSubmitting(true);
    try {
      await onAuthorizeUser(userId, assignedRankId, false, assignedPassword);
    } catch (err: any) {
      alert('Onaylama hatası: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectClick = async (userId: string) => {
    if (!onRejectUser) return;
    if (!confirm('Bu kullanıcının başvurusunu reddetmek istediğinize emin misiniz?')) return;
    setSubmitting(true);
    try {
      await onRejectUser(userId);
    } catch (err: any) {
      alert('Reddetme hatası: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) return;

    setSubmitting(true);
    setAddError(null);
    try {
      await onAddUser({
        robloxUsername: newUsername.trim(),
        rankId: newRankId,
        isAdmin: newIsAdmin,
        note: newNote
      });
      setIsAddModalOpen(false);
      setNewUsername('');
      setNewNote('');
      setNewIsAdmin(false);
      setPreviewProfile(null);
    } catch (err: any) {
      setAddError(err.message || 'Kullanıcı eklenirken hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setSubmitting(true);
    try {
      await onUpdateUser(editingUser.id, {
        rankId: editingUser.rankId,
        isAdmin: editingUser.isAdmin,
        note: editingUser.note
      });
      setEditingUser(null);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const getRankName = (rankId: string) => ranks.find((r) => r.id === rankId)?.name || 'Kayıtlı Üye';
  const getRankColor = (rankId: string) => ranks.find((r) => r.id === rankId)?.color || '#3b82f6';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-extrabold text-slate-100">Kayıtlı Roblox Kullanıcıları (Whitelist)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Sisteme giriş yapmaya yetkili önceden onaylanmış Roblox hesapları ve rütbeleri.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-red-950/50 border border-red-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Yeni Kullanıcı Ekle (Whitelist)</span>
          </button>
        )}
      </div>

      {/* Pending Authorizations Queue */}
      {isAdmin && pendingUsers.length > 0 && (
        <div className="bg-amber-950/40 border-2 border-amber-500/60 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-amber-800/60 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-amber-200">
                  Roblox OAuth Onay Bekleyenler ({pendingUsers.length})
                </h3>
                <p className="text-[11px] text-amber-300/80">
                  Bu kullanıcılar Roblox hesaplarını doğruladı. Siteye erişebilmeleri için Kurucu (Kayra00999TR) onayı gereklidir.
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold rounded-lg animate-pulse">
              {pendingUsers.length} BEKLEYEN
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingUsers.map((pUser) => (
              <div
                key={pUser.id}
                className="bg-slate-950/90 border border-amber-800/60 rounded-xl p-3.5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={pUser.headshotUrl}
                      alt={pUser.robloxUsername}
                      className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <RobloxIcon className="w-3.5 h-3.5 text-red-500" />
                        <span className="text-sm font-bold text-slate-100">{pUser.robloxUsername}</span>
                        {pUser.verificationCode && (
                          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.2 rounded border border-emerald-800">
                            Bio: {pUser.verificationCode}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">Roblox ID: #{pUser.robloxId}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRejectClick(pUser.id)}
                    disabled={submitting}
                    className="p-1.5 bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 rounded-lg transition-colors shrink-0"
                    title="Başvuruyu Reddet"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800/80">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Rütbe Atayın:</label>
                    <select
                      value={pendingUserRanks[pUser.id] || ranks[ranks.length - 1]?.id}
                      onChange={(e) => setPendingUserRanks({ ...pendingUserRanks, [pUser.id]: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
                    >
                      {ranks.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Özel Giriş Şifresi:</label>
                    <input
                      type="text"
                      placeholder="Şifre belirleyin (Örn: Rblx2026)"
                      value={pendingUserPasswords[pUser.id] || ''}
                      onChange={(e) => setPendingUserPasswords({ ...pendingUserPasswords, [pUser.id]: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <button
                  onClick={() => handleAuthorizeClick(pUser.id)}
                  disabled={submitting}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow border border-emerald-400/30 transition-colors flex items-center justify-center gap-1.5 cursor-pointer mt-1"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Kullanıcıyı Onayla ve Şifreyi Kaydet</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <button
            onClick={() => setSelectedRankFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedRankFilter === 'all'
                ? 'bg-red-600 text-white shadow'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            Tüm Rütbeler ({users.length})
          </button>
          {ranks.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRankFilter(r.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedRankFilter === r.id
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {r.name}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Kullanıcı adı veya ID ara..."
            className="w-full bg-slate-900 border border-slate-800 focus:border-red-500 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Users Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.map((user) => {
          const rankColor = getRankColor(user.rankId);
          const rankName = getRankName(user.rankId);

          return (
            <div
              key={user.id}
              className="bg-slate-900/90 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 shadow-xl space-y-4 transition-all relative group"
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  onClick={() => onSelectUser(user)}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <div className="relative">
                    <img
                      src={user.headshotUrl}
                      alt={user.robloxUsername}
                      className="w-12 h-12 rounded-xl bg-slate-950 object-cover border border-slate-700 group-hover:scale-105 transition-transform"
                      onError={(e) => {
                        (e.target as HTMLElement).setAttribute('src', 'https://tr.rbxcdn.com/30day-avatar-headshot-default/150/150/AvatarHeadshot/Png');
                      }}
                    />
                    <span
                      className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${
                        user.dutyStatus === 'on_duty' || user.dutyStatus === 'on_patrol'
                          ? 'bg-emerald-500'
                          : 'bg-slate-600'
                      }`}
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <RobloxIcon className="w-3.5 h-3.5 text-red-500" />
                      <span className="font-bold text-slate-100 text-sm group-hover:text-red-400 transition-colors">
                        {user.robloxUsername}
                      </span>
                      {(user.isOwner || user.robloxUsername.toLowerCase() === 'kayra00999tr') ? (
                        <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500/20 border border-amber-500/50 text-amber-300 tracking-wider">
                          👑 KURUCU
                        </span>
                      ) : user.isAdmin ? (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-red-950 border border-red-800 text-red-400">
                          ADMIN
                        </span>
                      ) : null}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">ID: #{user.robloxId}</div>
                  </div>
                </div>

                {/* Admin edit & delete controls */}
                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingUser(user)}
                      className="p-1.5 text-slate-500 hover:text-slate-200 hover:bg-slate-800 rounded-lg"
                      title="Rütbe / Yetki Düzenle"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {user.robloxUsername !== currentUser?.robloxUsername && !user.isOwner && user.robloxUsername.toLowerCase() !== 'kayra00999tr' && (
                      <button
                        onClick={() => onDeleteUser(user.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-950/40 rounded-lg"
                        title="Whitelistten Çıkar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Rank Badge */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-xs">
                <span className="text-slate-400">Rütbe:</span>
                <span
                  className="font-bold px-2 py-0.5 rounded-lg border text-[11px]"
                  style={{
                    backgroundColor: `${rankColor}15`,
                    borderColor: `${rankColor}40`,
                    color: rankColor
                  }}
                >
                  {rankName}
                </span>
              </div>

              {/* Duty Total & Note */}
              <div className="text-xs text-slate-400 space-y-1 font-mono bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/40">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Devriye Mesaisi:</span>
                  <span className="text-emerald-400 font-bold">
                    {Math.floor((user.dutyMinutesTotal || 0) / 60)}s {(user.dutyMinutesTotal || 0) % 60}dk
                  </span>
                </div>
                {user.note && (
                  <div className="text-[11px] text-slate-400 truncate pt-1 border-t border-slate-900">
                    📝 {user.note}
                  </div>
                )}
              </div>

              {/* Inspect Profile Button */}
              <button
                onClick={() => onSelectUser(user)}
                className="w-full py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Profil Detaylarını İncele</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Add Whitelist User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-slate-100 font-bold text-lg border-b border-slate-800 pb-3">
              <UserPlus className="w-5 h-5 text-red-500" />
              <span>Yeni Roblox Hesabı Ekle (Whitelist)</span>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Roblox Kullanıcı Adı
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Örn: Stickmasterluke"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-600 focus:outline-none"
                />
              </div>

              {/* Live Roblox User Card Preview */}
              {previewProfile && (
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-3">
                  <img
                    src={previewProfile.headshotUrl}
                    alt={previewProfile.username}
                    className="w-12 h-12 rounded-lg bg-slate-800 object-cover border border-slate-700"
                  />
                  <div>
                    <div className="font-bold text-slate-100 text-xs">{previewProfile.displayName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">@{previewProfile.username}</div>
                    <div className="text-[10px] text-slate-500 font-mono">Roblox ID: #{previewProfile.userId}</div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Atanacak Rütbe</label>
                <select
                  value={newRankId}
                  onChange={(e) => setNewRankId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
                >
                  {ranks.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} (Seviye {r.level})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isAdminCheck"
                  checked={newIsAdmin}
                  onChange={(e) => setNewIsAdmin(e.target.checked)}
                  className="w-4 h-4 accent-red-600 rounded"
                />
                <label htmlFor="isAdminCheck" className="text-xs text-slate-300 font-semibold cursor-pointer">
                  Admin Yetkisi Ver (Admin Paneline Tam Erişim)
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Not / Açıklama</label>
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Örn: 2026 Kadro Subayı"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none"
                />
              </div>

              {addError && <p className="text-xs text-red-400 font-semibold">{addError}</p>}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-red-950/50"
                >
                  {submitting ? 'Ekleniyor...' : 'Whitelist Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4">
            <button
              onClick={() => setEditingUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-slate-100 font-bold text-lg border-b border-slate-800 pb-3">
              <Edit2 className="w-5 h-5 text-red-500" />
              <span>Kullanıcı Rütbesini Düzenle</span>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800">
                <img
                  src={editingUser.headshotUrl}
                  alt={editingUser.robloxUsername}
                  className="w-10 h-10 rounded-lg bg-slate-900 object-cover"
                />
                <div>
                  <div className="font-bold text-slate-100 text-xs">{editingUser.robloxUsername}</div>
                  <div className="text-[11px] text-slate-500 font-mono">Roblox ID: #{editingUser.robloxId}</div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Rütbe Seçin</label>
                <select
                  value={editingUser.rankId}
                  onChange={(e) => setEditingUser({ ...editingUser, rankId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
                >
                  {ranks.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} (Seviye {r.level})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="editIsAdmin"
                  checked={editingUser.isAdmin}
                  onChange={(e) => setEditingUser({ ...editingUser, isAdmin: e.target.checked })}
                  className="w-4 h-4 accent-red-600 rounded"
                />
                <label htmlFor="editIsAdmin" className="text-xs text-slate-300 font-semibold cursor-pointer">
                  Admin Yetkisi
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Not</label>
                <input
                  type="text"
                  value={editingUser.note || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, note: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-red-950/50"
                >
                  Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

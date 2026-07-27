import React, { useState } from 'react';
import {
  Shield,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Lock,
  Sparkles,
  Sliders
} from 'lucide-react';
import { Rank } from '../../types';

interface RanksTabProps {
  ranks: Rank[];
  isAdmin: boolean;
  onCreateRank: (data: Partial<Rank>) => Promise<void>;
  onUpdateRank: (id: string, data: Partial<Rank>) => Promise<void>;
  onDeleteRank: (id: string) => Promise<void>;
}

export const RanksTab: React.FC<RanksTabProps> = ({
  ranks,
  isAdmin,
  onCreateRank,
  onUpdateRank,
  onDeleteRank
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRank, setEditingRank] = useState<Rank | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [level, setLevel] = useState(10);
  const [color, setColor] = useState('#3b82f6');
  const [badgeText, setBadgeText] = useState('RANK');
  const [permissions, setPermissions] = useState({
    canCreateDecisions: false,
    canManageUsers: false,
    canManageRanks: false,
    canViewLogs: true,
    canManageBlacklist: false,
    canEditSettings: false,
    canLogDuty: true
  });

  const [submitting, setSubmitting] = useState(false);

  const openCreateModal = () => {
    setEditingRank(null);
    setName('');
    setLevel(20);
    setColor('#10b981');
    setBadgeText('RANK');
    setPermissions({
      canCreateDecisions: false,
      canManageUsers: false,
      canManageRanks: false,
      canViewLogs: true,
      canManageBlacklist: false,
      canEditSettings: false,
      canLogDuty: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (rank: Rank) => {
    setEditingRank(rank);
    setName(rank.name);
    setLevel(rank.level);
    setColor(rank.color || '#3b82f6');
    setBadgeText(rank.badgeText || 'RANK');
    setPermissions({ ...rank.permissions });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    try {
      if (editingRank) {
        await onUpdateRank(editingRank.id, {
          name,
          level,
          color,
          badgeText,
          permissions
        });
      } else {
        await onCreateRank({
          name,
          level,
          color,
          badgeText,
          permissions
        });
      }
      setIsModalOpen(false);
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
            <Shield className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-extrabold text-slate-100">Rütbe Yönetimi (Ranks & Permissions)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Grup kadro hiyerarşisi, yetki seviyeleri ve özel erişim izinleri düzenleme alanı.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openCreateModal}
            className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-red-950/50 border border-red-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Rütbe Ekle</span>
          </button>
        )}
      </div>

      {/* Rank List Cards */}
      <div className="space-y-4">
        {ranks.map((rank) => (
          <div
            key={rank.id}
            className="bg-slate-900/90 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 shadow-xl space-y-4 transition-all"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs text-slate-950 shadow-md font-mono"
                  style={{ backgroundColor: rank.color }}
                >
                  Lvl {rank.level}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-100">{rank.name}</h3>
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider"
                      style={{
                        backgroundColor: `${rank.color}20`,
                        color: rank.color,
                        borderColor: `${rank.color}40`
                      }}
                    >
                      {rank.badgeText || 'RANK'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">Hiyerarşi Öncelik Seviyesi: {rank.level}</p>
                </div>
              </div>

              {isAdmin && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(rank)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-red-400" />
                    <span>Düzenle</span>
                  </button>

                  {ranks.length > 1 && (
                    <button
                      onClick={() => onDeleteRank(rank.id)}
                      className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-950/40 rounded-xl"
                      title="Rütbeyi Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Permissions Matrix */}
            <div>
              <div className="text-xs font-semibold text-slate-400 mb-2">Rütbe İzin Yetkileri:</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {[
                  { key: 'canCreateDecisions', label: 'Karar Oluşturma' },
                  { key: 'canManageUsers', label: 'Kullanıcı Yönetimi' },
                  { key: 'canManageRanks', label: 'Rütbe Düzenleme' },
                  { key: 'canViewLogs', label: 'Logları Görme' },
                  { key: 'canManageBlacklist', label: 'Kara Liste' },
                  { key: 'canEditSettings', label: 'Sistem Ayarları' },
                  { key: 'canLogDuty', label: 'Görev Girme' }
                ].map((perm) => {
                  const hasPerm = (rank.permissions as any)?.[perm.key];
                  return (
                    <div
                      key={perm.key}
                      className={`p-2 rounded-xl text-[11px] font-medium flex items-center gap-1.5 border ${
                        hasPerm
                          ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
                          : 'bg-slate-950/40 text-slate-600 border-slate-800/40'
                      }`}
                    >
                      {hasPerm ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <X className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      )}
                      <span className="truncate">{perm.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Rank Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-slate-100 font-bold text-lg border-b border-slate-800 pb-3">
              <Shield className="w-5 h-5 text-red-500" />
              <span>{editingRank ? 'Rütbe ve İzinleri Düzenle' : 'Yeni Rütbe Oluştur'}</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Rütbe Adı</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Örn: Yüksek Komuta"
                    required
                    className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Seviye (1-100)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={level}
                    onChange={(e) => setLevel(Number(e.target.value))}
                    required
                    className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Rozet Rengi (Hex)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-9 h-9 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Rozet Metni</label>
                  <input
                    type="text"
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                    placeholder="Örn: HC veya OFFICER"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 uppercase"
                  />
                </div>
              </div>

              {/* Permission Checkboxes */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">İzin Tanımları</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                  {[
                    { key: 'canCreateDecisions', label: 'Karar & Duyuru Oluşturma' },
                    { key: 'canManageUsers', label: 'Whitelist & Üye Yönetimi' },
                    { key: 'canManageRanks', label: 'Rütbe & İzin Yönetimi' },
                    { key: 'canViewLogs', label: 'Sistem Loglarını Görme' },
                    { key: 'canManageBlacklist', label: 'Kara Liste & Ban Yönetimi' },
                    { key: 'canEditSettings', label: 'Sistem Ayarları' },
                    { key: 'canLogDuty', label: 'Görev Tutanak Girişi' }
                  ].map((p) => (
                    <label key={p.key} className="flex items-center gap-2 cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={(permissions as any)[p.key]}
                        onChange={(e) =>
                          setPermissions({ ...permissions, [p.key]: e.target.checked })
                        }
                        className="w-4 h-4 accent-red-600 rounded"
                      />
                      <span>{p.label}</span>
                    </label>
                  ))}
                </div>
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
                  {submitting ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Settings,
  Shield,
  Download,
  Upload,
  Key,
  Flame,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Database,
  ExternalLink
} from 'lucide-react';
import { SystemSettings } from '../../types';
import { restoreDatabaseJson } from '../../lib/api';

interface SettingsTabProps {
  settings: SystemSettings;
  isAdmin: boolean;
  currentUserUsername?: string;
  onUpdateSettings: (settings: Partial<SystemSettings>) => Promise<void>;
  onRefreshData: () => Promise<void>;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  isAdmin,
  currentUserUsername,
  onUpdateSettings,
  onRefreshData
}) => {
  const [groupName, setGroupName] = useState(settings.groupName || '');
  const [groupId, setGroupId] = useState(settings.groupId || '');
  const [maintenanceMode, setMaintenanceMode] = useState(settings.maintenanceMode || false);
  const [maintenanceMessage, setMaintenanceMessage] = useState(settings.maintenanceMessage || '');
  const [globalAnnouncement, setGlobalAnnouncement] = useState(settings.globalAnnouncement || '');
  const [announcementActive, setAnnouncementActive] = useState(settings.announcementActive || false);
  const [adminSecretKey, setAdminSecretKey] = useState(settings.adminSecretKey || 'admin123');

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [restoreMessage, setRestoreMessage] = useState<string | null>(null);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      await onUpdateSettings({
        groupName,
        groupId,
        maintenanceMode,
        maintenanceMessage,
        globalAnnouncement,
        announcementActive,
        adminSecretKey
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleBackupDownload = () => {
    window.open('/api/db/export', '_blank');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const jsonContent = JSON.parse(event.target?.result as string);
        const res = await restoreDatabaseJson(jsonContent, currentUserUsername || 'Admin');
        if (res.success) {
          setRestoreMessage('Veritabanı yedeği başarıyla yüklendi ve güncellendi!');
          await onRefreshData();
          setTimeout(() => setRestoreMessage(null), 4000);
        } else {
          setRestoreMessage('Hata: ' + (res.error || 'Yedek yüklenemedi.'));
        }
      } catch (err: any) {
        setRestoreMessage('Geçersiz JSON dosyası: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-extrabold text-slate-100">Sistem ve Portal Ayarları</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Roblox grup bağlantıları, bakım modu, site duyuruları ve veritabanı yedekleme paneli.
          </p>
        </div>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Roblox Group Connection */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="font-bold text-slate-100 text-base flex items-center gap-2 border-b border-slate-800 pb-3">
            <Flame className="w-5 h-5 text-red-500" />
            <span>Roblox Grup Bağlantısı</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Grup Adı</label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Örn: BloxCommand Vanguard"
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Roblox Group ID</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  placeholder="Örn: 1234567"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 font-mono"
                />
                <a
                  href={`https://www.roblox.com/groups/${groupId || '1234567'}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0"
                  title="Roblox Grubunu Aç"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Global Announcement & Maintenance Mode */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="font-bold text-slate-100 text-base flex items-center gap-2 border-b border-slate-800 pb-3">
            <Shield className="w-5 h-5 text-amber-400" />
            <span>Duyuru ve Bakım Modu Konfigürasyonu</span>
          </h3>

          {/* Announcement Toggle */}
          <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-xs text-slate-200">Global Site Duyuru Bandı</span>
                <p className="text-[11px] text-slate-400">Sitenin en üst kısmında yayınlanacak önemli duyuru bandı.</p>
              </div>
              <input
                type="checkbox"
                checked={announcementActive}
                onChange={(e) => setAnnouncementActive(e.target.checked)}
                className="w-5 h-5 accent-red-600 rounded cursor-pointer"
              />
            </div>

            {announcementActive && (
              <textarea
                rows={2}
                value={globalAnnouncement}
                onChange={(e) => setGlobalAnnouncement(e.target.value)}
                placeholder="Örn: 🚨 ÖNEMLİ: Yeni operasyon direktifi yayınlandı..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none"
              />
            )}
          </div>

          {/* Maintenance Mode Toggle */}
          <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-xs text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Bakım Modu (Maintenance Mode)
                </span>
                <p className="text-[11px] text-slate-400">
                  Aktif edildiğinde admin olmayan tüm kullanıcıların sisteme girişi engellenir.
                </p>
              </div>
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
                className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
              />
            </div>

            {maintenanceMode && (
              <textarea
                rows={2}
                value={maintenanceMessage}
                onChange={(e) => setMaintenanceMessage(e.target.value)}
                placeholder="Bakım ekranı mesajı..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none"
              />
            )}
          </div>
        </div>

        {/* Security & Admin Key */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="font-bold text-slate-100 text-base flex items-center gap-2 border-b border-slate-800 pb-3">
            <Key className="w-5 h-5 text-red-500" />
            <span>Admin Giriş Şifresi</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Admin Özel Şifresi (Admin Key)
            </label>
            <input
              type="text"
              value={adminSecretKey}
              onChange={(e) => setAdminSecretKey(e.target.value)}
              placeholder="admin123"
              required
              className="w-full sm:w-80 bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 font-mono"
            />
          </div>
        </div>

        {/* Save button bar */}
        <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 p-4 rounded-2xl">
          {saveSuccess ? (
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Ayarlar Başarıyla Kaydedildi!
            </span>
          ) : (
            <span className="text-xs text-slate-500">Değişiklikleri kaydetmeyi unutmayınız.</span>
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-red-950/50 cursor-pointer"
          >
            {saving ? 'Kaydediliyor...' : 'Tüm Ayarları Kaydet'}
          </button>
        </div>
      </form>

      {/* Database Backup & Restore Panel */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="font-bold text-slate-100 text-base flex items-center gap-2 border-b border-slate-800 pb-3">
          <Database className="w-5 h-5 text-blue-400" />
          <span>Veritabanı Yedeği & Geri Yükleme</span>
        </h3>

        <p className="text-xs text-slate-400">
          Sistemdeki tüm Roblox kullanıcılarını, rütbeleri, kararları, devriye kayıtlarını ve ayarları JSON formatında yedekleyin veya geri yükleyin.
        </p>

        {restoreMessage && (
          <div className="p-3 bg-blue-950/60 border border-blue-800 rounded-xl text-xs text-blue-300 font-bold">
            {restoreMessage}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleBackupDownload}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold rounded-xl border border-slate-700 flex items-center gap-2 cursor-pointer shadow"
          >
            <Download className="w-4 h-4 text-blue-400" />
            <span>Veritabanı Yedeği İndir (.JSON)</span>
          </button>

          <label className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold rounded-xl border border-slate-700 flex items-center gap-2 cursor-pointer shadow">
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>Yedek Dosyası Yükle (.JSON)</span>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

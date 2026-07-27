import React from 'react';
import {
  LayoutDashboard,
  FileText,
  Users,
  Shield,
  Clock,
  Activity,
  Ban,
  Settings,
  Sparkles,
  Lock
} from 'lucide-react';

export type TabType =
  | 'dashboard'
  | 'decisions'
  | 'users'
  | 'ranks'
  | 'duty'
  | 'logs'
  | 'blacklist'
  | 'settings';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  isAdmin: boolean;
  unreadDecisionsCount?: number;
  pendingDutyCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isAdmin,
  unreadDecisionsCount = 0,
  pendingDutyCount = 0
}) => {
  const navItems: {
    id: TabType;
    label: string;
    icon: React.ReactNode;
    badge?: number | string;
    badgeColor?: string;
    adminOnly?: boolean;
  }[] = [
    {
      id: 'dashboard',
      label: 'Genel Bakış',
      icon: <LayoutDashboard className="w-4 h-4" />
    },
    {
      id: 'decisions',
      label: 'Kararlar & Duyurular',
      icon: <FileText className="w-4 h-4" />,
      badge: unreadDecisionsCount > 0 ? unreadDecisionsCount : undefined,
      badgeColor: 'bg-red-500 text-white'
    },
    {
      id: 'users',
      label: 'Kullanıcılar Listesi',
      icon: <Users className="w-4 h-4" />
    },
    {
      id: 'ranks',
      label: 'Rütbe Yönetimi',
      icon: <Shield className="w-4 h-4" />,
      adminOnly: true
    },
    {
      id: 'duty',
      label: 'Görev & Aktivite Takibi',
      icon: <Clock className="w-4 h-4" />
    },
    {
      id: 'logs',
      label: 'Aktivite & Sistem Logları',
      icon: <Activity className="w-4 h-4" />
    },
    {
      id: 'blacklist',
      label: 'Yasaklılar (Blacklist)',
      icon: <Ban className="w-4 h-4" />
    },
    {
      id: 'settings',
      label: 'Sistem Ayarları',
      icon: <Settings className="w-4 h-4" />,
      adminOnly: true
    }
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-950/60 border-b md:border-b-0 md:border-r border-slate-800/80 p-3 lg:p-4 flex flex-row md:flex-col justify-between shrink-0 overflow-x-auto md:overflow-visible">
      <div className="flex flex-row md:flex-col gap-1 w-full">
        <div className="hidden md:block px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
          PANEL MENÜSÜ
        </div>

        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const isDisabled = item.adminOnly && !isAdmin;

          return (
            <button
              key={item.id}
              onClick={() => !isDisabled && setActiveTab(item.id)}
              disabled={isDisabled}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap md:whitespace-normal ${
                isActive
                  ? 'bg-gradient-to-r from-red-600/20 to-rose-600/10 text-red-400 border border-red-500/30 font-semibold shadow-md shadow-red-950/30'
                  : isDisabled
                  ? 'text-slate-600 cursor-not-allowed opacity-60'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={isActive ? 'text-red-400' : 'text-slate-500'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5 ml-2">
                {isDisabled && (
                  <Lock className="w-3 h-3 text-slate-600" title="Sadece Admin yetkilileri erişebilir" />
                )}
                {item.badge !== undefined && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${item.badgeColor || 'bg-slate-800 text-slate-300'}`}>
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer Info in Sidebar */}
      <div className="hidden md:block mt-6 p-3 rounded-xl bg-slate-900/40 border border-slate-800/60 text-xs">
        <div className="flex items-center gap-2 text-slate-300 font-semibold mb-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>BloxCommand v2.5</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Roblox Whitelist & Staff Management System. Tüm hakları saklıdır.
        </p>
      </div>
    </aside>
  );
};

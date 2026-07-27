import React, { useState } from 'react';
import {
  Activity,
  Search,
  Filter,
  UserCheck,
  Shield,
  FileText,
  Clock,
  Ban,
  Settings,
  ShieldAlert
} from 'lucide-react';
import { AuditLog } from '../../types';
import { RobloxIcon } from '../RobloxIcon';

interface AuditLogsTabProps {
  logs: AuditLog[];
}

export const AuditLogsTab: React.FC<AuditLogsTabProps> = ({ logs }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', label: 'Tüm Loglar' },
    { id: 'auth', label: 'Giriş / Oturum' },
    { id: 'user', label: 'Kullanıcı İşlemleri' },
    { id: 'rank', label: 'Rütbe İzinleri' },
    { id: 'decision', label: 'Kararlar' },
    { id: 'duty', label: 'Görev / Devriye' },
    { id: 'blacklist', label: 'Kara Liste (Ban)' },
    { id: 'settings', label: 'Sistem Ayarları' }
  ];

  const filteredLogs = logs.filter((log) => {
    const matchesCat = selectedCategory === 'all' || log.category === selectedCategory;
    const matchesSearch =
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.actorUsername.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'auth': return <UserCheck className="w-4 h-4 text-emerald-400" />;
      case 'user': return <UserCheck className="w-4 h-4 text-blue-400" />;
      case 'rank': return <Shield className="w-4 h-4 text-amber-400" />;
      case 'decision': return <FileText className="w-4 h-4 text-rose-400" />;
      case 'duty': return <Clock className="w-4 h-4 text-teal-400" />;
      case 'blacklist': return <Ban className="w-4 h-4 text-red-500" />;
      case 'settings': return <Settings className="w-4 h-4 text-purple-400" />;
      default: return <Activity className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-extrabold text-slate-100">Sistem Aktivite Akışı & Log Kayıtları</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Sitede kim ne yapmış, hangi admin hangi kararı almış detaylı işlem geçmişi.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Loglarda ara..."
            className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Logs Table / List */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 font-mono">
            Eşleşen sistem log kaydı bulunamadı.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 bg-slate-950/60 border border-slate-800/80 hover:border-slate-700/80 rounded-xl flex items-start justify-between gap-4 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-slate-900 rounded-xl border border-slate-800 mt-0.5">
                    {getCategoryIcon(log.category)}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-200 text-xs sm:text-sm">{log.action}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 uppercase">
                        {log.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{log.details}</p>
                    <div className="text-[11px] text-slate-500 font-mono mt-1 flex items-center gap-1.5">
                      <span>Aktör:</span>
                      <RobloxIcon className="w-3 h-3 text-red-500" />
                      <strong className="text-slate-300">{log.actorUsername}</strong>
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono text-[11px] text-slate-500 shrink-0">
                  {new Date(log.timestamp).toLocaleString('tr-TR')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

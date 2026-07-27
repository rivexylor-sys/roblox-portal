import React, { useState } from 'react';
import {
  FileText,
  Plus,
  CheckCircle2,
  Trash2,
  Search,
  Filter,
  UserCheck,
  Tag,
  Clock,
  Sparkles,
  AlertCircle,
  X,
  ChevronDown
} from 'lucide-react';
import { Decision, WhitelistedUser, Rank } from '../../types';
import { RobloxIcon } from '../RobloxIcon';

interface DecisionsTabProps {
  decisions: Decision[];
  currentUser: WhitelistedUser | null;
  currentRank: Rank | null;
  isAdmin: boolean;
  onCreateDecision: (data: {
    title: string;
    summary?: string;
    content: string;
    category: 'directive' | 'rule_change' | 'announcement' | 'promotion' | 'event';
  }) => Promise<void>;
  onAcknowledgeDecision: (decisionId: string) => Promise<void>;
  onDeleteDecision: (decisionId: string) => Promise<void>;
}

export const DecisionsTab: React.FC<DecisionsTabProps> = ({
  decisions,
  currentUser,
  currentRank,
  isAdmin,
  onCreateDecision,
  onAcknowledgeDecision,
  onDeleteDecision
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewReadersModal, setViewReadersModal] = useState<Decision | null>(null);

  // New Decision Form State
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'directive' | 'rule_change' | 'announcement' | 'promotion' | 'event'>('directive');
  const [submitting, setSubmitting] = useState(false);

  const categories = [
    { id: 'all', label: 'Tüm Kararlar' },
    { id: 'directive', label: 'Direktifler' },
    { id: 'rule_change', label: 'Kural Değişikliği' },
    { id: 'announcement', label: 'Genel Duyurular' },
    { id: 'event', label: 'Etkinlikler' },
    { id: 'promotion', label: 'Terfiler' }
  ];

  const filteredDecisions = decisions.filter((d) => {
    const matchesCat = selectedCategory === 'all' || d.category === selectedCategory;
    const matchesSearch =
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    setSubmitting(true);
    try {
      await onCreateDecision({
        title,
        summary: summary || title,
        content,
        category
      });
      setIsModalOpen(false);
      setTitle('');
      setSummary('');
      setContent('');
      setCategory('directive');
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-extrabold text-slate-100">Kararlar ve Yönergeler (Decisions)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Yönetim tarafından yayınlanan resmi grup duyuruları, protokol değişiklikleri ve direktifler.
          </p>
        </div>

        {/* Create Decision Button (Admin or Authorised Rank) */}
        {(isAdmin || currentRank?.permissions.canCreateDecisions) && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-red-950/50 border border-red-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Karar / Duyuru Yayınla</span>
          </button>
        )}
      </div>

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Category Pill Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-red-600 text-white shadow-md'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Kararlarda ara..."
            className="w-full bg-slate-900 border border-slate-800 focus:border-red-500 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition-colors"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Decisions List */}
      <div className="space-y-4">
        {filteredDecisions.length === 0 ? (
          <div className="p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-3">
            <FileText className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-slate-300 font-bold text-sm">Henüz Karar veya Duyuru Bulunamadı</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Seçili filtre ile eşleşen duyuru yok veya henüz bir karar yayınlanmadı.
            </p>
          </div>
        ) : (
          filteredDecisions.map((decision) => {
            const isAcknowledged =
              currentUser && decision.acknowledgedBy?.includes(currentUser.robloxUsername);

            return (
              <div
                key={decision.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-6 shadow-xl space-y-4 transition-all"
              >
                {/* Header info */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-red-950 text-red-400 border border-red-800 uppercase tracking-wider">
                      {decision.category}
                    </span>
                    <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(decision.createdAt).toLocaleString('tr-TR')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Author Badge */}
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300">
                      <img
                        src={decision.authorHeadshot}
                        alt={decision.authorUsername}
                        className="w-4 h-4 rounded-full"
                      />
                      <RobloxIcon className="w-3.5 h-3.5 text-red-500" />
                      <span className="font-semibold">{decision.authorUsername}</span>
                    </div>

                    {/* Delete button for Admin */}
                    {isAdmin && (
                      <button
                        onClick={() => onDeleteDecision(decision.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-950/40 rounded-lg transition-colors"
                        title="Kararı Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Title & Content */}
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-100">{decision.title}</h3>
                  <div className="text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed bg-slate-950/50 p-4 rounded-xl border border-slate-800/60 font-sans">
                    {decision.content}
                  </div>
                </div>

                {/* Footer Controls & Acknowledgment Action */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
                  {/* Reader list count button */}
                  <button
                    onClick={() => setViewReadersModal(decision)}
                    className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 hover:underline font-mono"
                  >
                    <UserCheck className="w-4 h-4 text-slate-500" />
                    <span>{decision.acknowledgedBy?.length || 0} Kullanıcı Okudu ve Onayladı</span>
                  </button>

                  {/* Acknowledge Button */}
                  {currentUser && (
                    <button
                      onClick={() => onAcknowledgeDecision(decision.id)}
                      disabled={isAcknowledged}
                      className={`w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        isAcknowledged
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 cursor-default'
                          : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-lg shadow-red-950/40 border border-red-500/30'
                      }`}
                    >
                      <CheckCircle2 className={`w-4 h-4 ${isAcknowledged ? 'text-emerald-400' : ''}`} />
                      <span>{isAcknowledged ? 'Okudum ve Onayladım ✓' : 'Okudum ve Onaylıyorum'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Decision Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-slate-100 font-bold text-lg border-b border-slate-800 pb-3">
              <Plus className="w-5 h-5 text-red-500" />
              <span>Yeni Karar / Duyuru Paylaş</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Duyuru Başlığı</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn: 📋 2026 Devriye ve Rütbe Protokolü"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
                  >
                    <option value="directive">Direktif / Yönerge</option>
                    <option value="rule_change">Kural Değişikliği</option>
                    <option value="announcement">Genel Duyuru</option>
                    <option value="event">Etkinlik</option>
                    <option value="promotion">Terfi Duyurusu</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Kısa Özet</label>
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Duyurunun kısa özetini girin..."
                    className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Detaylı İçerik (Metin)</label>
                <textarea
                  rows={6}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Duyuru detaylarını ve kuralları buraya yazınız..."
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none font-sans"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-red-950/50"
                >
                  {submitting ? 'Yayınlanıyor...' : 'Yayınla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Readers Modal */}
      {viewReadersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4">
            <button
              onClick={() => setViewReadersModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-slate-100 font-bold text-base border-b border-slate-800 pb-3">
              <UserCheck className="w-5 h-5 text-emerald-400" />
              <span>Okuyan ve Onaylayan Personeller</span>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {viewReadersModal.acknowledgedBy?.map((username, idx) => (
                <div
                  key={idx}
                  className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-slate-200 flex items-center gap-1.5">
                    <RobloxIcon className="w-3.5 h-3.5 text-red-500" />
                    <span>{username}</span>
                  </span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Onayladı
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

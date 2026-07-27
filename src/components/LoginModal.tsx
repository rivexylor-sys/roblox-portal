import React, { useState, useEffect } from 'react';
import {
  X,
  UserCheck,
  ShieldCheck,
  Key,
  AlertCircle,
  CheckCircle2,
  Lock,
  Search,
  Sparkles,
  Ban,
  ArrowRight,
  ShieldAlert,
  Copy,
  Check,
  UserPlus,
  LogIn
} from 'lucide-react';
import { RobloxIcon } from './RobloxIcon';
import {
  lookupRobloxUser,
  requestVerificationCode,
  verifyRobloxBio,
  loginUserWithPassword,
  loginAdminKey
} from '../lib/api';
import { WhitelistedUser, Rank, RobloxProfile } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: WhitelistedUser, rank: Rank, isAdmin: boolean) => void;
  adminSecretKeyHint?: string;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  adminSecretKeyHint = 'admin123'
}) => {
  const [tab, setTab] = useState<'login' | 'register' | 'admin'>('login');
  
  // Login State
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register / Verification State
  const [regUsername, setRegUsername] = useState('');
  const [genCode, setGenCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [regRbxProfile, setRegRbxProfile] = useState<RobloxProfile | null>(null);
  const [regSuccessMessage, setRegSuccessMessage] = useState<string | null>(null);

  // Admin Key State
  const [adminKeyInput, setAdminKeyInput] = useState('');

  // Common UI State
  const [loading, setLoading] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingApprovalInfo, setPendingApprovalInfo] = useState<{ username: string; message: string } | null>(null);
  const [blacklistedInfo, setBlacklistedInfo] = useState<{ reason: string; bannedBy: string } | null>(null);

  // Live lookup
  useEffect(() => {
    if (!regUsername || regUsername.trim().length < 2) {
      setRegRbxProfile(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLookingUp(true);
      try {
        const info = await lookupRobloxUser(regUsername.trim());
        setRegRbxProfile(info);
      } catch (e) {
        console.error('Roblox lookup error:', e);
      } finally {
        setLookingUp(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [regUsername]);

  if (!isOpen) return null;

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername.trim()) return;

    setLoading(true);
    setErrorMessage(null);
    setBlacklistedInfo(null);
    setPendingApprovalInfo(null);

    try {
      const res = await loginUserWithPassword(loginUsername.trim(), loginPassword.trim());
      if (res.success && res.user && res.rank) {
        onLoginSuccess(res.user, res.rank, !!res.isAdmin);
        onClose();
      } else if (res.isPendingApproval) {
        setPendingApprovalInfo({
          username: res.user?.robloxUsername || loginUsername,
          message: res.error || res.message || 'Roblox hesabınız doğrulandı ancak henüz Kurucu (Kayra00999TR) tarafından onaylanıp şifreniz belirlenmedi.'
        });
      } else if (res.isBlacklisted) {
        setBlacklistedInfo({
          reason: res.reason || 'Kullanıcı kuralları ihlal ettiği için yasaklanmıştır.',
          bannedBy: res.bannedBy || 'Yönetici Panel'
        });
      } else {
        setErrorMessage(res.error || res.message || 'Giriş başarısız. Lütfen kullanıcı adınızı ve şifrenizi kontrol ediniz.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Sunucu bağlantı hatası oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCode = async () => {
    if (!regUsername.trim()) {
      setErrorMessage('Lütfen önce Roblox kullanıcı adınızı yazınız.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setRegSuccessMessage(null);

    try {
      const res = await requestVerificationCode(regUsername.trim());
      if (res.success && res.verificationCode) {
        setGenCode(res.verificationCode);
        if (res.rbxInfo) setRegRbxProfile(res.rbxInfo);
      } else {
        setErrorMessage(res.error || 'Roblox hesabı bulunamadı.');
      }
    } catch (err: any) {
      setErrorMessage('Kod oluşturulurken hata meydana geldi.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyBioAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername.trim() || !genCode) return;

    setLoading(true);
    setErrorMessage(null);
    setRegSuccessMessage(null);

    try {
      const res = await verifyRobloxBio(regUsername.trim(), genCode);
      if (res.success) {
        setRegSuccessMessage(res.message || 'Roblox profiliniz başarıyla doğrulandı! Başvurunuz Kurucu (Kayra00999TR) onayına gönderildi.');
      } else {
        setErrorMessage(res.error || 'Doğrulama başarısız.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Doğrulama servisi bağlantı hatası.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminKeyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminKeyInput.trim()) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await loginAdminKey(adminKeyInput.trim());
      if (res.success && res.user && res.rank) {
        onLoginSuccess(res.user, res.rank, true);
        onClose();
      } else {
        setErrorMessage(res.error || 'Geçersiz Yönetici/Admin Anahtarı!');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Sunucu hatası.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!genCode) return;
    navigator.clipboard.writeText(genCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 space-y-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-950 to-red-900 border border-red-500/40 flex items-center justify-center shadow-lg shadow-red-950/60 mb-2">
            <ShieldCheck className="w-6 h-6 text-red-400" />
          </div>
          <h2 className="text-xl font-black text-slate-100">Kullanıcı & Yönetici Girişi</h2>
          <p className="text-xs text-slate-400">
            Doğrulanmış Roblox hesabınız ve Kurucu şifreniz ile oturum açın
          </p>
        </div>

        {/* Multi Tab Bar */}
        <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => {
              setTab('login');
              setErrorMessage(null);
            }}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
              tab === 'login'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Giriş Yap</span>
          </button>

          <button
            onClick={() => {
              setTab('register');
              setErrorMessage(null);
            }}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
              tab === 'register'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Kayıt Ol</span>
          </button>

          <button
            onClick={() => {
              setTab('admin');
              setErrorMessage(null);
            }}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
              tab === 'admin'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        </div>

        {/* TAB 1: LOGIN FORM */}
        {tab === 'login' && (
          <form onSubmit={handlePasswordLogin} className="space-y-3 text-left">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 block">Roblox Kullanıcı Adı</label>
              <div className="relative">
                <input
                  type="text"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="Örn: Kayra00999TR"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none font-mono"
                />
                <RobloxIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 block">Şifre</label>
              <div className="relative">
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Kurucunun belirlediği şifreniz"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none font-mono"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>

            {pendingApprovalInfo && (
              <div className="p-3 bg-amber-950/70 border border-amber-600 rounded-xl text-xs text-amber-200">
                {pendingApprovalInfo.message}
              </div>
            )}

            {blacklistedInfo && (
              <div className="p-3 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200">
                {blacklistedInfo.reason}
              </div>
            )}

            {errorMessage && (
              <div className="p-2.5 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow border border-red-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Oturum Aç</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* TAB 2: REGISTER WITH ROBLOX BIO CODE */}
        {tab === 'register' && (
          <form onSubmit={handleVerifyBioAndRegister} className="space-y-3 text-left">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 block">Roblox Kullanıcı Adınız</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={regUsername}
                  onChange={(e) => {
                    setRegUsername(e.target.value);
                    setGenCode(null);
                    setRegSuccessMessage(null);
                  }}
                  placeholder="Örn: Player123"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={handleGenerateCode}
                  disabled={loading || !regUsername.trim()}
                  className="px-3 py-2 bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Kod Al</span>
                </button>
              </div>
            </div>

            {genCode && (
              <div className="p-3 bg-slate-950 border border-red-900 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-red-400">Roblox Bio Kodunuz:</span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-2 py-0.5 bg-red-600 hover:bg-red-500 text-white rounded text-[10px] font-bold flex items-center gap-1"
                  >
                    {copiedCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCode ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
                <div className="p-2 bg-slate-900 rounded text-center text-lg font-black font-mono tracking-widest text-white border border-slate-800">
                  {genCode}
                </div>
                <p className="text-[10px] text-slate-400">
                  Bu kodu Roblox profilinizin <strong>"Hakkımda" (About)</strong> kısmına kaydedin ve aşağıdaki doğrula butonuna basın.
                </p>
              </div>
            )}

            {regSuccessMessage && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-600 rounded-xl text-xs text-emerald-200">
                {regSuccessMessage}
              </div>
            )}

            {errorMessage && (
              <div className="p-2.5 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !genCode}
              className="w-full py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow border border-red-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Profilimi Doğrula ve Başvur</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* TAB 3: ADMIN SECRET KEY */}
        {tab === 'admin' && (
          <form onSubmit={handleAdminKeyLogin} className="space-y-3 text-left">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 block">Secret Admin Key</label>
              <div className="relative">
                <input
                  type="password"
                  value={adminKeyInput}
                  onChange={(e) => setAdminKeyInput(e.target.value)}
                  placeholder="Yönetici Şifreniz"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 font-mono"
                />
                <Key className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>

            {errorMessage && (
              <div className="p-2.5 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow border border-red-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Yönetici Olarak Giriş Yap</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

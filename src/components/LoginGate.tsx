import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Key,
  Lock,
  Search,
  Sparkles,
  Ban,
  ArrowRight,
  ShieldAlert,
  UserCheck,
  CheckCircle2,
  Copy,
  Check,
  UserPlus,
  LogIn,
  AlertCircle
} from 'lucide-react';
import { RobloxIcon } from './RobloxIcon';
import {
  lookupRobloxUser,
  requestVerificationCode,
  verifyRobloxBio,
  loginUserWithPassword,
  loginAdminKey
} from '../lib/api';
import { WhitelistedUser, Rank, RobloxProfile, SystemSettings } from '../types';

interface LoginGateProps {
  onLoginSuccess: (user: WhitelistedUser, rank: Rank, isAdmin: boolean) => void;
  settings: SystemSettings;
}

export const LoginGate: React.FC<LoginGateProps> = ({ onLoginSuccess, settings }) => {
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

  // Live profile lookup on register username change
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
    <div className="min-h-[85vh] flex flex-col items-center justify-center p-4 sm:p-6 my-auto animate-in fade-in zoom-in-95 duration-300">
      <div className="w-full max-w-xl bg-slate-900/95 border-2 border-red-950/80 hover:border-red-900/60 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 relative overflow-hidden backdrop-blur-xl">
        {/* Glow Background Decor */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-red-600/10 blur-[90px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-amber-500/10 blur-[90px] rounded-full pointer-events-none" />

        {/* Header Title */}
        <div className="text-center space-y-3 relative z-10">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-red-950 via-red-900 to-rose-950 border-2 border-red-500/40 flex items-center justify-center shadow-2xl shadow-red-950/80">
            <ShieldCheck className="w-9 h-9 text-red-400" />
          </div>

          <div>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-red-950 border border-red-800 text-red-400 font-mono uppercase tracking-widest">
              GÜVENLİ KORUMA PORTALI
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight mt-2">
              {settings.groupName || 'BloxCommand Vanguard'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
              Giriş yapmadan panele erişim kısıtlanmıştır. Roblox profilinizdeki "Hakkımda" kodu ile kayıt olabilir veya Kurucu şifrenizle giriş yapabilirsiniz.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800/80 relative z-10">
          <button
            onClick={() => {
              setTab('login');
              setErrorMessage(null);
            }}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              tab === 'login'
                ? 'bg-red-600 text-white shadow-lg shadow-red-950/60'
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
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              tab === 'register'
                ? 'bg-red-600 text-white shadow-lg shadow-red-950/60'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Kayıt Ol / Doğrula</span>
          </button>

          <button
            onClick={() => {
              setTab('admin');
              setErrorMessage(null);
            }}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              tab === 'admin'
                ? 'bg-red-600 text-white shadow-lg shadow-red-950/60'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>Admin Anahtarı</span>
          </button>
        </div>

        {/* TAB 1: LOGIN FORM */}
        {tab === 'login' && (
          <form onSubmit={handlePasswordLogin} className="space-y-4 relative z-10">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">
                Roblox Kullanıcı Adı
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="Örn: Kayra00999TR"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all font-mono"
                />
                <RobloxIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">
                Giriş Şifresi
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Kurucu (Kayra00999TR) tarafından verilen şifreniz"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all font-mono"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
              <p className="text-[11px] text-slate-500">
                Kurucu Kayra00999TR varsayılan şifresi: <code className="text-red-400 font-bold">admin123</code>
              </p>
            </div>

            {/* Pending Approval Alert */}
            {pendingApprovalInfo && (
              <div className="p-4 bg-amber-950/70 border border-amber-600/80 rounded-xl text-left space-y-2 animate-in fade-in duration-200 shadow-lg">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wide">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Kurucu Onayı Bekliyor</span>
                </div>
                <p className="text-xs text-amber-100 leading-relaxed">
                  {pendingApprovalInfo.message}
                </p>
                <div className="p-2.5 bg-slate-950/80 rounded-lg border border-amber-800/40 text-[11px] text-slate-300 flex items-center justify-between">
                  <span>Kurucu yetkili: <strong className="text-white">Kayra00999TR</strong></span>
                  <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 font-mono font-bold rounded border border-amber-500/30">PENDING AUTHORIZATION</span>
                </div>
              </div>
            )}

            {/* Blacklisted Alert */}
            {blacklistedInfo && (
              <div className="p-3.5 bg-red-950/60 border border-red-800 rounded-xl text-left space-y-1">
                <div className="flex items-center gap-2 text-red-400 font-bold text-xs">
                  <Ban className="w-4 h-4 shrink-0" />
                  <span>KARA LİSTE KISITLAMASI (BANNED)</span>
                </div>
                <p className="text-xs text-red-200">{blacklistedInfo.reason}</p>
              </div>
            )}

            {/* General Error Message */}
            {errorMessage && (
              <div className="p-3 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200 text-left flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-red-950/50 border border-red-500/30 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4 text-white" />
                  <span>Sisteme Giriş Yap</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </form>
        )}

        {/* TAB 2: ROBLOX BIO VERIFICATION & REGISTRATION */}
        {tab === 'register' && (
          <form onSubmit={handleVerifyBioAndRegister} className="space-y-4 relative z-10 text-left">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">
                1. Roblox Kullanıcı Adı
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => {
                      setRegUsername(e.target.value);
                      setGenCode(null);
                      setRegSuccessMessage(null);
                    }}
                    placeholder="Örn: RobloxPlayer99"
                    required
                    className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all font-mono"
                  />
                  <RobloxIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  {lookingUp && (
                    <div className="absolute right-3.5 top-3.5 w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleGenerateCode}
                  disabled={loading || !regUsername.trim()}
                  className="px-4 py-3 bg-red-950 hover:bg-red-900 text-red-300 border border-red-800/80 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Kod Üret</span>
                </button>
              </div>
            </div>

            {/* Live Roblox Profile Card */}
            {regRbxProfile && (
              <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center gap-3">
                <img
                  src={regRbxProfile.headshotUrl}
                  alt={regRbxProfile.username}
                  className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <RobloxIcon className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <span className="font-bold text-slate-100 text-xs truncate">
                      {regRbxProfile.username}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono truncate">
                    ID: #{regRbxProfile.userId}
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded flex items-center gap-1 shrink-0">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Profil Bulundu
                </span>
              </div>
            )}

            {/* Generated Verification Code Display */}
            {genCode && (
              <div className="p-4 bg-slate-950 border-2 border-red-900/80 rounded-2xl space-y-3 animate-in fade-in duration-300">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-red-500" />
                    Özel Roblox Doğrulama Kodu:
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 font-mono">
                    TEK KULLANIMLIK
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-2xl font-black font-mono tracking-widest text-white">
                    {genCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Kopyala</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="text-[11px] text-slate-400 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800/60 space-y-1">
                  <p className="font-bold text-slate-200">📌 Nasıl Doğrulanır?</p>
                  <ol className="list-decimal list-inside space-y-1 text-slate-400">
                    <li>Roblox hesabınıza giriş yapın ve profil ayarlarına gidin.</li>
                    <li>
                      <strong className="text-slate-200">"Hakkımda" (About)</strong> kısmına <code className="text-red-400 font-bold">{genCode}</code> kodunu yapıştırın.
                    </li>
                    <li>Roblox profilinizi kaydedin ve aşağıdaki butona tıklayın.</li>
                  </ol>
                </div>
              </div>
            )}

            {/* Verification Success Message */}
            {regSuccessMessage && (
              <div className="p-4 bg-emerald-950/80 border border-emerald-600 rounded-2xl text-left space-y-2 animate-in fade-in duration-300">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-wide">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Roblox Profil Kodu Onaylandı!</span>
                </div>
                <p className="text-xs text-emerald-100 leading-relaxed">
                  {regSuccessMessage}
                </p>
                <div className="p-2 bg-slate-950 rounded-lg border border-emerald-800/60 text-[11px] text-slate-300 flex items-center justify-between font-mono">
                  <span>Başvuru Durumu:</span>
                  <span className="text-amber-400 font-bold">KURUCU ONAYI BEKLİYOR</span>
                </div>
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200 text-left flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !genCode}
              className="w-full py-3.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-red-950/50 border border-red-500/30 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>2. Hesabımı Doğrula ve Kurucu Onayına Gönder</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </form>
        )}

        {/* TAB 3: ADMIN SECRET KEY FORM */}
        {tab === 'admin' && (
          <form onSubmit={handleAdminKeyLogin} className="space-y-4 relative z-10 text-left">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">
                Yönetim Anahtarı (Secret Admin Key)
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={adminKeyInput}
                  onChange={(e) => setAdminKeyInput(e.target.value)}
                  placeholder="Yönetici şifreniz (Örn: admin123)"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-all font-mono"
                />
                <Key className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
              <p className="text-[11px] text-slate-500">
                Varsayılan Yargı/Admin Anahtarı: <code className="text-red-400 font-bold">admin123</code>
              </p>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200 text-left flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-red-950/50 border border-red-500/30 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Yönetici Oturumunu Aç</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Security Footer Note */}
        <div className="pt-2 border-t border-slate-800/60 text-center text-[11px] text-slate-500 font-mono flex items-center justify-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-red-400" />
          <span>Sistem Kurucusu (Kayra00999TR) Koruması Altındadır</span>
        </div>
      </div>
    </div>
  );
};

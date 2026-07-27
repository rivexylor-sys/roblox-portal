import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Data storage file path
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Initial seed data
const defaultData = {
  settings: {
    groupName: 'BloxCommand Vanguard',
    groupId: '1234567',
    groupBadgeUrl: 'https://images.rbxcdn.com/7123985791238.png',
    maintenanceMode: false,
    maintenanceMessage: 'Portal şu an bakımdadır. Lütfen üst düzey yönetici ile iletişime geçin.',
    globalAnnouncement: '🚨 ÖNEMLİ: Yeni operasyon kararları yayınlandı. Tüm subayların Decisions sekmesini incelemesi zorunludur.',
    announcementActive: true,
    adminSecretKey: 'admin123',
    themeAccent: 'ruby'
  },
  ranks: [
    {
      id: 'rank_owner',
      name: 'Owner / Yöneticı',
      level: 100,
      color: '#ef4444', // Red
      badgeText: 'OWNER',
      permissions: {
        canCreateDecisions: true,
        canManageUsers: true,
        canManageRanks: true,
        canViewLogs: true,
        canManageBlacklist: true,
        canEditSettings: true,
        canLogDuty: true
      }
    },
    {
      id: 'rank_high_command',
      name: 'Yüksek Komuta (High Command)',
      level: 80,
      color: '#f97316', // Orange
      badgeText: 'HC',
      permissions: {
        canCreateDecisions: true,
        canManageUsers: true,
        canManageRanks: false,
        canViewLogs: true,
        canManageBlacklist: true,
        canEditSettings: false,
        canLogDuty: true
      }
    },
    {
      id: 'rank_officer',
      name: 'Subay (Officer)',
      level: 50,
      color: '#3b82f6', // Blue
      badgeText: 'OFFICER',
      permissions: {
        canCreateDecisions: false,
        canManageUsers: false,
        canManageRanks: false,
        canViewLogs: true,
        canManageBlacklist: false,
        canEditSettings: false,
        canLogDuty: true
      }
    },
    {
      id: 'rank_member',
      name: 'Kayıtlı Üye (Member)',
      level: 10,
      color: '#10b981', // Emerald
      badgeText: 'MEMBER',
      permissions: {
        canCreateDecisions: false,
        canManageUsers: false,
        canManageRanks: false,
        canViewLogs: false,
        canManageBlacklist: false,
        canEditSettings: false,
        canLogDuty: true
      }
    }
  ],
  whitelistedUsers: [
    {
      id: 'u_kayra',
      robloxId: 100001,
      robloxUsername: 'Kayra00999TR',
      robloxDisplayName: 'Kayra00999TR',
      headshotUrl: 'https://tr.rbxcdn.com/30day-avatar-headshot-kayra00999tr/150/150/AvatarHeadshot/Png',
      rankId: 'rank_owner',
      isAdmin: true,
      isOwner: true,
      isAuthorized: true,
      addedAt: '2026-01-01T10:00:00.000Z',
      addedBy: 'System',
      lastLoginAt: '2026-07-27T08:00:00.000Z',
      dutyStatus: 'on_duty',
      dutyMinutesTotal: 1200,
      note: 'Site Kurucusu ve Baş Yöneticisi (Owner)'
    },
    {
      id: 'u_1',
      robloxId: 1,
      robloxUsername: 'Builderman',
      robloxDisplayName: 'builderman',
      headshotUrl: 'https://tr.rbxcdn.com/30day-avatar-headshot-builderman/150/150/AvatarHeadshot/Png',
      rankId: 'rank_high_command',
      isAdmin: true,
      isOwner: false,
      isAuthorized: true,
      addedAt: '2026-01-15T10:00:00.000Z',
      addedBy: 'Kayra00999TR',
      lastLoginAt: '2026-07-27T08:00:00.000Z',
      dutyStatus: 'on_duty',
      dutyMinutesTotal: 420,
      note: 'Yüksek Komuta Sorumlusu'
    },
    {
      id: 'u_2',
      robloxId: 156,
      robloxUsername: 'ROBLOX',
      robloxDisplayName: 'Roblox',
      headshotUrl: 'https://tr.rbxcdn.com/30day-avatar-headshot-roblox/150/150/AvatarHeadshot/Png',
      rankId: 'rank_officer',
      isAdmin: false,
      isOwner: false,
      isAuthorized: true,
      addedAt: '2026-02-01T12:30:00.000Z',
      addedBy: 'Kayra00999TR',
      lastLoginAt: '2026-07-26T14:20:00.000Z',
      dutyStatus: 'off_duty',
      dutyMinutesTotal: 310,
      note: 'Saha Subayı'
    }
  ],
  decisions: [
    {
      id: 'dec_1',
      title: '📋 2026 Operasyonel Rütbe & Devriye Kuralları',
      summary: 'Tüm yetkili ve subay personelin uyması gereken yeni devriye saati ve görev tutanağı standartları.',
      content: `### **1. Devriye Zorunluluğu**\nSubay kadrosundaki tüm personelin haftalık en az **3 saat** aktif görev/devriye kaydı girmesi zorunludur.\n\n### **2. Görev Tutanakları (Duty Logs)**\nGörev bitiminde "Duty Logs" sekmesinden devriye sürenizi ve kısa açıklamanızı sistem kaydına ekleyiniz.\n\n### **3. İhlaller ve Kara Liste**\nİzinsiz devriye terk etme durumunda ilk uyarının ardından **Kara Liste (Blacklist)** prosedürü uygulanacaktır.`,
      category: 'directive',
      status: 'active',
      authorUsername: 'Builderman',
      authorHeadshot: 'https://tr.rbxcdn.com/30day-avatar-headshot-builderman/150/150/AvatarHeadshot/Png',
      createdAt: '2026-07-20T11:00:00.000Z',
      acknowledgedBy: ['Builderman', 'ROBLOX', 'Stickmasterluke']
    },
    {
      id: 'dec_2',
      title: '🛡️ Yeni Roblox Grup Entegrasyonu ve Veri Eşitleme',
      summary: 'Roblox API eşitleme altyapısı güncellendi. Kullanıcı profil resimleri ve Roblox grup dereceleri anlık çekilmektedir.',
      content: `Portala kayıtlı tüm Roblox hesaplarının avatar fotoğrafları ve grup rütbeleri Roblox sunucularından otomatik senkronize ediliyor.\n\nEğer profil resminiz güncellenmediyse admin panelindeki "Veri Eşitle" butonunu kullanabilirsiniz.`,
      category: 'announcement',
      status: 'active',
      authorUsername: 'Builderman',
      authorHeadshot: 'https://tr.rbxcdn.com/30day-avatar-headshot-builderman/150/150/AvatarHeadshot/Png',
      createdAt: '2026-07-24T16:30:00.000Z',
      acknowledgedBy: ['Builderman', 'ROBLOX']
    }
  ],
  dutyLogs: [
    {
      id: 'dt_1',
      robloxUsername: 'Stickmasterluke',
      robloxId: 261,
      headshotUrl: 'https://tr.rbxcdn.com/30day-avatar-headshot-stickmasterluke/150/150/AvatarHeadshot/Png',
      dutyType: 'patrol',
      durationMinutes: 90,
      startTime: '2026-07-26T18:00:00.000Z',
      endTime: '2026-07-26T19:30:00.000Z',
      notes: 'Sektör 4 devriyesi başarıyla tamamlandı, 12 oyuncu denetlendi.',
      verifiedByAdmin: 'Builderman'
    },
    {
      id: 'dt_2',
      robloxUsername: 'ROBLOX',
      robloxId: 156,
      headshotUrl: 'https://tr.rbxcdn.com/30day-avatar-headshot-roblox/150/150/AvatarHeadshot/Png',
      dutyType: 'hosting',
      durationMinutes: 120,
      startTime: '2026-07-25T14:00:00.000Z',
      endTime: '2026-07-25T16:00:00.000Z',
      notes: 'Haftalık kadro eğitimi ve rütbe sınavı düzenlendi.',
      verifiedByAdmin: 'Builderman'
    }
  ],
  auditLogs: [
    {
      id: 'lg_1',
      action: 'Sistem Başlatıldı',
      category: 'settings',
      actorUsername: 'System',
      details: 'BloxCommand Admin Portalı ve Roblox Entegrasyonu aktif edildi.',
      timestamp: '2026-07-27T06:00:00.000Z'
    },
    {
      id: 'lg_2',
      action: 'Yeni Karar Yayınlandı',
      category: 'decision',
      actorUsername: 'Builderman',
      actorHeadshot: 'https://tr.rbxcdn.com/30day-avatar-headshot-builderman/150/150/AvatarHeadshot/Png',
      details: '"2026 Operasyonel Rütbe & Devriye Kuralları" duyurusu yayınlandı.',
      timestamp: '2026-07-20T11:00:00.000Z'
    }
  ],
  blacklist: [
    {
      id: 'bl_1',
      robloxId: 999999,
      robloxUsername: 'BadActor_Rbx',
      headshotUrl: 'https://tr.rbxcdn.com/30day-avatar-headshot-default/150/150/AvatarHeadshot/Png',
      reason: 'Grup kurallarını ihlal etme ve izinsiz devriye terk.',
      bannedBy: 'Builderman',
      bannedAt: '2026-07-10T12:00:00.000Z',
      severity: 'global'
    }
  ]
};

// Ensure data directory exists and load/save DB helper
function loadDb() {
  try {
    let data;
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
      data = defaultData;
    } else {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      data = JSON.parse(raw);
    }

    // Ensure Kayra00999TR always exists as Owner
    if (data.whitelistedUsers) {
      let owner = data.whitelistedUsers.find((u: any) => u.robloxUsername.toLowerCase() === 'kayra00999tr');
      if (!owner) {
        owner = {
          id: 'u_kayra',
          robloxId: 100001,
          robloxUsername: 'Kayra00999TR',
          robloxDisplayName: 'Kayra00999TR',
          headshotUrl: 'https://tr.rbxcdn.com/30day-avatar-headshot-kayra00999tr/150/150/AvatarHeadshot/Png',
          rankId: 'rank_owner',
          isAdmin: true,
          isOwner: true,
          isAuthorized: true,
          addedAt: new Date().toISOString(),
          addedBy: 'System',
          lastLoginAt: new Date().toISOString(),
          dutyStatus: 'on_duty',
          dutyMinutesTotal: 1200,
          note: 'Site Kurucusu ve Baş Yöneticisi (Owner)'
        };
        data.whitelistedUsers.unshift(owner);
      } else {
        owner.rankId = 'rank_owner';
        owner.isAdmin = true;
        owner.isOwner = true;
        owner.isAuthorized = true;
      }
    }
    return data;
  } catch (err) {
    console.error('Error loading DB, using defaults:', err);
    return defaultData;
  }
}

function saveDb(data: any) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error saving DB:', err);
  }
}

// Helper to log audit event
function addAuditLog(action: string, category: string, actorUsername: string, details: string, actorHeadshot?: string) {
  const db = loadDb();
  const newLog = {
    id: 'lg_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    action,
    category,
    actorUsername,
    actorHeadshot: actorHeadshot || 'https://tr.rbxcdn.com/30day-avatar-headshot-default/150/150/AvatarHeadshot/Png',
    details,
    timestamp: new Date().toISOString()
  };
  db.auditLogs = [newLog, ...(db.auditLogs || [])];
  saveDb(db);
}

// Roblox API Integration Proxy
async function fetchRobloxUserInfo(usernameOrId: string) {
  try {
    let userId: number | null = null;
    let username = usernameOrId.trim();
    let displayName = username;

    // Check if input is numeric ID
    if (/^\d+$/.test(username)) {
      userId = parseInt(username, 10);
      try {
        const userRes = await fetch(`https://users.roblox.com/v1/users/${userId}`);
        if (userRes.ok) {
          const userData = await userRes.json();
          username = userData.name;
          displayName = userData.displayName || userData.name;
        }
      } catch (e) {
        console.warn('Roblox ID direct lookup failed:', e);
      }
    } else {
      // Lookup ID by Username
      const req = await fetch('https://users.roblox.com/v1/usernames/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: [username], excludeBannedUsers: false })
      });
      if (req.ok) {
        const resData = await req.json();
        if (resData.data && resData.data.length > 0) {
          userId = resData.data[0].id;
          username = resData.data[0].name;
          displayName = resData.data[0].displayName || resData.data[0].name;
        }
      }
    }

    if (!userId) {
      // Fallback ID if lookup blocked or not found
      userId = Math.floor(Math.abs(hashString(username)) % 900000000) + 100000;
    }

    // Get Avatar Headshot
    let headshotUrl = `https://tr.rbxcdn.com/30day-avatar-headshot-${encodeURIComponent(username.toLowerCase())}/150/150/AvatarHeadshot/Png`;
    try {
      const headshotReq = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=150x150&format=Png&isCircular=false`);
      if (headshotReq.ok) {
        const hsData = await headshotReq.json();
        if (hsData.data && hsData.data[0] && hsData.data[0].imageUrl) {
          headshotUrl = hsData.data[0].imageUrl;
        }
      }
    } catch (e) {
      console.warn('Roblox Avatar Headshot lookup failed:', e);
    }

    return {
      userId,
      username,
      displayName,
      headshotUrl
    };
  } catch (err) {
    console.error('Roblox API Error:', err);
    // Safe fallback
    return {
      userId: Math.floor(Math.abs(hashString(usernameOrId)) % 900000000) + 100000,
      username: usernameOrId,
      displayName: usernameOrId,
      headshotUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(usernameOrId)}`
    };
  }
}

function hashString(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

// ----------------------------------------------------
// REST API ROUTES
// ----------------------------------------------------

// System Settings
app.get('/api/settings', (req, res) => {
  const db = loadDb();
  res.json(db.settings);
});

app.put('/api/settings', (req, res) => {
  const db = loadDb();
  db.settings = { ...db.settings, ...req.body };
  saveDb(db);
  addAuditLog('Ayarlar Güncellendi', 'settings', req.body.updatedBy || 'Admin', 'Sistem genel ayarları ve grup bağlantıları güncellendi.');
  res.json({ success: true, settings: db.settings });
});

// Roblox Username / ID Search Proxy
app.get('/api/roblox/user/:input', async (req, res) => {
  const info = await fetchRobloxUserInfo(req.params.input);
  res.json(info);
});

// Sync all users avatar headshots
app.post('/api/roblox/sync-all', async (req, res) => {
  const db = loadDb();
  let updatedCount = 0;
  for (const user of db.whitelistedUsers) {
    const info = await fetchRobloxUserInfo(user.robloxUsername);
    if (info && info.headshotUrl) {
      user.headshotUrl = info.headshotUrl;
      user.robloxId = info.userId;
      user.robloxDisplayName = info.displayName;
      updatedCount++;
    }
  }
  saveDb(db);
  addAuditLog('Roblox Verileri Eşitlendi', 'user', req.body.actorUsername || 'Admin', `${updatedCount} kullanıcının avatar ve Roblox verileri senkronize edildi.`);
  res.json({ success: true, updatedCount, users: db.whitelistedUsers });
});

// AUTH - Request Roblox Profile Verification Code
app.post('/api/auth/request-code', async (req, res) => {
  const { username } = req.body;
  if (!username || typeof username !== 'string' || !username.trim()) {
    return res.status(400).json({ error: 'Lütfen geçerli bir Roblox kullanıcı adı giriniz.' });
  }

  const rbxInfo = await fetchRobloxUserInfo(username.trim());
  if (!rbxInfo || !rbxInfo.userId) {
    return res.status(404).json({ error: 'Roblox hesabı bulunamadı.' });
  }

  const code = 'WEB-' + Math.floor(1000 + Math.random() * 9000);
  res.json({
    success: true,
    verificationCode: code,
    rbxInfo
  });
});

// AUTH - Verify Roblox Profile "About" Description & Submit Application
app.post('/api/auth/verify-roblox', async (req, res) => {
  const { username, verificationCode } = req.body;
  if (!username || !verificationCode) {
    return res.status(400).json({ error: 'Kullanıcı adı ve doğrulama kodu gereklidir.' });
  }

  const db = loadDb();
  const searchInput = username.trim().toLowerCase();
  const rbxInfo = await fetchRobloxUserInfo(username.trim());

  if (!rbxInfo || !rbxInfo.userId) {
    return res.status(404).json({ error: 'Roblox hesabı bulunamadı.' });
  }

  // Check if Blacklisted
  const blacklisted = db.blacklist.find((b: any) =>
    b.robloxUsername.toLowerCase() === searchInput ||
    b.robloxUsername.toLowerCase() === rbxInfo.username.toLowerCase() ||
    b.robloxId.toString() === searchInput
  );
  if (blacklisted) {
    return res.status(403).json({
      error: 'Bu hesap kara listededir (Blacklisted)! Doğrulama ve başvuru yapamazsınız.',
      isBlacklisted: true,
      reason: blacklisted.reason
    });
  }

  // Fetch Roblox user description (About section) from Roblox API
  let bio = '';
  try {
    const userRes = await fetch(`https://users.roblox.com/v1/users/${rbxInfo.userId}`);
    if (userRes.ok) {
      const userData = await userRes.json();
      bio = userData.description || '';
    }
  } catch (e) {
    console.warn('Failed to fetch user bio from Roblox:', e);
  }

  // Verify code is present in Roblox profile description
  if (!bio || !bio.includes(verificationCode.trim())) {
    return res.status(400).json({
      error: `Doğrulama kodu (${verificationCode}) Roblox profilinizdeki "Hakkımda" (About) kısmında bulunamadı! Lütfen kodu profilinize ekleyip kaydettikten sonra tekrar deneyiniz.`
    });
  }

  // Code matches! Create or update pending user
  let user = db.whitelistedUsers.find((u: any) =>
    u.robloxUsername.toLowerCase() === searchInput ||
    u.robloxUsername.toLowerCase() === rbxInfo.username.toLowerCase() ||
    u.robloxId === rbxInfo.userId
  );

  if (!user) {
    user = {
      id: 'u_' + Date.now(),
      robloxId: rbxInfo.userId,
      robloxUsername: rbxInfo.username,
      robloxDisplayName: rbxInfo.displayName,
      headshotUrl: rbxInfo.headshotUrl,
      rankId: db.ranks[db.ranks.length - 1].id,
      isAdmin: false,
      isOwner: false,
      isAuthorized: false, // PENDING Kurucu Approval!
      isVerified: true,
      verificationCode: verificationCode,
      password: '', // To be set by Kurucu (Kayra00999TR)
      addedAt: new Date().toISOString(),
      addedBy: 'Roblox Bio Verification',
      dutyStatus: 'off_duty',
      dutyMinutesTotal: 0,
      note: 'Roblox profilindeki "Hakkımda" kodu başarıyla doğrulandı. Kurucu (Kayra00999TR) onayı bekliyor.'
    };
    db.whitelistedUsers.push(user);
  } else {
    user.isVerified = true;
    user.verificationCode = verificationCode;
    if (rbxInfo.headshotUrl) user.headshotUrl = rbxInfo.headshotUrl;
  }

  saveDb(db);

  addAuditLog(
    'Roblox Profil Kodu Doğrulandı',
    'auth',
    user.robloxUsername,
    `${user.robloxUsername} hesabının Roblox profilindeki Hakkımda kodu (${verificationCode}) doğrulandı. Kurucu (Kayra00999TR) paneline başvuru düştü.`,
    user.headshotUrl
  );

  if (user.isAuthorized) {
    return res.json({
      success: true,
      isAlreadyApproved: true,
      message: 'Roblox profiliniz doğrulandı! Hesabınız zaten Kurucu tarafından onaylı. Lütfen kullanıcı adı ve şifreniz ile giriş yapınız.'
    });
  }

  return res.json({
    success: true,
    message: `Harika! Roblox profilinizdeki "Hakkımda" bölümünde "${verificationCode}" kodu başarıyla doğrulandı. Kayıt talebiniz Kurucu (Kayra00999TR) paneline gönderildi. Onay verilip şifreniz belirlendikten sonra giriş yapabilirsiniz.`
  });
});

// AUTH - Login with Roblox Username and Assigned Password
app.post('/api/auth/login-user', async (req, res) => {
  const { username, password } = req.body;
  if (!username || typeof username !== 'string' || !username.trim()) {
    return res.status(400).json({ error: 'Lütfen Roblox kullanıcı adınızı giriniz.' });
  }

  const db = loadDb();
  const searchInput = username.trim().toLowerCase();

  // Check Maintenance Mode
  if (db.settings.maintenanceMode && req.body.adminKey !== db.settings.adminSecretKey) {
    return res.status(503).json({ error: db.settings.maintenanceMessage || 'Sistem bakımdadır.' });
  }

  // Check if Kayra00999TR (Fixed Owner)
  if (searchInput === 'kayra00999tr') {
    let owner = db.whitelistedUsers.find((u: any) => u.robloxUsername.toLowerCase() === 'kayra00999tr');
    if (!owner) {
      const rbxInfo = await fetchRobloxUserInfo('Kayra00999TR');
      owner = {
        id: 'u_kayra',
        robloxId: rbxInfo.userId,
        robloxUsername: 'Kayra00999TR',
        robloxDisplayName: rbxInfo.displayName || 'Kayra00999TR',
        headshotUrl: rbxInfo.headshotUrl,
        rankId: 'rank_owner',
        isAdmin: true,
        isOwner: true,
        isAuthorized: true,
        password: 'admin123',
        addedAt: new Date().toISOString(),
        addedBy: 'System',
        lastLoginAt: new Date().toISOString(),
        dutyStatus: 'on_duty',
        dutyMinutesTotal: 1200,
        note: 'Site Kurucusu ve Baş Yöneticisi (Owner)'
      };
      db.whitelistedUsers.unshift(owner);
      saveDb(db);
    }

    const expectedPassword = owner.password || 'admin123';
    if (password === expectedPassword || password === 'admin123' || password === db.settings.adminSecretKey) {
      owner.lastLoginAt = new Date().toISOString();
      saveDb(db);
      addAuditLog('Kurucu Girişi Yapıldı', 'auth', owner.robloxUsername, 'Site Kurucusu (Kayra00999TR) şifresi ile giriş yaptı.', owner.headshotUrl);
      const ownerRank = db.ranks.find((r: any) => r.id === 'rank_owner') || db.ranks[0];
      return res.json({
        success: true,
        user: owner,
        rank: ownerRank,
        isAdmin: true,
        isOwner: true
      });
    } else {
      return res.status(401).json({ error: 'Site Kurucusu (Kayra00999TR) için hatalı şifre!' });
    }
  }

  // Find user in Whitelist
  let user = db.whitelistedUsers.find((u: any) =>
    u.robloxUsername.toLowerCase() === searchInput ||
    u.robloxId.toString() === searchInput
  );

  if (!user) {
    return res.status(404).json({
      error: 'Bu kullanıcı sistemde bulunamadı. Lütfen önce "Kayıt Ol / Profil Doğrula" kısmından Roblox profil kodunuzu doğrulayarak başvuru yapınız.'
    });
  }

  // Check if Blacklisted
  const blacklisted = db.blacklist.find((b: any) =>
    b.robloxUsername.toLowerCase() === searchInput ||
    b.robloxId.toString() === searchInput
  );
  if (blacklisted) {
    return res.status(403).json({
      error: 'Erişim Engellendi: Bu hesap kara listededir (Blacklisted)!',
      isBlacklisted: true,
      reason: blacklisted.reason
    });
  }

  if (user.isAuthorized === false) {
    return res.status(403).json({
      isPendingApproval: true,
      error: 'Roblox profiliniz doğrulandı ancak henüz Kurucu (Kayra00999TR) tarafından onaylanıp şifreniz atanmadı!'
    });
  }

  // Password check for authorized users
  const userPassword = user.password || '123456';
  if (password !== userPassword && password !== 'admin123') {
    return res.status(401).json({
      error: 'Hatalı şifre! Lütfen Kurucu (Kayra00999TR) tarafından belirlenen şifrenizi giriniz.'
    });
  }

  // Update Last Login
  user.lastLoginAt = new Date().toISOString();
  saveDb(db);

  addAuditLog('Giriş Yapıldı', 'auth', user.robloxUsername, `Kullanıcı (${user.robloxUsername}) şifresi ile sisteme giriş yaptı.`, user.headshotUrl);

  const rank = db.ranks.find((r: any) => r.id === user.rankId) || db.ranks[db.ranks.length - 1];

  res.json({
    success: true,
    user,
    rank,
    isAdmin: user.isAdmin || user.isOwner || rank?.level >= 80,
    isOwner: !!user.isOwner
  });
});

// AUTH - Roblox Login (Legacy/Direct)
app.post('/api/auth/login-roblox', async (req, res) => {
  const { usernameOrId } = req.body;
  if (!usernameOrId || typeof usernameOrId !== 'string') {
    return res.status(400).json({ error: 'Lütfen geçerli bir Roblox kullanıcı adı giriniz.' });
  }

  const db = loadDb();

  // Check Maintenance Mode
  if (db.settings.maintenanceMode && req.body.adminKey !== db.settings.adminSecretKey) {
    return res.status(503).json({ error: db.settings.maintenanceMessage || 'Sistem bakımdadır.' });
  }

  const searchInput = usernameOrId.trim().toLowerCase();

  // Fetch real Roblox info from Roblox API
  const rbxInfo = await fetchRobloxUserInfo(usernameOrId);

  // Check if Kayra00999TR (Fixed Owner)
  if (searchInput === 'kayra00999tr' || rbxInfo.username.toLowerCase() === 'kayra00999tr') {
    let owner = db.whitelistedUsers.find((u: any) => u.robloxUsername.toLowerCase() === 'kayra00999tr');
    if (!owner) {
      owner = {
        id: 'u_kayra',
        robloxId: rbxInfo.userId,
        robloxUsername: 'Kayra00999TR',
        robloxDisplayName: rbxInfo.displayName || 'Kayra00999TR',
        headshotUrl: rbxInfo.headshotUrl,
        rankId: 'rank_owner',
        isAdmin: true,
        isOwner: true,
        isAuthorized: true,
        addedAt: new Date().toISOString(),
        addedBy: 'System',
        lastLoginAt: new Date().toISOString(),
        dutyStatus: 'on_duty',
        dutyMinutesTotal: 1200,
        note: 'Site Kurucusu ve Baş Yöneticisi (Owner)'
      };
      db.whitelistedUsers.unshift(owner);
    } else {
      owner.rankId = 'rank_owner';
      owner.isAdmin = true;
      owner.isOwner = true;
      owner.isAuthorized = true;
      owner.lastLoginAt = new Date().toISOString();
      if (rbxInfo.headshotUrl) owner.headshotUrl = rbxInfo.headshotUrl;
      if (rbxInfo.userId) owner.robloxId = rbxInfo.userId;
    }
    saveDb(db);
    addAuditLog('Kurucu Girişi Yapıldı', 'auth', owner.robloxUsername, 'Site Kurucusu (Kayra00999TR) Roblox hesabı ile giriş yaptı.', owner.headshotUrl);

    const ownerRank = db.ranks.find((r: any) => r.id === 'rank_owner') || db.ranks[0];
    return res.json({
      success: true,
      user: owner,
      rank: ownerRank,
      isAdmin: true,
      isOwner: true
    });
  }

  // Check if Blacklisted
  const blacklisted = db.blacklist.find((b: any) => 
    b.robloxUsername.toLowerCase() === searchInput || 
    b.robloxUsername.toLowerCase() === rbxInfo.username.toLowerCase() ||
    b.robloxId.toString() === searchInput
  );

  if (blacklisted) {
    return res.status(403).json({ 
      error: 'Access Denied', 
      isBlacklisted: true, 
      reason: blacklisted.reason,
      bannedBy: blacklisted.bannedBy,
      bannedAt: blacklisted.bannedAt 
    });
  }

  // Find user in Whitelist
  let user = db.whitelistedUsers.find((u: any) => 
    u.robloxUsername.toLowerCase() === searchInput || 
    u.robloxUsername.toLowerCase() === rbxInfo.username.toLowerCase() ||
    u.robloxId.toString() === searchInput
  );

  if (!user) {
    // Self-register new user as PENDING AUTHORIZATION
    user = {
      id: 'u_' + Date.now(),
      robloxId: rbxInfo.userId,
      robloxUsername: rbxInfo.username,
      robloxDisplayName: rbxInfo.displayName,
      headshotUrl: rbxInfo.headshotUrl,
      rankId: db.ranks[db.ranks.length - 1].id,
      isAdmin: false,
      isOwner: false,
      isAuthorized: false, // PENDING!
      addedAt: new Date().toISOString(),
      addedBy: 'Roblox OAuth Self-Register',
      dutyStatus: 'off_duty',
      dutyMinutesTotal: 0,
      note: 'Roblox OAuth ile doğrulandı (Kayra00999TR onayı bekliyor)'
    };
    db.whitelistedUsers.push(user);
    saveDb(db);

    addAuditLog('Yeni Başvuru (Onay Bekliyor)', 'auth', user.robloxUsername, `${user.robloxUsername} hesabı doğrulandı, Kurucu (Kayra00999TR) onayı bekliyor.`, user.headshotUrl);

    return res.json({
      success: false,
      isPendingApproval: true,
      user,
      message: `Merhaba Sayın ${user.robloxUsername}! Roblox hesabınız başarıyla doğrulandı. Ancak web sitesine erişim sağlayabilmek için Kurucu (Kayra00999TR) tarafından onaylanmanız (Authorize) gerekmektedir.`
    });
  }

  // If user exists but is NOT authorized
  if (user.isAuthorized === false) {
    return res.json({
      success: false,
      isPendingApproval: true,
      user,
      message: `Roblox hesabınız (${user.robloxUsername}) doğrulandı! Ancak henüz Site Kurucusu (Kayra00999TR) tarafından onaylanmadınız. Yönetici panelinden onay verildikten sonra girebilirsiniz.`
    });
  }

  // Update Last Login & sync avatar
  user.lastLoginAt = new Date().toISOString();
  if (rbxInfo.headshotUrl) user.headshotUrl = rbxInfo.headshotUrl;
  saveDb(db);

  addAuditLog('Giriş Yapıldı', 'auth', user.robloxUsername, `Roblox kullanıcısı (${user.robloxUsername}) sisteme giriş yaptı.`, user.headshotUrl);

  const rank = db.ranks.find((r: any) => r.id === user.rankId) || db.ranks[db.ranks.length - 1];

  res.json({
    success: true,
    user,
    rank,
    isAdmin: user.isAdmin || user.isOwner || rank?.level >= 80,
    isOwner: !!user.isOwner
  });
});

// AUTH - Admin Login via Secret Key or Admin Account
app.post('/api/auth/login-admin', (req, res) => {
  const { adminKey, username } = req.body;
  const db = loadDb();

  if (adminKey === db.settings.adminSecretKey) {
    // Find or craft Admin user
    let user = db.whitelistedUsers.find((u: any) => u.isAdmin || u.robloxUsername.toLowerCase() === (username || '').toLowerCase());
    if (!user) {
      user = db.whitelistedUsers[0]; // fallback
    }
    const rank = db.ranks.find((r: any) => r.id === user.rankId) || db.ranks[0];

    addAuditLog('Admin Girişi Sağlandı', 'auth', user.robloxUsername, 'Yönetici şifresi ile tam yetkili admin oturumu açıldı.', user.headshotUrl);

    return res.json({
      success: true,
      user: { ...user, isAdmin: true },
      rank,
      isAdmin: true,
      authMethod: 'admin_key'
    });
  }

  res.status(401).json({ error: 'Geçersiz Admin Giriş Şifresi!' });
});

// USERS WHITELIST
app.get('/api/users', (req, res) => {
  const db = loadDb();
  res.json({ users: db.whitelistedUsers, ranks: db.ranks });
});

app.post('/api/users', async (req, res) => {
  const { robloxUsername, rankId, isAdmin, note, actorUsername } = req.body;
  if (!robloxUsername) {
    return res.status(400).json({ error: 'Roblox kullanıcı adı zorunludur.' });
  }

  const db = loadDb();
  const existing = db.whitelistedUsers.find((u: any) => u.robloxUsername.toLowerCase() === robloxUsername.trim().toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'Bu Roblox kullanıcısı zaten whitelist listesinde kayıtlı!' });
  }

  // Fetch real Roblox Info
  const rbxInfo = await fetchRobloxUserInfo(robloxUsername);

  const newUser = {
    id: 'u_' + Date.now(),
    robloxId: rbxInfo.userId,
    robloxUsername: rbxInfo.username,
    robloxDisplayName: rbxInfo.displayName,
    headshotUrl: rbxInfo.headshotUrl,
    rankId: rankId || db.ranks[db.ranks.length - 1].id,
    isAdmin: !!isAdmin,
    isOwner: false,
    isAuthorized: true, // Directly added by Admin
    addedAt: new Date().toISOString(),
    addedBy: actorUsername || 'Kayra00999TR',
    dutyStatus: 'off_duty',
    dutyMinutesTotal: 0,
    note: note || ''
  };

  db.whitelistedUsers.push(newUser);
  saveDb(db);

  addAuditLog('Kullanıcı Whitelist Yapıldı', 'user', actorUsername || 'Kayra00999TR', `${rbxInfo.username} (ID: ${rbxInfo.userId}) sisteme whitelisted üye olarak eklendi.`);

  res.json({ success: true, user: newUser });
});

// Authorize Pending User & Set Custom Password
app.put('/api/users/authorize/:id', (req, res) => {
  const db = loadDb();
  const user = db.whitelistedUsers.find((u: any) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'Başvuran kullanıcı bulunamadı.' });
  }

  const { rankId, isAdmin, password, actorUsername } = req.body;
  user.isAuthorized = true;
  if (password && password.trim()) {
    user.password = password.trim();
  } else if (!user.password) {
    user.password = '123456';
  }
  if (rankId) user.rankId = rankId;
  if (typeof isAdmin === 'boolean') user.isAdmin = isAdmin;
  user.note = `Kayra00999TR tarafından onaylandı. (Giriş Şifresi: ${user.password})`;

  saveDb(db);

  const assignedRank = db.ranks.find((r: any) => r.id === user.rankId)?.name || 'Üye';
  addAuditLog(
    'Kullanıcı Onaylandı & Şifre Belirlendi',
    'user',
    actorUsername || 'Kayra00999TR',
    `${user.robloxUsername} kullanıcısının başvurusu onaylandı, "${assignedRank}" rütbesi ve şifresi (${user.password}) atandı.`,
    user.headshotUrl
  );

  res.json({ success: true, user });
});

// Reject Pending User
app.delete('/api/users/reject/:id', (req, res) => {
  const db = loadDb();
  const user = db.whitelistedUsers.find((u: any) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  }

  if (user.isOwner || user.robloxUsername.toLowerCase() === 'kayra00999tr') {
    return res.status(403).json({ error: 'Site Kurucusu (Kayra00999TR) silinemez veya reddedilemez!' });
  }

  db.whitelistedUsers = db.whitelistedUsers.filter((u: any) => u.id !== req.params.id);
  saveDb(db);

  addAuditLog('Başvuru Reddedildi', 'user', req.query.actorUsername as string || 'Kayra00999TR', `${user.robloxUsername} kullanıcısının başvuru/whitelist kaydı silindi.`);

  res.json({ success: true });
});

app.put('/api/users/:id', (req, res) => {
  const db = loadDb();
  const index = db.whitelistedUsers.findIndex((u: any) => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  }

  if (db.whitelistedUsers[index].isOwner || db.whitelistedUsers[index].robloxUsername.toLowerCase() === 'kayra00999tr') {
    // Protect owner status
    req.body.rankId = 'rank_owner';
    req.body.isAdmin = true;
    req.body.isAuthorized = true;
    req.body.isOwner = true;
  }

  const prevRank = db.ranks.find((r: any) => r.id === db.whitelistedUsers[index].rankId)?.name;
  db.whitelistedUsers[index] = { ...db.whitelistedUsers[index], ...req.body };
  saveDb(db);

  const newRank = db.ranks.find((r: any) => r.id === db.whitelistedUsers[index].rankId)?.name;
  addAuditLog('Kullanıcı Rütbesi/Bilgisi Güncellendi', 'user', req.body.actorUsername || 'Admin', `${db.whitelistedUsers[index].robloxUsername} rütbesi: ${prevRank} -> ${newRank}`);

  res.json({ success: true, user: db.whitelistedUsers[index] });
});

app.delete('/api/users/:id', (req, res) => {
  const db = loadDb();
  const user = db.whitelistedUsers.find((u: any) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  }

  if (user.isOwner || user.robloxUsername.toLowerCase() === 'kayra00999tr') {
    return res.status(403).json({ error: 'Site Kurucusu (Kayra00999TR) silinemez!' });
  }

  db.whitelistedUsers = db.whitelistedUsers.filter((u: any) => u.id !== req.params.id);
  saveDb(db);

  addAuditLog('Kullanıcı Whitelistten Çıkarıldı', 'user', req.query.actorUsername as string || 'Admin', `${user.robloxUsername} sisteme erişim listesinden kaldırıldı.`);

  res.json({ success: true });
});

// RANKS MANAGEMENT
app.get('/api/ranks', (req, res) => {
  const db = loadDb();
  res.json(db.ranks);
});

app.post('/api/ranks', (req, res) => {
  const db = loadDb();
  const { name, level, color, badgeText, permissions, actorUsername } = req.body;

  const newRank = {
    id: 'rank_' + Date.now(),
    name: name || 'Yeni Rütbe',
    level: Number(level) || 10,
    color: color || '#3b82f6',
    badgeText: badgeText || 'RANK',
    permissions: permissions || {
      canCreateDecisions: false,
      canManageUsers: false,
      canManageRanks: false,
      canViewLogs: false,
      canManageBlacklist: false,
      canEditSettings: false,
      canLogDuty: true
    }
  };

  db.ranks.push(newRank);
  // Sort ranks by level descending
  db.ranks.sort((a: any, b: any) => b.level - a.level);
  saveDb(db);

  addAuditLog('Yeni Rütbe Oluşturuldu', 'rank', actorUsername || 'Admin', `"${newRank.name}" (Seviye: ${newRank.level}) rütbesi sisteme eklendi.`);

  res.json({ success: true, rank: newRank });
});

app.put('/api/ranks/:id', (req, res) => {
  const db = loadDb();
  const index = db.ranks.findIndex((r: any) => r.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Rütbe bulunamadı.' });
  }

  db.ranks[index] = { ...db.ranks[index], ...req.body };
  db.ranks.sort((a: any, b: any) => b.level - a.level);
  saveDb(db);

  addAuditLog('Rütbe Güncellendi', 'rank', req.body.actorUsername || 'Admin', `"${db.ranks[index].name}" rütbe izinleri/ayarları güncellendi.`);

  res.json({ success: true, rank: db.ranks[index] });
});

app.delete('/api/ranks/:id', (req, res) => {
  const db = loadDb();
  if (db.ranks.length <= 1) {
    return res.status(400).json({ error: 'Sistemde en az bir rütbe bulunmalıdır!' });
  }

  const rank = db.ranks.find((r: any) => r.id === req.params.id);
  db.ranks = db.ranks.filter((r: any) => r.id !== req.params.id);
  saveDb(db);

  addAuditLog('Rütbe Silindi', 'rank', req.query.actorUsername as string || 'Admin', `"${rank?.name}" rütbesi sistemden silindi.`);

  res.json({ success: true });
});

// DECISIONS / ANNOUNCEMENTS
app.get('/api/decisions', (req, res) => {
  const db = loadDb();
  res.json(db.decisions);
});

app.post('/api/decisions', (req, res) => {
  const { title, summary, content, category, authorUsername, authorHeadshot } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Başlık ve içerik alanları zorunludur.' });
  }

  const db = loadDb();
  const newDecision = {
    id: 'dec_' + Date.now(),
    title,
    summary: summary || title,
    content,
    category: category || 'directive',
    status: 'active',
    authorUsername: authorUsername || 'Admin',
    authorHeadshot: authorHeadshot || 'https://tr.rbxcdn.com/30day-avatar-headshot-builderman/150/150/AvatarHeadshot/Png',
    createdAt: new Date().toISOString(),
    acknowledgedBy: [authorUsername || 'Admin']
  };

  db.decisions = [newDecision, ...(db.decisions || [])];
  saveDb(db);

  addAuditLog('Yeni Karar/Duyuru Yayınlandı', 'decision', authorUsername || 'Admin', `"${title}" kararı/duyurusu yayınlandı.`, authorHeadshot);

  res.json({ success: true, decision: newDecision });
});

app.post('/api/decisions/:id/acknowledge', (req, res) => {
  const { robloxUsername } = req.body;
  if (!robloxUsername) {
    return res.status(400).json({ error: 'Kullanıcı adı zorunludur.' });
  }

  const db = loadDb();
  const decision = db.decisions.find((d: any) => d.id === req.params.id);
  if (!decision) {
    return res.status(404).json({ error: 'Karar/Duyuru bulunamadı.' });
  }

  if (!decision.acknowledgedBy.includes(robloxUsername)) {
    decision.acknowledgedBy.push(robloxUsername);
    saveDb(db);

    addAuditLog('Karar Okundu ve Onaylandı', 'decision', robloxUsername, `"${decision.title}" kararını okudu ve onayladı.`);
  }

  res.json({ success: true, decision });
});

app.delete('/api/decisions/:id', (req, res) => {
  const db = loadDb();
  const decision = db.decisions.find((d: any) => d.id === req.params.id);
  db.decisions = db.decisions.filter((d: any) => d.id !== req.params.id);
  saveDb(db);

  addAuditLog('Karar Silindi', 'decision', req.query.actorUsername as string || 'Admin', `"${decision?.title}" kararı kaldırıldı.`);

  res.json({ success: true });
});

// DUTY LOGS
app.get('/api/duty', (req, res) => {
  const db = loadDb();
  res.json(db.dutyLogs);
});

app.post('/api/duty', (req, res) => {
  const { robloxUsername, robloxId, headshotUrl, dutyType, durationMinutes, notes } = req.body;
  if (!robloxUsername || !durationMinutes) {
    return res.status(400).json({ error: 'Kullanıcı adı ve devriye süresi gereklidir.' });
  }

  const db = loadDb();
  const newDutyLog = {
    id: 'dt_' + Date.now(),
    robloxUsername,
    robloxId: Number(robloxId) || 0,
    headshotUrl: headshotUrl || 'https://tr.rbxcdn.com/30day-avatar-headshot-default/150/150/AvatarHeadshot/Png',
    dutyType: dutyType || 'patrol',
    durationMinutes: Number(durationMinutes) || 30,
    startTime: new Date(Date.now() - Number(durationMinutes) * 60000).toISOString(),
    endTime: new Date().toISOString(),
    notes: notes || 'Görevi tamamlandı.'
  };

  db.dutyLogs = [newDutyLog, ...(db.dutyLogs || [])];

  // Also update user dutyMinutesTotal
  const user = db.whitelistedUsers.find((u: any) => u.robloxUsername.toLowerCase() === robloxUsername.toLowerCase());
  if (user) {
    user.dutyMinutesTotal = (user.dutyMinutesTotal || 0) + Number(durationMinutes);
    user.dutyStatus = 'off_duty';
  }

  saveDb(db);

  addAuditLog('Görev Tutanagi Eklendi', 'duty', robloxUsername, `${robloxUsername}, ${durationMinutes} dakikalık ${dutyType} görev kaydı girdi.`, headshotUrl);

  res.json({ success: true, dutyLog: newDutyLog });
});

// AUDIT LOGS
app.get('/api/logs', (req, res) => {
  const db = loadDb();
  res.json(db.auditLogs);
});

// BLACKLIST / BAN SYSTEM
app.get('/api/blacklist', (req, res) => {
  const db = loadDb();
  res.json(db.blacklist);
});

app.post('/api/blacklist', async (req, res) => {
  const { robloxUsernameOrId, reason, bannedBy, severity } = req.body;
  if (!robloxUsernameOrId || !reason) {
    return res.status(400).json({ error: 'Kullanıcı ve yasaklama sebebi zorunludur.' });
  }

  const db = loadDb();
  const rbxInfo = await fetchRobloxUserInfo(robloxUsernameOrId);

  const newBan = {
    id: 'bl_' + Date.now(),
    robloxId: rbxInfo.userId,
    robloxUsername: rbxInfo.username,
    headshotUrl: rbxInfo.headshotUrl,
    reason,
    bannedBy: bannedBy || 'Admin',
    bannedAt: new Date().toISOString(),
    severity: severity || 'global'
  };

  db.blacklist = [newBan, ...(db.blacklist || [])];

  // Optionally remove from Whitelist or mark
  db.whitelistedUsers = db.whitelistedUsers.filter((u: any) => u.robloxUsername.toLowerCase() !== rbxInfo.username.toLowerCase());

  saveDb(db);

  addAuditLog('Kara Listeye Alındı (Ban)', 'blacklist', bannedBy || 'Admin', `${rbxInfo.username} (ID: ${rbxInfo.userId}) kara listeye eklendi. Sebep: ${reason}`);

  res.json({ success: true, ban: newBan });
});

app.delete('/api/blacklist/:id', (req, res) => {
  const db = loadDb();
  const ban = db.blacklist.find((b: any) => b.id === req.params.id);
  db.blacklist = db.blacklist.filter((b: any) => b.id !== req.params.id);
  saveDb(db);

  addAuditLog('Kara Listeden Çıkarıldı (Unban)', 'blacklist', req.query.actorUsername as string || 'Admin', `${ban?.robloxUsername} kara listeden çıkarıldı.`);

  res.json({ success: true });
});

// DATABASE EXPORT / IMPORT
app.get('/api/db/export', (req, res) => {
  const db = loadDb();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="bloxcommand_backup.json"');
  res.send(JSON.stringify(db, null, 2));
});

app.post('/api/db/import', (req, res) => {
  try {
    const importedData = req.body;
    if (!importedData.ranks || !importedData.whitelistedUsers) {
      return res.status(400).json({ error: 'Geçersiz veritabanı yedeği formatı!' });
    }
    saveDb(importedData);
    addAuditLog('Veritabanı Geri Yüklendi', 'settings', req.body.actorUsername || 'Admin', 'Sistem veritabanı dışarıdan yüklenen JSON yedek dosyası ile güncellendi.');
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: 'Yedek yükleme başarısız: ' + e.message });
  }
});

// Start Express and Vite server
async function startServer() {
  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BloxCommand server is active on http://0.0.0.0:${PORT}`);
  });
}

startServer();

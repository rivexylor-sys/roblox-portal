export type UserRole = 'admin' | 'user';

export interface Rank {
  id: string;
  name: string;
  level: number; // Higher number = higher authority e.g. 100 Owner, 10 Member
  color: string; // Tailwind color or hex
  badgeText?: string;
  permissions: {
    canCreateDecisions: boolean;
    canManageUsers: boolean;
    canManageRanks: boolean;
    canViewLogs: boolean;
    canManageBlacklist: boolean;
    canEditSettings: boolean;
    canLogDuty: boolean;
  };
}

export interface RobloxProfile {
  userId: number;
  username: string;
  displayName: string;
  headshotUrl: string;
  avatarUrl?: string;
  groupRankName?: string;
  groupRankRole?: number;
  isOnline?: boolean;
}

export interface WhitelistedUser {
  id: string;
  robloxId: number;
  robloxUsername: string;
  robloxDisplayName: string;
  headshotUrl: string;
  rankId: string;
  isAdmin: boolean;
  isOwner?: boolean;
  isAuthorized?: boolean;
  isVerified?: boolean;
  verificationCode?: string;
  password?: string;
  addedAt: string;
  addedBy: string;
  lastLoginAt?: string;
  dutyStatus: 'off_duty' | 'on_duty' | 'on_patrol' | 'busy';
  dutyMinutesTotal: number;
  note?: string;
}

export interface Decision {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: 'directive' | 'rule_change' | 'announcement' | 'promotion' | 'event';
  status: 'active' | 'under_review' | 'archived';
  authorUsername: string;
  authorHeadshot: string;
  createdAt: string;
  targetRankIds?: string[]; // Empty means all
  acknowledgedBy: string[]; // List of Roblox usernames who acknowledged
}

export interface DutyLog {
  id: string;
  robloxUsername: string;
  robloxId: number;
  headshotUrl: string;
  dutyType: 'patrol' | 'hosting' | 'training' | 'moderation' | 'general';
  durationMinutes: number;
  startTime: string;
  endTime: string;
  notes: string;
  verifiedByAdmin?: string;
}

export interface AuditLog {
  id: string;
  action: string;
  category: 'auth' | 'user' | 'rank' | 'decision' | 'duty' | 'blacklist' | 'settings';
  actorUsername: string;
  actorHeadshot?: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}

export interface BlacklistEntry {
  id: string;
  robloxId: number;
  robloxUsername: string;
  headshotUrl: string;
  reason: string;
  bannedBy: string;
  bannedAt: string;
  severity: 'global' | 'portal_only' | 'group_blacklisted';
}

export interface SystemSettings {
  groupName: string;
  groupId: string;
  groupBadgeUrl: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  globalAnnouncement: string;
  announcementActive: boolean;
  adminSecretKey: string;
  themeAccent: 'ruby' | 'emerald' | 'amber' | 'cyan' | 'violet';
}

export interface AuthState {
  isLoggedIn: boolean;
  user: WhitelistedUser | null;
  isAdmin: boolean;
  authMethod?: 'roblox' | 'admin_key';
}

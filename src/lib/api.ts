import {
  SystemSettings,
  WhitelistedUser,
  Rank,
  Decision,
  DutyLog,
  AuditLog,
  BlacklistEntry,
  RobloxProfile
} from '../types';

export async function fetchSettings(): Promise<SystemSettings> {
  const res = await fetch('/api/settings');
  return res.json();
}

export async function updateSettings(settings: Partial<SystemSettings>, updatedBy?: string): Promise<{ success: boolean; settings: SystemSettings }> {
  const res = await fetch('/api/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...settings, updatedBy })
  });
  return res.json();
}

export async function lookupRobloxUser(input: string): Promise<RobloxProfile> {
  const res = await fetch(`/api/roblox/user/${encodeURIComponent(input)}`);
  return res.json();
}

export async function syncAllRobloxUsers(actorUsername?: string): Promise<{ success: boolean; updatedCount: number; users: WhitelistedUser[] }> {
  const res = await fetch('/api/roblox/sync-all', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actorUsername })
  });
  return res.json();
}

export async function requestVerificationCode(username: string): Promise<{
  success?: boolean;
  verificationCode?: string;
  rbxInfo?: RobloxProfile;
  error?: string;
}> {
  const res = await fetch('/api/auth/request-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username })
  });
  return res.json();
}

export async function verifyRobloxBio(username: string, verificationCode: string): Promise<{
  success?: boolean;
  message?: string;
  error?: string;
  isAlreadyApproved?: boolean;
}> {
  const res = await fetch('/api/auth/verify-roblox', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, verificationCode })
  });
  return res.json();
}

export async function loginUserWithPassword(username: string, password: string): Promise<{
  success?: boolean;
  user?: WhitelistedUser;
  rank?: Rank;
  isAdmin?: boolean;
  isOwner?: boolean;
  isPendingApproval?: boolean;
  isBlacklisted?: boolean;
  reason?: string;
  bannedBy?: string;
  error?: string;
  message?: string;
}> {
  const res = await fetch('/api/auth/login-user', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return res.json();
}

export async function loginRoblox(usernameOrId: string, adminKey?: string): Promise<{
  success?: boolean;
  user?: WhitelistedUser;
  rank?: Rank;
  isAdmin?: boolean;
  isOwner?: boolean;
  isPendingApproval?: boolean;
  error?: string;
  isBlacklisted?: boolean;
  isWhitelisted?: boolean;
  reason?: string;
  bannedBy?: string;
  message?: string;
}> {
  const res = await fetch('/api/auth/login-roblox', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usernameOrId, adminKey })
  });
  return res.json();
}

export async function loginAdminKey(adminKey: string, username?: string): Promise<{
  success?: boolean;
  user?: WhitelistedUser;
  rank?: Rank;
  isAdmin?: boolean;
  error?: string;
}> {
  const res = await fetch('/api/auth/login-admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminKey, username })
  });
  return res.json();
}

export async function fetchUsers(): Promise<{ users: WhitelistedUser[]; ranks: Rank[] }> {
  const res = await fetch('/api/users');
  return res.json();
}

export async function addUserToWhitelist(payload: {
  robloxUsername: string;
  rankId: string;
  isAdmin?: boolean;
  note?: string;
  actorUsername?: string;
}): Promise<{ success?: boolean; user?: WhitelistedUser; error?: string }> {
  const res = await fetch('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function updateUserWhitelist(id: string, payload: Partial<WhitelistedUser> & { actorUsername?: string }): Promise<{ success?: boolean; user?: WhitelistedUser; error?: string }> {
  const res = await fetch(`/api/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function deleteUserWhitelist(id: string, actorUsername?: string): Promise<{ success: boolean }> {
  const res = await fetch(`/api/users/${id}?actorUsername=${encodeURIComponent(actorUsername || 'Admin')}`, {
    method: 'DELETE'
  });
  return res.json();
}

export async function fetchRanks(): Promise<Rank[]> {
  const res = await fetch('/api/ranks');
  return res.json();
}

export async function createRank(payload: Partial<Rank> & { actorUsername?: string }): Promise<{ success?: boolean; rank?: Rank; error?: string }> {
  const res = await fetch('/api/ranks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function updateRank(id: string, payload: Partial<Rank> & { actorUsername?: string }): Promise<{ success?: boolean; rank?: Rank; error?: string }> {
  const res = await fetch(`/api/ranks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function deleteRank(id: string, actorUsername?: string): Promise<{ success?: boolean; error?: string }> {
  const res = await fetch(`/api/ranks/${id}?actorUsername=${encodeURIComponent(actorUsername || 'Admin')}`, {
    method: 'DELETE'
  });
  return res.json();
}

export async function fetchDecisions(): Promise<Decision[]> {
  const res = await fetch('/api/decisions');
  return res.json();
}

export async function createDecision(payload: {
  title: string;
  summary?: string;
  content: string;
  category: 'directive' | 'rule_change' | 'announcement' | 'promotion' | 'event';
  authorUsername: string;
  authorHeadshot?: string;
}): Promise<{ success?: boolean; decision?: Decision; error?: string }> {
  const res = await fetch('/api/decisions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function acknowledgeDecision(decisionId: string, robloxUsername: string): Promise<{ success?: boolean; decision?: Decision }> {
  const res = await fetch(`/api/decisions/${decisionId}/acknowledge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ robloxUsername })
  });
  return res.json();
}

export async function deleteDecision(decisionId: string, actorUsername?: string): Promise<{ success: boolean }> {
  const res = await fetch(`/api/decisions/${decisionId}?actorUsername=${encodeURIComponent(actorUsername || 'Admin')}`, {
    method: 'DELETE'
  });
  return res.json();
}

export async function fetchDutyLogs(): Promise<DutyLog[]> {
  const res = await fetch('/api/duty');
  return res.json();
}

export async function createDutyLog(payload: {
  robloxUsername: string;
  robloxId?: number;
  headshotUrl?: string;
  dutyType: 'patrol' | 'hosting' | 'training' | 'moderation' | 'general';
  durationMinutes: number;
  notes?: string;
}): Promise<{ success?: boolean; dutyLog?: DutyLog; error?: string }> {
  const res = await fetch('/api/duty', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  const res = await fetch('/api/logs');
  return res.json();
}

export async function fetchBlacklist(): Promise<BlacklistEntry[]> {
  const res = await fetch('/api/blacklist');
  return res.json();
}

export async function addToBlacklist(payload: {
  robloxUsernameOrId: string;
  reason: string;
  bannedBy: string;
  severity?: 'global' | 'portal_only' | 'group_blacklisted';
}): Promise<{ success?: boolean; ban?: BlacklistEntry; error?: string }> {
  const res = await fetch('/api/blacklist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function removeFromBlacklist(id: string, actorUsername?: string): Promise<{ success: boolean }> {
  const res = await fetch(`/api/blacklist/${id}?actorUsername=${encodeURIComponent(actorUsername || 'Admin')}`, {
    method: 'DELETE'
  });
  return res.json();
}

export async function restoreDatabaseJson(jsonContent: any, actorUsername?: string): Promise<{ success?: boolean; error?: string }> {
  const res = await fetch('/api/db/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...jsonContent, actorUsername })
  });
  return res.json();
}

export async function authorizeUser(userId: string, payload: { rankId: string; isAdmin?: boolean; password?: string; actorUsername?: string }): Promise<{ success?: boolean; user?: WhitelistedUser; error?: string }> {
  const res = await fetch(`/api/users/authorize/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function rejectUser(userId: string, actorUsername?: string): Promise<{ success?: boolean; error?: string }> {
  const res = await fetch(`/api/users/reject/${userId}?actorUsername=${encodeURIComponent(actorUsername || 'Kayra00999TR')}`, {
    method: 'DELETE'
  });
  return res.json();
}

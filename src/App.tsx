import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar, TabType } from './components/Sidebar';
import { LoginModal } from './components/LoginModal';
import { LoginGate } from './components/LoginGate';
import { UserProfileModal } from './components/UserProfileModal';

import { DashboardTab } from './components/tabs/DashboardTab';
import { DecisionsTab } from './components/tabs/DecisionsTab';
import { UsersTab } from './components/tabs/UsersTab';
import { RanksTab } from './components/tabs/RanksTab';
import { DutyTab } from './components/tabs/DutyTab';
import { AuditLogsTab } from './components/tabs/AuditLogsTab';
import { BlacklistTab } from './components/tabs/BlacklistTab';
import { SettingsTab } from './components/tabs/SettingsTab';

import {
  fetchSettings,
  fetchUsers,
  fetchRanks,
  fetchDecisions,
  fetchDutyLogs,
  fetchAuditLogs,
  fetchBlacklist,
  updateSettings,
  syncAllRobloxUsers,
  addUserToWhitelist,
  updateUserWhitelist,
  deleteUserWhitelist,
  createRank,
  updateRank,
  deleteRank,
  createDecision,
  acknowledgeDecision,
  deleteDecision,
  createDutyLog,
  addToBlacklist,
  removeFromBlacklist,
  authorizeUser,
  rejectUser
} from './lib/api';

import {
  WhitelistedUser,
  Rank,
  Decision,
  DutyLog,
  AuditLog,
  BlacklistEntry,
  SystemSettings
} from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [inspectingUser, setInspectingUser] = useState<WhitelistedUser | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Auth State
  const [currentUser, setCurrentUser] = useState<WhitelistedUser | null>(null);
  const [currentRank, setCurrentRank] = useState<Rank | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // App Data State
  const [settings, setSettings] = useState<SystemSettings>({
    groupName: 'BloxCommand Vanguard',
    groupId: '1234567',
    groupBadgeUrl: '',
    maintenanceMode: false,
    maintenanceMessage: '',
    globalAnnouncement: '',
    announcementActive: false,
    adminSecretKey: 'admin123',
    themeAccent: 'ruby'
  });
  const [users, setUsers] = useState<WhitelistedUser[]>([]);
  const [ranks, setRanks] = useState<Rank[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [dutyLogs, setDutyLogs] = useState<DutyLog[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Load all initial data from Express Backend
  const loadAllData = async () => {
    try {
      setLoading(true);
      const [
        sData,
        uData,
        rData,
        dData,
        dtData,
        lData,
        bData
      ] = await Promise.all([
        fetchSettings(),
        fetchUsers(),
        fetchRanks(),
        fetchDecisions(),
        fetchDutyLogs(),
        fetchAuditLogs(),
        fetchBlacklist()
      ]);

      if (sData) setSettings(sData);
      if (uData?.users) setUsers(uData.users);
      if (rData) setRanks(rData);
      if (dData) setDecisions(dData);
      if (dtData) setDutyLogs(dtData);
      if (lData) setAuditLogs(lData);
      if (bData) setBlacklist(bData);
    } catch (err) {
      console.error('Data loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Handle Login
  const handleLoginSuccess = (user: WhitelistedUser, rank: Rank, adminFlag: boolean) => {
    setCurrentUser(user);
    setCurrentRank(rank);
    setIsAdmin(adminFlag);
    loadAllData(); // Refresh data state
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentRank(null);
    setIsAdmin(false);
  };

  // Sync Roblox Data
  const handleSyncRobloxData = async () => {
    setIsSyncing(true);
    try {
      const res = await syncAllRobloxUsers(currentUser?.robloxUsername || 'Admin');
      if (res.success && res.users) {
        setUsers(res.users);
      }
    } catch (e) {
      console.error('Sync error:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Toggle Duty
  const handleToggleDuty = async () => {
    if (!currentUser) {
      setIsLoginModalOpen(true);
      return;
    }

    const nextStatus =
      currentUser.dutyStatus === 'on_duty' || currentUser.dutyStatus === 'on_patrol'
        ? 'off_duty'
        : 'on_duty';

    try {
      const res = await updateUserWhitelist(currentUser.id, {
        dutyStatus: nextStatus,
        actorUsername: currentUser.robloxUsername
      });

      if (res.user) {
        setCurrentUser(res.user);
        setUsers((prev) => prev.map((u) => (u.id === res.user?.id ? res.user! : u)));
      }
    } catch (e) {
      console.error('Duty toggle error:', e);
    }
  };

  // Whitelist Actions
  const handleAddUser = async (data: any) => {
    const res = await addUserToWhitelist({
      ...data,
      actorUsername: currentUser?.robloxUsername || 'Admin'
    });
    if (res.error) throw new Error(res.error);
    await loadAllData();
  };

  const handleUpdateUser = async (id: string, data: any) => {
    const res = await updateUserWhitelist(id, {
      ...data,
      actorUsername: currentUser?.robloxUsername || 'Admin'
    });
    if (res.error) throw new Error(res.error);
    await loadAllData();
  };

  const handleDeleteUser = async (id: string) => {
    await deleteUserWhitelist(id, currentUser?.robloxUsername || 'Admin');
    await loadAllData();
  };

  const handleAuthorizeUser = async (id: string, rankId: string, isAdmin?: boolean, password?: string) => {
    const res = await authorizeUser(id, {
      rankId,
      isAdmin,
      password,
      actorUsername: currentUser?.robloxUsername || 'Kayra00999TR'
    });
    if (res.error) throw new Error(res.error);
    await loadAllData();
  };

  const handleRejectUser = async (id: string) => {
    const res = await rejectUser(id, currentUser?.robloxUsername || 'Kayra00999TR');
    if (res.error) throw new Error(res.error);
    await loadAllData();
  };

  // Rank Actions
  const handleCreateRank = async (data: any) => {
    await createRank({ ...data, actorUsername: currentUser?.robloxUsername || 'Admin' });
    await loadAllData();
  };

  const handleUpdateRank = async (id: string, data: any) => {
    await updateRank(id, { ...data, actorUsername: currentUser?.robloxUsername || 'Admin' });
    await loadAllData();
  };

  const handleDeleteRank = async (id: string) => {
    await deleteRank(id, currentUser?.robloxUsername || 'Admin');
    await loadAllData();
  };

  // Decision Actions
  const handleCreateDecision = async (data: any) => {
    if (!currentUser) return;
    await createDecision({
      ...data,
      authorUsername: currentUser.robloxUsername,
      authorHeadshot: currentUser.headshotUrl
    });
    await loadAllData();
  };

  const handleAcknowledgeDecision = async (decisionId: string) => {
    if (!currentUser) return;
    await acknowledgeDecision(decisionId, currentUser.robloxUsername);
    await loadAllData();
  };

  const handleDeleteDecision = async (decisionId: string) => {
    await deleteDecision(decisionId, currentUser?.robloxUsername || 'Admin');
    await loadAllData();
  };

  // Duty Log Actions
  const handleAddDutyLog = async (data: any) => {
    await createDutyLog(data);
    await loadAllData();
  };

  // Blacklist Actions
  const handleAddToBlacklist = async (data: any) => {
    await addToBlacklist(data);
    await loadAllData();
  };

  const handleRemoveFromBlacklist = async (id: string) => {
    await removeFromBlacklist(id, currentUser?.robloxUsername || 'Admin');
    await loadAllData();
  };

  // Settings Actions
  const handleUpdateSettings = async (newSettings: Partial<SystemSettings>) => {
    const res = await updateSettings(newSettings, currentUser?.robloxUsername || 'Admin');
    if (res.settings) {
      setSettings(res.settings);
    }
  };

  const unreadDecisionsCount = currentUser
    ? decisions.filter((d) => !d.acknowledgedBy?.includes(currentUser.robloxUsername)).length
    : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-red-500 selection:text-white antialiased">
      {/* Header Navbar */}
      <Navbar
        currentUser={currentUser}
        currentRank={currentRank}
        isAdmin={isAdmin}
        settings={settings}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onSyncData={handleSyncRobloxData}
        onToggleDuty={handleToggleDuty}
        isSyncing={isSyncing}
      />

      {/* STRICT LOGIN GATE BARRIER: If not logged in, block dashboard access completely */}
      {!currentUser ? (
        <LoginGate onLoginSuccess={handleLoginSuccess} settings={settings} />
      ) : (
        /* Main Body Layout with Sidebar (Only visible when logged in) */
        <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
          {/* Navigation Sidebar */}
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isAdmin={isAdmin}
            unreadDecisionsCount={unreadDecisionsCount}
          />

          {/* Content View Container */}
          <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-slate-400 font-mono">BloxCommand verileri yükleniyor...</p>
              </div>
            ) : (
              <>
                {activeTab === 'dashboard' && (
                  <DashboardTab
                    users={users}
                    ranks={ranks}
                    decisions={decisions}
                    dutyLogs={dutyLogs}
                    auditLogs={auditLogs}
                    blacklistCount={blacklist.length}
                    settings={settings}
                    currentUser={currentUser}
                    currentRank={currentRank}
                    onNavigateTab={setActiveTab}
                    onToggleDuty={handleToggleDuty}
                    onSelectUser={(u) => setInspectingUser(u)}
                  />
                )}

                {activeTab === 'decisions' && (
                  <DecisionsTab
                    decisions={decisions}
                    currentUser={currentUser}
                    currentRank={currentRank}
                    isAdmin={isAdmin}
                    onCreateDecision={handleCreateDecision}
                    onAcknowledgeDecision={handleAcknowledgeDecision}
                    onDeleteDecision={handleDeleteDecision}
                  />
                )}

                {activeTab === 'users' && (
                  <UsersTab
                    users={users}
                    ranks={ranks}
                    isAdmin={isAdmin}
                    currentUser={currentUser}
                    onAddUser={handleAddUser}
                    onUpdateUser={handleUpdateUser}
                    onDeleteUser={handleDeleteUser}
                    onAuthorizeUser={handleAuthorizeUser}
                    onRejectUser={handleRejectUser}
                    onSelectUser={(u) => setInspectingUser(u)}
                  />
                )}

                {activeTab === 'ranks' && (
                  <RanksTab
                    ranks={ranks}
                    isAdmin={isAdmin}
                    onCreateRank={handleCreateRank}
                    onUpdateRank={handleUpdateRank}
                    onDeleteRank={handleDeleteRank}
                  />
                )}

                {activeTab === 'duty' && (
                  <DutyTab
                    dutyLogs={dutyLogs}
                    users={users}
                    ranks={ranks}
                    currentUser={currentUser}
                    currentRank={currentRank}
                    onAddDutyLog={handleAddDutyLog}
                    onToggleDuty={handleToggleDuty}
                  />
                )}

                {activeTab === 'logs' && <AuditLogsTab logs={auditLogs} />}

                {activeTab === 'blacklist' && (
                  <BlacklistTab
                    blacklist={blacklist}
                    isAdmin={isAdmin}
                    currentUserUsername={currentUser?.robloxUsername}
                    onAddToBlacklist={handleAddToBlacklist}
                    onRemoveFromBlacklist={handleRemoveFromBlacklist}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsTab
                    settings={settings}
                    isAdmin={isAdmin}
                    currentUserUsername={currentUser?.robloxUsername}
                    onUpdateSettings={handleUpdateSettings}
                    onRefreshData={loadAllData}
                  />
                )}
              </>
            )}
          </main>
        </div>
      )}

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        adminSecretKeyHint={settings.adminSecretKey || 'admin123'}
      />

      {/* User Inspection Modal */}
      <UserProfileModal
        user={inspectingUser}
        ranks={ranks}
        decisions={decisions}
        dutyLogs={dutyLogs}
        onClose={() => setInspectingUser(null)}
      />
    </div>
  );
}

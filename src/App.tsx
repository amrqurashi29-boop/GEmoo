import { useEffect, useState } from 'react';
import { Mic, Moon, Sun } from 'lucide-react';
import { ActiveTab, NAV_ITEMS, TopNav } from './components/TopNav';
import { OverviewTopologyView } from './components/OverviewTopologyView';
import { FleetMatrixView } from './components/FleetMatrixView';
import { SwitchRoutingView } from './components/SwitchRoutingView';
import { AgentsConstitutionView } from './components/AgentsConstitutionView';
import { ConfigCenterView } from './components/ConfigCenterView';
import { AgentStudioView } from './components/AgentStudioView';
import { ThreeStudioView } from './components/ThreeStudioView';
import { LiveVoiceDrawer } from './components/LiveVoiceDrawer';
import {
  FleetContainer,
  InboxApprovalItem,
  INITIAL_CONTAINERS,
  INITIAL_INBOX_ITEMS,
  INITIAL_NETBIRD_PEERS,
  INITIAL_SWITCH_SLOTS,
  NetBirdPeer,
  RoutingMode,
  SwitchSlot,
  SYSTEM_IDENTITIES,
} from './data/aqSystemData';
import { INITIAL_CUSTOM_AGENTS } from './data/agentTemplates';
import { CustomAgentBlueprint } from './types/agentStudio';
import { GeneratorOptions } from './utils/configGenerators';

type OperationsSubTab = 'fleet' | 'switch' | 'agents';
type ProfileId = 'PROFILE-CORE' | 'PROFILE-PRODUCT' | 'PROFILE-X';

const PROFILES: ProfileId[] = ['PROFILE-CORE', 'PROFILE-PRODUCT', 'PROFILE-X'];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('studio');
  const [operationsSubTab, setOperationsSubTab] =
    useState<OperationsSubTab>('fleet');
  const [isDark, setIsDark] = useState<boolean>(true);

  // Voice & Custom Agent Studio State
  const [isVoiceOpen, setIsVoiceOpen] = useState<boolean>(false);
  const [customAgents, setCustomAgents] = useState<CustomAgentBlueprint[]>(
    INITIAL_CUSTOM_AGENTS
  );
  const [editingAgent, setEditingAgent] = useState<CustomAgentBlueprint | null>(
    null
  );

  // Core Architectural State
  const [activeProfile, setActiveProfile] = useState<ProfileId>('PROFILE-CORE');
  const [routingMode, setRoutingMode] = useState<RoutingMode>('hybrid');
  const [serverNetbirdIp, setServerNetbirdIp] = useState<string>('100.82.238.120');
  const [storageRoot, setStorageRoot] = useState<'A:\\AMR_CORE' | 'D:\\DockerData'>(
    'A:\\AMR_CORE'
  );

  // Fleet, NetBird, Switch Slots & Inbox Approval State
  const [containers, setContainers] = useState<FleetContainer[]>(INITIAL_CONTAINERS);
  const [peers, setPeers] = useState<NetBirdPeer[]>(INITIAL_NETBIRD_PEERS);
  const [switchSlots, setSwitchSlots] = useState<SwitchSlot[]>(INITIAL_SWITCH_SLOTS);
  const [inboxItems, setInboxItems] = useState<InboxApprovalItem[]>(INITIAL_INBOX_ITEMS);

  // Failover Simulation Flags
  const [internetAvailable, setInternetAvailable] = useState<boolean>(true);
  const [linuxHealthy, setLinuxHealthy] = useState<boolean>(true);
  const [simulatedRamPercent, setSimulatedRamPercent] = useState<number>(48);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Load persisted custom agents from backend API
  useEffect(() => {
    let cancelled = false;
    fetch('/api/agents')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { agents?: CustomAgentBlueprint[] } | null) => {
        if (!cancelled && data && Array.isArray(data.agents) && data.agents.length > 0) {
          setCustomAgents(data.agents);
        }
      })
      .catch(() => {
        // Keep bundled INITIAL_CUSTOM_AGENTS fallback if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCycleProfile = () => {
    const idx = PROFILES.indexOf(activeProfile);
    setActiveProfile(PROFILES[(idx + 1) % PROFILES.length]);
  };

  const handleSaveAgent = async (agentDraft: Partial<CustomAgentBlueprint>) => {
    const resp = await fetch('/api/agents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(agentDraft),
    });
    if (resp.ok) {
      const data = (await resp.json()) as { agents?: CustomAgentBlueprint[] };
      if (Array.isArray(data.agents)) {
        setCustomAgents(data.agents);
        return;
      }
    }
    const fallbackAgent: CustomAgentBlueprint = {
      id: agentDraft.id || `ag-${Date.now()}`,
      name: agentDraft.name || `AQ-Custom/Agent-${customAgents.length + 1}`,
      titleAr: agentDraft.titleAr || 'وكيل مخصص',
      category: agentDraft.category || 'automation',
      goalAr: agentDraft.goalAr || '',
      brainTier: agentDraft.brainTier || 'cloud_gemini',
      targetNode: agentDraft.targetNode || 'auto_hybrid',
      connectors: agentDraft.connectors || [],
      skills: agentDraft.skills || [],
      humanApproval: agentDraft.humanApproval || 'always_ask',
      autoBootstrap: Boolean(agentDraft.autoBootstrap),
      outputTarget: agentDraft.outputTarget || 'DataBox/07-results',
      createdAt: new Date().toISOString(),
      isTemplate: false,
    };
    setCustomAgents((prev) => {
      const exists = prev.some((a) => a.id === fallbackAgent.id);
      return exists
        ? prev.map((a) => (a.id === fallbackAgent.id ? fallbackAgent : a))
        : [fallbackAgent, ...prev];
    });
  };

  const handleDeleteAgent = async (id: string) => {
    const resp = await fetch(`/api/agents/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (resp.ok) {
      const data = (await resp.json()) as { agents?: CustomAgentBlueprint[] };
      if (Array.isArray(data.agents)) {
        setCustomAgents(data.agents);
        return;
      }
    }
    setCustomAgents((prev) => prev.filter((a) => a.id !== id));
  };

  // Fleet handlers
  const handleToggleContainer = (code: string) => {
    setContainers((prev) =>
      prev.map((c) => (c.code === code ? { ...c, active: !c.active } : c))
    );
  };

  const handleApplyPreset = (preset: 'zero' | 'baseline' | 'bridge') => {
    setContainers((prev) =>
      prev.map((c) => {
        if (preset === 'zero') {
          return { ...c, active: false };
        }
        if (preset === 'baseline') {
          return { ...c, active: c.code === 'A-101' || c.code === 'A-111' };
        }
        const bridgeCodes = new Set([
          'A-101',
          'A-102',
          'A-103',
          'A-104',
          'A-107',
          'A-114',
          'A-115',
        ]);
        return { ...c, active: bridgeCodes.has(c.code) };
      })
    );
  };

  // NetBird peer cleanup handlers
  const handleCleanDuplicates = () => {
    setPeers((prev) => prev.filter((p) => !p.isDuplicate));
  };

  const handleRestoreAllPeers = () => {
    setPeers(INITIAL_NETBIRD_PEERS);
  };

  const handleChangePeerGroup = (
    peerId: string,
    nodeGroup: NetBirdPeer['nodeGroup']
  ) => {
    setPeers((prev) =>
      prev.map((p) => (p.id === peerId ? { ...p, nodeGroup } : p))
    );
  };

  const handleToggleRemovePeer = (peerId: string) => {
    setPeers((prev) => prev.filter((p) => p.id !== peerId || p.keepPrimary));
  };

  // Switch slots handlers
  const handleCycleSlotState = (slotId: string) => {
    setSwitchSlots((prev) =>
      prev.map((s) => {
        if (s.id !== slotId) return s;
        const nextState: SwitchSlot['state'] =
          s.state === 'ACTIVE'
            ? 'STANDBY'
            : s.state === 'STANDBY'
              ? 'DISABLED'
              : 'ACTIVE';
        return { ...s, state: nextState };
      })
    );
  };

  const handleDecideInboxItem = (
    id: string,
    decision: 'approved' | 'rejected'
  ) => {
    setInboxItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: decision } : item))
    );
  };

  const handleNavigateFromOverview = (
    target: 'fleet' | 'switch' | 'agents' | 'configs' | 'studio' | 'three'
  ) => {
    if (target === 'fleet' || target === 'switch' || target === 'agents') {
      setOperationsSubTab(target);
      setActiveTab('operations');
    } else {
      setActiveTab(target);
    }
  };

  const generatorOptions: GeneratorOptions = {
    activeProfile,
    routingMode,
    serverNetbirdIp,
    storageRoot,
    containers,
    switchSlots,
    peers,
    internetAvailable,
    linuxHealthy,
    simulatedRamPercent,
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      {/* Top 64px System Header */}
      <TopNav
        activeTab={activeTab}
        activeProfile={activeProfile}
        onSelectTab={setActiveTab}
        onCycleProfile={handleCycleProfile}
        onExportBundle={() => setActiveTab('configs')}
      />

      {/* Mobile utility bar (Profile + Voice + Theme) */}
      <div className="lg:hidden border-b border-[var(--ink-faint)] bg-[var(--bg)] px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono text-[11px] text-[var(--ink-muted)]" dir="ltr">
          NetBird: {serverNetbirdIp}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsVoiceOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--accent)] text-[var(--accent)] rounded-[2px] whitespace-nowrap"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>صوت حي</span>
          </button>
          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--ink-faint)] text-[var(--ink-soft)] rounded-[2px] whitespace-nowrap"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
          </button>
        </div>
      </div>

      {/* Variation 2 Workbench Body: Meta-Nav Sidebar + Main Stage (+ Side Panel in Studio) */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row lg:overflow-hidden">
        {/* Desktop Meta-Nav Sidebar (Start column in RTL) */}
        <aside className="hidden lg:flex lg:w-[272px] shrink-0 flex-col border-l border-[var(--ink-faint)] bg-[var(--bg)] p-6 overflow-y-auto gap-8">
          <div>
            <span className="v2-label block mb-2">القائمة الرئيسية</span>
            <nav aria-label="التنقل الرئيسي" className="flex flex-col">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-right py-3 text-[13.5px] border-b transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] ${
                      isActive
                        ? 'text-[var(--ink)] font-semibold border-[var(--accent)]'
                        : 'text-[var(--ink-muted)] border-transparent hover:text-[var(--ink)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2.5">
            <span className="v2-label block">البروفايل النشط</span>
            <div className="grid gap-1.5">
              {PROFILES.map((prof) => {
                const selected = activeProfile === prof;
                return (
                  <button
                    key={prof}
                    type="button"
                    dir="ltr"
                    onClick={() => setActiveProfile(prof)}
                    className={`w-full text-left px-3 py-2 font-mono text-[11px] border rounded-[2px] transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)] font-semibold'
                        : 'border-[var(--ink-faint)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {prof}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="v2-label block">الأوامر الصوتية</span>
            <button
              type="button"
              onClick={() => setIsVoiceOpen(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white rounded-[2px] transition-colors whitespace-nowrap"
            >
              <Mic className="w-3.5 h-3.5 shrink-0" />
              <span>مساعد الصوت الحي (Live)</span>
            </button>
          </div>

          <div className="mt-auto pt-6 border-t border-[var(--ink-faint)] space-y-3">
            <div>
              <span className="v2-label block mb-1">الحالة التشغيلية</span>
              <div className="font-mono text-xs text-[var(--ink-muted)] tabular-nums" dir="ltr">
                NetBird: {serverNetbirdIp}
              </div>
              <div className="font-mono text-[11px] text-[var(--ink-muted)] mt-1 tabular-nums">
                الحاويات النشطة: {containers.filter((c) => c.active).length} / {containers.length}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium border border-[var(--ink-faint)] text-[var(--ink)] hover:border-[var(--ink)] bg-transparent rounded-[2px] transition-colors whitespace-nowrap"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>الوضع الفاتح</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>الوضع الداكن</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Active View Area */}
        {activeTab === 'studio' ? (
          <AgentStudioView
            agents={customAgents}
            onSaveAgent={handleSaveAgent}
            onDeleteAgent={handleDeleteAgent}
            onOpenVoiceDrawer={() => setIsVoiceOpen(true)}
            onOpen3DStudio={() => setActiveTab('three')}
            editingAgent={editingAgent}
            onClearEditingAgent={() => setEditingAgent(null)}
          />
        ) : (
          <main className="flex-1 min-w-0 min-h-0 overflow-y-auto v2-stage-glow p-5 sm:p-8">
            <div className="max-w-[1260px] mx-auto">
              {activeTab === 'three' && (
                <ThreeStudioView
                  agents={customAgents}
                  onSelectAgentForEdit={(agent) => {
                    setEditingAgent(agent);
                    setActiveTab('studio');
                  }}
                />
              )}

              {activeTab === 'overview' && (
                <OverviewTopologyView
                  peers={peers}
                  onCleanDuplicates={handleCleanDuplicates}
                  onRestoreAllPeers={handleRestoreAllPeers}
                  onChangePeerGroup={handleChangePeerGroup}
                  onToggleRemovePeer={handleToggleRemovePeer}
                  serverNetbirdIp={serverNetbirdIp}
                  onNavigateTab={handleNavigateFromOverview}
                />
              )}

              {activeTab === 'operations' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--ink-faint)] bg-[var(--surface)] px-6 py-4 rounded-[2px]">
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink)]">
                        وحدة التشغيل الميداني والحوكمة
                      </h2>
                      <p className="text-xs text-[var(--ink-muted)] mt-1">
                        التحكم بمصفوفة الحاويات A-101..A-116، السويتشات، والدستور التشغيلي
                      </p>
                    </div>
                    <div className="flex items-center gap-1 border border-[var(--ink-faint)] p-1 bg-[var(--bg)] text-xs rounded-[2px]">
                      {(
                        [
                          { id: 'fleet', label: 'الأسطول والذاكرة' },
                          { id: 'switch', label: 'السويتش والمسارات' },
                          { id: 'agents', label: 'الوكلاء والدستور' },
                        ] as const
                      ).map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setOperationsSubTab(sub.id)}
                          className={`px-3 py-1.5 font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                            operationsSubTab === sub.id
                              ? 'bg-[var(--accent)] text-white'
                              : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {operationsSubTab === 'fleet' && (
                    <FleetMatrixView
                      containers={containers}
                      onToggleContainer={handleToggleContainer}
                      onApplyPreset={handleApplyPreset}
                    />
                  )}

                  {operationsSubTab === 'switch' && (
                    <SwitchRoutingView
                      routingMode={routingMode}
                      onChangeRoutingMode={setRoutingMode}
                      switchSlots={switchSlots}
                      onCycleSlotState={handleCycleSlotState}
                      internetAvailable={internetAvailable}
                      onToggleInternet={() => setInternetAvailable((v) => !v)}
                      linuxHealthy={linuxHealthy}
                      onToggleLinuxHealthy={() => setLinuxHealthy((v) => !v)}
                      simulatedRamPercent={simulatedRamPercent}
                      onChangeSimulatedRam={setSimulatedRamPercent}
                      generatorOptions={generatorOptions}
                    />
                  )}

                  {operationsSubTab === 'agents' && (
                    <AgentsConstitutionView
                      activeProfile={activeProfile}
                      onChangeProfile={setActiveProfile}
                      inboxItems={inboxItems}
                      onDecideInboxItem={handleDecideInboxItem}
                    />
                  )}
                </div>
              )}

              {activeTab === 'configs' && (
                <ConfigCenterView
                  generatorOptions={generatorOptions}
                  onChangeServerIp={setServerNetbirdIp}
                  onChangeStorageRoot={setStorageRoot}
                  onChangeProfile={setActiveProfile}
                />
              )}
            </div>
          </main>
        )}
      </div>

      <LiveVoiceDrawer
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
      />

      {/* Variation 2 Compact System Footer */}
      <footer className="shrink-0 border-t border-[var(--ink-faint)] bg-[var(--bg)] px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-[var(--ink-muted)]">
        <span dir="ltr">AQ UNIFIED ENGINE HG / SSOT</span>
        <span dir="ltr">{SYSTEM_IDENTITIES.telegramBot}</span>
        <span dir="ltr">NODE_ID: {serverNetbirdIp}</span>
      </footer>
    </div>
  );
}

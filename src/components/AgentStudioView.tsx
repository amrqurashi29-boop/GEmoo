import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Layers,
  Mic,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  AGENT_SKILLS_LIBRARY,
  BRAIN_TIERS,
  CATEGORY_META,
  ECOSYSTEM_CONNECTORS,
  TARGET_NODES,
} from '../data/agentTemplates';
import {
  AgentCategory,
  ArchitectAssistResponse,
  BrainTierId,
  CustomAgentBlueprint,
  TargetNodeId,
} from '../types/agentStudio';

interface AgentStudioViewProps {
  agents: CustomAgentBlueprint[];
  onSaveAgent: (agent: Partial<CustomAgentBlueprint>) => Promise<void>;
  onDeleteAgent: (id: string) => Promise<void>;
  onOpenVoiceDrawer: () => void;
  onOpen3DStudio: () => void;
  editingAgent: CustomAgentBlueprint | null;
  onClearEditingAgent: () => void;
}

const EXAMPLE_PROMPTS = [
  'أريد وكيلاً يبني لي موقع عرض مشاريع معمارية ويربط نماذج التواصل مع Google Sheets وتنبيهات Telegram تلقائياً.',
  'صمّم قالب ربط تلقائي بمجرد تثبيته على اللابتوب يتصل بـ Google Drive و Microsoft 365 و GitHub عبر NetBird.',
  'أريد وكيل بحث وتطوير يبحث في الويب عن أحدث خوادم MCP لـ Notion و AFFiNE ويجهزها في Qdrant.',
];

function compileAgentYaml(agent: {
  name: string;
  titleAr: string;
  category: AgentCategory;
  goalAr: string;
  brainTier: BrainTierId;
  targetNode: TargetNodeId;
  connectors: string[];
  skills: string[];
  humanApproval: 'always_ask' | 'auto_read_only';
  autoBootstrap: boolean;
  outputTarget: string;
}): string {
  const connectorDefs = ECOSYSTEM_CONNECTORS.filter((c) =>
    agent.connectors.includes(c.id)
  );
  const skillDefs = AGENT_SKILLS_LIBRARY.filter((s) => agent.skills.includes(s.id));

  return `name: ${agent.name}
title_ar: "${agent.titleAr}"
category: ${agent.category}
brain_tier: ${agent.brainTier} (${BRAIN_TIERS[agent.brainTier].model})
target_node: ${agent.targetNode}
auto_bootstrap_on_install: ${agent.autoBootstrap}
approval_policy: ${agent.humanApproval}
output_target: "${agent.outputTarget}"
system: >
  ${agent.goalAr}
skills:
${skillDefs.map((s) => `  - ${s.code} # ${s.nameAr}`).join('\n') || '  - none'}
mcp_and_connectors:
${
  connectorDefs
    .map(
      (c) => `  - id: ${c.id}
    protocol: ${c.protocol}
    endpoint: "${c.mcpPackageOrEndpoint}"`
    )
    .join('\n') || '  []'
}
`;
}

export const AgentStudioView: React.FC<AgentStudioViewProps> = ({
  agents,
  onSaveAgent,
  onDeleteAgent,
  onOpenVoiceDrawer,
  onOpen3DStudio,
  editingAgent,
  onClearEditingAgent,
}) => {
  const [assistPrompt, setAssistPrompt] = useState('');
  const [assistLoading, setAssistLoading] = useState(false);
  const [assistError, setAssistError] = useState('');
  const [assistResult, setAssistResult] = useState<ArchitectAssistResponse | null>(
    null
  );

  const [draftId, setDraftId] = useState<string | undefined>(editingAgent?.id);
  const [name, setName] = useState(
    editingAgent?.name || 'AQ-Custom/ArchitecturalBuilder'
  );
  const [titleAr, setTitleAr] = useState(
    editingAgent?.titleAr || 'وكيل معماري مخصص جديد'
  );
  const [category, setCategory] = useState<AgentCategory>(
    editingAgent?.category || 'app_builder'
  );
  const [goalAr, setGoalAr] = useState(
    editingAgent?.goalAr ||
      'تصميم واجهات وتطبيقات متكاملة وربطها أوتوماتيكياً بأدوات Google و Microsoft بدون تعقيد برمجي.'
  );
  const [brainTier, setBrainTier] = useState<BrainTierId>(
    editingAgent?.brainTier || 'cloud_gemini'
  );
  const [targetNode, setTargetNode] = useState<TargetNodeId>(
    editingAgent?.targetNode || 'auto_hybrid'
  );
  const [connectors, setConnectors] = useState<string[]>(
    editingAgent?.connectors || [
      'google-search-grounding',
      'google-drive-ssot',
      'n8n-orchestrator-mcp',
    ]
  );
  const [skills, setSkills] = useState<string[]>(
    editingAgent?.skills || ['skill-ui-architect', 'skill-auto-bootstrap']
  );
  const [humanApproval, setHumanApproval] = useState<
    'always_ask' | 'auto_read_only'
  >(editingAgent?.humanApproval || 'always_ask');
  const [autoBootstrap, setAutoBootstrap] = useState<boolean>(
    editingAgent?.autoBootstrap ?? true
  );
  const [outputTarget, setOutputTarget] = useState<string>(
    editingAgent?.outputTarget || 'Hostinger / GitHub + DataBox/07-results'
  );
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedYaml, setCopiedYaml] = useState(false);
  const [ecosystemFilter, setEcosystemFilter] = useState<
    'all' | 'google' | 'microsoft' | 'dev_mcp' | 'local_system'
  >('all');

  const loadIntoBuilder = (ag: Partial<CustomAgentBlueprint>) => {
    setDraftId(ag.id);
    if (ag.name) setName(ag.name);
    if (ag.titleAr) setTitleAr(ag.titleAr);
    if (ag.category) setCategory(ag.category);
    if (ag.goalAr) setGoalAr(ag.goalAr);
    if (ag.brainTier) setBrainTier(ag.brainTier);
    if (ag.targetNode) setTargetNode(ag.targetNode);
    if (Array.isArray(ag.connectors)) setConnectors(ag.connectors);
    if (Array.isArray(ag.skills)) setSkills(ag.skills);
    if (ag.humanApproval) setHumanApproval(ag.humanApproval);
    if (typeof ag.autoBootstrap === 'boolean') setAutoBootstrap(ag.autoBootstrap);
    if (ag.outputTarget) setOutputTarget(ag.outputTarget);
  };

  React.useEffect(() => {
    if (editingAgent) {
      loadIntoBuilder(editingAgent);
    }
  }, [editingAgent]);

  const handleRunArchitectAssist = async () => {
    if (!assistPrompt.trim()) return;
    setAssistLoading(true);
    setAssistError('');
    try {
      const resp = await fetch('/api/architect/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: assistPrompt }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'تعذر الحصول على استجابة المساعد المعماري.');
      }
      setAssistResult(data as ArchitectAssistResponse);
    } catch (err: unknown) {
      setAssistError(
        err instanceof Error ? err.message : 'حدث خطأ أثناء الاتصال بمحرك Gemini.'
      );
    } finally {
      setAssistLoading(false);
    }
  };

  const toggleConnector = (id: string) => {
    setConnectors((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSkill = (id: string) => {
    setSkills((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveAgent({
        id: draftId,
        name,
        titleAr,
        category,
        goalAr,
        brainTier,
        targetNode,
        connectors,
        skills,
        humanApproval,
        autoBootstrap,
        outputTarget,
      });
      setSaveSuccess(true);
      onClearEditingAgent();
      setTimeout(() => setSaveSuccess(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const compiledYaml = useMemo(
    () =>
      compileAgentYaml({
        name,
        titleAr,
        category,
        goalAr,
        brainTier,
        targetNode,
        connectors,
        skills,
        humanApproval,
        autoBootstrap,
        outputTarget,
      }),
    [
      name,
      titleAr,
      category,
      goalAr,
      brainTier,
      targetNode,
      connectors,
      skills,
      humanApproval,
      autoBootstrap,
      outputTarget,
    ]
  );

  const handleCopyYaml = async () => {
    try {
      await navigator.clipboard.writeText(compiledYaml);
      setCopiedYaml(true);
      setTimeout(() => setCopiedYaml(false), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const filteredConnectors = ECOSYSTEM_CONNECTORS.filter((c) =>
    ecosystemFilter === 'all' ? true : c.ecosystem === ecosystemFilter
  );

  return (
    <div className="flex-1 min-w-0 min-h-0 flex flex-col lg:flex-row lg:overflow-hidden">
      {/* Center Main Stage (Column 2 of Variation 2) */}
      <main className="flex-1 min-w-0 overflow-y-auto v2-stage-glow p-6 sm:p-8 lg:p-10 space-y-10">
        {/* Hero / AI Architect Prompt */}
        <section className="space-y-5">
          <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-[var(--accent)]">
                <span>استوديو التصميم المعماري 360</span>
                <span aria-hidden="true">·</span>
                <span>Google Search Grounding</span>
              </div>
              <h1 className="font-display text-3xl sm:text-[2.35rem] font-extrabold text-[var(--ink)] leading-[1.15] [text-wrap:balance]">
                استوديو تصميم الوكلاء والقوالب والربط التلقائي
              </h1>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-xl">
                صف ما تريد بناءه (موقع، تطبيق، أو أتمتة بين Google و Microsoft)، وسيقوم المحرك بالبحث عن أحدث موصلات MCP وتجهيز قالب الوكيل كاملاً دون كتابة كود.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenVoiceDrawer}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[var(--ink-faint)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <Mic className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>تحدث صوتياً (Live)</span>
              </button>
              <button
                type="button"
                onClick={onOpen3DStudio}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[var(--ink-faint)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>معاينة الشبكة 3D</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={assistPrompt}
                onChange={(e) => setAssistPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRunArchitectAssist();
                }}
                placeholder="مثال: صمّم لي وكيلاً يبني موقع عرض معماري ويربطه بـ Google Sheets وتليجرام..."
                aria-label="وصف الوكيل المطلوب"
                className="v2-input flex-1 !bg-[var(--surface)] py-3 text-sm placeholder:text-[var(--ink-muted)]"
              />
              <button
                type="button"
                onClick={handleRunArchitectAssist}
                disabled={assistLoading}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-[2px] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>{assistLoading ? 'جاري البحث والتصميم...' : 'تصميم وبحث حي'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">أفكار سريعة:</span>
              {EXAMPLE_PROMPTS.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setAssistPrompt(ex)}
                  className="text-right px-2.5 py-1 border border-[var(--ink-faint)] bg-[var(--surface)] text-[var(--ink-soft)] hover:border-[var(--accent)] hover:text-[var(--ink)] rounded-[2px] transition-colors"
                >
                  {ex.slice(0, 48)}...
                </button>
              ))}
            </div>

            {assistError && (
              <div className="p-3 border border-rose-700/70 bg-rose-950/30 text-xs text-rose-300 rounded-[2px]">
                {assistError}
              </div>
            )}

            {assistResult && (
              <div className="p-5 border border-[var(--ink-faint)] bg-[var(--surface)] rounded-[2px] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent)]">
                    <Sparkles className="w-4 h-4" />
                    <span>المخطط المقترح (مدعوم ببحث جوجل الحي)</span>
                  </div>
                  {assistResult.suggestedBlueprint && (
                    <button
                      type="button"
                      onClick={() =>
                        loadIntoBuilder({
                          ...assistResult.suggestedBlueprint,
                          id: undefined,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-[2px] whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>تعبئة القالب في المصمم أدناه</span>
                    </button>
                  )}
                </div>

                <div className="text-sm text-[var(--ink-soft)] whitespace-pre-wrap leading-relaxed">
                  {assistResult.answerMarkdown}
                </div>

                {assistResult.sources.length > 0 && (
                  <div className="pt-3 border-t border-[var(--ink-faint)] space-y-1.5">
                    <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                      مصادر البحث الموثقة:
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {assistResult.sources.slice(0, 6).map((src, idx) => (
                        <a
                          key={`${src.uri}-${idx}`}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline"
                        >
                          <span>{src.title}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Architectural Agent Spec Form */}
        <section className="space-y-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--ink-faint)] pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
                {draftId ? 'تعديل توصيف الوكيل المحدد' : 'توصيف الوكيل المعماري'}
              </h2>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                اختر العقل، عقدة التنفيذ، والموصلات لتحديث توصيف YAML تلقائياً.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {draftId && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftId(undefined);
                    onClearEditingAgent();
                  }}
                  className="font-mono text-xs text-[var(--accent)] hover:underline whitespace-nowrap"
                >
                  + إنشاء وكيل جديد
                </button>
              )}
              <span className="v2-label" dir="ltr">
                {BRAIN_TIERS[brainTier].model}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="block">
              <span className="v2-label block mb-2">اسم الوكيل</span>
              <input
                type="text"
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                className="v2-input"
              />
            </label>

            <label className="block">
              <span className="v2-label block mb-2">المعرف التقني</span>
              <input
                type="text"
                dir="ltr"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="v2-input font-mono text-xs"
              />
            </label>

            <label className="block">
              <span className="v2-label block mb-2">العقل التشغيلي</span>
              <select
                value={brainTier}
                onChange={(e) => setBrainTier(e.target.value as BrainTierId)}
                className="v2-input"
              >
                {(Object.keys(BRAIN_TIERS) as BrainTierId[]).map((bt) => (
                  <option key={bt} value={bt}>
                    {BRAIN_TIERS[bt].labelAr} ({BRAIN_TIERS[bt].model})
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="v2-label block mb-2">عقدة التنفيذ</span>
              <select
                value={targetNode}
                onChange={(e) => setTargetNode(e.target.value as TargetNodeId)}
                className="v2-input"
              >
                {(Object.keys(TARGET_NODES) as TargetNodeId[]).map((tn) => (
                  <option key={tn} value={tn}>
                    {TARGET_NODES[tn].labelAr}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="v2-label block mb-2">فئة القالب / المجموعة</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AgentCategory)}
                className="v2-input"
              >
                {(Object.keys(CATEGORY_META) as AgentCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_META[cat].labelAr}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="v2-label block mb-2">وجهة المخرجات / النشر</span>
              <input
                type="text"
                value={outputTarget}
                onChange={(e) => setOutputTarget(e.target.value)}
                className="v2-input"
              />
            </label>
          </div>

          <label className="block">
            <span className="v2-label block mb-2">الوصف المعماري والهدف المطلوب من الوكيل</span>
            <textarea
              rows={2}
              value={goalAr}
              onChange={(e) => setGoalAr(e.target.value)}
              className="v2-input"
            />
          </label>

          {/* Auto-Bootstrap & Human Gate Options */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 border border-[var(--ink-faint)] bg-[var(--surface)] rounded-[2px] text-xs">
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={autoBootstrap}
                onChange={(e) => setAutoBootstrap(e.target.checked)}
                className="accent-amber-600"
              />
              <span className="font-medium text-[var(--ink)]">
                توسع وربط تلقائي عند التثبيت على أي جهاز جديد (Auto-Bootstrap)
              </span>
            </label>

            <select
              aria-label="سياسة الاستئذان"
              value={humanApproval}
              onChange={(e) =>
                setHumanApproval(e.target.value as 'always_ask' | 'auto_read_only')
              }
              className="px-3 py-1.5 border border-[var(--ink-faint)] bg-[var(--card)] text-[var(--ink)] text-xs rounded-[2px]"
            >
              <option value="always_ask">فرامل بشرية: استئذان دائم (always_ask)</option>
              <option value="auto_read_only">تلقائي في القراءة فقط (Read-Only)</option>
            </select>
          </div>

          {/* Active Connectors Grid */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="v2-label">
                الموصلات النشطة ({connectors.length} مختارة)
              </span>
              <div className="flex flex-wrap items-center gap-1 border border-[var(--ink-faint)] p-0.5 bg-[var(--surface)] text-[11px] rounded-[2px]">
                {(
                  [
                    { id: 'all', label: 'الكل' },
                    { id: 'google', label: 'Google' },
                    { id: 'microsoft', label: 'Microsoft' },
                    { id: 'dev_mcp', label: 'Dev & Web' },
                    { id: 'local_system', label: 'النظام المحلي' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setEcosystemFilter(f.id)}
                    className={`px-2.5 py-1 rounded-[2px] transition-colors whitespace-nowrap ${
                      ecosystemFilter === f.id
                        ? 'bg-[var(--accent)] text-white font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredConnectors.map((conn) => {
                const selected = connectors.includes(conn.id);
                return (
                  <button
                    key={conn.id}
                    type="button"
                    onClick={() => toggleConnector(conn.id)}
                    className={`text-right p-4 border rounded-[2px] transition-colors ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--ink-faint)] bg-[var(--card)] hover:border-[var(--ink-muted)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-[var(--ink)]">
                        {conn.nameAr}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--ink-muted)] shrink-0">
                        {conn.protocol}
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[var(--ink-muted)] mt-1 leading-relaxed">
                      {conn.descriptionAr}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skills Library Grid */}
          <div className="space-y-3">
            <span className="v2-label block">
              المهارات الملحقة ({skills.length} مختارة)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {AGENT_SKILLS_LIBRARY.map((sk) => {
                const selected = skills.includes(sk.id);
                return (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => toggleSkill(sk.id)}
                    className={`text-right p-3.5 border rounded-[2px] transition-colors ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--ink-faint)] bg-[var(--card)] hover:border-[var(--ink-muted)]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[var(--ink)]">
                      {sk.nameAr}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                      {sk.descriptionAr}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full-width Primary Save CTA matching Variation 2 */}
          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="w-full py-4 px-6 text-sm font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-[2px] transition-colors disabled:opacity-60"
            >
              {saving
                ? 'جاري الحفظ...'
                : saveSuccess
                  ? 'تم الحفظ في المنظومة'
                  : 'حفظ الوكيل في المنظومة'}
            </button>
          </div>
        </section>
      </main>

      {/* End Side Panel (Column 3 of Variation 2: Library & Live YAML Spec) */}
      <aside className="lg:w-[340px] xl:w-[360px] shrink-0 border-t lg:border-t-0 lg:border-r border-[var(--ink-faint)] bg-[var(--surface)] p-6 overflow-y-auto space-y-8">
        {/* Library / Records */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="v2-label">المكتبة / السجلات</span>
            <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
              {agents.length} قوالب
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {agents.map((ag) => {
              const isSelected = draftId === ag.id;
              return (
                <div
                  key={ag.id}
                  onClick={() => loadIntoBuilder(ag)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      loadIntoBuilder(ag);
                    }
                  }}
                  className={`p-4 border rounded-[2px] cursor-pointer transition-colors space-y-2 text-right ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--ink-faint)] bg-[var(--bg)] hover:border-[var(--ink-muted)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div
                        dir="ltr"
                        className="text-[11px] font-mono text-[var(--accent)] truncate text-right"
                      >
                        {ag.name}
                      </div>
                      <h3 className="text-[13px] font-semibold text-[var(--ink)] mt-0.5">
                        {ag.titleAr}
                      </h3>
                    </div>

                    {!ag.isTemplate && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteAgent(ag.id);
                        }}
                        aria-label={`حذف ${ag.titleAr}`}
                        className="p-1 text-rose-500 hover:bg-rose-950/40 rounded-[2px] shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <p className="text-[11.5px] text-[var(--ink-muted)] leading-relaxed line-clamp-2">
                    {ag.goalAr}
                  </p>

                  <div className="font-mono text-[10px] text-[var(--ink-muted)] pt-1 border-t border-[var(--ink-faint)]">
                    {CATEGORY_META[ag.category]?.labelAr} · {ag.connectors.length} موصلات
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Generated YAML Spec */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="v2-label" dir="ltr">
              Generated YAML Spec
            </span>
            <button
              type="button"
              onClick={handleCopyYaml}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono border border-[var(--ink-faint)] text-[var(--ink-soft)] hover:border-[var(--accent)] hover:text-[var(--ink)] rounded-[2px] transition-colors whitespace-nowrap"
            >
              {copiedYaml ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              <span>{copiedYaml ? 'تم النسخ' : 'نسخ YAML'}</span>
            </button>
          </div>

          <pre
            dir="ltr"
            className="v2-yaml-block p-4 overflow-x-auto max-h-[340px] whitespace-pre-wrap"
          >
            {compiledYaml}
          </pre>
        </div>
      </aside>
    </div>
  );
};

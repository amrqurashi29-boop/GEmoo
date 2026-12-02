import {
  AgentCategory,
  AgentSkill,
  BrainTierId,
  CustomAgentBlueprint,
  EcosystemConnector,
  TargetNodeId,
} from '../types/agentStudio';

export const CATEGORY_META: Record<
  AgentCategory,
  { labelAr: string; descriptionAr: string }
> = {
  app_builder: {
    labelAr: 'بناء التطبيقات والمواقع',
    descriptionAr: 'توليد واجهات ويب وتطبيقات كاملة وربطها بالاستضافة وقواعد البيانات.',
  },
  automation: {
    labelAr: 'الأتمتة والربط التلقائي',
    descriptionAr: 'ربط الأدوات والأجهزة عبر n8n و Webhooks وبروتوكول MCP.',
  },
  research: {
    labelAr: 'البحث والتطوير والذكاء',
    descriptionAr: 'بحث حي عبر الويب وفهرسة المعرفة واستخلاص خطط التنفيذ.',
  },
  data_memory: {
    labelAr: 'البيانات والذاكرة والملفات',
    descriptionAr: 'تنظيم DataBox والفهرسة في Qdrant و PostgreSQL بأمان.',
  },
  governance: {
    labelAr: 'الحوكمة وحماية الموارد',
    descriptionAr: 'مراقبة الرامات و NetBird وتطبيق مبدأ الفرامل البشرية.',
  },
};

export const BRAIN_TIERS: Record<
  BrainTierId,
  { labelAr: string; model: string; footprint: string; behaviorAr: string }
> = {
  micro_local: {
    labelAr: 'عقل الجهاز الدائم (Micro-Brain)',
    model: 'Qwen 0.5B / Llama 1B',
    footprint: '≤ 500 MB دائم',
    behaviorAr: 'يعمل 24/7 في الخلفية لفرز الطلبات وتوجيه السويتشات ومراقبة الرام.',
  },
  medium_local: {
    labelAr: 'النموذج المتوسط (On-Demand)',
    model: 'Qwen3-4B / Qwen 2.5 Coder 7B',
    footprint: '4 – 5 GiB عند الطلب',
    behaviorAr: 'يستيقظ لبناء الأكواد وتدفقات الأتمتة ثم يُغلق فوراً لتحرير الذاكرة.',
  },
  heavy_local: {
    labelAr: 'الاستدلال العميق (Heavy Local)',
    model: 'DeepSeek-R1 / Hermes 3',
    footprint: 'السيرفر / Z440 GPU',
    behaviorAr: 'يُخصص لحل المشكلات المعمارية والبرمجية المعقدة على السيرفر.',
  },
  cloud_gemini: {
    labelAr: 'الامتداد السحابي الذكي',
    model: 'Gemini 4 Hydrogen / 3.8 Live',
    footprint: '0 MB RAM محلي',
    behaviorAr: 'للمهام الضخمة والبحث الحي والمحادثة الصوتية وبناء التطبيقات بسرعة.',
  },
};

export const TARGET_NODES: Record<
  TargetNodeId,
  { labelAr: string; host: string }
> = {
  auto_hybrid: { labelAr: 'توجيه هجين تلقائي (Auto-Switch)', host: 'n8n + Micro-Brain' },
  server_hg: { labelAr: 'السيرفر الرئيسي (24/7)', host: 'Unified-EngineHG · 24GB' },
  laptop_amr: { labelAr: 'اللابتوب الميداني', host: 'AMR_QORASHI · 20GB' },
  mobile_a23: { labelAr: 'العقدة المحمولة', host: 'Samsung A23 · Telegram' },
  cloud_gcp: { labelAr: 'السحابة (GCP / Hostinger)', host: 'Cloud Run / AI Studio' },
};

export const ECOSYSTEM_CONNECTORS: EcosystemConnector[] = [
  // Google Ecosystem
  {
    id: 'google-drive-ssot',
    name: 'Google Drive (AMR_AI)',
    nameAr: 'جوجل درايف والأرشيف الموحد',
    ecosystem: 'google',
    protocol: 'OAuth / REST',
    readOnlyDefault: false,
    descriptionAr: 'قراءة وحفظ المستندات والوثيقة التأسيسية في مجلد AMR_AI.',
    mcpPackageOrEndpoint: 'n8n-drive-logger -> Google Drive API v3',
  },
  {
    id: 'google-search-grounding',
    name: 'Google Search Grounding',
    nameAr: 'بحث جوجل الحي (Gemini Grounding)',
    ecosystem: 'google',
    protocol: 'OAuth / REST',
    readOnlyDefault: true,
    descriptionAr: 'تزويد الوكيل بمعلومات حية وموثقة من الويب وأحدث المكتبات.',
    mcpPackageOrEndpoint: 'gemini-4-hydrogen :: tools=[{googleSearch:{}}]',
  },
  {
    id: 'google-workspace-suite',
    name: 'Google Docs, Sheets & Calendar',
    nameAr: 'مستندات وجداول وتقويم جوجل',
    ecosystem: 'google',
    protocol: 'OAuth / REST',
    readOnlyDefault: false,
    descriptionAr: 'تحويل الأفكار والمخرجات تلقائياً إلى جداول وتقارير ومهام.',
    mcpPackageOrEndpoint: 'google-workspace-mcp / n8n-nodes-base',
  },
  // Microsoft Ecosystem
  {
    id: 'ms-entra-netbird',
    name: 'Microsoft Entra ID & Key Vault',
    nameAr: 'هوية مايكروسوفت وخزنة الأسرار',
    ecosystem: 'microsoft',
    protocol: 'OAuth / REST',
    readOnlyDefault: true,
    descriptionAr: 'مصادقة مؤسسية موحدة لـ NetBird وحفظ المفاتيح في Azure.',
    mcpPackageOrEndpoint: 'amr@aqunifiedenginehg.onmicrosoft.com',
  },
  {
    id: 'ms-365-office',
    name: 'Microsoft 365 (Outlook / Teams / OneDrive)',
    nameAr: 'مايكروسوفت 365 وأوفيس',
    ecosystem: 'microsoft',
    protocol: 'OAuth / REST',
    readOnlyDefault: false,
    descriptionAr: 'مزامنة رسائل البريد والملفات والاجتماعات مع الوكلاء.',
    mcpPackageOrEndpoint: 'ms-graph-mcp / Power Automate Bridge',
  },
  // Dev & MCP Ecosystem
  {
    id: 'github-official-mcp',
    name: 'GitHub Official MCP',
    nameAr: 'جيت هاب وبناء المستودعات',
    ecosystem: 'dev_mcp',
    protocol: 'MCP',
    readOnlyDefault: false,
    descriptionAr: 'إنشاء المشاريع البرمجية والمواقع والـ Commits عبر حاوية GitHub الرسمية.',
    mcpPackageOrEndpoint: 'ghcr.io/github/github-mcp-server',
  },
  {
    id: 'n8n-orchestrator-mcp',
    name: 'n8n Automation Bridge',
    nameAr: 'منسق الأتمتة والربط n8n',
    ecosystem: 'dev_mcp',
    protocol: 'Webhook',
    readOnlyDefault: false,
    descriptionAr: 'ربط مئات التطبيقات وتشغيل الوكلاء عبر Webhooks داخلية آمنة.',
    mcpPackageOrEndpoint: 'npx n8n-mcp (http://n8n:5678)',
  },
  {
    id: 'affine-whiteboard',
    name: 'AFFiNE Workspace & Whiteboard',
    nameAr: 'مساحة الرسم والمهام AFFiNE',
    ecosystem: 'dev_mcp',
    protocol: 'GraphQL',
    readOnlyDefault: false,
    descriptionAr: 'تحديث اللوحات المعمارية والمهام تلقائياً من نتائج الوكلاء.',
    mcpPackageOrEndpoint: 'http://affine:3010/graphql',
  },
  {
    id: 'hostinger-web-deploy',
    name: 'Hostinger SSH / Staging Deploy',
    nameAr: 'نشر المواقع والتطبيقات (Hostinger / Cloud Run)',
    ecosystem: 'dev_mcp',
    protocol: 'OAuth / REST',
    readOnlyDefault: false,
    descriptionAr: 'رفع المواقع والتطبيقات المصممة إلى بيئة التجارب Staging أو Cloud Run.',
    mcpPackageOrEndpoint: 'git-ssh-deploy / cloud-run-action',
  },
  // Local System & Data
  {
    id: 'docker-governance-mcp',
    name: 'Docker & Podman Governance MCP',
    nameAr: 'إدارة الحاويات والموارد',
    ecosystem: 'local_system',
    protocol: 'MCP',
    readOnlyDefault: true,
    descriptionAr: 'تشغيل وإيقاف الحاويات ومراقبة سقف 70% RAM عبر NetBird.',
    mcpPackageOrEndpoint: 'npx @modelcontextprotocol/server-docker',
  },
  {
    id: 'qdrant-dify-rag',
    name: 'Dify Agents & Qdrant RAG',
    nameAr: 'ذاكرة المعرفة والبحث الدلالي',
    ecosystem: 'local_system',
    protocol: 'Local Socket',
    readOnlyDefault: false,
    descriptionAr: 'تخزين واسترجاع ملفات المشاريع والمخططات الهندسية.',
    mcpPackageOrEndpoint: 'http://dify-api:5001 + qdrant:6333',
  },
  {
    id: 'sqlite-ro-mcp',
    name: 'SQLite / Postgres Read-Only MCP',
    nameAr: 'قراءة قواعد البيانات بأمان (mode=ro)',
    ecosystem: 'local_system',
    protocol: 'MCP',
    readOnlyDefault: true,
    descriptionAr: 'استعلام آمن لقواعد البيانات مع منع الحذف أو التعديل غير المصرح به.',
    mcpPackageOrEndpoint: 'mcp-server-sqlite?mode=ro',
  },
  {
    id: 'telegram-human-gate',
    name: 'Telegram Bot (@AmrAssistant_bot)',
    nameAr: 'بوابة الموافقة البشرية تليجرام',
    ecosystem: 'local_system',
    protocol: 'Webhook',
    readOnlyDefault: false,
    descriptionAr: 'إرسال تنبيهات فورية وطلب الموافقة (Approve) قبل أي تنفيذ حساس.',
    mcpPackageOrEndpoint: 'A113-telegram-bridge',
  },
];

export const AGENT_SKILLS_LIBRARY: AgentSkill[] = [
  {
    id: 'skill-ui-architect',
    nameAr: 'مترجم التصميم المعماري إلى واجهة ويب',
    code: 'architect-to-ui',
    category: 'app_builder',
    descriptionAr: 'يحوّل الوصف البصري والهيكل المعماري إلى صفحات React/HTML وتصميم متكامل دون كتابة كود يدوياً.',
  },
  {
    id: 'skill-auto-bootstrap',
    nameAr: 'الموسّع التلقائي للمنظومة (Auto-Bootstrap)',
    code: 'auto-discovery-linker',
    category: 'automation',
    descriptionAr: 'عند تثبيته على أي جهاز جديد يكتشف البرامج المثبتة (Google / Microsoft / Docker) ويربطها بالبروتوكول القياسي.',
  },
  {
    id: 'skill-spec-planner',
    nameAr: 'تخطيط المشاريع قبل التنفيذ (Spec-Kit)',
    code: 'spec-driven-plan',
    category: 'app_builder',
    descriptionAr: 'يضع مخططاً معمارياً وهندسياً متكاملاً قبل توليد أي كود أو نشر موقع.',
  },
  {
    id: 'skill-web-grounding',
    nameAr: 'باحث الويب والموصلات الحية',
    code: 'live-web-research',
    category: 'research',
    descriptionAr: 'يبحث عبر Google Search عن أحدث واجهات API وخوادم MCP المناسبة لفكرة المشروع.',
  },
  {
    id: 'skill-drive-logger',
    nameAr: 'التوثيق السحابي التلقائي (Drive Logger)',
    code: 'drive-ssot-logger',
    category: 'data_memory',
    descriptionAr: 'يسجل القرارات والمخرجات النهائية في DataBox/07-results و Google Drive.',
  },
  {
    id: 'skill-ram-guard',
    nameAr: 'حارس الذاكرة والسويتش التلقائي',
    code: 'ram-70-failover',
    category: 'governance',
    descriptionAr: 'يحول المهام للسحابة أو العقدة البديلة تلقائياً إذا ارتفع استهلاك الذاكرة عن 70%.',
  },
];

export const INITIAL_CUSTOM_AGENTS: CustomAgentBlueprint[] = [
  {
    id: 'tpl-app-architect',
    name: 'AQ-Builder/WebAppArchitect',
    titleAr: 'مصمم التطبيقات والمواقع المعمارية (No-Code)',
    category: 'app_builder',
    goalAr: 'تحويل الرؤية التصميمية للمهندس عمرو إلى تطبيق ويب أو موقع عملاء متكامل وربطه تلقائياً بـ GitHub و Hostinger و Google Drive بدون كتابة أكواد يدوياً.',
    brainTier: 'cloud_gemini',
    targetNode: 'auto_hybrid',
    connectors: ['google-search-grounding', 'github-official-mcp', 'hostinger-web-deploy', 'affine-whiteboard'],
    skills: ['skill-ui-architect', 'skill-spec-planner', 'skill-web-grounding'],
    humanApproval: 'always_ask',
    autoBootstrap: true,
    outputTarget: 'Hostinger Staging / GitHub Repo + DataBox/07-results',
    createdAt: '2026-11-19T18:00:00Z',
    isTemplate: true,
  },
  {
    id: 'tpl-auto-linker',
    name: 'AQ-Auto/PlugAndPlayBootstrap',
    titleAr: 'قالب التوسع والربط التلقائي بين الأجهزة والخدمات',
    category: 'automation',
    goalAr: 'بمجرد تنزيله على جهاز جديد يتصل بشبكة NetBird، يربط أدوات Google و Microsoft وبوابات MCP المحلية أوتوماتيكياً ويعمل بأقل استهلاك ذاكرة.',
    brainTier: 'micro_local',
    targetNode: 'server_hg',
    connectors: ['ms-entra-netbird', 'google-workspace-suite', 'n8n-orchestrator-mcp', 'docker-governance-mcp', 'telegram-human-gate'],
    skills: ['skill-auto-bootstrap', 'skill-ram-guard'],
    humanApproval: 'always_ask',
    autoBootstrap: true,
    outputTarget: 'NetBird Mesh + n8n Webhook Registry',
    createdAt: '2026-11-19T18:00:00Z',
    isTemplate: true,
  },
  {
    id: 'tpl-rnd-research',
    name: 'AQ-RnD/SolutionResearcher',
    titleAr: 'قالب البحث والتطوير واستكشاف الموصلات',
    category: 'research',
    goalAr: 'البحث الحي في الويب ومستودعات المعرفة (Qdrant) لاقتراح أفضل الحلول البرمجية وخوادم MCP وتجهيزها للتنفيذ الفوري.',
    brainTier: 'medium_local',
    targetNode: 'auto_hybrid',
    connectors: ['google-search-grounding', 'qdrant-dify-rag', 'google-drive-ssot', 'sqlite-ro-mcp'],
    skills: ['skill-web-grounding', 'skill-drive-logger'],
    humanApproval: 'auto_read_only',
    autoBootstrap: false,
    outputTarget: 'AFFiNE Research Board + Qdrant L2',
    createdAt: '2026-11-19T18:00:00Z',
    isTemplate: true,
  },
];

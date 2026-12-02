export type EnvPrefix = 'W' | 'L' | '@';

export type ContainerCategory =
  | 'baseline'
  | 'automation'
  | 'database'
  | 'interface'
  | 'network'
  | 'core'
  | 'management';

export interface DiskPartition {
  drive: string;
  label: string;
  sizeGb: number;
  fs: string;
  role: string;
  unallocated?: boolean;
}

export interface HardwareNode {
  id: string;
  name: string;
  hostname: string;
  roleAr: string;
  envPrefix: string;
  cpu: string;
  ramTotalGb: number;
  ramUsableGb: number;
  ramBudgetCapGb: number;
  wslCapGb?: number;
  storageSummary: string;
  deviceId?: string;
  productId?: string;
  status: 'online' | 'standby' | 'incoming';
  etaText?: string;
  aiModels: string[];
  devTools: string[];
  disks: {
    diskLabel: string;
    totalGb: number;
    partitions: DiskPartition[];
  }[];
}

export interface NetBirdPeer {
  id: string;
  hostname: string;
  ip: string;
  nodeGroup: 'Devices' | 'Containers' | 'Cloud';
  canonicalFor: 'Unified-EngineHG' | 'A23NXX' | 'AMR_QORASHI';
  isDuplicate: boolean;
  keepPrimary: boolean;
  lastSeen: string;
}

export interface FleetContainer {
  code: string;
  serviceName: string;
  containerName: string;
  slotsCount: number;
  port: string;
  env: EnvPrefix;
  serialRange: string;
  category: ContainerCategory;
  composeProfile: string;
  workgroup: string;
  ramMiB: number;
  active: boolean;
  loopbackOnly: boolean;
  securityNote?: string;
  descriptionAr: string;
  subInstances?: string[];
}

export interface StagedGroup {
  groupId: 'P' | 'S';
  titleAr: string;
  networkName: string;
  slotsCount: number;
  profileName: string;
  purposeAr: string;
  status: 'staged' | 'inactive';
}

export interface SwitchSlot {
  id: string;
  env: 'Windows' | 'Linux' | 'Android' | 'Cluster';
  role: 'Primary' | 'Standby' | 'Aggregate';
  state: 'ACTIVE' | 'STANDBY' | 'DISABLED';
  targetHost: string;
  fallbackTo?: string;
  footprintKb: number;
  descriptionAr: string;
}

export type RoutingMode = 'offline' | 'hybrid' | 'turbo';

export interface GovernanceAgent {
  id: string;
  name: string;
  roleAr: string;
  modelId: string;
  effort: 'low' | 'medium' | 'high';
  approvalPolicy: 'always_ask';
  networkPolicy: string;
  responsibilities: string[];
  mcpTools: string[];
}

export interface WorkgroupProfile {
  id: string;
  nameAr: string;
  code: string;
  internetAccess: 'Restricted' | 'Internal-Only' | 'Controlled-Cloud';
  localMeshAccess: string;
  containers: string[];
  descriptionAr: string;
}

export interface DataBoxStage {
  stage: string;
  folder: string;
  titleAr: string;
  requiresHumanApprove: boolean;
  descriptionAr: string;
}

export interface InboxApprovalItem {
  id: string;
  filename: string;
  source: string;
  targetVectorCollection: string;
  sizeLabel: string;
  status: 'pending' | 'approved' | 'rejected';
  receivedAt: string;
}

export const SYSTEM_IDENTITIES = {
  enterpriseAccount: 'amr@aqunifiedenginehg.onmicrosoft.com',
  recoveryAccount: 'amrqurashi29@gmail.com',
  telegramBot: '@AmrAssistant_bot',
  driveFolder: 'AMR_AI',
  internalBridgeNet: 'aq-mesh-net',
  netbirdRange: '100.82.0.0/16',
  globalSkillsLaptop: 'D:\\DataBox\\global-skills',
  globalSkillsServer: '/opt/global-skills',
};

export const HARDWARE_NODES: HardwareNode[] = [
  {
    id: 'server-hg',
    name: 'محرك موحد-HG (السيرفر الرئيسي)',
    hostname: 'Unified-EngineHG / AMRQ-server',
    roleAr: 'خادم الإنتاج الدائم 24/7 — قلب التنفيذ والحاويات وقواعد البيانات',
    envPrefix: 'W / L',
    cpu: 'Intel(R) Core(TM) i5-9500TE CPU @ 2.20GHz',
    ramTotalGb: 24.0,
    ramUsableGb: 23.8,
    ramBudgetCapGb: 16.6, // 70% max leaving 30% (7.2GB) free for Windows
    wslCapGb: 8.5,
    storageSummary: '2.14 TB إجمالي عبر 3 أقراص (منها مساحات غير مهيأة لبيئة Linux الكاملة)',
    deviceId: 'B87C519B-2A28-4911-B16F-DB6454B3884F',
    productId: '00330-80000-00000-AA212',
    status: 'online',
    aiModels: ['Qwen 0.5B (System Router ≤500MB)', 'Qwen 2.5 Coder 7B', 'DeepSeek-R1', 'Hermes 3'],
    devTools: [
      'Docker Desktop + WSL2',
      'VS Code + Cline (gemini-flash-latest + SonarQube)',
      'Antigravity 2.32.1',
      'Google Cloud SDK + Azure + Power Automate',
      'NetBird + Remote Desktop + Bitwarden',
    ],
    disks: [
      {
        diskLabel: 'القرص 0 (953.85 GB)',
        totalGb: 953.85,
        partitions: [
          { drive: 'C:', label: 'Windows SS', sizeGb: 293.0, fs: 'NTFS', role: 'نظام التشغيل الأساسي (ممنوع وضع بيانات Docker)' },
          { drive: 'D:', label: 'Container systems', sizeGb: 341.8, fs: 'NTFS', role: 'بيئة التطوير والحاويات (D:\\DockerData)' },
          { drive: 'Unallocated', label: 'مساحة غير مخصصة', sizeGb: 318.89, fs: 'RAW', role: 'توسعة أو عزل حاويات مستقبلية', unallocated: true },
        ],
      },
      {
        diskLabel: 'القرص 1 (NVMe M.2 — 256 GB)',
        totalGb: 256.0,
        partitions: [
          { drive: 'Unallocated', label: 'NVMe مخصص للينكس', sizeGb: 256.0, fs: 'Unallocated', role: 'بيئة Linux الكاملة المخصصة (LINUX-01)', unallocated: true },
        ],
      },
      {
        diskLabel: 'القرص 2 (931.47 GB)',
        totalGb: 931.47,
        partitions: [
          { drive: 'F:', label: 'وحدة تخزين جديدة', sizeGb: 292.97, fs: 'NTFS', role: 'أرشيف البيانات والنسخ الاحتياطية' },
          { drive: 'G:', label: 'Storages 2', sizeGb: 244.14, fs: 'exFAT', role: 'تخزين مشترك بين الأنظمة' },
          { drive: 'H:', label: 'Volume H', sizeGb: 97.66, fs: 'NTFS', role: 'مخزن إضافي' },
          { drive: 'Unallocated', label: 'مساحة غير مخصصة', sizeGb: 296.73, fs: 'RAW', role: 'بانتظار التنظيف والتهيئة', unallocated: true },
        ],
      },
    ],
  },
  {
    id: 'laptop-amr',
    name: 'AMR_QORASHI (طرفية التحكم والتطوير)',
    hostname: 'AMR_QORASHI / A23NXX',
    roleAr: 'محطة عمل متنقلة لإدارة المستودعات وتشغيل Podman Rootless',
    envPrefix: 'W / L',
    cpu: 'Intel(R) Core(TM) i3-1005G1 CPU @ 1.20GHz',
    ramTotalGb: 20.0,
    ramUsableGb: 19.8,
    ramBudgetCapGb: 6.0, // Baseline Compose cap keeping ~70% free or safe margin
    wslCapGb: 8.5,
    storageSummary: 'تم استخدام 164 GB من 943 GB عبر قرصين (NTFS + FAT32 Bootable)',
    deviceId: '278EED08-4EB3-45A9-9C83-D1BA1B6FB34B',
    productId: '00330-81628-42494-AA312',
    status: 'online',
    aiModels: ['Qwen 0.5B / Llama 1B (Micro-SLM ≤500MB)', 'Qwen3-4B', 'Qwen 2.5 Coder'],
    devTools: [
      'Podman Engine + Quadlet Rootless (P:)',
      'VS Code + GitHub Copilot',
      'Visual Studio 2026 + Community',
      'Antigravity 2.31.2 + GitLab',
      'NetBird + Remote Desktop',
    ],
    disks: [
      {
        diskLabel: 'القرص 0 (465.76 GB)',
        totalGb: 465.76,
        partitions: [
          { drive: 'A:', label: 'AMR Storage', sizeGb: 146.48, fs: 'NTFS', role: 'جذر المنظومة A:\\AMR_CORE و DataBox' },
          { drive: 'V:', label: 'WorkSpace', sizeGb: 156.25, fs: 'NTFS', role: 'مشاريع التطوير والأكواد' },
          { drive: 'L:', label: 'Models Bridge', sizeGb: 131.02, fs: 'NTFS', role: 'جسر أوزان النماذج المحلية (Ollama / GGUF)' },
          { drive: 'D:', label: 'ESD-USB & W', sizeGb: 31.99, fs: 'FAT32', role: 'وسيط إقلاع واستعادة النظام' },
        ],
      },
      {
        diskLabel: 'القرص 1 (476.92 GB)',
        totalGb: 476.92,
        partitions: [
          { drive: 'C:', label: 'Windows', sizeGb: 263.77, fs: 'NTFS', role: 'نظام Windows الأساسي' },
          { drive: 'M:', label: 'System Win', sizeGb: 136.73, fs: 'NTFS', role: 'نسخ احتياطية وأدوات نظام' },
          { drive: 'P:', label: 'Podman Engine', sizeGb: 76.34, fs: 'NTFS', role: 'حاويات Podman Rootless المعزولة' },
        ],
      },
    ],
  },
  {
    id: 'mobile-a23',
    name: 'Samsung A23 (العقدة المحمولة)',
    hostname: 'Samsung-A23-Node',
    roleAr: 'بوابة الإدخال الميداني السريع وإرسال الأوامر والموافقات البشرية',
    envPrefix: '@',
    cpu: 'Snapdragon Octa-Core Mobile SoC',
    ramTotalGb: 6.0,
    ramUsableGb: 5.6,
    ramBudgetCapGb: 1.5,
    storageSummary: 'بوابة 01_INBOX_RAW عبر بوت @AmrAssistant_bot و NetBird',
    status: 'online',
    aiModels: ['Remote Gateway -> Server Ollama / Gemini Cloud'],
    devTools: ['NetBird Android Client', 'Telegram (@AmrAssistant_bot)', 'PWA Control Hub'],
    disks: [],
  },
  {
    id: 'workstation-z440',
    name: 'HP Z440 Workstation (الترقية القادمة)',
    hostname: 'AQ-Z440-Compute',
    roleAr: 'محطة ذكاء اصطناعي وهندسة 24/7 جاهزة لكروت GPU ثقيلة',
    envPrefix: 'L / W',
    cpu: 'Intel Xeon E5-1650 / E5-2680 v3/v4 (6–14 Cores)',
    ramTotalGb: 64.0,
    ramUsableGb: 64.0,
    ramBudgetCapGb: 44.8,
    storageSummary: '4x SATA 3.0 + M.2 NVMe via PCIe Adapter · 2x PCIe 3.0 x16 (RTX 3060 12GB Ready)',
    status: 'incoming',
    etaText: 'خلال 10 إلى 15 يوماً (~24,065 ج.م)',
    aiModels: ['DeepSeek-R1 Full Local', 'Qwen 2.5 Coder 32B', 'Local Multimodal Inference'],
    devTools: ['700W 80+ Gold PSU (6-pin/8-pin GPU)', 'DDR4 ECC up to 256GB (8 DIMM)', '4U Tower 24/7 Cooling'],
    disks: [],
  },
];

export const INITIAL_NETBIRD_PEERS: NetBirdPeer[] = [
  { id: 'nb-1', hostname: 'محرك موحد-HG (Primary)', ip: '100.82.238.120', nodeGroup: 'Devices', canonicalFor: 'Unified-EngineHG', isDuplicate: false, keepPrimary: true, lastSeen: 'نشط الآن' },
  { id: 'nb-2', hostname: 'محرك موحد-HG (Old Win #1)', ip: '100.82.142.82', nodeGroup: 'Devices', canonicalFor: 'Unified-EngineHG', isDuplicate: true, keepPrimary: false, lastSeen: 'نسخة قديمة مكررة' },
  { id: 'nb-3', hostname: 'محرك موحد-HG (Old Win #2)', ip: '100.82.149.146', nodeGroup: 'Devices', canonicalFor: 'Unified-EngineHG', isDuplicate: true, keepPrimary: false, lastSeen: 'نسخة قديمة مكررة' },
  { id: 'nb-4', hostname: 'A23NXX (Primary)', ip: '100.82.120.160', nodeGroup: 'Devices', canonicalFor: 'A23NXX', isDuplicate: false, keepPrimary: true, lastSeen: 'نشط الآن' },
  { id: 'nb-5', hostname: 'A23NXX (Duplicate #1)', ip: '100.82.161.0', nodeGroup: 'Devices', canonicalFor: 'A23NXX', isDuplicate: true, keepPrimary: false, lastSeen: 'نسخة قديمة مكررة' },
  { id: 'nb-6', hostname: 'A23NXX (Duplicate #2)', ip: '100.82.51.78', nodeGroup: 'Devices', canonicalFor: 'A23NXX', isDuplicate: true, keepPrimary: false, lastSeen: 'نسخة قديمة مكررة' },
  { id: 'nb-7', hostname: 'AMR-Qorashi (Primary)', ip: '100.82.86.247', nodeGroup: 'Devices', canonicalFor: 'AMR_QORASHI', isDuplicate: false, keepPrimary: true, lastSeen: 'نشط الآن' },
  { id: 'nb-8', hostname: 'AMR-Qorashi (Duplicate)', ip: '100.82.122.41', nodeGroup: 'Devices', canonicalFor: 'AMR_QORASHI', isDuplicate: true, keepPrimary: false, lastSeen: 'نسخة قديمة مكررة' },
];

export const INITIAL_CONTAINERS: FleetContainer[] = [
  {
    code: 'A-101',
    serviceName: 'Ollama Inference Server',
    containerName: 'A101-ollama',
    slotsCount: 10,
    port: '11434 (داخلي)',
    env: 'L',
    serialRange: 'L1',
    category: 'baseline',
    composeProfile: 'baseline',
    workgroup: 'WG-01: الاستدلال والنماذج',
    ramMiB: 5120,
    active: true,
    loopbackOnly: true,
    descriptionAr: 'خادم تشغيل النماذج المحلية (Qwen 0.5B، Qwen3-4B، Qwen 2.5 Coder، DeepSeek-R1) بدون نشر منفذ خارجي.',
    subInstances: ['A-101/1 Ollama Core', 'A-101/2 Qwen3-4B', 'A-101/3 DeepSeek-R1', 'A-101/4 Qwen-0.5B Router'],
  },
  {
    code: 'A-102',
    serviceName: 'n8n Automation Engine',
    containerName: 'A102-n8n',
    slotsCount: 7,
    port: '5678',
    env: 'L',
    serialRange: 'L2',
    category: 'automation',
    composeProfile: 'automation',
    workgroup: 'WG-02: الربط والأتمتة',
    ramMiB: 768,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'مايسترو التدفقات والـ Webhooks؛ يربط AFFiNE و Dify و GitHub و Telegram ويتحقق من السويتشات.',
  },
  {
    code: 'A-103',
    serviceName: 'PostgreSQL Database',
    containerName: 'A103-postgres',
    slotsCount: 6,
    port: '5432 (داخلي)',
    env: 'L',
    serialRange: 'L3',
    category: 'database',
    composeProfile: 'database',
    workgroup: 'WG-03: البيانات والتخزين',
    ramMiB: 1024,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'الذاكرة المنظمة L1 وقواعد البيانات المشتركة المعزولة (db_n8n، db_dify، db_affine، LibreChat).',
  },
  {
    code: 'A-104',
    serviceName: 'Qdrant Vector DB',
    containerName: 'A104-qdrant',
    slotsCount: 5,
    port: '6333 / 6334 (داخلي)',
    env: 'L',
    serialRange: 'L4',
    category: 'database',
    composeProfile: 'vector',
    workgroup: 'WG-03: البيانات والتخزين',
    ramMiB: 1024,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'قاعدة المعرفة المتجهة لذاكرة المشاريع L2 والماستر L3 ومحرك البحث الدلالي RAG.',
  },
  {
    code: 'A-105',
    serviceName: 'MongoDB Engine',
    containerName: 'A105-mongodb',
    slotsCount: 5,
    port: '27017 (داخلي)',
    env: 'L',
    serialRange: 'L5',
    category: 'database',
    composeProfile: 'database',
    workgroup: 'WG-03: البيانات والتخزين',
    ramMiB: 512,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'تخزين جلسات المحادثات والبيانات الوصفية لواجهة LibreChat.',
  },
  {
    code: 'A-106',
    serviceName: 'Meilisearch',
    containerName: 'A106-meilisearch',
    slotsCount: 5,
    port: '7700 (داخلي)',
    env: 'L',
    serialRange: 'L6',
    category: 'database',
    composeProfile: 'vector',
    workgroup: 'WG-04: البحث والتطوير',
    ramMiB: 384,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'محرك البحث اللحظي السريع لفهرسة المستندات والرسائل.',
  },
  {
    code: 'A-107',
    serviceName: 'Redis Cache',
    containerName: 'A107-redis',
    slotsCount: 3,
    port: '6379 (داخلي)',
    env: 'L',
    serialRange: 'L7',
    category: 'database',
    composeProfile: 'database',
    workgroup: 'WG-03: البيانات والتخزين',
    ramMiB: 256,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'الذاكرة المؤقتة وقوائم الانتظار المشتركة بين n8n و Dify و AFFiNE.',
  },
  {
    code: 'A-108',
    serviceName: 'Portainer CE',
    containerName: 'A108-portainer',
    slotsCount: 3,
    port: '9000 / 9443 (127.0.0.1)',
    env: 'W',
    serialRange: 'W1',
    category: 'management',
    composeProfile: 'management',
    workgroup: 'WG-05: الحوكمة والمراقبة',
    ramMiB: 768,
    active: false,
    loopbackOnly: true,
    securityNote: 'يستخدم Docker socket؛ يفعّل فقط على loopback وبمراجعة المخاطر.',
    descriptionAr: 'لوحة الإدارة البصرية للحاويات وفرض سقوف المعالج والرامات (مقيدة محلياً).',
  },
  {
    code: 'A-109',
    serviceName: 'NetBird Mesh Node',
    containerName: 'A109-netbird',
    slotsCount: 6,
    port: 'Mesh (100.x.x.x)',
    env: 'W',
    serialRange: 'W2',
    category: 'network',
    composeProfile: 'network',
    workgroup: 'WG-06: الشبكة والأمان',
    ramMiB: 192,
    active: false,
    loopbackOnly: false,
    descriptionAr: 'الشبكة المشفرة المعتمدة حصراً بين الأجهزة والحاويات وسحابة GCP بمصادقة Azure Entra ID.',
  },
  {
    code: 'A-110',
    serviceName: 'LibreChat UI',
    containerName: 'A110-librechat',
    slotsCount: 5,
    port: '3080',
    env: 'W',
    serialRange: 'W3',
    category: 'interface',
    composeProfile: 'interface',
    workgroup: 'WG-07: واجهات القيادة',
    ramMiB: 768,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'غرفة العمليات وإدارة الوكلاء وبوابات الـ MCP والأتمتة كتطبيق سطح مكتب PWA.',
  },
  {
    code: 'A-111',
    serviceName: 'Open WebUI',
    containerName: 'A111-openwebui',
    slotsCount: 6,
    port: '3000 (127.0.0.1)',
    env: 'W',
    serialRange: 'W4',
    category: 'baseline',
    composeProfile: 'baseline',
    workgroup: 'WG-07: واجهات القيادة',
    ramMiB: 1024,
    active: true,
    loopbackOnly: true,
    descriptionAr: 'المكتب الفني والبحث العميق واستدعاء نماذج Ollama المحلية عبر شبكة A الداخلية.',
  },
  {
    code: 'A-112',
    serviceName: 'MCP Gateway',
    containerName: 'A112-mcp-gateway',
    slotsCount: 8,
    port: 'stdio / SSE (داخلي)',
    env: 'W',
    serialRange: 'W5',
    category: 'automation',
    composeProfile: 'automation',
    workgroup: 'WG-02: الربط والأتمتة',
    ramMiB: 512,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'بوابة صلاحيات الأدوات (github-official, docker-governance, n8n-mcp, sqlite mode=ro, filesystem).',
  },
  {
    code: 'A-113',
    serviceName: 'Telegram Bridge',
    containerName: 'A113-telegram-bridge',
    slotsCount: 4,
    port: 'Webhook (خارجي محكوم)',
    env: '@',
    serialRange: '@1',
    category: 'automation',
    composeProfile: 'automation',
    workgroup: 'WG-08: الإشعارات والفرامل البشرية',
    ramMiB: 192,
    active: false,
    loopbackOnly: false,
    descriptionAr: 'ربط بوت @AmrAssistant_bot لاستقبال مدخلات الموبايل وتطبيق زر Approve/Reject.',
  },
  {
    code: 'A-114',
    serviceName: 'Core Engine: Dify & RAG',
    containerName: 'A114-core-dify',
    slotsCount: 1,
    port: '5001 (aq-mesh-net)',
    env: 'L',
    serialRange: 'CORE-1',
    category: 'core',
    composeProfile: 'core',
    workgroup: 'WG-04: البحث والتطوير',
    ramMiB: 1024,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'حاوية الكور 1: محرك فرق الوكلاء والذاكرة الدلالية المرتبط بـ PostgreSQL و Qdrant و Ollama.',
  },
  {
    code: 'A-115',
    serviceName: 'Core Workspace: AFFiNE',
    containerName: 'A115-core-affine',
    slotsCount: 1,
    port: '3010 (GraphQL / PWA)',
    env: 'W',
    serialRange: 'CORE-2',
    category: 'core',
    composeProfile: 'core',
    workgroup: 'WG-07: واجهات القيادة',
    ramMiB: 768,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'حاوية الكور 2: مساحة العمل الشاملة للمستندات والمهام ولوحات الرسم اللانهائية Whiteboard.',
  },
  {
    code: 'A-116',
    serviceName: 'Core Constitution & Switch Router',
    containerName: 'A116-core-constitution',
    slotsCount: 1,
    port: '8090 (aq-mesh-net)',
    env: 'W',
    serialRange: 'CORE-3',
    category: 'core',
    composeProfile: 'core',
    workgroup: 'WG-05: الحوكمة والمراقبة',
    ramMiB: 256,
    active: false,
    loopbackOnly: true,
    descriptionAr: 'حاوية الكور 3: حاوية حوكمة الدستور L1/L2/L3 ومراقبة السويتشات وسقف الرام 70%.',
  },
];

export const STAGED_GROUPS: StagedGroup[] = [
  {
    groupId: 'P',
    titleAr: 'مجموعة P — بيئة المنتج المستقل (PROFILE-PRODUCT)',
    networkName: 'P-net',
    slotsCount: 12,
    profileName: 'staged',
    purposeAr: '12 حاوية هيكلية خاملة معزولة تماماً لتشغيل منتج تجاري أو تطبيق مستقل بدون تداخل مع الملفات الشخصية.',
    status: 'staged',
  },
  {
    groupId: 'S',
    titleAr: 'مجموعة S — بيئة الاختبار والاستعادة (Staging & Recovery)',
    networkName: 'S-net',
    slotsCount: 12,
    profileName: 'staged',
    purposeAr: '12 حاوية هيكلية خاملة لاختبار التحديثات واستعادة النسخ الاحتياطية بأمان قبل الترقية للإنتاج.',
    status: 'staged',
  },
];

export const INITIAL_SWITCH_SLOTS: SwitchSlot[] = [
  {
    id: 'WIN-01',
    env: 'Windows',
    role: 'Primary',
    state: 'ACTIVE',
    targetHost: 'Unified-EngineHG (100.82.238.120)',
    fallbackTo: 'WIN-02',
    footprintKb: 2,
    descriptionAr: 'المسار الرئيسي لواجهات Windows و Docker Desktop على D:\\DockerData.',
  },
  {
    id: 'WIN-02',
    env: 'Windows',
    role: 'Standby',
    state: 'STANDBY',
    targetHost: 'AMR_QORASHI (100.82.86.247)',
    footprintKb: 1,
    descriptionAr: 'مؤشر احتياطي خفيف جاهز للتحويل الفوري عند صيانة أو ضغط العقدة الأساسية.',
  },
  {
    id: 'LINUX-01',
    env: 'Linux',
    role: 'Primary',
    state: 'ACTIVE',
    targetHost: 'Server NVMe / WSL2 (8.5 GiB Cap)',
    fallbackTo: 'LINUX-02',
    footprintKb: 2,
    descriptionAr: 'مسار Linux الكامل والحاويات الثقيلة و Ollama و n8n و Qdrant.',
  },
  {
    id: 'LINUX-02',
    env: 'Linux',
    role: 'Standby',
    state: 'STANDBY',
    targetHost: 'Laptop Podman Quadlet (P:\\Podman)',
    footprintKb: 1,
    descriptionAr: 'بديل Rootless فوري يعمل على اللابتوب إذا تعطل مسار Linux على السيرفر.',
  },
  {
    id: 'ANDROID-01',
    env: 'Android',
    role: 'Primary',
    state: 'ACTIVE',
    targetHost: 'Samsung A23 (@AmrAssistant_bot)',
    fallbackTo: 'ANDROID-02',
    footprintKb: 1,
    descriptionAr: 'عقدة الإدخال الميداني وإشعارات الفرامل البشرية عبر تليجرام و NetBird.',
  },
  {
    id: 'ANDROID-02',
    env: 'Android',
    role: 'Standby',
    state: 'STANDBY',
    targetHost: 'Host Android Studio Emulator (Isolated)',
    footprintKb: 1,
    descriptionAr: 'مسار محاكي المضيف للأتمتة المستمرة (يُشغّل منفصلاً عن Ollama لحماية الرام).',
  },
  {
    id: 'CLUSTER-01',
    env: 'Cluster',
    role: 'Aggregate',
    state: 'STANDBY',
    targetHost: 'WIN-01 + LINUX-01 + ANDROID-01 + GCP Cloud',
    footprintKb: 3,
    descriptionAr: 'المسار المجمع (Turbo Mode) لدمج قوة الأجهزة والسحابة بالتوازي للمهام الضخمة.',
  },
];

export const WORKGROUP_PROFILES: WorkgroupProfile[] = [
  { id: 'wg-1', code: 'WG-01', nameAr: 'الاستدلال والنماذج المحلية', internetAccess: 'Internal-Only', localMeshAccess: 'Ollama API (11434)', containers: ['A-101'], descriptionAr: 'تشغيل النماذج بدون تسريب بيانات خارج الشبكة.' },
  { id: 'wg-2', code: 'WG-02', nameAr: 'الربط والأتمتة و MCP', internetAccess: 'Controlled-Cloud', localMeshAccess: 'aq-mesh-net + NetBird', containers: ['A-102', 'A-112', 'A-113'], descriptionAr: 'تنسيق الـ Webhooks، n8n، وبوابات الأدوات المقيدة.' },
  { id: 'wg-3', code: 'WG-03', nameAr: 'البيانات والتخزين والذاكرة', internetAccess: 'Internal-Only', localMeshAccess: 'db_dify / db_affine / db_n8n', containers: ['A-103', 'A-104', 'A-105', 'A-107'], descriptionAr: 'عزل قواعد البيانات والذاكرة المتجهة بدون منافذ عامة.' },
  { id: 'wg-4', code: 'WG-04', nameAr: 'البحث والتطوير و R&D', internetAccess: 'Controlled-Cloud', localMeshAccess: 'Dify + Meilisearch + Git', containers: ['A-106', 'A-114'], descriptionAr: 'اختبار الوكلاء وفهرسة المعرفة و Vertex / AI Studio.' },
  { id: 'wg-5', code: 'WG-05', nameAr: 'الحوكمة والمراقبة والأمان', internetAccess: 'Internal-Only', localMeshAccess: 'Loopback 127.0.0.1 + Rules (:ro)', containers: ['A-108', 'A-116'], descriptionAr: 'فرض سقف 70% RAM ومراقبة السجلات عبر Portainer/Dozzle.' },
  { id: 'wg-6', code: 'WG-06', nameAr: 'الشبكة المشفرة والجدار الناري', internetAccess: 'Controlled-Cloud', localMeshAccess: 'NetBird 100.82.x.x + Azure SSO', containers: ['A-109'], descriptionAr: 'تنظيم جروبات الأقران ومنع أي اتصال غير مصرح به.' },
  { id: 'wg-7', code: 'WG-07', nameAr: 'واجهات القيادة والرسم PWA', internetAccess: 'Internal-Only', localMeshAccess: 'LibreChat / Open WebUI / AFFiNE', containers: ['A-110', 'A-111', 'A-115'], descriptionAr: 'تجربة Dual-Browser Hub على Brave/Edge كتطبيقات مستقلة.' },
  { id: 'wg-8', code: 'WG-08', nameAr: 'الإشعارات والفرامل البشرية', internetAccess: 'Controlled-Cloud', localMeshAccess: '01_INBOX_RAW -> Telegram Gate', containers: ['A-113'], descriptionAr: 'تعليق أي فهرسة أو حذف حتى ضغط زر Approve.' },
];

export const GOVERNANCE_AGENTS: GovernanceAgent[] = [
  {
    id: 'orchestrator',
    name: 'AQ-GH/NetbirdOrchestrator',
    roleAr: 'المنسق العام وحاكم الموارد والشبكة',
    modelId: 'claude-opus-5-5 / Qwen-0.5B Local',
    effort: 'low',
    approvalPolicy: 'always_ask',
    networkPolicy: 'NetBird VPN حصراً (حظر Tailscale)',
    responsibilities: [
      'الإشراف على الربط بين اللابتوب (20GB) والسيرفر (24GB) عبر عناوين 100.82.x.x.',
      'مراقبة استهلاك الرامات ومنع تجاوز 70% أو كسر سقف 8.5 GiB لـ WSL2.',
      'إدارة جروبات NetBird وتنظيف الأقران المكررين بعد موافقة المهندس عمرو.',
    ],
    mcpTools: ['docker-governance', 'n8n-orchestrator', 'netbird-api'],
  },
  {
    id: 'builder',
    name: 'AQ-GH/DevResearchBuilder',
    roleAr: 'وكيل التطوير والبحث وبناء المهارات',
    modelId: 'Qwen 2.5 Coder / Gemini Flash',
    effort: 'medium',
    approvalPolicy: 'always_ask',
    networkPolicy: 'NetBird VPN + global-skills Sync',
    responsibilities: [
      'بناء ملفات Docker Compose، وسكربتات الأتمتة، ومسارات n8n.',
      'البحث عن الموصلات والأدوات الجديدة وتوليد قوالب JSON/YAML الموحدة.',
      'حفظ المهارات المعتمدة في D:\\DataBox\\global-skills و /opt/global-skills فقط.',
    ],
    mcpTools: ['github-official', 'n8n-orchestrator', 'filesystem (global-skills only)'],
  },
  {
    id: 'auditor',
    name: 'AQ-GH/AuditDataArchitect',
    roleAr: 'المدقق المعماري وحارس البيانات',
    modelId: 'DeepSeek-R1 / Claude',
    effort: 'high',
    approvalPolicy: 'always_ask',
    networkPolicy: 'NetBird VPN + Read-Only SQLite (mode=ro)',
    responsibilities: [
      'مراجعة مسودات Compose و YAML قبل النشر في Docker أو GitHub.',
      'فرض وضع القراءة فقط (mode=ro) على قواعد SQLite ومنع DELETE/DROP/UPDATE.',
      'الإشراف على فهرسة DataBox و Qdrant بعد موافقة بوابة @AmrAssistant_bot.',
    ],
    mcpTools: ['sqlite-ro (mode=ro)', 'github-official (PR review)', 'docker-governance (inspect)'],
  },
];

export const DATABOX_STAGES: DataBoxStage[] = [
  { stage: '01', folder: '01_INBOX_RAW', titleAr: 'الاستقبال والعزل الأولي', requiresHumanApprove: true, descriptionAr: 'تستقبل الملفات من الموبايل واللابتوب وتُرسل تنبيهاً فورياً على @AmrAssistant_bot.' },
  { stage: '02', folder: '02_QUARANTINE_SCAN', titleAr: 'الفحص والتحقق الأمني', requiresHumanApprove: false, descriptionAr: 'فحص الصيغ والأسرار لضمان عدم تسرب ملفات .env أو مفاتيح حية.' },
  { stage: '03', folder: '03_NORMALIZED', titleAr: 'التنقية والتوحيد الهيكلي', requiresHumanApprove: false, descriptionAr: 'تحويل المستندات والرسائل إلى Markdown و JSON منظم.' },
  { stage: '04', folder: '04_CHUNKING_EMBED', titleAr: 'التقطيع والتضمين الدلالي', requiresHumanApprove: true, descriptionAr: 'تجهيز المتجهات لقاعدة Qdrant (L2/L3) بعد تأكيد زر Approve.' },
  { stage: '05', folder: '05_MEMORY_INDEX', titleAr: 'الفهرسة في الذاكرة الثلاثية', requiresHumanApprove: false, descriptionAr: 'توزيع السجلات بين PostgreSQL (L1) و Qdrant (L2/L3) و Meilisearch.' },
  { stage: '06', folder: '06_AGENT_WORKSPACE', titleAr: 'معالجة الوكلاء (Dify + n8n)', requiresHumanApprove: false, descriptionAr: 'تنفيذ القوالب وتحديث لوحات AFFiNE عبر الشبكة الداخلية aq-mesh-net.' },
  { stage: '07', folder: '07-results', titleAr: 'المخرجات والأرشفة السحابية', requiresHumanApprove: true, descriptionAr: 'حفظ النتائج النهائية ومزامنة الأرشيف المعتمد إلى Drive (AMR_AI) و GCS.' },
];

export const INITIAL_INBOX_ITEMS: InboxApprovalItem[] = [
  {
    id: 'inb-1',
    filename: 'AQ_Unified_Engine_Constitution_v3.md',
    source: 'Samsung A23 · @AmrAssistant_bot',
    targetVectorCollection: 'qdrant_master_l3',
    sizeLabel: '153 KB',
    status: 'pending',
    receivedAt: 'منذ 4 دقائق',
  },
  {
    id: 'inb-2',
    filename: 'NetBird_Service_User_Token_Policy.json',
    source: 'AMR_QORASHI · Antigravity 2.31.2',
    targetVectorCollection: 'qdrant_infra_l2',
    sizeLabel: '12 KB',
    status: 'pending',
    receivedAt: 'منذ 11 دقيقة',
  },
  {
    id: 'inb-3',
    filename: 'HP_Z440_Workstation_PCIe_Spec.pdf',
    source: 'Unified-EngineHG · Cline',
    targetVectorCollection: 'qdrant_hardware_l2',
    sizeLabel: '420 KB',
    status: 'approved',
    receivedAt: 'منذ ساعة',
  },
];

export const CLOUD_FREE_TIER_SERVICES = [
  {
    provider: 'Microsoft & Azure',
    items: [
      { name: 'Microsoft Entra ID (Azure AD SSO)', tier: 'مجاني دائم', role: 'تقييد شبكة NetBird Mesh بالهوية المؤسسية amr@aqunifiedenginehg.onmicrosoft.com.' },
      { name: 'GitHub Actions & GHCR', tier: 'مجاني', role: 'بناء صور Docker لخوادم MCP سحابياً لتوفير رامات الأجهزة المحلية.' },
      { name: 'Azure Key Vault', tier: 'تجريبي / مجاني', role: 'نسخ احتياطي مشفر لمفاتيح JWT_SECRET والـ API بعيداً عن الأقراص.' },
      { name: 'Azure Static Web Apps', tier: 'مجاني دائم', role: 'استضافة لوحة مراقبة حالة الأجهزة والواجهات السريعة.' },
    ],
  },
  {
    provider: 'Google Cloud & Workspace',
    items: [
      { name: 'Google AI Studio (Gemini API)', tier: 'حدود يومية مجانية', role: 'تحليل المستندات الضخمة (2M Token) وتمرير الخلاصات لـ Qwen و DeepSeek محلياً.' },
      { name: 'Google Cloud Storage (GCS)', tier: 'Always Free 5GB', role: 'إيداع النسخ الاحتياطية المشفرة لـ PostgreSQL و Qdrant عبر Rclone.' },
      { name: 'Compute Engine (e2-micro)', tier: 'Always Free Tier', role: 'عقدة مراقبة Uptime Monitor متصلة بـ NetBird لإرسال تنبيه تليجرام عند انقطاع السيرفر.' },
      { name: 'Google Drive (AMR_AI) + NotebookLM', tier: '400GB Google One', role: 'المرجع التأسيسي الموحد (SSOT) المربوط بمهارة Drive Logger.' },
    ],
  },
];

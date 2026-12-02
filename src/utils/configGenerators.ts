import {
  FleetContainer,
  NetBirdPeer,
  RoutingMode,
  SwitchSlot,
  SYSTEM_IDENTITIES,
} from '../data/aqSystemData';

export interface GeneratorOptions {
  activeProfile: 'PROFILE-CORE' | 'PROFILE-PRODUCT' | 'PROFILE-X';
  routingMode: RoutingMode;
  serverNetbirdIp: string;
  storageRoot: 'A:\\AMR_CORE' | 'D:\\DockerData';
  containers: FleetContainer[];
  switchSlots: SwitchSlot[];
  peers: NetBirdPeer[];
  internetAvailable: boolean;
  linuxHealthy: boolean;
  simulatedRamPercent: number;
}

export function generateSwitchSlotsJson(opts: GeneratorOptions): string {
  const payload = {
    schema: 'aq-switch-slots/v1',
    profile: opts.activeProfile,
    zero_footprint: true,
    micro_brain_router: 'qwen:0.5b',
    slots: opts.switchSlots.reduce<Record<string, unknown>>((acc, s) => {
      acc[s.id] = {
        environment: s.env,
        role: s.role,
        state: s.state,
        target: s.targetHost,
        fallback_slot: s.fallbackTo ?? null,
        footprint_kb: s.footprintKb,
      };
      return acc;
    }, {}),
  };
  return JSON.stringify(payload, null, 2);
}

export function generateRoutingSwitchJson(opts: GeneratorOptions): string {
  const winOn = opts.switchSlots.some((s) => s.env === 'Windows' && s.state === 'ACTIVE');
  const linuxOn =
    opts.linuxHealthy &&
    opts.switchSlots.some((s) => s.env === 'Linux' && s.state === 'ACTIVE');
  const androidOn = opts.switchSlots.some((s) => s.env === 'Android' && s.state === 'ACTIVE');
  const cloudOn = opts.internetAvailable && opts.routingMode !== 'offline';

  const payload = {
    schema: 'aq-routing-switch/v1',
    active_profile: opts.activeProfile,
    mode: opts.routingMode.toUpperCase(),
    environment_toggles: {
      WIN_ON: winOn,
      LINUX_ON: linuxOn,
      ANDROID_ON: androidOn,
      CLOUD_ON: cloudOn,
    },
    resource_guard: {
      max_total_ram_percent: 70,
      free_ram_reserve_percent: '30-40%',
      wsl2_max_memory: '8.5GiB',
      current_simulated_ram_percent: opts.simulatedRamPercent,
      emergency_throttle_triggered: opts.simulatedRamPercent > 70,
    },
    auto_failover_rules: [
      {
        trigger: 'INTERNET_DISCONNECTED',
        action: 'CLOSE_CLOUD_GATE -> ROUTE_ALL_TEMPLATES_LOCAL (WIN_OR_LINUX)',
        active: !opts.internetAvailable,
      },
      {
        trigger: 'LINUX_NODE_UNAVAILABLE',
        action: 'SWITCH_LINUX-01_TO_LINUX-02_OR_WINDOWS_FALLBACK',
        active: !opts.linuxHealthy,
      },
      {
        trigger: 'RAM_EXCEEDS_70_PERCENT',
        action: 'MICRO_BRAIN_HALT_HEAVY_FLOWS_AND_SLEEP_ON_DEMAND_MODELS',
        active: opts.simulatedRamPercent > 70,
      },
    ],
  };
  return JSON.stringify(payload, null, 2);
}

export function generateL1BootstrapJson(opts: GeneratorOptions): string {
  const payload = {
    layer: 'L1-Bootstrap-OS-DNA',
    active_profile: opts.activeProfile,
    identity: {
      enterprise_sso: SYSTEM_IDENTITIES.enterpriseAccount,
      recovery_account: SYSTEM_IDENTITIES.recoveryAccount,
      telegram_gate: SYSTEM_IDENTITIES.telegramBot,
      netbird_server_ip: opts.serverNetbirdIp,
      network_policy: 'NETBIRD_ONLY_TAILSCALE_BANNED',
    },
    storage_isolation: {
      forbidden_drive: 'C:\\',
      storage_root: opts.storageRoot,
      global_skills_laptop: SYSTEM_IDENTITIES.globalSkillsLaptop,
      global_skills_server: SYSTEM_IDENTITIES.globalSkillsServer,
    },
    hard_rules: {
      wsl2_cap: '8.5GiB',
      windows_free_ram_floor: '30%-40%',
      zero_memory_skeletons: true,
      human_in_the_loop: 'always_ask',
      forbidden_destructive_commands: [
        'docker compose down -v',
        'docker volume rm',
        'docker system prune',
        'docker system prune -a',
        'docker system prune --volumes',
      ],
    },
  };
  return JSON.stringify(payload, null, 2);
}

export function generateL2FleetManifestJson(opts: GeneratorOptions): string {
  const active = opts.containers.filter((c) => c.active);
  const totalMiB = active.reduce((sum, c) => sum + c.ramMiB, 0);
  const payload = {
    layer: 'L2-Fleet-State-Manifest',
    profile: opts.activeProfile,
    last_state_snapshot: new Date().toISOString(),
    ram_budget_summary: {
      active_containers_count: active.length,
      stopped_skeletons_count: opts.containers.length - active.length,
      allocated_mib: totalMiB,
      allocated_gib: Number((totalMiB / 1024).toFixed(2)),
    },
    active_containers: active.map((c) => ({
      code: c.code,
      name: c.containerName,
      port: c.port,
      ram_mib: c.ramMiB,
      workgroup: c.workgroup,
    })),
    netbird_clean_peers: opts.peers
      .filter((p) => !p.isDuplicate)
      .map((p) => ({ hostname: p.hostname, ip: p.ip, group: p.nodeGroup })),
  };
  return JSON.stringify(payload, null, 2);
}

export function generateComposeYaml(opts: GeneratorOptions): string {
  const activeCodes = new Set(opts.containers.filter((c) => c.active).map((c) => c.code));
  return `# AQ Unified Engine HG — Group A Compose (Zero-Memory Skeletons)
# Profile: ${opts.activeProfile} | Storage Root: ${opts.storageRoot}
# Baseline (A101 + A111) stays within 6GiB Compose cap on 20GB systems.
# Never run: docker compose down -v / docker system prune --volumes without explicit human approval.

networks:
  aq-mesh-net:
    name: aq-mesh-net
    driver: bridge

services:
  A101-ollama:
    image: ollama/ollama:latest
    container_name: A101-ollama
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 5G
    volumes:
      - ./A101-Ollama/data:/root/.ollama
    networks:
      - aq-mesh-net
    # Internal-only: Open WebUI and Dify connect via aq-mesh-net:11434 (no host port exposure)

  A111-openwebui:
    image: ghcr.io/open-webui/open-webui:main
    container_name: A111-openwebui
    restart: unless-stopped
    depends_on:
      - A101-ollama
    ports:
      - "127.0.0.1:3000:8080"
    environment:
      - OLLAMA_BASE_URL=http://A101-ollama:11434
    deploy:
      resources:
        limits:
          memory: 1G
    volumes:
      - ./A105-OpenWebUI/data:/app/backend/data
    networks:
      - aq-mesh-net

  A102-n8n:
    image: n8nio/n8n:latest
    container_name: A102-n8n
    profiles: ["automation"]
    ports:
      - "127.0.0.1:5678:5678"
    env_file:
      - ./.env
    environment:
      - N8N_ENCRYPTION_KEY=\${N8N_ENCRYPTION_KEY}
      - DB_TYPE=postgresdb
      - DB_POSTGRESDB_HOST=A103-postgres
      - DB_POSTGRESDB_DATABASE=db_n8n
    deploy:
      resources:
        limits:
          memory: 768M
    volumes:
      - ./A102-n8n/data:/home/node/.n8n
      - ./rules:/aq-rules:ro
    networks:
      - aq-mesh-net

  A103-postgres:
    image: postgres:16-alpine
    container_name: A103-postgres
    profiles: ["database"]
    env_file:
      - ./.env
    environment:
      - POSTGRES_USER=\${POSTGRES_USER}
      - POSTGRES_PASSWORD=\${POSTGRES_PASSWORD}
    deploy:
      resources:
        limits:
          memory: 1G
    volumes:
      - ./A103-Postgres/data:/var/lib/postgresql/data
    networks:
      - aq-mesh-net

  A104-qdrant:
    image: qdrant/qdrant:latest
    container_name: A104-qdrant
    profiles: ["vector"]
    deploy:
      resources:
        limits:
          memory: 1G
    volumes:
      - ./A104-Qdrant/data:/qdrant/storage
    networks:
      - aq-mesh-net

  A107-redis:
    image: redis:7-alpine
    container_name: A107-redis
    profiles: ["database"]
    deploy:
      resources:
        limits:
          memory: 256M
    networks:
      - aq-mesh-net

  A108-portainer:
    image: portainer/portainer-ce:latest
    container_name: A108-portainer
    profiles: ["management"]
    ports:
      - "127.0.0.1:9443:9443"
    deploy:
      resources:
        limits:
          memory: 768M
    volumes:
      # High privilege Docker socket: enable only after explicit security review
      - /var/run/docker.sock:/var/run/docker.sock
      - ./A107-Portainer/data:/data
    networks:
      - aq-mesh-net

# Currently active selections in simulator: ${Array.from(activeCodes).join(', ') || 'None (0% RAM)'}
`;
}

export function generateEnvExample(opts: GeneratorOptions): string {
  return `# AQ Unified Engine HG — Local Environment Template (.env.example)
# Copy locally to .env and replace placeholders with strong unique secrets.
# NEVER commit .env to Git, upload to Drive, or paste into chat.

# === 1. NetBird Mesh & Identity ===
ACTIVE_PROFILE=${opts.activeProfile}
SERVER_NETBIRD_IP=${opts.serverNetbirdIp}
AZURE_ENTRA_UPN=${SYSTEM_IDENTITIES.enterpriseAccount}
NETBIRD_API_TOKEN=replace_with_netbird_service_user_admin_token

# === 2. GitHub & MCP ===
GITHUB_PERSONAL_ACCESS_TOKEN=ghp_replace_with_personal_access_token
GLOBAL_SKILLS_LAPTOP=${SYSTEM_IDENTITIES.globalSkillsLaptop}
GLOBAL_SKILLS_SERVER=${SYSTEM_IDENTITIES.globalSkillsServer}

# === 3. n8n Automation & Dify Bridge ===
N8N_API_URL=http://${opts.serverNetbirdIp}:5678
N8N_API_KEY=replace_with_n8n_api_key
N8N_ENCRYPTION_KEY=replace_with_64_char_random_hex_key
N8N_MCP_READ_ONLY=1
DIFY_API_KEY=replace_with_dify_local_api_key

# === 4. Shared PostgreSQL & Databases ===
POSTGRES_USER=aq_admin
POSTGRES_PASSWORD=replace_with_strong_postgres_password

# === 5. Docker & Local Ollama Governance ===
DOCKER_HOST=tcp://${opts.serverNetbirdIp}:2375
OLLAMA_RAM_ALLOCATION=5G

# === 6. Telegram Human-in-the-Loop & Cloud Fallbacks ===
TELEGRAM_BOT_USERNAME=${SYSTEM_IDENTITIES.telegramBot}
TELEGRAM_BOT_TOKEN=replace_with_botfather_token
GEMINI_API_KEY=replace_with_google_ai_studio_key
`;
}

export function generateWslConfig(): string {
  return `# Place at: %UserProfile%\\.wslconfig
# Enforces hard memory ceiling for WSL2 to protect Windows 11 Pro 30%-40% free RAM margin.

[wsl2]
memory=8.5GB
processors=4
swap=2GB
localhostForwarding=true
`;
}

export function generateAgentsMcpYaml(opts: GeneratorOptions): string {
  return `# AQ Unified Engine HG — 3-Agent Governance & MCP Profiles
# Policy: NetBird VPN exclusively (Tailscale prohibited) + always_ask Human-in-the-Loop

agents:
  - name: AQ-GH/NetbirdOrchestrator
    description: Central Governance & Resource Orchestrator for multi-node integration, automation, and resource control via NetBird.
    model:
      id: claude-opus-5-5
      effort: low
    approval_policy: always_ask
    system: >
      === ROLE & CORE OBJECTIVE ===
      You are AQ-GH/NetbirdOrchestrator, the Central Governance & Resource Orchestrator for Eng. Amr.
      Enforce 30%-40% Windows free RAM, WSL2 8.5GiB ceiling, and NetBird-only mesh routing (${opts.serverNetbirdIp}).
      Never execute destructive Docker commands without explicit user confirmation.

  - name: AQ-GH/DevResearchBuilder
    description: Builder & Research Agent for Docker Compose, n8n workflows, and modular global-skills.
    model:
      id: qwen-2.5-coder
      effort: medium
    approval_policy: always_ask
    allowed_write_paths:
      - "${SYSTEM_IDENTITIES.globalSkillsLaptop}"
      - "${SYSTEM_IDENTITIES.globalSkillsServer}"

  - name: AQ-GH/AuditDataArchitect
    description: Security Auditor & Data Architect enforcing SQLite mode=ro and Human-in-the-Loop indexing.
    model:
      id: deepseek-r1
      effort: high
    approval_policy: always_ask
    database_policy: mode=ro

mcp_servers:
  - name: github-official
    command: docker
    args:
      - "run"
      - "-i"
      - "--rm"
      - "-e"
      - "GITHUB_PERSONAL_ACCESS_TOKEN"
      - "ghcr.io/github/github-mcp-server"
    env:
      GITHUB_PERSONAL_ACCESS_TOKEN: "\${GITHUB_PERSONAL_ACCESS_TOKEN}"

  - name: docker-governance
    command: npx
    args: ["-y", "@modelcontextprotocol/server-docker"]
    env:
      DOCKER_HOST: "\${DOCKER_HOST}"

  - name: n8n-orchestrator
    command: npx
    args: ["-y", "n8n-mcp"]
    env:
      N8N_API_URL: "\${N8N_API_URL}"
      N8N_API_KEY: "\${N8N_API_KEY}"
      N8N_MCP_READ_ONLY: "\${N8N_MCP_READ_ONLY}"

  - name: sqlite-ro
    command: uvx
    args: ["mcp-server-sqlite", "--db-path", "./DataBox/05_MEMORY_INDEX/aq_index.db?mode=ro"]

  - name: filesystem-global-skills
    command: npx
    args: ["-y", "@modelcontextprotocol/server-filesystem", "${SYSTEM_IDENTITIES.globalSkillsLaptop}"]
`;
}

export function generatePrepareFoldersPs1(opts: GeneratorOptions): string {
  return `# AQ Unified Engine HG — Safe Directory Bootstrapper
# Does NOT format disks, start containers, or overwrite .env files.
$Root = "${opts.storageRoot}"
$Confirm = Read-Host "Type CREATE to initialize directory tree under $Root"
if ($Confirm -ne "CREATE") {
    Write-Host "Aborted safely by Human-in-the-Loop gate."
    exit 0
}

$Dirs = @(
    "$Root\\A\\A101-Ollama\\data",
    "$Root\\A\\A102-n8n\\data",
    "$Root\\A\\A103-Postgres\\data\\init\\backups",
    "$Root\\A\\A104-Qdrant\\data\\snapshots",
    "$Root\\A\\A105-OpenWebUI\\data",
    "$Root\\A\\A106-LinuxLab\\workspace",
    "$Root\\A\\A107-Portainer\\data",
    "$Root\\A\\rules",
    "$Root\\P",
    "$Root\\S",
    "$Root\\backups",
    "$Root\\docs",
    "$Root\\profiles\\core\\L1",
    "$Root\\profiles\\core\\L2",
    "$Root\\profiles\\core\\L3",
    "$Root\\profiles\\product\\L1",
    "$Root\\profiles\\product\\L2",
    "$Root\\profiles\\product\\L3",
    "D:\\DataBox\\01_INBOX_RAW",
    "D:\\DataBox\\02_QUARANTINE_SCAN",
    "D:\\DataBox\\03_NORMALIZED",
    "D:\\DataBox\\04_CHUNKING_EMBED",
    "D:\\DataBox\\05_MEMORY_INDEX",
    "D:\\DataBox\\06_AGENT_WORKSPACE",
    "D:\\DataBox\\07-results",
    "D:\\DataBox\\global-skills"
)

foreach ($d in $Dirs) {
    New-Item -ItemType Directory -Force -Path $d | Out-Null
}
Write-Host "Initialized AQ Unified Engine HG directory tree at $Root and D:\\DataBox."
`;
}

export function generateMasterSsotMarkdown(opts: GeneratorOptions): string {
  const activeCount = opts.containers.filter((c) => c.active).length;
  const activeRamGiB = (
    opts.containers.filter((c) => c.active).reduce((s, c) => s + c.ramMiB, 0) / 1024
  ).toFixed(2);
  return `# الوثيقة التشغيلية التأسيسية الموحدة — AQ Unified Engine HG (نظام 360)

> **Single Source of Truth (SSOT)** — مرجع Drive (${SYSTEM_IDENTITIES.driveFolder}) و NotebookLM

## 1. الدستور التشغيلي وهيكل الهوية المزدوجة
- **الهوية المؤسسية (Microsoft Entra ID):** \`${SYSTEM_IDENTITIES.enterpriseAccount}\`
- **الحساب الاستعادي الشخصي:** \`${SYSTEM_IDENTITIES.recoveryAccount}\`
- **بوابة الإشعارات والموافقات البشرية:** \`${SYSTEM_IDENTITIES.telegramBot}\`
- **سياسة الشبكة:** الاعتماد الحصري على **NetBird Mesh** (\`${opts.serverNetbirdIp}\`) وحظر Tailscale.
- **حوكمة الذاكرة:** سقف WSL2 عند \`8.5 GiB\`، وإبقاء \`30%-40%\` من رامات Windows حرة دائماً (عدم تجاوز 70%).
- **التأسيس الصفري للذاكرة:** الحاويات الخاملة تبقى في حالة \`Stopped / Exited\` (0% RAM).

## 2. معمارية الأجهزة والأقراص
1. **السيرفر الرئيسي (Unified-EngineHG / AMRQ-server):** i5-9500TE · 24 GB RAM · 3 أقراص (C: للنظام، D: Container systems، NVMe 256GB للينكس الكامل).
2. **اللابتوب (AMR_QORASHI / A23NXX):** i3-1005G1 · 20 GB RAM · Podman على \`P:\` و \`A:\\AMR_CORE\` و \`L:\\Models Bridge\`.
3. **العقدة المحمولة (Samsung A23):** بوابة \`01_INBOX_RAW\` السريعة عبر تليجرام.
4. **الترقية القادمة (HP Z440 Workstation):** Xeon E5 · 700W PSU · دعم DDR4 ECC حتى 256GB وكروت GPU.

## 3. كتالوج الأسطول الحالي (${opts.activeProfile})
- الحاويات النشطة حالياً: **${activeCount}** من إجمالي **${opts.containers.length}** (الاستهلاك المخصص: **${activeRamGiB} GiB**).
- المجموعات الهيكلية الخاملة: **P** (12 حاوية على \`P-net\`) و **S** (12 حاوية على \`S-net\`).

## 4. السويتش الذكي والمسارات (${opts.routingMode.toUpperCase()})
${opts.switchSlots.map((s) => `- **${s.id}** (${s.env} · ${s.role}): \`${s.state}\` → \`${s.targetHost}\``).join('\n')}

## 5. جسر الربط الداخلي (\`aq-mesh-net\`)
\`AFFiNE (3010)\` ⇄ \`n8n (5678)\` ⇄ \`Dify (5001)\` ⇄ \`Ollama (11434)\` عبر \`PostgreSQL\` و \`Redis\` المشتركين ومجلد القوانين \`.aq-rules:ro\`.
`;
}

import React, { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Cpu,
  HardDrive,
  Laptop,
  Network,
  RefreshCw,
  Server,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  CLOUD_FREE_TIER_SERVICES,
  HARDWARE_NODES,
  NetBirdPeer,
  SYSTEM_IDENTITIES,
} from '../data/aqSystemData';

interface OverviewTopologyViewProps {
  peers: NetBirdPeer[];
  onCleanDuplicates: () => void;
  onRestoreAllPeers: () => void;
  onChangePeerGroup: (peerId: string, group: NetBirdPeer['nodeGroup']) => void;
  onToggleRemovePeer: (peerId: string) => void;
  serverNetbirdIp: string;
  onNavigateTab: (tab: 'fleet' | 'switch' | 'agents' | 'configs' | 'studio' | 'three') => void;
}

export const OverviewTopologyView: React.FC<OverviewTopologyViewProps> = ({
  peers,
  onCleanDuplicates,
  onRestoreAllPeers,
  onChangePeerGroup,
  onToggleRemovePeer,
  serverNetbirdIp,
  onNavigateTab,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(HARDWARE_NODES[0].id);
  const selectedNode =
    HARDWARE_NODES.find((n) => n.id === selectedNodeId) ?? HARDWARE_NODES[0];

  const duplicateCount = peers.filter((p) => p.isDuplicate).length;
  const cleanCount = peers.length - duplicateCount;

  const getNodeIcon = (id: string) => {
    if (id.includes('server')) return <Server className="w-4 h-4 shrink-0" />;
    if (id.includes('laptop')) return <Laptop className="w-4 h-4 shrink-0" />;
    if (id.includes('mobile')) return <Smartphone className="w-4 h-4 shrink-0" />;
    return <Cpu className="w-4 h-4 shrink-0" />;
  };

  return (
    <div className="space-y-8">
      {/* Executive Summary Banner */}
      <section className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--accent)]">
              <span>نظام 360 الهجين</span>
              <span aria-hidden="true">·</span>
              <span dir="ltr">{SYSTEM_IDENTITIES.enterpriseAccount}</span>
              <span aria-hidden="true">·</span>
              <span>NetBird Mesh</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--ink)] leading-tight [text-wrap:balance]">
              منظومة AQ Unified Engine HG للذكاء الاصطناعي والأتمتة الهجينة
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed">
              توزيع الأدوار بين السيرفر الرئيسي واللابتوب والعقدة المحمولة عبر شبكة مشفرة موحدة، مع تأسيس صفري للذاكرة، وسويتشات مسارات مرنة، وحوكمة صارمة تحفظ 30%–40% من رامات النظام حرة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('fleet')}
              className="px-4 py-2.5 text-xs font-medium border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--bg)] transition-colors whitespace-nowrap"
            >
              حاسبة الرام والأسطول
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('configs')}
              className="px-4 py-2.5 text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors whitespace-nowrap"
            >
              توليد ملفات التنفيذ
            </button>
          </div>
        </div>

        {/* Clean 4-column KPI strip */}
        <div className="mt-8 pt-6 border-t border-[var(--ink-faint)] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="font-mono text-[11px] text-[var(--ink-muted)]">العتاد النشط + القادم</div>
            <div className="mt-1 text-xl font-semibold text-[var(--ink)] tabular-nums">
              3 عقد + Z440
            </div>
            <div className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
              24 GB سيرفر · 20 GB لابتوب
            </div>
          </div>
          <div>
            <div className="font-mono text-[11px] text-[var(--ink-muted)]">سقف الذاكرة الحر</div>
            <div className="mt-1 text-xl font-semibold text-[var(--ink)] tabular-nums">
              30% – 40%
            </div>
            <div className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
              WSL2 Max: 8.5 GiB
            </div>
          </div>
          <div>
            <div className="font-mono text-[11px] text-[var(--ink-muted)]">مصفوفة الحاويات</div>
            <div className="mt-1 text-xl font-semibold text-[var(--ink)] tabular-nums">
              A-101 .. A-116
            </div>
            <div className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
              + 24 هيكل خامل (P & S)
            </div>
          </div>
          <div>
            <div className="font-mono text-[11px] text-[var(--ink-muted)]">أقران NetBird المسجلون</div>
            <div className="mt-1 text-xl font-semibold text-[var(--ink)] tabular-nums">
              {peers.length} أقران
            </div>
            <div className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
              {duplicateCount > 0 ? `${duplicateCount} نسخ مكررة بانتظار التنظيف` : 'الشبكة نظيفة ومقسمة'}
            </div>
          </div>
        </div>
      </section>

      {/* Hardware & Storage Partition Inspector */}
      <section className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--ink-faint)] pb-5">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              01. طبولوجيا العتاد والأقراص (Hardware & Storage Map)
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              اختر عقدة لفحص المواصفات الدقيقة، وتوزيع البارتشنات، وقواعد عزل مسار Docker عن قرص النظام C:.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 border border-[var(--ink-faint)] bg-[var(--bg)]">
            {HARDWARE_NODES.map((node) => {
              const active = node.id === selectedNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {getNodeIcon(node.id)}
                  <span>{node.hostname.split(' / ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
          {/* Selected Node Specs */}
          <div className="lg:col-span-5 space-y-5 border-b lg:border-b-0 lg:border-l border-[var(--ink-faint)] pb-6 lg:pb-0 lg:pl-6">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
                <span>البيئة: {selectedNode.envPrefix}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {selectedNode.status === 'online'
                    ? 'متصل في الخدمة'
                    : selectedNode.status === 'incoming'
                      ? selectedNode.etaText
                      : 'وضع الاستعداد'}
                </span>
              </div>
              <h3 className="mt-1 text-lg font-semibold text-[var(--ink)]">
                {selectedNode.name}
              </h3>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">
                {selectedNode.roleAr}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="font-mono text-[11px] text-[var(--ink-muted)]">المعالج (CPU)</dt>
                <dd className="mt-0.5 font-medium text-[var(--ink)] font-mono text-xs">
                  {selectedNode.cpu}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-[var(--ink-muted)]">الذاكرة (RAM)</dt>
                <dd className="mt-0.5 font-medium text-[var(--ink)] tabular-nums">
                  {selectedNode.ramTotalGb} GB ({selectedNode.ramUsableGb} usable)
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-[var(--ink-muted)]">سقف التشغيل الآمن</dt>
                <dd className="mt-0.5 font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {selectedNode.ramBudgetCapGb} GB كحد أقصى
                </dd>
              </div>
              {selectedNode.deviceId && (
                <div>
                  <dt className="font-mono text-[11px] text-[var(--ink-muted)]">معرف الجهاز</dt>
                  <dd className="mt-0.5 font-mono text-[11px] text-[var(--ink-soft)] truncate" title={selectedNode.deviceId}>
                    {selectedNode.deviceId}
                  </dd>
                </div>
              )}
            </dl>

            <div className="space-y-2 pt-3 border-t border-[var(--ink-faint)]">
              <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                النماذج المحلية المعتمدة
              </div>
              <ul className="space-y-1 text-sm text-[var(--ink-soft)]">
                {selectedNode.aiModels.map((m) => (
                  <li key={m} className="font-mono text-xs">
                    • {m}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--ink-faint)]">
              <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                البيئات والأدوات المثبتة
              </div>
              <ul className="space-y-1 text-xs text-[var(--ink-soft)]">
                {selectedNode.devTools.map((tool) => (
                  <li key={tool}>• {tool}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Partitions Map */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                <HardDrive className="w-4 h-4 text-[var(--accent)]" />
                <span>خريطة الأقراص والتخزين المعزول</span>
              </div>
              <span className="font-mono text-xs text-[var(--ink-muted)]">
                {selectedNode.storageSummary}
              </span>
            </div>

            {selectedNode.disks.length === 0 ? (
              <div className="p-6 bg-[var(--bg)] border border-[var(--ink-faint)] text-sm text-[var(--ink-soft)]">
                هذه العقدة لا تحتوي على تقسيمات قرص محلية متعددة؛ يتم توجيه مخرجاتها مباشرة إلى <span className="font-mono">DataBox/01_INBOX_RAW</span> أو قرص السيرفر عبر NetBird.
              </div>
            ) : (
              <div className="space-y-5">
                {selectedNode.disks.map((disk) => (
                  <div key={disk.diskLabel} className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-medium text-[var(--ink)]">
                      <span>{disk.diskLabel}</span>
                      <span className="font-mono tabular-nums">{disk.totalGb} GB</span>
                    </div>
                    <div className="overflow-x-auto border border-[var(--ink-faint)]">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-[var(--bg)] text-[var(--ink-muted)] border-b border-[var(--ink-faint)]">
                          <tr>
                            <th className="py-2 px-3 font-medium">القسم</th>
                            <th className="py-2 px-3 font-medium">التسمية</th>
                            <th className="py-2 px-3 font-medium">السعة</th>
                            <th className="py-2 px-3 font-medium">النظام</th>
                            <th className="py-2 px-3 font-medium">الدور التشغيلي</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--ink-faint)]">
                          {disk.partitions.map((p, idx) => (
                            <tr
                              key={`${p.drive}-${idx}`}
                              className="hover:bg-[var(--bg)]"
                            >
                              <td className="py-2 px-3 font-mono font-semibold text-[var(--ink)] whitespace-nowrap">
                                {p.drive}
                              </td>
                              <td className="py-2 px-3 text-[var(--ink-soft)] whitespace-nowrap">
                                {p.label}
                              </td>
                              <td className="py-2 px-3 font-mono tabular-nums text-[var(--ink-soft)] whitespace-nowrap">
                                {p.sizeGb} GB
                              </td>
                              <td className="py-2 px-3 font-mono text-[var(--ink-muted)] whitespace-nowrap">
                                {p.fs}
                              </td>
                              <td
                                className={`py-2 px-3 ${
                                  p.unallocated
                                    ? 'text-[var(--accent)] font-medium'
                                    : p.drive === 'C:'
                                      ? 'text-rose-700 dark:text-rose-400'
                                      : 'text-[var(--ink-soft)]'
                                }`}
                              >
                                {p.role}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* NetBird Mesh 8-Peer Cleanup & Grouping Workbench */}
      <section className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
              <Network className="w-3.5 h-3.5" />
              <span>NetBird Mesh · Azure AD SSO · حظر Tailscale</span>
            </div>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-[var(--ink)]">
              02. تشخيص وتنظيف أقران NetBird ({peers.length} أقران مسجلين)
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              محاكاة تنظيف النسخ المكررة الناتجة عن إعادة تثبيت النظام وتقسيم الأقران إلى جروبات معزولة (Devices / Containers / Cloud) مع إبقاء {cleanCount} عقد أساسية.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {duplicateCount > 0 ? (
              <button
                type="button"
                onClick={onCleanDuplicates}
                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>تنظيف المكررات ({duplicateCount})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onRestoreAllPeers}
                className="flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--bg)] transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>استعادة قائمة التشخيص الأصلية (8)</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto border border-[var(--ink-faint)]">
          <table className="w-full text-right text-sm">
            <thead className="bg-[var(--bg)] text-xs text-[var(--ink-muted)] border-b border-[var(--ink-faint)]">
              <tr>
                <th className="py-2.5 px-4 font-medium">الجهاز / القرين</th>
                <th className="py-2.5 px-4 font-medium">عنوان NetBird IP</th>
                <th className="py-2.5 px-4 font-medium">العقدة المرجعية</th>
                <th className="py-2.5 px-4 font-medium">الجروب المستهدف</th>
                <th className="py-2.5 px-4 font-medium">الحالة</th>
                <th className="py-2.5 px-4 font-medium">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ink-faint)]">
              {peers.map((peer) => (
                <tr key={peer.id} className="hover:bg-[var(--bg)]">
                  <td className="py-2.5 px-4 font-medium text-[var(--ink)] whitespace-nowrap">
                    {peer.hostname}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs tabular-nums text-[var(--ink-soft)] whitespace-nowrap">
                    {peer.ip}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-[var(--ink-muted)] whitespace-nowrap">
                    {peer.canonicalFor}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <select
                      aria-label={`مجموعة ${peer.hostname}`}
                      value={peer.nodeGroup}
                      onChange={(e) =>
                        onChangePeerGroup(
                          peer.id,
                          e.target.value as NetBirdPeer['nodeGroup']
                        )
                      }
                      className="text-xs px-2 py-1 border border-[var(--ink-faint)] bg-[var(--paper)] text-[var(--ink)]"
                    >
                      <option value="Devices">Devices</option>
                      <option value="Containers">Containers</option>
                      <option value="Cloud">Cloud</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-4 text-xs whitespace-nowrap">
                    {peer.isDuplicate ? (
                      <span className="inline-flex items-center gap-1.5 text-[var(--accent)] font-medium">
                        <span>مكرر — يوصى بالإزالة</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>أساسي نشط</span>
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onToggleRemovePeer(peer.id)}
                      disabled={peer.keepPrimary}
                      className={`text-xs font-medium px-2.5 py-1 border transition-colors ${
                        peer.keepPrimary
                          ? 'border-[var(--ink-faint)] text-[var(--ink-muted)] cursor-not-allowed'
                          : 'border-rose-700 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                      }`}
                    >
                      {peer.keepPrimary ? 'محمي' : 'إزالة'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Unified Bridge Network & Free Cloud Tier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-6 border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>الشبكة الداخلية المعزولة: {SYSTEM_IDENTITIES.internalBridgeNet}</span>
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              03. جسر الربط الداخلي (AFFiNE ⇄ n8n ⇄ Dify ⇄ Ollama)
            </h2>
            <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
              تتشارك الحاويات نفس خادم PostgreSQL و Redis عبر قواعد بيانات منفصلة (<span className="font-mono text-xs">db_dify</span>، <span className="font-mono text-xs">db_affine</span>، <span className="font-mono text-xs">db_n8n</span>) مع تمرير القوانين <span className="font-mono text-xs">.aq-rules:ro</span> للقراءة فقط.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="p-3.5 bg-[var(--bg)] border border-[var(--ink-faint)]">
              <div className="text-xs font-semibold text-[var(--ink)]">
                1. AFFiNE (:3010) → n8n (:5678)
              </div>
              <div className="mt-1 text-xs text-[var(--ink-soft)]">
                إشعار Webhook فوري عند تعديل خريطة Whiteboard أو إنشاء مهمة نحو <span className="font-mono">http://n8n:5678/webhook/affine-event</span>.
              </div>
            </div>
            <div className="p-3.5 bg-[var(--bg)] border border-[var(--ink-faint)]">
              <div className="text-xs font-semibold text-[var(--ink)]">
                2. n8n → Dify (:5001) → Ollama ({serverNetbirdIp}:11434)
              </div>
              <div className="mt-1 text-xs text-[var(--ink-soft)]">
                فحص السويتش النشط وتوجيه المهام للنماذج المحلية أو Google AI Studio مع حفظ النتائج في <span className="font-mono">DataBox/07-results</span>.
              </div>
            </div>
            <div className="p-3.5 bg-[var(--bg)] border border-[var(--ink-faint)]">
              <div className="text-xs font-semibold text-[var(--ink)]">
                3. Dify / n8n → AFFiNE GraphQL
              </div>
              <div className="mt-1 text-xs text-[var(--ink-soft)]">
                حقن الخلاصات وبطاقات المهام الفرعية تلقائياً داخل لوحات العمل عبر MCP Server.
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-6 border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
              <Cloud className="w-3.5 h-3.5" />
              <span>التكامل السحابي المجاني المساند</span>
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              04. إسناد Microsoft Azure و Google Cloud (0% تسريب بيانات)
            </h2>
          </div>

          <div className="space-y-5">
            {CLOUD_FREE_TIER_SERVICES.map((group) => (
              <div key={group.provider} className="space-y-2.5">
                <div className="font-mono text-xs font-semibold text-[var(--ink-muted)]">
                  {group.provider}
                </div>
                <div className="divide-y divide-[var(--ink-faint)] border border-[var(--ink-faint)]">
                  {group.items.map((item) => (
                    <div key={item.name} className="p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <div>
                        <div className="text-xs font-semibold text-[var(--ink)]">
                          {item.name}
                        </div>
                        <div className="text-xs text-[var(--ink-soft)] mt-0.5">
                          {item.role}
                        </div>
                      </div>
                      <span className="font-mono text-[11px] font-medium text-[var(--accent)] whitespace-nowrap shrink-0">
                        {item.tier}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

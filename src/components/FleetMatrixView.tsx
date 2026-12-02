import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Layers,
  Power,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  ContainerCategory,
  FleetContainer,
  STAGED_GROUPS,
} from '../data/aqSystemData';

interface FleetMatrixViewProps {
  containers: FleetContainer[];
  onToggleContainer: (code: string) => void;
  onApplyPreset: (preset: 'zero' | 'baseline' | 'bridge') => void;
}

const CATEGORY_LABELS: { id: 'all' | ContainerCategory; label: string }[] = [
  { id: 'all', label: 'الكل (16)' },
  { id: 'baseline', label: 'الأساسي (Baseline)' },
  { id: 'automation', label: 'الأتمتة و MCP' },
  { id: 'database', label: 'القواعد والذاكرة' },
  { id: 'interface', label: 'الواجهات' },
  { id: 'core', label: 'حاويات الكور' },
  { id: 'network', label: 'الشبكة والإدارة' },
];

export const FleetMatrixView: React.FC<FleetMatrixViewProps> = ({
  containers,
  onToggleContainer,
  onApplyPreset,
}) => {
  const [targetHost, setTargetHost] = useState<'laptop' | 'server'>('laptop');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ContainerCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const hostSpecs =
    targetHost === 'laptop'
      ? {
          name: 'AMR_QORASHI (اللابتوب)',
          totalRamGb: 20.0,
          composeBudgetGb: 6.0,
          maxSafePercent70: 14.0,
          wslCapGb: 8.5,
        }
      : {
          name: 'Unified-EngineHG (السيرفر الرئيسي)',
          totalRamGb: 24.0,
          composeBudgetGb: 16.6,
          maxSafePercent70: 16.6,
          wslCapGb: 8.5,
        };

  const activeContainers = useMemo(
    () => containers.filter((c) => c.active),
    [containers]
  );

  const totalAllocatedMiB = useMemo(
    () => activeContainers.reduce((sum, c) => sum + c.ramMiB, 0),
    [activeContainers]
  );
  const totalAllocatedGiB = totalAllocatedMiB / 1024;
  const freeWindowsRamGiB = hostSpecs.totalRamGb - totalAllocatedGiB;
  const freePercent = (freeWindowsRamGiB / hostSpecs.totalRamGb) * 100;
  const exceedsComposeBudget = totalAllocatedGiB > hostSpecs.composeBudgetGb;
  const violatesWindowsMargin = freePercent < 30;

  const filteredContainers = useMemo(() => {
    return containers.filter((c) => {
      if (categoryFilter !== 'all') {
        if (categoryFilter === 'network') {
          if (c.category !== 'network' && c.category !== 'management') return false;
        } else if (c.category !== categoryFilter) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.code.toLowerCase().includes(q) ||
          c.serviceName.toLowerCase().includes(q) ||
          c.workgroup.toLowerCase().includes(q) ||
          c.descriptionAr.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [containers, categoryFilter, searchQuery]);

  const budgetBarPercent = Math.min(
    100,
    (totalAllocatedGiB / hostSpecs.totalRamGb) * 100
  );

  return (
    <div className="space-y-8">
      {/* Live RAM Governance Calculator */}
      <section className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[var(--ink-faint)] pb-5">
          <div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
              مصفوفة الأسطول وحاسبة الذاكرة (Zero-Memory Skeletons)
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              كل الحاويات غير النشطة تبقى متوقفة (0% RAM) حتى لحظة استدعائها. فعّل الخدمات لمحاكاة استهلاك الذاكرة ومراجعة سقف الـ 70% وهامش 30%–40% للويندوز.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 p-1 border border-[var(--ink-faint)] bg-[var(--bg)]">
              <button
                type="button"
                onClick={() => setTargetHost('laptop')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  targetHost === 'laptop'
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                لابتوب (20 GB / سقف 6 GiB)
              </button>
              <button
                type="button"
                onClick={() => setTargetHost('server')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  targetHost === 'server'
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                سيرفر (24 GB / 70% سقف)
              </button>
            </div>
          </div>
        </div>

        {/* Budget Gauges & Presets */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--ink)]">
                الميزانية المخصصة على {hostSpecs.name}
              </span>
              <span className="font-mono font-semibold tabular-nums text-[var(--ink)]">
                {totalAllocatedGiB.toFixed(2)} GiB / {hostSpecs.composeBudgetGb.toFixed(1)} GiB المسموح
              </span>
            </div>

            <div className="h-3 w-full bg-[var(--bg)] border border-[var(--ink-faint)] overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  violatesWindowsMargin || exceedsComposeBudget
                    ? 'bg-rose-700'
                    : totalAllocatedGiB > hostSpecs.composeBudgetGb * 0.85
                      ? 'bg-[var(--accent)]'
                      : 'bg-emerald-700'
                }`}
                style={{ width: `${budgetBarPercent}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              <span>الحاويات النشطة: {activeContainers.length} من {containers.length}</span>
              <span>المتاح للويندوز: {freeWindowsRamGiB.toFixed(2)} GB ({freePercent.toFixed(1)}%)</span>
              <span>سقف .wslconfig: {hostSpecs.wslCapGb} GiB</span>
            </div>

            {(exceedsComposeBudget || violatesWindowsMargin) && (
              <div className="flex items-start gap-2.5 p-3 border border-rose-700 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-800 dark:text-rose-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">تنبيه حوكمة الذاكرة: </span>
                  {exceedsComposeBudget
                    ? `تم تجاوز سقف Compose المعتمد (${hostSpecs.composeBudgetGb} GiB) على هذا الجهاز. أوقف بعض الخدمات أو انقل التنفيذ إلى السيرفر / السحابة.`
                    : 'الهامش المتبقي لنظام Windows أقل من 30%.'}
                </div>
              </div>
            )}

            {!exceedsComposeBudget && !violatesWindowsMargin && (
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>التشكيلة الحالية مطابقة لدستور الذاكرة وتحافظ على استقرار النظام.</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-2">
            <button
              type="button"
              onClick={() => onApplyPreset('zero')}
              className="px-3.5 py-2 text-xs font-medium border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--bg)] transition-colors whitespace-nowrap"
            >
              إيقاف الكل (0% RAM)
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('baseline')}
              className="px-3.5 py-2 text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors whitespace-nowrap"
            >
              الأساسي الآمن (6 GiB)
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('bridge')}
              className="px-3.5 py-2 text-xs font-medium border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--bg)] transition-colors whitespace-nowrap"
            >
              منظومة الربط (Dify + n8n + AFFiNE)
            </button>
          </div>
        </div>
      </section>

      {/* Filters & Fleet Table */}
      <section className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 border border-[var(--ink-faint)] bg-[var(--bg)]">
            {CATEGORY_LABELS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  categoryFilter === cat.id
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث برمز A-101 أو الخدمة..."
              aria-label="بحث في الحاويات"
              className="editorial-input-line w-full pr-8 pl-2 py-2 text-xs placeholder:text-[var(--ink-muted)]"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-[var(--ink-faint)]">
          <table className="w-full text-right text-sm">
            <thead className="bg-[var(--bg)] text-xs text-[var(--ink-muted)] border-b border-[var(--ink-faint)]">
              <tr>
                <th className="py-3 px-4 font-medium">الرمز</th>
                <th className="py-3 px-4 font-medium">الخدمة والحاوية</th>
                <th className="py-3 px-4 font-medium">البيئة / الفتحات</th>
                <th className="py-3 px-4 font-medium">المنفذ</th>
                <th className="py-3 px-4 font-medium">الرام المخصص</th>
                <th className="py-3 px-4 font-medium">الحالة</th>
                <th className="py-3 px-4 font-medium">تحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ink-faint)]">
              {filteredContainers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-[var(--ink-muted)]">
                    لا توجد حاويات مطابقة لمعايير البحث الحالية.
                  </td>
                </tr>
              ) : (
                filteredContainers.map((c) => (
                  <tr key={c.code} className="hover:bg-[var(--bg)]">
                    <td className="py-3 px-4 font-mono font-semibold text-[var(--ink)] whitespace-nowrap">
                      {c.code}
                    </td>
                    <td className="py-3 px-4 max-w-md">
                      <div className="font-semibold text-[var(--ink)]">
                        {c.serviceName}
                      </div>
                      <div className="text-xs text-[var(--ink-soft)] mt-0.5">
                        {c.descriptionAr}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                        {c.workgroup} · <span className="font-mono">{c.containerName}</span>
                      </div>
                      {c.securityNote && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-[var(--accent)]">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          <span>{c.securityNote}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--ink-soft)] whitespace-nowrap tabular-nums">
                      <span className="font-mono font-semibold">{c.env}</span> ({c.serialRange}) · {c.slotsCount} حاوية
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[var(--ink-soft)] whitespace-nowrap">
                      {c.port}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-[var(--ink)] whitespace-nowrap">
                      {c.active ? `${c.ramMiB} MiB` : `0 MiB (سقف ${c.ramMiB})`}
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      {c.active ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                          <Cpu className="w-3.5 h-3.5" />
                          <span>نشط</span>
                        </span>
                      ) : (
                        <span className="text-[var(--ink-muted)]">
                          متوقف (0% RAM)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleContainer(c.code)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors ${
                          c.active
                            ? 'border-rose-700 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                            : 'border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--bg)]'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{c.active ? 'إيقاف' : 'تفعيل'}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* P & S Staged Zero-Memory Groups */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {STAGED_GROUPS.map((grp) => (
          <div
            key={grp.groupId}
            className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
                <Layers className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>الشبكة: {grp.networkName} · profile: {grp.profileName}</span>
              </div>
              <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
                {grp.slotsCount} هيكل خامل
              </span>
            </div>
            <h3 className="text-base font-semibold text-[var(--ink)]">
              {grp.titleAr}
            </h3>
            <p className="text-sm text-[var(--ink-soft)]">
              {grp.purposeAr}
            </p>
            <div className="pt-2 border-t border-[var(--ink-faint)] text-xs font-mono text-[var(--ink-muted)]">
              docker compose -f {grp.groupId}/compose.yaml config
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};

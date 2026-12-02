import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  GitBranch,
  RefreshCw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { RoutingMode, SwitchSlot } from '../data/aqSystemData';
import {
  generateRoutingSwitchJson,
  generateSwitchSlotsJson,
  GeneratorOptions,
} from '../utils/configGenerators';

interface SwitchRoutingViewProps {
  routingMode: RoutingMode;
  onChangeRoutingMode: (mode: RoutingMode) => void;
  switchSlots: SwitchSlot[];
  onCycleSlotState: (slotId: string) => void;
  internetAvailable: boolean;
  onToggleInternet: () => void;
  linuxHealthy: boolean;
  onToggleLinuxHealthy: () => void;
  simulatedRamPercent: number;
  onChangeSimulatedRam: (pct: number) => void;
  generatorOptions: GeneratorOptions;
}

export const SwitchRoutingView: React.FC<SwitchRoutingViewProps> = ({
  routingMode,
  onChangeRoutingMode,
  switchSlots,
  onCycleSlotState,
  internetAvailable,
  onToggleInternet,
  linuxHealthy,
  onToggleLinuxHealthy,
  simulatedRamPercent,
  onChangeSimulatedRam,
  generatorOptions,
}) => {
  const [copiedTarget, setCopiedTarget] = useState<'slots' | 'routing' | null>(null);

  const switchSlotsCode = generateSwitchSlotsJson(generatorOptions);
  const routingSwitchCode = generateRoutingSwitchJson(generatorOptions);

  const handleCopy = async (text: string, target: 'slots' | 'routing') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      // Fallback ignored in restricted frames
    }
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const ramExceeded = simulatedRamPercent > 70;

  return (
    <div className="space-y-8">
      {/* Mode & Failover Simulator */}
      <section className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[var(--ink-faint)] pb-5">
          <div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
              السويتش الذكي ومصفوفة المسارات الصفرية (Zero-Footprint Slots)
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              مفاتيح رقمية بحجم كيلوبايت (0% مساحة تخزين محجوزة) لتوجيه المهام بين Windows و Linux و Android والسحابة تلقائياً عبر الموجه المجهري <span className="font-mono">Qwen 0.5B</span>.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 border border-[var(--ink-faint)] bg-[var(--bg)] shrink-0">
            {(
              [
                { id: 'offline', label: 'محلي فقط (Offline)' },
                { id: 'hybrid', label: 'هجين (Hybrid)' },
                { id: 'turbo', label: 'القوة المجمعة (Turbo)' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeRoutingMode(mode.id)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  routingMode === mode.id
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Failover Condition Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="p-4 border border-[var(--ink-faint)] bg-[var(--bg)] flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[var(--ink)]">
                اتصال الإنترنت وبوابة السحابة
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                {internetAvailable
                  ? 'CLOUD_ON مسموح حسب الوضع'
                  : 'مقطوع — السويتش يغلق السحابة ويحول محلياً'}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleInternet}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
                internetAvailable
                  ? 'border-emerald-700 text-emerald-700 dark:text-emerald-400 bg-[var(--paper)]'
                  : 'border-rose-700 text-rose-700 dark:text-rose-400 bg-[var(--paper)]'
              }`}
            >
              {internetAvailable ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{internetAvailable ? 'متصل' : 'مقطوع'}</span>
            </button>
          </div>

          <div className="p-4 border border-[var(--ink-faint)] bg-[var(--bg)] flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[var(--ink)]">
                صحة عقدة Linux (LINUX-01)
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                {linuxHealthy
                  ? 'يعمل بصورة طبيعية'
                  : 'متعطل — تحويل فوري إلى LINUX-02 / Windows'}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleLinuxHealthy}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
                linuxHealthy
                  ? 'border-emerald-700 text-emerald-700 dark:text-emerald-400 bg-[var(--paper)]'
                  : 'border-[var(--accent)] text-[var(--accent)] bg-[var(--paper)]'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{linuxHealthy ? 'سليم' : 'فشل محاكى'}</span>
            </button>
          </div>

          <div className="p-4 border border-[var(--ink-faint)] bg-[var(--bg)] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--ink)]">
                استهلاك الرام المحاكى
              </span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  ramExceeded
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-[var(--ink)]'
                }`}
              >
                {simulatedRamPercent}% (الحد 70%)
              </span>
            </div>
            <input
              type="range"
              min={25}
              max={90}
              value={simulatedRamPercent}
              onChange={(e) => onChangeSimulatedRam(Number(e.target.value))}
              aria-label="محاكاة نسبة استهلاك الذاكرة"
              className="w-full accent-amber-700"
            />
          </div>
        </div>

        {/* Live Micro-Brain Decision Readout */}
        <div
          className={`p-4 border text-xs flex items-start gap-2.5 ${
            ramExceeded || !internetAvailable || !linuxHealthy
              ? 'border-[var(--accent)] bg-[var(--surface-active)] text-[var(--ink)]'
              : 'border-[var(--ink-faint)] bg-[var(--bg)] text-[var(--ink-soft)]'
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent)]" />
          <div className="space-y-1">
            <div className="font-semibold text-[var(--ink)]">
              قرار الموجه المجهري (Qwen 0.5B) في <span className="font-mono">n8n</span>:
            </div>
            <ul className="space-y-0.5">
              <li>
                • وضع التوجيه النشط: <span className="font-mono font-semibold">{routingMode.toUpperCase()}</span>
              </li>
              {!internetAvailable && (
                <li>• تم إغلاق بوابة السحابة (CLOUD_ON=false) وتوجيه القوالب للمسار المحلي بالكامل.</li>
              )}
              {!linuxHealthy && (
                <li>• تم تحويل مؤشر <span className="font-mono">LINUX-01</span> إلى البديل الفوري <span className="font-mono">LINUX-02</span> (Podman / Windows Fallback).</li>
              )}
              {ramExceeded && (
                <li>• تم تفعيل فرامل الذاكرة (&gt;70%): إيقاف تدفقات Dify الثقيلة وإغلاق النماذج On-Demand فوراً.</li>
              )}
              {internetAvailable && linuxHealthy && !ramExceeded && (
                <li>• جميع المسارات مستقرة ضمن سقف الذاكرة الآمن (30%–40% هامش حر).</li>
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* Switch Slots Table */}
      <section className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[var(--ink)]">
              سجل المؤشرات الرقمية المرقمة (switch-slots.json)
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              انقر على حالة أي مؤشر لتبديلها بين ACTIVE و STANDBY و DISABLED ومشاهدة تحديث ملفات JSON مباشرة.
            </p>
          </div>
          <span className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
            إجمالي الحجم: {switchSlots.reduce((s, i) => s + i.footprintKb, 0)} KB
          </span>
        </div>

        <div className="overflow-x-auto border border-[var(--ink-faint)]">
          <table className="w-full text-right text-sm">
            <thead className="bg-[var(--bg)] text-xs text-[var(--ink-muted)] border-b border-[var(--ink-faint)]">
              <tr>
                <th className="py-2.5 px-4 font-medium">المعرف</th>
                <th className="py-2.5 px-4 font-medium">البيئة / الدور</th>
                <th className="py-2.5 px-4 font-medium">الهدف المعنون</th>
                <th className="py-2.5 px-4 font-medium">الوصف</th>
                <th className="py-2.5 px-4 font-medium">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ink-faint)]">
              {switchSlots.map((slot) => (
                <tr key={slot.id} className="hover:bg-[var(--bg)]">
                  <td className="py-3 px-4 font-mono font-semibold text-[var(--ink)] whitespace-nowrap">
                    {slot.id}
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--ink-soft)] whitespace-nowrap">
                    {slot.env} · {slot.role}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[var(--ink-soft)] whitespace-nowrap">
                    {slot.targetHost}
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--ink-soft)]">
                    {slot.descriptionAr}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onCycleSlotState(slot.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-semibold border transition-colors ${
                        slot.state === 'ACTIVE'
                          ? 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                          : slot.state === 'STANDBY'
                            ? 'border-[var(--accent)] bg-[var(--surface-active)] text-[var(--accent)]'
                            : 'border-[var(--ink-faint)] bg-[var(--bg)] text-[var(--ink-muted)]'
                      }`}
                    >
                      <GitBranch className="w-3 h-3" />
                      <span>{slot.state}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live JSON Output Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[var(--ink-faint)] bg-[var(--paper)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-sm font-semibold text-[var(--ink)]">
              switch-slots.json
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(switchSlotsCode, 'slots')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-[var(--ink-faint)] text-[var(--ink)] hover:border-[var(--ink)]"
              >
                {copiedTarget === 'slots' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTarget === 'slots' ? 'تم النسخ' : 'نسخ'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownload('switch-slots.json', switchSlotsCode)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-[var(--ink)] text-[var(--bg)]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل</span>
              </button>
            </div>
          </div>
          <pre
            dir="ltr"
            className="v2-yaml-block p-4 overflow-x-auto max-h-80"
          >
            {switchSlotsCode}
          </pre>
        </div>

        <div className="border border-[var(--ink-faint)] bg-[var(--paper)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-sm font-semibold text-[var(--ink)]">
              routing-switch.json
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(routingSwitchCode, 'routing')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-[var(--ink-faint)] text-[var(--ink)] hover:border-[var(--ink)]"
              >
                {copiedTarget === 'routing' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTarget === 'routing' ? 'تم النسخ' : 'نسخ'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownload('routing-switch.json', routingSwitchCode)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-[var(--ink)] text-[var(--bg)]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل</span>
              </button>
            </div>
          </div>
          <pre
            dir="ltr"
            className="v2-yaml-block p-4 overflow-x-auto max-h-80"
          >
            {routingSwitchCode}
          </pre>
        </div>
      </div>
    </div>
  );
};

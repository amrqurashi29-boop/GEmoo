import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  generateAgentsMcpYaml,
  generateComposeYaml,
  generateEnvExample,
  generateL1BootstrapJson,
  generateL2FleetManifestJson,
  generateMasterSsotMarkdown,
  generatePrepareFoldersPs1,
  generateRoutingSwitchJson,
  generateSwitchSlotsJson,
  generateWslConfig,
  GeneratorOptions,
} from '../utils/configGenerators';

interface ConfigCenterViewProps {
  generatorOptions: GeneratorOptions;
  onChangeServerIp: (ip: string) => void;
  onChangeStorageRoot: (root: 'A:\\AMR_CORE' | 'D:\\DockerData') => void;
  onChangeProfile: (profile: 'PROFILE-CORE' | 'PROFILE-PRODUCT' | 'PROFILE-X') => void;
}

type FileKey =
  | 'ssot'
  | 'compose'
  | 'agents'
  | 'slots'
  | 'routing'
  | 'l1'
  | 'l2'
  | 'env'
  | 'wsl'
  | 'ps1';

export const ConfigCenterView: React.FC<ConfigCenterViewProps> = ({
  generatorOptions,
  onChangeServerIp,
  onChangeStorageRoot,
  onChangeProfile,
}) => {
  const [selectedFile, setSelectedFile] = useState<FileKey>('ssot');
  const [copied, setCopied] = useState(false);

  const files = useMemo(
    () => [
      {
        key: 'ssot' as const,
        filename: 'AQ-Master-SSOT.md',
        format: 'DOC',
        path: 'Google Drive/AMR_AI/AQ-Master-SSOT.md',
        descAr: 'الوثيقة التأسيسية الموحدة لـ Drive و NotebookLM.',
        content: generateMasterSsotMarkdown(generatorOptions),
      },
      {
        key: 'compose' as const,
        filename: 'compose.yaml',
        format: 'YAML',
        path: `${generatorOptions.storageRoot}\\A\\compose.yaml`,
        descAr: 'حزمة Group A بالتأسيس الصفري وسقوف الرام.',
        content: generateComposeYaml(generatorOptions),
      },
      {
        key: 'agents' as const,
        filename: 'agents-mcp-profiles.yaml',
        format: 'YAML',
        path: `${generatorOptions.storageRoot}\\profiles\\agents-mcp-profiles.yaml`,
        descAr: 'تعريف الوكلاء وخوادم MCP (GitHub, Docker, n8n, SQLite).',
        content: generateAgentsMcpYaml(generatorOptions),
      },
      {
        key: 'slots' as const,
        filename: 'switch-slots.json',
        format: 'JSON',
        path: `${generatorOptions.storageRoot}\\profiles\\switch-slots.json`,
        descAr: 'سجل المؤشرات الرقمية الصفرية (WIN/LINUX/ANDROID).',
        content: generateSwitchSlotsJson(generatorOptions),
      },
      {
        key: 'routing' as const,
        filename: 'routing-switch.json',
        format: 'JSON',
        path: `${generatorOptions.storageRoot}\\profiles\\routing-switch.json`,
        descAr: 'قواعد التعافي ومفاتيح العزل (Offline / Hybrid / Turbo).',
        content: generateRoutingSwitchJson(generatorOptions),
      },
      {
        key: 'l1' as const,
        filename: 'L1-bootstrap.json',
        format: 'JSON',
        path: `${generatorOptions.storageRoot}\\profiles\\L1\\L1-bootstrap.json`,
        descAr: 'نواة التمهيد وحماية قرص C: والأوامر المحظورة.',
        content: generateL1BootstrapJson(generatorOptions),
      },
      {
        key: 'l2' as const,
        filename: 'L2-fleet-manifest.json',
        format: 'JSON',
        path: `${generatorOptions.storageRoot}\\profiles\\L2\\L2-fleet-manifest.json`,
        descAr: 'اللقطة اللحظية للأسطول النشط وأقران NetBird.',
        content: generateL2FleetManifestJson(generatorOptions),
      },
      {
        key: 'env' as const,
        filename: '.env.example',
        format: 'ENV',
        path: `${generatorOptions.storageRoot}\\A\\.env.example`,
        descAr: 'قالب متغيرات البيئة المحلي دون رفع للأسرار.',
        content: generateEnvExample(generatorOptions),
      },
      {
        key: 'wsl' as const,
        filename: '.wslconfig',
        format: 'INI',
        path: `%UserProfile%\\.wslconfig`,
        descAr: 'تقييد ذاكرة WSL2 عند 8.5 GB لحماية هامش الويندوز.',
        content: generateWslConfig(),
      },
      {
        key: 'ps1' as const,
        filename: 'prepare-folders.ps1',
        format: 'PS1',
        path: `${generatorOptions.storageRoot}\\prepare-folders.ps1`,
        descAr: 'سكربت PowerShell آمن لإنشاء شجرة المجلدات.',
        content: generatePrepareFoldersPs1(generatorOptions),
      },
    ],
    [generatorOptions]
  );

  const activeFile = files.find((f) => f.key === selectedFile) ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAllBundle = () => {
    const bundle = files.reduce<Record<string, { targetPath: string; content: string }>>(
      (acc, f) => {
        acc[f.filename] = { targetPath: f.path, content: f.content };
        return acc;
      },
      {}
    );
    downloadFile(
      `AQ-Unified-Engine-${generatorOptions.activeProfile}-Bundle.json`,
      JSON.stringify(bundle, null, 2)
    );
  };

  return (
    <div className="border border-[var(--ink-faint)] bg-[var(--bg)] grid grid-cols-1 lg:grid-cols-12 rounded-[2px]">
      {/* Right-hand in RTL: Live Document & Code Preview Pane */}
      <section className="lg:col-span-7 bg-[var(--paper)] p-6 sm:p-10 space-y-6 order-2 lg:order-1">
        <div className="space-y-3 border-b border-[var(--ink-faint)] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-[var(--accent)]">
              معاينة الملف التنفيذي
            </span>
            <span className="font-mono text-xs text-[var(--ink-muted)]" dir="ltr">
              {activeFile.path}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4">
            <h1
              dir="ltr"
              className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--ink)] leading-tight"
            >
              {activeFile.filename}
            </h1>

            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] underline underline-offset-4 whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadFile(activeFile.filename, activeFile.content)}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل الملف</span>
              </button>
            </div>
          </div>

          <p className="text-sm text-[var(--ink-soft)]">{activeFile.descAr}</p>
        </div>

        <pre
          dir="ltr"
          className="v2-yaml-block p-6 overflow-x-auto max-h-[640px] whitespace-pre-wrap"
        >
          {activeFile.content}
        </pre>
      </section>

      {/* Left-hand in RTL: Configuration Parameters & 10-File Stack */}
      <aside className="lg:col-span-5 lg:border-r border-b lg:border-b-0 border-[var(--ink-faint)] p-6 sm:p-10 flex flex-col justify-between gap-8 order-1 lg:order-2">
        <div className="space-y-8">
          <section className="space-y-5">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
              تهيئة الحزمة التنفيذية
            </h2>

            <div className="space-y-4">
              <label className="block">
                <span className="font-mono text-[11px] text-[var(--ink-muted)] block mb-1">
                  NetBird IP للسيرفر الرئيسي
                </span>
                <input
                  type="text"
                  dir="ltr"
                  value={generatorOptions.serverNetbirdIp}
                  onChange={(e) => onChangeServerIp(e.target.value)}
                  className="editorial-input-line w-full py-1.5 font-mono text-sm"
                />
              </label>

              <label className="block">
                <span className="font-mono text-[11px] text-[var(--ink-muted)] block mb-1">
                  جذر التخزين المعزول عن قرص C:
                </span>
                <select
                  dir="ltr"
                  value={generatorOptions.storageRoot}
                  onChange={(e) =>
                    onChangeStorageRoot(e.target.value as 'A:\\AMR_CORE' | 'D:\\DockerData')
                  }
                  className="editorial-input-line w-full py-1.5 font-mono text-sm"
                >
                  <option value="A:\AMR_CORE">A:\AMR_CORE (اللابتوب / القرص الخارجي)</option>
                  <option value="D:\DockerData">D:\DockerData (السيرفر Container systems)</option>
                </select>
              </label>

              <label className="block">
                <span className="font-mono text-[11px] text-[var(--ink-muted)] block mb-1">
                  البروفايل التشغيلي النشط
                </span>
                <select
                  dir="ltr"
                  value={generatorOptions.activeProfile}
                  onChange={(e) =>
                    onChangeProfile(
                      e.target.value as 'PROFILE-CORE' | 'PROFILE-PRODUCT' | 'PROFILE-X'
                    )
                  }
                  className="editorial-input-line w-full py-1.5 font-mono text-sm"
                >
                  <option value="PROFILE-CORE">PROFILE-CORE</option>
                  <option value="PROFILE-PRODUCT">PROFILE-PRODUCT</option>
                  <option value="PROFILE-X">PROFILE-X</option>
                </select>
              </label>

              <button
                type="button"
                onClick={handleDownloadAllBundle}
                className="w-full py-3.5 px-6 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>تنزيل الحزمة الكاملة (10 ملفات)</span>
              </button>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between font-mono text-xs text-[var(--ink-muted)]">
              <span>المجموعة التأسيسية</span>
              <span className="tabular-nums">10 ملفات</span>
            </div>

            <div className="grid gap-2">
              {files.map((file) => {
                const isSelected = file.key === activeFile.key;
                return (
                  <button
                    key={file.key}
                    type="button"
                    onClick={() => setSelectedFile(file.key)}
                    className={`w-full text-right px-4 py-3 border transition-colors flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--surface-active)]'
                        : 'border-[var(--ink-faint)] hover:border-[var(--ink)] hover:bg-[var(--paper)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        dir="ltr"
                        className="font-mono text-xs font-semibold text-[var(--ink)] truncate"
                      >
                        {file.filename}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5">
                        {file.descAr}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--ink-muted)] shrink-0">
                      {file.format}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="pt-4 border-t border-[var(--ink-faint)] font-mono text-xs text-[var(--ink-muted)] space-y-1">
          <div>
            البروفايل النشط:{' '}
            <span className="text-[var(--accent)] font-semibold">
              {generatorOptions.activeProfile}
            </span>
          </div>
          <div>السيرفر: {generatorOptions.serverNetbirdIp}</div>
        </div>
      </aside>
    </div>
  );
};

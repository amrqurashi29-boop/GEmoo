import React from 'react';

export type ActiveTab =
  | 'studio'
  | 'three'
  | 'overview'
  | 'operations'
  | 'configs';

export const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'studio', label: 'مصمم الوكلاء' },
  { id: 'three', label: 'الاستوديو 3D' },
  { id: 'overview', label: 'البنية والشبكة' },
  { id: 'operations', label: 'الأسطول والتشغيل' },
  { id: 'configs', label: 'مركز الملفات' },
];

interface TopNavProps {
  activeTab: ActiveTab;
  activeProfile: 'PROFILE-CORE' | 'PROFILE-PRODUCT' | 'PROFILE-X';
  onSelectTab: (tab: ActiveTab) => void;
  onCycleProfile: () => void;
  onExportBundle: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  activeProfile,
  onSelectTab,
  onCycleProfile,
  onExportBundle,
}) => {
  return (
    <header className="col-span-full shrink-0 border-b border-[var(--ink-faint)] bg-[var(--surface)] z-30">
      <div className="h-16 px-4 sm:px-8 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => onSelectTab('studio')}
          dir="ltr"
          className="font-display text-lg sm:text-xl font-extrabold uppercase tracking-[-0.04em] text-[var(--ink)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          AQ Unified Engine HG
        </button>

        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onCycleProfile}
            title="انقر لتبديل البروفايل التشغيلي"
            dir="ltr"
            className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Active:</span>
            <span className="text-[var(--ink)] font-medium">{activeProfile}</span>
          </button>

          <button
            type="button"
            onClick={onExportBundle}
            className="px-4 py-2 text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-[2px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
          >
            تصدير الحزمة
          </button>
        </div>
      </div>

      {/* Mobile / Tablet horizontal navigation strip */}
      <nav
        aria-label="التنقل على الهاتف"
        className="lg:hidden flex items-center gap-5 px-4 pb-2.5 overflow-x-auto border-t border-[var(--ink-faint)]"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`py-2 text-xs whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'font-semibold text-[var(--ink)] border-[var(--accent)]'
                  : 'text-[var(--ink-muted)] border-transparent hover:text-[var(--ink)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};

import React from 'react';
import {
  CheckCircle2,
  Database,
  FolderLock,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  DATABOX_STAGES,
  GOVERNANCE_AGENTS,
  InboxApprovalItem,
  SYSTEM_IDENTITIES,
  WORKGROUP_PROFILES,
} from '../data/aqSystemData';

interface AgentsConstitutionViewProps {
  activeProfile: 'PROFILE-CORE' | 'PROFILE-PRODUCT' | 'PROFILE-X';
  onChangeProfile: (profile: 'PROFILE-CORE' | 'PROFILE-PRODUCT' | 'PROFILE-X') => void;
  inboxItems: InboxApprovalItem[];
  onDecideInboxItem: (id: string, decision: 'approved' | 'rejected') => void;
}

export const AgentsConstitutionView: React.FC<AgentsConstitutionViewProps> = ({
  activeProfile,
  onChangeProfile,
  inboxItems,
  onDecideInboxItem,
}) => {
  return (
    <div className="space-y-8">
      {/* 3-Layer Core Architecture & Multi-Profile Isolation */}
      <section className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[var(--ink-faint)] pb-5">
          <div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
              الدستور الطبقي (L1 / L2 / L3) وتعدد البروفايلات
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              بدل تحميل ملف ضخم يستهلك الذاكرة، يتقسم الكور إلى 3 مستويات متدرجة وتُعزل المشاريع التجارية في بروفايلات مستقلة.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 border border-[var(--ink-faint)] bg-[var(--bg)] shrink-0">
            {(['PROFILE-CORE', 'PROFILE-PRODUCT', 'PROFILE-X'] as const).map((prof) => (
              <button
                key={prof}
                type="button"
                onClick={() => onChangeProfile(prof)}
                className={`px-3 py-1.5 text-xs font-mono font-medium transition-colors whitespace-nowrap ${
                  activeProfile === prof
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {prof}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 border border-[var(--ink-faint)] bg-[var(--bg)] space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span className="font-mono font-semibold text-[var(--accent)]">L1 · Bootstrap & OS DNA</span>
              <span>بالكيلوبايت</span>
            </div>
            <h2 className="text-base font-semibold text-[var(--ink)]">
              نواة التمهيد والربط
            </h2>
            <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
              يُحقن لحظة إقلاع Windows/Linux لتحديد <span className="font-mono">ACTIVE_PROFILE={activeProfile}</span>، مفاتيح السويتش المرقمة، وسقف الرام 70% وحظر الحذف التلقائي.
            </p>
          </div>

          <div className="p-5 border border-[var(--ink-faint)] bg-[var(--bg)] space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span className="font-mono font-semibold text-[var(--accent)]">L2 · Fleet & State Manifest</span>
              <span>Dynamic JSON</span>
            </div>
            <h2 className="text-base font-semibold text-[var(--ink)]">
              خريطة الأسطول والحالة الحية
            </h2>
            <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
              توثّق البرامج المثبتة وحالة الحاويات وسجل <span className="font-mono">Last_State_Snapshot</span>؛ يتحدث تلقائياً عبر n8n و <span className="font-mono">Qwen 0.5B</span>.
            </p>
          </div>

          <div className="p-5 border border-[var(--ink-faint)] bg-[var(--bg)] space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span className="font-mono font-semibold text-[var(--accent)]">L3 · Deep Brain & Skills</span>
              <span>Lazy Loading</span>
            </div>
            <h2 className="text-base font-semibold text-[var(--ink)]">
              الدماغ الداخلي والمهارات
            </h2>
            <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
              لا تُحمّل في الرام إلا عند الحاجة عبر MCP و Qdrant؛ متزامنة في <span className="font-mono">{SYSTEM_IDENTITIES.globalSkillsLaptop}</span> و <span className="font-mono">{SYSTEM_IDENTITIES.globalSkillsServer}</span>.
            </p>
          </div>
        </div>
      </section>

      {/* 3 Core Governance Agents */}
      <section className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
            01. فريق الوكلاء الثلاثة وبوابات الحوكمة (MCP Gateways)
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            تعمل جميعها بصلاحية الاستئذان الدائم (<span className="font-mono">always_ask</span>)، وعبر شبكة NetBird حصراً، مع فرض وضع القراءة فقط (<span className="font-mono">mode=ro</span>) على SQLite.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {GOVERNANCE_AGENTS.map((agent) => (
            <article
              key={agent.id}
              className="p-5 border border-[var(--ink-faint)] bg-[var(--bg)] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="text-xs font-mono text-[var(--accent)]">
                  {agent.name}
                </div>
                <h3 className="text-base font-semibold text-[var(--ink)]">
                  {agent.roleAr}
                </h3>
                <div className="text-xs text-[var(--ink-muted)]">
                  النموذج: <span className="font-mono">{agent.modelId}</span> · الجهد: <span className="font-mono">{agent.effort}</span>
                </div>
                <ul className="pt-2 space-y-1.5 text-xs text-[var(--ink-soft)] leading-relaxed">
                  {agent.responsibilities.map((r) => (
                    <li key={r}>• {r}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[var(--ink-faint)] space-y-1.5">
                <div className="font-mono text-[11px] font-medium text-[var(--ink-muted)]">
                  أدوات MCP المربوطة:
                </div>
                <div className="text-xs font-mono text-[var(--ink)]">
                  {agent.mcpTools.join(' · ')}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* DataBox 7 Stages & Human-in-the-Loop Gate */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 border border-[var(--ink-faint)] bg-[var(--paper)] p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
            <Database className="w-3.5 h-3.5" />
            <span>هيكلة البيانات المرحلية DataBox (7 مراحل)</span>
          </div>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
            02. مسار تدفق البيانات من الاستقبال للأرشفة
          </h2>
          <div className="divide-y divide-[var(--ink-faint)] border border-[var(--ink-faint)]">
            {DATABOX_STAGES.map((st) => (
              <div key={st.stage} className="p-3.5 flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                      {st.stage}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--ink)]">
                      {st.folder}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      — {st.titleAr}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-soft)]">
                    {st.descriptionAr}
                  </p>
                </div>
                {st.requiresHumanApprove && (
                  <span className="font-mono text-[11px] font-medium text-[var(--accent)] whitespace-nowrap shrink-0">
                    بانتظار Approve
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Human-in-the-Loop Interactive Queue */}
        <section className="lg:col-span-5 border border-[var(--ink-faint)] bg-[var(--paper)] p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
            <UserCheck className="w-3.5 h-3.5" />
            <span>بوابة الفرامل البشرية · {SYSTEM_IDENTITIES.telegramBot}</span>
          </div>
          <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
            03. صندوق الموافقة قبل التكنيز (01_INBOX_RAW)
          </h2>
          <p className="text-xs text-[var(--ink-soft)]">
            لن يتم تمرير أي ملف إلى Qdrant أو Google Drive إلا بعد ضغط زر الموافقة الصريحة.
          </p>

          <div className="space-y-3">
            {inboxItems.map((item) => (
              <div
                key={item.id}
                className="p-4 border border-[var(--ink-faint)] bg-[var(--bg)] space-y-3"
              >
                <div className="space-y-1">
                  <div className="font-mono text-xs font-semibold text-[var(--ink)] truncate">
                    {item.filename}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    {item.source} · {item.sizeLabel} · {item.receivedAt}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--ink-muted)]">
                    الوجهة: {item.targetVectorCollection}
                  </div>
                </div>

                {item.status === 'pending' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onDecideInboxItem(item.id, 'approved')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>موافقة (Approve)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDecideInboxItem(item.id, 'rejected')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-rose-700 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>رفض / عزل</span>
                    </button>
                  </div>
                ) : (
                  <div
                    className={`text-xs font-medium flex items-center gap-1.5 ${
                      item.status === 'approved'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {item.status === 'approved' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>تمت الموافقة والتمرير إلى Qdrant</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>تم إيقاف التكنيز وعزل الملف</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 8 Workgroup Profiles */}
      <section className="border border-[var(--ink-faint)] bg-[var(--paper)] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
          <FolderLock className="w-3.5 h-3.5" />
          <span>مجموعات العمل الثمانية (Workgroup Profiles)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WORKGROUP_PROFILES.map((wg) => (
            <div
              key={wg.id}
              className="p-4 border border-[var(--ink-faint)] bg-[var(--bg)] space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-[var(--accent)]">
                  {wg.code}
                </span>
                <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                  {wg.internetAccess}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-[var(--ink)]">
                {wg.nameAr}
              </h3>
              <p className="text-xs text-[var(--ink-soft)] leading-relaxed">
                {wg.descriptionAr}
              </p>
              <div className="pt-1 text-[11px] font-mono text-[var(--ink-muted)]">
                {wg.containers.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

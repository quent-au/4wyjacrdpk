import {
  Database,
  Gavel,
  Inbox,
  Plus,
  ScrollText,
  Settings,
  Sparkles,
} from 'lucide-react';
import type { CaseBundle, RunPhase } from '../types';

interface SidebarProps {
  bundle: CaseBundle | null;
  phase: RunPhase;
  onNewCase: () => void;
  onOpenAutomations: () => void;
  automationCount: number;
}

const RECENT_CASES = [
  { reference: 'DON/2025/0398', site: '14 Thorne Road, Wheatley', outcome: 'Approved' },
  { reference: 'DON/2025/0371', site: 'Land off Sandy Lane, Rossington', outcome: 'Refused' },
  { reference: 'DON/2025/0344', site: '5 Bawtry Road, Bessacarr', outcome: 'Approved' },
];

export function Sidebar({
  bundle,
  phase,
  onNewCase,
  onOpenAutomations,
  automationCount,
}: SidebarProps) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-500/12 bg-slate-950/40 px-4 py-5 lg:flex">
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-violet-500 text-slate-950 shadow-lg shadow-sky-500/20">
          <Gavel className="size-4.5" strokeWidth={2.4} />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-tight text-slate-50">Determina</p>
          <p className="text-[11px] text-slate-400">AI planning casework</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onNewCase}
        className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-slate-500/20 bg-slate-100/5 px-3 py-2.5 text-sm font-medium text-slate-100 transition hover:border-sky-400/40 hover:bg-sky-400/10"
      >
        <Plus className="size-4" />
        New case
      </button>

      <nav className="mt-6 space-y-1">
        <NavItem icon={<Sparkles className="size-4" />} label="Assessment" active />
        <NavItem
          icon={<Inbox className="size-4" />}
          label="Automations"
          badge={automationCount}
          onClick={onOpenAutomations}
        />
        <NavItem icon={<ScrollText className="size-4" />} label="Policy library" />
        <NavItem icon={<Database className="size-4" />} label="Case archive" />
        <NavItem icon={<Settings className="size-4" />} label="Settings" />
      </nav>

      <div className="mt-7 min-h-0 flex-1 overflow-y-auto">
        <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Recent
        </p>
        <ul className="mt-2 space-y-1">
          {bundle && (
            <li>
              <div className="rounded-xl border border-sky-400/30 bg-sky-400/10 px-3 py-2.5">
                <p className="truncate text-xs font-medium text-sky-100">{bundle.reference}</p>
                <p className="mt-0.5 truncate text-[11px] text-sky-200/70">
                  {bundle.files.length} files ·{' '}
                  {phase === 'confirmed'
                    ? 'Confirmed'
                    : phase === 'review'
                      ? 'Awaiting review'
                      : 'In progress'}
                </p>
              </div>
            </li>
          )}
          {RECENT_CASES.map((item) => (
            <li key={item.reference}>
              <div className="rounded-xl px-3 py-2.5 transition hover:bg-slate-100/5">
                <p className="truncate text-xs font-medium text-slate-300">{item.reference}</p>
                <p className="mt-0.5 truncate text-[11px] text-slate-500">{item.site}</p>
                <span
                  className={`mt-1.5 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                    item.outcome === 'Approved'
                      ? 'bg-emerald-400/10 text-emerald-300'
                      : 'bg-rose-400/10 text-rose-300'
                  }`}
                >
                  {item.outcome}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex items-center gap-2.5 border-t border-slate-500/12 pt-4">
        <span className="grid size-8 place-items-center rounded-full bg-slate-100/10 text-xs font-semibold text-slate-200">
          RH
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs font-medium text-slate-200">Rowan Hale</p>
          <p className="truncate text-[11px] text-slate-500">Senior case officer</p>
        </div>
      </div>
    </aside>
  );
}

function NavItem({
  icon,
  label,
  active,
  badge,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: number;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition ${
        active
          ? 'bg-slate-100/8 text-slate-100'
          : 'text-slate-400 hover:bg-slate-100/5 hover:text-slate-200'
      }`}
    >
      <span className={active ? 'text-sky-300' : 'text-slate-500'}>{icon}</span>
      {label}
      {badge ? (
        <span className="ml-auto rounded-md bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

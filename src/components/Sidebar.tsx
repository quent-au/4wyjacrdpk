import { Database, Gavel, Inbox, Plus, ScrollText, Settings, Sparkles } from 'lucide-react';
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
    <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-200 bg-neutral-50 px-4 py-5 lg:flex">
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-xl bg-neutral-900 text-white">
          <Gavel className="size-4.5" strokeWidth={2.2} />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-tight text-neutral-900">Determina</p>
          <p className="text-[11px] text-neutral-500">AI planning casework</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onNewCase}
        className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm font-medium text-neutral-900 transition hover:border-neutral-400 hover:bg-neutral-100"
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
        <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
          Recent
        </p>
        <ul className="mt-2 space-y-1">
          {bundle && (
            <li>
              <div className="rounded-xl border border-neutral-900/15 bg-white px-3 py-2.5 shadow-sm">
                <p className="truncate text-xs font-medium text-neutral-900">{bundle.reference}</p>
                <p className="mt-0.5 truncate text-[11px] text-neutral-500">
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
              <div className="rounded-xl px-3 py-2.5 transition hover:bg-neutral-100">
                <p className="truncate text-xs font-medium text-neutral-700">{item.reference}</p>
                <p className="mt-0.5 truncate text-[11px] text-neutral-500">{item.site}</p>
                <span
                  className={`mt-1.5 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                    item.outcome === 'Approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {item.outcome}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex items-center gap-2.5 border-t border-neutral-200 pt-4">
        <span className="grid size-8 place-items-center rounded-full bg-neutral-200 text-xs font-semibold text-neutral-700">
          RH
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs font-medium text-neutral-900">Rowan Hale</p>
          <p className="truncate text-[11px] text-neutral-500">Senior case officer</p>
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
          ? 'bg-neutral-900 text-white'
          : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
      }`}
    >
      <span className={active ? 'text-white' : 'text-neutral-400'}>{icon}</span>
      {label}
      {badge ? (
        <span
          className={`ml-auto rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
            active ? 'bg-white/20 text-white' : 'bg-neutral-200 text-neutral-700'
          }`}
        >
          {badge}
        </span>
      ) : null}
    </button>
  );
}

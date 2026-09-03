import {
  ChevronsLeft,
  ChevronsRight,
  CircleCheck,
  Inbox,
  Mail,
  Paperclip,
  Plug,
  RefreshCw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AUTOMATION_RULES, CONNECTORS } from '../data/automations';
import { formatBytes } from '../lib/format';
import type { AutomationEmail } from '../types';

const MIN_WIDTH = 340;
const MAX_WIDTH = 760;
const DEFAULT_WIDTH = 420;

interface AutomationsPanelProps {
  open: boolean;
  emails: AutomationEmail[];
  busy: boolean;
  onToggle: () => void;
  onAnalyse: (email: AutomationEmail) => void;
  onLand: (email: AutomationEmail) => void;
}

export function AutomationsPanel({
  open,
  emails,
  busy,
  onToggle,
  onAnalyse,
  onLand,
}: AutomationsPanelProps) {
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [connectors, setConnectors] = useState(CONNECTORS);
  const [rules, setRules] = useState(AUTOMATION_RULES);
  const dragging = useRef(false);

  const newCount = emails.filter((email) => email.status !== 'analysed').length;

  const onPointerMove = useCallback((event: PointerEvent) => {
    if (!dragging.current) return;
    const next = window.innerWidth - event.clientX;
    setWidth(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, next)));
  }, []);

  const stopDrag = useCallback(() => {
    dragging.current = false;
    document.body.style.cursor = '';
  }, []);

  useEffect(() => {
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDrag);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopDrag);
    };
  }, [onPointerMove, stopDrag]);

  return (
    <aside
      style={{ width: open ? width : 56 }}
      className="relative hidden shrink-0 flex-col border-l border-slate-500/12 bg-slate-950/50 backdrop-blur-md transition-[width] duration-300 ease-out md:flex"
    >
      {open && (
        <div
          onPointerDown={() => {
            dragging.current = true;
            document.body.style.cursor = 'col-resize';
          }}
          className="absolute inset-y-0 -left-1 z-10 w-2 cursor-col-resize transition hover:bg-violet-400/30"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize automations panel"
        />
      )}

      {!open ? (
        <button
          type="button"
          onClick={onToggle}
          className="group flex h-full w-full flex-col items-center gap-3 py-4 transition hover:bg-slate-100/4"
          aria-label="Expand automations panel"
        >
          <ChevronsLeft className="size-4 text-slate-400 group-hover:text-violet-200" />
          <span className="relative grid size-8 place-items-center rounded-xl bg-violet-400/15 text-violet-200">
            <Inbox className="size-4" />
            {newCount > 0 && (
              <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-violet-400 text-[9px] font-bold text-slate-950">
                {newCount}
              </span>
            )}
          </span>
          <span
            className="mt-1 text-[11px] font-medium tracking-wider text-slate-400 group-hover:text-slate-200"
            style={{ writingMode: 'vertical-rl' }}
          >
            AUTOMATIONS
          </span>
        </button>
      ) : (
        <>
          <div className="flex shrink-0 items-center gap-2 border-b border-slate-500/12 px-4 py-3">
            <span className="grid size-8 place-items-center rounded-xl bg-violet-400/15 text-violet-200">
              <Zap className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-100">Automations</p>
              <p className="truncate text-[11px] text-slate-400">
                {connectors.filter((connector) => connector.connected).length} sources connected ·{' '}
                {newCount} waiting
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWidth((prev) => (prev >= 600 ? DEFAULT_WIDTH : MAX_WIDTH))}
              className="ml-auto rounded-lg border border-slate-500/20 p-1.5 text-slate-400 transition hover:border-violet-400/40 hover:text-violet-200"
              aria-label="Toggle panel width"
            >
              {width >= 600 ? (
                <ChevronsRight className="size-3.5" />
              ) : (
                <ChevronsLeft className="size-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onToggle}
              className="rounded-lg border border-slate-500/20 p-1.5 text-slate-400 transition hover:border-violet-400/40 hover:text-violet-200"
              aria-label="Collapse automations panel"
            >
              <ChevronsRight className="size-3.5" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            <Section icon={<Plug className="size-3.5" />} title="Connected sources">
              <div className={`grid gap-2 ${width >= 600 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {connectors.map((connector) => (
                  <div
                    key={connector.id}
                    className="panel flex items-center gap-2.5 rounded-xl px-3 py-2.5"
                  >
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-lg ${
                        connector.connected
                          ? 'bg-emerald-400/12 text-emerald-300'
                          : 'bg-slate-100/6 text-slate-400'
                      }`}
                    >
                      <Mail className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-slate-100">
                        {connector.name}
                      </p>
                      <p className="truncate text-[10px] text-slate-500">
                        {connector.connected
                          ? `${connector.detail} · synced ${connector.lastSync}`
                          : connector.detail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConnectors((prev) =>
                          prev.map((item) =>
                            item.id === connector.id
                              ? {
                                  ...item,
                                  connected: !item.connected,
                                  lastSync: item.connected ? undefined : 'just now',
                                }
                              : item,
                          ),
                        )
                      }
                      className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-medium transition ${
                        connector.connected
                          ? 'border border-slate-500/20 text-slate-400 hover:border-rose-400/40 hover:text-rose-200'
                          : 'bg-violet-400/90 text-slate-950 hover:brightness-110'
                      }`}
                    >
                      {connector.connected ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                ))}
              </div>
            </Section>

            <Section icon={<Sparkles className="size-3.5" />} title="Rules">
              <div className="panel divide-y divide-slate-500/10 rounded-xl">
                {rules.map((rule) => (
                  <label
                    key={rule.id}
                    className="flex cursor-pointer items-start gap-3 px-3 py-2.5"
                  >
                    <Switch
                      checked={rule.enabled}
                      onChange={() =>
                        setRules((prev) =>
                          prev.map((item) =>
                            item.id === rule.id ? { ...item, enabled: !item.enabled } : item,
                          ),
                        )
                      }
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-medium text-slate-100">{rule.title}</span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-400">
                        {rule.detail}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </Section>

            <Section
              icon={<Inbox className="size-3.5" />}
              title="Inbox"
              action={
                <span className="flex items-center gap-1 text-[10px] text-slate-500">
                  <RefreshCw className="size-3" />
                  synced 2 min ago
                </span>
              }
            >
              <div className={`grid gap-2 ${width >= 600 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {emails.map((email) => (
                  <EmailCard
                    key={email.id}
                    email={email}
                    busy={busy}
                    onAnalyse={() => onAnalyse(email)}
                    onLand={() => onLand(email)}
                  />
                ))}
              </div>
            </Section>
          </div>
        </>
      )}
    </aside>
  );
}

function Section({
  icon,
  title,
  action,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-5 last:mb-0">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-violet-300">{icon}</span>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          {title}
        </h2>
        {action && <span className="ml-auto">{action}</span>}
      </div>
      {children}
    </section>
  );
}

function Switch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`mt-0.5 flex h-4.5 w-8 shrink-0 items-center rounded-full p-0.5 transition ${
        checked ? 'bg-violet-400' : 'bg-slate-600/70'
      }`}
    >
      <span
        className={`size-3.5 rounded-full bg-slate-950 transition ${checked ? 'translate-x-3.5' : ''}`}
      />
    </button>
  );
}

const STATUS_STYLE: Record<AutomationEmail['status'], { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-violet-400/15 text-violet-200' },
  landed: { label: 'Landed', className: 'bg-sky-400/15 text-sky-200' },
  analysed: { label: 'Analysed', className: 'bg-emerald-400/15 text-emerald-200' },
};

function EmailCard({
  email,
  busy,
  onAnalyse,
  onLand,
}: {
  email: AutomationEmail;
  busy: boolean;
  onAnalyse: () => void;
  onLand: () => void;
}) {
  const status = STATUS_STYLE[email.status];

  return (
    <article className="panel rounded-xl p-3 transition hover:border-violet-400/30">
      <div className="flex items-center gap-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-md bg-slate-100/8 text-[10px] font-semibold text-slate-300">
          {email.fromName.slice(0, 1)}
        </span>
        <p className="min-w-0 flex-1 truncate text-xs font-medium text-slate-100">
          {email.fromName}
        </p>
        <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium ${status.className}`}>
          {status.label}
        </span>
        <span className="shrink-0 font-mono text-[10px] text-slate-500">{email.receivedAt}</span>
      </div>

      <p className="mt-2 line-clamp-2 text-xs font-medium leading-relaxed text-slate-200">
        {email.subject}
      </p>
      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
        {email.preview}
      </p>

      <ul className="mt-2 space-y-1">
        {email.attachments.map((attachment) => (
          <li
            key={attachment.name}
            className="flex items-center gap-1.5 rounded-lg bg-slate-950/40 px-2 py-1 font-mono text-[10px] text-slate-400"
          >
            <Paperclip className="size-3 shrink-0 text-slate-500" />
            <span className="min-w-0 flex-1 truncate">{attachment.name}</span>
            <span className="shrink-0">
              {attachment.fileCount ? `${attachment.fileCount} files · ` : ''}
              {formatBytes(attachment.size)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-2.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onAnalyse}
          disabled={busy}
          className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-sky-400 to-violet-500 px-2.5 py-1.5 text-[11px] font-medium text-slate-950 transition hover:brightness-110 disabled:opacity-40"
        >
          <Sparkles className="size-3" />
          Analyse these files
        </button>
        {email.status === 'new' ? (
          <button
            type="button"
            onClick={onLand}
            className="rounded-lg border border-slate-500/20 px-2.5 py-1.5 text-[11px] text-slate-300 transition hover:border-sky-400/40 hover:text-sky-100"
          >
            Land as CASE
          </button>
        ) : (
          <span className="flex items-center gap-1 text-[10px] text-slate-500">
            <CircleCheck className="size-3 text-emerald-400/70" />
            in case store
          </span>
        )}
      </div>
    </article>
  );
}

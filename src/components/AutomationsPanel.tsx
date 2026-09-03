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
      className="relative hidden shrink-0 flex-col border-l border-neutral-200 bg-neutral-50 transition-[width] duration-300 ease-out md:flex"
    >
      {open && (
        <div
          onPointerDown={() => {
            dragging.current = true;
            document.body.style.cursor = 'col-resize';
          }}
          className="absolute inset-y-0 -left-1 z-10 w-2 cursor-col-resize transition hover:bg-neutral-300"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize automations panel"
        />
      )}

      {!open ? (
        <button
          type="button"
          onClick={onToggle}
          className="group flex h-full w-full flex-col items-center gap-3 py-4 transition hover:bg-neutral-100"
          aria-label="Expand automations panel"
        >
          <ChevronsLeft className="size-4 text-neutral-400 group-hover:text-neutral-900" />
          <span className="relative grid size-8 place-items-center rounded-xl bg-neutral-900 text-white">
            <Inbox className="size-4" />
            {newCount > 0 && (
              <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-white text-[9px] font-bold text-neutral-900 shadow-sm ring-1 ring-neutral-300">
                {newCount}
              </span>
            )}
          </span>
          <span
            className="mt-1 text-[11px] font-medium tracking-wider text-neutral-500 group-hover:text-neutral-900"
            style={{ writingMode: 'vertical-rl' }}
          >
            AUTOMATIONS
          </span>
        </button>
      ) : (
        <>
          <div className="flex shrink-0 items-center gap-2 border-b border-neutral-200 bg-white px-4 py-3">
            <span className="grid size-8 place-items-center rounded-xl bg-neutral-900 text-white">
              <Zap className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-neutral-900">Automations</p>
              <p className="truncate text-[11px] text-neutral-500">
                {connectors.filter((connector) => connector.connected).length} sources connected ·{' '}
                {newCount} waiting
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWidth((prev) => (prev >= 600 ? DEFAULT_WIDTH : MAX_WIDTH))}
              className="ml-auto rounded-lg border border-neutral-300 p-1.5 text-neutral-600 transition hover:border-neutral-400 hover:bg-neutral-100"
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
              className="rounded-lg border border-neutral-300 p-1.5 text-neutral-600 transition hover:border-neutral-400 hover:bg-neutral-100"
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
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-neutral-100 text-neutral-500'
                      }`}
                    >
                      <Mail className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-neutral-900">
                        {connector.name}
                      </p>
                      <p className="truncate text-[10px] text-neutral-500">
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
                          ? 'border border-neutral-300 text-neutral-600 hover:border-neutral-400 hover:bg-neutral-100'
                          : 'bg-neutral-900 text-white hover:bg-neutral-800'
                      }`}
                    >
                      {connector.connected ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                ))}
              </div>
            </Section>

            <Section icon={<Sparkles className="size-3.5" />} title="Rules">
              <div className="panel divide-y divide-neutral-200 rounded-xl">
                {rules.map((rule) => (
                  <label key={rule.id} className="flex cursor-pointer items-start gap-3 px-3 py-2.5">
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
                      <span className="block text-xs font-medium text-neutral-900">
                        {rule.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-neutral-500">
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
                <span className="flex items-center gap-1 text-[10px] text-neutral-400">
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
        <span className="text-neutral-500">{icon}</span>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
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
        checked ? 'bg-neutral-900' : 'bg-neutral-300'
      }`}
    >
      <span
        className={`size-3.5 rounded-full bg-white transition ${checked ? 'translate-x-3.5' : ''}`}
      />
    </button>
  );
}

const STATUS_STYLE: Record<AutomationEmail['status'], { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-neutral-900 text-white' },
  landed: { label: 'Landed', className: 'bg-neutral-100 text-neutral-700' },
  analysed: { label: 'Analysed', className: 'bg-emerald-50 text-emerald-700' },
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
    <article className="panel rounded-xl p-3 transition hover:border-neutral-300">
      <div className="flex items-center gap-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-md bg-neutral-100 text-[10px] font-semibold text-neutral-700">
          {email.fromName.slice(0, 1)}
        </span>
        <p className="min-w-0 flex-1 truncate text-xs font-medium text-neutral-900">
          {email.fromName}
        </p>
        <span
          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium ${status.className}`}
        >
          {status.label}
        </span>
        <span className="shrink-0 font-mono text-[10px] text-neutral-400">{email.receivedAt}</span>
      </div>

      <p className="mt-2 line-clamp-2 text-xs font-medium leading-relaxed text-neutral-900">
        {email.subject}
      </p>
      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-neutral-500">
        {email.preview}
      </p>

      <ul className="mt-2 space-y-1">
        {email.attachments.map((attachment) => (
          <li
            key={attachment.name}
            className="flex items-center gap-1.5 rounded-lg bg-neutral-100 px-2 py-1 font-mono text-[10px] text-neutral-600"
          >
            <Paperclip className="size-3 shrink-0 text-neutral-400" />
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
          className="flex items-center gap-1.5 rounded-lg bg-neutral-900 px-2.5 py-1.5 text-[11px] font-medium text-white transition hover:bg-neutral-800 disabled:opacity-40"
        >
          <Sparkles className="size-3" />
          Analyse these files
        </button>
        {email.status === 'new' ? (
          <button
            type="button"
            onClick={onLand}
            className="rounded-lg border border-neutral-300 px-2.5 py-1.5 text-[11px] text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-100"
          >
            Land as CASE
          </button>
        ) : (
          <span className="flex items-center gap-1 text-[10px] text-neutral-500">
            <CircleCheck className="size-3 text-emerald-600" />
            in case store
          </span>
        )}
      </div>
    </article>
  );
}

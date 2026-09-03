import {
  Check,
  CircleCheck,
  Copy,
  Gavel,
  ListChecks,
  MessageSquareWarning,
  ScrollText,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { POLICY_CHIPS } from '../data/decision';
import { formatClock, formatDuration } from '../lib/format';
import { highlightReferences } from '../lib/highlight';
import type { CaseBundle, Decision, RunPhase } from '../types';

interface DecisionCardProps {
  decision: Decision;
  bundle: CaseBundle | null;
  phase: RunPhase;
  elapsed: number | null;
  confirmedAt: number | null;
  reviewNote: string;
  onConfirm: () => void;
  onRequestChanges: (note: string) => void;
}

type Tab = 'reasons' | 'conditions' | 'json';

const DECISION_STYLE: Record<Decision['decision'], { label: string; className: string }> = {
  approve: {
    label: 'Approve',
    className: 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200',
  },
  refuse: { label: 'Refuse', className: 'border-rose-400/40 bg-rose-400/15 text-rose-200' },
  split: { label: 'Split decision', className: 'border-amber-400/40 bg-amber-400/15 text-amber-200' },
};

export function DecisionCard({
  decision,
  bundle,
  phase,
  elapsed,
  confirmedAt,
  reviewNote,
  onConfirm,
  onRequestChanges,
}: DecisionCardProps) {
  const [tab, setTab] = useState<Tab>('reasons');
  const [copied, setCopied] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState('');

  const style = DECISION_STYLE[decision.decision];
  const settled = phase === 'confirmed' || phase === 'changes-requested';

  const copyJson = async () => {
    await navigator.clipboard?.writeText(JSON.stringify(decision, null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="animate-rise overflow-hidden rounded-2xl border border-violet-400/25 bg-gradient-to-b from-violet-500/10 to-slate-900/60 backdrop-blur-md">
      <div className="flex flex-wrap items-start gap-3 border-b border-slate-500/12 px-4 py-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-400/15 text-violet-200">
          <Gavel className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${style.className}`}
            >
              {style.label}
            </span>
            <span className="text-sm font-medium text-slate-50">Recommended determination</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {bundle ? `${bundle.reference} · ${bundle.name}` : 'Draft recommendation'} ·{' '}
            {decision.reasons.length} reasons · {decision.conditions.length} conditions
            {elapsed !== null ? ` · assessed in ${formatDuration(elapsed)}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={copyJson}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-500/20 px-2.5 py-1.5 text-[11px] text-slate-300 transition hover:border-violet-400/40 hover:text-violet-100"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
          {copied ? 'Copied' : 'Copy JSON'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-slate-500/12 px-4 py-3">
        {POLICY_CHIPS.map((chip) => (
          <span
            key={chip}
            className="rounded-md border border-slate-500/20 bg-slate-100/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-300"
          >
            {chip}
          </span>
        ))}
      </div>

      <div className="flex gap-1 px-3 pt-3">
        <TabButton
          active={tab === 'reasons'}
          onClick={() => setTab('reasons')}
          icon={<ScrollText className="size-3.5" />}
          label={`Reasons (${decision.reasons.length})`}
        />
        <TabButton
          active={tab === 'conditions'}
          onClick={() => setTab('conditions')}
          icon={<ListChecks className="size-3.5" />}
          label={`Conditions (${decision.conditions.length})`}
        />
        <TabButton
          active={tab === 'json'}
          onClick={() => setTab('json')}
          icon={<ShieldCheck className="size-3.5" />}
          label="Raw JSON"
        />
      </div>

      <div className="max-h-[26rem] overflow-y-auto px-4 py-3">
        {tab === 'reasons' && (
          <ol className="space-y-2.5">
            {decision.reasons.map((reason, index) => (
              <li
                key={index}
                className="flex gap-3 rounded-xl border border-slate-500/12 bg-slate-950/30 p-3"
              >
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-slate-100/8 font-mono text-[10px] text-slate-300">
                  {index + 1}
                </span>
                <p className="text-[13px] leading-relaxed text-slate-300">
                  {highlightReferences(reason)}
                </p>
              </li>
            ))}
          </ol>
        )}

        {tab === 'conditions' && (
          <ol className="space-y-2.5">
            {decision.conditions.map((condition, index) => {
              const [body, reason] = splitCondition(condition);
              return (
                <li
                  key={index}
                  className="rounded-xl border border-slate-500/12 bg-slate-950/30 p-3"
                >
                  <div className="flex gap-3">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-violet-400/15 font-mono text-[10px] text-violet-200">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] leading-relaxed text-slate-300">
                        {highlightReferences(body)}
                      </p>
                      {reason && (
                        <p className="mt-2 border-l-2 border-slate-500/25 pl-2.5 text-[11px] leading-relaxed text-slate-500">
                          <span className="font-medium text-slate-400">Reason: </span>
                          {highlightReferences(reason)}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {tab === 'json' && (
          <pre className="overflow-x-auto rounded-xl border border-slate-500/12 bg-slate-950/60 p-3 font-mono text-[11px] leading-relaxed text-slate-300">
            {JSON.stringify(decision, null, 2)}
          </pre>
        )}
      </div>

      <div className="border-t border-slate-500/12 bg-slate-950/40 px-4 py-3.5">
        {phase === 'confirmed' ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <CircleCheck className="size-4 shrink-0 text-emerald-400" />
            <p className="text-[13px] text-emerald-100">
              Confirmed by Rowan Hale{confirmedAt ? ` at ${formatClock(confirmedAt)}` : ''}. Draft
              decision notice generated with {decision.conditions.length} conditions.
            </p>
          </div>
        ) : phase === 'changes-requested' ? (
          <div className="flex flex-wrap items-start gap-2.5">
            <MessageSquareWarning className="mt-0.5 size-4 shrink-0 text-orange-300" />
            <div className="min-w-0">
              <p className="text-[13px] text-orange-100">
                Changes requested. The determination agent will re-run against the amended
                instruction.
              </p>
              {reviewNote && (
                <p className="mt-1 rounded-lg border border-orange-400/20 bg-orange-400/5 px-2.5 py-1.5 text-xs text-orange-100/80">
                  “{reviewNote}”
                </p>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs text-slate-400">
              Nothing is issued until you confirm. Review the reasons and conditions, then approve
              the recommendation or send it back with a note.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onConfirm}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-3.5 py-2 text-sm font-medium text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
              >
                <Check className="size-4" strokeWidth={2.6} />
                Confirm recommendation
              </button>
              <button
                type="button"
                onClick={() => setNoteOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-slate-500/25 px-3.5 py-2 text-sm text-slate-200 transition hover:border-orange-400/40 hover:text-orange-100"
              >
                <MessageSquareWarning className="size-4" />
                Request changes
              </button>
            </div>

            {noteOpen && !settled && (
              <div className="mt-3 animate-rise">
                <textarea
                  rows={3}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="What should the agent reconsider? e.g. re-check whether Market Lane sits inside the conservation area boundary."
                  className="w-full resize-none rounded-xl border border-slate-500/20 bg-slate-950/50 px-3 py-2.5 text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-orange-400/40 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={note.trim().length === 0}
                  onClick={() => onRequestChanges(note.trim())}
                  className="mt-2 rounded-xl bg-orange-400/90 px-3.5 py-2 text-sm font-medium text-slate-950 transition hover:brightness-110 disabled:opacity-40"
                >
                  Send back to the agent
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
        active
          ? 'bg-slate-100/10 text-slate-100'
          : 'text-slate-400 hover:bg-slate-100/5 hover:text-slate-200'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function splitCondition(condition: string): [string, string | null] {
  const index = condition.indexOf('Reason:');
  if (index === -1) return [condition, null];
  return [condition.slice(0, index).trim(), condition.slice(index + 'Reason:'.length).trim()];
}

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
  approve: { label: 'Approve', className: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
  refuse: { label: 'Refuse', className: 'border-rose-300 bg-rose-50 text-rose-800' },
  split: { label: 'Split decision', className: 'border-amber-300 bg-amber-50 text-amber-800' },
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
    <div className="animate-rise overflow-hidden rounded-2xl border border-neutral-300 bg-white shadow-sm">
      <div className="flex flex-wrap items-start gap-3 border-b border-neutral-200 px-4 py-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-neutral-900 text-white">
          <Gavel className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${style.className}`}
            >
              {style.label}
            </span>
            <span className="text-sm font-medium text-neutral-900">Recommended determination</span>
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            {bundle ? `${bundle.reference} · ${bundle.name}` : 'Draft recommendation'} ·{' '}
            {decision.reasons.length} reasons · {decision.conditions.length} conditions
            {elapsed !== null ? ` · assessed in ${formatDuration(elapsed)}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={copyJson}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-[11px] text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-100"
        >
          {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
          {copied ? 'Copied' : 'Copy JSON'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-neutral-200 bg-neutral-50 px-4 py-3">
        {POLICY_CHIPS.map((chip) => (
          <span
            key={chip}
            className="rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-neutral-700"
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
                className="flex gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3"
              >
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-white font-mono text-[10px] text-neutral-700 shadow-sm">
                  {index + 1}
                </span>
                <p className="text-[13px] leading-relaxed text-neutral-700">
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
                <li key={index} className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                  <div className="flex gap-3">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-neutral-900 font-mono text-[10px] text-white">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] leading-relaxed text-neutral-700">
                        {highlightReferences(body)}
                      </p>
                      {reason && (
                        <p className="mt-2 border-l-2 border-neutral-300 pl-2.5 text-[11px] leading-relaxed text-neutral-500">
                          <span className="font-medium text-neutral-600">Reason: </span>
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
          <pre className="overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50 p-3 font-mono text-[11px] leading-relaxed text-neutral-700">
            {JSON.stringify(decision, null, 2)}
          </pre>
        )}
      </div>

      <div className="border-t border-neutral-200 bg-neutral-50 px-4 py-3.5">
        {phase === 'confirmed' ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <CircleCheck className="size-4 shrink-0 text-emerald-600" />
            <p className="text-[13px] text-emerald-800">
              Confirmed by Rowan Hale{confirmedAt ? ` at ${formatClock(confirmedAt)}` : ''}. Draft
              decision notice generated with {decision.conditions.length} conditions.
            </p>
          </div>
        ) : phase === 'changes-requested' ? (
          <div className="flex flex-wrap items-start gap-2.5">
            <MessageSquareWarning className="mt-0.5 size-4 shrink-0 text-orange-600" />
            <div className="min-w-0">
              <p className="text-[13px] text-orange-800">
                Changes requested. The determination agent will re-run against the amended
                instruction.
              </p>
              {reviewNote && (
                <p className="mt-1 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-xs text-orange-800">
                  “{reviewNote}”
                </p>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs text-neutral-600">
              Nothing is issued until you confirm. Review the reasons and conditions, then approve
              the recommendation or send it back with a note.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onConfirm}
                className="flex items-center gap-2 rounded-xl bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                <Check className="size-4" strokeWidth={2.6} />
                Confirm recommendation
              </button>
              <button
                type="button"
                onClick={() => setNoteOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 transition hover:border-neutral-400 hover:bg-neutral-100"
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
                  className="w-full resize-none rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={note.trim().length === 0}
                  onClick={() => onRequestChanges(note.trim())}
                  className="mt-2 rounded-xl bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-40"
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
          ? 'bg-neutral-900 text-white'
          : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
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

import { FastForward, LoaderCircle, PanelRightClose, PanelRightOpen, RotateCcw } from 'lucide-react';
import { formatDuration } from '../lib/format';
import type { RunPhase } from '../types';

interface TopBarProps {
  phase: RunPhase;
  activity: string;
  elapsed: number | null;
  isStreaming: boolean;
  automationsOpen: boolean;
  onToggleAutomations: () => void;
  onSkip: () => void;
  onReset: () => void;
}

const PHASE_LABEL: Record<RunPhase, string> = {
  idle: 'Idle',
  ingesting: 'Landing bundle',
  reading: 'Reading evidence',
  deciding: 'Determining',
  review: 'Awaiting confirmation',
  confirmed: 'Confirmed',
  'changes-requested': 'Changes requested',
};

const PHASE_TONE: Record<RunPhase, string> = {
  idle: 'border-slate-500/25 bg-slate-100/5 text-slate-300',
  ingesting: 'border-sky-400/30 bg-sky-400/10 text-sky-200',
  reading: 'border-sky-400/30 bg-sky-400/10 text-sky-200',
  deciding: 'border-violet-400/30 bg-violet-400/10 text-violet-200',
  review: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  confirmed: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  'changes-requested': 'border-orange-400/30 bg-orange-400/10 text-orange-200',
};

export function TopBar({
  phase,
  activity,
  elapsed,
  isStreaming,
  automationsOpen,
  onToggleAutomations,
  onSkip,
  onReset,
}: TopBarProps) {
  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-slate-500/12 bg-slate-950/30 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${PHASE_TONE[phase]}`}
          >
            {isStreaming ? (
              <LoaderCircle className="size-3 animate-spin" />
            ) : (
              <span className="size-1.5 rounded-full bg-current" />
            )}
            {PHASE_LABEL[phase]}
          </span>
          <span className="hidden rounded-full border border-slate-500/20 px-2.5 py-1 text-[11px] text-slate-400 sm:inline">
            Demo · mocked agents
          </span>
        </div>
        <p className="mt-1.5 truncate text-sm text-slate-400">
          {activity || 'Upload a case folder or ZIP to begin an assessment.'}
        </p>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        {elapsed !== null && (
          <span className="hidden font-mono text-xs text-slate-500 sm:inline">
            {formatDuration(elapsed)}
          </span>
        )}
        {isStreaming && (
          <button
            type="button"
            onClick={onSkip}
            className="flex items-center gap-1.5 rounded-lg border border-slate-500/20 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-sky-400/40 hover:text-sky-200"
          >
            <FastForward className="size-3.5" />
            Fast-forward
          </button>
        )}
        {phase !== 'idle' && !isStreaming && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-lg border border-slate-500/20 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-slate-400/40 hover:text-slate-100"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
        )}
        <button
          type="button"
          onClick={onToggleAutomations}
          className="flex items-center gap-1.5 rounded-lg border border-slate-500/20 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-violet-400/40 hover:text-violet-200"
        >
          {automationsOpen ? (
            <PanelRightClose className="size-3.5" />
          ) : (
            <PanelRightOpen className="size-3.5" />
          )}
          Automations
        </button>
      </div>
    </header>
  );
}

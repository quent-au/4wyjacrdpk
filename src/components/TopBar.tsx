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
  idle: 'border-neutral-300 bg-white text-neutral-600',
  ingesting: 'border-neutral-900 bg-neutral-900 text-white',
  reading: 'border-neutral-900 bg-neutral-900 text-white',
  deciding: 'border-neutral-900 bg-neutral-900 text-white',
  review: 'border-amber-300 bg-amber-50 text-amber-800',
  confirmed: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  'changes-requested': 'border-orange-300 bg-orange-50 text-orange-800',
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
    <header className="flex shrink-0 items-center gap-3 border-b border-neutral-200 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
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
          <span className="hidden rounded-full border border-neutral-200 px-2.5 py-1 text-[11px] text-neutral-500 sm:inline">
            Demo · mocked agents
          </span>
        </div>
        <p className="mt-1.5 truncate text-sm text-neutral-600">
          {activity || 'Upload a case folder or ZIP to begin an assessment.'}
        </p>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        {elapsed !== null && (
          <span className="hidden font-mono text-xs text-neutral-500 sm:inline">
            {formatDuration(elapsed)}
          </span>
        )}
        {isStreaming && (
          <button
            type="button"
            onClick={onSkip}
            className="flex items-center gap-1.5 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-xs text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-100"
          >
            <FastForward className="size-3.5" />
            Fast-forward
          </button>
        )}
        {phase !== 'idle' && !isStreaming && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-xs text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-100"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
        )}
        <button
          type="button"
          onClick={onToggleAutomations}
          className="flex items-center gap-1.5 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-xs text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-100"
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

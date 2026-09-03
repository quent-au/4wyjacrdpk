import { useCallback, useRef, useState } from 'react';
import { CASE_DECISION } from '../data/decision';
import { DECISION_SCRIPT } from '../data/decisionScript';
import { READER_SCRIPT, type ScriptStep } from '../data/readerScript';
import type { AgentId, CaseBundle, RunState, TimelineEvent, ToolCall } from '../types';

const INITIAL_STATE: RunState = {
  phase: 'idle',
  activity: '',
  prompt: '',
  bundle: null,
  events: [],
  decision: null,
  startedAt: null,
  finishedAt: null,
  confirmedAt: null,
  reviewNote: '',
};

let eventSeq = 0;
const nextEventId = (prefix: string) => `${prefix}-${++eventSeq}`;

export interface AgentRunController {
  state: RunState;
  startRun: (bundle: CaseBundle, prompt: string) => void;
  skipAhead: () => void;
  reset: () => void;
  confirmDecision: () => void;
  requestChanges: (note: string) => void;
  isStreaming: boolean;
}

export function useAgentRun(): AgentRunController {
  const [state, setState] = useState<RunState>(INITIAL_STATE);
  const runToken = useRef(0);
  const speed = useRef(1);
  const pendingSleep = useRef<{ id: number; resolve: () => void } | null>(null);

  const sleep = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      const id = window.setTimeout(resolve, Math.max(0, ms / speed.current));
      pendingSleep.current = { id, resolve };
    });
  }, []);

  const skipAhead = useCallback(() => {
    speed.current = 60;
    const pending = pendingSleep.current;
    if (pending) {
      window.clearTimeout(pending.id);
      pending.resolve();
      pendingSleep.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    runToken.current += 1;
    speed.current = 1;
    const pending = pendingSleep.current;
    if (pending) window.clearTimeout(pending.id);
    pendingSleep.current = null;
    setState(INITIAL_STATE);
  }, []);

  const startRun = useCallback(
    (bundle: CaseBundle, prompt: string) => {
      runToken.current += 1;
      const token = runToken.current;
      speed.current = 1;
      const alive = () => runToken.current === token;

      const append = (event: TimelineEvent) =>
        setState((prev) => ({ ...prev, events: [...prev.events, event] }));

      const patch = (partial: Partial<RunState>) => setState((prev) => ({ ...prev, ...partial }));

      const finishAgent = (id: string) =>
        setState((prev) => ({
          ...prev,
          events: prev.events.map((event) =>
            event.id === id && event.type === 'agent' ? { ...event, status: 'done' } : event,
          ),
        }));

      const addCall = (eventId: string, call: ToolCall) =>
        setState((prev) => ({
          ...prev,
          events: prev.events.map((event) =>
            event.id === eventId && event.type === 'tools'
              ? { ...event, calls: [...event.calls, call] }
              : event,
          ),
        }));

      const resolveCall = (eventId: string, callId: string, chars: number) =>
        setState((prev) => ({
          ...prev,
          events: prev.events.map((event) =>
            event.id === eventId && event.type === 'tools'
              ? {
                  ...event,
                  calls: event.calls.map((call) =>
                    call.id === callId ? { ...call, status: 'done', chars } : call,
                  ),
                }
              : event,
          ),
        }));

      const playScript = async (script: ScriptStep[], agentId: AgentId) => {
        for (const step of script) {
          if (!alive()) return;

          if (step.kind === 'note') {
            append({
              type: 'note',
              id: nextEventId('note'),
              agentId,
              text: step.text,
              tone: step.tone,
            });
            await sleep(900);
            continue;
          }

          const eventId = nextEventId('tools');
          patch({ activity: step.activity });
          append({ type: 'tools', id: eventId, agentId, label: step.label, calls: [] });
          await sleep(260);

          const callIds = step.calls.map((_, index) => `${eventId}-call-${index}`);

          for (const [index, call] of step.calls.entries()) {
            if (!alive()) return;
            addCall(eventId, {
              id: callIds[index],
              name: call.name,
              params: call.params,
              status: 'running',
            });
            await sleep(step.calls.length > 8 ? 70 : 130);
          }

          await sleep(520);

          for (const [index, call] of step.calls.entries()) {
            if (!alive()) return;
            resolveCall(eventId, callIds[index], call.chars);
            await sleep(step.calls.length > 8 ? 90 : 200);
          }

          await sleep(420);
        }
      };

      setState({
        ...INITIAL_STATE,
        phase: 'ingesting',
        activity: 'Landing the case bundle',
        prompt,
        bundle,
        startedAt: Date.now(),
      });

      void (async () => {
        await sleep(700);
        if (!alive()) return;

        append({
          type: 'note',
          id: nextEventId('note'),
          agentId: 'reader',
          text: `${bundle.files.length} files landed from ${sourceLabel(bundle)}. Bundle registered as ${bundle.reference}.`,
        });

        await sleep(600);
        if (!alive()) return;

        const readerEventId = nextEventId('agent');
        patch({ phase: 'reading', activity: 'Reading the case bundle' });
        append({
          type: 'agent',
          id: readerEventId,
          agentId: 'reader',
          title: 'Evidence & Policy Reader',
          subtitle: 'Reading the case documents and the policies they engage',
          status: 'running',
        });

        await playScript(READER_SCRIPT, 'reader');
        if (!alive()) return;
        finishAgent(readerEventId);
        await sleep(700);
        if (!alive()) return;

        const decisionEventId = nextEventId('agent');
        patch({ phase: 'deciding', activity: 'Determining decision based on the read context' });
        append({
          type: 'agent',
          id: decisionEventId,
          agentId: 'determination',
          title: 'Determination Agent',
          subtitle: 'Determining the decision based on the read context',
          status: 'running',
        });

        await playScript(DECISION_SCRIPT, 'determination');
        if (!alive()) return;
        finishAgent(decisionEventId);

        await sleep(500);
        if (!alive()) return;

        speed.current = 1;
        patch({
          phase: 'review',
          activity: 'Awaiting your confirmation',
          decision: CASE_DECISION,
          finishedAt: Date.now(),
        });
      })();
    },
    [sleep],
  );

  const confirmDecision = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: 'confirmed',
      activity: 'Decision confirmed',
      confirmedAt: Date.now(),
    }));
  }, []);

  const requestChanges = useCallback((note: string) => {
    setState((prev) => ({
      ...prev,
      phase: 'changes-requested',
      activity: 'Changes requested',
      confirmedAt: Date.now(),
      reviewNote: note,
    }));
  }, []);

  return {
    state,
    startRun,
    skipAhead,
    reset,
    confirmDecision,
    requestChanges,
    isStreaming:
      state.phase === 'ingesting' || state.phase === 'reading' || state.phase === 'deciding',
  };
}

function sourceLabel(bundle: CaseBundle): string {
  switch (bundle.source) {
    case 'zip':
      return 'a ZIP archive';
    case 'folder':
      return 'an uploaded folder';
    case 'email':
      return bundle.landedFrom ? `email from ${bundle.landedFrom}` : 'an email automation';
    default:
      return 'the demo bundle';
  }
}

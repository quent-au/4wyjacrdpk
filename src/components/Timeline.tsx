import { CircleCheck, Info, LoaderCircle, Scale, ScrollText, TriangleAlert } from 'lucide-react';
import type { AgentId, TimelineEvent } from '../types';
import { ToolGroup } from './ToolGroup';

const AGENT_ICON: Record<AgentId, React.ReactNode> = {
  reader: <ScrollText className="size-4" />,
  determination: <Scale className="size-4" />,
};

export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="space-y-2.5">
      {events.map((event) => {
        if (event.type === 'agent') {
          return (
            <div key={event.id} className="animate-rise pt-3">
              <div className="flex items-center gap-3 rounded-2xl border border-neutral-300 bg-neutral-50 px-3.5 py-3">
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-xl bg-neutral-900 text-white ${
                    event.status === 'running' ? 'animate-pulse-ring' : ''
                  }`}
                >
                  {AGENT_ICON[event.agentId]}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-neutral-900">
                    {event.title}
                  </span>
                  <span className="block truncate text-xs text-neutral-600">{event.subtitle}</span>
                </span>
                <span className="ml-auto shrink-0">
                  {event.status === 'running' ? (
                    <LoaderCircle className="size-4 animate-spin text-neutral-900" />
                  ) : (
                    <CircleCheck className="size-4 text-emerald-600" />
                  )}
                </span>
              </div>
            </div>
          );
        }

        if (event.type === 'note') {
          const flagged = event.tone === 'flag';
          return (
            <div
              key={event.id}
              className="flex animate-rise items-start gap-2.5 px-1 py-1 text-[13px] leading-relaxed"
            >
              <span className={`mt-0.5 shrink-0 ${flagged ? 'text-amber-600' : 'text-neutral-400'}`}>
                {flagged ? <TriangleAlert className="size-3.5" /> : <Info className="size-3.5" />}
              </span>
              <p className={flagged ? 'text-amber-800' : 'text-neutral-700'}>{event.text}</p>
            </div>
          );
        }

        return (
          <ToolGroup
            key={event.id}
            label={event.label}
            calls={event.calls}
            agentId={event.agentId}
          />
        );
      })}
    </div>
  );
}

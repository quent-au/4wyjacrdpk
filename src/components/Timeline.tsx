import { CircleCheck, Info, LoaderCircle, ScrollText, Scale, TriangleAlert } from 'lucide-react';
import type { AgentId, TimelineEvent } from '../types';
import { ToolGroup } from './ToolGroup';

const AGENT_ICON: Record<AgentId, React.ReactNode> = {
  reader: <ScrollText className="size-4" />,
  determination: <Scale className="size-4" />,
};

const AGENT_STYLE: Record<AgentId, { ring: string; bg: string; text: string }> = {
  reader: { ring: 'border-sky-400/30', bg: 'bg-sky-400/12', text: 'text-sky-200' },
  determination: { ring: 'border-violet-400/30', bg: 'bg-violet-400/12', text: 'text-violet-200' },
};

export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="space-y-2.5">
      {events.map((event) => {
        if (event.type === 'agent') {
          const style = AGENT_STYLE[event.agentId];
          return (
            <div key={event.id} className="animate-rise pt-3">
              <div className={`flex items-center gap-3 rounded-2xl border ${style.ring} ${style.bg} px-3.5 py-3`}>
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-xl bg-slate-950/40 ${style.text} ${
                    event.status === 'running' ? 'animate-pulse-ring' : ''
                  }`}
                >
                  {AGENT_ICON[event.agentId]}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-slate-50">
                    {event.title}
                  </span>
                  <span className="block truncate text-xs text-slate-300/80">{event.subtitle}</span>
                </span>
                <span className="ml-auto shrink-0">
                  {event.status === 'running' ? (
                    <LoaderCircle className={`size-4 animate-spin ${style.text}`} />
                  ) : (
                    <CircleCheck className="size-4 text-emerald-400" />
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
              <span className={`mt-0.5 shrink-0 ${flagged ? 'text-amber-300' : 'text-slate-500'}`}>
                {flagged ? <TriangleAlert className="size-3.5" /> : <Info className="size-3.5" />}
              </span>
              <p className={flagged ? 'text-amber-100/90' : 'text-slate-300'}>{event.text}</p>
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

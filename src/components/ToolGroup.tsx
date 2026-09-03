import { ChevronDown, CircleCheck, LoaderCircle, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { formatChars, shortenPath } from '../lib/format';
import type { AgentId, ToolCall } from '../types';

interface ToolGroupProps {
  label: string;
  calls: ToolCall[];
  agentId: AgentId;
}

/** Reads under this length came back as a stub, usually a filename variant that does not exist. */
const STUB_CHARS = 300;

export function ToolGroup({ label, calls, agentId }: ToolGroupProps) {
  const [collapsed, setCollapsed] = useState(false);
  const done = calls.filter((call) => call.status === 'done');
  const chars = done.reduce((total, call) => total + (call.chars ?? 0), 0);
  const running = calls.length === 0 || done.length < calls.length;
  const accent = agentId === 'reader' ? 'text-sky-300' : 'text-violet-300';

  return (
    <div className="panel overflow-hidden rounded-2xl">
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition hover:bg-slate-100/4"
      >
        {running ? (
          <LoaderCircle className={`size-3.5 shrink-0 animate-spin ${accent}`} />
        ) : (
          <CircleCheck className="size-3.5 shrink-0 text-emerald-400" />
        )}
        <span className="min-w-0 truncate text-xs font-medium text-slate-200">{label}</span>
        <span className="ml-auto flex shrink-0 items-center gap-2 font-mono text-[10px] text-slate-500">
          <span>
            {done.length}/{calls.length || '…'}
          </span>
          {chars > 0 && <span className="hidden sm:inline">{formatChars(chars)}</span>}
          <ChevronDown className={`size-3.5 transition ${collapsed ? '-rotate-90' : ''}`} />
        </span>
      </button>

      {!collapsed && calls.length > 0 && (
        <ul className="max-h-96 overflow-y-auto border-t border-slate-500/12 py-1.5">
          {calls.map((call) => (
            <ToolRow key={call.id} call={call} accent={accent} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ToolRow({ call, accent }: { call: ToolCall; accent: string }) {
  const isStub = call.status === 'done' && (call.chars ?? 0) < STUB_CHARS;

  return (
    <li
      title={call.params}
      className="flex animate-rise items-center gap-2 px-3.5 py-[5px] font-mono text-[11px]"
    >
      <span className={`shrink-0 ${accent}`}>{call.name}</span>
      <span className="min-w-0 flex-1 truncate text-slate-400">{shortenPath(call.params, 2)}</span>
      {call.status === 'running' ? (
        <span className="flex shrink-0 items-center gap-1 text-slate-500">
          <LoaderCircle className="size-3 animate-spin" />
          <span className="hidden sm:inline">running</span>
        </span>
      ) : isStub ? (
        <span className="flex shrink-0 items-center gap-1 text-amber-300/80">
          <TriangleAlert className="size-3" />
          {formatChars(call.chars ?? 0)}
        </span>
      ) : (
        <span className="shrink-0 rounded-md bg-emerald-400/10 px-1.5 py-0.5 text-emerald-300/90">
          {formatChars(call.chars ?? 0)}
        </span>
      )}
    </li>
  );
}

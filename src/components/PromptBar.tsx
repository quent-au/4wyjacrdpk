import { ArrowUp, FileArchive, FolderUp, LoaderCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { RunPhase } from '../types';

interface PromptBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onPickFolder: () => void;
  onPickZip: () => void;
  phase: RunPhase;
  busy: boolean;
  hint: string | null;
}

const SUGGESTIONS = [
  'Assess this case against the adopted Doncaster Local Plan',
  'Check heritage and conservation area constraints',
  'Draft conditions if the scheme is acceptable',
];

export function PromptBar({
  value,
  onChange,
  onSubmit,
  onPickFolder,
  onPickZip,
  phase,
  busy,
  hint,
}: PromptBarProps) {
  const textarea = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const element = textarea.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${Math.min(element.scrollHeight, 176)}px`;
  }, [value]);

  const locked = phase !== 'idle';

  return (
    <div className="shrink-0 border-t border-slate-500/12 bg-slate-950/45 px-4 pb-4 pt-3 backdrop-blur-md sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        {phase === 'idle' && (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onChange(suggestion)}
                className="rounded-full border border-slate-500/20 bg-slate-100/4 px-3 py-1.5 text-[11px] text-slate-400 transition hover:border-sky-400/35 hover:text-sky-100"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <div
          className={`panel rounded-2xl px-3 py-2.5 transition ${
            locked ? 'opacity-70' : 'focus-within:border-sky-400/40'
          }`}
        >
          <textarea
            ref={textarea}
            rows={1}
            value={value}
            disabled={locked}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                onSubmit();
              }
            }}
            placeholder={
              busy || phase === 'ingesting' || phase === 'reading' || phase === 'deciding'
                ? 'The agents are working on this case…'
                : locked
                  ? 'Reset the case to start another assessment…'
                  : 'Ask for an assessment, or describe what to check…'
            }
            className="w-full resize-none bg-transparent px-1 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />

          <div className="mt-1.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPickFolder}
              disabled={locked}
              className="flex items-center gap-1.5 rounded-lg border border-slate-500/20 px-2.5 py-1.5 text-[11px] text-slate-300 transition hover:border-sky-400/40 hover:text-sky-100 disabled:opacity-40"
            >
              <FolderUp className="size-3.5" />
              Folder
            </button>
            <button
              type="button"
              onClick={onPickZip}
              disabled={locked}
              className="flex items-center gap-1.5 rounded-lg border border-slate-500/20 px-2.5 py-1.5 text-[11px] text-slate-300 transition hover:border-sky-400/40 hover:text-sky-100 disabled:opacity-40"
            >
              <FileArchive className="size-3.5" />
              ZIP
            </button>
            <span className="ml-1 hidden truncate text-[11px] text-slate-500 sm:inline">
              Reader + determination agents · Doncaster Local Plan
            </span>
            <button
              type="button"
              onClick={onSubmit}
              disabled={locked}
              className="ml-auto grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-violet-500 text-slate-950 transition hover:brightness-110 disabled:opacity-40"
              aria-label="Run assessment"
            >
              {busy ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <ArrowUp className="size-4" strokeWidth={2.6} />
              )}
            </button>
          </div>
        </div>

        <p className="mt-2 h-4 text-center text-[11px] text-slate-500">
          {hint ?? 'Fully mocked for demonstration — no documents leave the browser.'}
        </p>
      </div>
    </div>
  );
}

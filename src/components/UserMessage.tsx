import type { CaseBundle } from '../types';
import { CaseFilesCard } from './CaseFilesCard';

interface UserMessageProps {
  prompt: string;
  bundle: CaseBundle | null;
}

export function UserMessage({ prompt, bundle }: UserMessageProps) {
  return (
    <div className="animate-rise space-y-2.5">
      {bundle && <CaseFilesCard bundle={bundle} />}
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-md border border-slate-500/15 bg-slate-100/6 px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-100">
          {prompt}
        </p>
      </div>
    </div>
  );
}

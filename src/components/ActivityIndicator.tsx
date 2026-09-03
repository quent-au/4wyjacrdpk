import { LoaderCircle } from 'lucide-react';

interface ActivityIndicatorProps {
  activity: string;
  done: number;
  total: number;
}

export function ActivityIndicator({ activity, done, total }: ActivityIndicatorProps) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="animate-fade panel sticky bottom-0 rounded-2xl px-3.5 py-3">
      <div className="flex items-center gap-2.5">
        <LoaderCircle className="size-3.5 shrink-0 animate-spin text-sky-300" />
        <p className="min-w-0 flex-1 truncate text-xs text-slate-200">{activity}</p>
        {total > 0 && (
          <span className="shrink-0 font-mono text-[10px] text-slate-500">
            {done}/{total} calls
          </span>
        )}
      </div>
      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-slate-500/15">
        {total > 0 ? (
          <div
            style={{ width: `${Math.max(4, percent)}%` }}
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-400 transition-[width] duration-300 ease-out"
          />
        ) : (
          <div className="h-full w-1/3 animate-sweep rounded-full bg-gradient-to-r from-transparent via-sky-400 to-transparent" />
        )}
      </div>
    </div>
  );
}

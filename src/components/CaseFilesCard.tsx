import { ChevronDown, FileText, Folder, Inbox } from 'lucide-react';
import { useState } from 'react';
import { groupByFolder } from '../lib/caseFiles';
import { formatBytes } from '../lib/format';
import type { CaseBundle } from '../types';

const SOURCE_LABEL: Record<CaseBundle['source'], string> = {
  folder: 'Folder upload',
  zip: 'ZIP archive',
  email: 'Email automation',
  demo: 'Sample bundle',
};

export function CaseFilesCard({ bundle }: { bundle: CaseBundle }) {
  const [open, setOpen] = useState(false);
  const groups = groupByFolder(bundle.files);

  return (
    <div className="panel overflow-hidden rounded-2xl shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-neutral-50"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-neutral-100 text-neutral-900">
          {bundle.source === 'email' ? <Inbox className="size-4" /> : <Folder className="size-4" />}
        </span>
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-medium text-neutral-900">{bundle.name}</span>
            <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] text-neutral-700">
              {bundle.reference}
            </span>
          </span>
          <span className="mt-0.5 block truncate text-xs text-neutral-500">
            {SOURCE_LABEL[bundle.source]} · {bundle.files.length} files ·{' '}
            {formatBytes(bundle.totalSize)}
            {bundle.landedFrom ? ` · landed from ${bundle.landedFrom}` : ''}
          </span>
        </span>
        <ChevronDown
          className={`ml-auto size-4 shrink-0 text-neutral-400 transition ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="max-h-72 animate-fade overflow-y-auto border-t border-neutral-200 px-4 py-3">
          {groups.map((group) => (
            <div key={group.folder} className="mb-3 last:mb-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                {group.folder}
              </p>
              <ul className="mt-1.5 space-y-1">
                {group.files.map((file) => (
                  <li key={file.id} className="flex items-center gap-2 text-xs">
                    <FileText className="size-3.5 shrink-0 text-neutral-400" />
                    <span className="min-w-0 flex-1 truncate text-neutral-700">{file.name}</span>
                    <span className="shrink-0 font-mono text-[10px] text-neutral-400">
                      {formatBytes(file.size)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

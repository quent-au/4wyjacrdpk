import { FileArchive, FolderUp, LoaderCircle, Sparkles, Upload } from 'lucide-react';
import { useState } from 'react';

interface DropzoneProps {
  busy: boolean;
  onDropItems: (items: DataTransferItemList, files: FileList) => void;
  onPickFolder: () => void;
  onPickZip: () => void;
  onLoadDemo: () => void;
}

export function Dropzone({ busy, onDropItems, onPickFolder, onPickZip, onLoadDemo }: DropzoneProps) {
  const [dragging, setDragging] = useState(false);

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        onDropItems(event.dataTransfer.items, event.dataTransfer.files);
      }}
      className={`relative overflow-hidden rounded-2xl border border-dashed p-8 text-center transition ${
        dragging
          ? 'border-sky-400/70 bg-sky-400/10'
          : 'border-slate-500/25 bg-slate-900/40 hover:border-slate-400/40'
      }`}
    >
      {dragging && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px animate-sweep bg-gradient-to-r from-transparent via-sky-300 to-transparent" />
      )}

      <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-slate-500/20 bg-slate-100/5 text-sky-300">
        {busy ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : (
          <Upload className="size-5" strokeWidth={2.2} />
        )}
      </span>

      <p className="mt-4 text-sm font-medium text-slate-100">
        {busy ? 'Unpacking the bundle…' : 'Drop a case folder or ZIP archive here'}
      </p>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
        Everything stays in the browser for this demo. Application forms, plans, statements and
        consultation replies are indexed before the agents start reading.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onPickFolder}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-violet-500 px-3.5 py-2 text-sm font-medium text-slate-950 shadow-lg shadow-sky-500/20 transition hover:brightness-110 disabled:opacity-50"
        >
          <FolderUp className="size-4" />
          Upload folder
        </button>
        <button
          type="button"
          onClick={onPickZip}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl border border-slate-500/25 bg-slate-100/5 px-3.5 py-2 text-sm text-slate-200 transition hover:border-sky-400/40 hover:text-sky-100 disabled:opacity-50"
        >
          <FileArchive className="size-4" />
          Upload ZIP
        </button>
        <button
          type="button"
          onClick={onLoadDemo}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-400 transition hover:text-slate-100 disabled:opacity-50"
        >
          <Sparkles className="size-4" />
          Use sample case
        </button>
      </div>
    </div>
  );
}

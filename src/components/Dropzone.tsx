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
          ? 'border-neutral-900 bg-neutral-100'
          : 'border-neutral-300 bg-neutral-50 hover:border-neutral-400'
      }`}
    >
      {dragging && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px animate-sweep bg-gradient-to-r from-transparent via-neutral-900 to-transparent" />
      )}

      <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-neutral-200 bg-white text-neutral-900">
        {busy ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : (
          <Upload className="size-5" strokeWidth={2.2} />
        )}
      </span>

      <p className="mt-4 text-sm font-medium text-neutral-900">
        {busy ? 'Unpacking the bundle…' : 'Drop a case folder or ZIP archive here'}
      </p>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-neutral-500">
        Everything stays in the browser for this demo. Application forms, plans, statements and
        consultation replies are indexed before the agents start reading.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onPickFolder}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
        >
          <FolderUp className="size-4" />
          Upload folder
        </button>
        <button
          type="button"
          onClick={onPickZip}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 transition hover:border-neutral-400 hover:bg-neutral-100 disabled:opacity-50"
        >
          <FileArchive className="size-4" />
          Upload ZIP
        </button>
        <button
          type="button"
          onClick={onLoadDemo}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-neutral-500 transition hover:text-neutral-900 disabled:opacity-50"
        >
          <Sparkles className="size-4" />
          Use sample case
        </button>
      </div>
    </div>
  );
}

import { Gavel, Inbox, ScrollText, Sparkles } from 'lucide-react';
import { Dropzone } from './Dropzone';

interface EmptyStateProps {
  busy: boolean;
  onDropItems: (items: DataTransferItemList, files: FileList) => void;
  onPickFolder: () => void;
  onPickZip: () => void;
  onLoadDemo: () => void;
  onOpenAutomations: () => void;
}

const STAGES = [
  {
    icon: <ScrollText className="size-4" />,
    title: 'Reads the bundle',
    body: 'Every document is opened, filename variants are reconciled and the engaged local plan policies are pulled page by page.',
  },
  {
    icon: <Gavel className="size-4" />,
    title: 'Determines the outcome',
    body: 'A second agent tests the scheme against each policy, separates outstanding information from actual harm and drafts conditions.',
  },
  {
    icon: <Inbox className="size-4" />,
    title: 'Lands cases for you',
    body: 'Connect a mailbox and case files arrive on their own, ready for a one-click assessment.',
  },
];

export function EmptyState({
  busy,
  onDropItems,
  onPickFolder,
  onPickZip,
  onLoadDemo,
  onOpenAutomations,
}: EmptyStateProps) {
  return (
    <div className="mx-auto w-full max-w-3xl animate-rise px-4 py-10 sm:px-6">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] text-neutral-600">
        <Sparkles className="size-3 text-neutral-900" />
        Two agents, one audit trail
      </span>

      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
        Assess a planning case against the policies that actually apply.
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600">
        Upload a case folder or ZIP archive. The reader agent works through the submitted documents
        and consultation replies, then the determination agent drafts a recommendation with reasons
        and conditions for you to confirm.
      </p>

      <div className="mt-8">
        <Dropzone
          busy={busy}
          onDropItems={onDropItems}
          onPickFolder={onPickFolder}
          onPickZip={onPickZip}
          onLoadDemo={onLoadDemo}
        />
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {STAGES.map((stage, index) => (
          <div key={stage.title} className="panel rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-lg bg-neutral-100 text-neutral-900">
                {stage.icon}
              </span>
              <span className="font-mono text-[11px] text-neutral-400">0{index + 1}</span>
            </div>
            <p className="mt-3 text-sm font-medium text-neutral-900">{stage.title}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">{stage.body}</p>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onOpenAutomations}
        className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-left transition hover:border-neutral-300 hover:bg-neutral-100"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-white text-neutral-900 shadow-sm">
          <Inbox className="size-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium text-neutral-900">
            Set up an email automation
          </span>
          <span className="block truncate text-xs text-neutral-600">
            Two mailboxes are connected in this demo and five messages are waiting to be analysed.
          </span>
        </span>
        <span className="ml-auto shrink-0 text-xs font-medium text-neutral-900">Open panel</span>
      </button>
    </div>
  );
}

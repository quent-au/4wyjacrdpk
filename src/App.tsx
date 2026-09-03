import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator } from './components/ActivityIndicator';
import { AutomationsPanel } from './components/AutomationsPanel';
import { DecisionCard } from './components/DecisionCard';
import { EmptyState } from './components/EmptyState';
import { PromptBar } from './components/PromptBar';
import { Sidebar } from './components/Sidebar';
import { Timeline } from './components/Timeline';
import { TopBar } from './components/TopBar';
import { UserMessage } from './components/UserMessage';
import { AUTOMATION_EMAILS } from './data/automations';
import { buildDemoCaseFiles } from './data/demoCase';
import { DECISION_SCRIPT } from './data/decisionScript';
import { READER_SCRIPT } from './data/readerScript';
import { useAgentRun } from './hooks/useAgentRun';
import { useFilePickers } from './hooks/useFilePickers';
import { buildBundle, readDroppedItems, readPickedFiles } from './lib/caseFiles';
import type { AutomationEmail, CaseBundle, CaseSource } from './types';

const DEFAULT_PROMPT =
  'Assess this case against the adopted Doncaster Local Plan and recommend a determination with reasons and conditions.';

const TOTAL_CALLS = [...READER_SCRIPT, ...DECISION_SCRIPT].reduce(
  (total, step) => (step.kind === 'tools' ? total + step.calls.length : total),
  0,
);

export default function App() {
  const { state, startRun, skipAhead, reset, confirmDecision, requestChanges, isStreaming } =
    useAgentRun();
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [automationsOpen, setAutomationsOpen] = useState(false);
  const [emails, setEmails] = useState<AutomationEmail[]>(AUTOMATION_EMAILS);
  const [now, setNow] = useState(() => Date.now());
  const scrollArea = useRef<HTMLDivElement>(null);

  const elapsed = state.startedAt ? (state.finishedAt ?? now) - state.startedAt : null;

  const doneCalls = useMemo(
    () =>
      state.events.reduce(
        (total, event) =>
          event.type === 'tools'
            ? total + event.calls.filter((call) => call.status === 'done').length
            : total,
        0,
      ),
    [state.events],
  );

  const showHint = useCallback((message: string) => {
    setHint(message);
    window.setTimeout(() => setHint(null), 4200);
  }, []);

  const launch = useCallback(
    (bundle: CaseBundle, instruction?: string) => {
      startRun(bundle, instruction ?? (prompt.trim() || DEFAULT_PROMPT));
    },
    [prompt, startRun],
  );

  const ingest = useCallback(
    async (read: () => Promise<ReturnType<typeof buildDemoCaseFiles>>, source: CaseSource) => {
      setBusy(true);
      try {
        const files = await read();
        if (files.length === 0) {
          showHint('No readable files were found in that drop — try a folder or a ZIP archive.');
          return;
        }
        launch(buildBundle(files, source));
      } catch (error) {
        console.error(error);
        showHint('That bundle could not be unpacked. A folder or a ZIP archive works best.');
      } finally {
        setBusy(false);
      }
    },
    [launch, showHint],
  );

  const handlePicked = useCallback(
    (fileList: FileList, source: CaseSource) => {
      void ingest(() => readPickedFiles(fileList), source);
    },
    [ingest],
  );

  const { openFolder, openZip, inputs } = useFilePickers(handlePicked);

  const handleDropItems = useCallback(
    (items: DataTransferItemList, files: FileList) => {
      void ingest(async () => {
        const walked = await readDroppedItems(items);
        return walked.length > 0 ? walked : readPickedFiles(files);
      }, 'folder');
    },
    [ingest],
  );

  const loadDemoCase = useCallback(() => {
    launch(
      buildBundle(buildDemoCaseFiles(), 'demo', {
        name: 'case-001 · 22 Market Lane, Bessacarr',
        reference: 'DON/2025/0412',
      }),
    );
  }, [launch]);

  const analyseEmail = useCallback(
    (email: AutomationEmail) => {
      setEmails((prev) =>
        prev.map((item) => (item.id === email.id ? { ...item, status: 'analysed' } : item)),
      );
      setAutomationsOpen(false);
      launch(
        buildBundle(buildDemoCaseFiles(), 'email', {
          name: `${email.reference} · ${email.attachments[0]?.name ?? 'attachments'}`,
          reference: email.reference,
          landedFrom: email.from,
        }),
        `Analyse the files attached to “${email.subject}” and recommend a determination.`,
      );
    },
    [launch],
  );

  const landEmail = useCallback((email: AutomationEmail) => {
    setEmails((prev) =>
      prev.map((item) => (item.id === email.id ? { ...item, status: 'landed' } : item)),
    );
  }, []);

  const handleSubmit = useCallback(() => {
    if (state.phase !== 'idle') return;
    if (!state.bundle) {
      showHint('Attach a case folder or ZIP archive first — or try the sample case.');
      openFolder();
      return;
    }
    launch(state.bundle);
  }, [launch, openFolder, showHint, state.bundle, state.phase]);

  // `?demo=sample` opens straight into a run, `&skip=1` lands on the decision.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (autoStarted.current) return;
    const params = new URLSearchParams(window.location.search);
    const id = window.setTimeout(() => {
      autoStarted.current = true;
      if (params.has('panel')) setAutomationsOpen(true);
      if (params.get('demo') !== 'sample') return;
      loadDemoCase();
      if (params.has('skip')) skipAhead();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadDemoCase, skipAhead]);

  useEffect(() => {
    if (!state.startedAt || state.finishedAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [state.startedAt, state.finishedAt]);

  useEffect(() => {
    if (!isStreaming) return;
    const area = scrollArea.current;
    if (area) area.scrollTo({ top: area.scrollHeight, behavior: 'smooth' });
  }, [state.events, isStreaming]);

  useEffect(() => {
    if (state.decision) {
      const area = scrollArea.current;
      if (area) area.scrollTo({ top: area.scrollHeight, behavior: 'smooth' });
    }
  }, [state.decision]);

  const started = state.phase !== 'idle';

  return (
    <div className="flex h-full app-backdrop">
      {inputs}

      <Sidebar
        bundle={state.bundle}
        phase={state.phase}
        onNewCase={reset}
        onOpenAutomations={() => setAutomationsOpen(true)}
        automationCount={emails.filter((email) => email.status !== 'analysed').length}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar
          phase={state.phase}
          activity={state.activity}
          elapsed={elapsed}
          isStreaming={isStreaming}
          automationsOpen={automationsOpen}
          onToggleAutomations={() => setAutomationsOpen((open) => !open)}
          onSkip={skipAhead}
          onReset={reset}
        />

        <div ref={scrollArea} className="min-h-0 flex-1 overflow-y-auto">
          {!started ? (
            <EmptyState
              busy={busy}
              onDropItems={handleDropItems}
              onPickFolder={openFolder}
              onPickZip={openZip}
              onLoadDemo={loadDemoCase}
              onOpenAutomations={() => setAutomationsOpen(true)}
            />
          ) : (
            <div className="mx-auto w-full max-w-3xl space-y-3 px-4 py-6 sm:px-6">
              <UserMessage prompt={state.prompt} bundle={state.bundle} />
              <Timeline events={state.events} />
              {isStreaming && (
                <ActivityIndicator
                  activity={state.activity}
                  done={doneCalls}
                  total={TOTAL_CALLS}
                />
              )}
              {state.decision && (
                <DecisionCard
                  decision={state.decision}
                  bundle={state.bundle}
                  phase={state.phase}
                  elapsed={elapsed}
                  confirmedAt={state.confirmedAt}
                  reviewNote={state.reviewNote}
                  onConfirm={confirmDecision}
                  onRequestChanges={requestChanges}
                />
              )}
            </div>
          )}
        </div>

        <PromptBar
          value={prompt}
          onChange={setPrompt}
          onSubmit={handleSubmit}
          onPickFolder={openFolder}
          onPickZip={openZip}
          phase={state.phase}
          busy={busy}
          hint={hint}
        />
      </main>

      <AutomationsPanel
        open={automationsOpen}
        emails={emails}
        busy={isStreaming || busy}
        onToggle={() => setAutomationsOpen((open) => !open)}
        onAnalyse={analyseEmail}
        onLand={landEmail}
      />
    </div>
  );
}

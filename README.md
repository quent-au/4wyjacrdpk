# Determina — AI planning casework (UI demo)

A React + TypeScript + Tailwind CSS front end for an AI planning-casework assistant. Upload a case
folder or a ZIP archive as a CASE file and two agents run over it: a reader agent that opens every
document and pulls the local plan policies it engages, then a determination agent that drafts a
recommendation with reasons and conditions for a case officer to confirm.

**Everything is mocked for demonstration purposes.** There is no backend: the tool calls, policy
reads, decision and email inbox are all scripted in `src/data`. The only real work the browser does
is reading the file tree you upload (including expanding ZIP archives with JSZip) so the case bundle
on screen reflects your own files.

## Running it

```bash
npm install
npm run dev
```

Then open the printed URL (http://localhost:5173). `npm run build` produces a production bundle and
`npm run lint` runs oxlint.

Handy links for showing the demo without touching the file picker:

| URL | Opens on |
| --- | --- |
| `/` | The upload screen |
| `/?demo=sample` | A live run over the sample case, streaming tool calls |
| `/?demo=sample&skip=1` | The finished recommendation, awaiting confirmation |
| `/?panel=1` | The upload screen with the automations panel expanded |

## What the demo does

1. **Upload a CASE file.** Drop a folder or ZIP onto the dropzone, use the folder/ZIP buttons in the
   prompt bar, or press *Use sample case*. Folder drops are walked recursively via the filesystem
   entries API and ZIPs are expanded in the browser.
2. **The reader agent streams its tool calls.** `readDoc` and `readPolicyPages` calls are issued in
   parallel batches, exactly as they arrive in a real run, and each result reports the character
   count it returned. Reads that come back under 300 characters are flagged as stubs — those are the
   filename variants that do not exist.
3. **The determination agent takes over.** It weighs each engaged policy, classifies every consultee
   concern as either outstanding information or actual planning harm, and drafts the recommendation.
4. **You confirm.** The decision card shows the outcome, ten reasons and twelve conditions with the
   policy references highlighted, plus the raw JSON payload. Nothing is issued until you confirm, and
   you can send the recommendation back to the agent with a note instead.
5. **Automations panel.** A horizontally expandable panel on the right (collapse to a rail, drag its
   edge to resize, or snap it wide for a two-column layout) holds the email connectors, the landing
   rules, and an inbox where each message can be landed as a CASE file or analysed straight away.

## Project structure

```
src/
  App.tsx                 Layout and run orchestration
  components/             Prompt bar, timeline, decision card, automations panel, …
  data/                   Mocked tool-call scripts, decision payload, inbox and connectors
  hooks/useAgentRun.ts    Scripted two-agent run engine (streaming, fast-forward, reset)
  hooks/useFilePickers.tsx  Shared hidden folder/ZIP inputs
  lib/caseFiles.ts        Folder, drop and ZIP ingestion into a case bundle
```

## Swapping in a real backend

`useAgentRun` is the seam. It owns the phases (`ingesting → reading → deciding → review`), the
timeline events and the decision payload. Replacing the scripted `playScript` calls with a streamed
response from the backend — server-sent events or a websocket emitting the same tool-call and result
shapes from `src/types.ts` — leaves every component unchanged.

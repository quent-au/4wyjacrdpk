export type CaseSource = 'folder' | 'zip' | 'email' | 'demo';

export interface CaseFile {
  id: string;
  /** Path relative to the uploaded root, e.g. `case-001/heritage_statement.pdf`. */
  path: string;
  name: string;
  ext: string;
  size: number;
}

export interface CaseBundle {
  id: string;
  name: string;
  reference: string;
  source: CaseSource;
  files: CaseFile[];
  totalSize: number;
  receivedAt: number;
  /** Set when the bundle was landed by an automation rather than uploaded by hand. */
  landedFrom?: string;
}

export type ToolCallStatus = 'running' | 'done';

export interface ToolCall {
  id: string;
  name: string;
  params: string;
  status: ToolCallStatus;
  chars?: number;
}

export type TimelineEvent =
  | {
      type: 'agent';
      id: string;
      agentId: AgentId;
      title: string;
      subtitle: string;
      status: 'running' | 'done';
    }
  | {
      type: 'note';
      id: string;
      agentId: AgentId;
      text: string;
      tone?: 'default' | 'flag';
    }
  | {
      type: 'tools';
      id: string;
      agentId: AgentId;
      label: string;
      calls: ToolCall[];
    };

export type AgentId = 'reader' | 'determination';

export type RunPhase =
  | 'idle'
  | 'ingesting'
  | 'reading'
  | 'deciding'
  | 'review'
  | 'confirmed'
  | 'changes-requested';

export interface Decision {
  decision: 'approve' | 'refuse' | 'split';
  reasons: string[];
  conditions: string[];
}

export interface RunState {
  phase: RunPhase;
  activity: string;
  prompt: string;
  bundle: CaseBundle | null;
  events: TimelineEvent[];
  decision: Decision | null;
  startedAt: number | null;
  finishedAt: number | null;
  confirmedAt: number | null;
  reviewNote: string;
}

export interface EmailAttachment {
  name: string;
  size: number;
  fileCount?: number;
}

export type EmailStatus = 'new' | 'landed' | 'analysed';

export interface AutomationEmail {
  id: string;
  from: string;
  fromName: string;
  subject: string;
  preview: string;
  receivedAt: string;
  reference: string;
  status: EmailStatus;
  attachments: EmailAttachment[];
}

export interface Connector {
  id: string;
  name: string;
  detail: string;
  connected: boolean;
  lastSync?: string;
}

export interface AutomationRule {
  id: string;
  title: string;
  detail: string;
  enabled: boolean;
}

import type { AutomationEmail, AutomationRule, Connector } from '../types';

export const CONNECTORS: Connector[] = [
  {
    id: 'gmail',
    name: 'Gmail',
    detail: 'planning.casework@doncaster.gov.uk',
    connected: true,
    lastSync: '2 min ago',
  },
  {
    id: 'outlook',
    name: 'Outlook 365',
    detail: 'Shared development-management mailbox',
    connected: false,
  },
  {
    id: 'imap',
    name: 'IMAP / SMTP',
    detail: 'mail.doncaster.gov.uk · validation inbox',
    connected: true,
    lastSync: '11 min ago',
  },
  {
    id: 'portal',
    name: 'Planning Portal feed',
    detail: 'Submissions and validation packs',
    connected: false,
  },
];

export const AUTOMATION_RULES: AutomationRule[] = [
  {
    id: 'land-attachments',
    title: 'Land attachments as CASE files',
    detail: 'Anything with a case reference in the subject becomes a case bundle.',
    enabled: true,
  },
  {
    id: 'unzip',
    title: 'Unpack ZIP archives on arrival',
    detail: 'Expands nested archives and de-duplicates filename variants.',
    enabled: true,
  },
  {
    id: 'auto-read',
    title: 'Run the reader agent automatically',
    detail: 'Starts document and policy reading as soon as a bundle lands.',
    enabled: false,
  },
  {
    id: 'notify',
    title: 'Notify the case officer when a decision is drafted',
    detail: 'Emails the assigned officer a link to review reasons and conditions.',
    enabled: true,
  },
];

export const AUTOMATION_EMAILS: AutomationEmail[] = [
  {
    id: 'mail-1',
    fromName: 'Planning Administration',
    from: 'planning.admin@doncaster.gov.uk',
    subject: 'DON/2025/0412 — 22 Market Lane, Bessacarr — full case bundle',
    preview:
      'Validated this morning. Bundle contains the application form, plans, heritage and flood statements plus all consultation replies received to date.',
    receivedAt: '08:42',
    reference: 'DON/2025/0412',
    status: 'new',
    attachments: [
      { name: 'case-001.zip', size: 24_117_248, fileCount: 21 },
      { name: 'validation-checklist.pdf', size: 184_320 },
    ],
  },
  {
    id: 'mail-2',
    fromName: 'Harrowgate Architects',
    from: 'agent@harrowgatearchitects.co.uk',
    subject: 'Re: DON/2025/0412 — additional plans and noise compliance statement',
    preview:
      'Please find the supporting statement on internal noise compliance and the amended elevations following your comments on the roller shutter.',
    receivedAt: '08:15',
    reference: 'DON/2025/0412',
    status: 'new',
    attachments: [
      { name: 'internal-noise-compliance.pdf', size: 612_352 },
      { name: 'existing-and-proposed-elevations-rev-b.pdf', size: 2_248_704 },
      { name: 'roller-shutter-removal-statement.pdf', size: 198_656 },
    ],
  },
  {
    id: 'mail-3',
    fromName: 'Yorkshire Water Consultations',
    from: 'consultations@yorkshirewater.co.uk',
    subject: 'Consultation response — surface and foul water drainage design',
    preview:
      'We have no objection to the submitted drainage design subject to a Construction Environmental Management Plan and bunding of any liquid storage tanks.',
    receivedAt: 'Yesterday',
    reference: 'DON/2025/0412',
    status: 'landed',
    attachments: [{ name: 'yw-drainage-response.pdf', size: 341_504 }],
  },
  {
    id: 'mail-4',
    fromName: 'Tree Officer',
    from: 'treeofficer@doncaster.gov.uk',
    subject: 'TPO oak T1 — arboricultural comments on 22 Market Lane',
    preview:
      'The oak adjacent to the plot is protected. I cannot confirm from the submitted layout whether the dwelling sits within the root protection area.',
    receivedAt: 'Yesterday',
    reference: 'DON/2025/0412',
    status: 'landed',
    attachments: [{ name: 'tree-officer-comments.docx', size: 46_080 }],
  },
  {
    id: 'mail-5',
    fromName: 'Planning Portal',
    from: 'noreply@planningportal.co.uk',
    subject: 'New application received — 4 Sandy Lane, Rossington',
    preview:
      'A new householder application has been submitted for your authority. The submission pack is attached for validation.',
    receivedAt: 'Mon 14:07',
    reference: 'DON/2025/0431',
    status: 'analysed',
    attachments: [{ name: 'case-014-submission.zip', size: 9_732_096, fileCount: 12 }],
  },
];

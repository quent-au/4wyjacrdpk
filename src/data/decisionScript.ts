import type { ScriptStep } from './readerScript';

export const DECISION_SCRIPT: ScriptStep[] = [
  {
    kind: 'note',
    text: 'Read context loaded. Identifying the determinative policies and the tests each one sets.',
  },
  {
    kind: 'tools',
    label: 'Testing the scheme against each engaged policy',
    activity: 'Determining decision based on the read context',
    calls: [
      { name: 'weighPolicy', params: 'Policy 10 — Residential Policy Areas', chars: 2140 },
      { name: 'weighPolicy', params: 'Policy 13 — Parking, cycle storage and EV charging', chars: 1876 },
      { name: 'weighPolicy', params: 'Policy 29 — Biodiversity and geodiversity', chars: 1544 },
      { name: 'weighPolicy', params: 'Policy 32 — Trees, hedgerows and TPO oak T1', chars: 2380 },
      { name: 'weighPolicy', params: 'Policy 37 — Heritage assets and conservation areas', chars: 1122 },
      { name: 'weighPolicy', params: 'Policies 41, 42, 44 — Design, character and amenity', chars: 3260 },
      { name: 'weighPolicy', params: 'Policy 54 — Source Protection Zone 3 and groundwater', chars: 1408 },
      { name: 'weighPolicy', params: 'Policy 55 — Land contamination (former sand pit)', chars: 1795 },
      { name: 'weighPolicy', params: 'Policy 56 — Surface and foul water drainage', chars: 2673 },
      { name: 'weighPolicy', params: 'Policy 57 — Flood risk and the sequential test', chars: 1230 },
    ],
  },
  {
    kind: 'note',
    text: 'Nine consultation responses reconciled. No consultee raises an objection that cannot be resolved by condition.',
  },
  {
    kind: 'tools',
    label: 'Separating outstanding information from harm',
    activity: 'Separating outstanding information from planning harm',
    calls: [
      { name: 'classifyConcern', params: 'Tree Officer — root protection area uncertainty', chars: 940 },
      { name: 'classifyConcern', params: 'Pollution Control — preliminary risk assessment outstanding', chars: 812 },
      { name: 'classifyConcern', params: 'Highways — cycle storage and EV charging not demonstrated', chars: 768 },
      { name: 'classifyConcern', params: 'LLFA — written confirmation from Yorkshire Water', chars: 1024 },
    ],
  },
  {
    kind: 'note',
    text: 'Each outstanding matter is information yet to be finalised rather than demonstrated harm, so all four are capable of being secured by condition.',
    tone: 'flag',
  },
  {
    kind: 'tools',
    label: 'Drafting the recommendation',
    activity: 'Drafting reasons and conditions',
    calls: [
      { name: 'draftReasons', params: 'balance of policy compliance, 10 reasons', chars: 6418 },
      { name: 'draftConditions', params: 'pre-commencement and pre-occupation, 12 conditions', chars: 9204 },
      { name: 'checkConditionTests', params: 'necessary, relevant, enforceable, precise, reasonable', chars: 2110 },
    ],
  },
];

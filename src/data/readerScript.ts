export interface ScriptCall {
  name: string;
  params: string;
  chars: number;
}

export type ScriptStep =
  | { kind: 'note'; text: string; tone?: 'default' | 'flag' }
  | { kind: 'tools'; label: string; activity: string; calls: ScriptCall[] };

const CASE_ROOT = 'data/extracted/doncaster/applications/case-001';
const LOCAL_PLAN = 'data/extracted/local_policy/Doncaster_Local_Plan_Adopted_23_Sept_2021.json';

/**
 * Transcript of the reader agent as captured from a real run against case-001.
 * Calls inside a group are issued in parallel, so they all appear before any result lands.
 */
export const READER_SCRIPT: ScriptStep[] = [
  {
    kind: 'note',
    text: 'Case bundle mounted. Building a document index and resolving filename variants.',
  },
  {
    kind: 'tools',
    label: 'Locating the application form',
    activity: 'Reading the application form',
    calls: [
      { name: 'readDoc', params: `${CASE_ROOT}/application-form-no-personal-data.json`, chars: 15276 },
      { name: 'readDoc', params: `${CASE_ROOT}/application_form_no_personal_data.json`, chars: 14363 },
    ],
  },
  {
    kind: 'note',
    text: 'Application form parsed: erection of one replacement dwelling with double garage, 22 Market Lane, Bessacarr.',
  },
  {
    kind: 'tools',
    label: 'Reading the submitted documents and consultation replies',
    activity: 'Reading case documents',
    calls: [
      {
        name: 'readDoc',
        params: `${CASE_ROOT}/additional_plans_information_supporting_statement_internal_noise_compliance.json`,
        chars: 3728,
      },
      {
        name: 'readDoc',
        params: `${CASE_ROOT}/additional_plans_information_supporting_statement_removal_of_unauthorised_roller_shutter.json`,
        chars: 1270,
      },
      { name: 'readDoc', params: `${CASE_ROOT}/consultation_reply_design_and_conservation.json`, chars: 4173 },
      { name: 'readDoc', params: `${CASE_ROOT}/consultation_reply_eho_2.json`, chars: 7885 },
      { name: 'readDoc', params: `${CASE_ROOT}/consultation_reply_environmental_health.json`, chars: 3369 },
      { name: 'readDoc', params: `${CASE_ROOT}/consultation_reply_planning_policy_town_centres.json`, chars: 2960 },
      { name: 'readDoc', params: `${CASE_ROOT}/consultation_reply_waste_and_recycling.json`, chars: 8281 },
      { name: 'readDoc', params: `${CASE_ROOT}/design_and_access_statement.json`, chars: 7489 },
      { name: 'readDoc', params: `${CASE_ROOT}/existing_and_proposed_elevations.json`, chars: 5771 },
      { name: 'readDoc', params: `${CASE_ROOT}/existing_floor_plans.json`, chars: 720 },
      { name: 'readDoc', params: `${CASE_ROOT}/flood_risk_assessment.json`, chars: 2890 },
      { name: 'readDoc', params: `${CASE_ROOT}/heritage_statement.json`, chars: 3534 },
      { name: 'readDoc', params: `${CASE_ROOT}/proposed_floor_plans.json`, chars: 2254 },
      { name: 'readDoc', params: `${CASE_ROOT}/consultation_reply_design-and-conservation.json`, chars: 156 },
      { name: 'readDoc', params: `${CASE_ROOT}/consultation_reply-eho-2.json`, chars: 138 },
      { name: 'readDoc', params: `${CASE_ROOT}/consultation_reply-environmental-health.json`, chars: 153 },
      { name: 'readDoc', params: `${CASE_ROOT}/consultation_reply-planning-policy-town-centres.json`, chars: 161 },
      { name: 'readDoc', params: `${CASE_ROOT}/consultation_reply-waste-and-recycling.json`, chars: 152 },
      { name: 'readDoc', params: `${CASE_ROOT}/design-and-access-statement-refused.json`, chars: 695 },
      { name: 'readDoc', params: `${CASE_ROOT}/existing_and_proposed_elevations_superseded.json`, chars: 1695 },
      { name: 'readDoc', params: `${CASE_ROOT}/flood-risk-assessment.json`, chars: 2002 },
    ],
  },
  {
    kind: 'note',
    text: '21 documents read. Superseded elevations and the refused design and access statement are kept as planning history only.',
    tone: 'flag',
  },
  {
    kind: 'tools',
    label: 'Reading the engaged policies from the adopted local plan',
    activity: 'Reading local plan policies',
    calls: [
      { name: 'readPolicyPages', params: `${LOCAL_PLAN}, [27, 28, 29, 30, 31, 32]`, chars: 21458 },
      { name: 'readPolicyPages', params: `${LOCAL_PLAN}, [97, 98, 99]`, chars: 10233 },
      { name: 'readPolicyPages', params: `${LOCAL_PLAN}, [143, 144, 145, 146, 147]`, chars: 17904 },
      { name: 'readPolicyPages', params: `${LOCAL_PLAN}, [138, 139, 140, 141]`, chars: 14126 },
      { name: 'readPolicyPages', params: `${LOCAL_PLAN}, [158, 159, 160]`, chars: 9847 },
      { name: 'readPolicyPages', params: `${LOCAL_PLAN}, [162, 163, 164, 165, 166, 167]`, chars: 22015 },
      { name: 'readPolicyPages', params: `${LOCAL_PLAN}, [116, 117, 118, 119, 120, 121, 122, 123, 124]`, chars: 31672 },
      { name: 'readPolicyPages', params: `${LOCAL_PLAN}, [127, 128, 129, 130, 131, 132, 133, 134]`, chars: 28450 },
      { name: 'readPolicyPages', params: `${LOCAL_PLAN}, [201, 202, 203, 204]`, chars: 12988 },
    ],
  },
  {
    kind: 'tools',
    label: 'Checking designations and supplementary guidance',
    activity: 'Checking designations',
    calls: [
      {
        name: 'readDoc',
        params: 'data/extracted/local_policy/bessacarr_conservation_area_appraisal.json',
        chars: 6412,
      },
      {
        name: 'readDoc',
        params: 'data/extracted/local_policy/flood_risk_spd_sequential_test.json',
        chars: 4890,
      },
      {
        name: 'readPolicyPages',
        params: `${LOCAL_PLAN}, [312, 313, 314]`,
        chars: 8127,
      },
    ],
  },
  {
    kind: 'note',
    text: 'Market Lane is not listed among the roads in the Bessacarr Conservation Area Appraisal, so the heritage tests in Policy 37 are not engaged.',
    tone: 'flag',
  },
  {
    kind: 'note',
    text: 'Context assembled: 24 documents, 41 policy pages, Appendix 6 parking standards. Handing over to the Determination Agent.',
  },
];

export const READER_TOTAL_CALLS = READER_SCRIPT.reduce(
  (total, step) => (step.kind === 'tools' ? total + step.calls.length : total),
  0,
);

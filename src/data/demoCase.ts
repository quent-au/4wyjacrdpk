import type { CaseFile } from '../types';

const DEMO_ENTRIES: Array<[string, number]> = [
  ['application_form_no_personal_data.pdf', 486_400],
  ['location_plan.pdf', 1_204_224],
  ['site_plan.pdf', 1_452_032],
  ['design_and_access_statement.pdf', 2_284_544],
  ['design-and-access-statement-refused.pdf', 1_998_848],
  ['heritage_statement.pdf', 1_142_784],
  ['flood_risk_assessment.pdf', 3_318_784],
  ['existing_floor_plans.pdf', 742_400],
  ['proposed_floor_plans.pdf', 803_840],
  ['existing_and_proposed_elevations.pdf', 1_884_160],
  ['existing_and_proposed_elevations_superseded.pdf', 1_820_672],
  ['topographical_survey.pdf', 2_641_920],
  ['tree_survey_1662-TS-001-A.pdf', 1_357_824],
  ['surface_and_foul_water_drainage_design.pdf', 2_048_000],
  ['additional_plans_information_supporting_statement_internal_noise_compliance.pdf', 612_352],
  ['additional_plans_information_supporting_statement_removal_of_unauthorised_roller_shutter.pdf', 198_656],
  ['consultation_reply_design_and_conservation.pdf', 264_192],
  ['consultation_reply_environmental_health.pdf', 231_424],
  ['consultation_reply_eho_2.pdf', 245_760],
  ['consultation_reply_planning_policy_town_centres.pdf', 217_088],
  ['consultation_reply_waste_and_recycling.pdf', 208_896],
];

export function buildDemoCaseFiles(): CaseFile[] {
  return DEMO_ENTRIES.map(([name, size], index) => {
    const ext = name.slice(name.lastIndexOf('.') + 1).toLowerCase();
    return {
      id: `demo-${index}`,
      path: `case-001/${name}`,
      name,
      ext,
      size,
    };
  });
}

export type AspectCategory = 'Health' | 'Safety' | 'Security' | 'Environment' | 'Social';
export type ImpactCategory = 'People' | 'Environment' | 'Asset' | 'Reputation';
export type ControlType = 'EL' | 'SUB' | 'EC' | 'AC' | 'APD';
export type RiskStatus = 'Open' | 'In Progress' | 'Closed';
export type RiskLevel = 'Low' | 'Low to Moderate' | 'Moderate' | 'Moderate to High' | 'High';

export interface RiskCategoryInfo {
  category: string;
  levelName: string;
  scoreRange: string;
  color: string;
  acceptance: string;
  approval: string;
  controlAction: string;
}

export type ControlHierarchyMap = {
  EL?: string;
  SUB?: string;
  EC?: string;
  AC?: string;
  APD?: string;
};

export interface RiskItem {
  id: string | number;
  activity: string;
  hazard_threat: string;
  aspect_category: AspectCategory;
  impact_category: ImpactCategory;
  risk_description: string;
  zone?: string;
  project_name?: string;
  location?: string;
  // Legacy / primary control fields
  existing_control_type: ControlType;
  existing_control_desc: string;
  // Multi-hierarchy controls map
  existing_controls?: ControlHierarchyMap;
  initial_likelihood: number;
  initial_severity: number;
  initial_risk_score: number;
  // Legacy / primary additional control fields
  additional_control_type: ControlType;
  additional_control_desc: string;
  // Multi-hierarchy additional controls map
  additional_controls?: ControlHierarchyMap;
  residual_likelihood: number;
  residual_severity: number;
  residual_risk_score: number;
  pic: string;
  due_date: string;
  status: RiskStatus;
  legal_standard: string;
  created_at?: string;
}

export type RiskFormData = Omit<RiskItem, 'id' | 'created_at'> & {
  id?: string | number;
};

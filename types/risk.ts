export type AspectCategory = 'Health' | 'Safety' | 'Security' | 'Environment' | 'Social';
export type ImpactCategory = 'People' | 'Environment' | 'Asset' | 'Reputation';
export type ControlType = 'EL' | 'SUB' | 'EC' | 'AC' | 'APD';
export type RiskStatus = 'Open' | 'In Progress' | 'Closed';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Extreme';

export interface RiskItem {
  id: string | number;
  activity: string;
  hazard_threat: string;
  aspect_category: AspectCategory;
  impact_category: ImpactCategory;
  risk_description: string;
  existing_control_type: ControlType;
  existing_control_desc: string;
  initial_likelihood: number;
  initial_severity: number;
  initial_risk_score: number;
  additional_control_type: ControlType;
  additional_control_desc: string;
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

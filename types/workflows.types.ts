
type StepTypes = "step" | "input" | "output" | "data"

export interface WorkflowNodes {
  workflow_id: string,
  data: Record<string, string>
  position: Record<string, string>
  type: StepTypes
}

export interface WorkflowEdges {
  workflow_id: string,
  data: Record<string, string>
  type: StepTypes
  source: string,
  target: string
}


export interface WorkflowResponse {
  app_id: string;
  title: string;
  description: string;
  status: string;
  id: string;
  created_at: string;
  updated_at: string;
  nodes?: WorkflowNodes[]
  edges?: WorkflowEdges[]
}

export interface CreateWorkflowDTO {
  title: string;
  description?: string;
  status?: "draft" | "published";
  app_id: string;
}


export interface CreateNodeRequest {
  workflow_id: string,
  data: Record<string, string>
  position: Record<string, number>
  type: StepTypes
}
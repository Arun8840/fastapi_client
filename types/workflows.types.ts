export type StepTypes = "step" | "data" | "page" | "table";

export interface WorkflowNodes {
  id: string;
  workflow_id: string;
  page_id: string;
  component_id: string;
  table_id: string
  data: Record<string, string>;
  position: { x: number; y: number };
  type: StepTypes;
}

export interface WorkflowEdges {
  id: string;
  workflow_id: string;
  type: string;
  source: string;
  target: string;
  data: Record<string, string>;
  style: Record<string, string>;
  animated: boolean
}

export interface WorkflowResponse {
  app_id: string;
  title: string;
  description: string;
  status: string;
  id: string;
  created_at: string;
  updated_at: string;
  nodes?: WorkflowNodes[];
  edges?: WorkflowEdges[];
}

export interface CreateWorkflowDTO {
  title: string;
  description?: string;
  status?: "draft" | "published";
  app_id: string;
}

export interface CreateNodeRequest {
  workflow_id: string;
  data: Record<string, string>;
  position: { x: number; y: number };
  type: StepTypes;
}

export type CreateEdgeType = Omit<WorkflowEdges, "id">;

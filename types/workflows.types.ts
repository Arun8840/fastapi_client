export interface WorkflowResponse {
  app_id: string;
  title: string;
  description: string;
  status: string;
  id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateWorkflowDTO {
  title: string;
  description?: string;
  status?: "draft" | "published";
  app_id: string;
}
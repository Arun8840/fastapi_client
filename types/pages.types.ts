export interface PageResponse {
  app_id: string;
  title: string;
  description: string;
  status: string;
  id: string;
  created_at: string;
  updated_at: string;
  path: string;
  components?: ComponentResponse[];
}

export interface CreatePageDTO {
  title: string;
  description?: string;
  status?: "draft" | "published";
  app_id: string;
}

export interface ComponentResponse {
  id: string;
  name: string;
  componentType: string;
  subComponentType: string;
  variableName: string;
  containerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateComponentDTO {
  containerId: string;
  name: string;
  componentType: string;
  subComponentType: string;
  variableName: string;
}

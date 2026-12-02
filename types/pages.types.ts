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

export interface ComponentChildren {
  id: string,
  container_id: string,
  name: string,
  type: string,
  required: boolean,
  component_type: string,
  sub_component_type: string,
  variable_key: string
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
  childrens: ComponentChildren[];
}

export interface CreateComponentDTO {
  containerId: string;
  name: string;
  componentType: string;
  subComponentType: string;
  variableName: string;
}

export interface CreateChildDTO {
  containerId: string;
  name: string;
  type: string
  component_type: string;
  sub_component_type: string;
  variable_key: string;
  required: boolean;
}

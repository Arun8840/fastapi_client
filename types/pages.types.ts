export interface PageResponse {
  app_id: string;
  title: string;
  description: string;
  status: string;
  id: string;
  created_at: string;
  updated_at: string;
  path: string
}

export interface CreatePageDTO {
  title: string;
  description?: string;
  status?: "draft" | "published";
  app_id: string;
}
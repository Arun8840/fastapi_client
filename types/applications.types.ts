type AppStatus = "draft" | "published" | "retired";

export interface ApplicationResponse {
  id: string;
  user_id: string;
  title: string;
  description: string;
  status: AppStatus;
  created_at: string;
  created_by: string;
  updated_at: string;
}

export interface CreateApplicationDTO {
  title: string;
  description?: string;
  status?: AppStatus;
}

import type { ApiResponse, CreateWorkflowDTO, WorkflowResponse } from "@/types";
import { privateApi } from "./api-client";

const baseUrl = "/workflows";

export const workflowService = {
  getAll: async (appId: string) => {
    const response = await privateApi.get<ApiResponse<WorkflowResponse[]>>(
      `${baseUrl}/${appId}`,
    );
    return response?.data;
  },

  getInfo: async (workflowId: string) => {
    const response = await privateApi.get<ApiResponse<WorkflowResponse>>(
      `${baseUrl}/info/${workflowId}`,
    );
    return response?.data;
  },
  create: async (req: CreateWorkflowDTO) => {
    const response = await privateApi.post<ApiResponse>(
      `${baseUrl}/create`,
      req,
    );
    return response?.data;
  },
  remove: async (workflowId: string) => {
    const response = await privateApi.delete<ApiResponse>(
      `${baseUrl}/${workflowId}`,
    );
    return response?.data;
  },
};

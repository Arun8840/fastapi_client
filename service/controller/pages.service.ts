import type { ApiResponse, CreatePageDTO, PageResponse } from "@/types";
import { privateApi } from "./api-client";

const baseUrl = "/pages";

export const pageServices = {
  getAll: async (appId: string) => {
    const response = await privateApi.get<ApiResponse<PageResponse[]>>(
      `${baseUrl}/${appId}`,
    );
    return response?.data;
  },
  create: async (req: CreatePageDTO) => {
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

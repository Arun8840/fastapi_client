import type {
  ApiResponse,
  ApplicationResponse,
  CreateApplicationDTO,
} from "@/types";
import { privateApi } from "./api-client";

const baseUrl = "/apps";

export const applicationService = {
  getAll: async () => {
    const response = await privateApi.get<ApiResponse<ApplicationResponse[]>>(
      `${baseUrl}`,
    );
    return response?.data;
  },
  create: async (req: CreateApplicationDTO) => {
    const response = await privateApi.post<ApiResponse>(
      `${baseUrl}/create`,
      req,
    );
    return response?.data;
  },
  remove: async (appId: string) => {
    const response = await privateApi.delete<ApiResponse>(
      `${baseUrl}/${appId}`,
    );
    return response?.data;
  },
};

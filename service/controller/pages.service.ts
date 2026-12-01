import type {
  ApiResponse,
  ComponentResponse,
  CreateComponentDTO,
  CreatePageDTO,
  PageResponse,
} from "@/types";
import { privateApi } from "./api-client";

const page_management = "/pages";

const component_management = "/components";

export const pageServices = {
  getAll: async (appId: string) => {
    const response = await privateApi.get<ApiResponse<PageResponse[]>>(
      `${page_management}/${appId}`,
    );
    return response?.data;
  },
  create: async (req: CreatePageDTO) => {
    const response = await privateApi.post<ApiResponse>(
      `${page_management}/create`,
      req,
    );
    return response?.data;
  },
  remove: async (workflowId: string) => {
    const response = await privateApi.delete<ApiResponse>(
      `${page_management}/${workflowId}`,
    );
    return response?.data;
  },

  // * for components

  get_page_components: async (
    pageId: string,
    headers?: Record<string, string>,
  ) => {
    const response = await privateApi.get<ApiResponse<ComponentResponse[]>>(
      `${component_management}/get-component/${pageId}`,
      { headers },
    );
    return response?.data;
  },

  add_component: async (req: CreateComponentDTO) => {
    const response = await privateApi.post<ApiResponse<ComponentResponse>>(
      `${component_management}/create`,
      req,
    );
    return response?.data;
  },
  remove_component: async (componentId: string) => {
    const response = await privateApi.delete<ApiResponse<ComponentResponse>>(
      `${component_management}/${componentId}`,
    );
    return response?.data;
  },
};

import type {
  ApiResponse,
  CreateEdgeType,
  CreateNodeRequest,
  CreateWorkflowDTO,
  WorkflowEdges,
  WorkflowNodes,
  WorkflowResponse,
} from "@/types";
import { privateApi } from "./api-client";

const baseUrl = "/workflows";

export const workflowService = {
  getAll: async (appId: string) => {
    const response = await privateApi.get<ApiResponse<WorkflowResponse[]>>(
      `${baseUrl}/${appId}`,
    );
    return response?.data;
  },

  getInfo: async (workflowId: string, headers?: Record<string, string>) => {
    const response = await privateApi.get<ApiResponse<WorkflowResponse>>(
      `${baseUrl}/info/${workflowId}`,
      { headers },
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

  // for nodes
  addNode: async (req: CreateNodeRequest) => {
    const response = await privateApi.post<ApiResponse<WorkflowNodes>>(
      `${baseUrl}/create-node`,
      req,
    );
    return response?.data;
  },
  removeNode: async (nodeId: string) => {
    const response = await privateApi.delete<ApiResponse<WorkflowNodes>>(
      `${baseUrl}/remove-node/${nodeId}`,
    );
    return response?.data;
  },

  updateNode: async (req: WorkflowNodes) => {
    const response = await privateApi.patch<ApiResponse<WorkflowNodes>>(
      `${baseUrl}/update-node`,
      req,
    );
    return response?.data;
  },

  addEdge: async (req: CreateEdgeType) => {
    const response = await privateApi.post<ApiResponse<WorkflowEdges>>(
      `${baseUrl}/create-edge`,
      req,
    );
    return response?.data;
  },
  updateEdge: async (req: WorkflowEdges) => {
    const response = await privateApi.patch<ApiResponse<WorkflowEdges>>(
      `${baseUrl}/update-edge`,
      req,
    );
    return response?.data;
  },
};

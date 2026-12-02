import type {
  ApiResponse,
  GenerateTable,
  TableResponse,
} from "@/types";
import { privateApi } from "./api-client";

const table_management = "/tables";


export const tableServices = {
  getTable: async (tableId: string) => {
    const response = await privateApi.get<ApiResponse<TableResponse>>(
      `${table_management}/get-table/${tableId}`,
    );
    return response?.data;
  },
  generateTable: async (req: GenerateTable) => {
    const response = await privateApi.post<ApiResponse<TableResponse>>(
      `${table_management}/generate-table`,
      req,
    );
    return response?.data;
  }
};

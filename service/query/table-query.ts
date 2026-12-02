import {
  useQuery,
} from "@tanstack/react-query";
import { tableKeys } from "../keys/table-keys";
import { tableServices } from "../controller/table.service";



export const useGetTables = (tableId: string) => {
  return useQuery({
    queryKey: tableKeys.get_table(tableId),
    queryFn: () => tableServices.getTable(tableId),
    enabled: !!tableId,
    staleTime: 30_000,
  });
};



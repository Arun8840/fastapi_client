import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { GenerateTable } from "@/types";
import { tableKeys } from "../keys/table-keys";
import { tableServices } from "../controller/table.service";

export const useTableMutations = () => {
  const queryClient = useQueryClient();

  const generateTable = useMutation({
    mutationKey: tableKeys.generate_table,
    mutationFn: (req: GenerateTable) => tableServices.generateTable(req),
    onSuccess(response) {
      const tableId = response?.data?.id
      queryClient.invalidateQueries({ queryKey: tableKeys.get_table(tableId) });
    },
  });


  return { generateTable };
};

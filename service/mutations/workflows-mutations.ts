import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateWorkflowDTO } from "@/types";
import { workflowService } from "../controller/workflow.service";
import { workflowKeys } from "../keys/workflows-keys";

export const useWorkflowMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationKey: workflowKeys.create,
    mutationFn: (req: CreateWorkflowDTO) => workflowService.create(req),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: workflowKeys.all });
    },
  });

  const remove = useMutation({
    mutationKey: workflowKeys.remove,
    mutationFn: (tempId: string) => workflowService.remove(tempId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: workflowKeys.all });
    },
  });

  return { create, remove };
};

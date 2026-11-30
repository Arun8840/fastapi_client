import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateNodeRequest, CreateWorkflowDTO } from "@/types";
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


  const addNode = useMutation({
    mutationKey: workflowKeys.addNode,
    mutationFn: (req: CreateNodeRequest) => workflowService.addNode(req),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: workflowKeys.all });
    },
  });

  const removeNode = useMutation({
    mutationKey: workflowKeys.removeNode,
    mutationFn: (nodeId: string) => workflowService.removeNode(nodeId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: workflowKeys.all });
    },
  });

  return { create, remove, addNode, removeNode };
};

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useWorkflowStore } from "@/stores/workflow";
import type { CreateNodeRequest, CreateWorkflowDTO } from "@/types";
import { workflowService } from "../controller/workflow.service";
import { workflowKeys } from "../keys/workflows-keys";

export const useWorkflowMutations = () => {
  const queryClient = useQueryClient();
  const addNodeToStore = useWorkflowStore((state) => state.addNode);
  const removeNodeFromStore = useWorkflowStore((state) => state.removeNode);
  const workflowId = useWorkflowStore((state) => state.workflow?.id);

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
    onSuccess(response, req) {
      if (response?.data) addNodeToStore(response.data);
      queryClient.invalidateQueries({
        queryKey: workflowKeys.info(req.workflow_id),
      });
    },
  });

  const removeNode = useMutation({
    mutationKey: workflowKeys.removeNode,
    mutationFn: (nodeId: string) => workflowService.removeNode(nodeId),
    onSuccess(_response, nodeId) {
      removeNodeFromStore(nodeId);
      if (workflowId) {
        queryClient.invalidateQueries({
          queryKey: workflowKeys.info(workflowId),
        });
      }
    },
  });

  return { create, remove, addNode, removeNode };
};

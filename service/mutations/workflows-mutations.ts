import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useWorkflowStore } from "@/stores/workflow";
import type {
  CreateEdgeType,
  CreateNodeRequest,
  CreateWorkflowDTO,
  WorkflowEdges,
  WorkflowNodes,
} from "@/types";
import { workflowService } from "../controller/workflow.service";
import { workflowKeys } from "../keys/workflows-keys";

export const useWorkflowMutations = () => {
  const queryClient = useQueryClient();

  // * for nodes
  const addNodeToStore = useWorkflowStore((state) => state.addNode);
  const removeNodeFromStore = useWorkflowStore((state) => state.removeNode);
  const updateNodeToStore = useWorkflowStore((s) => s?.updateNode);

  //* for edges
  const createEdgeToStore = useWorkflowStore((s) => s?.addEdge);
  const updateEdgeToStore = useWorkflowStore((s) => s?.updateEdge);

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
    onSuccess(response) {
      if (response?.data) addNodeToStore(response.data);
    },
  });

  const removeNode = useMutation({
    mutationKey: workflowKeys.removeNode,
    mutationFn: (nodeId: string) => workflowService.removeNode(nodeId),
    onSuccess(_response, nodeId) {
      removeNodeFromStore(nodeId);
    },
  });

  const updateNode = useMutation({
    mutationKey: workflowKeys.updateNode,
    mutationFn: (req: WorkflowNodes) => workflowService.updateNode(req),
    onSuccess(_response, req) {
      updateNodeToStore(req);
    },
  });

  const createEdge = useMutation({
    mutationKey: workflowKeys.addEdge,
    mutationFn: (req: CreateEdgeType) => workflowService.addEdge(req),
    onSuccess(response) {
      if (response?.data) createEdgeToStore(response.data);
    },
  });

  const updateEdge = useMutation({
    mutationKey: workflowKeys.updateEdge,
    mutationFn: (req: WorkflowEdges) => workflowService.updateEdge(req),
    onSuccess(_response, req) {
      updateEdgeToStore(req);
    },
  });

  return {
    create,
    remove,
    addNode,
    removeNode,
    updateNode,
    createEdge,
    updateEdge,
  };
};

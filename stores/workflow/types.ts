import type { WorkflowResponse } from "@/types";

export type WorkflowData = {
  workflow: WorkflowResponse | null;
};

export type WorkflowMutations = {
  onCreateNode: () => void;
  onRemoveNode: () => void;
  onCreateEdges: () => void;
  onRemoveEdges: () => void;
};

export type WorkflowState = WorkflowData & WorkflowMutations;

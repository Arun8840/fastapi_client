import type { WorkflowEdges, WorkflowNodes, WorkflowResponse } from "@/types";

export type WorkflowData = {
  workflow: WorkflowResponse | null;
};

export type WorkflowMutations = {
  hydrateWorkflow: (workflow: WorkflowResponse) => void;
  addNode: (node: WorkflowNodes) => void;
  removeNode: (nodeId: string) => void;
  addEdge: (edge: WorkflowEdges) => void;
};

export type WorkflowState = WorkflowData & WorkflowMutations;

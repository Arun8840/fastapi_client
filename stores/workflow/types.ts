import type { WorkflowEdges, WorkflowNodes, WorkflowResponse } from "@/types";

export type WorkflowData = {
  workflow: WorkflowResponse | null;
  selectedItem: WorkflowNodes | null;
};

export type WorkflowMutations = {
  hydrateWorkflow: (workflow: WorkflowResponse) => void;
  setSelectedId: (id: string | null) => void;

  // nodes
  addNode: (node: WorkflowNodes) => void;
  removeNode: (nodeId: string) => void;
  updateNode: (node: WorkflowNodes) => void;

  // edges
  addEdge: (edge: WorkflowEdges) => void;
  updateEdge: (edge: WorkflowEdges) => void;
  removeEdge?: (edgeId: string) => void;
};

export type WorkflowState = WorkflowData & WorkflowMutations;

import type { StateCreator } from "zustand";
import type { WorkflowMutations, WorkflowState } from "./types";

export const WorkflowMutationsSlicer: StateCreator<
  WorkflowState,
  [],
  [],
  WorkflowMutations
> = (set, get) =>
  ({
    hydrateWorkflow: (workflow) => {
      if (get().workflow === workflow) return;
      set({ workflow });
    },

    setSelectedId: (id) => {
      const workflow = get().workflow;
      const selectedItem =
        id === null
          ? null
          : (workflow?.nodes?.find((node) => node.id === id) ?? null);
      set({ selectedItem });
    },

    // * for nodes
    addNode: (node) => {
      const workflow = get().workflow;
      if (!workflow || workflow.nodes?.some((item) => item.id === node.id))
        return;
      set({
        workflow: {
          ...workflow,
          nodes: [...(workflow.nodes ?? []), node],
        },
      });
    },
    removeNode: (nodeId) => {
      const workflow = get().workflow;
      if (!workflow) return;
      set({
        workflow: {
          ...workflow,
          nodes: (workflow.nodes ?? []).filter((node) => node.id !== nodeId),
          edges: (workflow.edges ?? []).filter(
            (edge) => edge.source !== nodeId && edge.target !== nodeId,
          ),
        },
        selectedItem:
          get().selectedItem?.id === nodeId ? null : get().selectedItem,
      });
    },
    updateNode: (node) => {
      const workflow = get().workflow;
      if (!workflow) return;
      set({
        workflow: {
          ...workflow,
          nodes: (workflow.nodes ?? []).map((item) =>
            item.id === node.id ? node : item,
          ),
        },
        selectedItem:
          get().selectedItem?.id === node.id ? node : get().selectedItem,
      });
    },

    // * for edges
    addEdge: (edge) => {
      const workflow = get().workflow;
      const hasEdge = workflow?.id === edge?.workflow_id;
      if (!hasEdge) return;

      set({
        workflow: {
          ...workflow,
          edges: [...(workflow.edges ?? []), edge],
        },
      });
    },
    updateEdge: (edge) => {
      const workflow = get().workflow;
      const edges = workflow?.edges;
      if (!workflow || !edges?.some((item) => item.id === edge.id)) return;

      set({
        workflow: {
          ...workflow,
          edges: edges.map((item) => (item.id === edge.id ? edge : item)),
        },
      });
    },
    removeEdge: (edgeId) => {
      const workflow = get().workflow;
      if (!workflow) return;
      set({
        workflow: {
          ...workflow,
          edges: (workflow.edges ?? []).filter((edge) => edge.id !== edgeId),
        },
      });
    },
  }) satisfies WorkflowMutations;

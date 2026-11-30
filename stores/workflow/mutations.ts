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
      });
    },
    addEdge: (edge) => {
      const workflow = get().workflow;
      if (
        !workflow ||
        workflow.edges?.some(
          (item) =>
            item.id === edge.id ||
            (item.source === edge.source && item.target === edge.target),
        )
      )
        return;
      set({
        workflow: {
          ...workflow,
          edges: [...(workflow.edges ?? []), edge],
        },
      });
    },
  }) satisfies WorkflowMutations;

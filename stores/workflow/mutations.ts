import type { StateCreator } from "zustand";
import type { WorkflowMutations, WorkflowState } from "./types";

export const WorkflowMutationsSlicer: StateCreator<
  WorkflowState,
  [],
  [],
  WorkflowMutations
> = () =>
  ({
    onCreateNode: () => {
      console.log("create node called");
    },
    onRemoveNode: () => {
      console.log("remove node called");
    },
    onCreateEdges: () => {
      console.log("create edges called");
    },
    onRemoveEdges: () => {
      console.log("remove edges called");
    },
  }) satisfies WorkflowMutations;

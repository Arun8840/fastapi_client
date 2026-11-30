import { create } from "zustand";
import { WorkflowInitialState } from "./initial";
import { WorkflowMutationsSlicer } from "./mutations";
import type { WorkflowState } from "./types";

export const useWorkflowStore = create<WorkflowState>((set, get, store) => ({
  ...WorkflowInitialState,
  ...WorkflowMutationsSlicer(set, get, store),
}));

export const workflowKeys = {
  all: ["workflows"] as const,
  lists: (appId: string) => [...workflowKeys.all, "list", appId] as const,
  info: (workflowId: string) =>
    [...workflowKeys.all, "info", workflowId] as const,
  create: ["workflows-create"] as const,
  remove: ["workflows-remove"] as const,
  addNode: ["add-node"] as const,
  removeNode: ["remove-node"] as const,

  addEdge: ["add-edge"] as const,
  removeEdge: ["remove-edge"] as const,
  updateEdge: ["update-edge"] as const,
  updateNode: ["update-node"] as const,
};

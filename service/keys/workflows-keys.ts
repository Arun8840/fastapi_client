export const workflowKeys = {
  all: ["workflows"],
  info: (workflowId: string) => ["workflows", workflowId],
  create: ["workflows-create"],
  remove: ["workflows-remove"],

  addNode: ["add-node"],
  removeNode: ["remove-node"],
};

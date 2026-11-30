import { z } from "zod";

export const updateNodeSchema = z.object({
  id: z.string().min(1, "Node id is required"),
  workflow_id: z.string().min(1, "Workflow id is required"),
  data: z.object({
    label: z.string().min(1, "Label is required"),
  }),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  type: z.enum(["step", "input", "output", "data"]).optional(),
});

export type UpdateNodeInputType = z.infer<typeof updateNodeSchema>;

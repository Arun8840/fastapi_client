import zod from "zod";

export const CreatePageSchema = zod.object({
  title: zod
    .string()
    .min(1, "Page name is required")
    .max(100, "Page name must be at most 100 characters"),
  description: zod
    .string()
    .max(500, "Description must be at most 500 characters")
    .optional(),
  status: zod.enum(["draft", "published"]).optional(),
  app_id: zod.string().min(1, "Application id is required"),
});

export type CreatePageInputType = zod.infer<typeof CreatePageSchema>;

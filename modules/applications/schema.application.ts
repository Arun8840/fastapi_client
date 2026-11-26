import zod from "zod";

export const CreateApplicationSchema = zod.object({
  title: zod
    .string()
    .min(1, "Application name is required")
    .max(100, "Application name must be at most 100 characters"),
  description: zod
    .string()
    .max(500, "Description must be at most 500 characters")
    .optional(),
  status: zod.enum(["draft", "published", "retired"]).optional(),
});

export type CreateApplicationInputType = zod.infer<
  typeof CreateApplicationSchema
>;

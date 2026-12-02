import { z } from "zod";


const inputTypes = z.enum(["text",
  "email",
  "password",
  "number",
  "select",
  "radio",
  "checkbox",
  "date",
  "datetime",])

export const createFieldFormSchema = z.object({
  container_id: z.string().min(1, "Container is required"),
  name: z.string().trim().min(1, "Field name is required").max(255),
  type: inputTypes,
  required: z.boolean(),
  component_type: z.enum(["input"]),
  sub_component_type: z.enum(["input"]),
  variable_key: z
    .string()
    .trim().optional(),
});

export type CreateFieldFormValues = z.infer<typeof createFieldFormSchema>;
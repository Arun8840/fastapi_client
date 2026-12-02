import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { usePageMutations } from "@/service/mutations";
import { createFieldFormSchema, CreateFieldFormValues } from "../create-comp-schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


interface CreateComponentProps {
  container_id: string;
  onSuccess?: () => void;
}

const textTypes = [
  "text",
  "email",
  "password",
  "number",
  "select",
  "radio",
  "checkbox",
  "date",
  "datetime",
]

const toVariableKey = (label: string) =>
  label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");

export default function CreateComponent({ container_id, onSuccess }: CreateComponentProps) {
  const { add_children } = usePageMutations();

  const form = useForm<CreateFieldFormValues>({
    resolver: zodResolver(createFieldFormSchema),
    defaultValues: {
      container_id,
      name: "",
      type: "text",
      required: true,
      component_type: "input",
      sub_component_type: "input",
      variable_key: "",
    },
  });

  const watchedName = form.watch("name");


  console.log(form.formState.errors)

  const onSubmit = (values: CreateFieldFormValues) => {
    const req = {
      ...values,
      variable_key: toVariableKey(values.name)
    }
    add_children.mutate(req, {
      onSuccess(data) {
        toast.add({
          type: "success",
          description: data?.message || "Field added",
        });
        form.reset({
          container_id,
          name: "",
          type: "text",
          required: true,
          component_type: "input",
          sub_component_type: "input",
          variable_key: "",
        });
        onSuccess?.();
      },
      onError(error) {
        toast.add({
          type: "error",
          description: error?.message || "Failed to add field",
        });
      },
    });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="field-name">Field Name</FieldLabel>
          <FieldContent>
            <Input
              id="field-name"
              placeholder="e.g. Email Address"
              {...form.register("name")}
            />
          </FieldContent>
        </Field>

        <Field>
          <FieldLabel htmlFor="variable-key">Variable Key</FieldLabel>
          <FieldContent>
            <Input
              id="variable-key"
              placeholder="e.g. email_address"
              {...form.register("variable_key")}
            />
          </FieldContent>
          <FieldDescription>
            If not provided, it will be auto-generated from the field name.
          </FieldDescription>
        </Field>

        <Field>
          <FieldLabel htmlFor="field-type">Data Type</FieldLabel>
          <FieldContent>
            <Controller
              control={form.control}
              name="type"
              render={({ field }) => {
                return <Select value={field.value ?? "text"} onValueChange={field.onChange}>
                  <SelectTrigger className={"w-full"}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {textTypes?.map((type, typeIdx) => (
                      <SelectItem key={`${type}_${typeIdx}`} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              }}
            />
          </FieldContent>
        </Field>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...form.register("required")} />
          Required field
        </label>
      </FieldGroup>

      <Button type="submit" className="w-full" disabled={add_children.isPending}>
        {add_children.isPending && <Spinner />}
        Add Field
      </Button>
    </form>
  );
}
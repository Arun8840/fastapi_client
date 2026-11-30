"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useWorkflowMutations } from "@/service/mutations";
import type { WorkflowNodes } from "@/types";
import { type UpdateNodeInputType, updateNodeSchema } from "./node-schema";

interface NodeConfigProps {
  close: () => void;
  config: WorkflowNodes | null;
}

const getDefaultValues = (
  config: WorkflowNodes | null,
): UpdateNodeInputType => ({
  id: config?.id ?? "",
  workflow_id: config?.workflow_id ?? "",
  data: { label: config?.data?.label ?? "" },
  position: config?.position ?? { x: 0, y: 0 },
  type: config?.type ?? "step",
});

export default function NodeConfig({ close, config }: NodeConfigProps) {
  const { updateNode } = useWorkflowMutations();
  const form = useForm<UpdateNodeInputType>({
    resolver: zodResolver(updateNodeSchema),
    defaultValues: getDefaultValues(config),
    mode: "onBlur",
  });

  const isPending = form.formState.isSubmitting || updateNode.isPending;

  const handleSubmit: SubmitHandler<UpdateNodeInputType> = (values) => {
    if (!config) return;

    updateNode.mutate(
      {
        ...config,
        data: values.data,
        position: values.position,
        type: values.type ?? config.type,
      },
      {
        onSuccess(data) {
          toast.add({
            type: "success",
            description: data?.message,
          });
          close();
          form.reset();
        },
        onError(error) {
          toast.add({
            type: "error",
            description: error?.message,
          });
        },
      },
    );
  };

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      className="flex h-full flex-col justify-between p-3"
    >
      <FieldGroup>
        <FieldSet>
          <Controller
            control={form.control}
            name="data.label"
            render={({ field, fieldState }) => {
              const error = fieldState.error;
              return (
                <Field>
                  <FieldLabel htmlFor="node-label">Step label</FieldLabel>
                  <FieldContent>
                    <Input
                      {...field}
                      id="node-label"
                      placeholder="Enter step label"
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? "node-label-error" : undefined}
                    />
                  </FieldContent>
                  {error && (
                    <FieldError
                      id="node-label-error"
                      errors={[error]}
                      className="text-[#B42318]"
                    />
                  )}
                </Field>
              );
            }}
          />
        </FieldSet>
      </FieldGroup>

      <div className="flex flex-col gap-2">
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isPending || !config}
        >
          {isPending ? <Spinner /> : " Save changes"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="w-full"
          onClick={close}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/service/controller/api-client";
import { useWorkflowMutations } from "@/service/mutations";
import {
  type CreateWorkflowInputType,
  CreateWorkflowSchema,
} from "./schema.workflow";

interface WorkflowFormProps {
  appId: string;
  close: () => void;
}

export default function WorkflowForm({ appId, close }: WorkflowFormProps) {
  const { create } = useWorkflowMutations();

  const form = useForm<CreateWorkflowInputType>({
    defaultValues: {
      title: "",
      description: "",
      status: "draft",
      app_id: appId,
    },
    resolver: zodResolver(CreateWorkflowSchema),
    mode: "onBlur",
  });

  const isPending = create.isPending || form.formState.isSubmitting;
  const isSubmittable = form.formState.isValid;

  const handleCreate: SubmitHandler<CreateWorkflowInputType> = (data) => {
    create.mutate(data, {
      onSuccess(data) {
        toast.add({
          type: "success",
          title: "Workflow created",
          description: data.message,
        });
        form.reset();
        close();
      },
      onError(error) {
        toast.add({
          type: "error",
          title: "Error creating workflow",
          description: getApiErrorMessage(error),
        });
      },
    });
  };

  return (
    <form
      onSubmit={form.handleSubmit(handleCreate)}
      className="p-3 flex flex-col justify-between h-full"
    >
      <FieldGroup>
        <FieldSet>
          <Controller
            control={form.control}
            name="title"
            render={({ field, fieldState }) => {
              const error = fieldState.error;
              return (
                <Field>
                  <FieldLabel htmlFor="workflow-title">
                    Workflow Name
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      {...field}
                      id="workflow-title"
                      placeholder="Enter workflow name"
                      aria-invalid={Boolean(error)}
                      aria-describedby={
                        error ? "workflow-title-error" : undefined
                      }
                    />
                  </FieldContent>
                  {error && (
                    <FieldError
                      id="workflow-title-error"
                      errors={[error]}
                      className="text-[#B42318]"
                    />
                  )}
                </Field>
              );
            }}
          />
          <Controller
            control={form.control}
            name="description"
            render={({ field, fieldState }) => {
              const error = fieldState.error;
              return (
                <Field>
                  <FieldLabel htmlFor="workflow-description">
                    Description
                  </FieldLabel>
                  <FieldContent>
                    <Textarea
                      {...field}
                      id="workflow-description"
                      placeholder="Enter workflow description (optional)"
                      rows={3}
                      aria-invalid={Boolean(error)}
                      aria-describedby={
                        error ? "workflow-description-error" : undefined
                      }
                    />
                  </FieldContent>
                  {error && (
                    <FieldError
                      id="workflow-description-error"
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
          size={"lg"}
          className={"w-full"}
          disabled={isPending || !isSubmittable}
        >
          {isPending ? <Spinner /> : "Create Workflow"}
        </Button>

        <Button
          onClick={close}
          type="button"
          variant={"secondary"}
          size={"lg"}
          className={"w-full"}
          disabled={isPending}
        >
          Close
        </Button>
      </div>
    </form>
  );
}

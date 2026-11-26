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
import { useApplicationMutations } from "@/service/mutations";
import {
  type CreateApplicationInputType,
  CreateApplicationSchema,
} from "./schema.application";

interface ApplicationFormProps {
  close: () => void;
}

export default function ApplicationForm({ close }: ApplicationFormProps) {
  const { create } = useApplicationMutations();

  const form = useForm<CreateApplicationInputType>({
    defaultValues: {
      title: "",
      description: "",
      status: "draft",
    },
    resolver: zodResolver(CreateApplicationSchema),
    mode: "onBlur",
  });

  const isPending = create.isPending || form.formState.isSubmitting;
  const isSubmittable = form.formState.isValid;

  const handleCreate: SubmitHandler<CreateApplicationInputType> = (data) => {
    create.mutate(data, {
      onSuccess(data) {
        toast.add({
          type: "success",
          title: "Application created",
          description: data.message,
        });
        form.reset();
        close();
      },
      onError(error) {
        toast.add({
          type: "error",
          title: "Error creating application",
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
                  <FieldLabel htmlFor="application-title">
                    Application Name
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      {...field}
                      id="application-title"
                      placeholder="Enter application name"
                      aria-invalid={Boolean(error)}
                      aria-describedby={
                        error ? "application-title-error" : undefined
                      }
                    />
                  </FieldContent>
                  {error && (
                    <FieldError
                      id="application-title-error"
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
                  <FieldLabel htmlFor="application-description">
                    Description
                  </FieldLabel>
                  <FieldContent>
                    <Textarea
                      {...field}
                      id="application-description"
                      placeholder="Enter application description (optional)"
                      rows={3}
                      aria-invalid={Boolean(error)}
                      aria-describedby={
                        error ? "application-description-error" : undefined
                      }
                    />
                  </FieldContent>
                  {error && (
                    <FieldError
                      id="application-description-error"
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
          {isPending ? <Spinner /> : "Create Application"}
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

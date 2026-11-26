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
import { usePageMutations } from "@/service/mutations";
import {
  CreatePageSchema
} from "./schema.page";
import { CreatePageDTO } from "@/types";

interface PageFormProps {
  appId: string;
  close: () => void;
}

export default function PageForm({ appId, close }: PageFormProps) {
  const { create } = usePageMutations();

  const form = useForm<CreatePageDTO>({
    defaultValues: {
      title: "",
      description: "",
      status: "draft",
      app_id: appId,
    },
    resolver: zodResolver(CreatePageSchema),
    mode: "onBlur",
  });

  const isPending = create.isPending || form.formState.isSubmitting;
  const isSubmittable = form.formState.isValid;

  const handleCreate: SubmitHandler<CreatePageDTO> = (data) => {
    create.mutate(data, {
      onSuccess(data) {
        toast.add({
          type: "success",
          title: "Page created",
          description: data.message,
        });
        form.reset();
        close();
      },
      onError(error) {
        toast.add({
          type: "error",
          title: "Error creating Page",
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
                  <FieldLabel htmlFor="page-title">
                    Page Name
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      {...field}
                      id="page-title"
                      placeholder="Enter page name"
                      aria-invalid={Boolean(error)}
                      aria-describedby={
                        error ? "page-title-error" : undefined
                      }
                    />
                  </FieldContent>
                  {error && (
                    <FieldError
                      id="page-title-error"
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
                  <FieldLabel htmlFor="page-description">
                    Description
                  </FieldLabel>
                  <FieldContent>
                    <Textarea
                      {...field}
                      id="page-description"
                      placeholder="Enter page description (optional)"
                      rows={3}
                      aria-invalid={Boolean(error)}
                      aria-describedby={
                        error ? "page-description-error" : undefined
                      }
                    />
                  </FieldContent>
                  {error && (
                    <FieldError
                      id="page-description-error"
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
          {isPending ? <Spinner /> : "Create Page"}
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

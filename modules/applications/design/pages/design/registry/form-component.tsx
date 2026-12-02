import { memo, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldContent, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { ComponentResponse, CreateChildDTO } from "@/types";
import { useForm } from "react-hook-form";
import { Asterisk, Plus } from "lucide-react";
import { usePageMutations } from "@/service/mutations";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import CreateComponent from "./create-component";

export default memo(({ ...value }: ComponentResponse) => {

  const { remove_children } = usePageMutations()
  const form = useForm({
    defaultValues: {}
  })

  const isSubmitting = form.formState.isSubmitting;
  const isProcessing = remove_children?.isPending

  const renderFields = useMemo(() => (value?.childrens || [])?.map((child) => {

    const placeholder = `Enter your ${child?.name?.toLowerCase()}` || "Placeholder"
    const isRequired = child?.required || false
    return <Field key={child?.id}>
      <FieldLabel>{child?.name || "Label"} {isRequired && <Asterisk size={16} className="text-red-500" />}</FieldLabel>
      <FieldContent>
        <Input type={child?.type || "text"} placeholder={placeholder} />
      </FieldContent>
    </Field>
  }), [value?.childrens])


  return (
    <div className="w-full max-w-lg mx-auto space-y-4">
      <form className="w-full">
        <Card>
          <CardHeader>
            <CardTitle>{value?.name}</CardTitle>
            <CardDescription>
              Test description for this form component.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              {renderFields}
            </FieldGroup>
          </CardContent>
          <CardFooter className="justify-end">
            <Button disabled={isSubmitting} type="submit"> {isSubmitting && <Spinner />} Create Account</Button>
          </CardFooter>
        </Card>
      </form>
      <Popover>
        <PopoverTrigger render={<Button className={"w-full"} disabled={isProcessing} variant={"outline"} type="button">
          {isProcessing ? <Spinner /> : <Plus />}
          Add Fields </Button>} />
        <PopoverContent>
          <CreateComponent container_id={value?.id} />
        </PopoverContent>
      </Popover>
    </div>
  );
});

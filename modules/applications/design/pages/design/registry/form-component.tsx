import { memo } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { ComponentResponse } from "@/types";

export default memo(({ ...value }: ComponentResponse) => {
  return (
    <form className="w-full max-w-lg mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{value?.name}</CardTitle>
          <CardDescription>
            Test description for this form component.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel>First Name</FieldLabel>
              <Input />
            </Field>
            <Field>
              <FieldLabel>Last Name</FieldLabel>
              <Input />
            </Field>
            <Field>
              <FieldLabel>Email</FieldLabel>
              <Input />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit">Create Account</Button>
        </CardFooter>
      </Card>
    </form>
  );
});

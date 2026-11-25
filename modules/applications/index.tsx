"use client";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ModalDrawer } from "@/components/ui/drawer/index";
import ErrorState from "@/components/ui/error-state";
import LoadingState from "@/components/ui/loading-state";
import { RandomAvatar } from "@/components/ui/random-avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDrawerState } from "@/hooks/use-drawer-state";
import { useGetApplications } from "@/service/query";
import type { ApplicationResponse } from "@/types";
import ApplicationForm from "./create";

const getLastUpdated = (value: string) => {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

function ApplicationCard(app: ApplicationResponse) {
  const { id, title, updated_at, created_by, description } = app;
  return (
    <Card>
      <CardContent>
        <div className="w-full h-42 flex justify-center items-center relative">
          <div className="z-1 size-fit">
            <RandomAvatar
              value={id || "Untitled"}
              type="shapeGrid"
              radius={10}
              size={50}
            />
          </div>
        </div>
      </CardContent>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardFooter className="justify-between">
        <small className="text-muted-foreground">
          Edited {getLastUpdated(updated_at)}
        </small>

        <Tooltip>
          <TooltipTrigger className="border rounded-full">
            <RandomAvatar value={created_by} type="character" size={25} />
          </TooltipTrigger>
          <TooltipContent>{created_by || "Unknown"}</TooltipContent>
        </Tooltip>
      </CardFooter>
    </Card>
  );
}

export default function ApplicationsRoot() {
  const { data, isLoading, isError, error } = useGetApplications();

  const applications = data?.data || [];

  const { isOpen, open, setIsOpen } = useDrawerState({
    value: "create-app",
  });

  const renderCards = applications.map((app) => (
    <ApplicationCard key={app.id} {...app} />
  ));

  if (isLoading) return <LoadingState message="Loading Application" />;
  if (isError) return <ErrorState message={error?.message} />;

  return (
    <section className="p-4">
      <ModalDrawer
        open={isOpen}
        setOpen={setIsOpen}
        title="Application"
        description="Create a new application"
      >
        <ApplicationForm />
      </ModalDrawer>

      <div className="space-y-4">
        {/* header */}
        <div className="p-2 rounded-md flex justify-between items-center">
          <h1 className="font-medium text-lg">Applications</h1>

          <Button onClick={open} type="button" size={"lg"}>
            <Plus /> Create Application
          </Button>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
          {renderCards}
        </div>
      </div>
    </section>
  );
}

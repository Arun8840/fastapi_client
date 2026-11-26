"use client";


import { ModalDrawer } from "@/components/ui/drawer/index";
import ErrorState from "@/components/ui/error-state";
import { useDrawerState } from "@/hooks/use-drawer-state";
import { useGetWorkflows } from "@/service/query";

import WorkflowForm from "./create";
import WorkflowCard from "./workflow-card";
import WorkflowCardSkeleton from "./workflow-card-skeleton";

const gridClassName =
  "grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4";

const skeletonIds = ["1", "2", "3", "4", "5", "6"];

export default function WorkflowRoot({ appId }: { appId: string }) {
  const { isOpen, setIsOpen, close } = useDrawerState({
    value: "create-workflow",
  });
  const { data, isLoading, isError, error } = useGetWorkflows(appId);
  const workflows = data?.data || [];

  return (
    <section className="w-full space-y-4">
      <h1 className="font-medium">Workflows</h1>
      <ModalDrawer
        open={isOpen}
        setOpen={setIsOpen}
        title="Workflow"
        description="Create a new workflow"
      >
        <WorkflowForm appId={appId} close={close} />
      </ModalDrawer>

      {isLoading ? (
        <div className={gridClassName}>
          {skeletonIds.map((id) => (
            <WorkflowCardSkeleton key={id} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState className="h-40" message={error?.message} />
      ) : workflows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No workflows yet. Create one to get started.
        </p>
      ) : (
        <div className={gridClassName}>
          {workflows.map((workflow) => (
            <WorkflowCard key={workflow.id} workflow={workflow} />
          ))}
        </div>
      )}
    </section>
  );
}

"use client";

import { ReactFlowProvider } from "@xyflow/react";
import DNDProvider from "@/components/ui/dnd-components/provider";
import ErrorState from "@/components/ui/error-state";
import LoadingState from "@/components/ui/loading-state";
import { useWorkflowStore } from "@/stores/workflow";
import { useWorkflowStoreHydrator } from "@/stores/workflow/hydrator";
import CanvaSection from "./design-canva";
import DesignHeader from "./design-header";

interface WorkflowDesignRootProps {
  workflowId: string;
}

export default function WorkflowDesignRoot({
  workflowId,
}: WorkflowDesignRootProps) {
  const { isLoading, isError, error } = useWorkflowStoreHydrator(workflowId);
  const workflow = useWorkflowStore((state) => state.workflow);

  if (isLoading || !workflow)
    return <LoadingState message="Please wait while we load your workflow" />;

  if (isError) return <ErrorState message={error?.message} />;

  const { nodes: _nodes, edges: _edges, ...info } = workflow;

  return (
    <section className="size-full relative">
      <DesignHeader info={info} />
      <ReactFlowProvider>
        <DNDProvider tempId={info.id}>
          <CanvaSection />
        </DNDProvider>
      </ReactFlowProvider>
    </section>
  );
}

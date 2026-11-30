"use client";

import { ReactFlowProvider } from "@xyflow/react";
import DNDProvider from "@/components/ui/dnd-components/provider";
import ErrorState from "@/components/ui/error-state";
import LoadingState from "@/components/ui/loading-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetWorkflowInfo } from "@/service/query";
import type { WorkflowResponse } from "@/types";
import CanvaSection from "./design-canva";
import DesignHeader from "./design-header";

interface WorkflowDesignRootProps {
  appId: string;
  workflowId: string;
}

export default function WorkflowDesignRoot({
  appId,
  workflowId,
}: WorkflowDesignRootProps) {
  const { data, isLoading, isError, error } = useGetWorkflowInfo(workflowId);

  if (isLoading)
    return <LoadingState message="Please wait while we load your workflow" />;

  if (isError) return <ErrorState message={error?.message} />;

  const { nodes, edges, ...info } = data?.data as WorkflowResponse;
  return (
    <section className="size-full relative">
      <DesignHeader info={info} />
      <ReactFlowProvider>
        <DNDProvider tempId={info?.id}>
          <CanvaSection nodes={nodes || []} edges={edges || []} />
        </DNDProvider>
      </ReactFlowProvider>
    </section>
  );
}

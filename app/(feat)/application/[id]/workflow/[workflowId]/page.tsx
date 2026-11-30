import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { cookies } from "next/headers";
import WorkflowDesignRoot from "@/modules/applications/design/workflow/design";
import { getQueryClient } from "@/service/query/get-query-client";
import { prefetchGetWorkflowInfo } from "@/service/query/workflows-query";

interface ParamsProps {
  params: Promise<{
    id: string;
    workflowId: string;
  }>;
}

export default async function WorkflowDetailsPage({ params }: ParamsProps) {
  const { workflowId } = await params;
  const queryClient = getQueryClient();
  const cookieHeader = (await cookies()).toString();

  await prefetchGetWorkflowInfo(
    queryClient,
    workflowId,
    cookieHeader ? { Cookie: cookieHeader } : undefined,
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <WorkflowDesignRoot workflowId={workflowId} />
    </HydrationBoundary>
  );
}

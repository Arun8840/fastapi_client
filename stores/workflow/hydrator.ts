import { useEffect } from "react";
import { useGetWorkflowInfo } from "@/service/query/workflows-query";
import { useWorkflowStore } from ".";

export function useWorkflowStoreHydrator(workflowId: string) {
  const { data, isLoading, isError, error } = useGetWorkflowInfo(workflowId);
  const hydrateWorkflow = useWorkflowStore((state) => state.hydrateWorkflow);
  const workflow = data?.data ?? null;

  useEffect(() => {
    if (workflow) hydrateWorkflow(workflow);
  }, [hydrateWorkflow, workflow]);

  return { isLoading, isError, error };
}

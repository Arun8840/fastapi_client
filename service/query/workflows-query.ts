import {
  type QueryClient,
  queryOptions,
  useQuery,
} from "@tanstack/react-query";
import { workflowService } from "../controller/workflow.service";
import { workflowKeys } from "../keys/workflows-keys";

export const workflowInfoOptions = (
  workflowId: string,
  headers?: Record<string, string>,
) =>
  queryOptions({
    queryKey: workflowKeys.info(workflowId),
    queryFn: () => workflowService.getInfo(workflowId, headers),
    staleTime: 30_000,
  });

export const prefetchGetWorkflowInfo = (
  queryClient: QueryClient,
  workflowId: string,
  headers?: Record<string, string>,
) => queryClient.prefetchQuery(workflowInfoOptions(workflowId, headers));

export const useGetWorkflows = (appId: string) => {
  return useQuery({
    queryKey: workflowKeys.lists(appId),
    queryFn: () => workflowService.getAll(appId),
  });
};

export const useGetWorkflowInfo = (workflowId: string) => {
  return useQuery(workflowInfoOptions(workflowId));
};

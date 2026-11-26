import { useQuery } from "@tanstack/react-query";
import { workflowService } from "../controller/workflow.service";
import { workflowKeys } from "../keys/workflows-keys";

export const useGetWorkflows = (appId: string) => {
  return useQuery({
    queryKey: [...workflowKeys.all, appId],
    queryFn: () => workflowService.getAll(appId),
  });
};

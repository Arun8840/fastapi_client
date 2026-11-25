import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateApplicationDTO } from "@/types";
import { applicationService } from "../controller/applications.service";
import { applicationKeys } from "../keys/applications-keys";

export const useApplicationMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationKey: applicationKeys.create,
    mutationFn: (req: CreateApplicationDTO) => applicationService.create(req),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },
  });

  const remove = useMutation({
    mutationKey: applicationKeys.remove,
    mutationFn: (appId: string) => applicationService.remove(appId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },
  });

  return { create, remove };
};

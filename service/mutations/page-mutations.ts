import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreatePageDTO } from "@/types";
import { pageKeys } from "../keys/pages-keys";
import { pageServices } from "../controller/pages.service";

export const usePageMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationKey: pageKeys.create,
    mutationFn: (req: CreatePageDTO) => pageServices.create(req),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: pageKeys.all });
    },
  });

  const remove = useMutation({
    mutationKey: pageKeys.remove,
    mutationFn: (tempId: string) => pageServices.remove(tempId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: pageKeys.all });
    },
  });

  return { create, remove };
};

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePageStore } from "@/stores/pages";
import type { CreateComponentDTO, CreatePageDTO } from "@/types";
import { pageServices } from "../controller/pages.service";
import { pageKeys } from "../keys/pages-keys";

export const usePageMutations = () => {
  const queryClient = useQueryClient();
  const addComponentToStore = usePageStore((state) => state.addComponent);
  const removeComponentFromStore = usePageStore(
    (state) => state.removeComponent,
  );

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

  const addComponent = useMutation({
    mutationKey: pageKeys.add_component,
    mutationFn: (req: CreateComponentDTO) => pageServices.add_component(req),
    onSuccess(response) {
      if (response?.data) addComponentToStore(response.data);
    },
  });

  const removeComponent = useMutation({
    mutationKey: pageKeys.remove_component,
    mutationFn: (componentId: string) =>
      pageServices.remove_component(componentId),
    onSuccess(_, componentId) {
      removeComponentFromStore(componentId);
    },
  });

  return { create, remove, addComponent, removeComponent };
};

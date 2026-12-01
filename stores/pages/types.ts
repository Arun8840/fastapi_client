import type { ComponentResponse } from "@/types";

export type PageData = {
  components: ComponentResponse[];
};

export type PageMutations = {
  hydrateComponents: (components: ComponentResponse[]) => void;
  addComponent: (component: ComponentResponse) => void;
  removeComponent: (componentId: string) => void;
};

export type PageState = PageData & PageMutations;

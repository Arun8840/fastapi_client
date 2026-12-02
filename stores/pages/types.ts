import type { ComponentChildren, ComponentResponse } from "@/types";

export type PageData = {
  components: ComponentResponse[];
};

export type PageMutations = {
  hydrateComponents: (components: ComponentResponse[]) => void;
  addComponent: (component: ComponentResponse) => void;
  removeComponent: (componentId: string) => void;

  // * for children
  addChildToComponent: (
    child: ComponentChildren
  ) => void;
  removeChildFromComponent: (
    child: ComponentChildren
  ) => void;
};

export type PageState = PageData & PageMutations;

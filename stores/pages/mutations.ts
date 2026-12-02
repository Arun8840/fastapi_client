import type { StateCreator } from "zustand";
import type { PageMutations, PageState } from "./types";

export const PageMutationsSlicer: StateCreator<
  PageState,
  [],
  [],
  PageMutations
> = (set, get) =>
    ({
      hydrateComponents: (components) => {
        if (get().components === components) return;
        set({ components });
      },

      addComponent: (component) => {
        if (get().components.some((item) => item.id === component.id)) return;
        set({ components: [...get().components, component] });
      },

      removeComponent: (componentId) => {
        set({
          components: get().components.filter(
            (component) => component.id !== componentId,
          ),
        });
      },

      // * for component children
      addChildToComponent: (child) => {
        set({
          components: get().components.map((component) =>
            component.id === child?.container_id
              ? {
                ...component,
                childrens: [...component.childrens, child],
              }
              : component,
          ),
        });
      },
      removeChildFromComponent: (child) => {
        set({
          components: get().components.map((component) =>
            component.id === child?.container_id
              ? {
                ...component,
                childrens: component.childrens.filter((child) => child.id !== child.id),
              }
              : component,
          ),
        });
      },
    }) satisfies PageMutations;

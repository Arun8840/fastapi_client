import { create } from "zustand";
import { PageInitialState } from "./initial";
import { PageMutationsSlicer } from "./mutations";
import type { PageState } from "./types";

export const usePageStore = create<PageState>((set, get, store) => ({
  ...PageInitialState,
  ...PageMutationsSlicer(set, get, store),
}));

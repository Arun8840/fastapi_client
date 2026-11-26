"use client";

import { parseAsString, useQueryState } from "nuqs";

/**
 * All drawers share the `drawer` query param. Pass a name when more than one
 * drawer can be mounted at once so only the matching drawer opens.
 */
export const useDrawerState = (name?: string) => {
  const [value, setValue] = useQueryState("drawer", parseAsString);

  const open = (nextValue: string = name ?? "true") => setValue(nextValue);
  const close = () => setValue(null);

  return {
    value,
    isOpen: name ? value === name : value !== null,
    open,
    close,
    setValue,
  };
};

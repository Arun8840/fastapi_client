"use client"

import { parseAsString, useQueryState } from "nuqs"


export const useDrawerState = () => {
  const [value, setValue] = useQueryState("drawer", parseAsString)

  // open("create") -> ?drawer=create
  // open("edit-123") -> ?drawer=edit-123
  const open = (nextValue: string = "true") => setValue(nextValue)
  const close = () => setValue(null) // removes the param from the URL

  return {
    value,                 // the string passed to open(), or null
    isOpen: value !== null,
    open,
    close,
    setValue,
  }
}
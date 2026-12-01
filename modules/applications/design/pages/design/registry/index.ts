import dynamic from "next/dynamic";

export const ComponentRegistry = {
  form: dynamic(() => import("./form-component")),
};

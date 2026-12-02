import type { FitViewOptions } from "@xyflow/react";
import { pageNode, stepNode, tableNode } from "../nodes";

export const edgeOptions = {
  animated: false,
};

export const fitViewOptions: FitViewOptions = {
  padding: "5%",
  minZoom: 0.1,
  maxZoom: 1,
};

export const nodeTypes = {
  step: stepNode,
  page: pageNode,
  table: tableNode,
};

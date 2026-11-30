import type { Position } from "@xyflow/react";
import type { ReactNode } from "react";

export type EdgesOptions = {
  type: "target" | "source";
  position: Position;
  id?: string;
  isConnectable?: boolean;
  className?: string;
  render?: ReactNode;
};

export interface NodeWrapperProps {
  order: number;
  id: string;
  label: string;
  children?: ReactNode;
  edgeHandlers?: EdgesOptions[];
}

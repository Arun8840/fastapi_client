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
  id: string;
  header: ReactNode;
  children?: ReactNode;
  edgeHandlers?: EdgesOptions[];
  isPending?: boolean;
}


export type NodeDataProps = {
  label?: string;
  kind?: string;
  order: number;
  workflowId: string,
  appId: string
  pageId: string,
  tableId: string
  componentId: string
};
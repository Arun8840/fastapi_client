import { type Node, type NodeProps, Position } from "@xyflow/react";
import { DatabaseZap, ScrollText, Table } from "lucide-react";
import { memo, useState } from "react";
import { Field, FieldContent, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EdgesOptions, NodeDataProps } from "../types";
import NodeWrapper from "./node-wrapper";
import { useGetComponents } from "@/service/query";
import ErrorState from "@/components/ui/error-state";
import { WorkflowNodes } from "@/types";
import { useWorkflowMutations } from "@/service/mutations";
import { toast } from "@/components/ui/toast";

type TableNode = Node<NodeDataProps, "table">;

interface ComponentSelectorProps {
  defaultValue: string | null
  pageId: string
  onComponentChange: (value: string | null) => void
}



function ComponentSelector({ pageId, onComponentChange, defaultValue = null }: ComponentSelectorProps) {
  const [selectedPageId, setSelectedPageId] = useState<string | null>(defaultValue);
  const { data: components, isLoading, isError, error } = useGetComponents(pageId)

  const items = components?.data || []
  const availabelForms = items?.filter((item) => item?.componentType === "form")

  const hasComponents = Array.isArray(availabelForms) && availabelForms.length > 0
  const handlePageChange = (value: string | null) => {
    setSelectedPageId(value)
    onComponentChange?.(value)
  }

  return <Field>
    <FieldLabel>Page</FieldLabel>
    <Select
      value={selectedPageId}
      onValueChange={handlePageChange}
      disabled={isLoading || isError}
    >
      <SelectTrigger className="nodrag w-full">
        <SelectValue
          placeholder={
            isLoading
              ? "Loading pages..."
              : isError
                ? "Failed to load pages"
                : "Select a page"
          }
        />
      </SelectTrigger>
      <SelectContent className="nodrag">
        {hasComponents ? (
          availabelForms.map((page) => (
            <SelectItem key={page.id} value={String(page.id)}>
              {page.name || "Untitled Component"}
            </SelectItem>
          ))
        ) : (
          <SelectItem value="__empty_components__" disabled>
            No Components found
          </SelectItem>
        )}
      </SelectContent>
    </Select>
  </Field>
}


export default memo(({ data, id, positionAbsoluteX, positionAbsoluteY, type }: NodeProps<TableNode>) => {
  const { updateNode } = useWorkflowMutations()
  const attachedPageId = data?.pageId
  const selectedComponentId = data?.componentId

  const edgeHandlers: EdgesOptions[] = [
    {
      type: "target" as const,
      position: Position.Left,
      id: `${id}_target_left_page`,
      className: "bg-pink-200! border-pink-400! size-fit! p-1!",
    },
  ];

  const handleUpdateNode = (compId: string | null) => {
    if (!compId) return
    const req: WorkflowNodes = {
      component_id: compId,
      data: {},
      id: id,
      page_id: data?.pageId,
      position: {
        x: positionAbsoluteX,
        y: positionAbsoluteY
      },
      type: type,
      table_id: "",
      workflow_id: data?.workflowId
    }
    updateNode.mutate(req, {
      onSuccess(data) {
        toast.add({
          type: "success",
          description: data?.message
        })
      },
      onError(error) {
        toast.add({
          type: "error",
          description: error?.message
        })
      },
    })
  }

  return (
    <NodeWrapper
      edgeHandlers={edgeHandlers}
      id={id}
      header={<div className="flex items-center gap-2">
        <DatabaseZap size={18} className="text-pink-400" />
        <h1 className="text-lg">{data?.label || "Connected Table"}</h1>
      </div>}
    >

      <ComponentSelector defaultValue={selectedComponentId || null} pageId={attachedPageId} onComponentChange={handleUpdateNode} />

    </NodeWrapper>
  );
});

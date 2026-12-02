import { type Node, type NodeProps, Position } from "@xyflow/react";
import { DatabaseZap, Zap } from "lucide-react";
import { memo, useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from "@/components/ui/select";
import { useGetComponents } from "@/service/query";
import { GenerateTable, WorkflowNodes } from "@/types";
import { useTableMutations, useWorkflowMutations } from "@/service/mutations";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EdgesOptions, NodeDataProps } from "../../types";
import NodeWrapper from "../node-wrapper";
import TableData from "./table-data";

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
      <FieldLabel>Attached Component</FieldLabel>
      <Select
         value={selectedPageId}
         onValueChange={handlePageChange}
         disabled={isLoading || isError}
      >
         <SelectTrigger disabled={!pageId} className="nodrag w-full">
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
   const { generateTable } = useTableMutations()
   const attachedPageId = data?.pageId
   const attachedTableId = data?.tableId
   const selectedComponentId = data?.componentId

   const isProcessing = updateNode?.isPending || !selectedComponentId || generateTable.isPending

   const edgeHandlers: EdgesOptions[] = [
      {
         type: "target" as const,
         position: Position.Left,
         id: `${id}_target_left_page`,
         className: "bg-primary! border-primary! size-fit! p-1!",
      },
   ];

   const handleUpdateNode = (compId: string | null, tableId?: string | null) => {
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
         table_id: tableId ?? "",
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

   const handleGenerateTable = () => {
      const req: GenerateTable = {
         data: [],
         keys: [],
         componentId: selectedComponentId,
      }
      generateTable.mutate(req, {
         onSuccess(data) {
            if (!data?.data) return
            const newTable = data?.data
            handleUpdateNode(selectedComponentId, newTable.id)
            toast.add({
               type: "success",
               description: "Table generated successfully"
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
            <DatabaseZap size={18} className="text-primary" />
            <h1 className="text-lg">{data?.label || "Connected Table"}</h1>
         </div>}
      >

         <div className="space-y-4">
            <ComponentSelector defaultValue={selectedComponentId || null} pageId={attachedPageId} onComponentChange={handleUpdateNode} />


            {attachedTableId && <TableData tableId={attachedTableId} />}

            <Button onClick={handleGenerateTable} type="button" className="w-full nodrag" size={
               "lg"
            } disabled={isProcessing} >
               <Zap />
               Generate Table
            </Button>
         </div>
      </NodeWrapper>
   );
});

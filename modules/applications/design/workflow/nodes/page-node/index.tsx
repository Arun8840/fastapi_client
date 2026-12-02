import { type Node, type NodeProps, Position, useReactFlow } from "@xyflow/react";
import { memo, useMemo, useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from "@/components/ui/select";

import { useGetPages } from "@/service/query";
import type { PageResponse, WorkflowNodes } from "@/types";
import { EdgesOptions, NodeDataProps } from "../../types";
import NodeWrapper from "../node-wrapper";
import { useWorkflowMutations } from "@/service/mutations";
import { toast } from "@/components/ui/toast";
import { Layers2 } from "lucide-react";



type PageNode = Node<NodeDataProps, "page">;

interface PageSelectorProps {
   defaultValue: string | null
   appId: string
   onPageChange: (value: string | null) => void
}




function PageSelector({ appId, onPageChange, defaultValue = null }: PageSelectorProps) {
   const [selectedPageId, setSelectedPageId] = useState<string | null>(defaultValue);
   const { data: pagesResponse, isLoading: isPagesLoading, isError: isPagesError } =
      useGetPages(appId);

   const pageItems: PageResponse[] = useMemo(
      () => (Array.isArray(pagesResponse?.data) ? pagesResponse.data : []),
      [pagesResponse]
   );
   const handlePageChange = (value: string | null) => {
      setSelectedPageId(value)
      onPageChange?.(value)
   }

   return <Field>
      <FieldLabel>Attached Page</FieldLabel>
      <Select
         value={selectedPageId}
         onValueChange={handlePageChange}
         disabled={isPagesLoading || isPagesError}
      >
         <SelectTrigger className="nodrag w-full">
            <SelectValue
               placeholder={
                  isPagesLoading
                     ? "Loading pages..."
                     : isPagesError
                        ? "Failed to load pages"
                        : "Select a page"
               }
            />
         </SelectTrigger>
         <SelectContent className="nodrag">
            {pageItems.length > 0 ? (
               pageItems.map((page) => (
                  <SelectItem key={page.id} value={String(page.id)}>
                     {page.title || "Untitled Page"}
                  </SelectItem>
               ))
            ) : (
               <SelectItem value="__empty_pages__" disabled>
                  No pages found
               </SelectItem>
            )}
         </SelectContent>
      </Select>
   </Field>
}



export default memo(({ data, id, type, positionAbsoluteX, positionAbsoluteY }: NodeProps<PageNode>) => {

   const { updateNode } = useWorkflowMutations()

   const edgeHandlers: EdgesOptions[] = [
      {
         type: "target" as const,
         position: Position.Left,
         id: `${id}_target_left_page`,
         className: "bg-amber-200! border-amber-400!",
      },
      {
         type: "source" as const,
         position: Position.Right,
         id: `${id}_source_right_table`,
         className: "bg-primary! border-primary!",
      }
   ];


   const handleUpdateNode = (pageId: string | null) => {
      if (!pageId) return
      const req: WorkflowNodes = {
         component_id: "",
         data: {},
         id: id,
         page_id: pageId,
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
         isPending={updateNode?.isPending}
         header={<div className="flex items-center gap-2">
            <Layers2 className="text-orange-300 size-5" />
            <h1 className="text-lg">{data?.label || "Connected Page"}</h1>
         </div>}
      >
         <div className="flex flex-col gap-3 min-w-56">
            <PageSelector defaultValue={data?.pageId || null} appId={data?.appId} onPageChange={handleUpdateNode} />
         </div>
      </NodeWrapper>
   );
});




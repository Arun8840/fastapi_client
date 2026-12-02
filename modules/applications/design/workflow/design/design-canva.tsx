"use client";

import {
  addEdge,
  Background,
  type Connection,
  Controls,
  type Edge,
  type Node,
  type OnConnect,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import { useCallback, useEffect, useMemo } from "react";
import "@xyflow/react/style.css";
import Droppable from "@/components/ui/dnd-components/droppable";
import { ModalDrawer } from "@/components/ui/drawer/index";
import { useWorkflowMutations } from "@/service/mutations";
import { useWorkflowStore } from "@/stores/workflow";
import type { WorkflowEdges, WorkflowNodes } from "@/types";
import { edgeOptions, fitViewOptions, nodeTypes } from "./canva-features";
import DesignTool from "./design-tool";
import NodeConfig from "./node-config";

const EMPTY_NODES: WorkflowNodes[] = [];
const EMPTY_EDGES: WorkflowEdges[] = [];

const CONNECTION_RULES = [
  {
    sourceType: "step",
    sourceHandle: "_source_right_page",
    targetType: "page",
    targetHandle: "_target_left_page",
  },
  {
    sourceType: "page",
    sourceHandle: "_source_right_table",
    targetType: "table",
    targetHandle: "_target_left_page",
  },
  {
    sourceType: "step",
    sourceHandle: "_source_bottom",
    targetType: "step",
    targetHandle: "_target_top",
  },
] as const;

export default function CanvaSection() {
  const { createEdge } = useWorkflowMutations();
  const selectedItem = useWorkflowStore((state) => state.selectedItem);
  const setSelectedId = useWorkflowStore((state) => state.setSelectedId);
  const storedNodes = useWorkflowStore((state) => state.workflow?.nodes);
  const storedEdges = useWorkflowStore((state) => state.workflow?.edges);
  const workflowId = useWorkflowStore((state) => state.workflow?.id);
  const appId = useWorkflowStore((state) => state.workflow?.app_id);

  const nodes = storedNodes ?? EMPTY_NODES;
  const edges = storedEdges ?? EMPTY_EDGES;

  const nodeById = useMemo(() => {
    const map = new Map<string, WorkflowNodes>();
    for (const node of nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [nodes]);

  // Maps target table node id -> page_id from its connected page node
  const connectedPageIdByTableId = useMemo(() => {
    const map = new Map<string, string>();
    for (const edge of edges) {
      const sourceNode = nodeById.get(edge.source);
      const targetNode = nodeById.get(edge.target);
      if (
        sourceNode?.type === "page" &&
        targetNode?.type === "table" &&
        sourceNode.page_id
      ) {
        map.set(edge.target, sourceNode.page_id);
      }
    }
    return map;
  }, [edges, nodeById]);

  const reactFlowNodes = useMemo<Node[]>(
    () =>
      nodes.map((node, nodeIdx) => {
        const resolvedPageId =
          node.type === "table"
            ? (connectedPageIdByTableId.get(node.id) ?? node.page_id ?? null)
            : (node.page_id ?? null);

        return {
          id: node.id,
          type: node.type,
          position: node.position,
          data: {
            ...node.data,
            order: nodeIdx + 1,
            workflowId,
            appId,
            pageId: resolvedPageId,
            componentId: node.component_id ?? null,
            tableId: node.table_id ?? null,
          },
        };
      }),
    [nodes, connectedPageIdByTableId, workflowId, appId],
  );

  const reactFlowEdges = useMemo<Edge[]>(
    () =>
      edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: edge.type,
        data: edge.data,
        style: edge.style,
        animated: edge.animated
      })),
    [edges],
  );

  const [flowNodes, setFlowNodes, onNodesChange] =
    useNodesState(reactFlowNodes);
  const [flowEdges, setFlowEdges, onEdgesChange] =
    useEdgesState(reactFlowEdges);

  const flowNodeById = useMemo(() => {
    const map = new Map<string, Node>();
    for (const node of flowNodes) {
      map.set(node.id, node);
    }
    return map;
  }, [flowNodes]);

  const isValidConnection = useCallback(
    (connection: Edge | Connection) => {
      const { source, target, sourceHandle, targetHandle } = connection;

      if (!source || !target || source === target) return false;

      const sourceNode = flowNodeById.get(source);
      const targetNode = flowNodeById.get(target);

      if (!sourceNode?.type || !targetNode?.type) return false;

      const isAllowed = CONNECTION_RULES.some(
        (rule) =>
          sourceNode.type === rule.sourceType &&
          targetNode.type === rule.targetType &&
          sourceHandle?.endsWith(rule.sourceHandle) &&
          targetHandle?.endsWith(rule.targetHandle),
      );

      if (!isAllowed) return false;

      const isDuplicate = flowEdges.some(
        (edge) =>
          edge.source === source &&
          edge.target === target &&
          (!edge.sourceHandle || edge.sourceHandle === sourceHandle) &&
          (!edge.targetHandle || edge.targetHandle === targetHandle),
      );

      return !isDuplicate;
    },
    [flowNodeById, flowEdges],
  );

  useEffect(() => setFlowNodes(reactFlowNodes), [reactFlowNodes, setFlowNodes]);
  useEffect(() => setFlowEdges(reactFlowEdges), [reactFlowEdges, setFlowEdges]);

  const onConnect: OnConnect = useCallback(
    (connection) => {
      setFlowEdges((current) => addEdge(connection, current));

      if (!connection.source || !connection.target) return;

      const sourceNode = flowNodeById.get(connection.source);
      const targetNode = flowNodeById.get(connection.target);

      // Immediately propagate pageId to connected table node in local flow state
      if (sourceNode?.type === "page" && targetNode?.type === "table") {
        const nextPageId =
          (sourceNode.data?.pageId as string | null | undefined) ?? null;

        if (nextPageId) {
          setFlowNodes((current) =>
            current.map((n) =>
              n.id === connection.target
                ? { ...n, data: { ...n.data, pageId: nextPageId } }
                : n,
            ),
          );
        }
      }

      if (!workflowId) return;

      createEdge.mutate({
        source: connection.source,
        target: connection.target,
        type: "simplebezier",
        workflow_id: workflowId,
        data: {},
        style: {
          stroke: "#1B2CC1",
        },
        animated: false
      });
    },
    [createEdge, flowNodeById, setFlowEdges, setFlowNodes, workflowId],
  );

  return (
    <div className="size-full">
      <Droppable id="workflow-canva" data={{ test: "hello world" }}>
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          fitViewOptions={fitViewOptions}
          defaultEdgeOptions={edgeOptions}
          nodeTypes={nodeTypes}
          isValidConnection={isValidConnection}
        >
          <Background />
          <Controls />
        </ReactFlow>
      </Droppable>

      {/* //* tool bar */}
      <DesignTool />

      <ModalDrawer
        open={!!selectedItem}
        setOpen={(open) => {
          if (!open) setSelectedId(null);
        }}
        title="Node configuration"
        description="Update the selected workflow step"
      >
        <NodeConfig close={() => setSelectedId(null)} config={selectedItem} />
      </ModalDrawer>
    </div>
  );
}
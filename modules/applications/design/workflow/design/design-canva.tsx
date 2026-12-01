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

  const nodes = storedNodes ?? EMPTY_NODES;
  const edges = storedEdges ?? EMPTY_EDGES;

  const reactFlowNodes = useMemo<Node[]>(
    () =>
      nodes.map((node, nodeIdx) => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: { ...node.data, order: nodeIdx + 1, total: nodes.length },
      })),
    [nodes],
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
      })),
    [edges],
  );

  const [flowNodes, setFlowNodes, onNodesChange] =
    useNodesState(reactFlowNodes);
  const [flowEdges, setFlowEdges, onEdgesChange] =
    useEdgesState(reactFlowEdges);

  const isValidConnection = useCallback(
    (connection: Edge | Connection) => {
      const { source, target, sourceHandle, targetHandle } = connection;

      if (!source || !target || source === target) return false;

      const sourceNode = flowNodes.find((node) => node.id === source);
      const targetNode = flowNodes.find((node) => node.id === target);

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
    [flowNodes, flowEdges],
  );

  useEffect(() => setFlowNodes(reactFlowNodes), [reactFlowNodes, setFlowNodes]);
  useEffect(() => setFlowEdges(reactFlowEdges), [reactFlowEdges, setFlowEdges]);

  const onConnect: OnConnect = useMemo(
    () => (connection) => {
      setFlowEdges((current) => addEdge(connection, current));
      if (!workflowId || !connection?.source || !connection?.target) return;

      createEdge.mutate({
        source: connection.source,
        target: connection.target,
        type: "custom-edge",
        workflow_id: workflowId,
        data: {},
        style: {},
      });
    },
    [createEdge.mutate, setFlowEdges, workflowId],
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

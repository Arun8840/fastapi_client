"use client";

import {
  addEdge,
  Background,
  Controls,
  type Edge,
  type Node,
  type OnConnect,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import { useEffect, useMemo } from "react";
import "@xyflow/react/style.css";
import Droppable from "@/components/ui/dnd-components/droppable";
import { useWorkflowStore } from "@/stores/workflow";
import type { WorkflowEdges, WorkflowNodes } from "@/types";
import { edgeOptions, fitViewOptions, nodeTypes } from "./canva-features";
import DesignTool from "./design-tool";

const EMPTY_NODES: WorkflowNodes[] = [];
const EMPTY_EDGES: WorkflowEdges[] = [];

export default function CanvaSection() {
  const storedNodes = useWorkflowStore((state) => state.workflow?.nodes);
  const storedEdges = useWorkflowStore((state) => state.workflow?.edges);
  const workflowId = useWorkflowStore((state) => state.workflow?.id);
  const addEdgeToStore = useWorkflowStore((state) => state.addEdge);

  const nodes = storedNodes ?? EMPTY_NODES;
  const edges = storedEdges ?? EMPTY_EDGES;

  const reactFlowNodes = useMemo<Node[]>(
    () =>
      nodes.map((node) => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data,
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
      })),
    [edges],
  );

  const [flowNodes, setFlowNodes, onNodesChange] =
    useNodesState(reactFlowNodes);
  const [flowEdges, setFlowEdges, onEdgesChange] =
    useEdgesState(reactFlowEdges);

  useEffect(() => setFlowNodes(reactFlowNodes), [reactFlowNodes, setFlowNodes]);
  useEffect(() => setFlowEdges(reactFlowEdges), [reactFlowEdges, setFlowEdges]);

  const onConnect: OnConnect = useMemo(
    () => (connection) => {
      setFlowEdges((current) => addEdge(connection, current));
      if (!workflowId) return;
      addEdgeToStore({
        id: crypto.randomUUID(),
        workflow_id: workflowId,
        data: {},
        type: "step",
        source: connection.source,
        target: connection.target,
      });
    },
    [addEdgeToStore, setFlowEdges, workflowId],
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
        >
          <Background />
          <Controls />
        </ReactFlow>
      </Droppable>
      <DesignTool />
    </div>
  );
}

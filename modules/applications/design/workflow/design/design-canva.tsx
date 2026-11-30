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
import { ModalDrawer } from "@/components/ui/drawer/index";
import { useWorkflowMutations } from "@/service/mutations";
import { useWorkflowStore } from "@/stores/workflow";
import type { WorkflowEdges, WorkflowNodes } from "@/types";
import { edgeOptions, fitViewOptions, nodeTypes } from "./canva-features";
import DesignTool from "./design-tool";
import NodeConfig from "./node-config";

const EMPTY_NODES: WorkflowNodes[] = [];
const EMPTY_EDGES: WorkflowEdges[] = [];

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
      if (!workflowId || !connection?.source || !connection?.target) return;

      createEdge.mutate({
        data: {},
        source: connection.source,
        target: connection.target,
        type: "custom-edge",
        workflow_id: workflowId,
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

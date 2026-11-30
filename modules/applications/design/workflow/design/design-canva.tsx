"use client"


import { useCallback, useState } from 'react';
import {
 ReactFlow,
 addEdge,
 type Node,
 type Edge,
 type OnConnect,
 type OnNodesChange,
 type OnEdgesChange,
 Background,
 Controls,
} from '@xyflow/react';
import '@xyflow/react/style.css';
import { WorkflowEdges, WorkflowNodes } from '@/types';
import { edgeOptions, fitViewOptions, nodeTypes } from './canva-features';
import DesignTool from './design-tool';
import Droppable from '@/components/ui/dnd-components/droppable';


interface CanvaSectionProps {
 nodes: WorkflowNodes[]
 edges: WorkflowEdges[]
}
export default function CanvaSection({ nodes: steps, edges: edgesData }: CanvaSectionProps) {

 const [nodes, setNodes] = useState<Node[]>(steps as unknown as Node[]);
 const [edges, setEdges] = useState<Edge[]>(edgesData as unknown as Edge[]);

 const onNodesChange: OnNodesChange = useCallback(
  (changes) => setNodes((nds) => changes.applyTo(nds)),
  [setNodes],
 );
 const onEdgesChange: OnEdgesChange = useCallback(
  (changes) => setEdges((eds) => changes.applyTo(eds)),
  [setEdges],
 );
 const onConnect: OnConnect = useCallback(
  (connection) => setEdges((eds) => addEdge(connection, eds)),
  [setEdges],
 );

 return (
  <div className='size-full'>
   <Droppable id={`workflow-canva`} data={{ test: "hello world" }}>
    <ReactFlow
     nodes={nodes}
     edges={edges}
     onNodesChange={onNodesChange}
     onEdgesChange={onEdgesChange}
     onConnect={onConnect}
     // onNodeDrag={onNodeDrag}
     onConnectEnd={() => console.log(nodes)}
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

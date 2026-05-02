import { useCallback, useEffect, useRef } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow';
import { shallow } from 'zustand/shallow';
import { useStore } from './store';
import { InputNode } from './nodes/inputNode';
import { TextNode } from './nodes/textNode';
import { LLMNode } from './nodes/llmNode';
import { OutputNode } from './nodes/outputNode';
import { DatabaseNode } from './nodes/databaseNode';

import 'reactflow/dist/style.css';

const nodeTypes = {
  customInput: InputNode,
  text: TextNode,
  llm: LLMNode,
  customOutput: OutputNode,
  database: DatabaseNode,
};

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
  getNodeID: state.getNodeID,
  addNode: state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
});

const getDraggedNodeType = (event) => {
  const rawData =
    event.dataTransfer.getData('application/reactflow') ||
    event.dataTransfer.getData('text/plain');

  if (!rawData) {
    return null;
  }

  try {
    return JSON.parse(rawData)?.nodeType || rawData;
  } catch {
    return rawData;
  }
};

const PipelineCanvas = () => {
  const wrapperRef = useRef(null);
  const { project, viewportInitialized } = useReactFlow();
  const { nodes, edges, getNodeID, addNode, onNodesChange, onEdgesChange, onConnect } = useStore(
    selector,
    shallow
  );

  const addNodeToCanvas = useCallback(
    (type, clientPosition) => {
      if (!wrapperRef.current || !type) {
        return;
      }

      const bounds = wrapperRef.current.getBoundingClientRect();
      const fallbackOffset = nodes.length * 44;
      const point =
        typeof clientPosition?.clientX === 'number' && typeof clientPosition?.clientY === 'number'
          ? {
              x: clientPosition.clientX - bounds.left,
              y: clientPosition.clientY - bounds.top,
            }
          : {
              x: 120 + (fallbackOffset % 420),
              y: 100 + Math.floor(fallbackOffset / 420) * 220,
            };
      const position = viewportInitialized ? project(point) : point;
      const nodeId = getNodeID(type);

      addNode({
        id: nodeId,
        type,
        position,
        data: { id: nodeId, nodeType: type },
      });
    },
    [addNode, getNodeID, nodes.length, project, viewportInitialized]
  );

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      addNodeToCanvas(getDraggedNodeType(event), event);
    },
    [addNodeToCanvas]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  useEffect(() => {
    const handlePaletteDrop = (event) => {
      addNodeToCanvas(event.detail?.type, event.detail);
    };
    const handlePaletteAdd = (event) => {
      addNodeToCanvas(event.detail?.type);
    };

    window.addEventListener('vectorshift-node-drop', handlePaletteDrop);
    window.addEventListener('vectorshift-node-add', handlePaletteAdd);

    return () => {
      window.removeEventListener('vectorshift-node-drop', handlePaletteDrop);
      window.removeEventListener('vectorshift-node-add', handlePaletteAdd);
    };
  }, [addNodeToCanvas]);

  return (
    <div className="pipeline-canvas" ref={wrapperRef}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        fitView
        deleteKeyCode={['Backspace', 'Delete']}
        snapToGrid
        snapGrid={[20, 20]}
        proOptions={{ hideAttribution: true }}
        defaultViewport={{ x: 0, y: 0, zoom: 1 }}
      >
        <Background variant={BackgroundVariant.Dots} gap={18} size={1.25} color="#dcd6f1" />
        <MiniMap nodeColor="#6a5cd1" maskColor="rgba(248, 246, 255, 0.75)" />
        <Controls position="bottom-left" />
      </ReactFlow>
    </div>
  );
};

export const PipelineUI = () => (
  <ReactFlowProvider>
    <PipelineCanvas />
  </ReactFlowProvider>
);

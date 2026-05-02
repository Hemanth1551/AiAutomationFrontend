import { create } from 'zustand';
import { addEdge, applyEdgeChanges, applyNodeChanges, MarkerType } from 'reactflow';

const createEdgeId = ({ source, sourceHandle, target, targetHandle }) =>
  [
    source,
    sourceHandle || 'source',
    target,
    targetHandle || 'target',
    Math.random().toString(36).slice(2, 8),
  ].join('-');

const createPipelineEdge = (connection) => ({
  ...connection,
  id: createEdgeId(connection),
  type: 'smoothstep',
  animated: true,
  markerEnd: {
    type: MarkerType.ArrowClosed,
  },
});

export const useStore = create((set, get) => ({
  nodes: [],
  edges: [],
  nodeIDs: {},
  getNodeID: (type) => {
    const nextIds = { ...get().nodeIDs };
    nextIds[type] = (nextIds[type] || 0) + 1;
    set({ nodeIDs: nextIds });
    return `${type}-${nextIds[type]}`;
  },
  addNode: (node) => {
    set({ nodes: [...get().nodes, node] });
  },
  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) });
  },
  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) });
  },
  onConnect: (connection) => {
    set({ edges: addEdge(createPipelineEdge(connection), get().edges) });
  },
  updateNodeField: (nodeId, fieldName, fieldValue) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                [fieldName]: fieldValue,
              },
            }
          : node
      ),
    });
  },
  reset: () => {
    set({
      nodes: [],
      edges: [],
      nodeIDs: {},
    });
  },
}));

import { act } from '@testing-library/react';
import { useStore } from './store';

describe('store', () => {
  beforeEach(() => {
    useStore.getState().reset();
  });

  it('creates stable incrementing ids per node type', () => {
    expect(useStore.getState().getNodeID('text')).toBe('text-1');
    expect(useStore.getState().getNodeID('text')).toBe('text-2');
    expect(useStore.getState().getNodeID('llm')).toBe('llm-1');
  });

  it('updates node data fields without replacing other data', () => {
    useStore.setState({
      nodes: [
        {
          id: 'customInput-1',
          type: 'customInput',
          position: { x: 0, y: 0 },
          data: { inputName: 'input_1', inputType: 'text' },
        },
      ],
      edges: [],
      nodeIDs: {},
    });

    act(() => {
      useStore.getState().updateNodeField('customInput-1', 'inputName', 'question');
    });

    expect(useStore.getState().nodes[0].data).toEqual({
      inputName: 'question',
      inputType: 'text',
    });
  });

  it('adds a styled edge when nodes are connected', () => {
    act(() => {
      useStore.getState().onConnect({
        source: 'customInput-1',
        sourceHandle: 'customInput-1-output',
        target: 'llm-1',
        targetHandle: 'llm-1-input',
      });
    });

    const edge = useStore.getState().edges[0];
    expect(edge.source).toBe('customInput-1');
    expect(edge.target).toBe('llm-1');
    expect(edge.type).toBe('smoothstep');
    expect(edge.animated).toBe(true);
  });
});

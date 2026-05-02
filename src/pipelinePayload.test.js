import { buildPipelinePayload } from './pipelinePayload';

describe('buildPipelinePayload', () => {
  it('serializes the visible nodes and edges needed by the backend', () => {
    const payload = buildPipelinePayload(
      [
        {
          id: 'customInput-1',
          type: 'customInput',
          position: { x: 10, y: 20 },
          data: { inputName: 'input_1', inputType: 'text' },
          selected: true,
        },
        {
          id: 'llm-1',
          type: 'llm',
          position: { x: 220, y: 20 },
          data: { provider: 'demo' },
        },
      ],
      [
        {
          id: 'edge-1',
          source: 'customInput-1',
          sourceHandle: 'customInput-1-output',
          target: 'llm-1',
          targetHandle: 'llm-1-input',
          selected: true,
        },
      ]
    );

    expect(payload).toEqual({
      nodes: [
        {
          id: 'customInput-1',
          type: 'customInput',
          position: { x: 10, y: 20 },
          data: { inputName: 'input_1', inputType: 'text' },
        },
        {
          id: 'llm-1',
          type: 'llm',
          position: { x: 220, y: 20 },
          data: { provider: 'demo' },
        },
      ],
      edges: [
        {
          id: 'edge-1',
          source: 'customInput-1',
          sourceHandle: 'customInput-1-output',
          target: 'llm-1',
          targetHandle: 'llm-1-input',
        },
      ],
    });
  });
});

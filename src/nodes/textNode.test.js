import { render, screen } from '@testing-library/react';
import { ReactFlowProvider } from 'reactflow';
import { TextNode } from './textNode';

describe('TextNode', () => {
  it('renders the template textarea and variable helper copy', () => {
    render(
      <ReactFlowProvider>
        <TextNode
          id="text-1"
          data={{
            template: 'Hello {{input_1}} and {{input_2}}',
          }}
        />
      </ReactFlowProvider>
    );

    expect(screen.getByDisplayValue('Hello {{input_1}} and {{input_2}}')).toBeTruthy();
    expect(screen.getByText('Variables create matching input handles automatically.')).toBeTruthy();
  });
});

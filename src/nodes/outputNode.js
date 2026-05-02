import { BaseNode, BaseNodeMessage, useNodeField } from './BaseNode';

export const OutputNode = ({ id, data }) => {
  const [outputName, setOutputName] = useNodeField(
    id,
    'outputName',
    data?.outputName ?? id.replace('customOutput-', 'output_')
  );

  return (
    <BaseNode
      title="Output"
      subtitle="Final result"
      iconType="customOutput"
      tone="rose"
      handles={[{ type: 'target', position: 'left', id: `${id}-input` }]}
      fields={[
        {
          key: 'output-name',
          label: 'Output name',
          value: outputName,
          onChange: setOutputName,
          placeholder: 'output_1',
        },
      ]}
    >
      <BaseNodeMessage>
        The run panel will show the final response for this node.
      </BaseNodeMessage>
    </BaseNode>
  );
};

import { BaseNode, BaseNodeMessage, useNodeField } from './BaseNode';

export const InputNode = ({ id, data }) => {
  const [inputName, setInputName] = useNodeField(
    id,
    'inputName',
    data?.inputName ?? id.replace('customInput-', 'input_')
  );
  const [inputType, setInputType] = useNodeField(id, 'inputType', data?.inputType ?? 'text');

  return (
    <BaseNode
      title="Input"
      subtitle="Pipeline input"
      iconType="customInput"
      tone="green"
      handles={[{ type: 'source', position: 'right', id: `${id}-output` }]}
      fields={[
        {
          key: 'input-name',
          label: 'Variable name',
          value: inputName,
          onChange: setInputName,
          placeholder: 'input_1',
        },
        {
          key: 'input-type',
          label: 'Data type',
          type: 'select',
          value: inputType,
          onChange: setInputType,
          options: [
            { value: 'text', label: 'Text' },
            { value: 'file', label: 'File' },
          ],
        },
      ]}
    >
      <BaseNodeMessage>
        Enter the runtime value from the right-side panel before running the flow.
      </BaseNodeMessage>
    </BaseNode>
  );
};

import { useMemo } from 'react';
import { BaseNode, BaseNodeMessage, useNodeField } from './BaseNode';

const VARIABLE_PATTERN = /{{\s*([A-Za-z0-9_.-]+)\s*}}/g;

const detectVariables = (value) => {
  const variables = new Set();
  let match = VARIABLE_PATTERN.exec(value || '');

  while (match) {
    variables.add(match[1]);
    match = VARIABLE_PATTERN.exec(value || '');
  }

  return Array.from(variables);
};

export const TextNode = ({ id, data }) => {
  const [template, setTemplate] = useNodeField(
    id,
    'template',
    data?.template ?? 'Hello {{input_1}}'
  );

  const variables = useMemo(() => detectVariables(template), [template]);
  const dynamicHandles = variables.map((variableName) => ({
    type: 'target',
    position: 'left',
    id: `${id}-var-${variableName}`,
  }));

  return (
    <BaseNode
      title="Text"
      subtitle="Template builder"
      iconType="text"
      tone="orange"
      handles={[
        ...(dynamicHandles.length > 0
          ? dynamicHandles
          : [{ type: 'target', position: 'left', id: `${id}-input` }]),
        { type: 'source', position: 'right', id: `${id}-output` },
      ]}
      fields={[
        {
          key: 'text-template',
          label: 'Template',
          type: 'textarea',
          value: template,
          onChange: setTemplate,
          placeholder: 'Write text with variables like {{input_1}}',
          minHeight: 120,
        },
      ]}
    >
      <BaseNodeMessage>
        Variables create matching input handles automatically.
      </BaseNodeMessage>
    </BaseNode>
  );
};

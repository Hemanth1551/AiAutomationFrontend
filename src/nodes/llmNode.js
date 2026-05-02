import { useEffect } from 'react';
import { BaseNode, BaseNodeMessage, useNodeField } from './BaseNode';

const PROVIDER_OPTIONS = [
  { value: 'gemini', label: 'Gemini' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'demo', label: 'Demo mode' },
];

const MODEL_OPTIONS = {
  gemini: [
    { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
    { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
    { value: 'gemma-4-26b-a4b-it', label: 'Gemma 4 26B' },
  ],
  openai: [
    { value: 'gpt-4.1-mini', label: 'GPT-4.1 mini' },
    { value: 'gpt-4.1', label: 'GPT-4.1' },
  ],
  demo: [{ value: 'demo-response', label: 'Demo response' }],
};

const DEFAULT_MODEL = {
  gemini: 'gemini-2.5-flash',
  openai: 'gpt-4.1-mini',
  demo: 'demo-response',
};

export const LLMNode = ({ id, data }) => {
  const [provider, setProvider] = useNodeField(id, 'provider', data?.provider ?? 'gemini');
  const [model, setModel] = useNodeField(
    id,
    'model',
    data?.model ?? DEFAULT_MODEL[data?.provider ?? 'gemini']
  );
  const [apiKey, setApiKey] = useNodeField(id, 'apiKey', data?.apiKey ?? '');
  const [systemPrompt, setSystemPrompt] = useNodeField(
    id,
    'systemPrompt',
    data?.systemPrompt ?? 'Give one short plain-text answer only.'
  );
  const [promptTemplate, setPromptTemplate] = useNodeField(
    id,
    'promptTemplate',
    data?.promptTemplate ?? '{{input_1}}'
  );

  const modelOptions = MODEL_OPTIONS[provider] ?? MODEL_OPTIONS.gemini;

  useEffect(() => {
    if (!modelOptions.some((option) => option.value === model)) {
      setModel(DEFAULT_MODEL[provider] ?? DEFAULT_MODEL.gemini);
    }
  }, [model, modelOptions, provider, setModel]);

  const handleProviderChange = (nextProvider) => {
    setProvider(nextProvider);
    setModel(DEFAULT_MODEL[nextProvider] ?? DEFAULT_MODEL.gemini);
  };

  return (
    <BaseNode
      title="LLM"
      subtitle="Prompt + model"
      iconType="llm"
      tone="blue"
      handles={[
        { type: 'target', position: 'left', id: `${id}-input` },
        { type: 'source', position: 'right', id: `${id}-output` },
      ]}
      fields={[
        {
          key: 'provider',
          label: 'Provider',
          type: 'select',
          value: provider,
          onChange: handleProviderChange,
          options: PROVIDER_OPTIONS,
        },
        {
          key: 'model',
          label: 'Model',
          type: 'select',
          value: model,
          onChange: setModel,
          options: modelOptions,
        },
        {
          key: 'api-key',
          label: 'API key',
          type: 'password',
          value: apiKey,
          onChange: setApiKey,
          placeholder: 'Paste provider key',
        },
        {
          key: 'system-prompt',
          label: 'System prompt',
          type: 'textarea',
          value: systemPrompt,
          onChange: setSystemPrompt,
          placeholder: 'You are a helpful assistant.',
          minHeight: 90,
        },
        {
          key: 'prompt-template',
          label: 'Prompt',
          type: 'textarea',
          value: promptTemplate,
          onChange: setPromptTemplate,
          placeholder: '{{input_1}}',
          minHeight: 110,
        },
      ]}
    >
      <BaseNodeMessage>
        Connect input, text, prompt, or database nodes to build the final request.
      </BaseNodeMessage>
    </BaseNode>
  );
};

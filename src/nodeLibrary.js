const NODE_LIBRARY = {
  customInput: {
    type: 'customInput',
    label: 'Input',
    tone: 'green',
  },
  text: {
    type: 'text',
    label: 'Text',
    tone: 'orange',
  },
  llm: {
    type: 'llm',
    label: 'LLM',
    tone: 'blue',
  },
  customOutput: {
    type: 'customOutput',
    label: 'Output',
    tone: 'rose',
  },
  database: {
    type: 'database',
    label: 'Database',
    tone: 'violet',
  },
};

const StrokeIcon = ({ children }) => (
  <svg className="node-icon" viewBox="0 0 24 24" aria-hidden="true">
    {children}
  </svg>
);

export const NodeIcon = ({ type }) => {
  switch (type) {
    case 'customInput':
      return (
        <StrokeIcon>
          <path d="M4 12h9" />
          <path d="M10 8l4 4-4 4" />
          <path d="M14 5h6v14h-6" />
        </StrokeIcon>
      );
    case 'customOutput':
      return (
        <StrokeIcon>
          <path d="M4 5h6v14H4" />
          <path d="M10 12h9" />
          <path d="M14 8l4 4-4 4" />
        </StrokeIcon>
      );
    case 'text':
      return (
        <StrokeIcon>
          <path d="M5 7h14" />
          <path d="M5 12h10" />
          <path d="M5 17h14" />
        </StrokeIcon>
      );
    case 'llm':
      return (
        <StrokeIcon>
          <path d="M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6L12 4z" />
          <path d="M18 5l.8 2.2L21 8l-2.2.8L18 11l-.8-2.2L15 8l2.2-.8L18 5z" />
        </StrokeIcon>
      );
    case 'database':
      return (
        <StrokeIcon>
          <ellipse cx="12" cy="6.5" rx="5.5" ry="2.5" />
          <path d="M6.5 6.5v7c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-7" />
          <path d="M6.5 10c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5" />
        </StrokeIcon>
      );
    default:
      return (
        <StrokeIcon>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </StrokeIcon>
      );
  }
};

export const TOOLBAR_NODES = [
  NODE_LIBRARY.customInput,
  NODE_LIBRARY.text,
  NODE_LIBRARY.llm,
  NODE_LIBRARY.customOutput,
  NODE_LIBRARY.database,
];

export const getNodeMeta = (type) => NODE_LIBRARY[type] ?? NODE_LIBRARY.text;

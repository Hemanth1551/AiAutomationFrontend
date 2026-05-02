// toolbar.js

import { DraggableNode } from './draggableNode';
import { TOOLBAR_NODES } from './nodeLibrary';

export const PipelineToolbar = () => {
  return (
    <div className="pipeline-toolbar">
      <div className="palette-shell">
        <div className="node-palette" aria-label="Node palette">
          {TOOLBAR_NODES.map((node) => (
            <DraggableNode
              key={node.type}
              type={node.type}
              label={node.label}
              tone={node.tone}
              iconType={node.type}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

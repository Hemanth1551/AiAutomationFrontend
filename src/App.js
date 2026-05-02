import { PipelineToolbar } from './toolbar';
import { PipelineUI } from './ui';
import { RunSidebar } from './submit';

function App() {
  return (
    <div className="app-shell">
      <PipelineToolbar />
      <div className="workspace-shell">
        <div className="workspace-main">
          <PipelineUI />
        </div>
        <RunSidebar />
      </div>
    </div>
  );
}

export default App;

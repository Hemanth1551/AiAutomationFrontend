import { useEffect, useMemo, useState } from 'react';
import { Modal } from './components/modal';
import { readFileAsPayload } from './fileData';
import { buildPipelinePayload } from './pipelinePayload';
import { useStore } from './store';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:8000';

const INITIAL_MODAL_STATE = {
  isOpen: false,
  tone: 'default',
  title: '',
  content: null,
};

const KNOWLEDGE_FILES_UPDATED_EVENT = 'vectorshift-files-updated';

const buildRuntimeInputs = (nodes) =>
  nodes.reduce((accumulator, node) => {
    if (node.type !== 'customInput') {
      return accumulator;
    }

    accumulator[node.id] =
      node.data?.inputType === 'file' ? node.data?.inputFile || null : node.data?.inputValue || '';
    return accumulator;
  }, {});

const looksLikeCode = (value) =>
  /(^|\n)\s*(def |class |for |while |if |const |let |function |print\(|import java|public class|#include|SELECT )/.test(
    value || ''
  ) || /```/.test(value || '');

const normalizeCodeOutput = (value) => {
  const match = String(value || '').match(/```(?:[A-Za-z0-9#+._-]+)?\n?([\s\S]+?)```/);
  if (match) {
    return match[1].trim();
  }

  return String(value || '')
    .replace(/^```[A-Za-z0-9#+._-]*\s*/, '')
    .replace(/```$/m, '')
    .trim();
};

const OutputViewer = ({ value }) => {
  if (!value) {
    return <p className="runner-output__empty">Run the flow to see the final response here.</p>;
  }

  if (looksLikeCode(value)) {
    return (
      <pre className="runner-output__code">
        <code>{normalizeCodeOutput(value)}</code>
      </pre>
    );
  }

  return (
    <div className="runner-output__message">
      {String(value)
        .split(/\n{2,}/)
        .map((block, index) => (
          <p key={`block-${index}`}>{block.trim()}</p>
        ))}
    </div>
  );
};

export const RunSidebar = () => {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);
  const updateNodeField = useStore((state) => state.updateNodeField);
  const inputNodes = useMemo(() => nodes.filter((node) => node.type === 'customInput'), [nodes]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [activeOutputName, setActiveOutputName] = useState('');
  const [modalState, setModalState] = useState(INITIAL_MODAL_STATE);

  const outputEntries = Object.entries(runResult?.outputs || {});
  const activeOutput =
    outputEntries.find(([name]) => name === activeOutputName) || outputEntries[0] || null;

  useEffect(() => {
    if (!outputEntries.length) {
      setActiveOutputName('');
      return;
    }

    if (!outputEntries.some(([name]) => name === activeOutputName)) {
      setActiveOutputName(outputEntries[0][0]);
    }
  }, [activeOutputName, outputEntries]);

  const closeModal = () => setModalState(INITIAL_MODAL_STATE);

  const showErrorModal = (title, message) => {
    setModalState({
      isOpen: true,
      tone: 'danger',
      title,
      content: <p>{message}</p>,
    });
  };

  const handleInputFileChange = async (nodeId, file) => {
    if (!file) {
      updateNodeField(nodeId, 'inputFile', null);
      updateNodeField(nodeId, 'inputValue', '');
      updateNodeField(nodeId, 'uploadedKnowledgeId', '');
      return;
    }

    try {
      const payload = await readFileAsPayload(file);
      updateNodeField(nodeId, 'inputFile', payload);
      updateNodeField(nodeId, 'inputValue', payload?.textValue || '');

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/upload-pdf`, {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || 'The file could not be uploaded to knowledge storage.');
      }

      updateNodeField(nodeId, 'uploadedKnowledgeId', result.id || '');
      window.dispatchEvent(
        new CustomEvent(KNOWLEDGE_FILES_UPDATED_EVENT, {
          detail: {
            fileId: result.id,
            fileName: result.name,
          },
        })
      );
    } catch (error) {
      updateNodeField(nodeId, 'uploadedKnowledgeId', '');
      showErrorModal('Upload failed', error.message);
    }
  };

  const handleRunFlow = async () => {
    setIsRunning(true);

    try {
      const payload = buildPipelinePayload(nodes, edges);
      const response = await fetch(`${API_BASE_URL}/pipelines/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          runtime_inputs: buildRuntimeInputs(nodes),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || 'The flow could not be executed.');
      }

      setRunResult(result);
    } catch (error) {
      showErrorModal('Run failed', error.message);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitPipeline = async () => {
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/pipelines/parse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPipelinePayload(nodes, edges)),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || 'The pipeline could not be parsed.');
      }

      setModalState({
        isOpen: true,
        tone: result.is_dag ? 'success' : 'danger',
        title: 'Pipeline Summary',
        content: (
          <div className="summary-grid">
            <div>
              <strong>{result.num_nodes}</strong>
              <span>Nodes</span>
            </div>
            <div>
              <strong>{result.num_edges}</strong>
              <span>Edges</span>
            </div>
            <div>
              <strong>{result.is_dag ? 'Yes' : 'No'}</strong>
              <span>Is DAG</span>
            </div>
          </div>
        ),
      });
    } catch (error) {
      showErrorModal('Submit failed', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <aside className="runner-panel">
        <div className="runner-panel__header">
          <p className="runner-panel__eyebrow">Pipeline Runner</p>
          <h2 className="runner-panel__title">Run and validate</h2>
          <div className="runner-panel__actions">
            <button
              className="submit-button"
              type="button"
              onClick={handleRunFlow}
              disabled={isRunning || nodes.length === 0}
            >
              {isRunning ? 'Running...' : 'Run Flow'}
            </button>
            <button
              className="submit-button submit-button--secondary"
              type="button"
              onClick={handleSubmitPipeline}
              disabled={isSubmitting || nodes.length === 0}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Pipeline'}
            </button>
          </div>
        </div>

        <section className="runner-panel__section">
          <div className="runner-panel__section-head">
            <h3>Inputs</h3>
            <span>{inputNodes.length}</span>
          </div>

          {inputNodes.length === 0 ? (
            <p className="runner-panel__empty">Add an Input node to provide runtime values.</p>
          ) : (
            <div className="runner-panel__inputs">
              {inputNodes.map((node) => {
                const label = node.data?.inputName || node.id;
                const isFile = node.data?.inputType === 'file';

                return (
                  <div className="runner-input" key={node.id}>
                    <div className="runner-input__head">
                      <strong>{label}</strong>
                      <span>{isFile ? 'File' : 'Text'}</span>
                    </div>
                    {isFile ? (
                      <label className="runner-file">
                        <input
                          className="runner-file__input"
                          type="file"
                          onChange={(event) =>
                            handleInputFileChange(node.id, event.target.files?.[0] || null)
                          }
                        />
                        <span className="runner-file__button">Choose file</span>
                        <span className="runner-file__name">
                          {node.data?.inputFile?.name || 'No file selected'}
                        </span>
                      </label>
                    ) : (
                      <textarea
                        className="runner-input__textarea"
                        value={node.data?.inputValue || ''}
                        placeholder="Enter text for this variable"
                        onChange={(event) =>
                          updateNodeField(node.id, 'inputValue', event.target.value)
                        }
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="runner-panel__section">
          <div className="runner-panel__section-head">
            <h3>Output</h3>
            <span>{runResult?.summary?.is_dag ? 'Valid DAG' : 'Waiting'}</span>
          </div>

          {outputEntries.length > 1 ? (
            <div className="runner-output__tabs">
              {outputEntries.map(([name]) => (
                <button
                  key={name}
                  type="button"
                  className={`runner-output__tab ${
                    activeOutputName === name ? 'runner-output__tab--active' : ''
                  }`}
                  onClick={() => setActiveOutputName(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          ) : null}

          <div className="runner-output">
            <div className="runner-output__head">
              <strong>{activeOutput?.[0] || 'No output yet'}</strong>
              <span>Response</span>
            </div>
            <OutputViewer value={activeOutput?.[1] || ''} />
          </div>
        </section>
      </aside>

      <Modal isOpen={modalState.isOpen} title={modalState.title} tone={modalState.tone} onClose={closeModal}>
        {modalState.content}
      </Modal>
    </>
  );
};

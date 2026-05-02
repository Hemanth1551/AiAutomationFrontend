import { useEffect, useState } from 'react';
import { BaseNode, BaseNodeMessage, useNodeField } from './BaseNode';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:8000';

const DEFAULT_OPTIONS = [{ value: '', label: 'No files uploaded yet' }];

export const DatabaseNode = ({ id, data }) => {
  const [selectedFile, setSelectedFile] = useNodeField(id, 'selectedFile', data?.selectedFile ?? '');
  const [options, setOptions] = useState(DEFAULT_OPTIONS);

  useEffect(() => {
    let cancelled = false;

    const loadFiles = async (preferredFileId = '') => {
      try {
        const response = await fetch(`${API_BASE_URL}/get-files`);
        if (!response.ok) {
          throw new Error('Unable to fetch file list.');
        }

        const payload = await response.json();
        const nextOptions =
          payload.files?.length > 0
            ? payload.files.map((file) => ({
                value: file.id,
                label: file.name,
              }))
            : DEFAULT_OPTIONS;

        if (!cancelled) {
          setOptions(nextOptions);

          if (preferredFileId && nextOptions.some((option) => option.value === preferredFileId)) {
            setSelectedFile(preferredFileId);
            return;
          }

          if (!selectedFile && nextOptions[0]?.value) {
            setSelectedFile(nextOptions[0].value);
          }
        }
      } catch {
        if (!cancelled) {
          setOptions(DEFAULT_OPTIONS);
        }
      }
    };

    loadFiles();
    const handleFilesUpdated = (event) => {
      loadFiles(event?.detail?.fileId || '');
    };

    window.addEventListener('vectorshift-files-updated', handleFilesUpdated);

    return () => {
      cancelled = true;
      window.removeEventListener('vectorshift-files-updated', handleFilesUpdated);
    };
  }, [selectedFile, setSelectedFile]);

  return (
    <BaseNode
      title="Database"
      subtitle="Knowledge context"
      iconType="database"
      tone="violet"
      handles={[{ type: 'source', position: 'right', id: `${id}-output` }]}
      fields={[
        {
          key: 'selected-file',
          label: 'Embedding file',
          type: 'select',
          value: selectedFile,
          onChange: setSelectedFile,
          options,
        },
      ]}
    >
      <BaseNodeMessage>
        Select a previously uploaded knowledge file to send context into the pipeline.
      </BaseNodeMessage>
    </BaseNode>
  );
};

const TEXT_FILE_TYPES = [
  'application/json',
  'application/xml',
  'application/javascript',
  'application/x-javascript',
];

const isTextLikeFile = (file) =>
  file.type.startsWith('text/') || TEXT_FILE_TYPES.includes(file.type);

const readFile = (file, mode) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Unable to read ${file.name}.`));

    if (mode === 'text') {
      reader.readAsText(file);
      return;
    }

    reader.readAsDataURL(file);
  });

export const readFileAsPayload = async (file) => {
  if (!file) {
    return null;
  }

  const mode = isTextLikeFile(file) ? 'text' : 'data-url';
  const content = await readFile(file, mode);

  return {
    kind: 'file',
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
    size: file.size,
    encoding: mode,
    content,
    textValue: mode === 'text' ? content : `[File: ${file.name}]`,
  };
};

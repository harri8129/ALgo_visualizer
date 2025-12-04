import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';

function CodeView({ onCodeChange, currentLine }) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef([]);

  function handleEditorDidMount(editor, monaco) {
    editorRef.current = editor;
    monacoRef.current = monaco;
  }

  function handleEditorChange(value, event) {
    onCodeChange(value);
  }

  useEffect(() => {
    if (editorRef.current && monacoRef.current && currentLine) {
      decorationsRef.current = editorRef.current.deltaDecorations(
        decorationsRef.current,
        [
          {
            range: new monacoRef.current.Range(currentLine, 1, currentLine, 1),
            options: {
              isWholeLine: true,
              className: 'bg-blue-200',
            },
          },
        ]
      );
    }
  }, [currentLine]);

  return (
    <Editor
      height="100%"
      defaultLanguage="python"
      defaultValue="# Enter your Python code here"
      onMount={handleEditorDidMount}
      onChange={handleEditorChange}
      theme="vs-dark"
    />
  );
}

export default CodeView;

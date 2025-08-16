import Editor from "@monaco-editor/react";

export default function EditorPane({ lang, theme, editorRef }) {
  const defaultCode = `// Monaco + React + Vite
function greet(name){
  console.log(\`Hello, \${name}\`)
}
greet('Monaco')
`;

  return (
    <Editor
      height="100%"
      defaultLanguage="javascript"
      language={lang}
      theme={theme}
      defaultValue={defaultCode}
      options={{
        automaticLayout: true,
        minimap: { enabled: false },
        fontSize: 14,
        tabSize: 2,
        insertSpaces: true,
      }}
      onMount={(editor) => {
        editorRef.current = editor;
      }}
    />
  );
}

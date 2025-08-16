import { useRef, useState } from "react";
import EditorPane from "./EditorPane";
import TerminalPane from "./TerminalPane";
import RunnerSandbox from "./RunnerSandbox";

export default function App() {
  const [lang, setLang] = useState("javascript");
  const [theme, setTheme] = useState("vs-dark");
  const editorRef = useRef(null);

  const termApiRef = useRef(null);
  const bindTermApi = (api) => {
    termApiRef.current = api;
  };

  function handleSandboxMessage(msg) {
    if (!msg || !termApiRef.current) return;
    const term = termApiRef.current;

    if (msg.type === "ready") {
      term.println("Sandbox ready.");
    } else if (msg.type === "console") {
      term.print(`[${msg.level}] `);
      term.printArgs(msg.level, msg.args);
    } else if (msg.type === "result") {
      term.println(`\r\n[result] ${JSON.stringify(msg.value)}\r\n`);
    } else if (msg.type === "error") {
      term.println(`\r\n[error] ${msg.message}`);
      if (msg.stack) term.println(msg.stack);
    }
  }

  function runInSandbox() {
    if (!editorRef.current) return;
    const code = editorRef.current.getValue();
    // 将代码下发给 iframe
    window.frames[0].postMessage({ type: "run", code }, "*");
    termApiRef.current?.println("\r\n▶ Running...\r\n");
  }

  return (
    <div
      style={{
        height: "100vh",
        display: "grid",
        gridTemplateRows: "auto 1fr 200px",
      }}
    >
      {/* 顶部工具栏 */}
      <div
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          padding: "8px 12px",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <b>Monaco + Terminal + Sandbox</b>
        <label style={{ marginLeft: 12 }}>
          Language:
          <select value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="javascript">javascript</option>
            <option value="typescript">typescript</option>
            <option value="json">json</option>
            <option value="html">html</option>
            <option value="css">css</option>
            <option value="markdown">markdown</option>
          </select>
        </label>
        <label>
          Theme:
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="vs-dark">vs-dark</option>
            <option value="vs">vs-light</option>
            <option value="hc-black">hc-black</option>
          </select>
        </label>
        <button
          onClick={() =>
            editorRef.current?.getAction("editor.action.formatDocument")?.run()
          }
        >
          Format
        </button>
        <button
          onClick={() => {
            termApiRef.current?.clear();
          }}
        >
          Clear Terminal
        </button>
        <button onClick={runInSandbox}>Run</button>
      </div>

      {/* 编辑器区 */}
      <EditorPane lang={lang} theme={theme} editorRef={editorRef} />

      {/* 终端区 */}
      <div style={{ borderTop: "1px solid #e5e7eb" }}>
        <TerminalPane bindApi={bindTermApi} />
      </div>

      {/* 隐藏沙箱 iframe */}
      <RunnerSandbox onMessage={handleSandboxMessage} />
    </div>
  );
}

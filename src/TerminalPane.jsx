import { useEffect, useRef } from "react";
import { Terminal } from "xterm";
import "xterm/css/xterm.css";

export default function TerminalPane({ bindApi }) {
  const containerRef = useRef(null);
  const termRef = useRef(null);

  useEffect(() => {
    const term = new Terminal({
      fontSize: 14,
      convertEol: true,
      disableStdin: true,
    });
    term.open(containerRef.current);
    termRef.current = term;

    term.write("🔧 JS Runner ready\r\n");

    bindApi?.({
      clear: () => term.clear(),
      println: (text = "") => term.writeln(String(text)),
      print: (text = "") => term.write(String(text)),
      printArgs: (level, args) => {
        try {
          const line = args
            .map((a) => (typeof a === "string" ? a : JSON.stringify(a)))
            .join(" ");
          term.writeln(line);
        } catch {
          term.writeln(String(args));
        }
      },
    });

    return () => term?.dispose();
  }, [bindApi]);

  return (
    <div style={{ height: "100%", background: "#111" }}>
      <div ref={containerRef} style={{ height: "100%" }} />
    </div>
  );
}

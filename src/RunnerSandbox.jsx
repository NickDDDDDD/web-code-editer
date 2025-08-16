import { useEffect, useMemo, useRef } from "react";

/**
 * 创建一个受限的 iframe 作为 JS 运行器。
 * - 重写 console，postMessage 到 parent
 * - 监听 {type:'run', code}
 */
export default function RunnerSandbox({ onMessage }) {
  const frameRef = useRef(null);

  // 用 srcDoc 构造沙箱内容（注意不要出现裸的 </script>）
  const srcDoc = useMemo(() => {
    const code = `
<!doctype html>
<html>
  <head><meta charset="utf-8" /><title>Sandbox</title></head>
  <body>
    <script>
      (function(){
        const PARENT_ORIGIN = '*';

        function send(msg){
          try { parent.postMessage(msg, PARENT_ORIGIN); } catch(e){}
        }

        // 重写 console
        ['log','info','warn','error'].forEach(level => {
          const raw = console[level].bind(console);
          console[level] = (...args) => {
            try { send({ type: 'console', level, args }); } catch(e){}
            raw(...args);
          };
        });

        // 执行代码（同步/异步都兼容）
        async function runUserCode(code){
          try {
            // 包一层 async 让顶层支持 await
            const AsyncFn = Object.getPrototypeOf(async function(){}).constructor;
            const fn = new AsyncFn(code);
            const value = await fn();
            send({ type: 'result', value });
          } catch (err) {
            send({ type: 'error', message: String(err?.message || err), stack: err?.stack });
          }
        }

        // 等父页面下发代码
        window.addEventListener('message', (ev) => {
          // 生产环境可校验 ev.origin
          const data = ev.data || {};
          if (data.type === 'run' && typeof data.code === 'string') {
            runUserCode(data.code);
          }
        });

        // ready
        send({ type: 'ready' });
      })();
    </script>
  </body>
</html>`;
    return code;
  }, []);

  useEffect(() => {
    const handler = (ev) => {
      onMessage?.(ev.data || {});
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [onMessage]);

  return (
    <iframe
      ref={frameRef}
      title="runner-sandbox"
      sandbox="allow-scripts"
      style={{ width: 0, height: 0, border: 0 }}
      srcDoc={srcDoc}
    />
  );
}

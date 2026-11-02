import { spawn } from "child_process";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-rams-" + Date.now();
const PORT = 9294;

const edge = spawn(EDGE_PATH, [
  "--headless=new",
  "--remote-debugging-port=" + PORT,
  "--user-data-dir=" + USER_DATA,
  "--no-first-run",
  "--no-default-browser-check",
  "about:blank",
]);

async function run() {
  await new Promise((r) => setTimeout(r, 1000));
  const res = await fetch("http://127.0.0.1:" + PORT + "/json/list");
  const list = await res.json();
  const wsUrl = list.find((t) => t.type === "page").webSocketDebuggerUrl;
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));

  let id = 1;
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const curId = id++;
      const handler = (event) => {
        const data = JSON.parse(event.data);
        if (data.id === curId) {
          ws.removeEventListener("message", handler);
          if (data.error) reject(data.error);
          else resolve(data.result);
        }
      };
      ws.addEventListener("message", handler);
      ws.send(JSON.stringify({ id: curId, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url: "http://localhost:3000" });
  await new Promise((r) => setTimeout(r, 1500));

  const info = await send("Runtime.evaluate", {
    expression: `
      JSON.stringify({
        dataTheme: document.documentElement.getAttribute("data-theme"),
        bodyBg: getComputedStyle(document.body).backgroundColor,
        colorScheme: getComputedStyle(document.documentElement).colorScheme,
        metaThemeColor: document.querySelector('meta[name="theme-color"]')?.content
      })
    `,
    returnByValue: true,
  });

  console.log("Default theme verification result:", JSON.parse(info.result.value));
  ws.close();
  edge.kill();
}

run().catch((e) => {
  console.error(e);
  edge.kill();
});


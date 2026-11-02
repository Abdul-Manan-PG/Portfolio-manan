import { spawn } from "child_process";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9250;

const edge = spawn(EDGE_PATH, [
  "--headless=new",
  `--remote-debugging-port=${PORT}`,
  "--user-data-dir=C:\\temp\\edge-err-profile-" + Date.now(),
  "about:blank",
]);

await new Promise((r) => setTimeout(r, 1500));
const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
const list = await res.json();
const target = list.find((t) => t.type === "page");

const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 1;
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const curId = id++;
    const handler = (evt) => {
      const data = JSON.parse(evt.data);
      if (data.id === curId) {
        ws.removeEventListener("message", handler);
        resolve(data.result);
      }
    };
    ws.addEventListener("message", handler);
    ws.send(JSON.stringify({ id: curId, method, params }));
  });

await new Promise((r) => ws.addEventListener("open", r));
await send("Console.enable");
await send("Page.enable");
await send("Runtime.enable");

ws.addEventListener("message", (evt) => {
  const data = JSON.parse(evt.data);
  if (data.method === "Console.messageAdded") {
    console.log("Console message:", data.params.message);
  }
  if (data.method === "Runtime.consoleAPICalled") {
    console.log("Runtime console:", data.params.type, data.params.args);
  }
});

await send("Page.navigate", { url: "http://localhost:3000" });
await new Promise((r) => setTimeout(r, 3000));

const portalText = await send("Runtime.evaluate", {
  expression: `
    const portal = document.querySelector('nextjs-portal');
    portal ? portal.shadowRoot ? portal.shadowRoot.textContent : 'no shadowRoot' : 'no portal';
  `,
  returnByValue: true,
});
console.log("Portal text:", portalText.result?.value);

ws.close();
edge.kill();


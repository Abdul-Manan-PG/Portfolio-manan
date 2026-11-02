import { spawn } from "child_process";

const edge = spawn("C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", [
  "--headless=new",
  "--remote-debugging-port=9222",
  "--user-data-dir=C:\\temp\\edge-test-profile",
  "about:blank",
]);

await new Promise(r => setTimeout(r, 1500));
const res = await fetch("http://127.0.0.1:9222/json/list");
const list = await res.json();
console.log("Targets:", list);

const ws = new WebSocket(list[0].webSocketDebuggerUrl);
ws.onopen = () => {
  console.log("WebSocket connected!");
  ws.send(JSON.stringify({ id: 1, method: "Page.enable" }));
};
ws.onmessage = (e) => {
  console.log("Message:", e.data);
  edge.kill();
  process.exit(0);
};
ws.onerror = (e) => console.error("WS error:", e);


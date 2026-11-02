import { spawn } from "child_process";
import fs from "fs";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9228;

const edge = spawn(EDGE_PATH, [
  "--headless=new",
  `--remote-debugging-port=${PORT}`,
  "--user-data-dir=C:\\temp\\edge-focus-profile",
  "about:blank",
]);

await new Promise(r => setTimeout(r, 1500));
const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
const list = await res.json();
const target = list.find(t => t.type === "page");

const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 1;
const send = (method, params = {}) => new Promise((resolve) => {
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

await new Promise(r => ws.addEventListener("open", r));
await send("Page.enable");
await send("Runtime.enable");
await send("Page.navigate", { url: "http://localhost:3000" });
await new Promise(r => setTimeout(r, 7000));

// Scroll to hero
await send("Runtime.evaluate", {
  expression: `window.scrollTo(0, 480); window.dispatchEvent(new Event('scroll'));`
});
await new Promise(r => setTimeout(r, 1000));

// Focus the 'Hire me' or 'Explore my skills' link
const focusResult = await send("Runtime.evaluate", {
  expression: `
    const el = document.querySelector('a.cta') || document.querySelector('a.shim');
    el.focus();
    ({ tag: el.tagName, href: el.href, activeTag: document.activeElement.tagName, activeClass: document.activeElement.className })
  `,
  returnByValue: true
});
console.log("Focus result:", focusResult.result.value);

const snap = await send("Page.captureScreenshot", { format: "png" });
fs.writeFileSync("public/screenshots/test_focus_cta.png", Buffer.from(snap.data, "base64"));
console.log("Saved test_focus_cta.png");

ws.close();
edge.kill();


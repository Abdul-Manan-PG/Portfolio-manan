import { spawn } from "child_process";
import fs from "fs";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-cursor-" + Date.now();
const PORT = 9291;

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
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  await send("Page.navigate", { url: "http://localhost:3000/?theme=kashi" });

  for (let i = 0; i < 25; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const evalRes = await send("Runtime.evaluate", {
      expression: 'Boolean(document.querySelector(".cue.on"))',
      returnByValue: true,
    });
    if (evalRes.result?.value) break;
  }
  await new Promise((r) => setTimeout(r, 1000));

  // Move the mouse in a smooth line across the screen to generate the trail
  const startX = 400;
  const startY = 500;
  const endX = 850;
  const endY = 420;
  const steps = 30;

  for (let s = 0; s <= steps; s++) {
    const curX = startX + (endX - startX) * (s / steps);
    const curY = startY + (endY - startY) * (s / steps);
    await send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: curX,
      y: curY,
    });
    await new Promise((r) => setTimeout(r, 16));
  }

  // Take screenshot while trail is active
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync("public/screenshots/cursor_trail_cleaned.png", Buffer.from(data, "base64"));
  console.log("Saved public/screenshots/cursor_trail_cleaned.png");

  ws.close();
  edge.kill();
}

run().catch((e) => {
  console.error(e);
  edge.kill();
});


import { spawn } from "child_process";
import fs from "fs";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-mob-" + Date.now();
const PORT = 9297;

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
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Page.navigate", { url: "http://localhost:3000" });

  // Wait for blast to finish and settle
  for (let i = 0; i < 25; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const evalRes = await send("Runtime.evaluate", {
      expression: 'Boolean(document.querySelector(".cue.on"))',
      returnByValue: true,
    });
    if (evalRes.result?.value) break;
  }
  await new Promise((r) => setTimeout(r, 1000));

  // Screenshot 1: At top (settled)
  let shot = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync("public/screenshots/mobile_rams_top.png", Buffer.from(shot.data, "base64"));
  console.log("Saved public/screenshots/mobile_rams_top.png");

  // Scroll to reveal intro (~500px)
  await send("Runtime.evaluate", { expression: "window.scrollTo({ top: 520, behavior: 'instant' })" });
  await new Promise((r) => setTimeout(r, 600));

  const report = await send("Runtime.evaluate", {
    expression: `
      JSON.stringify((() => {
        const photo = document.querySelector('.photo');
        const intro = document.querySelector('.intro');
        const h1 = document.querySelector('h1');
        return {
          photoRect: photo ? photo.getBoundingClientRect() : null,
          photoOpacity: photo ? getComputedStyle(photo).opacity : null,
          photoTransform: photo ? photo.style.transform : null,
          introRect: intro ? intro.getBoundingClientRect() : null,
          h1Rect: h1 ? h1.getBoundingClientRect() : null,
        };
      })())
    `,
    returnByValue: true,
  });
  console.log("Mobile scrolled geometry report:", JSON.parse(report.result.value));

  // Screenshot 2: Scrolled with intro
  shot = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync("public/screenshots/mobile_rams_scrolled.png", Buffer.from(shot.data, "base64"));
  console.log("Saved public/screenshots/mobile_rams_scrolled.png");

  ws.close();
  edge.kill();
}

run().catch((e) => {
  console.error(e);
  edge.kill();
});

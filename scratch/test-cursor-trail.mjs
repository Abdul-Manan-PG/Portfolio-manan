import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-cursor-profile-" + Date.now();
const PORT = 9245;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.callbacks = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.onopen = () => resolve();
      this.ws.onerror = (e) => reject(e);
    });
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && this.callbacks.has(data.id)) {
        const { resolve, reject } = this.callbacks.get(data.id);
        this.callbacks.delete(data.id);
        if (data.error) reject(data.error);
        else resolve(data.result);
      }
    };
  }

  async send(method, params = {}) {
    await this.ready;
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const res = await this.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    return res.result?.value;
  }

  async screenshot(filePath) {
    const { data } = await this.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(filePath, Buffer.from(data, "base64"));
    console.log(`Saved screenshot: ${filePath}`);
  }

  close() {
    this.ws.close();
  }
}

async function main() {
  if (!fs.existsSync("C:\\temp")) fs.mkdirSync("C:\\temp");
  const edge = spawn(EDGE_PATH, [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${USER_DATA}`,
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank",
  ]);

  try {
    let targetWs = null;
    for (let i = 0; i < 30; i++) {
      await sleep(200);
      try {
        const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
        const list = await res.json();
        const pageTarget = list.find((t) => t.type === "page");
        if (pageTarget && pageTarget.webSocketDebuggerUrl) {
          targetWs = pageTarget.webSocketDebuggerUrl;
          break;
        }
      } catch (err) {}
    }

    if (!targetWs) throw new Error("Could not find page target on Edge CDP");

    const client = new CDPClient(targetWs);
    await client.send("Page.enable");
    await client.send("Runtime.enable");

    await client.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    console.log("Navigating to http://localhost:3000...");
    await client.send("Page.navigate", { url: "http://localhost:3000" });
    await sleep(7500); // Wait for landing

    console.log("Simulating interactive cursor movement via synthetic window events...");
    // Inject smooth cursor movement inside page context to test canvas drawing directly
    await client.evaluate(`
      new Promise((resolve) => {
        let step = 0;
        const total = 45;
        const timer = setInterval(() => {
          const t = step / total;
          const x = 320 + t * 600 + Math.sin(t * Math.PI * 2) * 140;
          const y = 520 - t * 240 + Math.cos(t * Math.PI * 2) * 90;
          window.dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: y, bubbles: true }));
          step++;
          if (step >= total) {
            clearInterval(timer);
            resolve();
          }
        }, 16);
      })
    `);

    // While the trail is active, take screenshot immediately
    await client.evaluate(`
      window.dispatchEvent(new MouseEvent('mousemove', { clientX: 780, clientY: 340, bubbles: true }));
    `);
    await sleep(20);

    const outPath = path.resolve("public/screenshots/cursor_trail_shining_ball.png");
    await client.screenshot(outPath);

    client.close();
    console.log("Captured successfully!");
  } finally {
    edge.kill();
  }
}

main().catch((err) => {
  console.error("Error in test:", err);
  process.exit(1);
});

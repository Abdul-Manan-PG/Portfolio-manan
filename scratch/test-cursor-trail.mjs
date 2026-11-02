import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-cursor-profile-" + Date.now();
const PORT = 9235;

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

  async screenshot(filePath) {
    const { data } = await this.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(filePath, Buffer.from(data, "base64"));
    console.log(`Saved screenshot: ${filePath}`);
  }

  async dispatchMouseMove(x, y) {
    await this.send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x,
      y,
    });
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
    await sleep(7500); // Wait for hero to land

    console.log("Simulating dynamic mouse movement with trail...");
    // Move along a smooth curve to demonstrate the shining ball and following line/strip
    const startX = 400;
    const startY = 550;
    const endX = 720;
    const endY = 320;
    const steps = 40;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Curved trajectory
      const curX = Math.round(startX + (endX - startX) * t + Math.sin(t * Math.PI) * 120);
      const curY = Math.round(startY + (endY - startY) * t - Math.sin(t * Math.PI) * 80);
      await client.dispatchMouseMove(curX, curY);
      await sleep(16); // ~60fps movement
    }

    // Capture screenshot mid-trail
    const outPath = path.resolve("public/screenshots/cursor_trail_shining_ball.png");
    await client.screenshot(outPath);

    client.close();
    console.log("Cursor trail verification complete!");
  } finally {
    edge.kill();
  }
}

main().catch((err) => {
  console.error("Error in test:", err);
  process.exit(1);
});

import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-icon-profile-" + Date.now();
const PORT = 9270;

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

  async setViewport(width, height, isMobile = false) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: isMobile,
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

    const outDir = path.resolve("public/screenshots");
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

    console.log("=== 1. Desktop (1440x900) Flow with Real Skill Icons ===");
    await client.setViewport(1440, 900, false);
    await client.send("Page.navigate", { url: "http://localhost:3000" });

    // 1) Loader midway
    await sleep(1500);
    await client.screenshot(path.join(outDir, "icons_01_loader_1440x900.png"));

    // 2) Hero landing with real SVG icons in both arcs
    await sleep(6200);
    await client.screenshot(path.join(outDir, "icons_02_landing_1440x900.png"));

    // 3) Scrolled view
    await client.send("Runtime.evaluate", {
      expression: `
        window.scrollTo(0, Math.round(window.innerHeight * 0.48));
        window.dispatchEvent(new Event('scroll'));
      `
    });
    await sleep(2600);
    await client.screenshot(path.join(outDir, "icons_03_scrolled_1440x900.png"));

    console.log("=== 2. Tablet (1024x768) Flow ===");
    await client.setViewport(1024, 768, false);
    await client.send("Page.navigate", { url: "http://localhost:3000" });
    await sleep(7800);
    await client.screenshot(path.join(outDir, "icons_04_landing_1024x768.png"));

    console.log("=== 3. Mobile (390x844) Flow ===");
    await client.setViewport(390, 844, true);
    await client.send("Page.navigate", { url: "http://localhost:3000" });
    await sleep(7800);
    await client.screenshot(path.join(outDir, "icons_05_landing_390x844.png"));

    client.close();
    console.log("All icon verification screenshots successfully captured!");
  } finally {
    edge.kill();
  }
}

main().catch((err) => {
  console.error("Error in capture:", err);
  process.exit(1);
});


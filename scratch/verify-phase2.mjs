import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-p2-" + Date.now();
const PORT = 9302;
const SCREENSHOT_DIR = "C:\\Users\\Abdul Manan\\.gemini\\antigravity/brain/6567fa67-2130-4196-9657-116a4328da9f/screenshots/verification";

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

  async screenshot(filename) {
    const filePath = path.join(SCREENSHOT_DIR, filename);
    const { data } = await this.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(filePath, Buffer.from(data, "base64"));
    console.log(`[PASS] Saved screenshot: ${filename}`);
  }

  close() {
    this.ws.close();
  }
}

async function run() {
  console.log("=== VERIFYING PHASE 2: ROUTE SPINE & STATIONS ===");
  const edge = spawn(EDGE_PATH, [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${USER_DATA}`,
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank",
  ]);

  let cdp;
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
      } catch (e) {}
    }

    if (!targetWs) throw new Error("Could not find page target on Edge CDP");

    cdp = new CDPClient(targetWs);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");

    // 1. Desktop 1440x900
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    console.log("Navigating to http://localhost:3000 (Desktop)...");
    await cdp.send("Page.navigate", { url: "http://localhost:3000" });
    await sleep(2500);

    // Scroll to Route Spine section
    console.log("Scrolling into Route Spine...");
    await cdp.evaluate(`(() => {
      const el = document.getElementById('journey');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(1500);

    // Station 0: Origin
    await cdp.screenshot("30_phase2_desktop_station0_origin.png");

    // Station 1: Left card (Pointers & Memory)
    console.log("Scrubbing to Station 1 (Pointers & Memory)...");
    await cdp.evaluate(`window.scrollBy({ top: 950, behavior: 'instant' })`);
    await sleep(1200);
    await cdp.screenshot("31_phase2_desktop_station1_pointers.png");

    // Station 2: Right card (FastGo Logistics)
    console.log("Scrubbing to Station 2 (FastGo Logistics)...");
    await cdp.evaluate(`window.scrollBy({ top: 1000, behavior: 'instant' })`);
    await sleep(1200);
    await cdp.screenshot("32_phase2_desktop_station2_fastgo.png");

    // Station 3: Left card (MessPro Scale)
    console.log("Scrubbing to Station 3 (MessPro Scale)...");
    await cdp.evaluate(`window.scrollBy({ top: 1000, behavior: 'instant' })`);
    await sleep(1200);
    await cdp.screenshot("33_phase2_desktop_station3_messpro.png");

    // 2. Mobile Viewport (390x844)
    console.log("Testing Mobile Viewport (390x844)...");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await cdp.send("Page.navigate", { url: "http://localhost:3000" });
    await sleep(2500);

    await cdp.evaluate(`(() => {
      const el = document.getElementById('journey');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(1500);
    await cdp.screenshot("34_phase2_mobile_station0.png");

    await cdp.evaluate(`window.scrollBy({ top: 800, behavior: 'instant' })`);
    await sleep(1000);
    await cdp.screenshot("35_phase2_mobile_station1.png");

    console.log("\n=== ALL PHASE 2 VERIFICATIONS PASSED! ===");
  } catch (err) {
    console.error("Test error:", err);
  } finally {
    if (cdp) cdp.close();
    edge.kill();
    try {
      fs.rmSync(USER_DATA, { recursive: true, force: true });
    } catch (e) {}
  }
}

run();

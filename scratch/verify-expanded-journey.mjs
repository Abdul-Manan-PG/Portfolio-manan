import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-expanded-" + Date.now();
const PORT = 9310;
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
  console.log("=== VERIFYING EXPANDED JOURNEY (8 STATIONS) ===");
  const edge = spawn(EDGE_PATH, [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${USER_DATA}`,
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank",
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 20; i++) {
      await sleep(300);
      try {
        const res = await fetch(`http://127.0.0.1:${PORT}/json`);
        const targets = await res.json();
        const page = targets.find((t) => t.type === "page");
        if (page && page.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch (e) {}
    }

    if (!wsUrl) throw new Error("Could not connect to Edge DevTools WebSocket");

    const client = new CDPClient(wsUrl);
    await client.send("Page.enable");
    await client.send("DOM.enable");

    // Desktop (1440x900)
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    console.log("Navigating to http://localhost:3000/#journey...");
    await client.send("Page.navigate", { url: "http://localhost:3000/#journey" });
    await sleep(2000);

    // Scroll to station 01 (Web Trio)
    console.log("Scrolling to station-web-trio...");
    await client.evaluate(`
      const target = document.querySelector("#station-web-trio");
      if (target) {
        const top = target.getBoundingClientRect().top + window.pageYOffset - 150;
        window.scrollTo(0, top);
      }
    `);
    await sleep(1200);
    await client.screenshot("52_expanded_station1_webtrio.png");

    // Scroll to station 03 (OOP & Databases)
    console.log("Scrolling to station-oop-databases...");
    const oopPos = await client.evaluate(`
      (() => {
        const target = document.querySelector("#station-oop-databases");
        if (target) {
          target.scrollIntoView({ block: 'center' });
          return { top: target.offsetTop, found: true };
        }
        return { found: false };
      })()
    `);
    console.log("OOP station pos:", oopPos);
    await sleep(1500);
    await client.screenshot("53_expanded_station3_oop_db.png");

    // Scroll to station 05 (Real-Time Networks)
    console.log("Scrolling to station-networks-realtime...");
    await client.evaluate(`
      (() => {
        const target = document.querySelector("#station-networks-realtime");
        if (target) {
          target.scrollIntoView({ block: 'center' });
        }
      })()
    `);
    await sleep(1500);
    await client.screenshot("54_expanded_station5_networks.png");

    // Mobile Viewport (390x844)
    console.log("Testing mobile viewport...");
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await client.evaluate(`
      (() => {
        const target = document.querySelector("#station-oop-databases");
        if (target) {
          target.scrollIntoView({ block: 'center' });
        }
      })()
    `);
    await sleep(1500);
    await client.screenshot("55_expanded_mobile_station.png");

    client.close();
    console.log("=== EXPANDED JOURNEY VERIFICATION COMPLETED ===");
  } finally {
    edge.kill();
    try {
      fs.rmSync(USER_DATA, { recursive: true, force: true });
    } catch (e) {}
  }
}

run().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});

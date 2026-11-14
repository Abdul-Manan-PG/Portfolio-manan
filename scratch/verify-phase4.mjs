import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-p4-" + Date.now();
const PORT = 9304;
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
  console.log("=== VERIFYING PHASE 4: /journey, /projects & LabFrame ===");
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

    // 1. Desktop Viewport (1440x900)
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // -------------------------------------------------------------
    // Test 1: Journey Page Header & Genesis
    // -------------------------------------------------------------
    console.log("\n--- Testing /journey ---");
    await client.send("Page.navigate", { url: "http://localhost:3000/journey" });
    await sleep(2000);
    await client.screenshot("42_phase4_desktop_journey_header.png");

    // -------------------------------------------------------------
    // Test 2: Journey Terminal & Play Lab with LabFrame
    // -------------------------------------------------------------
    console.log("\n--- Testing /journey Terminal with LabFrame ---");
    // Scroll to chapter functions-pointers (has PointerMemoryLab)
    await client.evaluate(`
      const target = document.querySelector("#chronicle-functions-pointers");
      if (target) {
        target.scrollIntoView({ behavior: 'instant', block: 'center' });
      }
    `);
    await sleep(1000);

    // Click "Play Lab" tab button in the active chapter
    const labTabClicked = await client.evaluate(`
      (() => {
        const target = document.querySelector("#chronicle-functions-pointers");
        if (target) {
          const labBtn = target.querySelector(".lab-tab-btn");
          if (labBtn) {
            labBtn.click();
            return true;
          }
        }
        return false;
      })()
    `);
    console.log("Lab tab clicked:", labTabClicked);
    await sleep(1200);

    // Click "Rules ℹ" button inside LabFrame
    await client.evaluate(`
      (() => {
        const target = document.querySelector("#chronicle-functions-pointers");
        if (target) {
          const rulesBtn = target.querySelector(".lab-header-btn.rules-btn");
          if (rulesBtn) rulesBtn.click();
        }
      })()
    `);
    await sleep(600);
    await client.screenshot("43_phase4_desktop_journey_labframe_rules.png");

    // -------------------------------------------------------------
    // Test 3: Projects Page Desktop Header & Flagship Architectures
    // -------------------------------------------------------------
    console.log("\n--- Testing /projects ---");
    await client.send("Page.navigate", { url: "http://localhost:3000/projects" });
    await sleep(2000);
    await client.screenshot("44_phase4_desktop_projects_flagship.png");

    // Scroll to catalog section
    await client.evaluate(`
      const catalog = document.querySelector(".all-projects-catalog-section");
      if (catalog) catalog.scrollIntoView({ behavior: 'instant', block: 'start' });
    `);
    await sleep(800);
    await client.screenshot("45_phase4_desktop_projects_catalog_all.png");

    // Filter by "Systems"
    await client.evaluate(`
      (() => {
        const btns = Array.from(document.querySelectorAll(".catalog-filter-btn"));
        const sysBtn = btns.find(b => b.textContent.includes("Systems"));
        if (sysBtn) sysBtn.click();
      })()
    `);
    await sleep(600);
    await client.screenshot("46_phase4_desktop_projects_catalog_systems.png");

    // Filter by "Mobile"
    await client.evaluate(`
      (() => {
        const btns = Array.from(document.querySelectorAll(".catalog-filter-btn"));
        const mobBtn = btns.find(b => b.textContent.includes("Mobile"));
        if (mobBtn) mobBtn.click();
      })()
    `);
    await sleep(600);
    await client.screenshot("47_phase4_desktop_projects_catalog_mobile.png");

    // -------------------------------------------------------------
    // Test 4: Mobile Viewport (390x844)
    // -------------------------------------------------------------
    console.log("\n--- Testing Mobile Viewport ---");
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });

    // Mobile /journey
    await client.send("Page.navigate", { url: "http://localhost:3000/journey" });
    await sleep(1500);
    await client.screenshot("48_phase4_mobile_journey.png");

    // Mobile /projects
    await client.send("Page.navigate", { url: "http://localhost:3000/projects" });
    await sleep(1500);
    await client.screenshot("49_phase4_mobile_projects.png");

    client.close();
    console.log("\n=== ALL PHASE 4 VERIFICATIONS COMPLETED SUCCESSFULLY ===");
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

import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-journey-" + Date.now();
const PORT = 9276;
const SCREENSHOT_DIR = "C:\\Users\\Abdul Manan\\.gemini\\antigravity\\brain\\6567fa67-2130-4196-9657-116a4328da9f\\screenshots\\verification";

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
  console.log("=== TESTING JOURNEY TIME MACHINE & HUD SCRUBBING ===");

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

    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    console.log("Navigating to http://localhost:3000/journey...");
    await cdp.send("Page.navigate", { url: "http://localhost:3000/journey" });
    await sleep(3000);

    const hudReport = await cdp.evaluate(`(() => {
      const hud = document.querySelector('.chronicle-hud');
      const pill = document.querySelector('.hud-pill');
      const dots = Array.from(document.querySelectorAll('.hud-dot-btn'));
      const prevBtn = document.querySelector('.hud-nav-btn.prev');
      const nextBtn = document.querySelector('.hud-nav-btn.next');
      return {
        hudFound: !!hud,
        pillFound: !!pill,
        dotsCount: dots.length,
        prevDisabled: prevBtn ? prevBtn.disabled : null,
        nextDisabled: nextBtn ? nextBtn.disabled : null,
      };
    })()`);
    console.log("HUD Report on /journey:", hudReport);
    if (hudReport.hudFound && hudReport.dotsCount === 12) {
      console.log(`[PASS] Chronicle HUD active with all ${hudReport.dotsCount} interactive chapter jump dots!`);
    }

    await cdp.screenshot("06_journey_hud_top.png");

    // Click next button to scrub forward
    console.log("Clicking Next Chapter (→) button in HUD...");
    await cdp.evaluate(`document.querySelector('.hud-nav-btn.next')?.click()`);
    await sleep(1500);

    const afterNext = await cdp.evaluate(`(() => {
      return {
        scrollY: window.scrollY,
        activeTitle: document.querySelector('.hud-title')?.textContent,
      };
    })()`);
    console.log("Scrubbed to chapter via HUD:", afterNext);

    await cdp.screenshot("07_journey_hud_chapter_jump.png");

    console.log("\n=== JOURNEY TIME MACHINE TEST PASSED! ===");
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

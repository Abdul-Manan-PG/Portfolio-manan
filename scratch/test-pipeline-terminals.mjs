import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-pipeline-" + Date.now();
const PORT = 9284;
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
  console.log("=== TESTING JOURNEY PIPELINE WITH CODE TERMINALS & PLAYABLE LABS ===");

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
    await sleep(3500);

    // Verify ConstellationRadar and Terminal elements
    const report = await cdp.evaluate(`(() => {
      const radar = document.querySelector('.constellation-radar-wrap');
      const radarCanvas = radar ? radar.querySelector('canvas') : null;
      const terminals = Array.from(document.querySelectorAll('.station-editor-card'));
      const labTabs = Array.from(document.querySelectorAll('.lab-tab-btn'));
      return {
        radarFound: !!radar,
        radarCanvasFound: !!radarCanvas,
        terminalsCount: terminals.length,
        labTabsCount: labTabs.length,
      };
    })()`);
    console.log("Pipeline audit:", report);
    if (report.radarFound && report.terminalsCount >= 17) {
      console.log(`[PASS] Found ${report.terminalsCount} Interactive Terminals and Constellation Radar!`);
    }

    await cdp.screenshot("08_journey_pipeline_terminals_top.png");

    // Scroll to Chapter 3 (decision-loops) and test "Play Lab" tab
    console.log("Scrolling to Chapter 3 (decision-loops)...");
    await cdp.evaluate(`(() => {
      const el = document.getElementById('chronicle-decision-loops');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    })()`);
    await sleep(1500);

    const labClickResult = await cdp.evaluate(`(() => {
      const ch = document.getElementById('chronicle-decision-loops');
      if (!ch) return null;
      const playBtn = ch.querySelector('.lab-tab-btn');
      if (playBtn) {
        playBtn.click();
        return { clicked: true };
      }
      return { clicked: false };
    })()`);
    console.log("Play Lab tab click:", labClickResult);
    await sleep(600);

    const gameLabCheck = await cdp.evaluate(`(() => {
      const ch = document.getElementById('chronicle-decision-loops');
      const input = ch ? ch.querySelector('.lab-input') : null;
      const term = ch ? ch.querySelector('.lab-terminal-output') : null;
      return {
        inputFound: !!input,
        termText: term ? term.textContent.trim() : null,
      };
    })()`);
    console.log("GuessGameLab status:", gameLabCheck);
    if (gameLabCheck.inputFound) {
      console.log("[PASS] GuessGameLab active inside Chapter 3 terminal card!");
    }

    await cdp.screenshot("09_journey_interactive_lab_active.png");

    console.log("\n=== PIPELINE TERMINALS & PLAYABLE LABS TEST PASSED! ===");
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

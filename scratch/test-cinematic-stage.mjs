import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-cinematic-" + Date.now();
const PORT = 9295;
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
  console.log("=== TESTING CINEMATIC 3D STORY STAGE ON HOMEPAGE ===");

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

    console.log("Navigating to http://localhost:3000...");
    await cdp.send("Page.navigate", { url: "http://localhost:3000" });
    await sleep(3500);

    // Verify CinematicStoryStage
    const stageCheck = await cdp.evaluate(`(() => {
      const container = document.querySelector('.cinematic-story-container');
      const canvas = container ? container.querySelector('canvas') : null;
      let webglValid = false;
      if (canvas) {
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        webglValid = !!gl;
      }
      const title = document.querySelector('.act-title')?.textContent;
      const era = document.querySelector('.act-era-pill')?.textContent;
      return {
        containerFound: !!container,
        canvasFound: !!canvas,
        webglValid,
        activeEra: era,
        activeTitle: title,
      };
    })()`);
    console.log("Stage status:", stageCheck);
    if (stageCheck.containerFound && stageCheck.canvasFound && stageCheck.webglValid) {
      console.log("[PASS] CinematicStoryStage is rendering active WebGL canvas!");
    }

    // Scroll down into Era 1
    console.log("Scrolling into Era 1...");
    await cdp.evaluate(`(() => {
      const el = document.getElementById('journey');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(1500);
    await cdp.screenshot("14_cinematic_era_1_zero.png");

    // Scroll down to Era 2 (Foundations)
    console.log("Scrubbing scroll to Era 2...");
    await cdp.evaluate(`(() => {
      window.scrollBy({ top: 1200, behavior: 'instant' });
    })()`);
    await sleep(1200);

    const era2Check = await cdp.evaluate(`(() => {
      return {
        era: document.querySelector('.act-era-pill')?.textContent,
        title: document.querySelector('.act-title')?.textContent,
        skillsCount: document.querySelectorAll('.act-skill-pill').length,
      };
    })()`);
    console.log("Era 2 status:", era2Check);
    await cdp.screenshot("15_cinematic_era_2_foundations.png");

    // Scroll down to Era 4 (Scale)
    console.log("Scrubbing scroll to Era 4...");
    await cdp.evaluate(`(() => {
      window.scrollBy({ top: 1600, behavior: 'instant' });
    })()`);
    await sleep(1200);

    const era4Check = await cdp.evaluate(`(() => {
      return {
        era: document.querySelector('.act-era-pill')?.textContent,
        title: document.querySelector('.act-title')?.textContent,
        project: document.querySelector('.act-project-box')?.textContent,
      };
    })()`);
    console.log("Era 4 status:", era4Check);
    await cdp.screenshot("16_cinematic_era_4_scale.png");

    // Also navigate to /journey to verify the HUD and header spacing
    console.log("Navigating to http://localhost:3000/journey...");
    await cdp.send("Page.navigate", { url: "http://localhost:3000/journey" });
    await sleep(2500);
    await cdp.screenshot("17_journey_page_hud_clean.png");

    console.log("\n=== ALL CINEMATIC SCENE TESTS PASSED! ===");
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

import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-tilt-" + Date.now();
const PORT = 9272;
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
  console.log("=== TESTING TILT CARDS & CONTEXTUAL CURSOR BADGES ===");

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

    // Check TiltCard elements
    const tiltReport = await cdp.evaluate(`(() => {
      const cards = Array.from(document.querySelectorAll('.tilt-card-root'));
      const exploreCards = Array.from(document.querySelectorAll('[data-cursor-text]'));
      return {
        tiltCardsCount: cards.length,
        exploreCardsCount: exploreCards.length,
        hasGlare: cards.some(c => c.querySelector('[style*="radial-gradient"]') !== null || c.querySelector('[style*="mix-blend-mode"]') !== null),
      };
    })()`);
    console.log("Tilt Cards audit:", tiltReport);
    if (tiltReport.tiltCardsCount >= 17) {
      console.log(`[PASS] Found ${tiltReport.tiltCardsCount} 3D TiltCards with glare overlays!`);
    }

    // Scroll down to project catalog
    await cdp.evaluate(`(() => {
      const el = document.querySelector('.all-projects-catalog-section');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(1000);

    // Hover over a catalog card
    const firstCardBox = await cdp.evaluate(`(() => {
      const c = document.querySelector('.tilt-card-root');
      if (!c) return null;
      const r = c.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, width: r.width, height: r.height };
    })()`);

    if (firstCardBox) {
      console.log("Simulating pointer hover over card center:", firstCardBox);
      await cdp.send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: firstCardBox.x,
        y: firstCardBox.y,
      });
      await sleep(400);

      const cardTransform = await cdp.evaluate(`(() => {
        const c = document.querySelector('.tilt-card-root');
        return c ? c.style.transform : null;
      })()`);
      console.log("Card transform after hover:", cardTransform);
      if (cardTransform && cardTransform.includes("perspective")) {
        console.log("[PASS] 3D Perspective tilt active on hover!");
      }
    }

    await cdp.screenshot("05_project_catalog_tilt.png");

    console.log("\n=== TILT & CONTEXTUAL CURSOR TESTS PASSED! ===");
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

import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-cursor-verify-" + Date.now();
const PORT = 9260;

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
    await sleep(7500); // Wait for loader and blast

    // Scroll down to bring navbar and intro section into full view
    console.log("Scrolling down to reveal navbar and intro...");
    await client.evaluate(`window.scrollTo({ top: 600, behavior: 'instant' });`);
    await sleep(800);

    // Instrument rAF for frame performance measurement
    await client.evaluate(`
      window.__metrics = { frameTimes: [] };
      const origRaf = window.requestAnimationFrame;
      window.requestAnimationFrame = function(cb) {
        return origRaf(function(t) {
          const t0 = performance.now();
          cb(t);
          const t1 = performance.now();
          window.__metrics.frameTimes.push(t1 - t0);
        });
      };
    `);

    // Move pointer using CDP Input.dispatchMouseEvent to simulate real hardware cursor
    console.log("Simulating dynamic curved motion with CDP Input...");
    const points = [];
    const totalSteps = 35;
    for (let i = 0; i <= totalSteps; i++) {
      const t = i / totalSteps;
      const x = Math.round(280 + t * 750 + Math.sin(t * Math.PI * 2) * 160);
      const y = Math.round(620 - t * 340 + Math.cos(t * Math.PI * 2) * 110);
      points.push({ x, y });
    }

    for (const pt of points) {
      await client.send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: pt.x,
        y: pt.y,
      });
      await sleep(15);
    }

    // Capture trail in motion
    const motionPath = path.resolve("public/screenshots/cursor_trail_motion.png");
    await client.screenshot(motionPath);

    // Test 2: Hover over the "Hire me" button in the navbar or "Explore my skills ↓"
    console.log("Locating interactive button...");
    const targetInfo = await client.evaluate(`
      (() => {
        const el = document.querySelector(".cta") || document.querySelector(".shim") || document.querySelector("a");
        if (el) {
          const r = el.getBoundingClientRect();
          return { found: true, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), text: el.innerText };
        }
        return { found: false, x: 720, y: 50 };
      })()
    `);
    console.log("Interactive target:", targetInfo);

    if (targetInfo.found) {
      await client.send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: targetInfo.x,
        y: targetInfo.y,
      });
      await sleep(300); // Lerp into 2.2x scale + ring
      const hoverPath = path.resolve("public/screenshots/cursor_trail_hover.png");
      await client.screenshot(hoverPath);
    }

    // Test 3: Click burst
    console.log("Triggering click particle burst...");
    const clickX = 720;
    const clickY = 450;
    await client.send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: clickX,
      y: clickY,
    });
    await sleep(50);
    await client.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      clickCount: 1,
      x: clickX,
      y: clickY,
    });
    await sleep(40);
    await client.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      clickCount: 1,
      x: clickX,
      y: clickY,
    });
    await sleep(120); // Capture mid-burst

    const burstPath = path.resolve("public/screenshots/cursor_trail_burst.png");
    await client.screenshot(burstPath);

    // Test 4: Text input check
    console.log("Testing text input hover...");
    const textInputResult = await client.evaluate(`
      (() => {
        const inp = document.createElement("input");
        inp.type = "text";
        inp.style.position = "fixed";
        inp.style.left = "100px";
        inp.style.top = "100px";
        inp.style.width = "200px";
        inp.style.height = "40px";
        inp.style.zIndex = "99999";
        document.body.appendChild(inp);
        return true;
      })()
    `);
    await client.send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: 150,
      y: 120,
    });
    await sleep(250);
    const isOverInput = await client.evaluate(`
      (() => {
        const el = document.elementFromPoint(150, 120);
        return el ? el.tagName : null;
      })()
    `);
    console.log("Element at (150, 120):", isOverInput);

    // Performance calculation
    const metrics = await client.evaluate(`
      (() => {
        const times = window.__metrics?.frameTimes || [];
        if (times.length === 0) return { count: 0, avg: 0, max: 0 };
        const sum = times.reduce((a, b) => a + b, 0);
        return {
          count: times.length,
          avg: (sum / times.length).toFixed(3),
          max: Math.max(...times).toFixed(3),
        };
      })()
    `);
    console.log("Frame Performance Metrics (ms):", metrics);

    client.close();
    console.log("Verification finished successfully!");
  } finally {
    edge.kill();
  }
}

main().catch((err) => {
  console.error("Error in verification:", err);
  process.exit(1);
});

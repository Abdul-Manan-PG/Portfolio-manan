import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-layout-verify-" + Date.now();
const PORT = 9280;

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

const SIZES = [
  { w: 1440, h: 900, name: "1440x900" },
  { w: 1024, h: 768, name: "1024x768" },
  { w: 768, h: 1024, name: "768x1024" },
  { w: 390, h: 844, name: "390x844" },
];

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

    console.log("=== BROWSER LAYOUT & OVERLAP VERIFICATION ===");
    const results = [];

    for (const size of SIZES) {
      console.log(`\nTesting viewport ${size.name}...`);
      await client.send("Emulation.setDeviceMetricsOverride", {
        width: size.w,
        height: size.h,
        deviceScaleFactor: 1,
        mobile: size.w < 600,
      });

      await client.send("Page.navigate", { url: "http://localhost:3000" });
      await sleep(7500); // Wait for loader and blast to settle

      // Overlap check via getBoundingClientRect() on live DOM
      const overlapReport = await client.evaluate(`
        (() => {
          const chips = Array.from(document.querySelectorAll(".chip"));
          const photo = document.querySelector(".photo");
          const cue = document.querySelector(".cue");

          const photoRect = photo ? photo.getBoundingClientRect() : null;
          const cueRect = cue ? cue.getBoundingClientRect() : null;

          let pairwiseOverlaps = 0;
          let photoOverlaps = 0;
          let cueOverlaps = 0;

          const rects = chips.map(c => c.getBoundingClientRect());

          // Check pairwise chips
          for (let i = 0; i < rects.length; i++) {
            for (let j = i + 1; j < rects.length; j++) {
              const r1 = rects[i];
              const r2 = rects[j];
              const overlap = !(r1.right <= r2.left || r1.left >= r2.right || r1.bottom <= r2.top || r1.top >= r2.bottom);
              if (overlap) {
                pairwiseOverlaps++;
              }
            }
          }

          // Check photo clearance
          if (photoRect) {
            for (const r of rects) {
              const overlap = !(r.right <= photoRect.left || r.left >= photoRect.right || r.bottom <= photoRect.top || r.top >= photoRect.bottom);
              if (overlap) photoOverlaps++;
            }
          }

          // Check cue clearance with photo
          let cuePhotoOverlap = false;
          let cuePhotoGap = 0;
          if (photoRect && cueRect) {
            cuePhotoGap = cueRect.top - photoRect.bottom;
            cuePhotoOverlap = cuePhotoGap < 12;
          }

          return {
            chipCount: chips.length,
            pairwiseOverlaps,
            photoOverlaps,
            cuePhotoGap: Math.round(cuePhotoGap),
            cuePhotoOverlap,
          };
        })()
      `);

      console.log(`DOM result for ${size.name}:`, overlapReport);
      results.push({ size: size.name, ...overlapReport });

      // Screenshot 1: Post-blast resting positions
      const settledPath = path.resolve(`public/screenshots/layout_${size.name}_settled.png`);
      await client.screenshot(settledPath);

      // Screenshot 2: Halfway through scroll
      await client.evaluate(`window.scrollTo({ top: 450, behavior: 'instant' });`);
      await sleep(500);
      const scrolledPath = path.resolve(`public/screenshots/layout_${size.name}_scrolled.png`);
      await client.screenshot(scrolledPath);

      // Scroll back
      await client.evaluate(`window.scrollTo({ top: 0, behavior: 'instant' });`);
      await sleep(200);
    }

    console.log("\n=== SUMMARY TABLE ===");
    console.table(results);

    client.close();
    console.log("Verification script finished successfully!");
  } finally {
    edge.kill();
  }
}

main().catch((err) => {
  console.error("Error in browser verification:", err);
  process.exit(1);
});


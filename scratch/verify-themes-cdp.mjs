import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-theme-verify-" + Date.now();
const PORT = 9282;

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

const THEMES = ["kashi", "lacquer", "foundry", "rams"];
const SIZES = [
  { w: 1440, h: 900, name: "1440x900" },
  { w: 390, h: 844, name: "390x844" },
];

async function main() {
  const screenshotsDir = path.resolve("public/screenshots");
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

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

    console.log("=== CAPTURING 32 THEME SCREENSHOTS ===");

    for (const theme of THEMES) {
      console.log(`\n>>> THEME: ${theme.toUpperCase()} <<<`);
      for (const size of SIZES) {
        console.log(`\nViewport: ${size.name}`);
        await client.send("Emulation.setDeviceMetricsOverride", {
          width: size.w,
          height: size.h,
          deviceScaleFactor: 1,
          mobile: size.w < 600,
        });

        // 1) Navigate with ?theme= to test no-flash & URL parameter override
        await client.send("Page.navigate", { url: `http://localhost:3000/?theme=${theme}` });

        // (a) Loader halfway: wait ~3000ms
        await sleep(3000);
        const loaderShot = path.join(screenshotsDir, `${theme}_${size.name}_a_loader.png`);
        await client.screenshot(loaderShot);

        // Wait for blast to finish and settle
        console.log("Waiting for blast to finish...");
        for (let w = 0; w < 30; w++) {
          await sleep(500);
          const isLive = await client.evaluate(`Boolean(document.querySelector(".cue.on"))`);
          if (isLive) break;
        }
        await sleep(1200);

        // (b) Post-blast settled
        const settledShot = path.join(screenshotsDir, `${theme}_${size.name}_b_settled.png`);
        await client.screenshot(settledShot);

        // (c) Hero scrolled ~60% with intro and navbar visible
        await client.evaluate(`window.scrollTo({ top: Math.round(window.innerHeight * 0.6), behavior: 'instant' });`);
        await sleep(600);
        const scrolledShot = path.join(screenshotsDir, `${theme}_${size.name}_c_scrolled.png`);
        await client.screenshot(scrolledShot);

        // (d) Switcher popover open
        await client.evaluate(`
          (() => {
            const btn = document.querySelector(".theme-switcher-btn");
            if (btn) btn.click();
          })()
        `);
        await sleep(300);
        const popoverShot = path.join(screenshotsDir, `${theme}_${size.name}_d_popover.png`);
        await client.screenshot(popoverShot);

        // Close popover
        await client.evaluate(`
          (() => {
            const btn = document.querySelector(".theme-switcher-btn");
            if (btn && btn.getAttribute("aria-expanded") === "true") btn.click();
          })()
        `);
        await sleep(200);
      }
    }

    client.close();
    console.log("\nAll 32 screenshots captured successfully!");
  } finally {
    edge.kill();
  }
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});


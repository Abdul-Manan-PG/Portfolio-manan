import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-cdp-profile-" + Date.now();
const PORT = 9230;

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

  async screenshot(filePath) {
    const { data } = await this.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(filePath, Buffer.from(data, "base64"));
    console.log(`Saved screenshot: ${filePath}`);
  }

  async evaluate(expression) {
    const res = await this.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    return res.result?.value;
  }

  async setViewport(width, height, isMobile = false) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: isMobile,
    });
  }

  async pressTab() {
    await this.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
    await this.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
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

    console.log("Connected to page WebSocket:", targetWs);
    const client = new CDPClient(targetWs);
    await client.send("Page.enable");
    await client.send("Runtime.enable");

    const outDir = path.resolve("public/screenshots");
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

    console.log("=== 1. Desktop (1440x900) Flow ===");
    await client.setViewport(1440, 900, false);
    await client.send("Page.navigate", { url: "http://localhost:3000" });

    // 1) Loader midway (~1.5s)
    await sleep(1500);
    await client.screenshot(path.join(outDir, "01_loader_1440x900.png"));

    // 2) Blast / vibration (~4.5s)
    await sleep(3000);
    await client.screenshot(path.join(outDir, "02_blast_1440x900.png"));

    // 3) Hero resting state (~7.5s total from start)
    await sleep(3200);
    await client.screenshot(path.join(outDir, "03_hero_landing_1440x900.png"));

    // 4) Scroll down to trigger choreography (reveal headline, saffron route line, glass navbar)
    await client.evaluate(`
      window.scrollTo(0, Math.round(window.innerHeight * 0.48));
      window.dispatchEvent(new Event('scroll'));
    `);
    await sleep(1600);
    await client.screenshot(path.join(outDir, "04_scrolled_hero_1440x900.png"));

    // 5) Keyboard tab focus
    for (let k = 0; k < 5; k++) {
      await client.pressTab();
      await sleep(100);
    }
    await sleep(300);
    await client.screenshot(path.join(outDir, "05_focus_ring_1440x900.png"));

    console.log("=== 2. Tablet (1024x768) Flow ===");
    await client.setViewport(1024, 768, false);
    await client.send("Page.navigate", { url: "http://localhost:3000" });
    await sleep(7800);
    await client.screenshot(path.join(outDir, "06_hero_landing_1024x768.png"));

    await client.evaluate(`
      window.scrollTo(0, Math.round(window.innerHeight * 0.45));
      window.dispatchEvent(new Event('scroll'));
    `);
    await sleep(1600);
    await client.screenshot(path.join(outDir, "07_scrolled_hero_1024x768.png"));

    console.log("=== 3. Mobile (390x844) Flow ===");
    await client.setViewport(390, 844, true);
    await client.send("Page.navigate", { url: "http://localhost:3000" });
    await sleep(7800);
    await client.screenshot(path.join(outDir, "08_hero_landing_390x844.png"));

    await client.evaluate(`
      window.scrollTo(0, Math.round(window.innerHeight * 0.42));
      window.dispatchEvent(new Event('scroll'));
    `);
    await sleep(1600);
    await client.screenshot(path.join(outDir, "09_scrolled_hero_390x844.png"));

    console.log("=== 4. Reload Scroll Restoration Test ===");
    await client.evaluate(`window.scrollTo(0, 500);`);
    const scrollBefore = await client.evaluate(`window.scrollY`);
    console.log("Scroll position before reload:", scrollBefore);
    await client.send("Page.reload");
    await sleep(1200);
    const scrollAfter = await client.evaluate(`window.scrollY`);
    console.log("Scroll position after reload:", scrollAfter, "(expected 0)");

    client.close();
    console.log("All screenshots successfully captured!");
  } finally {
    edge.kill();
  }
}

main().catch((err) => {
  console.error("Error in capture:", err);
  process.exit(1);
});

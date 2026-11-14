import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-skhiladze-" + Date.now();
const PORT = 9298;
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
  console.log("=== INSPECTING SKHILADZE.COM ===");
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

    console.log("Navigating to https://skhiladze.com/...");
    await cdp.send("Page.navigate", { url: "https://skhiladze.com/" });
    await sleep(6000);

    await cdp.screenshot("22_skhiladze_landing.png");

    // Inspect the page structure
    const pageData = await cdp.evaluate(`(() => {
      const links = Array.from(document.querySelectorAll('a, button, nav *')).map(el => ({
        tag: el.tagName,
        text: el.textContent.trim().slice(0, 40),
        id: el.id,
        className: el.className,
        href: el.getAttribute('href')
      }));
      const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, [class*="about"], [id*="about"]')).map(el => ({
        tag: el.tagName,
        text: el.textContent.trim().slice(0, 80),
        className: el.className
      }));
      return { links: links.filter(l => l.text.length > 0).slice(0, 25), headings: headings.slice(0, 25), title: document.title };
    })()`);

    console.log("Page Data:", JSON.stringify(pageData, null, 2));

    // Try finding About link or scrolling
    const clickAbout = await cdp.evaluate(`(() => {
      const candidates = Array.from(document.querySelectorAll('a, button, div, span')).filter(el => {
        const txt = el.textContent.trim().toLowerCase();
        return txt === 'about' || txt.includes('about') || txt === 'info' || txt.includes('who');
      });
      if (candidates.length > 0) {
        const target = candidates[0];
        target.click();
        return { clicked: true, text: target.textContent.trim() };
      }
      return { clicked: false };
    })()`);
    console.log("Click About result:", clickAbout);

    await sleep(3000);
    await cdp.screenshot("23_skhiladze_after_click.png");

    // Scroll down to see About or narrative
    for (let s = 1; s <= 3; s++) {
      await cdp.evaluate(`window.scrollBy({ top: 800, behavior: 'instant' })`);
      await sleep(1500);
      await cdp.screenshot("24_skhiladze_scroll_" + s + ".png");
    }

  } catch (err) {
    console.error("Inspection error:", err);
  } finally {
    if (cdp) cdp.close();
    edge.kill();
    try {
      fs.rmSync(USER_DATA, { recursive: true, force: true });
    } catch (e) {}
  }
}

run();

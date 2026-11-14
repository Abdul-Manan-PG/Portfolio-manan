import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-skhiladze-about-" + Date.now();
const PORT = 9299;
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
  console.log("=== INSPECTING ABOUT SECTION OF SKHILADZE.COM ===");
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

    console.log("Navigating directly to https://skhiladze.com/#about...");
    await cdp.send("Page.navigate", { url: "https://skhiladze.com/#about" });
    await sleep(5000);

    // Click "Enter without sound" or bypass entry if present
    await cdp.evaluate(`(() => {
      const enterBtn = document.querySelector('.enter__mute') || document.querySelector('.enter__go');
      if (enterBtn) enterBtn.click();
    })()`);
    await sleep(2000);

    // Specifically click About in the top bar
    const clickNavAbout = await cdp.evaluate(`(() => {
      const aboutLink = Array.from(document.querySelectorAll('a, button, [class*="bar"] *')).find(el => el.textContent.trim() === 'About');
      if (aboutLink) {
        aboutLink.click();
        return { clicked: true, tag: aboutLink.tagName };
      }
      return { clicked: false };
    })()`);
    console.log("Click Nav About:", clickNavAbout);
    await sleep(3500);

    await cdp.screenshot("25_skhiladze_about_screen_1.png");

    // Extract text and structure from the About section
    const aboutContent = await cdp.evaluate(`(() => {
      const aboutEl = document.querySelector('#about') || document.querySelector('.op') || document.querySelector('[class*="about"]');
      if (!aboutEl) return { found: false };
      
      const paragraphs = Array.from(aboutEl.querySelectorAll('p, h1, h2, h3, li, div')).map(p => ({
        tag: p.tagName,
        text: p.textContent.trim().replace(/\\s+/g, ' '),
        className: p.className
      })).filter(item => item.text.length > 20).slice(0, 30);

      return {
        found: true,
        htmlSnippet: aboutEl.outerHTML.slice(0, 1000),
        paragraphs
      };
    })()`);

    console.log("About Content Extracted:", JSON.stringify(aboutContent, null, 2));

    // Scroll through the About section
    for (let i = 1; i <= 5; i++) {
      await cdp.evaluate(`window.scrollBy({ top: 750, behavior: 'instant' })`);
      await sleep(1500);
      await cdp.screenshot("26_skhiladze_about_scroll_" + i + ".png");
    }

  } catch (err) {
    console.error("Error:", err);
  } finally {
    if (cdp) cdp.close();
    edge.kill();
    try {
      fs.rmSync(USER_DATA, { recursive: true, force: true });
    } catch (e) {}
  }
}

run();

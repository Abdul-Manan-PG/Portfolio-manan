import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-rec-" + Date.now();
const PORT = 9286;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.callbacks = new Map();
    this.events = new Map();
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
      } else if (data.method && this.events.has(data.method)) {
        this.events.get(data.method)(data.params);
      }
    };
  }

  on(method, handler) {
    this.events.set(method, handler);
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

  close() {
    this.ws.close();
  }
}

async function main() {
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

    const client = new CDPClient(targetWs);
    await client.send("Page.enable");
    await client.send("Runtime.enable");

    await client.send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    console.log("Navigating to page...");
    await client.send("Page.navigate", { url: "http://localhost:3000/?theme=kashi" });

    // Wait for blast to finish and settle
    for (let w = 0; w < 30; w++) {
      await sleep(500);
      const isLive = await client.evaluate(`Boolean(document.querySelector(".cue.on"))`);
      if (isLive) break;
    }
    await sleep(1000);

    // Scroll to show navbar and content
    await client.evaluate(`window.scrollTo({ top: 480, behavior: 'instant' });`);
    await sleep(500);

    // Setup in-page video recorder canvas
    await client.evaluate(`
      window.__recFrames = [];
      const canvas = document.createElement("canvas");
      canvas.width = 1280;
      canvas.height = 800;
      window.__recCanvas = canvas;
      window.__recCtx = canvas.getContext("2d");
      const stream = canvas.captureStream(20);
      const chunks = [];
      window.__mediaRec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
      window.__mediaRec.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
      window.__mediaRecPromise = new Promise(resolve => {
        window.__mediaRec.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(blob);
        };
      });
      window.__mediaRec.start();

      window.__pushFrame = (b64) => {
        return new Promise(resolve => {
          const img = new Image();
          img.onload = () => {
            window.__recCtx.drawImage(img, 0, 0);
            resolve();
          };
          img.src = "data:image/jpeg;base64," + b64;
        });
      };
    `);

    // Capture loop with Page.startScreencast
    client.on("Page.screencastFrame", async ({ data, sessionId }) => {
      try {
        await client.evaluate(`window.__pushFrame("${data}")`);
      } catch (e) {}
      try {
        await client.send("Page.screencastFrameAck", { sessionId });
      } catch (e) {}
    });

    console.log("Starting screencast recording...");
    await client.send("Page.startScreencast", {
      format: "jpeg",
      quality: 75,
      maxWidth: 1280,
      maxHeight: 800,
      everyNthFrame: 1,
    });

    const clickSwitcher = async () => {
      await client.evaluate(`
        const btn = document.querySelector(".theme-switcher-btn");
        if (btn) btn.click();
      `);
      await sleep(400);
    };

    const selectThemeInMenu = async (themeId) => {
      await client.evaluate(`
        const items = Array.from(document.querySelectorAll(".theme-row"));
        const target = items.find(el => el.textContent.toLowerCase().includes("${themeId}"));
        if (target) target.click();
      `);
      await sleep(1000); // Allow 650ms circular reveal view transition to finish smoothly
    };

    // 1. Initial State: Kashi
    console.log("Recording: Kashi...");
    await sleep(800);

    // 2. Switch to Lacquer
    console.log("Recording: Switching to Lacquer...");
    await clickSwitcher();
    await sleep(500);
    await selectThemeInMenu("lacquer");

    // 3. Switch to Foundry
    console.log("Recording: Switching to Foundry...");
    await clickSwitcher();
    await sleep(500);
    await selectThemeInMenu("foundry");

    // 4. Switch to Rams
    console.log("Recording: Switching to Rams...");
    await clickSwitcher();
    await sleep(500);
    await selectThemeInMenu("rams");

    // Hover a chip in Rams to demonstrate instrument hover effect
    await client.evaluate(`
      const chip = document.querySelector(".chip");
      if (chip) {
        chip.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
      }
    `);
    await sleep(800);

    // 5. Switch back to Kashi
    console.log("Recording: Switching back to Kashi...");
    await clickSwitcher();
    await sleep(500);
    await selectThemeInMenu("kashi");
    await sleep(800);

    console.log("Stopping screencast...");
    await client.send("Page.stopScreencast");
    await sleep(300);

    const videoB64 = await client.evaluate(`
      (() => {
        window.__mediaRec.stop();
        return window.__mediaRecPromise;
      })()
    `);

    if (videoB64) {
      const outPath = path.resolve("public/screenshots/theme_switch_recording.webm");
      fs.writeFileSync(outPath, Buffer.from(videoB64, "base64"));
      console.log(`Saved screen recording: ${outPath} (${fs.statSync(outPath).size} bytes)`);
    } else {
      console.warn("Could not retrieve recorded video blob.");
    }

    client.close();
  } finally {
    edge.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


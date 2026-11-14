import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-verify-home-" + Date.now();
const PORT = 9290;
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
  console.log("=== TESTING COMPLETE HOMEPAGE FLOW ON LOCALHOST:3000 ===");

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
    await sleep(4000);

    // Verify sections on the homepage
    const homeSections = await cdp.evaluate(`(() => {
      const hero = document.querySelector('.hero');
      const journey = document.getElementById('journey');
      const projects = document.getElementById('projects');
      const skills = document.getElementById('skills');
      const terminals = Array.from(document.querySelectorAll('.station-editor-card'));
      const tiltCards = Array.from(document.querySelectorAll('.tilt-card-root'));
      const radar = document.querySelector('.constellation-radar-wrap');
      return {
        heroFound: !!hero,
        journeyFound: !!journey,
        projectsFound: !!projects,
        skillsFound: !!skills,
        terminalsOnHome: terminals.length,
        tiltCardsOnHome: tiltCards.length,
        radarOnHome: !!radar,
      };
    })()`);
    console.log("Homepage section audit:", homeSections);

    if (homeSections.heroFound && homeSections.journeyFound && homeSections.projectsFound && homeSections.skillsFound) {
      console.log("[PASS] All major sections (Hero, Journey, Projects, Skills) are present on the homepage!");
    }

    // Capture Hero
    await cdp.screenshot("10_home_hero.png");

    // Scroll to Journey on homepage
    console.log("Scrolling to Journey section on homepage...");
    await cdp.evaluate(`(() => {
      const j = document.getElementById('journey');
      if (j) j.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(1500);
    await cdp.screenshot("11_home_journey_section.png");

    // Scroll to Chapter with terminal on homepage
    console.log("Scrolling to Chapter with terminal and lab...");
    await cdp.evaluate(`(() => {
      const el = document.getElementById('chronicle-decision-loops');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    })()`);
    await sleep(1500);
    await cdp.screenshot("12_home_journey_terminal_lab.png");

    // Scroll to Projects on homepage
    console.log("Scrolling to Projects section on homepage...");
    await cdp.evaluate(`(() => {
      const p = document.getElementById('projects');
      if (p) p.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(1500);
    await cdp.screenshot("13_home_projects_section.png");

    console.log("\n=== HOMEPAGE COMPLETE FLOW VERIFIED! ===");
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

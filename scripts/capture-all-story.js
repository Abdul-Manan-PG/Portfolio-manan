const cp = require("child_process");
const http = require("http");
const fs = require("fs");
const path = require("path");

const ARTIFACT_DIR = "C:\\Users\\Abdul Manan\\.gemini\\antigravity\\brain\\6567fa67-2130-4196-9657-116a4328da9f\\screenshots";
if (!fs.existsSync(ARTIFACT_DIR)) {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.callbacks = new Map();
  }

  async init() {
    await new Promise((resolve) => {
      this.ws.onopen = resolve;
    });
    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.callbacks.has(msg.id)) {
        const { resolve, reject } = this.callbacks.get(msg.id);
        this.callbacks.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expr) {
    const res = await this.send("Runtime.evaluate", { expression: expr, returnByValue: true });
    return res.result?.value;
  }

  async screenshot(filepath) {
    const res = await this.send("Page.captureScreenshot", { format: "png" });
    const buffer = Buffer.from(res.data, "base64");
    fs.writeFileSync(filepath, buffer);
    console.log(`Saved: ${path.basename(filepath)} (${buffer.length} bytes)`);
  }

  close() {
    this.ws.close();
  }
}

async function run() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const proc = cp.spawn(chromePath, [
    "--headless=new",
    "--remote-debugging-port=9222",
    "--no-sandbox",
    "--disable-gpu",
    "--window-size=1440,900"
  ]);

  await new Promise((r) => setTimeout(r, 1200));

  const list = await new Promise((resolve, reject) => {
    http.get("http://127.0.0.1:9222/json/list", (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => resolve(JSON.parse(data)));
    }).on("error", reject);
  });

  const page = list.find((p) => p.type === "page") || list[0];
  const client = new CDPClient(page.webSocketDebuggerUrl);
  await client.init();

  await client.send("Page.enable");
  await client.send("Runtime.enable");

  const themes = ["kashi", "lacquer", "foundry", "rams"];
  const viewports = [
    { name: "desktop", w: 1440, h: 900 },
    { name: "tablet", w: 1024, h: 768 },
    { name: "mobile", w: 390, h: 844 },
  ];

  for (const theme of themes) {
    for (const vp of viewports) {
      console.log(`\n--- Capturing Theme: ${theme}, Viewport: ${vp.name} (${vp.w}x${vp.h}) ---`);

      await client.send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: 1,
        mobile: vp.name === "mobile",
      });

      // 1. Home page with Story & Skills
      await client.send("Page.navigate", { url: `http://localhost:3000/?theme=${theme}` });
      await new Promise((r) => setTimeout(r, 1500));

      // Dismiss loader if present
      await client.eval(`
        const overlay = document.querySelector('.hero-loader-overlay');
        if (overlay) overlay.style.display = 'none';
        document.body.style.overflow = 'auto';
      `);

      // Scroll to story start (Chapter Zero)
      await client.eval(`
        const story = document.getElementById('story');
        if (story) story.scrollIntoView({ behavior: 'instant' });
      `);
      await new Promise((r) => setTimeout(r, 400));
      await client.screenshot(path.join(ARTIFACT_DIR, `story_zero_${theme}_${vp.name}_${vp.w}x${vp.h}.png`));

      // Scroll to Chapter 1 (Web / Lamp)
      await client.eval(`
        const tick1 = document.querySelectorAll('.story-tick-btn')[1];
        if (tick1) tick1.click();
      `);
      await new Promise((r) => setTimeout(r, 500));
      await client.screenshot(path.join(ARTIFACT_DIR, `story_lamp_${theme}_${vp.name}_${vp.w}x${vp.h}.png`));

      // Scroll to Chapter 5 (Connected / mid-story)
      await client.eval(`
        const tick5 = document.querySelectorAll('.story-tick-btn')[5];
        if (tick5) tick5.click();
      `);
      await new Promise((r) => setTimeout(r, 500));
      await client.screenshot(path.join(ARTIFACT_DIR, `story_connected_${theme}_${vp.name}_${vp.w}x${vp.h}.png`));

      // Scroll to Chapter 6 (Semester / densest)
      await client.eval(`
        const tick6 = document.querySelectorAll('.story-tick-btn')[6];
        if (tick6) tick6.click();
      `);
      await new Promise((r) => setTimeout(r, 500));
      await client.screenshot(path.join(ARTIFACT_DIR, `story_semester_${theme}_${vp.name}_${vp.w}x${vp.h}.png`));

      // Scroll to Last Chapter (Now / HEAD)
      await client.eval(`
        const ticks = document.querySelectorAll('.story-tick-btn');
        if (ticks.length > 0) ticks[ticks.length - 1].click();
      `);
      await new Promise((r) => setTimeout(r, 500));
      await client.screenshot(path.join(ARTIFACT_DIR, `story_now_head_${theme}_${vp.name}_${vp.w}x${vp.h}.png`));

      // Scroll to Skills section (Group View)
      await client.eval(`
        const skills = document.getElementById('skills');
        if (skills) skills.scrollIntoView({ behavior: 'instant' });
      `);
      await new Promise((r) => setTimeout(r, 400));
      await client.screenshot(path.join(ARTIFACT_DIR, `skills_group_${theme}_${vp.name}_${vp.w}x${vp.h}.png`));

      // Switch to Timeline View
      await client.eval(`
        const btns = document.querySelectorAll('.view-toggle-btn');
        if (btns[1]) btns[1].click();
      `);
      await new Promise((r) => setTimeout(r, 400));
      await client.screenshot(path.join(ARTIFACT_DIR, `skills_timeline_${theme}_${vp.name}_${vp.w}x${vp.h}.png`));

      // 2. Projects Page (MessPro flagship panel)
      await client.send("Page.navigate", { url: `http://localhost:3000/projects?theme=${theme}` });
      await new Promise((r) => setTimeout(r, 1200));
      await client.screenshot(path.join(ARTIFACT_DIR, `projects_messpro_${theme}_${vp.name}_${vp.w}x${vp.h}.png`));
    }
  }

  client.close();
  proc.kill();
  console.log("\n✅ All screenshots captured successfully!");
}

run().catch((err) => {
  console.error("Capture failed:", err);
  process.exit(1);
});


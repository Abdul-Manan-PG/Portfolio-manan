import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-cs-" + Date.now();
const PORT = 9284;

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
    const { data } = await this.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
    fs.writeFileSync(filePath, Buffer.from(data, "base64"));
    console.log(`Saved contact sheet: ${filePath}`);
  }

  close() {
    this.ws.close();
  }
}

const THEMES = [
  { id: "kashi", name: "Kashi", vibe: "Cobalt tile and saffron on suit navy", bg: "#080C1C", text: "#ECE6D8" },
  { id: "lacquer", name: "Lacquer", vibe: "Oxblood lacquer with celadon", bg: "#16080D", text: "#EDE4E0" },
  { id: "foundry", name: "Foundry", vibe: "Racing green and champagne", bg: "#07140F", text: "#E4EBE3" },
  { id: "rams", name: "Rams", vibe: "Platinum, graphite, vermilion", bg: "#DCDEDF", text: "#121418" },
];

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

    for (const t of THEMES) {
      console.log(`Building contact sheet for ${t.name}...`);
      const dir = path.resolve("public/screenshots");
      
      const toB64 = (filename) => {
        const filePath = path.join(dir, filename);
        if (fs.existsSync(filePath)) {
          return "data:image/png;base64," + fs.readFileSync(filePath).toString("base64");
        }
        return "";
      };

      const dLoader = toB64(`${t.id}_1440x900_a_loader.png`);
      const dSettled = toB64(`${t.id}_1440x900_b_settled.png`);
      const dScrolled = toB64(`${t.id}_1440x900_c_scrolled.png`);
      const dPopover = toB64(`${t.id}_1440x900_d_popover.png`);

      const mLoader = toB64(`${t.id}_390x844_a_loader.png`);
      const mSettled = toB64(`${t.id}_390x844_b_settled.png`);
      const mScrolled = toB64(`${t.id}_390x844_c_scrolled.png`);
      const mPopover = toB64(`${t.id}_390x844_d_popover.png`);

      const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body {
    margin: 0;
    padding: 32px;
    background: ${t.bg};
    color: ${t.text};
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    box-sizing: border-box;
    width: 1720px;
  }
  .header {
    margin-bottom: 24px;
    border-bottom: 1px solid rgba(128,128,128,0.25);
    padding-bottom: 16px;
  }
  .title {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.02em;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .vibe {
    font-size: 15px;
    opacity: 0.75;
    margin-top: 4px;
  }
  .section-label {
    font-size: 14px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    opacity: 0.6;
    margin: 20px 0 10px;
  }
  .desktop-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
  .mobile-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
  .card {
    background: rgba(128,128,128,0.06);
    border: 1px solid rgba(128,128,128,0.15);
    border-radius: 8px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .card-label {
    font-size: 12px;
    font-weight: 600;
    padding: 8px 12px;
    background: rgba(128,128,128,0.1);
    border-bottom: 1px solid rgba(128,128,128,0.15);
    font-family: monospace;
  }
  .card img {
    width: 100%;
    display: block;
    object-fit: contain;
  }
  .mobile-grid .card img {
    height: 480px;
    object-fit: cover;
    object-position: top;
  }
</style>
</head>
<body>
  <div class="header">
    <div class="title">Theme Contact Sheet: ${t.name}</div>
    <div class="vibe">${t.vibe}</div>
  </div>

  <div class="section-label">Desktop Viewport (1440x900)</div>
  <div class="desktop-grid">
    <div class="card">
      <div class="card-label">(a) Loader (50%)</div>
      <img src="${dLoader}" />
    </div>
    <div class="card">
      <div class="card-label">(b) Post-Blast Settled</div>
      <img src="${dSettled}" />
    </div>
    <div class="card">
      <div class="card-label">(c) Scrolled 60%</div>
      <img src="${dScrolled}" />
    </div>
    <div class="card">
      <div class="card-label">(d) Switcher Popover</div>
      <img src="${dPopover}" />
    </div>
  </div>

  <div class="section-label">Mobile Viewport (390x844)</div>
  <div class="mobile-grid">
    <div class="card">
      <div class="card-label">(a) Loader (50%)</div>
      <img src="${mLoader}" />
    </div>
    <div class="card">
      <div class="card-label">(b) Post-Blast Settled</div>
      <img src="${mSettled}" />
    </div>
    <div class="card">
      <div class="card-label">(c) Scrolled 60%</div>
      <img src="${mScrolled}" />
    </div>
    <div class="card">
      <div class="card-label">(d) Switcher Popover</div>
      <img src="${mPopover}" />
    </div>
  </div>
</body>
</html>
      `;

      const tmpHtmlPath = path.resolve(`scratch/cs_${t.id}.html`);
      fs.writeFileSync(tmpHtmlPath, html);

      await client.send("Emulation.setDeviceMetricsOverride", {
        width: 1720,
        height: 1200,
        deviceScaleFactor: 1,
        mobile: false,
      });

      await client.send("Page.navigate", { url: `file://${tmpHtmlPath.replace(/\\/g, "/")}` });
      await sleep(1500);

      const outPath = path.resolve(`public/screenshots/contact_sheet_${t.id}.png`);
      await client.screenshot(outPath);
    }

    client.close();
    console.log("Contact sheets built successfully!");
  } finally {
    edge.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


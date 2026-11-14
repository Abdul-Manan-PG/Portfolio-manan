import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA = "C:\\temp\\edge-skhiladze-deep-" + Date.now();
const PORT = 9301;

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

  close() {
    this.ws.close();
  }
}

async function run() {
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

    await cdp.send("Page.navigate", { url: "https://skhiladze.com/#about" });
    await sleep(4000);

    const data = await cdp.evaluate(`(() => {
      // Find about section elements
      const op = document.querySelector('.op');
      if (!op) return { found: false };
      
      const styles = Array.from(document.querySelectorAll('style')).map(s => s.innerHTML).join('\\n');
      const opStyles = styles.split('\\n').filter(l => l.includes('.op')).slice(0, 100).join('\\n');
      
      const elements = Array.from(op.querySelectorAll('*')).map(el => ({
        tag: el.tagName,
        className: el.className,
        style: el.getAttribute('style') || '',
        text: el.children.length === 0 ? el.textContent.trim() : ''
      })).filter(e => e.className);

      return {
        found: true,
        html: op.outerHTML.slice(0, 3000),
        elementsCount: elements.length,
        elementsSummary: elements.slice(0, 40)
      };
    })()`);

    console.log("Deep Inspection Result:", JSON.stringify(data, null, 2));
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

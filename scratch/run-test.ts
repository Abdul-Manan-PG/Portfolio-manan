import { SKILLS } from "../lib/skills";
import { computeLayout } from "./test-layout-algo";

const VIEWPORTS = [
  [1920, 1080],
  [1680, 1050],
  [1536, 864],
  [1440, 900],
  [1366, 768],
  [1280, 720],
  [1024, 768],
  [820, 1180],
  [768, 1024],
  [430, 932],
  [390, 844],
  [360, 740],
  [320, 640],
];

console.log("Testing computeLayout across viewports...\n");

for (const [vw, vh] of VIEWPORTS) {
  const res = computeLayout(vw, vh, SKILLS);
  console.log(
    `${vw}x${vh}: mode=${res.mode}, iconSize=${res.iconSize}, labels=${res.labels}, count=${res.pos.length}`
  );
}


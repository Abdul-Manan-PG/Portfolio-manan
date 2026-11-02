const SKILLS = [
  { name: "C++", icon: "cplusplus", color: "#4fa3ff" },
  { name: "C#", icon: "csharp", color: "#b57ad6" },
  { name: ".NET", icon: "dotnet", color: "#8b6cf0" },
  { name: "Python", icon: "python", color: "#ffd43b" },
  { name: "JavaScript", icon: "javascript", color: "#f7df1e" },
  { name: "React", icon: "react", color: "#61dafb" },
  { name: "Node.js", icon: "node", color: "#6cc24a" },
  { name: "Express", icon: "express", color: "#ECE6D8" },
  { name: "MongoDB", icon: "mongodb", color: "#47c26b" },
  { name: "Crow", icon: "crow", color: "#ff7a45" },
  { name: "Flask", icon: "flask", color: "#d1d5db" },
  { name: "SQLite", icon: "sqlite", color: "#44A3DB" },
  { name: "Azure SQL", icon: "azure", color: "#2b9cf2" },
  { name: "HTML5", icon: "html5", color: "#ff6a3d" },
  { name: "CSS3", icon: "css3", color: "#3aa0ff" },
  { name: "Git", icon: "git", color: "#ff5a3c" },
  { name: "Assembly", icon: "assembly", color: "#9aa0b8" },
  { name: "Socket.IO", icon: "socketio", color: "#ECE6D8" },
];

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [num >> 16, (num >> 8) & 255, num & 255];
}

function srgbToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function contrast(hex1, hex2) {
  const l1 = luminance(hex1);
  const l2 = luminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const BG = "#080C1C";
console.log("Skill Icon Contrast Ratios against #080C1C:\n");
console.log("| Skill | Icon Key | Hex Color | Luminance | Contrast Ratio | Passes (>= 3:1)? |");
console.log("|---|---|---|---|---|---|");

for (const skill of SKILLS) {
  const cr = contrast(skill.color, BG);
  const lum = luminance(skill.color);
  const pass = cr >= 3.0 ? "YES (Pass)" : "NO (Fail)";
  console.log(`| ${skill.name} | \`${skill.icon}\` | \`${skill.color}\` | ${lum.toFixed(4)} | **${cr.toFixed(2)}:1** | ${pass} |`);
}

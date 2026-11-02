export type ThemeId = "kashi" | "lacquer" | "foundry" | "rams";

export interface Theme {
  readonly id: ThemeId;
  readonly name: string;
  readonly mode: "dark" | "light";
  readonly vibe: string;
  readonly swatch: readonly [string, string, string];
  readonly metaColor: string;
}

export const THEMES: readonly Theme[] = [
  {
    id: "kashi",
    name: "Kashi",
    mode: "dark",
    vibe: "Cobalt tile and saffron on suit navy",
    swatch: ["#F2A93B", "#3E63DD", "#ECE6D8"],
    metaColor: "#080C1C",
  },
  {
    id: "lacquer",
    name: "Lacquer",
    mode: "dark",
    vibe: "Oxblood lacquer with celadon",
    swatch: ["#A8D5C0", "#8E1F3D", "#EDE4E0"],
    metaColor: "#16080D",
  },
  {
    id: "foundry",
    name: "Foundry",
    mode: "dark",
    vibe: "Racing green and champagne",
    swatch: ["#E6C47E", "#1E8A5F", "#E4EBE3"],
    metaColor: "#07140F",
  },
  {
    id: "rams",
    name: "Rams",
    mode: "light",
    vibe: "Platinum, graphite, vermilion",
    swatch: ["#E8431C", "#7C8794", "#121418"],
    metaColor: "#DCDEDF",
  },
] as const;


/**
 * Deterministic PRNG using a Lehmer Linear Congruential Generator (LCG).
 * Ensures client and server/subsequent renders generate identical landing positions.
 */
export function createPRNG(seed: number = 777) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function next() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface LandingSpot {
  targetX: number;
  targetY: number;
  rotation: number;
  inPile: boolean;
}

export interface PileConfig {
  stageWidth: number;
  stageHeight: number;
  cardHeight: number;
  pileCount: number;
  maxMoundHeight?: number; // Target max pile height ~140px
  maxRotation?: number;    // degrees (-maxRotation to +maxRotation)
  maxXDrift?: number;      // pixels (-maxXDrift to +maxXDrift)
}

/**
 * Precomputes deterministic landing spots stacked 2-3 layers deep along
 * the bottom 60% of the stage width, tallest in the middle, sloping to edges.
 */
export function generateLandingSpots(
  totalCards: number,
  config: PileConfig
): LandingSpot[] {
  const {
    stageWidth,
    stageHeight,
    cardHeight,
    pileCount,
    maxMoundHeight = 140,
    maxRotation = 18,
    maxXDrift = 30,
  } = config;

  const prng = createPRNG(9821);

  // Bottom 60% width span centered in viewport
  const minX = stageWidth * 0.20;
  const maxX = stageWidth * 0.80;
  const pileWidth = maxX - minX;
  const centerX = stageWidth * 0.50;

  // Ground line anchored near bottom edge of stage
  const groundY = stageHeight - cardHeight * 0.5 - 20;

  const actualPileCount = Math.min(totalCards, pileCount);
  const spots: LandingSpot[] = [];

  // 1. Generate landing spots for cards forming the pile
  for (let i = 0; i < actualPileCount; i++) {
    const layer = i % 3; // 0 = bottom, 1 = mid, 2 = top layer
    const colCount = Math.max(1, Math.ceil(actualPileCount / 3));
    const col = Math.floor(i / 3);

    // Spread along the 60% width with slight deterministic jitter
    const u = (col + prng() * 0.35) / colCount;
    const targetX = minX + u * pileWidth;

    // Parabolic mound factor: 1.0 in dead center, 0.0 at edges
    const distFromCenter = Math.abs(targetX - centerX) / (pileWidth * 0.5);
    const moundFactor = Math.max(0, 1 - Math.pow(distFromCenter, 1.8));

    // Vertical stacking: layer offset + mound height (tallest in middle ~140px)
    const layerOffset = layer * (cardHeight * 0.32 + 6);
    const moundRise = moundFactor * (maxMoundHeight - 40);
    const targetY = groundY - layerOffset - moundRise;

    // Resting rotation between -maxRotation and +maxRotation degrees
    const rotation = (prng() * 2 - 1) * maxRotation;

    spots.push({
      targetX,
      targetY,
      rotation,
      inPile: true,
    });
  }

  // 2. Generate off-screen exit paths for excess falling cards (will fade to opacity 0)
  for (let i = actualPileCount; i < totalCards; i++) {
    const targetX = stageWidth * prng() + (prng() * 2 - 1) * maxXDrift;
    const targetY = stageHeight + 90; // Falls past bottom edge
    const rotation = (prng() * 2 - 1) * maxRotation;

    spots.push({
      targetX,
      targetY,
      rotation,
      inPile: false,
    });
  }

  return spots;
}

import confetti from 'canvas-confetti';

// Vibrant, joyful multi-colored romantic celebration palette
const COLORFUL_HEART_PALETTE = [
  '#FF1493', // Deep Pink
  '#FF2A85', // Electric Rose
  '#FF4D6D', // Neon Coral
  '#F72585', // Radiant Magenta
  '#B5179E', // Royal Orchid
  '#7209B7', // Electric Violet
  '#3A0CA3', // Deep Indigo
  '#4CC9F0', // Sky Sparkle Cyan
  '#06D6A0', // Mint Turquoise
  '#FFD166', // Bright Sun Gold
  '#FF9E00', // Warm Amber
  '#E63946', // Vibrant Ruby Crimson
  '#FFAFCC', // Cotton Candy Pink
  '#FFF0F5', // Opal Pearl White
];

const ROMANTIC_GOLD_COLORS = [
  '#F3C68F',
  '#E6A055',
  '#FFF8ED',
  '#FFD166',
  '#C96B85',
  '#FF1493',
];

/**
 * Triggers a multi-stage celebratory colorful heart-shaped confetti blast
 * across the viewport for Ekta when she clicks 'Yes' to the proposal.
 */
export function fireProposalConfetti() {
  const heartPath =
    'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

  let heartShape: any = 'circle';
  try {
    if (typeof (confetti as any).shapeFromPath === 'function') {
      heartShape = (confetti as any).shapeFromPath({ path: heartPath });
    }
  } catch {
    heartShape = 'circle';
  }

  // Stage 1: Immediate Central 360-degree colorful heart blast explosion
  confetti({
    particleCount: 120,
    spread: 120,
    origin: { y: 0.52, x: 0.5 },
    colors: COLORFUL_HEART_PALETTE,
    shapes: [heartShape, heartShape, 'circle'],
    scalar: 1.45,
    ticks: 260,
    gravity: 0.85,
    startVelocity: 35,
  });

  // Stage 2: Dual Crossfire Corner Cannons (Bottom-Left and Bottom-Right)
  setTimeout(() => {
    // Left Cannon
    confetti({
      particleCount: 75,
      angle: 60,
      spread: 75,
      origin: { x: 0.04, y: 0.82 },
      colors: COLORFUL_HEART_PALETTE,
      shapes: [heartShape, heartShape, 'circle'],
      scalar: 1.35,
      ticks: 260,
      gravity: 0.8,
      startVelocity: 42,
    });

    // Right Cannon
    confetti({
      particleCount: 75,
      angle: 120,
      spread: 75,
      origin: { x: 0.96, y: 0.82 },
      colors: COLORFUL_HEART_PALETTE,
      shapes: [heartShape, heartShape, 'circle'],
      scalar: 1.35,
      ticks: 260,
      gravity: 0.8,
      startVelocity: 42,
    });
  }, 220);

  // Stage 3: Top Cascade of shimmering colorful hearts (3.2 seconds)
  const end = Date.now() + 3200;
  const interval: ReturnType<typeof setInterval> = setInterval(() => {
    if (Date.now() > end) {
      clearInterval(interval);
      return;
    }

    confetti({
      particleCount: 18,
      startVelocity: 26,
      spread: 360,
      ticks: 200,
      origin: {
        x: Math.random() * 0.8 + 0.1,
        y: Math.random() * 0.4 + 0.08,
      },
      colors: COLORFUL_HEART_PALETTE,
      shapes: [heartShape, heartShape, 'circle'],
      scalar: 1.25,
      gravity: 0.65,
    });
  }, 240);
}

/**
 * Triggers a particle-based celebratory confetti effect when the reader
 * reaches the very end of the proposal section as a joyful reward for completing the diary.
 */
export function fireDiaryCompletionConfetti() {
  const heartPath =
    'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

  let heartShape: any = 'circle';
  try {
    if (typeof (confetti as any).shapeFromPath === 'function') {
      heartShape = (confetti as any).shapeFromPath({ path: heartPath });
    }
  } catch {
    heartShape = 'circle';
  }

  // Stage 1: Left and Right angled corner fountains
  confetti({
    particleCount: 50,
    angle: 60,
    spread: 68,
    origin: { x: 0.08, y: 0.88 },
    colors: COLORFUL_HEART_PALETTE,
    shapes: [heartShape, 'circle'],
    scalar: 1.25,
    ticks: 240,
    gravity: 0.8,
  });

  confetti({
    particleCount: 50,
    angle: 120,
    spread: 68,
    origin: { x: 0.92, y: 0.88 },
    colors: COLORFUL_HEART_PALETTE,
    shapes: [heartShape, 'circle'],
    scalar: 1.25,
    ticks: 240,
    gravity: 0.8,
  });

  // Stage 2: Central golden star and rose shimmer bloom
  setTimeout(() => {
    confetti({
      particleCount: 75,
      spread: 95,
      origin: { x: 0.5, y: 0.65 },
      colors: ROMANTIC_GOLD_COLORS,
      shapes: [heartShape, 'circle'],
      scalar: 1.35,
      ticks: 240,
      gravity: 0.8,
    });
  }, 220);

  // Stage 3: Gentle romantic floating cascade
  setTimeout(() => {
    confetti({
      particleCount: 35,
      spread: 120,
      origin: { x: 0.5, y: 0.35 },
      colors: COLORFUL_HEART_PALETTE,
      shapes: [heartShape, 'circle'],
      scalar: 1.15,
      ticks: 220,
      gravity: 0.65,
    });
  }, 500);
}

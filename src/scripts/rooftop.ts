import { CRUSH_HEIGHT, CRUSH_WIDTH } from "@/src/scripts/crush-35rt";
import { bayer, hash, layer } from "@/src/scripts/pixels";

const DARK = "#1e102c";
const WALL = "#3f2249";
const WALL_LIT = "#5d3560";
const SUNLIT = "#e79a94";
const FLOOR = "#2f1939";
const FLOOR_GLOW = "#7c4260";

const PILLAR = 8;
const BLOCKS_PER_PANEL = 6;

/** Cell coordinates. `top` is the wall's walkway, `floor` the back edge of the floor. */
export type Terrace = {
  top: number;
  floor: number;
  amp: { x: number; y: number } | null;
};

export function planTerrace(height: number, ampLeft: number | null): Terrace {
  // Short page headers only have room for the wall.
  if (height <= 120) return { top: height - 13, floor: height, amp: null };
  const depth = Math.round(Math.min(48, height * 0.15));
  return {
    top: height - depth,
    floor: height - Math.round(depth * 0.36),
    amp: ampLeft === null ? null : { x: ampLeft, y: height - 7 - CRUSH_HEIGHT },
  };
}

function drawWall(scene: CanvasRenderingContext2D, { top, floor }: Terrace) {
  const { width, height } = scene.canvas;
  const wall = layer(width, height);
  wall.fillStyle = WALL;
  wall.fillRect(0, top, width, floor - top);

  const inner = floor - top - 5;
  const courses = inner >= 20 ? 2 : 1;
  const size = Math.floor(inner / courses);
  const panel = PILLAR + size * BLOCKS_PER_PANEL;
  for (let x = 0; x < width; x++) {
    const inPanel = x % panel;
    if (inPanel < PILLAR) {
      wall.fillStyle = inPanel === 0 ? SUNLIT : WALL_LIT;
      if (inPanel < 2) wall.fillRect(x, top + 4, 1, floor - top - 4);
      continue;
    }
    for (let y = 0; y < size * courses; y++) {
      const u = Math.abs((((inPanel - PILLAR) % size) + 0.5) / size - 0.5) * 2;
      const v = Math.abs(((y % size) + 0.5) / size - 0.5) * 2;
      // Breeze blocks: a frame with a cross through it, open in between.
      if (Math.max(u, v) < 0.84 && Math.abs(u - v) > 0.2) wall.clearRect(x, top + 5 + y, 1, 1);
    }
  }
  wall.fillStyle = WALL_LIT;
  wall.fillRect(0, top, width, 3);
  wall.fillStyle = SUNLIT;
  wall.fillRect(0, top, width, 1);
  wall.fillStyle = DARK;
  wall.fillRect(0, top + 3, width, 1);
  scene.drawImage(wall.canvas, 0, 0);
}

function drawFloor(ctx: CanvasRenderingContext2D, { floor }: Terrace) {
  const { width, height } = ctx.canvas;
  const depth = height - floor;
  for (let y = 0; y < depth; y++) {
    ctx.fillStyle = FLOOR;
    ctx.fillRect(0, floor + y, width, 1);
    ctx.fillStyle = FLOOR_GLOW;
    for (let x = 0; x < width; x++) {
      if (0.55 - (y / depth) * 0.9 > bayer(x, y)) ctx.fillRect(x, floor + y, 1, 1);
    }
  }
  ctx.fillStyle = DARK;
  ctx.fillRect(0, floor, width, 1);
}

function drawPlant(ctx: CanvasRenderingContext2D, x: number, base: number, reach: number, seed: number) {
  const potHeight = Math.round(reach * 0.45);
  const half = Math.round(reach * 0.3);
  const leaves = 11;
  for (let i = 0; i < leaves; i++) {
    const lean = (i / (leaves - 1)) * 2 - 1;
    const length = reach * (0.75 + hash(seed, i) * 0.45);
    for (let step = 0; step < length; step++) {
      const u = step / length;
      const lx = Math.round(x + lean * length * 0.75 * u ** 1.3);
      const ly = Math.round(base - potHeight - length * (u - Math.abs(lean) * 0.55 * u * u));
      ctx.fillStyle = u > 0.35 && hash(seed + 1, i) > 0.45 ? "#7f8478" : "#3a4256";
      ctx.fillRect(lx, ly, u > 0.75 ? 1 : 2, 2);
    }
  }
  for (let row = 0; row < potHeight; row++) {
    const inset = Math.round((row / potHeight) * half * 0.35);
    ctx.fillStyle = row === 3 ? "#5a2b3c" : "#84424c";
    ctx.fillRect(x - half + inset, base - potHeight + row, (half - inset) * 2 + 1, 1);
    ctx.fillStyle = SUNLIT;
    ctx.fillRect(x - half + inset, base - potHeight + row, 1, 1);
  }
}

export function drawTerrace(ctx: CanvasRenderingContext2D, terrace: Terrace) {
  const { width, height } = ctx.canvas;
  drawWall(ctx, terrace);
  if (terrace.floor === height) return;
  drawFloor(ctx, terrace);

  const reach = Math.min(34, (height - terrace.top) * 0.75);
  drawPlant(ctx, Math.round(width * 0.05), height - 7, reach, 3);
  drawPlant(ctx, Math.round(width * 0.05 + reach * 0.95), height - 4, reach * 0.6, 8);

  const { amp } = terrace;
  if (!amp) return;
  const right = amp.x + CRUSH_WIDTH;
  if (width - right > 40) drawPlant(ctx, Math.round((right + width) / 2), height - 6, reach * 0.85, 14);
  ctx.fillStyle = DARK;
  ctx.fillRect(amp.x + 1, amp.y + CRUSH_HEIGHT - 2, CRUSH_WIDTH + 4, 3);
}

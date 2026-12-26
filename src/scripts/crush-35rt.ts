import { layer, stamp } from "@/src/scripts/pixels";

export const CRUSH_WIDTH = 52;
export const CRUSH_HEIGHT = 52;

// The cabinet inside the sprite; the handle sits above it and the feet below.
const LEFT = 1;
const TOP = 5;
const WIDTH = 50;
const HEIGHT = 44;
const FRAME = 6;

const c = {
  vinyl: "#c9602f", lit: "#ffa667", bevel: "#a94a2c", shade: "#84362d",
  cloth: "#c99a7f", weave: "#946a62", loud: "#ffd9ac", plate: "#f3dcca", black: "#1e102c",
};

const CREST = [
  "..rrrrr..",
  "..wwwww..",
  ".gwoowwb.",
  ".gwwbowb.",
  "rgwbbbwbr",
  ".gwobwwb.",
  ".rwwwwwr.",
  "..rwwwr..",
  "...rrr...",
];
const NAME = [
  "###.##...#..#..#..##.###",
  "#.#.#.#.#.#.##.#.#...#..",
  "#.#.##..###.#.##.#.#.##.",
  "#.#.#.#.#.#.#..#.#.#.#..",
  "###.#.#.#.#.#..#..##.###",
];

function drawCabinet(loud: boolean) {
  const ctx = layer(CRUSH_WIDTH, CRUSH_HEIGHT);
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(LEFT + x, TOP + y, w, h);
  };

  box(14, -4, 22, 2, c.black);
  box(12, -3, 5, 3, c.black);
  box(33, -3, 5, 3, c.black);
  box(5, HEIGHT, 5, 2, c.black);
  box(WIDTH - 10, HEIGHT, 5, 2, c.black);

  box(-1, 1, WIDTH + 2, HEIGHT - 2, c.black);
  box(0, 0, WIDTH, HEIGHT, c.black);
  box(0, 1, WIDTH, HEIGHT - 2, c.vinyl);
  box(1, 1, WIDTH - 2, 1, c.lit);
  box(0, 2, 1, HEIGHT - 4, c.lit);
  box(WIDTH - 1, 2, 1, HEIGHT - 4, c.shade);
  box(1, HEIGHT - 2, WIDTH - 2, 1, c.shade);

  // The frame slopes in toward the grille, mitred at the corners.
  for (let step = 3; step < FRAME; step++) {
    box(step, step, WIDTH - step * 2, 1, c.shade);
    box(step, step, 1, HEIGHT - step * 2, c.bevel);
    box(WIDTH - 1 - step, step, 1, HEIGHT - step * 2, c.vinyl);
    box(step, HEIGHT - 1 - step, WIDTH - step * 2, 1, c.lit);
  }

  const clothWidth = WIDTH - FRAME * 2;
  const clothHeight = HEIGHT - FRAME * 2;
  for (let y = 0; y < clothHeight; y++) {
    for (let x = 0; x < clothWidth; x++) {
      const hole = y % 2 === 1 && (x + (y >> 1)) % 2 === 0;
      const onSpeaker = Math.hypot(x + 0.5 - clothWidth / 2, y + 0.5 - clothHeight / 2) < 15;
      box(FRAME + x, FRAME + y, 1, 1, hole ? c.weave : loud && onSpeaker ? c.loud : c.cloth);
    }
  }
  box(FRAME, FRAME, clothWidth, 1, c.weave);

  stamp(ctx, CREST, LEFT + 21, TOP + 10, { r: "#b8323e", w: c.plate, g: "#4f7d4c", b: "#3f5b9c", o: c.vinyl });
  box(11, 21, 28, 9, c.black);
  box(12, 22, 26, 7, c.plate);
  stamp(ctx, NAME, LEFT + 13, TOP + 23, { "#": c.black });

  for (const right of [false, true]) {
    for (const bottom of [false, true]) {
      const x = right ? WIDTH - 5 : 0;
      const y = bottom ? HEIGHT - 5 : 0;
      box(x, bottom ? y + 3 : y, 5, 2, c.black);
      box(right ? x + 3 : x, y, 2, 5, c.black);
      box(right ? x + 2 : x, bottom ? y + 2 : y, 3, 3, c.black);
      box(right ? x + 3 : x + 1, bottom ? y + 3 : y + 1, 1, 1, "#6d6072");
    }
  }
  return ctx.canvas;
}

let still: HTMLCanvasElement | null = null;
let loud: HTMLCanvasElement | null = null;

/** `level` in 0..1 lights up the cloth over the speaker. */
export function drawCrush(ctx: CanvasRenderingContext2D, x: number, y: number, level: number) {
  ctx.drawImage((still ??= drawCabinet(false)), x, y);
  if (level <= 0) return;
  ctx.globalAlpha = level;
  ctx.drawImage((loud ??= drawCabinet(true)), x, y);
  ctx.globalAlpha = 1;
}

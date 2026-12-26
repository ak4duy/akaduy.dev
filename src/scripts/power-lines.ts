import { Cat } from "@/src/scripts/cat";
import { CRUSH_WIDTH, drawCrush } from "@/src/scripts/crush-35rt";
import { Calico, Dog, Hen, type Pet } from "@/src/scripts/pets";
import { bayer, hash, layer, stamp } from "@/src/scripts/pixels";
import { type Terrace, drawTerrace, planTerrace } from "@/src/scripts/rooftop";

// The scene is drawn at half size: one canvas pixel is a 2px cell.
const CELL = 2;
const SKY = [[38, 29, 68], [68, 46, 94], [106, 61, 116], [150, 79, 127], [196, 104, 138], [230, 142, 144], [247, 184, 156]];
const INK = "#1e102c";
const RIM = "#b8627e";
const LIGHT = "#ffdf9e";
const FAR = { body: "#a45676", dark: "#93496f", haze: [222, 136, 142] };
const NEAR = { body: "#6a3a68", dark: "#54305a", haze: [178, 94, 124] };

const SHAKE_SECONDS = 3;
const FLIGHT_SECONDS = 2.4;

const NOTE = ["..#..", "..##.", "..#.#", "..#..", ".##..", "###..", ".#..."];
const NOTE_COLORS = ["#ffb6c8", "#ffd58c", "#c9d4ff", "#ffa99a"];

const BIRD_PERCHED = ["..##.....", ".###.....", "..####...", "..#####..", "...###.##", "...#.#..."];
const BIRD_WINGS_UP = ["#.......#", ".##...##.", "..##.##..", "...###...", "....#...."];
const BIRD_WINGS_DOWN = ["...###...", ".#######.", "##.....##"];

type Point = { x: number; y: number };
type Pole = { x: number; top: number; scale: number };
type Wire = { from: Point; to: Point; sag: number; seed: number };
type Bird = { wire: Wire; u: number; direction: 1 | -1; seed: number; leftAt: number; nextTrip: number };
type Lamp = { x: number; y: number; seed: number };
type Style = typeof NEAR;

function drawSky(ctx: CanvasRenderingContext2D) {
  const { width, height } = ctx.canvas;
  const image = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    const step = (y / height) ** 1.2 * (SKY.length - 0.6) - 0.3;
    for (let x = 0; x < width; x++) {
      const color = SKY[Math.min(SKY.length - 1, Math.max(0, Math.floor(step + bayer(x, y))))];
      image.data.set([...color, 255], (y * width + x) * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
}

/** Dithers a layer toward the horizon glow, which keeps the terrace readable in front of it. */
function addHaze(ctx: CanvasRenderingContext2D, depth: number, [r, g, b]: number[]) {
  const { width, height } = ctx.canvas;
  const top = Math.max(0, height - depth);
  const image = ctx.getImageData(0, top, width, height - top);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (image.data[i + 3] && (y / image.height) * 0.9 > bayer(x, y)) image.data.set([r, g, b], i);
    }
  }
  ctx.putImageData(image, 0, top);
}

function drawRoof(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, seed: number, style: Style) {
  const kind = Math.floor(hash(seed, 21) * 4);
  ctx.fillStyle = style.body;
  if (kind === 0) {
    // Stainless water tank on a stand.
    const left = x + 2 + Math.floor(hash(seed, 22) * Math.max(1, width - 14));
    ctx.fillRect(x - 1, y - 1, width + 2, 2);
    ctx.fillRect(left + 1, y - 4, 1, 3);
    ctx.fillRect(left + 8, y - 4, 1, 3);
    ctx.fillRect(left, y - 8, 10, 4);
    ctx.fillRect(left + 1, y - 9, 8, 6);
    ctx.fillStyle = style.dark;
    ctx.fillRect(left + 1, y - 5, 8, 1);
  } else if (kind === 1) {
    // Stairwell and a TV antenna.
    ctx.fillRect(x - 1, y - 1, width + 2, 2);
    ctx.fillRect(x + 1, y - 7, 8, 7);
    ctx.fillRect(x, y - 8, 10, 1);
    const mast = x + width - 4;
    ctx.fillRect(mast, y - 14, 1, 14);
    ctx.fillRect(mast - 3, y - 13, 7, 1);
    ctx.fillRect(mast - 2, y - 11, 5, 1);
    ctx.fillRect(mast - 1, y - 9, 3, 1);
  } else if (kind === 2) {
    const rise = Math.floor(width / 3);
    for (let row = 0; row < rise; row++) {
      const inset = Math.round((row / rise) * (width / 2));
      ctx.fillRect(x - 1 + inset, y - row, width + 2 - inset * 2, 1);
    }
  } else {
    for (let col = -1; col <= width; col++) {
      const rise = Math.round(((col + 1) / width) * 6);
      ctx.fillRect(x + col, y - rise, 1, rise + 1);
    }
  }
}

function drawHouses(width: number, height: number, style: Style, seed: number, low: number, high: number) {
  const ctx = layer(width, height);
  const windows: Lamp[] = [];
  let x = -Math.floor(hash(seed, 1) * 16);
  for (let i = 0; x < width; i++) {
    const key = seed * 100 + i;
    const houseWidth = 15 + Math.floor(hash(key, 2) * 18);
    const top = height - Math.round(low + (high - low) * hash(key, 3));
    ctx.fillStyle = style.body;
    ctx.fillRect(x, top, houseWidth, height - top);
    drawRoof(ctx, x, top, houseWidth, key, style);
    ctx.fillStyle = style.dark;
    ctx.fillRect(x + houseWidth - 1, top + 1, 1, height - top);
    for (let wy = top + 5; wy < height - 8; wy += 9) {
      for (let wx = x + 3; wx < x + houseWidth - 4; wx += 6) {
        if (hash(wx, wy + seed) < 0.35) continue;
        ctx.fillRect(wx, wy, 3, 4);
        windows.push({ x: wx, y: wy, seed: hash(wx + seed, wy) });
      }
    }
    x += houseWidth + (hash(key, 4) < 0.25 ? 4 : 0);
  }
  return { ctx, windows };
}

/** Wire anchors relative to the pole top at scale 1. The last three are the slack telecom cables. */
const ANCHORS = [
  { x: -14, y: 1, slack: 1 },
  { x: -7, y: 1, slack: 1.05 },
  { x: 7, y: 1, slack: 0.95 },
  { x: 14, y: 1, slack: 1.1 },
  { x: -9, y: 12, slack: 1.05 },
  { x: 9, y: 12, slack: 1 },
  { x: 0, y: 34, slack: 1.25 },
  { x: 0, y: 36, slack: 1.45 },
  { x: 0, y: 39, slack: 1.35 },
];

function drawPole(ctx: CanvasRenderingContext2D, { x, top, scale }: Pole) {
  const px = (value: number) => Math.max(1, Math.round(value * scale));
  const post = px(4);
  const left = x - Math.floor(post / 2);
  const arm = (y: number, half: number, knobs: number[]) => {
    ctx.fillRect(x - px(half), top + px(y), px(half) * 2 + 1, px(2));
    for (const knob of knobs) {
      ctx.fillRect(x + Math.sign(knob) * px(Math.abs(knob)) - px(1) + 1, top + px(y) - px(3), px(2), px(3));
    }
  };

  ctx.fillStyle = INK;
  ctx.fillRect(left, top, post, ctx.canvas.height - top);
  arm(4, 16, [-14, -7, 7, 14]);
  arm(15, 11, [-9, 9]);

  if (scale > 0.5) {
    for (let step = 0; step < px(8); step++) {
      ctx.fillRect(x - step, top + px(13) - step, 1, 1);
      ctx.fillRect(x + step, top + px(13) - step, 1, 1);
    }
    // Transformer, and the coil of spare cable every pole here seems to have.
    ctx.fillRect(left + post, top + px(21), px(9), px(11));
    ctx.fillRect(left + post + 1, top + px(19), px(2), px(2));
    ctx.fillRect(left + post + px(6), top + px(19), px(2), px(2));
    ctx.strokeStyle = INK;
    for (const radius of [px(5), px(3)]) {
      ctx.beginPath();
      ctx.arc(left - px(3), top + px(41), radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Street lamp.
    ctx.fillRect(left - px(17), top + px(25), px(17), 1);
    ctx.fillRect(left - px(20), top + px(25), px(7), px(2));
    ctx.fillStyle = LIGHT;
    ctx.fillRect(left - px(19), top + px(27), px(5), 1);
  }

  ctx.fillStyle = RIM;
  if (post > 2) ctx.fillRect(left, top + px(18), 1, ctx.canvas.height - top);
}

function layout(width: number, height: number) {
  const pole = (x: number, top: number, scale: number): Pole =>
    ({ x: Math.round(x * width), top: Math.round(top * height), scale });
  if (height > 120) {
    const size = Math.min(1, height / 300);
    // On phones the title sits above the wires; elsewhere the wires pass over the title.
    return width < 380
      ? { poles: [pole(-0.7, 0.4, 0.7), pole(0.2, 0.44, 0.75), pole(1.2, 0.42, 0.7)], perches: [[1, 0, 0.13], [1, 0, 0.21], [1, 2, 0.34]] }
      : {
          poles: [pole(-0.3, 0.12, size), pole(0.15, 0.17, size), pole(width < 600 ? 1.05 : 0.96, 0.22, size * 0.85), pole(1.4, 0.2, size * 0.8)],
          perches: [[1, 1, 0.16], [1, 1, 0.185], [1, 1, 0.225], [1, 3, 0.4], [1, 3, 0.425], [1, 6, 0.53], [1, 0, 0.62], [0, 2, 0.8]],
        };
  }
  // Short header: the line runs off into the distance and leaves the title side clear.
  return width < 380
    ? { poles: [pole(-0.4, 0.34, 0.55), pole(0.1, 0.38, 0.55), pole(0.29, 0.7, 0.3), pole(0.4, 0.82, 0.18)], perches: [[1, 0, 0.35]] }
    : {
        poles: [pole(-0.14, 0.3, 0.6), pole(0.1, 0.34, 0.6), pole(0.32, 0.48, 0.42), pole(0.46, 0.6, 0.3), pole(0.55, 0.69, 0.2)],
        perches: [[1, 0, 0.2], [1, 0, 0.27], [1, 2, 0.55], [2, 1, 0.4], [0, 1, 0.75]],
      };
}

function wireHeight({ from, to, sag, seed }: Wire, u: number, shake: number, t: number) {
  const rest = from.y + (to.y - from.y) * u + 4 * sag * u * (1 - u);
  if (shake < 0.02) return rest;
  const wave = Math.sin(Math.PI * 3 * u) * Math.sin(t * 34 + seed) + 0.6 * Math.sin(Math.PI * 7 * u) * Math.sin(t * 47 + seed * 2);
  return rest + wave * shake * 5;
}

export class PowerLines {
  private ctx: CanvasRenderingContext2D;
  private backdrop!: HTMLCanvasElement;
  private windows: Lamp[] = [];
  private wires: Wire[] = [];
  private birds: Bird[] = [];
  private terrace!: Terrace;
  private pets: Pet[] = [];
  private strumAt = -Infinity;
  private lastFrame = "";

  constructor(public canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.resize();
  }

  resize() {
    const box = this.canvas.getBoundingClientRect();
    const width = Math.ceil(box.width / CELL);
    const height = Math.ceil(box.height / CELL);
    if (!width || !height || (this.backdrop?.width === width && this.backdrop.height === height)) return;
    this.canvas.width = width;
    this.canvas.height = height;

    const ampButton = this.canvas.closest("header")?.querySelector("[data-strum]")?.getBoundingClientRect();
    this.terrace = planTerrace(height, ampButton ? Math.round((ampButton.left - box.left) / CELL) : null);
    const { top: ledge, amp } = this.terrace;
    this.pets = this.settlePets(width, height);

    const rise = Math.min(1, Math.max(0.3, height / 300));
    const hidden = (height - ledge) * 0.6;
    const far = drawHouses(width, height, FAR, 5, 52 * rise + hidden, 88 * rise + hidden);
    const near = drawHouses(width, height, NEAR, 9, 34 * rise + hidden, 62 * rise + hidden);
    addHaze(far.ctx, 80 * rise + hidden, FAR.haze);
    addHaze(near.ctx, 52 * rise + hidden, NEAR.haze);
    const scene = layer(width, height);
    drawSky(scene);
    scene.drawImage(far.ctx.canvas, 0, 0);
    scene.drawImage(near.ctx.canvas, 0, 0);

    const { poles, perches } = layout(width, height > 120 ? height : ledge);
    poles.forEach((pole) => drawPole(scene, pole));
    drawTerrace(scene, this.terrace);
    this.backdrop = scene.canvas;
    // They are painted over the backdrop, so skip the ones the terrace covers.
    this.windows = near.windows.filter(({ x, y }) => y + 4 < ledge && !(amp && x > amp.x - 5 && y > amp.y - 9));

    const spans = poles.slice(1).map((to, i) => {
      const from = poles[i];
      const sag = Math.min((to.x - from.x) * 0.05, height * 0.08);
      const at = (pole: Pole, anchor: Point) => ({ x: pole.x + Math.round(anchor.x * pole.scale), y: pole.top + anchor.y * pole.scale });
      return ANCHORS.map((anchor, n) => ({ from: at(from, anchor), to: at(to, anchor), sag: sag * anchor.slack, seed: n * 1.7 + i }));
    });
    this.wires = spans.flat();
    this.birds = perches.map(([span, wire, u], i) => ({
      wire: spans[span][wire],
      u,
      direction: hash(i, 31) < 0.5 ? -1 : 1,
      seed: hash(i, 32),
      leftAt: -Infinity,
      nextTrip: Infinity,
    }));
    this.lastFrame = "";
  }

  private settlePets(width: number, height: number): Pet[] {
    const { top: ledge, amp } = this.terrace;
    // The amp stands taller than the wall, so the cat keeps to its left.
    const catEnd = amp ? amp.x - 14 : width * (height > 120 ? 0.9 : 0.6);
    const pets: Pet[] = [new Cat(width * 0.13, catEnd, ledge, width)];
    if (height <= 120) return pets;

    const dogLeft = Math.round(amp ? amp.x - Dog.WIDTH - 6 : width * 0.72);
    if (amp) pets.push(new Calico(amp.x + CRUSH_WIDTH - 22, amp.y + 5));
    pets.push(new Dog(dogLeft, height - 5));
    const yard = { from: width * 0.05 + 65, to: dogLeft - 22 };
    if (yard.to - yard.from > 60) pets.push(new Hen(yard.from, yard.to, height - 4));
    return pets;
  }

  /** Takes viewport coordinates. */
  pet(clientX: number, clientY: number, t: number) {
    const box = this.canvas.getBoundingClientRect();
    this.pets.some((pet) => pet.pet((clientX - box.left) / CELL, (clientY - box.top) / CELL, t));
  }

  strum(t: number) {
    this.strumAt = t;
    for (const pet of this.pets) pet.startle(t);
    for (const bird of this.birds) {
      if (t - bird.leftAt > this.tripLength(bird)) bird.leftAt = t + bird.seed * 0.35;
    }
  }

  draw(t: number, kick: number) {
    let petsMoving = false;
    for (const pet of this.pets) petsMoving = pet.update(t) || petsMoving;
    // Reduced motion paints one fixed early frame, so a strum can lie in its future.
    const sinceStrum = t - this.strumAt;
    const shaking = sinceStrum >= 0 && sinceStrum < SHAKE_SECONDS;
    let flying = false;
    for (const bird of this.birds) {
      if (bird.nextTrip === Infinity) bird.nextTrip = t + 15 + bird.seed * 60;
      if (t > bird.nextTrip) {
        bird.leftAt = t;
        bird.nextTrip = t + 40 + bird.seed * 60;
      }
      if (t - bird.leftAt < this.tripLength(bird) + 0.1) flying = true;
    }
    // Nothing moves most of the time, so an idle scene repaints twice a second.
    const loudness = Math.min(3, Math.floor(kick * 4)) / 3;
    const frame = `${Math.floor(t * 2)} ${loudness} ${petsMoving}`;
    if (!shaking && !flying && !petsMoving && frame === this.lastFrame) return;
    this.lastFrame = frame;

    const { ctx } = this;
    ctx.drawImage(this.backdrop, 0, 0);
    ctx.fillStyle = LIGHT;
    for (const { x, y, seed } of this.windows) {
      if (hash(seed * 97, Math.floor(t / 24 + seed * 9)) < 0.22) ctx.fillRect(x, y, 3, 4);
    }
    ctx.fillStyle = INK;
    const shake = shaking ? Math.exp(-sinceStrum * 1.6) : 0;
    for (const wire of this.wires) this.drawWire(wire, shake, t);
    for (const bird of this.birds) this.drawBird(bird, shake, t);
    const { amp } = this.terrace;
    if (amp) drawCrush(ctx, amp.x, amp.y, Math.max(loudness * 0.35, shake));
    for (const pet of this.pets) pet.draw(ctx, t);
    if (amp && shaking) this.drawNotes(amp.x + CRUSH_WIDTH / 2, amp.y, sinceStrum);
  }

  private drawNotes(x: number, y: number, age: number) {
    for (let i = 0; i < 7; i++) {
      const life = age - i * 0.09;
      if (life < 0) continue;
      const drift = (hash(i, 61) - 0.5) * 60 + Math.sin(life * 3 + i) * 4;
      this.ctx.globalAlpha = Math.max(0, 1 - life / SHAKE_SECONDS);
      stamp(this.ctx, NOTE, Math.round(x + drift), Math.round(y - 8 - life * (18 + hash(i, 62) * 16)), { "#": NOTE_COLORS[i % NOTE_COLORS.length] });
    }
    this.ctx.globalAlpha = 1;
  }

  private tripLength(bird: Bird) {
    return FLIGHT_SECONDS * 2 + 3 + bird.seed * 4;
  }

  private drawWire(wire: Wire, shake: number, t: number) {
    const start = Math.max(0, wire.from.x);
    const end = Math.min(this.canvas.width, wire.to.x);
    const length = wire.to.x - wire.from.x;
    let runStart = start;
    let runY = Math.round(wireHeight(wire, (start - wire.from.x) / length, shake, t));
    for (let x = start + 1; x <= end; x++) {
      const y = Math.round(wireHeight(wire, (x - wire.from.x) / length, shake, t));
      if (y === runY && x < end) continue;
      this.ctx.fillRect(runStart, runY, x - runStart, 1);
      const gap = Math.abs(y - runY) - 1;
      if (gap > 0) this.ctx.fillRect(x, Math.min(y, runY) + 1, 1, gap);
      runStart = x;
      runY = y;
    }
  }

  private drawBird(bird: Bird, shake: number, t: number) {
    const { wire, u, seed } = bird;
    const x = wire.from.x + (wire.to.x - wire.from.x) * u;
    const y = wireHeight(wire, u, shake, t);
    const age = t - bird.leftAt;
    const remaining = this.tripLength(bird) - age;
    if (age < 0 || remaining < 0) {
      const facing = hash(seed * 50, Math.floor(t / 5 + seed * 7)) < 0.5 ? 1 : -1;
      stamp(this.ctx, BIRD_PERCHED, Math.round(x) - 4, Math.round(y) - BIRD_PERCHED.length, { "#": INK }, facing < 0);
      return;
    }
    const away = Math.min(age, remaining);
    if (away > FLIGHT_SECONDS) return;
    const direction = age < remaining ? bird.direction : -bird.direction;
    const flap = Math.floor((t + seed) * 9) % 2 ? BIRD_WINGS_UP : BIRD_WINGS_DOWN;
    stamp(
      this.ctx,
      flap,
      Math.round(x + direction * (30 + seed * 40) * away ** 1.3) - 4,
      Math.round(y - 5 - (34 + seed * 26) * away ** 1.2 + Math.sin(t * 9 + seed * 6) * 2),
      { "#": INK },
    );
  }
}

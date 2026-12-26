import { hash, layer, stamp } from "@/src/scripts/pixels";

/** Something alive on the terrace. Positions are in scene cells. */
export interface Pet {
  /** Returns whether it is moving and needs smooth repainting. */
  update(t: number): boolean;
  draw(ctx: CanvasRenderingContext2D, t: number): void;
  /** Returns whether the point was on the animal. */
  pet(x: number, y: number, t: number): boolean;
  startle(t: number): void;
}

const OUTLINE = "#1e102c";
const DOG = { t: "#c4733f", c: "#f0cfae", s: "#9a5236", p: "#e59a86", d: OUTLINE, r: "#b8414f" };
const CALICO = { w: "#f3ddd0", o: "#cf7a3c", k: "#38243a", p: "#e59a9a", n: "#c96a78" };
const HEN = { w: "#f3ddd0", s: "#bd93a0", r: "#cc3f4c", y: "#e2a14a", d: OUTLINE };
const CHICK = { y: "#f5cd6a", o: "#d8803c", d: OUTLINE };

export const HEART_SECONDS = 1.8;
const HEART = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
const SNORE = ["####", "..#.", ".#..", "####"];

// Reduced motion paints one fixed early frame, so an event can lie in its future.
const within = (t: number, start: number, seconds: number) => t >= start && t < start + seconds;

export function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, age: number) {
  if (age < 0 || age > HEART_SECONDS) return;
  ctx.globalAlpha = Math.min(1, (HEART_SECONDS - age) * 2);
  stamp(ctx, HEART, Math.round(x) - 3, Math.round(y - age * 7), { "#": "#ffb6c8" });
  ctx.globalAlpha = 1;
}

/** Renders the art once with a dark outline around it. The outline adds a pixel on every side. */
function outlined(art: string[], colors: Record<string, string>) {
  const ctx = layer(Math.max(...art.map((row) => row.length)) + 2, art.length + 2);
  const dark = Object.fromEntries(Object.keys(colors).map((key) => [key, OUTLINE]));
  for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) stamp(ctx, art, dx, dy, dark);
  stamp(ctx, art, 1, 1, colors);
  return ctx.canvas;
}

function place(ctx: CanvasRenderingContext2D, sprite: HTMLCanvasElement, x: number, y: number, mirrored = false) {
  if (!mirrored) {
    ctx.drawImage(sprite, Math.round(x) - 1, Math.round(y) - 1);
    return;
  }
  ctx.save();
  ctx.translate(Math.round(x) - 1 + sprite.width, Math.round(y) - 1);
  ctx.scale(-1, 1);
  ctx.drawImage(sprite, 0, 0);
  ctx.restore();
}

const DOG_FACE_TOP = [
  ".tt.......tt.",
  ".tpt.....tpt.",
  ".tptt...ttpt.",
  ".ttttttttttt.",
  "ttttttttttttt",
  "ttcctttttcctt",
];
const DOG_AWAKE = outlined([
  ...DOG_FACE_TOP,
  "tttdtttttdttt",
  "tccctttttccct",
  "cccccdddccccc",
  ".cccccdccccc.",
  "..ccccccccc..",
], DOG);
const DOG_ASLEEP = outlined([
  ...DOG_FACE_TOP,
  "ttttttttttttt",
  "tcddctttcddct",
  "cccccdddccccc",
  ".cccccdccccc.",
  "..ccccccccc..",
], DOG);
const DOG_HOWL = outlined([
  ...DOG_FACE_TOP,
  "tttttcdcttttt",
  "tcddcdddcddct",
  "ccccccccccccc",
  ".ccccrrrcccc.",
  "..cccrrrccc..",
], DOG);
const DOG_BODY = outlined([
  "....tttttttttttt........",
  "..tttttttttttttttt......",
  ".tttttttttttttttttt.....",
  "tttttttttttttttttttt....",
  "ttttttttttttttttttttt...",
  "ttttttttttttttsttttttt..",
  "tttttttttttttstttttttt..",
  "ttttttttttttsttttttttttt",
  "cttttttttttcsttttttttttt",
  "cccccccccccccstttttttttt",
  "ccccccccccccccssttttcccc",
  ".cccccccc..ccccccccccccc",
], DOG);
const DOG_CHEST = outlined([
  ".ttttttttt.",
  ".tcccccctt.",
  "tcccccccctt",
  "tccccccccct",
  "tccccccccct",
  "tccccccccct",
  "tcccccccctt",
  "ccccccccctt",
  "cccctcccctt",
  "cccc.cccc..",
], DOG);
const DOG_TAIL = outlined(["..ccc.", ".ctttc", "ctt.tt", ".t.ttt", "..tttt"], DOG);

/** A shiba that mostly sleeps, and sings along when a chord rings out. */
export class Dog implements Pet {
  static readonly WIDTH = 34;
  private pettedAt = -Infinity;
  private howlAt = -Infinity;

  constructor(private x: number, private base: number) {}

  update(t: number) {
    return this.awake(t);
  }

  pet(x: number, y: number, t: number) {
    if (x < this.x - 2 || x > this.x + Dog.WIDTH + 2 || y < this.base - 22 || y > this.base + 3) return false;
    this.pettedAt = t;
    return true;
  }

  startle(t: number) {
    this.howlAt = t + 0.25;
  }

  draw(ctx: CanvasRenderingContext2D, t: number) {
    const { x, base } = this;
    const awake = this.awake(t);
    const howling = within(t, this.howlAt, 2.2);
    const happy = within(t, this.pettedAt, 4);
    const wag = awake ? Math.round(Math.sin(t * (happy ? 22 : 9))) : 0;
    const breath = awake ? 0 : Math.floor(t) % 2;

    place(ctx, DOG_TAIL, x + 26 + wag, base - 17);
    place(ctx, DOG_BODY, x + 10, base - 12);
    place(ctx, DOG_CHEST, x + 2, base - 10);
    if (howling) {
      place(ctx, DOG_HOWL, x, base - 21 + Math.round(Math.sin(t * 16) * 0.6));
    } else if (awake) {
      const blinking = (t * 0.41) % 1 < 0.05;
      place(ctx, blinking || within(t, this.pettedAt, HEART_SECONDS) ? DOG_ASLEEP : DOG_AWAKE, x, base - 19);
    } else {
      place(ctx, DOG_ASLEEP, x - 1, base - 10 - breath);
      const drift = (t * 0.4) % 1;
      stamp(ctx, SNORE, Math.round(x - 3 - drift * 5), Math.round(base - 15 - drift * 12), { "#": "#f3ddd0" });
    }
    drawHeart(ctx, x + 6, base - 28, t - this.pettedAt);
  }

  private awake(t: number) {
    // Now and then it lifts its head on its own.
    return within(t, this.pettedAt, 7) || within(t, this.howlAt, 6) || hash(Math.floor(t / 9), 41) < 0.25;
  }
}

const CALICO_ART = [
  ".oo.....kk..........",
  ".opo...kpk..........",
  ".oooowkkkk...www....",
  ".oooowwkkkwwwoooow..",
  ".oowwwwwkkwooooooww.",
  ".owewwwewwwwoooowwww",
  ".wwwwnwwwwwwwwwkkwww",
  ".wwwwwwwwwwwwkkkkkww",
  "..wwwwwwwwwwwkkkkwww",
  "..wwwwwwwwwwwwwwwww.",
];
const CALICO_AWAKE = outlined(CALICO_ART, { ...CALICO, e: "#6f9a52" });
const CALICO_ASLEEP = outlined(CALICO_ART.map((row) => row.replace("ewwwe", "ddwdd")), { ...CALICO, d: "#8f6671" });

/** Loafs on the amp because it is warm, and regrets it at every chord. */
export class Calico implements Pet {
  private pettedAt = -Infinity;
  private startledAt = -Infinity;

  constructor(private x: number, private base: number) {}

  update(t: number) {
    return within(t, this.pettedAt, 4) || within(t, this.startledAt, 1);
  }

  pet(x: number, y: number, t: number) {
    if (x < this.x - 2 || x > this.x + 22 || y < this.base - 14 || y > this.base + 1) return false;
    this.pettedAt = t;
    return true;
  }

  startle(t: number) {
    this.startledAt = t;
  }

  draw(ctx: CanvasRenderingContext2D, t: number) {
    const { x, base } = this;
    const petted = within(t, this.pettedAt, HEART_SECONDS);
    const jump = within(t, this.startledAt, 0.5) ? Math.sin(((t - this.startledAt) / 0.5) * Math.PI) * 9 : 0;
    const awake = !petted && (within(t, this.startledAt, 6) || hash(Math.floor(t / 7), 43) < 0.4);
    const top = base - 10 - jump;

    const sway = petted ? Math.sin(t * 8) * 2 : Math.sin(Math.floor(t * 2) * 0.8) * 1.5;
    for (const [grow, color] of [[1, OUTLINE], [0, ""]] as const) {
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = color || (i > 8 ? CALICO.k : i > 4 ? CALICO.o : CALICO.w);
        const tailX = Math.round(x + 17 + sway * (i / 11) ** 2);
        ctx.fillRect(tailX - grow, Math.round(top + 8 + i), 2 + grow * 2, 1 + grow);
      }
    }
    place(ctx, awake ? CALICO_AWAKE : CALICO_ASLEEP, x, top);
    drawHeart(ctx, x + 6, base - 20, t - this.pettedAt);
  }
}

const HEN_BODY = outlined([
  "w............",
  "ww.......www.",
  "www.....wwww.",
  "wwwwwwwwwwwww",
  ".wwwsssswwwww",
  ".wwssssssswww",
  "..wwsssssswww",
  "..wwwwwwwwww.",
  "....wwwwww...",
], HEN);
const HEN_HEAD = outlined(["..rr...", ".rrrr..", ".wwww..", ".wwdwyy", ".wwwwr.", ".wwww.."], HEN);
const HEN_LEGS = [["....y...y", "....yy..yy"], [".....y.y", ".....yyyy"]];
const CHICK_ART = outlined(["..yyy.", "..ydyo", "yyyyy.", ".yyyy.", "..o.o."], CHICK);
const EGG = outlined([".ww.", "wwww", "wwww", ".ww."], { w: "#fbeadb" });
const EGG_SECONDS = 25;

/** A hen with two chicks. Petting her is worth an egg. */
export class Hen implements Pet {
  private x: number;
  private target: number;
  private direction: 1 | -1 = 1;
  private restUntil = 0;
  private hurryUntil = -Infinity;
  private last = 0;
  private chicks: number[];
  private eggs: Array<{ x: number; laidAt: number }> = [];

  constructor(private from: number, private to: number, private base: number) {
    this.x = this.target = from + (to - from) * 0.6;
    this.chicks = [this.x - 14, this.x - 23];
  }

  update(t: number) {
    const elapsed = Math.min(0.1, Math.max(0, t - this.last));
    this.last = t;
    const eggs = this.eggs.length;
    this.eggs = this.eggs.filter((egg) => t - egg.laidAt < EGG_SECONDS);

    const pace = t < this.hurryUntil ? 48 : 9;
    let moving = eggs !== this.eggs.length;
    if (this.x !== this.target) {
      this.x = this.toward(this.x, this.target, elapsed * pace);
      moving = true;
      if (this.x === this.target) this.restUntil = t + 5 + Math.random() * 9;
    } else if (t > this.restUntil) {
      this.walkTo(this.from + Math.random() * (this.to - this.from));
      moving = true;
    }
    this.chicks.forEach((x, i) => {
      const spot = this.x - this.direction * (13 + i * 9);
      // A little slack, so the chicks do not shuffle on every step.
      if (Math.abs(spot - x) < 2 && this.x === this.target) return;
      this.chicks[i] = this.toward(x, spot, elapsed * pace * 1.4);
      if (this.chicks[i] !== x) moving = true;
    });
    return moving;
  }

  pet(x: number, y: number, t: number) {
    if (Math.abs(x - this.x) > 11 || y < this.base - 18 || y > this.base + 3) return false;
    this.eggs.push({ x: this.x - this.direction * 7, laidAt: t });
    this.hurryUntil = t + 0.6;
    this.walkTo(Math.min(this.to, Math.max(this.from, this.x + this.direction * 18)));
    return true;
  }

  startle(t: number) {
    this.hurryUntil = t + 2;
    this.walkTo(this.x < (this.from + this.to) / 2 ? this.to : this.from);
  }

  draw(ctx: CanvasRenderingContext2D, t: number) {
    const { base } = this;
    const walking = this.x !== this.target;
    const facesLeft = this.direction < 0;
    const step = walking ? Math.floor(t * (t < this.hurryUntil ? 16 : 6)) % 2 : 0;
    const pecking = !walking && hash(Math.floor(t * 2), 47) < 0.45;
    const left = this.x - 7;
    const top = base - 11 - step;

    stamp(ctx, HEN_LEGS[step], Math.round(left) + (facesLeft ? 3 : 0), base - 2, { y: HEN.y }, facesLeft);
    const headX = pecking ? 11 : 8;
    const headAt = facesLeft ? 13 - headX - 7 : headX;
    place(ctx, HEN_HEAD, left + headAt, top + (pecking ? 4 : -4), facesLeft);
    place(ctx, HEN_BODY, left, top, facesLeft);
    this.chicks.forEach((x, i) => {
      const hop = walking ? Math.floor(t * 9 + i) % 2 : Number(hash(Math.floor(t * 2), 50 + i) < 0.15);
      place(ctx, CHICK_ART, x - 3, base - 5 - hop + i, facesLeft);
    });
    for (const egg of this.eggs) place(ctx, EGG, egg.x - 2, base - 2);
  }

  private walkTo(x: number) {
    this.target = x;
    if (x !== this.x) this.direction = x > this.x ? 1 : -1;
  }

  private toward(x: number, target: number, distance: number) {
    return Math.abs(target - x) <= distance ? target : x + Math.sign(target - x) * distance;
  }
}

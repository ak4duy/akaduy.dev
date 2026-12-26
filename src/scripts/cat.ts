import { HEART_SECONDS, type Pet, drawHeart } from "@/src/scripts/pets";
import { stamp } from "@/src/scripts/pixels";

const FUR = "#1a0e26";
const EYES = "#ffd872";

const FIRST_VISIT = 8;
const WALK_SPEED = 15;
const RUN_SPEED = 85;
const PEEK_SECONDS = 3.2;
const LEAP_SECONDS = 0.4;

const WALK_BODY = [
  "..................#...#.",
  "..##..............##.##.",
  ".##.#.............#####.",
  ".#................#e#e#.",
  ".##..............######.",
  "..##..#################.",
  "...##################...",
  "....################....",
  "....################....",
  "....################....",
  "....######...#######....",
];
const WALK_LEGS = [
  ["....##.##.....##.##.....", "...##...##...##...##....", "...#.....#...#.....#....", "...##....##..##....##..."],
  [".....####......####.....", ".....###.......###......", ".....#.#.......#.#......", ".....####......####....."],
  ["....####......####......", "...##.##.....##.##......", "..##...#....##...#......", "..##...##...##...##....."],
  [".....####......####.....", "......###.......###.....", "......#.#.......#.#.....", "......####......####...."],
];
const SIT = [
  ".......#...#............",
  ".......##.##............",
  ".......#####............",
  ".......#e#e#............",
  ".......#####............",
  "........####............",
  ".......######...........",
  ".......#######..........",
  ".......########.........",
  ".......########.........",
  ".......#########........",
  ".......##.######........",
  ".......##.######........",
  ".......##.######........",
  ".......###.######.......",
];
const WIDTH = SIT[0].length;
const HEIGHT = SIT.length;

type Mode = "away" | "peek" | "walk" | "sit" | "leave" | "run";

/** Visits the wall now and then: peeks over it, strolls, sits a while and slips away. */
export class Cat implements Pet {
  private mode: Mode = "away";
  private since = 0;
  private until = Infinity;
  private x = 0;
  private target = 0;
  private direction: 1 | -1 = 1;
  private pettedAt = -Infinity;
  private last = 0;

  /** `from` and `to` bound where the cat shows up; `ledge` is the row it walks on. */
  constructor(private from: number, private to: number, private ledge: number, private sceneWidth: number) {}

  update(t: number) {
    this.advance(t);
    return this.mode !== "away";
  }

  private advance(t: number) {
    const elapsed = Math.min(0.1, Math.max(0, t - this.last));
    this.last = t;
    if (this.mode === "away" && this.until === Infinity) this.until = t + FIRST_VISIT;

    if (this.mode === "walk" || this.mode === "run") {
      this.x += this.direction * elapsed * (this.mode === "run" ? RUN_SPEED : WALK_SPEED);
      if (this.mode === "run") {
        if (this.x < -WIDTH || this.x > this.sceneWidth + WIDTH) this.hide(t);
      } else if ((this.target - this.x) * this.direction <= 0) {
        // The first stroll ends in a sit, the second behind the wall.
        if (this.until === Infinity) this.enter("sit", t, 9 + Math.random() * 6);
        else this.enter("leave", t, LEAP_SECONDS);
      }
      return;
    }
    if (t < this.until) return;
    if (this.mode === "away") {
      this.x = this.spot();
      this.enter("peek", t, PEEK_SECONDS + LEAP_SECONDS);
    } else if (this.mode === "peek") {
      this.stroll(t, Infinity);
    } else if (this.mode === "sit") {
      this.stroll(t, t);
    } else {
      this.hide(t);
    }
  }

  pet(x: number, y: number, t: number) {
    const near = Math.abs(x - this.x) < WIDTH / 2 + 3 && y > this.ledge - HEIGHT - 5 && y < this.ledge + 5;
    if (!near || this.mode === "away" || this.mode === "run" || this.mode === "leave") return false;
    this.pettedAt = t;
    this.enter("sit", t, 7);
    return true;
  }

  startle(t: number) {
    if (this.mode === "away") return;
    if (this.mode === "peek") this.enter("leave", t, LEAP_SECONDS);
    else if (this.mode !== "leave") this.enter("run", t, Infinity);
  }

  draw(ctx: CanvasRenderingContext2D, t: number) {
    if (this.mode === "away") return;
    const age = t - this.since;
    let lift = 0;
    if (this.mode === "peek") {
      const leap = (age - PEEK_SECONDS) / LEAP_SECONDS;
      lift = leap > 0
        ? -9 + 9 * leap + Math.sin(Math.PI * leap) * 6
        : -HEIGHT + (HEIGHT - 9) * Math.min(1, age / 0.6);
    } else if (this.mode === "leave") {
      const drop = Math.min(1, age / LEAP_SECONDS);
      lift = Math.sin(Math.PI * drop) * 4 - (HEIGHT + 2) * drop ** 2;
    }
    const petted = t - this.pettedAt;
    if (petted < LEAP_SECONDS) lift += Math.sin((Math.PI * petted) / LEAP_SECONDS) * 6;

    const top = Math.round(this.ledge - HEIGHT - lift);
    const left = Math.round(this.x - WIDTH / 2);
    const happy = petted < HEART_SECONDS;
    const eyesClosed = happy || (t * 0.37) % 1 < 0.05;
    const colors = { "#": FUR, e: eyesClosed ? FUR : EYES };
    const facesRight = this.direction > 0;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, ctx.canvas.width, this.ledge);
    ctx.clip();
    if (this.mode === "walk" || this.mode === "run") {
      const stride = Math.floor(age * (this.mode === "run" ? 18 : 7)) % WALK_LEGS.length;
      const bob = this.mode === "run" ? stride % 2 : 0;
      stamp(ctx, WALK_BODY, left, top - bob, colors, !facesRight);
      stamp(ctx, WALK_LEGS[stride], left, top - bob + WALK_BODY.length, colors, !facesRight);
    } else {
      stamp(ctx, SIT, left, top, colors, facesRight);
      const peeking = this.mode === "peek" && age < PEEK_SECONDS;
      ctx.fillStyle = FUR;
      const sway = Math.sin(t * (happy ? 7 : 2.2));
      for (let i = 0; i < 11 && !peeking; i++) {
        const tailX = Math.round(16 + i * 0.3 + sway * (i / 10) ** 2 * 4);
        ctx.fillRect(facesRight ? left + WIDTH - 2 - tailX : left + tailX, top + 13 - i, 2, 1);
      }
    }
    ctx.restore();

    drawHeart(ctx, this.x, this.ledge - HEIGHT - 9, petted);
  }

  private spot() {
    return this.from + Math.random() * (this.to - this.from);
  }

  private enter(mode: Mode, t: number, seconds: number) {
    this.mode = mode;
    this.since = t;
    this.until = t + seconds;
  }

  private stroll(t: number, until: number) {
    // Always toward the farther side, so the walk is long enough to notice.
    const forward = this.x < (this.from + this.to) / 2;
    this.direction = forward ? 1 : -1;
    const room = forward ? this.to - this.x : this.x - this.from;
    this.target = this.x + this.direction * Math.min(room, 110) * (0.6 + Math.random() * 0.4);
    this.mode = "walk";
    this.since = t;
    this.until = until;
  }

  private hide(t: number) {
    this.enter("away", t, 35 + Math.random() * 45);
  }
}

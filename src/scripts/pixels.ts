export function hash(a: number, b: number) {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Ordered dithering threshold in 0..1 for a pixel. */
export function bayer(x: number, y: number) {
  let value = 0;
  for (let bit = 0; bit < 3; bit++) {
    const bx = (x >> bit) & 1;
    const by = (y >> bit) & 1;
    value += ((bx ^ by) * 2 + by) << (2 * (2 - bit));
  }
  return (value + 0.5) / 64;
}

/** Paints rows of characters, one pixel each. Characters without a color stay transparent. */
export function stamp(
  ctx: CanvasRenderingContext2D,
  art: string[],
  x: number,
  y: number,
  colors: Record<string, string>,
  mirrored = false,
) {
  art.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const color = colors[row[mirrored ? row.length - 1 - dx : dx]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + dx, y + dy, 1, 1);
    }
  });
}

export function layer(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d", { willReadFrequently: true })!;
}

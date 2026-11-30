import {
  CanvasTexture,
  type Texture,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three';

/** Card stock: a near-white noise tile, tinted by the material color. */
export function grainTexture(): Texture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    // mostly white with soft speckle, a few darker fibers
    const n = 255 - Math.random() * 16 - (Math.random() < 0.015 ? 22 : 0);
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n - 2;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(1.6, 2.3);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export const BACK_W = 720;
export const BACK_H = Math.round((BACK_W * 7.1) / 5);

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * The back of a card: the deck's ink, a dot pattern, a printed frame, one
 * illustration and the wordmark. Drawn once per deck and cached.
 */
export function backTexture(ink: string, svg: string | null, label: string): Texture {
  const c = document.createElement('canvas');
  c.width = BACK_W;
  c.height = BACK_H;
  const ctx = c.getContext('2d')!;
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  t.minFilter = LinearMipmapLinearFilter;

  const paint = (image?: HTMLImageElement) => {
    ctx.fillStyle = ink;
    ctx.fillRect(0, 0, BACK_W, BACK_H);

    // soft light from the top
    const g = ctx.createLinearGradient(0, 0, 0, BACK_H);
    g.addColorStop(0, 'rgba(255,255,255,0.10)');
    g.addColorStop(0.6, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.10)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, BACK_W, BACK_H);

    // dot pattern
    ctx.fillStyle = 'rgba(255,248,238,0.11)';
    const step = 30;
    for (let y = step / 2; y < BACK_H; y += step) {
      for (let x = (y / step) % 2 ? step : step / 2; x < BACK_W; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // printed frame
    const inset = BACK_W * 0.034;
    ctx.strokeStyle = 'rgba(255,248,238,0.4)';
    ctx.lineWidth = 3;
    roundRect(ctx, inset, inset, BACK_W - inset * 2, BACK_H - inset * 2, BACK_W * 0.032);
    ctx.stroke();

    // illustration, set in a soft halo
    const cx = BACK_W / 2;
    const cy = BACK_H * 0.36;
    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, BACK_W * 0.42);
    halo.addColorStop(0, 'rgba(255,248,238,0.16)');
    halo.addColorStop(1, 'rgba(255,248,238,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, BACK_W, BACK_H);
    if (image) {
      const s = BACK_W * 0.6;
      ctx.drawImage(image, cx - s / 2, cy - s / 2, s, s);
    }

    // wordmark, small, up top (the words on a turned card sit at the bottom)
    ctx.fillStyle = 'rgba(255,248,238,0.8)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `italic 560 ${Math.round(BACK_W * 0.056)}px "Newsreader Variable", Georgia, serif`;
    ctx.fillText(label, cx, BACK_H * 0.088);
    t.needsUpdate = true;
  };

  paint();
  const fontReady = document.fonts?.load(`italic 560 40px "Newsreader Variable"`).catch(() => undefined);
  if (svg) {
    const img = new Image();
    img.decoding = 'async';
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    Promise.all([img.decode(), fontReady])
      .then(() => paint(img))
      .catch(() => paint());
  } else {
    fontReady?.then(() => paint());
  }
  return t;
}

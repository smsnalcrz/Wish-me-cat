import { SaveData } from '../../types/game';
import { createPixelCanvas, generateAccessorySprite } from './PixelSprites';

type Accessories = SaveData['equippedAccessories'];
type Facing = 'up' | 'down' | 'left' | 'right';
type Layer = 'under' | 'over';

const accessoryCache = new Map<string, HTMLCanvasElement>();
const rodCache = new Map<string, HTMLCanvasElement>();

function accessory(id: string): HTMLCanvasElement {
  let sprite = accessoryCache.get(id);
  if (!sprite) {
    sprite = generateAccessorySprite(id);
    accessoryCache.set(id, sprite);
  }
  return sprite;
}

function accessoryLayer(equipped: Accessories, facing: Facing, pose: string, layer: Layer): HTMLCanvasElement {
  const key = [equipped.hat, equipped.cape, equipped.charm, facing === 'up' ? 'back' : 'front', pose === 'sleep' ? 'sleep' : pose === 'celebrate' ? 'happy' : 'normal', layer].join('|');
  let sprite = accessoryCache.get(key);
  if (sprite) return sprite;

  const { canvas, ctx } = createPixelCanvas(128, 128);
  const isBack = facing === 'up';
  const headOffset = pose === 'sleep' ? 30 : pose === 'celebrate' ? -4 : 0;

  if (equipped.cape && ((isBack && layer === 'over') || (!isBack && layer === 'under'))) {
    const isScarf = equipped.cape === 'cape_comet_tail';
    const x = isBack ? 45 : isScarf ? 36 : 28;
    const y = isBack ? 61 : isScarf ? 57 : 63;
    const width = isBack ? 38 : isScarf ? 43 : 42;
    const height = isBack ? 42 : isScarf ? 36 : 39;
    ctx.drawImage(accessory(equipped.cape), x, y, width, height);
  }

  if (layer === 'over') {
    // The pack already has a collar. Keep the chosen charm on that collar.
    if (equipped.charm && !isBack && pose !== 'sleep') {
      ctx.drawImage(accessory(equipped.charm), 69, 66 + headOffset, 14, 14);
    }

    if (equipped.hat) {
      const hats: Record<string, [number, number, number, number]> = {
        hat_straw_fisherman: [42, 19, 44, 26],
        hat_star_beret: [46, 20, 39, 27],
        hat_wizard_hood: [44, 12, 42, 38],
        hat_cosmic_crown: [48, 20, 36, 26],
      };
      const [x, y, width, height] = hats[equipped.hat] || [46, 20, 38, 26];
      ctx.drawImage(accessory(equipped.hat), x, y + headOffset, width, height);
    }
  }

  accessoryCache.set(key, canvas);
  return canvas;
}

export function drawCatAccessoryLayer(
  ctx: CanvasRenderingContext2D,
  equipped: Accessories,
  facing: Facing,
  pose: string,
  layer: Layer,
  screenX: number,
  screenY: number,
  destSize: number,
  flipX: boolean,
  bob: number = 0
): void {
  if (!equipped.hat && !equipped.cape && !equipped.charm) return;
  drawNativeOverlay(ctx, accessoryLayer(equipped, facing, pose, layer), screenX, screenY + bob, destSize, flipX);
}

export function drawNativeOverlay(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  screenX: number,
  screenY: number,
  destSize: number,
  flipX: boolean
): void {
  const y = Math.round(screenY - (108 / 128) * destSize);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (flipX) {
    ctx.translate(Math.round(screenX), 0);
    ctx.scale(-1, 1);
    ctx.drawImage(sprite, Math.round(-destSize / 2), y, destSize, destSize);
  } else {
    ctx.drawImage(sprite, Math.round(screenX - destSize / 2), y, destSize, destSize);
  }
  ctx.restore();
}

function pixelLine(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, size = 1): void {
  ctx.fillStyle = color;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const stepX = x0 < x1 ? 1 : -1;
  const stepY = y0 < y1 ? 1 : -1;
  let error = dx - dy;
  while (true) {
    ctx.fillRect(x0 - Math.floor(size / 2), y0 - Math.floor(size / 2), size, size);
    if (x0 === x1 && y0 === y1) break;
    const doubled = error * 2;
    if (doubled > -dy) { error -= dy; x0 += stepX; }
    if (doubled < dx) { error += dx; y0 += stepY; }
  }
}

const rodPalette: Record<string, { dark: string; shaft: string; shine: string; gem: string }> = {
  rod_starlight: { dark: '#334155', shaft: '#94a3b8', shine: '#e0f2fe', gem: '#38bdf8' },
  rod_bamboo: { dark: '#365314', shaft: '#65a30d', shine: '#bef264', gem: '#facc15' },
  rod_nebula: { dark: '#4c1d95', shaft: '#a855f7', shine: '#e9d5ff', gem: '#38bdf8' },
  rod_abyssal: { dark: '#0f172a', shaft: '#334155', shine: '#67e8f9', gem: '#06b6d4' },
  rod_solaris: { dark: '#9a3412', shaft: '#f97316', shine: '#fef08a', gem: '#facc15' },
  rod_supernova: { dark: '#500724', shaft: '#e11d48', shine: '#fda4af', gem: '#f0abfc' },
};

// Native 128px overlay aligns with all four breeds' fishing sheet grip (70, 96)
// and rod tip (115, 43). Each shop model gets a distinct pixel silhouette.
export function generateFishingRodSprite(rodId: string): HTMLCanvasElement {
  let sprite = rodCache.get(rodId);
  if (sprite) return sprite;
  const { canvas, ctx } = createPixelCanvas(128, 128);
  const palette = rodPalette[rodId] || rodPalette.rod_starlight;

  pixelLine(ctx, 70, 96, 115, 43, palette.dark, rodId === 'rod_abyssal' ? 5 : 4);
  pixelLine(ctx, 71, 95, 115, 43, palette.shaft, rodId === 'rod_abyssal' ? 3 : 2);
  pixelLine(ctx, 76, 89, 114, 44, palette.shine);

  // Reel and grip sit directly above the paw, with color and shape from the armory.
  ctx.fillStyle = palette.dark;
  ctx.fillRect(68, 91, 13, 7);
  ctx.fillRect(71, 84, 12, 11);
  ctx.fillStyle = palette.shaft;
  ctx.fillRect(73, 86, 8, 7);
  ctx.fillStyle = palette.gem;
  ctx.fillRect(75, 87, 5, 5);
  ctx.fillStyle = palette.shine;
  ctx.fillRect(76, 88, 2, 2);

  if (rodId === 'rod_bamboo') {
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(85, 77, 5, 3);
    ctx.fillRect(96, 64, 5, 3);
    ctx.fillRect(107, 51, 4, 2);
    ctx.fillStyle = '#86efac';
    ctx.fillRect(101, 56, 6, 2);
    ctx.fillRect(107, 53, 3, 3);
  } else if (rodId === 'rod_nebula') {
    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(86, 72, 5, 9);
    ctx.fillRect(99, 57, 5, 8);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(89, 74, 2, 2);
    ctx.fillRect(101, 59, 2, 2);
  } else if (rodId === 'rod_abyssal') {
    ctx.fillStyle = '#082f49';
    ctx.fillRect(85, 75, 8, 7);
    ctx.fillRect(100, 57, 8, 7);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(88, 75, 2, 4);
    ctx.fillRect(103, 57, 2, 4);
  } else if (rodId === 'rod_solaris') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(68, 85, 3, 3);
    ctx.fillRect(82, 85, 3, 3);
    ctx.fillRect(75, 81, 3, 3);
    ctx.fillRect(88, 69, 6, 5);
    ctx.fillRect(102, 54, 6, 5);
    ctx.fillStyle = '#fff7ad';
    ctx.fillRect(90, 70, 2, 2);
    ctx.fillRect(104, 55, 2, 2);
  } else if (rodId === 'rod_supernova') {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(67, 86, 4, 3);
    ctx.fillRect(81, 83, 4, 3);
    ctx.fillRect(88, 70, 6, 8);
    ctx.fillRect(101, 55, 7, 7);
    ctx.fillStyle = '#f0abfc';
    ctx.fillRect(90, 72, 2, 3);
    ctx.fillRect(103, 56, 3, 2);
  } else {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(89, 72, 3, 4);
    ctx.fillRect(104, 54, 3, 4);
  }

  ctx.fillStyle = palette.gem;
  ctx.fillRect(113, 41, 5, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(114, 42, 2, 2);

  rodCache.set(rodId, canvas);
  return canvas;
}

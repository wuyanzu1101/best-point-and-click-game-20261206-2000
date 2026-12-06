// Drawing only: the world's state and the current screen in, pixels out.
// The 1280x720 playfield is scaled to fit the window and centred, the
// margin filled with the backdrop colour. Everything is painted by hand on
// one canvas — the attic, the window dusk, Pip, the cat, the bench and the
// music box — so every screenshot is the game drawing its own state.
import { FIELD, FONT, FONT_UI, INVENTORY, PALETTE } from './config.js';
import { HOTSPOT_BOX, HOTSPOT_CAT, HOTSPOT_GEAR, HOTSPOT_KEY, HOTSPOTS, ITEMS } from './world.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

// Fixed decoration, seeded once so every run paints the same attic.
const decorRandom = createRandom(20261206);
const STARS = [];
for (let i = 0; i < 26; i += 1) {
  STARS.push({ x: 920 + decorRandom() * 180, y: 95 + decorRandom() * 150, r: 0.8 + decorRandom() * 1.4, p: decorRandom() * Math.PI * 2 });
}
const JARS = [
  { x: 76, y: 268, w: 34, h: 44, color: '#7fae7a' },
  { x: 122, y: 272, w: 28, h: 40, color: '#c98a4a' },
  { x: 258, y: 270, w: 30, h: 42, color: '#8a7fc9' },
];
const BOOKS = [
  { x: 66, y: 368, w: 16, h: 52, color: '#a4443c' },
  { x: 84, y: 364, w: 14, h: 56, color: '#3c6ea4' },
  { x: 100, y: 370, w: 18, h: 50, color: '#4a7a3c' },
  { x: 120, y: 366, w: 14, h: 54, color: '#c9a13c' },
  { x: 268, y: 366, w: 16, h: 54, color: '#7a4a8a' },
  { x: 286, y: 370, w: 14, h: 50, color: '#a4443c' },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawGear(ctx, x, y, r, teeth, rotation, color, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i += 1) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.14, -r - r * 0.28, r * 0.28, r * 0.3);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font = FONT_UI, weight = '') {
    const key = `${weight}|${size}|${font}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ? `${weight} ` : ''}${size}px ${font}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function line(x1, y1, x2, y2, color, width) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
  }

  // ---- the room ----
  function drawWallAndFloor(t) {
    // Wall with vertical panels.
    context.fillStyle = PALETTE.wall;
    context.fillRect(0, 0, FIELD.width, 560);
    context.fillStyle = PALETTE.wallPanel;
    for (let x = 0; x < FIELD.width; x += 160) context.fillRect(x, 0, 6, 560);
    context.fillStyle = PALETTE.wallDark;
    context.fillRect(0, 540, FIELD.width, 20);
    // Floor planks.
    context.fillStyle = PALETTE.floor;
    context.fillRect(0, 560, FIELD.width, 92);
    context.fillStyle = PALETTE.floorLight;
    for (let y = 560; y < 652; y += 23) context.fillRect(0, y, FIELD.width, 3);
    context.strokeStyle = PALETTE.floorDark;
    context.lineWidth = 2;
    for (let x = 40; x < FIELD.width; x += 130) {
      context.beginPath();
      context.moveTo(x, 560);
      context.lineTo(x - 24, 652);
      context.stroke();
    }
    // Beams.
    context.fillStyle = PALETTE.beam;
    context.fillRect(0, 0, FIELD.width, 30);
    context.fillRect(330, 30, 26, 530);
    context.fillRect(890, 30, 26, 530);
  }

  function drawWindow(t) {
    const cx = 1010;
    const cy = 190;
    const r = 105;
    context.save();
    context.beginPath();
    context.arc(cx, cy, r, 0, Math.PI * 2);
    context.clip();
    const sky = context.createLinearGradient(0, cy - r, 0, cy + r);
    sky.addColorStop(0, PALETTE.duskTop);
    sky.addColorStop(0.55, PALETTE.duskMid);
    sky.addColorStop(1, PALETTE.duskLow);
    context.fillStyle = sky;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    // Stars.
    for (const s of STARS) {
      const tw = 0.5 + 0.5 * Math.sin(t * 1.4 + s.p);
      context.fillStyle = `rgba(255, 233, 168, ${0.35 + 0.55 * tw})`;
      context.beginPath();
      context.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      context.fill();
    }
    // Moon.
    context.fillStyle = PALETTE.moon;
    context.beginPath();
    context.arc(cx + 34, cy - 42, 26, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(190, 170, 130, 0.5)';
    context.beginPath();
    context.arc(cx + 26, cy - 50, 6, 0, Math.PI * 2);
    context.arc(cx + 42, cy - 34, 4, 0, Math.PI * 2);
    context.fill();
    // Rooftops below.
    context.fillStyle = '#241a33';
    context.beginPath();
    context.moveTo(cx - r, cy + 62);
    context.lineTo(cx - 62, cy + 22);
    context.lineTo(cx - 20, cy + 62);
    context.lineTo(cx + 24, cy + 30);
    context.lineTo(cx + 66, cy + 62);
    context.lineTo(cx + r, cy + 44);
    context.lineTo(cx + r, cy + r);
    context.lineTo(cx - r, cy + r);
    context.closePath();
    context.fill();
    // Window crossbars.
    context.strokeStyle = '#2b1d12';
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(cx - r, cy);
    context.lineTo(cx + r, cy);
    context.moveTo(cx, cy - r);
    context.lineTo(cx, cy + r);
    context.stroke();
    context.restore();
    // Stone frame.
    context.strokeStyle = '#3d2c1c';
    context.lineWidth = 14;
    context.beginPath();
    context.arc(cx, cy, r + 4, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(cx, cy, r + 12, 0, Math.PI * 2);
    context.stroke();
    // Warm light spill on the floor.
    const spill = context.createRadialGradient(cx - 40, 620, 10, cx - 40, 620, 190);
    spill.addColorStop(0, 'rgba(255, 190, 110, 0.20)');
    spill.addColorStop(1, 'rgba(255, 190, 110, 0)');
    context.fillStyle = spill;
    context.fillRect(cx - 240, 480, 400, 172);
  }

  function drawShelves(state) {
    // Two planks on the left wall.
    for (const y of [312, 424]) {
      context.fillStyle = PALETTE.woodDark;
      context.fillRect(40, y, 290, 12);
      context.fillStyle = PALETTE.wood;
      context.fillRect(40, y, 290, 5);
    }
    // Jars on the top shelf.
    for (const jar of JARS) {
      context.fillStyle = jar.color;
      rr(context, jar.x, jar.y, jar.w, jar.h, 6);
      context.fill();
      context.fillStyle = 'rgba(255,255,255,0.25)';
      context.fillRect(jar.x + 5, jar.y + 6, 5, jar.h - 12);
      context.fillStyle = PALETTE.brassDark;
      context.fillRect(jar.x + 4, jar.y - 6, jar.w - 8, 7);
    }
    // Books on the lower shelf.
    for (const book of BOOKS) {
      context.fillStyle = book.color;
      context.fillRect(book.x, book.y, book.w, book.h);
      context.fillStyle = 'rgba(244, 230, 194, 0.8)';
      context.fillRect(book.x + 2, book.y + 4, book.w - 4, 3);
    }
    // The spare gear, on the top shelf (only until taken).
    if (!state.gearTaken) drawGear(context, 196, 292, 26, 8, 0.4, PALETTE.brass, PALETTE.brassDark);
    // A small plant on the lower shelf.
    context.strokeStyle = '#4a7a3c';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(330, 424);
    context.quadraticCurveTo(318, 396, 306, 388);
    context.moveTo(330, 424);
    context.quadraticCurveTo(342, 398, 356, 392);
    context.stroke();
    context.fillStyle = '#a4443c';
    rr(context, 316, 420, 30, 18, 4);
    context.fill();
  }

  function drawClock(t) {
    // Grandfather clock on the right wall.
    const x = 1152;
    context.fillStyle = PALETTE.woodDark;
    rr(context, x, 268, 92, 372, 10);
    context.fill();
    context.fillStyle = PALETTE.wood;
    rr(context, x + 8, 276, 76, 356, 8);
    context.fill();
    // Face.
    context.fillStyle = PALETTE.parchment;
    context.beginPath();
    context.arc(x + 46, 330, 32, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(x + 46, 330, 32, 0, Math.PI * 2);
    context.stroke();
    line(x + 46, 330, x + 46 + 16, 330 - 14, PALETTE.ink, 3);
    line(x + 46, 330, x + 46 - 4, 330 - 22, PALETTE.ink, 3);
    // Pendulum, swinging.
    const swing = Math.sin(t * 1.8) * 0.22;
    context.save();
    context.translate(x + 46, 392);
    context.rotate(swing);
    line(0, 0, 0, 150, PALETTE.brassDark, 4);
    context.fillStyle = PALETTE.brass;
    context.beginPath();
    context.arc(0, 158, 20, 0, Math.PI * 2);
    context.fill();
    context.restore();
    // "11:47" — nearly midnight.
    text('11:47', x + 46, 470, 15, PALETTE.parchment, 'center', FONT_UI);
  }

  function drawBench(state, t) {
    // Workbench, centre-right.
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(636, 470, 316, 14);
    context.fillStyle = PALETTE.wood;
    context.fillRect(636, 462, 316, 10);
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(652, 484, 18, 76);
    context.fillRect(918, 484, 18, 76);
    context.fillRect(652, 540, 284, 12);
    // Tools scattered on the bench.
    context.fillStyle = '#5a5a66';
    context.fillRect(660, 448, 46, 7);
    context.fillStyle = PALETTE.copper;
    context.fillRect(896, 446, 34, 9);
    drawGear(context, 906, 428, 12, 6, t * 0.1, PALETTE.brassDark, '#6e4522');
    drawGear(context, 668, 432, 9, 6, -t * 0.15, PALETTE.copper, '#7a3c22');
    // The music box.
    drawMusicBox(state, t);
  }

  function drawMusicBox(state, t) {
    const x = 762;
    const y = 458;
    const open = state.screen === 'win';
    context.save();
    context.translate(x, y);
    // Lid, open when the box sings.
    if (open) {
      context.save();
      context.rotate(-0.9);
      const lid = context.createLinearGradient(0, -70, 0, 0);
      lid.addColorStop(0, PALETTE.brassLight);
      lid.addColorStop(1, PALETTE.brass);
      context.fillStyle = lid;
      rr(context, -58, -72, 116, 66, 6);
      context.fill();
      context.strokeStyle = PALETTE.brassDark;
      context.lineWidth = 3;
      rr(context, -58, -72, 116, 66, 6);
      context.stroke();
      context.restore();
    } else {
      context.fillStyle = PALETTE.brassDark;
      rr(context, -58, -66, 116, 16, 6);
      context.fill();
    }
    // Body.
    const body = context.createLinearGradient(-58, 0, 58, 0);
    body.addColorStop(0, PALETTE.brassDark);
    body.addColorStop(0.5, PALETTE.brassLight);
    body.addColorStop(1, PALETTE.brassDark);
    context.fillStyle = body;
    rr(context, -58, -52, 116, 56, 8);
    context.fill();
    context.strokeStyle = '#6e4522';
    context.lineWidth = 3;
    rr(context, -58, -52, 116, 56, 8);
    context.stroke();
    // Cylinder with pins.
    context.fillStyle = '#e8d8a8';
    rr(context, -44, -38, 88, 22, 10);
    context.fill();
    context.fillStyle = PALETTE.brassDark;
    for (let i = 0; i < 9; i += 1) context.fillRect(-40 + i * 10, -36, 3, 18);
    // Crank on the right side.
    line(58, -20, 74, -20, PALETTE.brassDark, 5);
    context.fillStyle = PALETTE.brass;
    context.beginPath();
    context.arc(74, -12, 7, 0, Math.PI * 2);
    context.fill();
    // A tiny star inlay on the front.
    context.fillStyle = PALETTE.parchment;
    context.font = '20px Georgia, serif';
    context.textAlign = 'center';
    context.fillText('★', 0, -2);
    context.restore();
    // Notes rising when it sings.
    if (open) {
      context.fillStyle = PALETTE.parchment;
      context.font = '26px Georgia, serif';
      for (let i = 0; i < 5; i += 1) {
        const ny = y - 90 - ((t * 34 + i * 46) % 150);
        const nx = x - 70 + i * 34 + Math.sin(t * 2 + i) * 8;
        context.globalAlpha = 0.9 - ((y - 90 - ny) / 150) * 0.6;
        context.fillText(i % 2 ? '♪' : '♫', nx, ny);
      }
      context.globalAlpha = 1;
    }
  }

  function drawRugAndCat(state, t) {
    // Patterned oval rug.
    ellipse(context, 560, 612, 225, 40);
    context.fillStyle = '#7a3c3c';
    context.fill();
    ellipse(context, 560, 612, 195, 32);
    context.fillStyle = '#a4443c';
    context.fill();
    ellipse(context, 560, 612, 150, 22);
    context.fillStyle = '#c98a4a';
    context.fill();
    // Marmalade, curled up and breathing.
    const breathe = 1 + Math.sin(t * 1.6) * 0.02;
    context.save();
    context.translate(700, 606);
    context.scale(breathe, breathe);
    context.fillStyle = PALETTE.cat;
    ellipse(context, 0, 0, 62, 30);
    context.fill();
    context.fillStyle = PALETTE.catDark;
    for (const sx of [-38, -14, 12, 36]) {
      context.fillRect(sx - 4, -26, 8, 22);
    }
    // Tail curled around.
    context.strokeStyle = PALETTE.cat;
    context.lineWidth = 13;
    context.lineCap = 'round';
    context.beginPath();
    context.arc(52, 8, 26, -0.6, 1.8);
    context.stroke();
    context.strokeStyle = PALETTE.catDark;
    context.lineWidth = 13;
    context.beginPath();
    context.arc(52, 8, 26, 1.0, 1.5);
    context.stroke();
    // Head.
    context.fillStyle = PALETTE.cat;
    context.beginPath();
    context.arc(-46, -18, 24, 0, Math.PI * 2);
    context.fill();
    // Ears.
    context.fillStyle = PALETTE.cat;
    context.beginPath();
    context.moveTo(-64, -32);
    context.lineTo(-58, -50);
    context.lineTo(-46, -36);
    context.closePath();
    context.moveTo(-34, -36);
    context.lineTo(-28, -50);
    context.lineTo(-22, -32);
    context.closePath();
    context.fill();
    // Closed eyes, a sleepy smile.
    context.strokeStyle = PALETTE.ink;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(-54, -18, 5, Math.PI * 1.15, Math.PI * 1.85);
    context.stroke();
    context.beginPath();
    context.arc(-38, -18, 5, Math.PI * 1.15, Math.PI * 1.85);
    context.stroke();
    context.beginPath();
    context.arc(-46, -8, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
    context.restore();
  }

  function drawPip(state, t) {
    // Pip, the young inventor, by the bench — teal coat, goggles, wrench.
    const x = 440;
    const base = 640;
    const bob = Math.sin(t * 1.6) * 1.5;
    context.save();
    context.translate(x, base + bob);
    // Boots.
    context.fillStyle = '#3a2718';
    rr(context, -34, -22, 26, 22, 5);
    context.fill();
    rr(context, 8, -22, 26, 22, 5);
    context.fill();
    // Legs.
    context.fillStyle = '#4a3a52';
    context.fillRect(-30, -92, 24, 72);
    context.fillRect(6, -92, 24, 72);
    // Coat.
    context.fillStyle = PALETTE.coat;
    rr(context, -42, -176, 84, 96, 16);
    context.fill();
    context.fillStyle = PALETTE.coatDark;
    context.fillRect(-42, -96, 84, 8);
    // Belt + buckle.
    context.fillStyle = '#2b1d12';
    context.fillRect(-42, -104, 84, 10);
    context.fillStyle = PALETTE.brass;
    context.fillRect(-6, -106, 12, 14);
    // Left arm resting, right arm holding a wrench up.
    context.strokeStyle = PALETTE.coat;
    context.lineWidth = 16;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(-36, -160);
    context.lineTo(-52, -108);
    context.stroke();
    context.beginPath();
    context.moveTo(36, -160);
    context.lineTo(58, -196);
    context.stroke();
    // Wrench in the raised hand.
    context.strokeStyle = '#c9c9d4';
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(58, -196);
    context.lineTo(78, -224);
    context.stroke();
    context.beginPath();
    context.arc(80, -228, 9, 0.6, Math.PI * 1.9);
    context.stroke();
    // Head.
    context.fillStyle = PALETTE.skin;
    context.beginPath();
    context.arc(0, -200, 26, 0, Math.PI * 2);
    context.fill();
    // Hair tuft.
    context.fillStyle = PALETTE.hair;
    context.beginPath();
    context.arc(-2, -214, 24, Math.PI, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(-20, -226);
    context.quadraticCurveTo(-8, -246, 6, -232);
    context.quadraticCurveTo(-4, -222, -20, -226);
    context.fill();
    // Goggles on the forehead.
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(-11, -214, 8, 0, Math.PI * 2);
    context.arc(11, -214, 8, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = 'rgba(180, 220, 240, 0.55)';
    context.beginPath();
    context.arc(-11, -214, 6, 0, Math.PI * 2);
    context.arc(11, -214, 6, 0, Math.PI * 2);
    context.fill();
    // Eyes and smile.
    context.fillStyle = PALETTE.ink;
    context.beginPath();
    context.arc(-9, -198, 2.6, 0, Math.PI * 2);
    context.arc(9, -198, 2.6, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.ink;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, -192, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
    context.restore();
  }

  function drawLantern(t) {
    // Hanging lantern, warm and flickering.
    const x = 640;
    const flicker = 0.9 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 13.1) * 0.03;
    const glow = context.createRadialGradient(x, 96, 8, x, 96, 190 * flicker);
    glow.addColorStop(0, 'rgba(255, 205, 110, 0.34)');
    glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
    context.fillStyle = glow;
    context.fillRect(x - 200, -20, 400, 320);
    line(x, 30, x, 62, '#2b1d12', 4);
    context.fillStyle = '#2b1d12';
    rr(context, x - 26, 62, 52, 58, 8);
    context.fill();
    context.fillStyle = `rgba(255, 216, 138, ${0.85 * flicker})`;
    rr(context, x - 19, 68, 38, 46, 6);
    context.fill();
    context.fillStyle = '#2b1d12';
    context.fillRect(x - 30, 56, 60, 8);
    context.fillRect(x - 30, 118, 60, 8);
  }

  function drawKeyHook(state) {
    // The brass key hangs on a hook under the window — until taken.
    if (state.keyTaken) {
      context.fillStyle = PALETTE.brassDark;
      context.beginPath();
      context.arc(1008, 306, 6, 0, Math.PI * 2);
      context.fill();
      return;
    }
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 4;
    context.beginPath();
    context.arc(1008, 306, 8, Math.PI, Math.PI * 2);
    context.stroke();
    line(1008, 306, 1008, 318, PALETTE.brassDark, 4);
    // Key: ring, shaft, teeth.
    context.save();
    context.translate(1008, 336);
    context.rotate(0.12);
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 6;
    context.beginPath();
    context.arc(0, -12, 10, 0, Math.PI * 2);
    context.stroke();
    line(0, -2, 0, 34, PALETTE.brass, 6);
    line(0, 34, 12, 34, PALETTE.brass, 6);
    line(0, 22, 12, 22, PALETTE.brass, 6);
    context.restore();
  }

  function drawDust(state, t) {
    context.fillStyle = 'rgba(255, 230, 180, 0.5)';
    for (const mote of state.motes) {
      const x = mote.x + Math.sin(t * 0.2 + mote.phase) * 8;
      const y = mote.y + Math.sin(t * 0.11 + mote.phase * 2) * 6 - (t * mote.drift * 0.02) % 40;
      context.globalAlpha = 0.25 + 0.25 * Math.sin(t + mote.phase);
      context.beginPath();
      context.arc(x, y, mote.r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawVignette() {
    const g = context.createRadialGradient(640, 330, 300, 640, 330, 780);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(20, 10, 4, 0.42)');
    context.fillStyle = g;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  // ---- HUD, dialogue, panels ----
  function drawInventory(state) {
    context.fillStyle = 'rgba(24, 15, 8, 0.92)';
    context.fillRect(0, 652, FIELD.width, 68);
    context.fillStyle = PALETTE.brassDark;
    context.fillRect(0, 652, FIELD.width, 3);
    text('POCKET', INVENTORY.x, 646, 13, PALETTE.muted, 'left', FONT_UI, 'bold');
    for (let slot = 0; slot < 2; slot += 1) {
      const x = INVENTORY.x + slot * (INVENTORY.slot + INVENTORY.gap);
      const y = INVENTORY.y;
      const item = state.inventory[slot];
      const selected = item && state.selected === item;
      context.fillStyle = selected ? '#3d2c1c' : '#241a10';
      rr(context, x, y, INVENTORY.slot, INVENTORY.slot, 8);
      context.fill();
      context.strokeStyle = selected ? PALETTE.brassLight : PALETTE.brassDark;
      context.lineWidth = selected ? 3 : 2;
      rr(context, x, y, INVENTORY.slot, INVENTORY.slot, 8);
      context.stroke();
      if (item === 'key') {
        context.save();
        context.translate(x + 28, y + 30);
        context.strokeStyle = PALETTE.brass;
        context.lineWidth = 4;
        context.beginPath();
        context.arc(0, -10, 7, 0, Math.PI * 2);
        context.stroke();
        line(0, -3, 0, 16, PALETTE.brass, 4);
        line(0, 16, 8, 16, PALETTE.brass, 4);
        line(0, 7, 8, 7, PALETTE.brass, 4);
        context.restore();
      } else if (item === 'gear') {
        drawGear(context, x + 28, y + 28, 16, 8, 0.3, PALETTE.brass, PALETTE.brassDark);
      } else {
        text('· · ·', x + 28, y + 34, 14, PALETTE.muted, 'center', FONT_UI);
      }
    }
    // Item name under the strip, and the objective on the right.
    const named = state.inventory.map((id) => ITEMS[id].name).join('  ·  ');
    if (named) text(named, 170, 690, 15, PALETTE.text, 'left', FONT_UI);
    text('Objective: wind the music box before midnight', 1256, 690, 15, PALETTE.muted, 'right', FONT_UI);
  }

  function drawHover(state, pointer) {
    if (!state.hover || !pointer) return;
    const hotspot = HOTSPOTS.find((h) => h.id === state.hover);
    if (!hotspot) return;
    const pulse = 1 + Math.sin(state.elapsed * 5) * 0.05;
    context.save();
    context.strokeStyle = 'rgba(242, 201, 76, 0.9)';
    context.lineWidth = 3;
    context.setLineDash([10, 6]);
    context.beginPath();
    context.ellipse(hotspot.x, hotspot.y, hotspot.rx * pulse + 6, hotspot.ry * pulse + 6, 0, 0, Math.PI * 2);
    context.stroke();
    context.restore();
    const label = hotspot.label;
    context.font = `15px ${FONT_UI}`;
    const w = context.measureText(label).width + 20;
    const lx = Math.min(Math.max(pointer.x + 14, 8), FIELD.width - w - 8);
    const ly = Math.max(pointer.y - 34, 8);
    context.fillStyle = 'rgba(24, 15, 8, 0.92)';
    rr(context, lx, ly, w, 26, 6);
    context.fill();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 1;
    rr(context, lx, ly, w, 26, 6);
    context.stroke();
    text(label, lx + 10, ly + 18, 15, PALETTE.text, 'left', FONT_UI);
  }

  function drawNarration(state) {
    if (!state.narration) return;
    context.font = `20px ${FONT}`;
    const lines = wrapText(context, state.narration.text, 980);
    const h = 20 + lines.length * 28 + 18;
    context.fillStyle = 'rgba(24, 15, 8, 0.88)';
    rr(context, 140, 14, 1000, h, 10);
    context.fill();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 2;
    rr(context, 140, 14, 1000, h, 10);
    context.stroke();
    lines.forEach((lineText, i) => {
      text(lineText, 640, 14 + 34 + i * 28, 20, PALETTE.text, 'center', FONT);
    });
    text('click to continue', 640, 14 + h - 8, 12, PALETTE.muted, 'center', FONT_UI);
  }

  function drawSpeech(state) {
    if (!state.speech) return;
    const { speaker, text: speechText, x, y } = state.speech;
    context.font = `19px ${FONT}`;
    const lines = wrapText(context, speechText, 380);
    const w = 420;
    const h = 34 + lines.length * 26 + 16;
    const bx = Math.min(Math.max(x - w / 2, 12), FIELD.width - w - 12);
    const by = y - h - 18;
    context.fillStyle = PALETTE.parchment;
    rr(context, bx, by, w, h, 12);
    context.fill();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 2;
    rr(context, bx, by, w, h, 12);
    context.stroke();
    // Tail.
    context.fillStyle = PALETTE.parchment;
    context.beginPath();
    context.moveTo(x - 12, by + h - 2);
    context.lineTo(x + 12, by + h - 2);
    context.lineTo(x, y - 4);
    context.closePath();
    context.fill();
    text(speaker, bx + 16, by + 26, 15, '#7a4a2a', 'left', FONT_UI, 'bold');
    lines.forEach((lineText, i) => {
      text(lineText, bx + 16, by + 54 + i * 26, 19, PALETTE.ink, 'left', FONT);
    });
  }

  function drawTitle(state, best) {
    context.fillStyle = 'rgba(16, 10, 5, 0.55)';
    context.fillRect(0, 0, FIELD.width, 652);
    context.fillStyle = PALETTE.parchment;
    rr(context, 300, 92, 680, 440, 14);
    context.fill();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 3;
    rr(context, 300, 92, 680, 440, 14);
    context.stroke();
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 1;
    rr(context, 312, 104, 656, 416, 10);
    context.stroke();
    text('PIP AND THE', 640, 168, 24, '#7a4a2a', 'center', FONT, 'bold');
    text('Clockwork Attic', 640, 216, 52, PALETTE.ink, 'center', FONT, 'bold');
    context.fillStyle = PALETTE.brassDark;
    context.fillRect(520, 234, 240, 2);
    context.font = `19px ${FONT}`;
    const story = wrapText(context, 'Pip the inventor has until midnight to wake the brass music box — its mainspring is gone, and the winding key with it.', 580);
    story.forEach((lineText, i) => text(lineText, 640, 272 + i * 27, 19, PALETTE.ink, 'center', FONT));
    context.font = `17px ${FONT_UI}`;
    const how = [
      'Click things to look, take and use them.',
      'Find the winding key and a spare gear,',
      'then wind the music box before the clock strikes twelve.',
    ];
    how.forEach((lineText, i) => text(lineText, 640, 380 + i * 26, 17, '#5a4632', 'center', FONT_UI));
    if (best > 0) text(`Fewest clicks to fix it: ${best}`, 640, 466, 16, '#7a4a2a', 'center', FONT_UI);
    text('Click to start', 640, 506, 22, PALETTE.ink, 'center', FONT, 'bold');
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function drawWin(state, best) {
    context.fillStyle = 'rgba(16, 10, 5, 0.45)';
    context.fillRect(0, 0, FIELD.width, 652);
    context.fillStyle = PALETTE.parchment;
    rr(context, 330, 150, 620, 330, 14);
    context.fill();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 3;
    rr(context, 330, 150, 620, 330, 14);
    context.stroke();
    text('♪  ♫  ♪', 640, 208, 30, PALETTE.brassDark, 'center', FONT);
    text('The music box sings again!', 640, 262, 40, PALETTE.ink, 'center', FONT, 'bold');
    context.font = `19px ${FONT}`;
    const lines = wrapText(context, 'Pip turns the key, the gear catches, and the little brass cylinder plays its tune under the moon.', 520);
    lines.forEach((lineText, i) => text(lineText, 640, 302 + i * 27, 19, PALETTE.ink, 'center', FONT));
    text(`Fixed in ${state.winClicks} clicks · ${formatTime(state.winTime)}`, 640, 392, 19, '#7a4a2a', 'center', FONT_UI);
    if (best > 0) text(`Fewest clicks: ${best}`, 640, 424, 16, '#7a4a2a', 'center', FONT_UI);
    text('Click to play again', 640, 458, 20, PALETTE.ink, 'center', FONT, 'bold');
  }

  /** Paint one frame: the room, then the HUD or a panel for the screen. */
  function draw(state, screen, best, pointer) {
    const t = state.elapsed;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#14100b';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawWallAndFloor(t);
    drawWindow(t);
    drawShelves(state);
    drawClock(t);
    drawBench(state, t);
    drawRugAndCat(state, t);
    drawPip(state, t);
    drawKeyHook(state);
    drawLantern(t);
    drawDust(state, t);
    drawVignette();
    if (screen === SCREEN_TITLE) {
      drawInventory(state);
      drawTitle(state, best);
      return;
    }
    drawInventory(state);
    drawHover(state, pointer);
    drawNarration(state);
    drawSpeech(state);
    if (screen === SCREEN_WIN) drawWin(state, best);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}

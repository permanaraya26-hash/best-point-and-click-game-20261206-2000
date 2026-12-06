// Drawing only: the world's state in, pixels out. The 1280x720 playfield is scaled to fit
// the window and centred, the margin filled with the backdrop colour. Everything is painted
// with canvas shapes — no images, no fonts beyond the system stack: the night sky, the moon,
// three market stalls, the great lantern, Rara, Pak Darno, the sleeping cat, the drifting
// fireflies, the dialogue box, the inventory strip and the title and ending panels.

import {
  CLUES, FIELD, FONT, GREAT_LANTERN, HOTSPOTS, PALETTE, SUBTITLE, TITLE,
} from './config.js';
import { createRandom, randomRange } from './random.js';
import { PHASE_ENDING, PHASE_TITLE } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

/** Stars are fixed: one seeded generator, painted the same every run. */
const STARS = (() => {
  const rng = createRandom(20261206);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: rng() * FIELD.width, y: rng() * 300, r: 0.6 + rng() * 1.6, tw: rng() * Math.PI * 2 });
  }
  return stars;
})();

/** String-light bulbs hang between the stall awnings on a shallow sag. */
const BULBS = (() => {
  const rng = createRandom(77);
  const bulbs = [];
  for (let i = 0; i < 18; i += 1) {
    const t = i / 17;
    bulbs.push({ x: 120 + t * 1040, y: 268 + Math.sin(t * Math.PI) * 26 + rng() * 4 });
  }
  return bulbs;
})();

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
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

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / rect.width * canvas.width / view.scale - view.x / view.scale,
      y: (clientY - rect.top) / rect.height * canvas.height / view.scale - view.y / view.scale,
    };
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align = 'left', bold = false) {
    const key = `${size}:${bold ? 'b' : ''}`;
    if (!fonts.has(key)) fonts.set(key, `${bold ? '700 ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function drawSky(time) {
    const sky = context.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = sky;
    context.fillRect(0, 0, FIELD.width, FIELD.groundY);

    // The moon, high on the right, with a soft halo.
    const halo = context.createRadialGradient(1080, 110, 10, 1080, 110, 120);
    halo.addColorStop(0, 'rgba(246, 231, 193, 0.35)');
    halo.addColorStop(1, 'rgba(246, 231, 193, 0)');
    context.fillStyle = halo;
    context.fillRect(950, 0, 260, 240);
    context.fillStyle = PALETTE.moon;
    context.beginPath();
    context.arc(1080, 110, 42, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(190, 160, 110, 0.5)';
    context.beginPath();
    context.arc(1066, 98, 8, 0, Math.PI * 2);
    context.arc(1092, 122, 6, 0, Math.PI * 2);
    context.fill();

    // Stars twinkle slowly with the clock.
    for (const star of STARS) {
      const alpha = 0.45 + 0.45 * Math.sin(time * 0.7 + star.tw);
      context.fillStyle = `rgba(255, 247, 214, ${alpha.toFixed(3)})`;
      context.beginPath();
      context.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      context.fill();
    }

    // Rooftop silhouettes along the horizon.
    context.fillStyle = '#171029';
    context.beginPath();
    context.moveTo(0, FIELD.groundY);
    context.lineTo(0, 470);
    context.lineTo(90, 470);
    context.lineTo(110, 430);
    context.lineTo(150, 470);
    context.lineTo(300, 470);
    context.lineTo(320, 440);
    context.lineTo(360, 470);
    context.lineTo(1280, 470);
    context.lineTo(1280, FIELD.groundY);
    context.closePath();
    context.fill();
  }

  function drawGround() {
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = PALETTE.groundLine;
    context.fillRect(0, FIELD.groundY, FIELD.width, 3);
    // Cobbles: two staggered rows of soft stones.
    context.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let row = 0; row < 2; row += 1) {
      for (let i = 0; i < 16; i += 1) {
        const x = i * 84 + (row % 2) * 42;
        roundedRect(context, x + 6, 592 + row * 44, 66, 26, 10);
        context.fill();
      }
    }
  }

  function drawStringLights() {
    context.strokeStyle = 'rgba(20, 12, 40, 0.9)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(120, 268);
    for (const bulb of BULBS) context.lineTo(bulb.x, bulb.y);
    context.lineTo(1160, 268);
    context.stroke();
    for (const bulb of BULBS) {
      context.fillStyle = 'rgba(255, 217, 138, 0.25)';
      context.beginPath();
      context.arc(bulb.x, bulb.y + 8, 12, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#ffd98a';
      context.beginPath();
      context.arc(bulb.x, bulb.y + 8, 4.5, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawAwning(x, y, w, colors) {
    for (let i = 0; i < 8; i += 1) {
      context.fillStyle = colors[i % colors.length];
      context.fillRect(x + (i * w) / 8, y, w / 8, 34);
      context.beginPath();
      context.arc(x + ((i + 0.5) * w) / 8, y + 34, w / 16, 0, Math.PI);
      context.fill();
    }
  }

  function drawStall(x, w, awningColors, counterColor) {
    // Back wall and counter.
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(x, 340, w, 220);
    context.fillStyle = counterColor;
    context.fillRect(x - 8, 470, w + 16, 90);
    context.fillStyle = PALETTE.wood;
    context.fillRect(x - 8, 470, w + 16, 10);
    // Posts.
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(x + 6, 300, 10, 260);
    context.fillRect(x + w - 16, 300, 10, 260);
    drawAwning(x - 10, 300, w + 20, awningColors);
  }

  function drawSatayStall() {
    drawStall(60, 270, [PALETTE.stallRed, PALETTE.stallCream], '#7a5230');
    // Satay skewers fanned on the counter, smoke curling up.
    context.strokeStyle = '#d8c9a8';
    context.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      const sx = 110 + i * 34;
      context.beginPath();
      context.moveTo(sx, 470);
      context.lineTo(sx + 8, 440);
      context.stroke();
      context.fillStyle = '#b0703a';
      context.beginPath();
      context.arc(sx + 9, 438, 6, 0, Math.PI * 2);
      context.fill();
    }
    context.strokeStyle = 'rgba(220, 210, 190, 0.35)';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(210, 430);
    context.quadraticCurveTo(220, 400, 205, 375);
    context.quadraticCurveTo(195, 355, 208, 335);
    context.stroke();
    text('SATE', 305, 520, 22, PALETTE.stallCream, 'center', true);
  }

  function drawLanternStall(lit) {
    drawStall(460, 360, [PALETTE.stallTeal, PALETTE.stallGold], '#5a3a52');
    // Small paper lanterns strung under the awning.
    const cols = ['#e86a6a', '#e8a94c', '#7fb069', '#6a9fd8'];
    for (let i = 0; i < 6; i += 1) {
      const lx = 500 + i * 56;
      const ly = 348 + (i % 2) * 14;
      context.fillStyle = 'rgba(255, 180, 80, 0.2)';
      context.beginPath();
      context.arc(lx, ly + 12, 18, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = cols[i % cols.length];
      context.beginPath();
      context.ellipse(lx, ly + 12, 11, 14, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = 'rgba(0,0,0,0.25)';
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(lx - 8, ly + 4);
      context.lineTo(lx - 8, ly + 20);
      context.moveTo(lx + 8, ly + 4);
      context.lineTo(lx + 8, ly + 20);
      context.stroke();
    }
    text('LENTERA', 640, 420, 24, PALETTE.stallCream, 'center', true);
    if (lit) {
      context.fillStyle = 'rgba(255, 179, 71, 0.12)';
      context.beginPath();
      context.arc(640, 150, 130, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawToyStall() {
    drawStall(920, 310, [PALETTE.cloth, PALETTE.stallCream], '#4a3a5a');
    // Kites, tops and a wooden horse on the counter.
    context.fillStyle = '#e86a6a';
    context.beginPath();
    context.moveTo(960, 380);
    context.lineTo(990, 410);
    context.lineTo(960, 440);
    context.lineTo(930, 410);
    context.closePath();
    context.fill();
    context.strokeStyle = '#f7efdd';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(975, 425);
    context.lineTo(1000, 460);
    context.stroke();
    context.fillStyle = '#7fb069';
    context.beginPath();
    context.arc(1060, 445, 14, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#e8a94c';
    context.beginPath();
    context.arc(1130, 445, 12, 0, Math.PI * 2);
    context.fill();
    text('MAINAN', 1075, 400, 24, PALETTE.stallCream, 'center', true);
  }

  function drawGreatLantern(lit, time) {
    const { x, y, r } = GREAT_LANTERN;
    // It hangs from a bamboo arch over the middle stall.
    context.strokeStyle = PALETTE.wood;
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(470, 300);
    context.quadraticCurveTo(640, 60, 810, 300);
    context.stroke();
    context.strokeStyle = '#3a2c1e';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x, 96);
    context.lineTo(x, y - r);
    context.stroke();
    if (lit) {
      const glow = context.createRadialGradient(x, y, 10, x, y, r * 3.2);
      glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
      glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
      context.fillStyle = glow;
      context.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
    }
    const flicker = lit ? 0.9 + 0.1 * Math.sin(time * 5) : 0.55;
    context.fillStyle = lit ? `rgba(255, 200, 110, ${flicker})` : '#5a4a5a';
    context.beginPath();
    context.ellipse(x, y, r * 0.78, r, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = lit ? '#c97e2e' : '#3a2f45';
    context.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      context.beginPath();
      context.ellipse(x, y, (r * 0.78 * Math.abs(i)) / 2.4, r * 0.96, 0, -Math.PI / 2.4, Math.PI / 2.4);
      context.stroke();
    }
    context.fillStyle = PALETTE.stallGold;
    context.fillRect(x - 14, y - r - 8, 28, 10);
    context.fillRect(x - 14, y + r - 2, 28, 10);
    if (!lit) {
      text('?', x, y + 10, 34, '#8a7a9a', 'center', true);
    }
  }

  function drawDarno() {
    // Pak Darno: round, moustached, peci cap, apron over his shirt, fanning the satay.
    const x = 214;
    context.fillStyle = PALETTE.darnoSkin;
    context.beginPath();
    context.arc(x, 372, 26, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#1c1a24';
    context.beginPath();
    context.arc(x, 356, 26, Math.PI, 0);
    context.fill();
    context.fillRect(x - 26, 352, 52, 8);
    context.fillStyle = '#2a2118';
    context.fillRect(x - 14, 384, 28, 6);
    context.fillStyle = PALETTE.darnoShirt;
    roundedRect(context, x - 34, 400, 68, 110, 16);
    context.fill();
    context.fillStyle = '#f2d8a7';
    roundedRect(context, x - 26, 404, 52, 96, 10);
    context.fill();
    // Arms: one holds a woven fan.
    context.strokeStyle = PALETTE.darnoSkin;
    context.lineWidth = 10;
    context.beginPath();
    context.moveTo(x - 30, 420);
    context.lineTo(x - 58, 452);
    context.stroke();
    context.fillStyle = '#c9a86a';
    context.beginPath();
    context.ellipse(x - 62, 456, 16, 10, -0.5, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.darnoSkin;
    context.beginPath();
    context.moveTo(x + 30, 420);
    context.lineTo(x + 52, 452);
    context.stroke();
    context.fillStyle = PALETTE.darnoSkin;
    roundedRect(context, x - 30, 506, 24, 54, 8);
    context.fill();
    roundedRect(context, x + 6, 506, 24, 54, 8);
    context.fill();
  }

  function drawRara(won) {
    // Rara: the player character, kebaya dress, hair in a bun, standing mid-lane.
    const x = 430;
    const bob = won ? -6 : Math.sin(performance.now() / 500) * 1.5;
    context.fillStyle = PALETTE.raraSkin;
    context.beginPath();
    context.arc(x, 392 + bob, 22, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#241a2e';
    context.beginPath();
    context.arc(x, 380 + bob, 23, Math.PI, 0);
    context.fill();
    context.beginPath();
    context.arc(x + 20, 372 + bob, 8, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#e8a94c';
    context.beginPath();
    context.arc(x + 20, 372 + bob, 3, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.raraDress;
    context.beginPath();
    context.moveTo(x - 20, 414 + bob);
    context.lineTo(x + 20, 414 + bob);
    context.lineTo(x + 34, 500);
    context.lineTo(x - 34, 500);
    context.closePath();
    context.fill();
    context.fillStyle = '#f2d8a7';
    context.fillRect(x - 20, 414 + bob, 40, 6);
    // Arms: down while playing, raised in joy when the lantern is lit.
    context.strokeStyle = PALETTE.raraSkin;
    context.lineWidth = 9;
    if (won) {
      context.beginPath();
      context.moveTo(x - 18, 424 + bob);
      context.lineTo(x - 44, 380 + bob);
      context.moveTo(x + 18, 424 + bob);
      context.lineTo(x + 44, 380 + bob);
      context.stroke();
    } else {
      context.beginPath();
      context.moveTo(x - 18, 424 + bob);
      context.lineTo(x - 26, 470);
      context.moveTo(x + 18, 424 + bob);
      context.lineTo(x + 26, 470);
      context.stroke();
    }
    context.fillStyle = PALETTE.raraSkin;
    roundedRect(context, x - 26, 498, 20, 60, 8);
    context.fill();
    roundedRect(context, x + 6, 498, 20, 60, 8);
    context.fill();
  }

  function drawMat(keyFound) {
    // The woven mat by the lantern stall; lifted corner when the key is gone.
    context.fillStyle = '#a8824f';
    roundedRect(context, 520, 520, 150, 40, 6);
    context.fill();
    context.strokeStyle = '#7a5a2e';
    context.lineWidth = 2;
    for (let i = 1; i < 6; i += 1) {
      context.beginPath();
      context.moveTo(520 + i * 25, 522);
      context.lineTo(520 + i * 25, 558);
      context.stroke();
    }
    if (!keyFound) {
      context.fillStyle = '#ffd98a';
      context.beginPath();
      context.arc(655, 528, 5, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillStyle = '#7a5a2e';
      context.beginPath();
      context.moveTo(660, 520);
      context.lineTo(672, 508);
      context.lineTo(672, 522);
      context.closePath();
      context.fill();
    }
  }

  function drawChest(open) {
    // The lantern chest: iron-banded wood, brass padlock while shut.
    const x = 610;
    const y = 460;
    context.fillStyle = '#4a2f1d';
    roundedRect(context, x, y, 150, 100, 8);
    context.fill();
    context.fillStyle = '#6b4a2f';
    roundedRect(context, x, y, 150, 44, 8);
    context.fill();
    context.fillStyle = '#2a1a10';
    context.fillRect(x + 70, y, 10, 100);
    context.fillRect(x, y + 44, 150, 6);
    if (!open) {
      context.fillStyle = '#e8c25a';
      context.beginPath();
      context.arc(x + 75, y + 58, 12, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#4a2f1d';
      context.beginPath();
      context.arc(x + 75, y + 58, 5, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#e8c25a';
      context.lineWidth = 5;
      context.beginPath();
      context.arc(x + 75, y + 50, 10, Math.PI, 0);
      context.stroke();
    } else {
      context.fillStyle = '#1c1426';
      context.fillRect(x + 12, y - 26, 126, 30);
      context.fillStyle = '#f7efdd';
      context.fillRect(x + 60, y - 18, 30, 18);
      context.fillStyle = '#b03a3a';
      context.fillRect(x + 60, y - 18, 30, 5);
    }
  }

  function drawJar(taken) {
    if (taken) return;
    // The firefly jar on the toy stall counter, glowing softly.
    const x = 1055;
    const y = 420;
    context.fillStyle = 'rgba(255, 233, 138, 0.25)';
    context.beginPath();
    context.arc(x, y + 30, 34, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(200, 230, 255, 0.35)';
    roundedRect(context, x - 26, y, 52, 62, 10);
    context.fill();
    context.strokeStyle = 'rgba(247, 239, 221, 0.8)';
    context.lineWidth = 2;
    roundedRect(context, x - 26, y, 52, 62, 10);
    context.stroke();
    context.fillStyle = PALETTE.firefly;
    for (let i = 0; i < 4; i += 1) {
      context.beginPath();
      context.arc(x - 14 + i * 9, y + 18 + (i % 2) * 14, 3, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = '#8a6a3a';
    context.fillRect(x - 20, y - 6, 40, 8);
  }

  function drawCat(petted) {
    // Kucing asleep on the toy stall's edge, tail curled.
    const x = 1200;
    const y = 520;
    context.fillStyle = PALETTE.cat;
    context.beginPath();
    context.ellipse(x, y + 18, 46, 18, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x - 34, y + 6, 16, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(x - 46, y - 4);
    context.lineTo(x - 42, y - 16);
    context.lineTo(x - 36, y - 6);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(x - 26, y - 6);
    context.lineTo(x - 22, y - 18);
    context.lineTo(x - 16, y - 8);
    context.closePath();
    context.fill();
    context.strokeStyle = PALETTE.cat;
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(x + 40, y + 20);
    context.quadraticCurveTo(x + 62, y + 6, x + 54, y - 12);
    context.stroke();
    if (petted) {
      text('♥', x + 8, y - 8, 18, '#e86a6a', 'center', true);
    }
  }

  function drawFireflies(state) {
    for (const fly of state.fireflies) {
      const x = fly.x + Math.sin(fly.phase) * 18;
      const y = fly.y + Math.cos(fly.phase * 0.7) * 10;
      const glow = 0.35 + 0.4 * Math.abs(Math.sin(fly.phase * 2));
      context.fillStyle = `rgba(255, 233, 138, ${glow.toFixed(3)})`;
      context.beginPath();
      context.arc(x, y, 5, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#fff7d6';
      context.beginPath();
      context.arc(x, y, 2, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawHotspotMarks(state, focusIndex, hoverId, showAll) {
    const marks = HOTSPOTS.map((spot, index) => {
      const active = showAll || hoverId === spot.id || focusIndex === index;
      return { spot, index, active };
    });
    for (const { spot, active } of marks) {
      if (!active) continue;
      const pulse = 0.5 + 0.3 * Math.sin(state.time * 3);
      context.strokeStyle = `rgba(255, 217, 138, ${pulse.toFixed(3)})`;
      context.lineWidth = 3;
      context.setLineDash([8, 6]);
      roundedRect(context, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
      context.stroke();
      context.setLineDash([]);
      // A small dot marks the clickable centre.
      context.fillStyle = PALETTE.hotspotGlow;
      context.beginPath();
      context.arc(spot.x + spot.w / 2, spot.y + spot.h / 2, 4, 0, Math.PI * 2);
      context.fill();
    }
    // The focused or hovered hotspot names itself, above the scene.
    const focusSpot = HOTSPOTS[focusIndex];
    const hoverSpot = HOTSPOTS.find((spot) => spot.id === hoverId);
    const named = hoverSpot ?? focusSpot;
    if (named) {
      const label = named.label;
      context.font = `600 17px ${FONT}`;
      const width = context.measureText(label).width + 24;
      const lx = Math.max(8, Math.min(FIELD.width - width - 8, named.x + named.w / 2 - width / 2));
      const ly = Math.max(8, named.y - 40);
      context.fillStyle = 'rgba(23, 16, 41, 0.92)';
      roundedRect(context, lx, ly, width, 28, 8);
      context.fill();
      context.strokeStyle = PALETTE.panelEdge;
      context.lineWidth = 1;
      roundedRect(context, lx, ly, width, 28, 8);
      context.stroke();
      text(label, lx + width / 2, ly + 19, 17, PALETTE.text, 'center', true);
    }
  }

  function drawDialogue(state) {
    if (!state.dialogue) return;
    const box = { x: 40, y: 566, w: 1200, h: 82 };
    context.fillStyle = 'rgba(23, 16, 41, 0.94)';
    roundedRect(context, box.x, box.y, box.w, box.h, 12);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundedRect(context, box.x, box.y, box.w, box.h, 12);
    context.stroke();
    text(state.dialogue.speaker, box.x + 22, box.y + 28, 18, PALETTE.dialogueName, 'left', true);
    wrapText(state.dialogue.text, box.x + 22, box.y + 54, box.w - 44, 19, PALETTE.text);
    text('↵ continue', box.x + box.w - 18, box.y + 28, 14, PALETTE.muted, 'right');
  }

  function wrapText(value, x, y, maxWidth, size, color) {
    context.font = `${size}px ${FONT}`;
    const words = value.split(' ');
    let line = '';
    let lineY = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (context.measureText(test).width > maxWidth && line) {
        text(line, x, lineY, size, color);
        line = word;
        lineY += size + 5;
      } else {
        line = test;
      }
    }
    text(line, x, lineY, size, color);
  }

  function drawInventoryStrip(state, inventory) {
    const y = 656;
    context.fillStyle = 'rgba(23, 16, 41, 0.94)';
    roundedRect(context, 40, y, 1200, 56, 12);
    context.fill();
    context.strokeStyle = PALETTE.inventoryEdge;
    context.lineWidth = 1;
    roundedRect(context, 40, y, 1200, 56, 12);
    context.stroke();
    const items = inventory.list();
    for (let slot = 0; slot < 2; slot += 1) {
      const sx = 64 + slot * 68;
      const item = items[slot];
      const selected = item !== undefined && inventory.selected() === item.id;
      context.fillStyle = PALETTE.inventorySlot;
      roundedRect(context, sx, y + 6, 56, 44, 8);
      context.fill();
      context.strokeStyle = selected ? PALETTE.hotspotGlow : PALETTE.inventoryEdge;
      context.lineWidth = selected ? 3 : 1;
      roundedRect(context, sx, y + 6, 56, 44, 8);
      context.stroke();
      if (item) {
        drawItemIcon(item.id, sx + 28, y + 28);
        text(item.short, sx + 28, y + 48, 11, PALETTE.muted, 'center');
      } else {
        text('—', sx + 28, y + 34, 16, PALETTE.muted, 'center');
      }
    }
    text('INVENTORY', 208, y + 20, 13, PALETTE.muted, 'left', true);
    text('1 / 2 — keys to use an item', 208, y + 40, 13, PALETTE.muted, 'left');
    // Clues on the right of the strip.
    const found = state.cluesFound.size;
    text(`Clues ${found}/${CLUES.length}`, 1216, y + 22, 16, PALETTE.text, 'right', true);
    const clueNames = CLUES.map((clue) => (state.cluesFound.has(clue.id) ? '●' : '○')).join(' ');
    text(clueNames, 1216, y + 42, 14, PALETTE.hotspotGlow, 'right');
    text(`Clicks ${state.clicks}`, 1080, y + 22, 14, PALETTE.muted, 'right');
  }

  function drawItemIcon(id, cx, cy) {
    if (id === 'brassKey') {
      context.strokeStyle = '#e8c25a';
      context.lineWidth = 4;
      context.beginPath();
      context.arc(cx - 6, cy - 4, 7, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(cx + 1, cy - 4);
      context.lineTo(cx + 14, cy - 4);
      context.moveTo(cx + 10, cy - 4);
      context.lineTo(cx + 10, cy + 2);
      context.moveTo(cx + 14, cy - 4);
      context.lineTo(cx + 14, cy + 2);
      context.stroke();
    } else {
      context.fillStyle = 'rgba(200, 230, 255, 0.5)';
      roundedRect(context, cx - 10, cy - 12, 20, 24, 5);
      context.fill();
      context.fillStyle = PALETTE.firefly;
      context.beginPath();
      context.arc(cx - 3, cy - 2, 2.5, 0, Math.PI * 2);
      context.arc(cx + 4, cy + 4, 2.5, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawTitleScreen(best) {
    context.fillStyle = 'rgba(13, 10, 31, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text(TITLE, FIELD.width / 2, 250, 54, PALETTE.text, 'center', true);
    text(SUBTITLE, FIELD.width / 2, 292, 24, PALETTE.dialogueName, 'center');
    text('The great lantern of the night market has gone dark, one hour before the festival.', FIELD.width / 2, 340, 19, PALETTE.muted, 'center');
    text('Talk, search, and use what you carry to bring back her light.', FIELD.width / 2, 368, 19, PALETTE.muted, 'center');
    context.fillStyle = PALETTE.panelEdge;
    roundedRect(context, FIELD.width / 2 - 190, 410, 380, 56, 12);
    context.fill();
    text('Click or press Enter to begin', FIELD.width / 2, 446, 22, '#241a33', 'center', true);
    text('Mouse + keyboard · Tab moves between hotspots · Esc closes a line', FIELD.width / 2, 500, 15, PALETTE.muted, 'center');
    if (best > 0) text(`Fewest clicks to win: ${best}`, FIELD.width / 2, 530, 15, PALETTE.hotspotGlow, 'center');
  }

  function drawEndingScreen(state, best) {
    context.fillStyle = 'rgba(13, 10, 31, 0.62)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const panel = { x: 290, y: 150, w: 700, h: 380 };
    context.fillStyle = PALETTE.panel;
    roundedRect(context, panel.x, panel.y, panel.w, panel.h, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    roundedRect(context, panel.x, panel.y, panel.w, panel.h, 16);
    context.stroke();
    text('✦ THE FESTIVAL IS SAVED ✦', FIELD.width / 2, panel.y + 62, 32, PALETTE.hotspotGlow, 'center', true);
    text('The Lentera Agung burns gold again over the lane.', FIELD.width / 2, panel.y + 108, 19, PALETTE.text, 'center');
    text('Darno is already grilling the victory satay.', FIELD.width / 2, panel.y + 138, 19, PALETTE.text, 'center');
    text('Kucing slept through the whole thing.', FIELD.width / 2, panel.y + 168, 19, PALETTE.muted, 'center');
    text(`Clues found  ${state.cluesFound.size}/${CLUES.length}    ·    Clicks  ${state.clicks}`, FIELD.width / 2, panel.y + 224, 20, PALETTE.text, 'center', true);
    if (best > 0) text(`Fewest clicks to win: ${best}`, FIELD.width / 2, panel.y + 258, 16, PALETTE.hotspotGlow, 'center');
    text('Press R to play again', FIELD.width / 2, panel.y + 318, 18, PALETTE.muted, 'center');
  }

  function draw(world, screen, best, focusIndex, hoverId, showAllHotspots) {
    const state = world.state;
    const inventory = world.inventory;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(state.time);
    drawFireflies(state);
    drawStringLights();
    drawSatayStall();
    drawLanternStall(state.flags.lanternLit);
    drawToyStall();
    drawGreatLantern(state.flags.lanternLit, state.time);
    drawMat(state.flags.keyFound);
    drawChest(state.flags.chestOpen);
    drawJar(state.flags.jarFound);
    drawCat(state.flags.catPetted);
    drawDarno();
    drawRara(state.flags.lanternLit);
    drawHotspotMarks(state, focusIndex, hoverId, showAllHotspots);
    drawDialogue(state);
    // The inventory is hidden on the title screen, shown once play begins.
    if (screen !== SCREEN_TITLE) drawInventoryStrip(state, inventory);
    if (screen === SCREEN_TITLE) drawTitleScreen(best);
    if (screen === SCREEN_ENDING) drawEndingScreen(state, best);
  }

  return { draw, resize, toLogical, view };
}

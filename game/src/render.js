// render.js — the painted scene: one canvas, everything drawn in code.
// No images, no external art. The cottage interior at dusk, the window
// onto the sea and the night ship, Kirana and Pak Darmo as readable
// silhouettes, and the three hotspots glowing gold so they look usable.

import { HOTSPOTS, PEOPLE } from './world.js';

export const SCENE_W = 1280;
export const SCENE_H = 620;

// Deterministic scenery: stars and waves placed by a seeded random, so a
// screenshot taken with seed 1 always paints the same sky.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeScenery(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 46; i++) {
    stars.push({ x: 850 + rng() * 340, y: 78 + rng() * 105, r: 0.8 + rng() * 1.6, tw: rng() * Math.PI * 2 });
  }
  const waves = [];
  for (let i = 0; i < 9; i++) {
    waves.push({ x: 855 + rng() * 330, y: 215 + rng() * 62, len: 22 + rng() * 46, phase: rng() * Math.PI * 2 });
  }
  return { stars, waves };
}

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

function drawSkyAndSea(ctx, world, t, scenery) {
  // Dusk sky through the window glass.
  const sky = ctx.createLinearGradient(0, 75, 0, 290);
  sky.addColorStop(0, '#232347');
  sky.addColorStop(0.45, '#5a3a63');
  sky.addColorStop(0.8, '#c96a4a');
  sky.addColorStop(1, '#e8905a');
  ctx.fillStyle = sky;
  ctx.fillRect(850, 75, 340, 215);
  // Stars, twinkling on a fixed phase so screenshots are reproducible.
  for (const s of scenery.stars) {
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.7 + s.tw));
    ctx.fillStyle = '#ffeec2';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Storm clouds rolling in from the left of the window.
  ctx.fillStyle = 'rgba(38, 32, 66, 0.85)';
  ellipse(ctx, 905, 105, 70, 20);
  ellipse(ctx, 955, 92, 55, 16);
  ellipse(ctx, 1140, 118, 60, 17);
  // The sea.
  const sea = ctx.createLinearGradient(0, 195, 0, 290);
  sea.addColorStop(0, '#31465e');
  sea.addColorStop(1, '#1d2f45');
  ctx.fillStyle = sea;
  ctx.fillRect(850, 195, 340, 95);
  // Moonlit wave strokes.
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.35)';
  ctx.lineWidth = 2;
  for (const w of scenery.waves) {
    const bob = Math.sin(t * 0.9 + w.phase) * 2;
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + bob);
    ctx.quadraticCurveTo(w.x + w.len / 2, w.y + bob - 4, w.x + w.len, w.y + bob);
    ctx.stroke();
  }
  // The night ship, waiting for the light.
  ctx.fillStyle = '#14121f';
  ctx.beginPath();
  ctx.moveTo(955, 232);
  ctx.lineTo(955, 205);
  ctx.lineTo(1085, 205);
  ctx.lineTo(1095, 232);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1002, 182, 6, 24);
  ctx.fillRect(1042, 190, 5, 16);
  ctx.beginPath();
  ctx.moveTo(1008, 182);
  ctx.lineTo(1022, 196);
  ctx.lineTo(1008, 196);
  ctx.closePath();
  ctx.fill();
  // The ship answers the lantern: a bright flash from her mast.
  if (world.signalSent || world.won) {
    const flash = 0.65 + 0.35 * Math.sin(t * 6);
    ctx.save();
    ctx.globalAlpha = flash;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(1005, 178, 7, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(1005, 178, 2, 1005, 178, 42);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(1005, 178, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCabinet(ctx, world) {
  // Tall wooden cabinet, two doors, brass knobs, padlock while locked.
  ctx.fillStyle = '#4e3018';
  ctx.fillRect(55, 145, 210, 330);
  const wood = ctx.createLinearGradient(55, 0, 265, 0);
  wood.addColorStop(0, '#6d4426');
  wood.addColorStop(0.5, '#7d4f2c');
  wood.addColorStop(1, '#5e3a20');
  ctx.fillStyle = wood;
  ctx.fillRect(62, 152, 196, 316);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(62, 152, 196, 316);
  ctx.beginPath();
  ctx.moveTo(160, 152);
  ctx.lineTo(160, 468);
  ctx.stroke();
  // Door panels.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(74, 168, 74, 140);
  ctx.strokeRect(172, 168, 74, 140);
  ctx.strokeRect(74, 324, 74, 128);
  ctx.strokeRect(172, 324, 74, 128);
  // Brass knobs.
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(150, 312, 6, 0, Math.PI * 2);
  ctx.arc(170, 312, 6, 0, Math.PI * 2);
  ctx.fill();
  if (!world.cabinetUnlocked) {
    // Padlock.
    ctx.fillStyle = '#c9a227';
    rr(ctx, 148, 322, 24, 20, 4);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(160, 322, 9, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.arc(160, 332, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Open doors: dark inside, matches box glowing faintly.
    ctx.fillStyle = '#1c1108';
    ctx.fillRect(66, 156, 92, 308);
    ctx.fillStyle = '#c65b3f';
    rr(ctx, 88, 380, 48, 30, 4);
    ctx.fill();
    ctx.fillStyle = '#f5e9d0';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 112, 399);
    ctx.fillStyle = '#7d4f2c';
    ctx.beginPath();
    ctx.moveTo(66, 156);
    ctx.lineTo(40, 170);
    ctx.lineTo(40, 460);
    ctx.lineTo(66, 468);
    ctx.closePath();
    ctx.fill();
  }
}

function drawTableAndLantern(ctx, world, t) {
  // Wooden table.
  ctx.fillStyle = '#5e3a20';
  ctx.fillRect(330, 420, 370, 18);
  ctx.fillStyle = '#6d4426';
  ctx.fillRect(330, 420, 370, 8);
  ctx.fillRect(350, 438, 16, 122);
  ctx.fillRect(664, 438, 16, 122);
  ctx.fillStyle = '#7d4f2c';
  ctx.fillRect(330, 438, 370, 4);
  // A folded chart and a brass compass on the table.
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(620, 412);
  ctx.rotate(-0.06);
  ctx.fillRect(-42, -12, 84, 24);
  ctx.restore();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(590, 404);
  ctx.lineTo(640, 418);
  ctx.moveTo(596, 420);
  ctx.lineTo(636, 402);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(395, 410, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5e9d0';
  ctx.beginPath();
  ctx.arc(395, 410, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.moveTo(395, 410);
  ctx.lineTo(400, 404);
  ctx.stroke();

  // The oil lantern: brass base, glass chamber, cap, handle.
  const lx = 525;
  const flicker = world.lanternLit ? Math.sin(t * 9) * 1.5 : 0;
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(lx, 330, 26, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = '#2c1a0c';
  rr(ctx, lx - 34, 396, 68, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  rr(ctx, lx - 30, 388, 60, 12, 3);
  ctx.fill();
  // Glass chamber.
  ctx.fillStyle = world.lanternLit ? 'rgba(255, 214, 130, 0.92)' : 'rgba(190, 200, 205, 0.28)';
  ctx.beginPath();
  ctx.moveTo(lx - 26, 388);
  ctx.lineTo(lx - 18, 344);
  ctx.lineTo(lx + 18, 344);
  ctx.lineTo(lx + 26, 388);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Cap and wick.
  ctx.fillStyle = '#8a6d3b';
  rr(ctx, lx - 20, 336, 40, 10, 3);
  ctx.fill();
  if (world.lanternLit) {
    // Flame.
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath();
    ctx.moveTo(lx, 342 + flicker);
    ctx.quadraticCurveTo(lx - 9, 362, lx, 372);
    ctx.quadraticCurveTo(lx + 9, 362, lx, 342 + flicker);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(lx, 352 + flicker);
    ctx.quadraticCurveTo(lx - 4, 364, lx, 370);
    ctx.quadraticCurveTo(lx + 4, 364, lx, 352 + flicker);
    ctx.fill();
  } else if (world.lanternFilled) {
    // Oil glints at the bottom of the glass.
    ctx.fillStyle = 'rgba(212, 160, 60, 0.75)';
    ctx.beginPath();
    ctx.moveTo(lx - 24, 388);
    ctx.lineTo(lx - 21, 372);
    ctx.lineTo(lx + 21, 372);
    ctx.lineTo(lx + 24, 388);
    ctx.closePath();
    ctx.fill();
  }
}

function drawRadio(ctx, world, t) {
  // Small side table under the window.
  ctx.fillStyle = '#5e3a20';
  ctx.fillRect(890, 460, 180, 14);
  ctx.fillRect(906, 474, 14, 86);
  ctx.fillRect(1040, 474, 14, 86);
  // The old radio: wooden box, speaker grille, glowing dial, antenna.
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1010, 386);
  ctx.lineTo(1052, 322);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(1052, 320, 4, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createLinearGradient(905, 386, 905, 460);
  body.addColorStop(0, '#8a5a30');
  body.addColorStop(1, '#6d4426');
  ctx.fillStyle = body;
  rr(ctx, 905, 386, 150, 74, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  rr(ctx, 905, 386, 150, 74, 8);
  ctx.stroke();
  // Speaker grille.
  ctx.fillStyle = '#3a2412';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.beginPath();
      ctx.arc(922 + col * 11, 402 + row * 11, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Tuning dial: glows when the ship is being called.
  ctx.fillStyle = world.signalSent ? '#ffe9a8' : '#2c1a0c';
  ctx.beginPath();
  ctx.arc(1012, 412, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1012, 412, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = world.signalSent ? '#ffb84d' : '#c9a227';
  ctx.beginPath();
  ctx.moveTo(1012, 412);
  ctx.lineTo(1012 + 11 * Math.cos(-0.9), 412 + 11 * Math.sin(-0.9));
  ctx.stroke();
  // Two knobs.
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(985, 444, 6, 0, Math.PI * 2);
  ctx.arc(1038, 444, 6, 0, Math.PI * 2);
  ctx.fill();
  // A tiny red "on air" lamp while signalling.
  if (world.signalSent || world.won) {
    const blink = 0.5 + 0.5 * Math.sin(t * 5);
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.arc(1046, 398, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawKirana(ctx, world, t) {
  // Kirana, the young keeper: wide-brimmed hat, shawl, skirt, and the small
  // hand lantern she carries. She stands by the table, facing the lantern.
  const sway = Math.sin(t * 1.1) * 1.5;
  const x = 745 + sway;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, x, 566, 52, 8);
  // Skirt.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(x - 18, 420);
  ctx.lineTo(x + 18, 420);
  ctx.lineTo(x + 42, 560);
  ctx.lineTo(x - 42, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8c4636';
  ctx.beginPath();
  ctx.moveTo(x - 18, 420);
  ctx.lineTo(x + 18, 420);
  ctx.lineTo(x + 30, 560);
  ctx.lineTo(x - 30, 560);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(x - 14, 425);
  ctx.lineTo(x + 14, 425);
  ctx.lineTo(x + 20, 520);
  ctx.lineTo(x - 20, 520);
  ctx.closePath();
  ctx.fill();
  // Blouse and shawl.
  ctx.fillStyle = '#f0e6cf';
  rr(ctx, x - 22, 348, 44, 80, 12);
  ctx.fill();
  ctx.fillStyle = '#2e6b62';
  ctx.beginPath();
  ctx.moveTo(x - 24, 356);
  ctx.quadraticCurveTo(x, 330, x + 24, 356);
  ctx.lineTo(x + 16, 392);
  ctx.quadraticCurveTo(x, 376, x - 16, 392);
  ctx.closePath();
  ctx.fill();
  // Arm reaching toward the lantern, holding her small hand lantern.
  ctx.strokeStyle = '#f0e6cf';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 16, 372);
  ctx.quadraticCurveTo(x - 48, 392, x - 62, 428);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  rr(ctx, x - 76, 428, 26, 34, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 214, 130, 0.85)';
  rr(ctx, x - 72, 434, 18, 22, 3);
  ctx.fill();
  // Head and hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, 322, 21, 0, Math.PI * 2);
  ctx.fill();
  // Hair.
  ctx.fillStyle = '#2c1a0c';
  ctx.beginPath();
  ctx.arc(x, 316, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 21, 312, 8, 34);
  // Wide-brimmed keeper's hat.
  ctx.fillStyle = '#3d5a45';
  ellipse(ctx, x, 306, 40, 9);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 20, 306);
  ctx.quadraticCurveTo(x, 276, x + 20, 306);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(x - 20, 302, 40, 4);
}

function drawDarmo(ctx, world, t) {
  // Pak Darmo, the old fisherman, seated on a stool by the window:
  // flat cap, white beard, striped shirt, mending a net.
  const x = 1168;
  const bob = Math.sin(t * 0.8) * 1.2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, x, 566, 46, 8);
  // Stool.
  ctx.fillStyle = '#5e3a20';
  ctx.fillRect(x - 34, 520, 68, 10);
  ctx.fillRect(x - 28, 530, 10, 32);
  ctx.fillRect(x + 18, 530, 10, 32);
  // Legs, seated.
  ctx.fillStyle = '#4a3226';
  rr(ctx, x - 30, 470, 26, 56, 8);
  ctx.fill();
  rr(ctx, x + 4, 470, 26, 56, 8);
  ctx.fill();
  // Striped fisherman's shirt.
  ctx.fillStyle = '#e8e0cc';
  rr(ctx, x - 30, 408, 60, 70, 14);
  ctx.fill();
  ctx.fillStyle = '#31597a';
  for (let i = 0; i < 4; i++) ctx.fillRect(x - 30, 420 + i * 16, 60, 7);
  // Arms: one resting, one holding the net.
  ctx.strokeStyle = '#e8e0cc';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 24, 424);
  ctx.quadraticCurveTo(x - 44, 452, x - 38, 486);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 24, 424);
  ctx.quadraticCurveTo(x + 46, 448, x + 40, 478);
  ctx.stroke();
  // Net in his lap.
  ctx.strokeStyle = 'rgba(220, 200, 150, 0.9)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 34 + i * 16, 478);
    ctx.lineTo(x - 26 + i * 16, 512);
    ctx.stroke();
  }
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 36, 486 + i * 12);
    ctx.lineTo(x + 34, 486 + i * 12);
    ctx.stroke();
  }
  // Head, beard, cap.
  ctx.fillStyle = '#d9a06c';
  ctx.beginPath();
  ctx.arc(x, 388 + bob, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0e6cf';
  ctx.beginPath();
  ctx.moveTo(x - 20, 392 + bob);
  ctx.quadraticCurveTo(x, 428 + bob, x + 20, 392 + bob);
  ctx.quadraticCurveTo(x + 12, 402 + bob, x, 404 + bob);
  ctx.quadraticCurveTo(x - 12, 402 + bob, x - 20, 392 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d5a45';
  ctx.beginPath();
  ctx.arc(x, 376 + bob, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 24, 372 + bob, 48, 7);
  ctx.fillStyle = '#2c1a0c';
  ctx.beginPath();
  ctx.arc(x - 8, 386 + bob, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 8, 386 + bob, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawHotspotMarkers(ctx, world, t) {
  // Every hotspot carries a small golden shimmer so it reads as usable
  // even before the mouse reaches it; the hovered one gets a full outline
  // and a name tag.
  for (const hotspot of Object.values(HOTSPOTS)) {
    const cx = hotspot.x + hotspot.w / 2;
    const top = hotspot.y - 6;
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.2 + hotspot.x);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(cx, top, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = pulse * 0.5;
    ctx.beginPath();
    ctx.arc(cx, top, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (world.hovered === hotspot.id) {
      ctx.save();
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -t * 24;
      rr(ctx, hotspot.x - 6, hotspot.y - 6, hotspot.w + 12, hotspot.h + 12, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      // Name tag above the hotspot.
      ctx.font = 'bold 17px Georgia, serif';
      const label = hotspot.label;
      const w = ctx.measureText(label).width + 22;
      const tagX = Math.max(8, Math.min(SCENE_W - w - 8, cx - w / 2));
      const tagY = Math.max(8, hotspot.y - 42);
      ctx.fillStyle = 'rgba(20, 14, 8, 0.88)';
      rr(ctx, tagX, tagY, w, 28, 8);
      ctx.fill();
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 1.5;
      rr(ctx, tagX, tagY, w, 28, 8);
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.fillText(label, tagX + w / 2, tagY + 20);
      ctx.restore();
    }
  }
  // People get a name tag on hover too.
  for (const person of Object.values(PEOPLE)) {
    if (world.hovered === person.id) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 215, 106, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      rr(ctx, person.x - 6, person.y - 6, person.w + 12, person.h + 12, 14);
      ctx.stroke();
      ctx.font = 'bold 17px Georgia, serif';
      const w = ctx.measureText(person.label).width + 22;
      const tagX = Math.max(8, Math.min(SCENE_W - w - 8, person.x + person.w / 2 - w / 2));
      const tagY = Math.max(8, person.y - 42);
      ctx.fillStyle = 'rgba(20, 14, 8, 0.88)';
      rr(ctx, tagX, tagY, w, 28, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.fillText(person.label, tagX + w / 2, tagY + 20);
      ctx.restore();
    }
  }
}

function drawLight(ctx, world, t) {
  if (!world.lanternLit) {
    // Before the lantern burns, the cottage is dim: a cool dusk wash.
    ctx.fillStyle = 'rgba(24, 20, 52, 0.22)';
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    return;
  }
  // Warm light spills from the lantern across the whole room.
  const lx = 525;
  const ly = 360;
  const flicker = 1 + Math.sin(t * 9) * 0.03 + Math.sin(t * 23) * 0.02;
  const glow = ctx.createRadialGradient(lx, ly, 20, lx, ly, 520 * flicker);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
  glow.addColorStop(0.45, 'rgba(255, 170, 70, 0.22)');
  glow.addColorStop(1, 'rgba(255, 170, 70, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  // A beam of light escapes through the window toward the ship.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ffdf9e';
  ctx.beginPath();
  ctx.moveTo(880, 200);
  ctx.lineTo(1180, 150);
  ctx.lineTo(1180, 250);
  ctx.lineTo(880, 230);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The whole scene, in paint order.
export function renderScene(ctx, world, t, scenery) {
  // Back wall: warm wood panels.
  const wall = ctx.createLinearGradient(0, 0, 0, 440);
  wall.addColorStop(0, '#7a5238');
  wall.addColorStop(1, '#5e3a20');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, SCENE_W, 440);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= SCENE_W; x += 106) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 440);
    ctx.stroke();
  }
  // A framed chart of the cove and a hanging coil of rope for texture.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(300, 90, 120, 84);
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 5;
  ctx.strokeRect(300, 90, 120, 84);
  ctx.strokeStyle = '#31597a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(312, 158);
  ctx.quadraticCurveTo(350, 118, 408, 150);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(318, 130);
  ctx.quadraticCurveTo(360, 150, 402, 122);
  ctx.stroke();
  ctx.fillStyle = '#c65b3f';
  ctx.beginPath();
  ctx.arc(392, 128, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(700, 120, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(700, 120, 16, 0, Math.PI * 2);
  ctx.stroke();

  // Window frame and the world outside it.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(830, 55, 380, 255);
  drawSkyAndSea(ctx, world, t, scenery);
  ctx.fillStyle = '#4e3018';
  ctx.fillRect(1020, 75, 10, 215);
  ctx.fillRect(850, 178, 340, 10);
  ctx.fillStyle = '#6d4426';
  ctx.fillRect(824, 306, 392, 14);
  // Curtains.
  ctx.fillStyle = '#8c3a30';
  ctx.beginPath();
  ctx.moveTo(824, 48);
  ctx.lineTo(868, 48);
  ctx.lineTo(856, 320);
  ctx.lineTo(824, 320);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1216, 48);
  ctx.lineTo(1172, 48);
  ctx.lineTo(1184, 320);
  ctx.lineTo(1216, 320);
  ctx.closePath();
  ctx.fill();

  // Floor: planks and a woven rug.
  const floor = ctx.createLinearGradient(0, 440, 0, SCENE_H);
  floor.addColorStop(0, '#6b4426');
  floor.addColorStop(1, '#4a2c16');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 440, SCENE_W, 180);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 472; y < SCENE_H; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#a34a3a';
  rr(ctx, 430, 500, 420, 96, 10);
  ctx.fill();
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 2;
  rr(ctx, 446, 514, 388, 68, 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,220,192,0.6)';
  ctx.beginPath();
  ctx.moveTo(446, 548);
  ctx.lineTo(834, 548);
  ctx.stroke();

  drawCabinet(ctx, world);
  drawTableAndLantern(ctx, world, t);
  drawRadio(ctx, world, t);
  drawKirana(ctx, world, t);
  drawDarmo(ctx, world, t);
  drawHotspotMarkers(ctx, world, t);
  drawLight(ctx, world, t);

  // Vignette to hold the eye on the middle of the scene.
  const vig = ctx.createRadialGradient(640, 300, 260, 640, 310, 760);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);

  // Title, painted on the wall.
  ctx.fillStyle = 'rgba(245, 233, 208, 0.92)';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LENTERA TERAKHIR', 30, 52);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = 'rgba(245, 233, 208, 0.7)';
  ctx.fillText('The Last Lantern — a point-and-click tale', 32, 78);
}

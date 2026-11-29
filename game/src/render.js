// All of Lullock's art, drawn in code — no images, no files.
// One moonlit garden is painted once onto an offscreen disc; the dial
// shows it sliced into eight wedges, each turned out of place. Turn a
// wedge and its slice of the garden turns with it, until the moon, the
// owl, the pond and the willow join up again.

import { DIAL, FIELD, FONT, FONT_UI, PALETTE, STEP_ANGLE, WEDGES } from './config.js';
import { PHASE_BREATH, PHASE_NIGHT, PHASE_PLAY, PHASE_TITLE } from './world.js';

function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Paint the whole garden once, on a square canvas centred on the dial. */
function paintGarden() {
  const size = DIAL.radius * 2;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const R = DIAL.radius;

  // Night sky inside the dial.
  const sky = g.createRadialGradient(cx, cy - R * 0.4, R * 0.1, cx, cy, R);
  sky.addColorStop(0, PALETTE.skyMid);
  sky.addColorStop(0.7, PALETTE.skyTop);
  sky.addColorStop(1, '#141a30');
  g.fillStyle = sky;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();

  // Stars scattered across the disc.
  const rnd = lcg(20261129);
  g.fillStyle = PALETTE.star;
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * (R - 12);
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    const s = rnd() < 0.12 ? 2.2 : 1.2;
    g.globalAlpha = 0.35 + rnd() * 0.6;
    g.beginPath();
    g.arc(x, y, s, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;

  // The moon, upper right, with a soft halo.
  const mx = cx + R * 0.48;
  const my = cy - R * 0.52;
  const halo = g.createRadialGradient(mx, my, 10, mx, my, 86);
  halo.addColorStop(0, 'rgba(249, 242, 220, 0.55)');
  halo.addColorStop(1, 'rgba(249, 242, 220, 0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(mx, my, 86, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = PALETTE.moon;
  g.beginPath();
  g.arc(mx, my, 44, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(190, 175, 140, 0.5)';
  g.beginPath();
  g.arc(mx - 12, my - 8, 7, 0, Math.PI * 2);
  g.arc(mx + 14, my + 10, 5, 0, Math.PI * 2);
  g.arc(mx + 6, my - 16, 4, 0, Math.PI * 2);
  g.fill();

  // Far hill, then the near hill the pond sits in.
  g.fillStyle = PALETTE.hillFar;
  g.beginPath();
  g.moveTo(cx - R, cy + R * 0.28);
  g.quadraticCurveTo(cx - R * 0.3, cy - R * 0.05, cx + R * 0.2, cy + R * 0.22);
  g.quadraticCurveTo(cx + R * 0.7, cy + R * 0.38, cx + R, cy + R * 0.3);
  g.lineTo(cx + R, cy + R);
  g.lineTo(cx - R, cy + R);
  g.closePath();
  g.fill();
  g.fillStyle = PALETTE.hillNear;
  g.beginPath();
  g.moveTo(cx - R, cy + R * 0.55);
  g.quadraticCurveTo(cx - R * 0.4, cy + R * 0.3, cx + R * 0.1, cy + R * 0.5);
  g.quadraticCurveTo(cx + R * 0.6, cy + R * 0.66, cx + R, cy + R * 0.55);
  g.lineTo(cx + R, cy + R);
  g.lineTo(cx - R, cy + R);
  g.closePath();
  g.fill();

  // The pond, low centre, catching the moon.
  g.fillStyle = PALETTE.pond;
  g.beginPath();
  g.ellipse(cx + R * 0.05, cy + R * 0.62, R * 0.42, R * 0.16, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = PALETTE.pondGlow;
  g.globalAlpha = 0.5;
  g.beginPath();
  g.ellipse(cx + R * 0.32, cy + R * 0.6, R * 0.16, R * 0.045, 0, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;

  // Willow branches drooping from the upper left.
  g.strokeStyle = '#5d7050';
  g.lineWidth = 5;
  g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = cx - R * 0.62 + i * 26;
    g.beginPath();
    g.moveTo(bx, cy - R * 0.86 + i * 8);
    g.quadraticCurveTo(bx + 14, cy - R * 0.45, bx - 6, cy - R * 0.18 + i * 6);
    g.stroke();
  }

  // The owl asleep on its branch, lower left.
  const ox = cx - R * 0.52;
  const oy = cy + R * 0.18;
  g.strokeStyle = '#6b4a2f';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(ox - 42, oy + 34);
  g.quadraticCurveTo(ox, oy + 46, ox + 42, oy + 30);
  g.stroke();
  g.fillStyle = '#8a6a4d';
  g.beginPath();
  g.ellipse(ox, oy, 26, 32, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#a8845f';
  g.beginPath();
  g.ellipse(ox, oy - 26, 20, 18, 0, 0, Math.PI * 2);
  g.fill();
  // Closed eyes: two soft curves, nothing watchful.
  g.strokeStyle = '#3a2a1c';
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(ox - 8, oy - 28, 5, Math.PI * 0.15, Math.PI * 0.85);
  g.arc(ox + 8, oy - 28, 5, Math.PI * 0.15, Math.PI * 0.85);
  g.stroke();
  // Ear tufts and a folded wing.
  g.fillStyle = '#8a6a4d';
  g.beginPath();
  g.moveTo(ox - 18, oy - 38);
  g.lineTo(ox - 12, oy - 50);
  g.lineTo(ox - 4, oy - 40);
  g.closePath();
  g.moveTo(ox + 4, oy - 40);
  g.lineTo(ox + 12, oy - 50);
  g.lineTo(ox + 18, oy - 38);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(58, 42, 28, 0.55)';
  g.beginPath();
  g.ellipse(ox - 14, oy + 6, 9, 18, 0.25, 0, Math.PI * 2);
  g.fill();

  // A paper lantern glowing on the right bank.
  const lx = cx + R * 0.62;
  const ly = cy + R * 0.3;
  const glow = g.createRadialGradient(lx, ly, 4, lx, ly, 44);
  glow.addColorStop(0, 'rgba(244, 200, 130, 0.7)');
  glow.addColorStop(1, 'rgba(244, 200, 130, 0)');
  g.fillStyle = glow;
  g.beginPath();
  g.arc(lx, ly, 44, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#3a2a1c';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(lx, ly - 46);
  g.lineTo(lx, ly - 18);
  g.stroke();
  g.fillStyle = '#f4c882';
  g.beginPath();
  g.ellipse(lx, ly, 15, 19, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(58, 42, 28, 0.6)';
  g.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    g.beginPath();
    g.moveTo(lx - 14, ly + i * 8);
    g.lineTo(lx + 14, ly + i * 8);
    g.stroke();
  }

  // Fireflies drifting low over the grass.
  const frnd = lcg(77);
  for (let i = 0; i < 26; i++) {
    const a = frnd() * Math.PI * 2;
    const r = R * (0.55 + frnd() * 0.4);
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * 0.9 + R * 0.1;
    g.fillStyle = '#e8f0b8';
    g.globalAlpha = 0.5 + frnd() * 0.5;
    g.beginPath();
    g.arc(x, y, 2.4, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  return c;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const garden = paintGarden();
  const skyStars = [];
  const rnd = lcg(4242);
  for (let i = 0; i < 130; i++) {
    skyStars.push({ x: rnd() * FIELD.width, y: rnd() * FIELD.height, r: 0.6 + rnd() * 1.4, tw: rnd() * Math.PI * 2 });
  }

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = FIELD.width;
    canvas.height = FIELD.height;
    canvas.style.width = `${FIELD.width * scale}px`;
    canvas.style.height = `${FIELD.height * scale}px`;
    return scale;
  }
  fit();
  window.addEventListener('resize', fit);

  function text(str, x, y, font, color, align = 'center') {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawSky(state) {
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, '#10142a');
    grad.addColorStop(0.6, '#1b2340');
    grad.addColorStop(1, '#232a4a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const dimFactor = 1 - state.dim * 0.7;
    for (const s of skyStars) {
      ctx.globalAlpha = (0.25 + 0.45 * Math.abs(Math.sin(state.elapsed * 0.4 + s.tw))) * dimFactor;
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawDial(state) {
    const { x, y, radius } = DIAL;
    // Soft halo behind the dial.
    const halo = ctx.createRadialGradient(x, y, radius * 0.5, x, y, radius * 1.25);
    halo.addColorStop(0, 'rgba(180, 190, 230, 0.14)');
    halo.addColorStop(1, 'rgba(180, 190, 230, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.25, 0, Math.PI * 2);
    ctx.fill();

    for (const wedge of state.wedges) {
      const a0 = wedge.index * STEP_ANGLE;
      const a1 = a0 + STEP_ANGLE;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, radius, a0, a1);
      ctx.closePath();
      ctx.clip();
      ctx.translate(x, y);
      ctx.rotate(wedge.angle);
      ctx.drawImage(garden, -radius, -radius, radius * 2, radius * 2);
      ctx.restore();
      // Wedge seams and the settle glow.
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, radius, a0, a1);
      ctx.closePath();
      ctx.strokeStyle = wedge.settled
        ? 'rgba(216, 230, 200, 0.55)'
        : PALETTE.wedgeLine;
      ctx.lineWidth = wedge.settled ? 2 : 1;
      ctx.stroke();
      if (wedge.settled && state.settlePulse > 0 && wedge.index === state.selected) {
        ctx.globalAlpha = state.settlePulse * 0.25;
        ctx.fillStyle = PALETTE.settleGlow;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // Rim ring and the chosen wedge's soft arc.
    ctx.beginPath();
    ctx.arc(x, y, radius + 1, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(233, 228, 216, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (state.phase === PHASE_PLAY) {
      const sel = state.wedges[state.selected];
      if (sel && !sel.settled) {
        ctx.beginPath();
        ctx.arc(x, y, radius + 7, sel.index * STEP_ANGLE + 0.06, (sel.index + 1) * STEP_ANGLE - 0.06);
        ctx.strokeStyle = PALETTE.selectGlow;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }

    // The hub: a small sleeping moon face at the dial's heart.
    ctx.beginPath();
    ctx.arc(x, y, DIAL.inner, 0, Math.PI * 2);
    ctx.fillStyle = '#20264a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(233, 228, 216, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(x, y - 6, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a7a55';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 9, y - 8, 4, Math.PI * 0.15, Math.PI * 0.85);
    ctx.arc(x + 9, y - 8, 4, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y + 4, 4, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();

    // Eight small moons around the rim: one lights up per settled wedge.
    for (let i = 0; i < WEDGES; i++) {
      const a = i * STEP_ANGLE + STEP_ANGLE / 2 - Math.PI / 2;
      const px = x + Math.cos(a) * (radius + 26);
      const py = y + Math.sin(a) * (radius + 26);
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fillStyle = state.wedges[i] && state.wedges[i].settled ? PALETTE.moon : 'rgba(233, 228, 216, 0.18)';
      ctx.fill();
    }
  }

  function drawDim(state) {
    if (state.dim <= 0) return;
    ctx.fillStyle = PALETTE.dim;
    ctx.globalAlpha = state.dim;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.globalAlpha = 1;
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(6, 10, 24, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('Lullock', FIELD.width / 2, 76, `64px ${FONT}`, PALETTE.text);
    text('the bedtime puzzle that dims you to sleep', FIELD.width / 2, 122, `italic 21px ${FONT}`, PALETTE.muted);
    text('Turn each slice of the garden until the picture joins up.', FIELD.width / 2, 664, `17px ${FONT_UI}`, PALETTE.text);
    text('Click a slice to choose it, then turn it gently with ← → or a slow drag · Enter to begin', FIELD.width / 2, 692, `15px ${FONT_UI}`, PALETTE.muted);
  }

  function drawPlayHud(state) {
    const remaining = WEDGES - state.settledCount;
    const line =
      remaining === WEDGES
        ? 'the garden is scattered — turn a slice until it joins'
        : remaining === 1
          ? 'one slice left, and the night is nearly here'
          : `${remaining} slices still turning — no hurry`;
    text(line, FIELD.width / 2, 52, `italic 20px ${FONT}`, PALETTE.text);
    text('click a slice · ← → turn it gently · M sound · R begin again', FIELD.width / 2, 700, `14px ${FONT_UI}`, PALETTE.faint);
  }

  function drawBreath(state) {
    ctx.fillStyle = '#05070f';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const min = 72;
    const max = 168;
    const eased = state.breathPhase === 'in' ? state.breathProgress : 1 - state.breathProgress;
    const r = min + (max - min) * (0.5 - 0.5 * Math.cos(Math.PI * eased));
    const glow = ctx.createRadialGradient(640, 330, 10, 640, 330, r + 60);
    glow.addColorStop(0, 'rgba(205, 215, 238, 0.28)');
    glow.addColorStop(1, 'rgba(205, 215, 238, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(640, 330, r + 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(640, 330, r, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.breathCircle;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(640, 330, r * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(205, 215, 238, 0.10)';
    ctx.fill();
    text('the garden is asleep', 640, 120, `italic 26px ${FONT}`, PALETTE.text);
    text(state.breathPhase === 'in' ? 'breathe in…' : 'breathe out…', 640, 330, `30px ${FONT}`, PALETTE.text);
    text('slow breaths, in through the nose, out through the mouth', 640, 560, `16px ${FONT_UI}`, PALETTE.muted);
    text(`breath ${Math.min(state.breathCount + 1, 3)} of 3`, 640, 592, `14px ${FONT_UI}`, PALETTE.faint);
  }

  function drawNight(state) {
    ctx.fillStyle = '#04060d';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(state.elapsed * 0.5);
    ctx.fillStyle = PALETTE.star;
    for (const s of skyStars.slice(0, 40)) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    text('goodnight.', 640, 330, `54px ${FONT}`, PALETTE.text);
    text('the garden will keep your place till tomorrow', 640, 392, `italic 20px ${FONT}`, PALETTE.muted);
    text('press R to begin again', 640, 560, `15px ${FONT_UI}`, PALETTE.faint);
  }

  function draw(state) {
    if (state.phase === PHASE_BREATH) {
      drawBreath(state);
      return;
    }
    if (state.phase === PHASE_NIGHT) {
      drawNight(state);
      return;
    }
    drawSky(state);
    drawDial(state);
    drawDim(state);
    if (state.phase === PHASE_TITLE) drawTitle(state);
    else if (state.phase === PHASE_PLAY) drawPlayHud(state);
  }

  return { draw, fit };
}

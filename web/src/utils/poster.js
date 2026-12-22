// 1080 x 1350 festival poster, canvas par banta hai (har phone/computer par same dikhta hai)
import '@fontsource/playfair-display/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import logoUrl from '../assets/logo.png';

export const W = 1080;
export const H = 1350;
const GOLD = '#f3d58a';
const CREAM = '#fff8e7';
const TAU = Math.PI * 2;

const BACKGROUNDS = {
  newyear: ['#2b2475', '#0b0a26'], sankranti: ['#0f5f8f', '#06223a'], republic: ['#16345f', '#07132a'],
  shivratri: ['#1b2a63', '#060a1f'], holi: ['#7b1f78', '#240a34'], gudipadwa: ['#7a3d0c', '#2a1304'],
  eid: ['#0b5e4a', '#032219'], independence: ['#14452f', '#05180f'], rakhi: ['#8c1550', '#33061d'],
  janmashtami: ['#123f7a', '#05152e'], ganesh: ['#9c2f0b', '#360d03'], navratri: ['#8a0f3c', '#2e0414'],
  dussehra: ['#7d2408', '#2a0a02'], diwali: ['#57125f', '#1a0420'], christmas: ['#7c1017', '#24040a'],
};

const path = (ctx, draw, { fill, stroke, width = 8 } = {}) => {
  ctx.beginPath();
  draw();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
};
const dot = (ctx, x, y, r, fill = GOLD) => path(ctx, () => ctx.arc(x, y, r, 0, TAU), { fill });
const line = (ctx, points, width = 10, stroke = GOLD) => path(ctx, () => points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))), { stroke, width });

const petals = (ctx, x, y, count, length, breadth, fill) => {
  for (let i = 0; i < count; i++) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i * TAU) / count);
    path(ctx, () => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(breadth, -length / 2, 0, -length); ctx.quadraticCurveTo(-breadth, -length / 2, 0, 0); }, { fill });
    ctx.restore();
  }
};

const burst = (ctx, x, y, r, color) => {
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    line(ctx, [[x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 5, color);
    dot(ctx, x + Math.cos(a) * (r + 18), y + Math.sin(a) * (r + 18), 5, color);
  }
};

const diya = (ctx, x, y, s) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const glow = ctx.createRadialGradient(0, -70, 5, 0, -70, 130);
  glow.addColorStop(0, 'rgba(255,200,80,.65)'); glow.addColorStop(1, 'rgba(255,200,80,0)');
  dot(ctx, 0, -70, 130, glow);
  path(ctx, () => { ctx.moveTo(0, -150); ctx.bezierCurveTo(48, -90, 40, -40, 0, -35); ctx.bezierCurveTo(-40, -40, -48, -90, 0, -150); }, { fill: '#ffb52e' });
  path(ctx, () => { ctx.moveTo(0, -105); ctx.bezierCurveTo(20, -75, 17, -50, 0, -45); ctx.bezierCurveTo(-17, -50, -20, -75, 0, -105); }, { fill: CREAM });
  path(ctx, () => { ctx.moveTo(-150, -15); ctx.quadraticCurveTo(0, 25, 150, -15); ctx.bezierCurveTo(120, 100, -120, 100, -150, -15); }, { fill: GOLD });
  for (let i = -3; i <= 3; i++) dot(ctx, i * 30, 40 - Math.abs(i) * 4, 8, '#8a3b0c');
  ctx.restore();
};

const crescent = (ctx, x, y, r, background) => { dot(ctx, x, y, r); dot(ctx, x + r * 0.45, y - r * 0.2, r * 0.85, background); };
const star = (ctx, x, y, r, fill = GOLD) => path(ctx, () => {
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
}, { fill });

const kite = (ctx, x, y, s, a, b) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.3);
  path(ctx, () => { ctx.moveTo(0, -130); ctx.lineTo(100, 0); ctx.lineTo(0, 130); ctx.closePath(); }, { fill: a });
  path(ctx, () => { ctx.moveTo(0, -130); ctx.lineTo(-100, 0); ctx.lineTo(0, 130); ctx.closePath(); }, { fill: b });
  line(ctx, [[0, -130], [0, 130]], 5, CREAM);
  path(ctx, () => { ctx.moveTo(-100, 0); ctx.quadraticCurveTo(0, -70, 100, 0); }, { stroke: CREAM, width: 5 });
  path(ctx, () => { ctx.moveTo(0, 130); ctx.bezierCurveTo(-50, 170, 40, 190, -20, 235); }, { stroke: GOLD, width: 4 });
  ctx.restore();
};

const chakra = (ctx, x, y) => {
  for (const [r, color] of [[165, '#ff9933'], [145, CREAM], [125, '#2e9e4f']]) path(ctx, () => ctx.arc(x, y, r, 0, TAU), { stroke: color, width: 14 });
  path(ctx, () => ctx.arc(x, y, 98, 0, TAU), { stroke: GOLD, width: 9 });
  for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24; line(ctx, [[x, y], [x + Math.cos(a) * 95, y + Math.sin(a) * 95]], 4); }
  dot(ctx, x, y, 20);
};

// Har festival ka centre design (centre 540, 500)
const ART = {
  diwali: (ctx) => { burst(ctx, 330, 400, 80, '#ff8fb1'); burst(ctx, 760, 420, 70, '#8fd8ff'); diya(ctx, 540, 560, 1.15); diya(ctx, 285, 600, 0.55); diya(ctx, 795, 600, 0.55); },
  newyear: (ctx) => { burst(ctx, 540, 470, 140, GOLD); burst(ctx, 310, 420, 75, '#ff8fb1'); burst(ctx, 780, 560, 85, '#8fd8ff'); star(ctx, 540, 470, 40, CREAM); },
  sankranti: (ctx) => { dot(ctx, 540, 500, 150, 'rgba(255,196,61,.55)'); kite(ctx, 540, 450, 1.1, '#ff7a45', '#ffd23f'); kite(ctx, 300, 520, 0.6, '#2ec4b6', '#e8f9f7'); kite(ctx, 790, 420, 0.55, '#ef476f', '#ffc6d3'); },
  republic: (ctx) => chakra(ctx, 540, 500),
  independence: (ctx) => { chakra(ctx, 540, 500); kite(ctx, 265, 430, 0.5, '#ff9933', CREAM); kite(ctx, 815, 560, 0.5, '#2e9e4f', CREAM); },
  shivratri: (ctx, bg) => {
    line(ctx, [[540, 350], [540, 660]], 18);
    path(ctx, () => { ctx.moveTo(430, 360); ctx.bezierCurveTo(420, 500, 660, 500, 650, 360); }, { stroke: GOLD, width: 18 });
    for (const [x, y] of [[430, 360], [650, 360], [540, 350]]) path(ctx, () => { ctx.moveTo(x - 22, y + 8); ctx.lineTo(x, y - 55); ctx.lineTo(x + 22, y + 8); ctx.closePath(); }, { fill: GOLD });
    line(ctx, [[495, 520], [585, 520]], 14);
    crescent(ctx, 330, 420, 62, bg);
  },
  holi: (ctx) => {
    for (const [x, y, r, c] of [[430, 440, 120, '#ffd23f'], [650, 440, 115, '#2ec4b6'], [540, 580, 125, '#ff4d8d'], [320, 580, 55, '#7b61ff'], [775, 580, 60, '#ff7a45']]) {
      ctx.globalAlpha = 0.85; dot(ctx, x, y, r, c);
      for (let i = 0; i < 9; i++) { const a = (i * TAU) / 9 + x; dot(ctx, x + Math.cos(a) * (r + 22), y + Math.sin(a) * (r + 22), 7 + (i % 3) * 6, c); }
    }
    ctx.globalAlpha = 1;
  },
  gudipadwa: (ctx) => {
    line(ctx, [[540, 370], [540, 670]], 16, '#c98a3a');
    path(ctx, () => { ctx.moveTo(548, 400); ctx.quadraticCurveTo(720, 430, 690, 600); ctx.lineTo(600, 570); ctx.lineTo(548, 610); ctx.closePath(); }, { fill: '#e8456b' });
    path(ctx, () => { ctx.moveTo(490, 335); ctx.bezierCurveTo(460, 420, 620, 420, 590, 335); ctx.closePath(); }, { fill: GOLD });
    petals(ctx, 540, 415, 8, 70, 30, '#4caf50');
    for (let i = 0; i < 9; i++) dot(ctx, 470 - Math.sin(i / 2) * 25, 420 + i * 24, 15, i % 2 ? '#ffb52e' : CREAM);
  },
  eid: (ctx, bg) => {
    crescent(ctx, 540, 440, 130, bg); star(ctx, 665, 385, 42);
    path(ctx, () => { ctx.moveTo(420, 660); ctx.lineTo(420, 610); ctx.bezierCurveTo(440, 530, 640, 530, 660, 610); ctx.lineTo(660, 660); ctx.closePath(); }, { fill: GOLD });
    for (const x of [340, 740]) { line(ctx, [[x, 660], [x, 520]], 26); dot(ctx, x, 505, 24); }
    line(ctx, [[300, 662], [780, 662]], 10);
  },
  rakhi: (ctx) => {
    for (const dir of [-1, 1]) {
      path(ctx, () => { ctx.moveTo(540, 500); ctx.bezierCurveTo(540 + dir * 140, 420, 540 + dir * 210, 580, 540 + dir * 330, 500); }, { stroke: '#ff6b6b', width: 14 });
      for (let i = 0; i < 3; i++) dot(ctx, 540 + dir * (225 + i * 42), 525 - i * 14, 14);
    }
    petals(ctx, 540, 500, 16, 150, 34, GOLD); petals(ctx, 540, 500, 10, 100, 34, '#ff7aa8'); dot(ctx, 540, 500, 45, CREAM); dot(ctx, 540, 500, 22, '#c2185b');
  },
  janmashtami: (ctx) => {
    path(ctx, () => { ctx.moveTo(520, 660); ctx.quadraticCurveTo(540, 520, 545, 430); }, { stroke: GOLD, width: 8 });
    for (const [rx, ry, c] of [[115, 165, '#2e9e4f'], [85, 120, GOLD], [60, 85, '#1fa3c4'], [34, 50, '#1b2a8a']]) path(ctx, () => ctx.ellipse(545, 450 + (165 - ry) * 0.25, rx, ry, 0, 0, TAU), { fill: c });
    ctx.save(); ctx.translate(540, 590); ctx.rotate(-0.22);
    path(ctx, () => ctx.roundRect(-260, -20, 520, 40, 20), { fill: '#d9a35b' });
    for (let i = 0; i < 6; i++) dot(ctx, -40 + i * 45, 0, 9, '#4a2a0a');
    ctx.restore();
  },
  ganesh: (ctx) => {
    petals(ctx, 540, 600, 14, 150, 45, 'rgba(255,122,168,.85)');
    path(ctx, () => { ctx.moveTo(540, 340); ctx.bezierCurveTo(590, 420, 700, 450, 690, 560); ctx.bezierCurveTo(680, 660, 400, 660, 390, 560); ctx.bezierCurveTo(380, 450, 490, 420, 540, 340); }, { fill: CREAM, stroke: GOLD, width: 10 });
    for (const x of [-95, -48, 0, 48, 95]) path(ctx, () => { ctx.moveTo(540, 355); ctx.quadraticCurveTo(540 + x * 1.5, 480, 540 + x, 625); }, { stroke: '#d9a441', width: 6 });
  },
  navratri: (ctx) => {
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.translate(540, 480); ctx.rotate(dir * 0.75);
      path(ctx, () => ctx.roundRect(-18, -210, 36, 420, 18), { fill: GOLD });
      for (let i = -3; i <= 3; i++) line(ctx, [[-18, i * 52 - 12], [18, i * 52 + 12]], 12, i % 2 ? '#ff4d8d' : '#2ec4b6');
      dot(ctx, 0, 225, 24, '#ff4d8d');
      ctx.restore();
    }
    diya(ctx, 540, 610, 0.65);
  },
  dussehra: (ctx) => {
    path(ctx, () => { ctx.moveTo(430, 320); ctx.quadraticCurveTo(760, 500, 430, 680); }, { stroke: GOLD, width: 24 });
    line(ctx, [[430, 320], [380, 500], [430, 680]], 5, CREAM);
    line(ctx, [[340, 500], [740, 500]], 14, CREAM);
    path(ctx, () => { ctx.moveTo(790, 500); ctx.lineTo(720, 462); ctx.lineTo(720, 538); ctx.closePath(); }, { fill: GOLD });
    for (const x of [340, 380]) line(ctx, [[x - 35, 462], [x + 5, 500], [x - 35, 538]], 12, '#ff7a45');
  },
  christmas: (ctx) => {
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(515, 620, 50, 55);
    for (const [top, bottom, half] of [[360, 480, 100], [420, 560, 135], [490, 635, 170]]) path(ctx, () => { ctx.moveTo(540, top); ctx.lineTo(540 + half, bottom); ctx.lineTo(540 - half, bottom); ctx.closePath(); }, { fill: '#1f8a4c', stroke: GOLD, width: 5 });
    star(ctx, 540, 350, 44);
    for (const [x, y, c] of [[505, 455, '#ff5252'], [585, 530, GOLD], [470, 545, '#8fd8ff'], [540, 600, '#ff8fb1'], [635, 615, CREAM], [430, 610, GOLD]]) dot(ctx, x, y, 14, c);
    for (let i = 0; i < 26; i++) dot(ctx, 130 + ((i * 337) % 820), 320 + ((i * 191) % 360), 3 + (i % 3), 'rgba(255,255,255,.75)');
  },
};

const wrap = (ctx, text, maxWidth) => {
  const lines = [];
  for (const paragraph of String(text).split('\n')) {
    let current = '';
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = current ? `${current} ${word}` : word;
      if (current && ctx.measureText(next).width > maxWidth) { lines.push(current); current = word; }
      else current = next;
    }
    if (current) lines.push(current);
  }
  return lines;
};

// Text ko box mein fit karne ke liye size ghatate jao
const fit = (ctx, text, font, size, min, maxWidth, maxLines) => {
  let lines;
  for (; ; size -= 2) {
    ctx.font = font(size);
    lines = wrap(ctx, text, maxWidth);
    if (size <= min || (lines.length <= maxLines && lines.every(l => ctx.measureText(l).width <= maxWidth))) break;
  }
  return { lines: lines.slice(0, maxLines), size };
};

const loadImage = (src) => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = src;
});

export async function drawPoster(canvas, { templateKey, title, message, contact }) {
  const [logo] = await Promise.all([
    loadImage(logoUrl),
    document.fonts.load('700 90px "Playfair Display"'),
    document.fonts.load('400 34px Inter'),
    document.fonts.load('600 34px Inter'),
  ]);
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const [light, dark] = BACKGROUNDS[templateKey] || ['#7a0007', '#240002'];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  const background = ctx.createRadialGradient(W / 2, 500, 40, W / 2, 620, 950);
  background.addColorStop(0, light); background.addColorStop(1, dark);
  ctx.fillStyle = background; ctx.fillRect(0, 0, W, H);

  // Halka mandala peeche
  ctx.save(); ctx.globalAlpha = 0.07;
  petals(ctx, W / 2, 500, 36, 470, 46, GOLD);
  for (const r of [230, 300, 390]) path(ctx, () => ctx.arc(W / 2, 500, r, 0, TAU), { stroke: CREAM, width: 3 });
  ctx.restore();

  // Double gold border aur corners
  path(ctx, () => ctx.rect(32, 32, W - 64, H - 64), { stroke: GOLD, width: 4 });
  path(ctx, () => ctx.rect(48, 48, W - 96, H - 96), { stroke: 'rgba(243,213,138,.5)', width: 1.5 });
  for (const [x, y] of [[48, 48], [W - 48, 48], [48, H - 48], [W - 48, H - 48]]) {
    ctx.save(); ctx.beginPath(); ctx.rect(48, 48, W - 96, H - 96); ctx.clip();
    petals(ctx, x, y, 16, 92, 17, 'rgba(243,213,138,.75)'); dot(ctx, x, y, 24, dark); dot(ctx, x, y, 12);
    ctx.restore();
  }

  // Logo (sirf gol hissa)
  const size = 210, cx = W / 2, cy = 188;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, size / 2, 0, TAU); ctx.clip();
  const scale = logo.width / 1254;
  ctx.drawImage(logo, 28 * scale, 35 * scale, 1182 * scale, 1182 * scale, cx - size / 2, cy - size / 2, size, size);
  ctx.restore();
  path(ctx, () => ctx.arc(cx, cy, size / 2 + 6, 0, TAU), { stroke: GOLD, width: 5 });

  ctx.save(); ctx.translate(540, 525); ctx.scale(0.9, 0.9); ctx.translate(-540, -500);
  (ART[templateKey] || ((c) => burst(c, 540, 490, 140, GOLD)))(ctx, light); ctx.restore();

  // Title aur message, beech ki jagah mein centre
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const titleFont = (s) => `700 ${s}px "Playfair Display", Georgia, serif`;
  const bodyFont = (s) => `400 ${s}px Inter, Arial, sans-serif`;
  const heading = fit(ctx, title, titleFont, 92, 48, 880, 2);
  const body = fit(ctx, message, bodyFont, 36, 22, 820, 4);
  const headingHeight = heading.lines.length * heading.size * 1.18;
  const bodyHeight = body.lines.length * body.size * 1.55;
  let y = 946 - (headingHeight + 72 + bodyHeight) / 2;

  ctx.font = titleFont(heading.size); ctx.fillStyle = GOLD;
  heading.lines.forEach((l) => { ctx.fillText(l, W / 2, y + (heading.size * 1.18) / 2); y += heading.size * 1.18; });
  line(ctx, [[390, y + 36], [505, y + 36]], 2); line(ctx, [[575, y + 36], [690, y + 36]], 2);
  star(ctx, W / 2, y + 36, 15);
  y += 72;
  ctx.font = bodyFont(body.size); ctx.fillStyle = CREAM;
  body.lines.forEach((l) => { ctx.fillText(l, W / 2, y + (body.size * 1.55) / 2); y += body.size * 1.55; });

  // Branding
  line(ctx, [[180, 1168], [900, 1168]], 1.5, 'rgba(243,213,138,.6)');
  ctx.fillStyle = CREAM; ctx.letterSpacing = '6px';
  ctx.font = '600 34px Inter, Arial, sans-serif'; ctx.fillText('ANTIA INTERIOR STUDIOS', W / 2, 1210);
  ctx.letterSpacing = '2px'; ctx.fillStyle = GOLD;
  ctx.font = '400 25px Inter, Arial, sans-serif'; ctx.fillText('Premium Doors & Windows', W / 2, 1251);
  ctx.letterSpacing = '0px';
  if (contact?.trim()) {
    const text = fit(ctx, contact.trim(), bodyFont, 26, 18, 840, 1);
    ctx.fillStyle = CREAM; ctx.font = bodyFont(text.size); ctx.fillText(text.lines[0] || '', W / 2, 1288);
  }
}

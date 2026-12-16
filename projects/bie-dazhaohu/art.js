// 《别打招呼！》 — original code-drawn pixel tale of one stairwell at 8:59.
// All shapes are authored here. No external images, fonts, or paid assets.

export const COL = {
  ink: '#11192b', ink2: '#1a2941', ink3: '#102033',
  cream: '#ffe6aa', cream2: '#f5c97e', cream3: '#d7a35f',
  paper: '#fff3d2', paper2: '#efd49b',
  mint: '#8cebc4', mint2: '#54b79d', mint3: '#2c766f', mintDark: '#1c4b50',
  red: '#ff6a62', red2: '#d94851', redDark: '#923445',
  gold: '#ffd166', yellow: '#ffe17c', orange: '#e8a346',
  wall: '#b95b47', wall2: '#a85043', wall3: '#99494a',
  leaf: '#83c78c', leaf2: '#4e9668',
  wood: '#7c4c35', woodDark: '#54322d',
  skin: '#efc596', skin2: '#d29d75', skin3: '#a36b53',
};
const FONT = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", system-ui, sans-serif';
const SKY = [
  ['#ffe7aa', '#ffb783', '#7e8fae'],
  ['#ffd596', '#f79b7e', '#6f7e9f'],
  ['#ffd178', '#f38b69', '#5f7198'],
];
const WALLS = [COL.wall, COL.wall2, COL.wall3];
const W = 720, H = 1280;

function rr(g, x, y, w, h, r, c) {
  if (!(w > 0) || !(h > 0)) return;
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); g.fillStyle = c; g.fill();
}
function r(g, x, y, w, h, c) { if (w > 0 && h > 0) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); } }
function ell(g, x, y, rx, ry, c) { if (rx <= 0 || ry <= 0) return; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); }
function poly(g, pts, c) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = c; g.fill(); }
function stroke(g, pts, c, lw = 4) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
function outlineRR(g, x, y, w, h, r, fill, sw = 6, edge = COL.ink) { rr(g, x - sw, y - sw, w + sw * 2, h + sw * 2, r + sw, edge); rr(g, x, y, w, h, r, fill); }
function star(g, x, y, R, c) { poly(g, [[x, y - R], [x + R * .35, y - R * .35], [x + R, y], [x + R * .35, y + R * .35], [x, y + R], [x - R * .35, y + R * .35], [x - R, y], [x - R * .35, y - R * .35]], c); }
function hash(n) { const s = Math.sin(n * 128.37 + 17.13) * 43758.5453; return s - Math.floor(s); }
function stageOf(state) { const idx = 28 - (state.floor || 28); return Math.max(0, Math.min(2, Math.floor(idx / 9))); }

export function drawScene(g, state, env = {}) {
  const now = env.now || 0;
  g.save();
  try {
    r(g, 0, 0, W, H, COL.ink);
    drawBackwall(g, state, now, env);
    if (state.floor <= 1 && state.result === 'win') drawCheckinKiosk(g, now);
    else if (state.floor <= 1) drawCheckinKiosk(g, now);
    else {
      drawNeighbor(g, state.observer, now, env);
      if (state.result !== 'loss') drawHero(g, now, env);
    }
    drawMotes(g, now, state);
    drawVignette(g);
    // Bottom dock backing (the DOM action button sits on top of this).
    const gr = g.createLinearGradient(0, 1098, 0, 1280); gr.addColorStop(0, 'rgba(11,19,36,0)'); gr.addColorStop(.25, 'rgba(11,19,36,.94)'); gr.addColorStop(1, '#0b1324'); g.fillStyle = gr; g.fillRect(0, 1098, W, 182);
    r(g, 0, 1104, W, 6, '#26394b'); r(g, 0, 1110, W, 3, '#0a1222');
  } finally { g.restore(); }
}

function drawBackwall(g, state, now, env) {
  const stage = stageOf(state);
  const wall = WALLS[stage], sky = SKY[stage];
  r(g, 0, 0, W, 132, COL.ink);
  // ceiling edge, pipe, beams
  r(g, 0, 132, W, 64, '#173048'); r(g, 0, 188, W, 16, '#0f2235');
  r(g, 0, 177, W, 6, '#658983'); r(g, 0, 175, W, 2, '#a9b8a5');
  rr(g, -18, 150, 180, 22, 10, '#213d51'); rr(g, 552, 146, 210, 26, 12, '#213d51');
  // brick wall
  r(g, 0, 204, W, 589, wall);
  g.save(); g.beginPath(); g.rect(0, 204, W, 589); g.clip();
  const grad = g.createLinearGradient(0, 204, 0, 520); grad.addColorStop(0, 'rgba(20,24,40,.28)'); grad.addColorStop(.55, 'rgba(20,24,40,0)'); g.fillStyle = grad; g.fillRect(0, 204, W, 316);
  for (let row = 0, y = 204; y < 796; y += 43, row++) {
    r(g, 0, y, W, 3, hexA('#2b1820', .19));
    for (let x = (row % 2 ? -47 : 0); x < W; x += 96) {
      if (x >= 0) r(g, x, y, 3, 43, hexA('#2b1820', .13));
      if (hash(row * 31 + x) > .7) r(g, Math.max(0, x + 9), y + 8, 16, 3, hexA('#ffe2a0', .08));
    }
  }
  g.restore();
  // wainscot
  r(g, 0, 790, W, 146, '#0e2434'); r(g, 0, 796, W, 136, '#3d837c');
  r(g, 0, 792, W, 8, '#7ebca9'); r(g, 0, 806, W, 4, hexA('#122a38', .35)); r(g, 0, 922, W, 10, '#214e54');
  for (let x = 60; x < W; x += 112) { r(g, x, 810, 5, 111, hexA('#163945', .34)); r(g, x + 6, 812, 3, 105, hexA('#97d4bd', .16)); }
  // floor landing
  r(g, 0, 936, W, 200, '#172737');
  g.save(); g.beginPath(); g.rect(0, 938, W, 178); g.clip();
  for (let row = 0; row < 6; row++) for (let col = -1; col < 13; col++) {
    const x = col * 68 + (row % 2 ? 34 : 0), y = 938 + row * 30;
    r(g, x, y, 64, 26, (row + col) % 2 ? '#6d4639' : '#593a35');
    if ((row + col) % 3 === 0) r(g, x + 4, y + 3, 28, 3, hexA('#ffe2a6', .09));
  }
  g.restore();
  r(g, 0, 936, W, 7, '#f0bd7d'); r(g, 0, 943, W, 5, '#2f222c');
  // far-left stair door, wall sign, notice board
  drawStairDoor(g, now);
  drawFloorSign(g, state, env, now);
  drawNoticeBoard(g);
  drawDawnWindow(g, sky, now);
  drawApartmentDoor(g, state, now);
  // hall lamp
  r(g, 356, 132, 6, 118, '#0b1726'); rr(g, 332, 244, 56, 22, 8, COL.ink);
  poly(g, [[338, 264], [382, 264], [398, 300], [322, 300]], '#e8a844'); poly(g, [[338, 264], [382, 264], [386, 272], [334, 272]], '#ffd46e'); r(g, 322, 296, 76, 8, COL.ink); ell(g, 360, 302, 12, 10, '#fff0b0');
  const lamp = g.createRadialGradient(360, 305, 12, 360, 370, 440); lamp.addColorStop(0, 'rgba(255,228,149,.27)'); lamp.addColorStop(.55, 'rgba(255,218,140,.09)'); lamp.addColorStop(1, 'rgba(255,218,140,0)'); g.fillStyle = lamp; g.fillRect(0, 260, 720, 760);
  // small old-building details: pipes + a hanging letter slip + plant
  r(g, 12, 208, 10, 588, '#244656'); r(g, 8, 350, 18, 8, '#547475');
  drawPlant(g, now);
}

function drawStairDoor(g, now) {
  rr(g, 18, 412, 232, 528, 18, COL.ink); rr(g, 27, 421, 214, 510, 12, '#183249');
  rr(g, 31, 425, 206, 52, 9, '#0f2439');
  g.font = `900 28px ${FONT}`; g.textAlign = 'center'; g.fillStyle = COL.mint; g.fillText('楼 梯 ↓', 134, 461);
  // stair steps descending to the right
  for (let i = 0; i < 6; i++) {
    const x = 27 + i * 27, y = 500 + i * 61, w = 232 - (x - 27) + 9;
    rr(g, x, y, w, 24, 5, '#f1c98d'); r(g, x, y + 24, w, 22, '#8e5140'); r(g, x, y + 24, w, 5, '#63392f');
    r(g, x + w - 16, y + 29, 12, 17, '#2a333f');
  }
  // railing
  stroke(g, [[38, 521], [80, 489], [195, 489], [195, 804]], '#c39352', 7);
  stroke(g, [[38, 521], [38, 859]], '#c39352', 7);
  // banister posts
  for (let i = 0; i < 4; i++) stroke(g, [[48 + i * 36, 492 - 7], [48 + i * 36, 630 + i * 30]], '#ad7b45', 5);
  // little '1F' card
  rr(g, 167, 848, 58, 40, 8, COL.cream); g.font = `900 24px ${FONT}`; g.fillStyle = '#513128'; g.textAlign = 'center'; g.fillText('1F', 196, 877);
  r(g, 110, 920, 132, 10, '#0c1d30');
}

function drawFloorSign(g, state, env, now) {
  const age = env.stepAge === undefined ? 9 : env.stepAge;
  const pop = age < .28 ? 1 + .28 * Math.exp(-age * 13) : 1;
  rr(g, 26, 258, 236, 136, 22, COL.ink); rr(g, 34, 266, 220, 120, 16, '#f7de9f'); rr(g, 34, 266, 220, 22, 12, '#fff1c9');
  r(g, 42, 284, 7, 12, COL.red2); r(g, 42, 296, 7, 5, COL.red2);
  g.textAlign = 'left'; g.fillStyle = '#6d4b3d'; g.font = `700 19px ${FONT}`; g.fillText('幸福里 · 楼梯间', 58, 301);
  g.save(); g.translate(72, 371); g.scale(pop, pop); g.fillStyle = COL.ink; g.font = `900 84px ${FONT}`; g.fillText(String(state.floor), 0, 0); g.fillStyle = state.floor <= 10 ? COL.red2 : '#21314b'; g.fillText(String(state.floor), -3, -4); g.font = `800 32px ${FONT}`; g.fillStyle = '#6d4b3d'; g.fillText('F', 132, -6); g.restore();
  // small downward arrow painted on plate
  poly(g, [[216, 297], [233, 297], [233, 288], [246, 304], [233, 320], [233, 311], [216, 311]], COL.red2);
}

function drawNoticeBoard(g) {
  rr(g, 278, 300, 178, 126, 12, COL.ink); rr(g, 285, 307, 164, 112, 7, '#d1a069');
  rr(g, 297, 319, 66, 68, 3, COL.paper); r(g, 306, 330, 45, 4, '#8a5a45'); r(g, 306, 341, 36, 3, '#a57762'); r(g, 306, 349, 42, 3, '#a57762'); r(g, 306, 363, 29, 3, '#a57762'); r(g, 305, 315, 16, 8, COL.red2);
  rr(g, 371, 330, 66, 75, 3, '#ffe09a'); r(g, 381, 343, 42, 5, COL.red2); r(g, 381, 355, 36, 3, '#7c5a4a'); r(g, 381, 363, 42, 3, '#7c5a4a'); r(g, 381, 371, 24, 3, '#7c5a4a');
  g.save(); g.translate(404, 389); g.rotate(-.09); rr(g, -22, -10, 44, 21, 3, COL.mint2); g.fillStyle = COL.ink; g.font = `900 13px ${FONT}`; g.textAlign = 'center'; g.fillText('别串门', 0, 4); g.restore();
  ell(g, 326, 319, 4, 4, COL.red); ell(g, 402, 332, 4, 4, COL.mint2);
}

function drawDawnWindow(g, sky, now) {
  rr(g, 472, 250, 216, 160, 16, COL.ink); rr(g, 479, 257, 202, 146, 10, sky[0]);
  g.save(); g.beginPath(); rrPath(g, 484, 261, 192, 138, 8); g.clip();
  r(g, 484, 265, 192, 40, sky[0]); r(g, 484, 304, 192, 50, sky[1]); r(g, 484, 350, 192, 55, sky[2]);
  ell(g, 629, 307, 24, 24, '#fff0ad'); ell(g, 629, 307, 15, 15, '#fff9d6');
  // clouds like pixel ribbons
  rr(g, 496, 291, 58, 10, 4, 'rgba(255,247,218,.55)'); rr(g, 520, 286, 28, 9, 4, 'rgba(255,247,218,.42)'); rr(g, 582, 322, 46, 8, 4, 'rgba(255,247,218,.35)');
  // little skyline rectangles
  const skyline = [[486, 389, 24, 27], [508, 376, 18, 40], [527, 390, 32, 26], [562, 367, 19, 50], [581, 382, 27, 34], [610, 390, 24, 26], [638, 376, 20, 40], [660, 386, 18, 30]];
  skyline.forEach(([x, y, w, h], i) => { r(g, x, y, w, h, i % 2 ? '#506182' : '#3d4d6c'); for (let k = 0; k < 3; k++) r(g, x + 4 + k * 7, y + 6 + (k % 2) * 9, 3, 4, 'rgba(255,224,137,.56)'); });
  g.restore();
  rr(g, 577, 257, 8, 146, 0, COL.ink); rr(g, 479, 324, 202, 8, 0, COL.ink); rr(g, 477, 257, 5, 146, 0, '#f4c987'); rr(g, 479, 402, 202, 5, 0, '#c38b5c');
  rr(g, 461, 409, 238, 17, 6, COL.ink); rr(g, 465, 412, 230, 8, 4, '#f6cb8d');
  // curtain (pixel scallop)
  rr(g, 486, 255, 34, 18, 5, '#e8ac75');
}
function rrPath(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }

function drawApartmentDoor(g, state, now) {
  rr(g, 520, 414, 190, 542, 16, COL.ink); rr(g, 529, 423, 172, 530, 10, '#d99d63');
  rr(g, 538, 432, 154, 512, 8, '#8b573b'); rr(g, 549, 450, 132, 205, 8, '#744530'); rr(g, 549, 676, 132, 246, 8, '#744530');
  st(g, 555, 456, 120, 193, '#9a6444'); st(g, 555, 682, 120, 234, '#9a6444'); r(g, 560, 458, 3, 187, 'rgba(255,224,164,.3)'); r(g, 560, 684, 3, 230, 'rgba(255,224,164,.25)');
  rr(g, 583, 436, 65, 29, 6, COL.cream); g.font = `900 22px ${FONT}`; g.fillStyle = '#382520'; g.textAlign = 'center'; g.fillText(`${state.floor}02`, 615, 459);
  rr(g, 665, 694, 15, 28, 5, COL.ink); rr(g, 667, 697, 8, 19, 3, '#f1c462'); ell(g, 553, 795, 8, 10, COL.red2);
  r(g, 520, 946, 190, 10, '#39242a');
}
function st(g, x, y, w, h, c) { rr(g, x, y, w, h, 5, c); }

function drawPlant(g, now) {
  rr(g, 478, 884, 50, 56, 10, COL.ink); rr(g, 483, 889, 40, 45, 7, '#bb6843'); rr(g, 476, 878, 56, 15, 6, COL.ink); rr(g, 480, 880, 48, 8, 4, '#d68353');
  const t = now * .001;
  for (let i = 0; i < 6; i++) {
    const dx = Math.sin(t * 1.4 + i) * 4, x = 500 + (i - 2.5) * 13 + dx, top = 842 - (i % 3) * 18;
    rr(g, x - 5, top, 10, 46, 8, i % 2 ? COL.leaf : COL.leaf2); rr(g, x - 14, top + 9, 16, 9, 5, i % 2 ? COL.leaf2 : COL.leaf); rr(g, x + 1, top + 1, 14, 9, 5, COL.leaf);
  }
}

// ---------------- people ----------------
const PEOPLE = {
  worker: { shirt: '#2e7d7b', shirtD: '#1c5960', pants: '#3f3d54', hair: '#262b3d', skin: '#f0c797', skinD: '#c9936d', style: 'short', mouth: 'small', detail: 'badge' },
  aunt: { shirt: '#c85b50', shirtD: '#9c3d4c', pants: '#604158', hair: '#392c3d', skin: '#f1c99a', skinD: '#d29a77', style: 'bun', mouth: 'big', detail: 'flowers' },
  courier: { shirt: '#e7a331', shirtD: '#bd752d', pants: '#374a66', hair: '#2b2d3d', skin: '#eec392', skinD: '#c08b67', style: 'cap', cap: '#f3c23f', capD: '#ac702c', mouth: 'open', detail: 'reflect' },
  heavy: { shirt: '#806352', shirtD: '#5d443e', pants: '#4b3e42', hair: '#a5a09b', skin: '#e9bd8f', skinD: '#bc8868', style: 'bald', mouth: 'small', detail: 'vest' },
  urgent: { shirt: '#b54b68', shirtD: '#873b58', pants: '#403e5b', hair: '#422c3e', skin: '#f0c497', skinD: '#c18e70', style: 'bob', mouth: 'flat', detail: 'lapel' },
  director: { shirt: '#354b75', shirtD: '#25365a', pants: '#25364c', hair: '#9ba3af', skin: '#e8be97', skinD: '#bc8e72', style: 'part', mouth: 'frown', detail: 'tie', glasses: true },
  owner: { shirt: '#4e8467', shirtD: '#34624e', pants: '#4a4657', hair: '#55515a', skin: '#eec493', skinD: '#c4916a', style: 'short', mouth: 'open', detail: 'pocket' },
  girlfriend: { shirt: '#e28aa0', shirtD: '#b05b78', pants: '#4e4569', hair: '#3b2d45', skin: '#f3cba2', skinD: '#d09a78', style: 'bob', mouth: 'big', detail: 'scarf' },
  boyfriend: { shirt: '#5184a1', shirtD: '#3b5f81', pants: '#3c4560', hair: '#2e303f', skin: '#edc092', skinD: '#c28e69', style: 'part', mouth: 'open', detail: 'badge' },
};

function drawPerson(g, key, front, t, variant = 0) {
  const P = PEOPLE[key] || PEOPLE.worker;
  const bob = front ? Math.sin(t * 11 + variant) * 1.2 : Math.sin(t * 2.6 + variant) * 3.4;
  g.save(); g.translate(0, bob - (front ? 3 : 0));
  ell(g, 0, 4, 104, 22, 'rgba(11,19,36,.34)');
  // legs & shoes
  rr(g, -72, -102, 56, 88, 18, P.pants); rr(g, 16, -102, 56, 88, 18, P.pants);
  r(g, -60, -94, 9, 63, hexA('#ffffff', .08)); r(g, 29, -94, 9, 63, hexA('#ffffff', .07));
  rr(g, -82, -27, 64, 32, 13, COL.ink); rr(g, 18, -27, 64, 32, 13, COL.ink); r(g, -76, -21, 48, 8, '#f1e3c3'); r(g, 24, -21, 46, 8, '#f1e3c3');
  // torso
  rr(g, -99, -270, 198, 192, 36, COL.ink); rr(g, -92, -262, 184, 178, 29, P.shirt);
  r(g, -80, -254, 50, 8, hexA('#ffffff', .13)); r(g, 38, -250, 32, 4, hexA('#ffffff', .09)); r(g, -89, -121, 178, 34, P.shirtD);
  // outfit details
  if (P.detail === 'badge') { stroke(g, [[-35, -263], [-20, -202]], '#f5d37d', 7); stroke(g, [[35, -263], [20, -202]], '#f5d37d', 7); rr(g, -27, -206, 54, 65, 6, COL.ink); rr(g, -22, -201, 44, 55, 3, COL.cream); r(g, -14, -189, 16, 16, '#4b84a3'); r(g, -15, -164, 29, 4, '#7d5142'); r(g, -11, -152, 21, 3, '#7d5142'); }
  if (P.detail === 'flowers') { [[-64, -225], [-32, -181], [30, -213], [63, -163], [-4, -144], [46, -110], [-72, -112]].forEach(([x, y], i) => { ell(g, x, y, 8, 8, i % 2 ? COL.yellow : COL.paper); ell(g, x, y, 4, 4, COL.red2); }); rr(g, -37, -183, 74, 62, 20, 'rgba(255,233,167,.14)'); }
  if (P.detail === 'reflect') { r(g, -91, -226, 182, 20, '#ffdf72'); r(g, -91, -171, 182, 17, '#ffdf72'); r(g, -91, -223, 182, 4, '#fff2b0'); r(g, -91, -168, 182, 4, '#fff2b0'); }
  if (P.detail === 'vest') { rr(g, -34, -262, 68, 178, 8, COL.ink); rr(g, -28, -256, 56, 166, 5, '#e4d8bd'); rr(g, -92, -246, 62, 160, 20, P.shirtD); rr(g, 30, -246, 62, 160, 20, P.shirtD); r(g, -64, -160, 30, 6, '#2b2029'); r(g, 34, -160, 30, 6, '#2b2029'); }
  if (P.detail === 'lapel') { poly(g, [[-52, -261], [-2, -197], [0, -262]], '#dfd3bb'); poly(g, [[52, -261], [2, -197], [0, -262]], '#dfd3bb'); rr(g, -12, -228, 24, 48, 5, '#f4ce9b'); }
  if (P.detail === 'tie') { poly(g, [[0, -260], [-22, -232], [0, -213], [22, -232]], '#f7eac6'); rr(g, -8, -223, 16, 72, 5, '#a94452'); rr(g, -10, -209, 20, 16, 4, '#8e3445'); r(g, -29, -158, 58, 5, '#ffd267'); ell(g, 39, -174, 10, 11, COL.gold); }
  if (P.detail === 'pocket') { rr(g, 35, -211, 36, 40, 5, P.shirtD); r(g, 41, -205, 24, 7, '#7cb991'); r(g, -67, -169, 30, 42, 5, P.shirtD); }
  if (P.detail === 'scarf') { rr(g, -54, -268, 108, 35, 15, COL.ink); rr(g, -48, -265, 96, 24, 10, '#ffd0cd'); rr(g, 20, -246, 28, 70, 10, COL.ink); rr(g, 25, -243, 18, 58, 7, '#ffd0cd'); }
  // neck
  rr(g, -24, -291, 48, 48, 13, COL.ink); rr(g, -18, -288, 36, 40, 9, P.skinD);
  // arms (outer outline, fill, cuffs, hands)
  [[-1, 1], [1, -1]].forEach(([side]) => {
    const sx = side === -1 ? -132 : 96;
    rr(g, sx, -260, 36, 152, 17, COL.ink); rr(g, sx + 5, -254, 26, 139, 13, P.shirt); r(g, sx + 29, -238, 7, 92, P.shirtD); rr(g, sx + 4, -250, 24, 12, 5, P.shirtD); rr(g, sx + 1, -111, 34, 39, 15, COL.ink); rr(g, sx + 6, -106, 24, 29, 11, P.skin); r(g, sx + 10, -99, 6, 14, hexA('#fff4d5', .25));
  });
  // ears behind the face
  [[-94, -1], [94, 1]].forEach(([ex, side]) => { rr(g, ex - 14, -351, 28, 42, 12, COL.ink); rr(g, ex - 8, -345, 16, 30, 7, P.skinD); r(g, ex - 3, -337, 5, 11, P.skin); });
  // head outline + skin
  rr(g, -83, -424, 166, 154, 46, COL.ink); rr(g, -75, -416, 150, 140, 40, P.skin);
  if (front) {
    // front face
    ell(g, -51, -328, 21, 12, 'rgba(209,96,92,.30)'); ell(g, 51, -328, 21, 12, 'rgba(209,96,92,.30)');
    rr(g, -59, -375, 43, 43, 14, COL.ink); rr(g, -54, -371, 33, 35, 10, COL.cream);
    rr(g, 16, -375, 43, 43, 14, COL.ink); rr(g, 21, -371, 33, 35, 10, COL.cream);
    // pupils shift toward the stairs on the left
    ell(g, -40, -352, 8, 12, '#172039'); ell(g, 35, -352, 8, 12, '#172039'); ell(g, -42, -357, 2.8, 3.3, '#fffbe8'); ell(g, 33, -357, 2.8, 3.3, '#fffbe8');
    // brows raised
    g.save(); g.translate(-38, -391); g.rotate(-.14); rr(g, -20, -4, 40, 8, 4, P.hair); g.restore(); g.save(); g.translate(38, -391); g.rotate(.14); rr(g, -20, -4, 40, 8, 4, P.hair); g.restore();
    if (P.glasses) { g.save(); g.strokeStyle = COL.ink; g.lineWidth = 5; rrPath(g, -62, -379, 47, 48, 13); g.stroke(); rrPath(g, 15, -379, 47, 48, 13); g.stroke(); r(g, -15, -360, 30, 5, COL.ink); g.restore(); }
    // nose
    rr(g, -8, -352, 20, 22, 7, P.skinD); r(g, -2, -345, 7, 7, P.skin);
    // mouth acting by character
    if (P.mouth === 'small') { rr(g, -10, -318, 20, 15, 8, COL.ink); rr(g, -5, -314, 10, 4, 3, '#b96463'); }
    else if (P.mouth === 'big') { rr(g, -29, -324, 58, 26, 12, COL.ink); rr(g, -23, -321, 46, 10, 5, '#fff1d8'); rr(g, -16, -307, 32, 8, 4, '#be5661'); }
    else if (P.mouth === 'open') { rr(g, -14, -319, 29, 25, 11, COL.ink); rr(g, -8, -314, 17, 5, 3, '#fff1d8'); ell(g, 0, -302, 7, 5, '#b9565f'); }
    else if (P.mouth === 'flat') { rr(g, -15, -312, 30, 6, 3, COL.ink); r(g, 9, -320, 4, 12, COL.ink); }
    else { rr(g, -23, -312, 46, 7, 4, COL.ink); rr(g, -26, -316, 8, 7, 3, COL.ink); rr(g, 18, -316, 8, 7, 3, COL.ink); }
    // sweat of being caught / seen
    const sw = Math.sin(t * 8) * 2;
    poly(g, [[67, -405 + sw], [79, -389 + sw], [73, -380 + sw], [62, -382 + sw], [59, -393 + sw]], '#9be4e1'); r(g, 64, -396 + sw, 4, 6, '#e5fffc');
  }
  drawHair(g, P, front, t);
  g.restore();
}

function drawHair(g, P, front, t) {
  const h = P.hair;
  if (!front) {
    if (P.style === 'bald') {
      rr(g, -79, -425, 158, 150, 44, COL.ink); rr(g, -72, -417, 144, 139, 38, P.skin); rr(g, -82, -392, 24, 74, 12, h); rr(g, 58, -392, 24, 74, 12, h); rr(g, -58, -420, 114, 16, 8, h); r(g, -44, -400, 32, 6, hexA('#ffffff', .17)); return;
    }
    rr(g, -86, -432, 172, 160, 50, COL.ink); rr(g, -79, -425, 158, 146, 43, h);
    r(g, -56, -416, 39, 8, hexA('#ffffff', .12)); r(g, -67, -399, 15, 5, hexA('#ffffff', .09)); r(g, 22, -409, 31, 5, hexA('#000000', .12));
    if (P.style === 'bun') { ell(g, -25, -434, 35, 31, COL.ink); ell(g, -25, -433, 29, 25, h); ell(g, -34, -444, 12, 8, hexA('#ffffff', .14)); }
    if (P.style === 'bob') { rr(g, -86, -397, 26, 113, 13, COL.ink); rr(g, 60, -397, 26, 113, 13, COL.ink); rr(g, -81, -392, 18, 101, 9, h); rr(g, 63, -392, 18, 101, 9, h); }
    if (P.style === 'cap') { rr(g, -86, -434, 172, 98, 38, COL.ink); rr(g, -79, -426, 158, 74, 30, P.cap); rr(g, -79, -365, 158, 20, 7, P.capD); r(g, -50, -418, 30, 6, '#ffe8a0'); ell(g, 30, -393, 16, 11, COL.red2); }
    return;
  }
  // front hair: cap, bangs, side locks, highlights
  if (P.style === 'bald') {
    rr(g, -79, -424, 28, 79, 13, h); rr(g, 51, -424, 28, 79, 13, h); rr(g, -49, -424, 98, 18, 9, h); r(g, -35, -414, 41, 5, hexA('#ffffff', .25)); return;
  }
  rr(g, -83, -428, 166, 52, 41, COL.ink); rr(g, -77, -422, 154, 44, 35, h);
  if (P.style === 'short' || P.style === 'part') { rr(g, -78, -405, 27, 77, 13, h); rr(g, 51, -405, 27, 77, 13, h); rr(g, -62, -394, 54, 23, 11, h); rr(g, -17, -400, 52, 26, 11, h); rr(g, 23, -396, 45, 26, 11, h); rr(g, -74, -399, 20, 19, 9, h); r(g, -43, -425, 32, 6, hexA('#ffffff', .17)); r(g, 26, -419, 20, 4, hexA('#ffffff', .10)); }
  if (P.style === 'bun') { ell(g, -31, -438, 34, 29, COL.ink); ell(g, -31, -436, 28, 24, h); rr(g, -79, -405, 24, 69, 12, h); rr(g, 55, -405, 24, 69, 12, h); rr(g, -63, -394, 42, 21, 10, h); rr(g, -20, -397, 42, 23, 10, h); r(g, -46, -427, 30, 6, hexA('#ffffff', .16)); }
  if (P.style === 'bob') { rr(g, -86, -400, 30, 120, 14, COL.ink); rr(g, 56, -400, 30, 120, 14, COL.ink); rr(g, -80, -396, 20, 105, 9, h); rr(g, 60, -396, 20, 105, 9, h); rr(g, -64, -396, 55, 21, 10, h); rr(g, -16, -399, 54, 23, 10, h); r(g, -43, -426, 40, 6, hexA('#ffffff', .16)); }
  if (P.style === 'cap') { rr(g, -88, -436, 176, 97, 36, COL.ink); rr(g, -80, -428, 160, 76, 30, P.cap); rr(g, -84, -367, 168, 17, 7, P.capD); rr(g, -30, -428, 54, 11, 5, '#ffe8a0'); ell(g, 34, -397, 17, 12, COL.red2); rr(g, 49, -404, 20, 52, 8, h); rr(g, -78, -404, 20, 46, 8, h); }
  if (P.style === 'part') { rr(g, -71, -416, 36, 22, 10, h); rr(g, 26, -418, 44, 14, 7, h); r(g, -60, -420, 16, 6, hexA('#ffffff', .17)); }
  if (P.glasses) { r(g, -22, -415, 39, 5, hexA('#ffffff', .20)); }
}

const MOUTH_OPEN = { worker: 'small', aunt: 'big', courier: 'open', heavy: 'small', urgent: 'flat', director: 'frown', owner: 'open', girlfriend: 'big', boyfriend: 'open' };

function drawNeighbor(g, o, t, env) {
  if (!o || o.kind === 'exit') return;
  const front = !!o.watching;
  const key = o.kind;
  const baseY = 1004, cx = 426;
  g.save();
  let sx = 0;
  if (env.caughtAge !== undefined && env.caughtAge < .36) sx = Math.sin(env.caughtAge * 70) * 10 * (1 - env.caughtAge / .36);
  g.translate(cx + sx, baseY);
  if (key === 'couple') {
    g.save(); g.translate(-52, 0); g.scale(.72, .72); drawPerson(g, 'girlfriend', front, t, 1); g.restore();
    g.save(); g.translate(55, 0); g.scale(.73, .73); drawPerson(g, 'boyfriend', front, t, 2); g.restore();
    drawSelfieProp(g, front, t);
  } else if (key === 'dog') {
    g.save(); g.translate(-50, 0); g.scale(.87, .87); drawPerson(g, 'owner', front, t, 1); g.restore();
    drawDog(g, cx + 90, baseY, front, t);
    stroke(g, [[-2, -192], [30, -116], [79, -72]], COL.red2, 5);
  } else if (key === 'heavy') {
    drawFridge(g, t);
    g.save(); g.translate(46, 0); g.scale(.93, .93); drawPerson(g, 'heavy', front, t, 1); drawFridgePropHandsBack(g); g.restore();
  } else {
    g.save(); g.scale(.97, .97); drawPerson(g, key, front, t, 1); g.restore();
    drawPropFor(g, key, front, t);
  }
  g.restore();
  // Floating state marks. Banner is the main read; these are the diegetic garnish.
  if (front) {
    const bounce = Math.sin(t * 12) * 4;
    drawBang(g, cx - 138, 612 + bounce, -0.15); drawBang(g, cx + 142, 630 - bounce, .14);
  } else {
    drawNotes(g, cx, 590, t);
  }
}

function drawPropFor(g, key, front, t) {
  if (key === 'worker') {
    const steam = Math.sin(t * 3) * 3;
    rr(g, 60, -233, 64, 78, 14, COL.ink); rr(g, 66, -227, 52, 65, 9, COL.cream); r(g, 66, -226, 52, 12, '#c68d5c'); rr(g, 111, -207, 24, 26, 10, COL.ink); rr(g, 115, -202, 12, 16, 6, COL.cream); rr(g, 70, -163, 45, 7, 3, COL.red2);
    for (let i = 0; i < 3; i++) { r(g, 77 + i * 14, -250 - i % 2 * 8 + steam, 5, 14, 'rgba(255,245,215,.75)'); r(g, 80 + i * 14, -265 - i % 2 * 6 + steam, 4, 11, 'rgba(255,245,215,.55)'); }
  } else if (key === 'aunt') {
    g.save(); g.translate(101, -177); g.rotate(Math.sin(t * 5) * .25); rr(g, -8, -105, 16, 66, 7, COL.ink); rr(g, -4, -103, 8, 59, 4, '#c18c4e'); ell(g, 0, -113, 58, 60, COL.ink); ell(g, 0, -116, 51, 53, '#ffd6a0'); ell(g, 0, -116, 39, 41, '#ef8b76'); poly(g, [[0, -150], [12, -116], [0, -82], [-12, -116]], COL.cream); ell(g, 0, -116, 8, 8, COL.gold); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * .6; r(g, Math.cos(a) * 33 - 3, -116 + Math.sin(a) * 34 - 3, 6, 6, 'rgba(255,246,204,.6)'); } g.restore();
  } else if (key === 'courier') {
    rr(g, -80, -207, 170, 125, 15, COL.ink); rr(g, -73, -200, 156, 111, 10, '#d69b58'); r(g, -73, -196, 156, 10, '#f1c680'); r(g, 6, -200, 16, 111, '#edd09b'); rr(g, 58, -195, 22, 101, 4, '#965d3e'); rr(g, 64, -158, 13, 26, 3, COL.cream);
    g.save(); g.translate(-56, -165); g.rotate(-.08); rr(g, -27, -19, 62, 39, 6, COL.paper); g.fillStyle = COL.ink; g.font = `900 25px ${FONT}`; g.textAlign = 'center'; g.fillText('猫砂', -2, 11); g.restore();
    ell(g, 54, -142, 24, 24, 'rgba(255,244,199,.2)'); stroke(g, [[49, -142], [54, -146], [59, -142]], COL.paper, 3);
  } else if (key === 'urgent') {
    g.save(); g.translate(-5, -185); g.rotate(-.08); rr(g, -65, -58, 130, 147, 12, COL.ink); rr(g, -59, -53, 118, 135, 8, '#e4515e'); rr(g, -43, -34, 86, 32, 5, COL.cream); g.fillStyle = COL.red2; g.font = `900 25px ${FONT}`; g.textAlign = 'center'; g.fillText('加 急', 0, -10); r(g, -40, 12, 80, 5, '#ffbdb5'); r(g, -40, 26, 58, 5, '#ffbdb5'); rr(g, -24, 48, 48, 16, 4, '#ffcd83'); r(g, -49, -58, 5, 130, 'rgba(255,221,190,.32)'); g.restore();
    r(g, 72, -298, 20, 26, COL.paper); g.save(); g.translate(80, -282); g.rotate(.22); r(g, -2, -19, 21, 25, '#ffe6a9'); g.restore();
  } else if (key === 'director') {
    g.save(); g.translate(71, -168); g.rotate(.09); rr(g, -51, -93, 102, 132, 10, COL.ink); rr(g, -55, -103, 110, 25, 7, '#4e6087'); rr(g, -45, -88, 90, 114, 4, COL.cream); rr(g, -24, -111, 48, 15, 5, COL.ink);
    g.fillStyle = '#4b4f63'; g.font = `700 17px ${FONT}`; g.textAlign = 'left'; g.fillText('今日 / 检查', -33, -64); stroke(g, [[-30, -45], [-23, -38], [-12, -52]], COL.mint2, 4); r(g, -4, -46, 32, 4, '#896753'); stroke(g, [[-30, -25], [-23, -18], [-12, -32]], COL.mint2, 4); r(g, -4, -26, 26, 4, '#896753'); stroke(g, [[-30, -5], [-23, 2], [-12, -12]], COL.red2, 4); r(g, -4, -6, 28, 4, '#896753'); g.restore();
    rr(g, 43, -251, 20, 38, 6, COL.gold);
  }
}

function drawSelfieProp(g, front, t) {
  // A little phone held high between the two lovebirds.
  g.save(); g.translate(5, -270 + Math.sin(t * 3) * 3); g.rotate(-.1); rr(g, 0, 0, 11, 102, 5, COL.ink);
  g.translate(8, 0); g.rotate(-.22); rr(g, -36, -40, 74, 96, 12, COL.ink); rr(g, -29, -33, 60, 80, 7, '#d9f5ed'); rr(g, -35, -40, 74, 18, 7, '#f6d790');
  ell(g, -13, -3, 10, 14, '#f2b79c'); ell(g, 18, -4, 10, 14, '#f2b79c'); r(g, -17, 13, 11, 21, '#5184a1'); r(g, 14, 13, 11, 25, '#e28aa0'); g.fillStyle = COL.red2; g.font = `900 22px ${FONT}`; g.fillText('♥', 27, 33); g.restore();
}

function drawDog(g, x, baseY, front, t) {
  g.save(); g.translate(x, baseY);
  const wag = Math.sin(t * (front ? 14 : 6)) * .22, bob = Math.sin(t * 4) * 2;
  ell(g, 25, 3, 80, 18, 'rgba(11,19,36,.30)');
  // tail
  g.save(); g.translate(52, -80); g.rotate(.7 + wag); rr(g, -8, -69, 16, 77, 8, COL.ink); rr(g, -4, -65, 8, 68, 4, '#e3b169'); g.restore();
  // body sitting
  rr(g, -43, -129, 116, 121, 39, COL.ink); rr(g, -36, -122, 102, 105, 32, '#c98951'); ell(g, -2, -42, 44, 38, '#ebd0a4');
  // front legs
  rr(g, -31, -49, 27, 52, 13, COL.ink); rr(g, -25, -45, 17, 42, 8, '#e3b169'); rr(g, 11, -49, 27, 52, 13, COL.ink); rr(g, 17, -45, 17, 42, 8, '#e3b169');
  // head
  g.save(); g.translate(-7, -163 + bob);
  rr(g, -55, -53, 66, 34, 13, COL.ink); rr(g, -49, -50, 54, 24, 8, '#9d6949'); rr(g, 11, -53, 62, 36, 13, COL.ink); rr(g, 17, -49, 50, 26, 8, '#9d6949');
  rr(g, -57, -67, 114, 104, 38, COL.ink); rr(g, -50, -61, 100, 92, 31, '#dda35e'); rr(g, -22, -25, 64, 48, 22, '#f0d2a2'); ell(g, -14, -41, 12, 8, COL.ink); ell(g, 24, -41, 12, 8, COL.ink); r(g, 9, -31, 18, 11, '#33252c'); ell(g, 14, -16, 9, 5, '#b85b5f'); rr(g, 8, -24, 22, 5, 3, '#f7e3c0');
  if (front) { ell(g, -22, -71, 11, 12, COL.ink); ell(g, 24, -71, 11, 12, COL.ink); ell(g, -26, -75, 4, 4, '#fff8dd'); ell(g, 20, -75, 4, 4, '#fff8dd'); ell(g, -43, -51, 10, 8, 'rgba(232,110,106,.35)'); ell(g, 47, -51, 10, 8, 'rgba(232,110,106,.35)'); rr(g, -4, -16, 28, 27, 10, COL.ink); rr(g, 0, -11, 20, 14, 6, '#f2c1a2'); rr(g, 4, -3, 12, 13, 5, '#ee8b8e'); }
  else { g.save(); g.strokeStyle = COL.ink; g.lineWidth = 5; g.lineCap = 'round'; rrPath(g, -36, -77, 28, 18, 9); g.stroke(); rrPath(g, 11, -77, 28, 18, 9); g.stroke(); g.restore(); rr(g, -1, -12, 22, 17, 7, COL.ink); rr(g, 5, -8, 11, 10, 4, '#ee8b8e'); }
  // collar + tag
  rr(g, -36, 28, 74, 21, 9, COL.ink); rr(g, -32, 31, 66, 12, 5, COL.red2); ell(g, 0, 49, 12, 12, COL.ink); ell(g, 0, 49, 8, 8, COL.gold);
  g.restore(); g.restore();
}

function drawFridge(g, t) {
  g.save(); g.translate(-111, 0);
  ell(g, 0, 4, 94, 20, 'rgba(11,19,36,.30)');
  rr(g, -78, -402, 156, 404, 17, COL.ink); rr(g, -71, -395, 142, 389, 12, '#e9e2c6'); r(g, -71, -394, 142, 16, '#fff8df'); r(g, -62, -371, 122, 5, '#b9b8a8'); r(g, -62, -163, 122, 5, '#b9b8a8'); r(g, 53, -355, 10, 150, COL.ink); r(g, 53, -143, 10, 113, COL.ink); r(g, -60, -380, 35, 4, 'rgba(255,255,238,.6)');
  // magnets and notes
  rr(g, -38, -335, 40, 49, 4, '#ffe0a2'); r(g, -30, -322, 24, 4, '#8f6451'); r(g, -30, -312, 18, 3, '#8f6451'); ell(g, -6, -328, 8, 8, COL.red2); rr(g, 9, -301, 29, 24, 4, '#a8dccf'); star(g, -17, -245, 12, COL.gold); rr(g, -44, -121, 56, 42, 4, '#f2c886'); r(g, -34, -110, 35, 4, '#8e5c48'); r(g, -34, -99, 24, 4, '#8e5c48'); ell(g, 28, -72, 13, 14, '#87c0a8');
  g.restore();
}
function drawFridgePropHandsBack(g) { /* hands are drawn over the neighbor side of the fridge in drawNeighbor context */ }

function drawBang(g, x, y, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); rr(g, -12, -38, 24, 52, 10, COL.ink); rr(g, -6, -34, 12, 43, 5, COL.red); rr(g, -10, 20, 20, 20, 8, COL.ink); rr(g, -5, 25, 10, 10, 4, COL.red); g.restore();
}
function drawNotes(g, cx, y, t) {
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) {
    const a = t * (.8 + i * .18) + i * 2.4;
    const x = cx + 92 + Math.cos(a) * (30 + i * 16), yy = y - 30 + Math.sin(a * 1.4) * 22 - i * 35;
    g.fillStyle = i === 1 ? COL.gold : COL.cream; g.font = `900 ${34 + i * 4}px Georgia,serif`; g.fillText(i === 1 ? '♫' : '♪', x, yy);
  }
  g.restore();
}

function drawHero(g, t, env) {
  const stepT = env.stepAge === undefined ? 9 : env.stepAge;
  const hop = stepT < .26 ? Math.sin((stepT / .26) * Math.PI) : 0;
  const x = 160 - hop * 22, base = 1003 - hop * 28;
  const pant = Math.sin(t * 6) * 1.4;
  g.save(); g.translate(x, base); g.scale(.68, .68); g.translate(0, pant - 3);
  ell(g, 0, 4, 100, 22, 'rgba(11,19,36,.32)');
  // shadow on diagonal
  // legs
  rr(g, -46, -97, 39, 81, 14, COL.ink); rr(g, 7, -97, 39, 81, 14, COL.ink); rr(g, -42, -92, 30, 75, 11, '#2e4866'); rr(g, 11, -92, 30, 75, 11, '#2e4866');
  rr(g, -56, -32, 48, 31, 12, COL.ink); rr(g, 8, -32, 48, 31, 12, COL.ink); r(g, -50, -26, 34, 7, '#f8edda'); r(g, 14, -26, 34, 7, '#f8edda');
  // backpack peeking behind shoulder
  rr(g, -82, -272, 46, 132, 18, COL.ink); rr(g, -76, -266, 34, 118, 13, '#2d918b'); rr(g, -67, -242, 21, 35, 6, '#52b5a7'); r(g, -62, -233, 11, 8, COL.cream);
  // hoodie
  rr(g, -71, -256, 142, 174, 31, COL.ink); rr(g, -64, -249, 128, 161, 25, '#f2bc45'); rr(g, -55, -240, 35, 7, '#ffe295'); rr(g, -50, -135, 100, 29, 10, '#c8882a'); r(g, -14, -243, 28, 10, '#a86e26'); stroke(g, [[-15, -232], [-11, -196]], COL.cream, 4); stroke(g, [[15, -232], [11, -196]], COL.cream, 4); rr(g, -38, -194, 76, 43, 9, '#d7952e'); ellipseHeart(g, -20, -173, 11, '#e85d59');
  // arms
  rr(g, -101, -244, 31, 132, 14, COL.ink); rr(g, 70, -244, 31, 132, 14, COL.ink); rr(g, -96, -238, 22, 120, 10, '#f2bc45'); rr(g, 74, -238, 22, 120, 10, '#f2bc45'); rr(g, -100, -121, 30, 36, 13, COL.ink); rr(g, 70, -121, 30, 36, 13, COL.ink); rr(g, -95, -116, 20, 27, 10, COL.skin); rr(g, 75, -116, 20, 27, 10, COL.skin);
  // ears + head
  rr(g, -67, -353, 23, 38, 10, COL.ink); rr(g, 44, -353, 23, 38, 10, COL.ink); rr(g, -62, -348, 13, 27, 6, COL.skin2); rr(g, 49, -348, 13, 27, 6, COL.skin2);
  rr(g, -61, -425, 122, 138, 38, COL.ink); rr(g, -54, -418, 108, 125, 33, COL.skin);
  // hair fluff
  rr(g, -65, -430, 130, 49, 28, COL.ink); rr(g, -58, -423, 116, 41, 24, '#352f3d'); rr(g, -54, -385, 28, 52, 12, '#352f3d'); rr(g, 28, -385, 27, 52, 12, '#352f3d'); rr(g, -42, -397, 43, 18, 9, '#352f3d'); rr(g, -4, -401, 46, 24, 10, '#352f3d'); rr(g, 28, -393, 21, 14, 8, '#352f3d'); r(g, -34, -424, 29, 5, 'rgba(255,255,255,.17)');
  // face: alert eyes looking right (toward neighbor)
  rr(g, -45, -367, 34, 35, 12, COL.ink); rr(g, 12, -367, 34, 35, 12, COL.ink); rr(g, -40, -363, 24, 27, 8, COL.cream); rr(g, 17, -363, 24, 27, 8, COL.cream); ell(g, -20, -349, 6, 9, '#172039'); ell(g, 37, -349, 6, 9, '#172039'); ell(g, -18, -353, 2, 2.5, '#fffbe8'); ell(g, 39, -353, 2, 2.5, '#fffbe8');
  ell(g, -45, -319, 12, 8, 'rgba(211,97,91,.33)'); ell(g, 46, -319, 12, 8, 'rgba(211,97,91,.33)'); rr(g, -6, -345, 15, 17, 6, COL.skin2); rr(g, -12, -310, 27, 17, 8, COL.ink); rr(g, -7, -306, 17, 8, 4, '#c76a68');
  // scarf streaming behind
  g.save(); g.translate(-51, -231); g.rotate(-.1 + Math.sin(t * 4) * .08); rr(g, -29, -9, 82, 28, 12, COL.ink); rr(g, -23, -4, 68, 18, 8, '#e25c57'); rr(g, -44, 2, 36, 19, 8, '#e25c57'); g.restore();
  rr(g, -56, -264, 112, 29, 13, COL.ink); rr(g, -50, -258, 100, 18, 8, '#e25c57'); r(g, -42, -254, 35, 4, '#ff9585');
  g.restore();
}
function ellipseHeart(g, x, y, s, color) { g.beginPath(); g.moveTo(x, y + s * .75); g.bezierCurveTo(x - s * 1.35, y - s * .15, x - s * .7, y - s * 1.05, x, y - s * .35); g.bezierCurveTo(x + s * .7, y - s * 1.05, x + s * 1.35, y - s * .15, x, y + s * .75); g.closePath(); g.fillStyle = color; g.fill(); }

function drawCheckinKiosk(g, now) {
  const cx = 430, base = 1004;
  ell(g, cx, base, 134, 26, 'rgba(11,19,36,.34)');
  rr(g, cx - 103, base - 366, 206, 370, 24, COL.ink); rr(g, cx - 95, base - 359, 190, 355, 17, '#e8d7a1'); rr(g, cx - 88, base - 350, 176, 67, 12, '#1e3349');
  g.fillStyle = COL.mint; g.font = `900 30px ${FONT}`; g.textAlign = 'center'; g.fillText('1F · 打卡机', cx, base - 305);
  rr(g, cx - 81, base - 265, 162, 93, 12, COL.ink); rr(g, cx - 73, base - 258, 146, 77, 7, '#8de5c3');
  g.fillStyle = '#14363e'; g.font = `900 39px ${FONT}`; g.fillText('08:59 ✓', cx, base - 208); g.font = `700 17px ${FONT}`; g.fillText('今日也没迟到', cx, base - 249);
  rr(g, cx - 72, base - 130, 144, 65, 11, COL.ink); rr(g, cx - 65, base - 124, 130, 53, 7, '#5f907c'); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) rr(g, cx - 51 + j * 20, base - 113 + i * 14, 13, 9, 4, '#c9f3d7'); ell(g, cx + 70, base - 28, 20, 13, COL.ink); ell(g, cx + 70, base - 29, 14, 8, COL.gold);
  // confetti
  for (let i = 0; i < 26; i++) { const x = 40 + hash(i + 4) * 640, yy = 250 + ((now * .04 * (0.4 + hash(i + 7)) + hash(i) * 720) % 690); r(g, x, yy, 8 + (i % 3) * 2, 5, [COL.gold, COL.mint, COL.red, COL.paper][i % 4]); }
}

function drawMotes(g, now, state) {
  const stage = stageOf(state);
  for (let i = 0; i < 24; i++) {
    const bx = 110 + hash(i + 1) * 530, by = 330 + hash(i + 13) * 480;
    const x = bx + Math.sin(now * .0005 * (1 + hash(i + 9)) + i) * 18, y = by + Math.cos(now * .0004 + i * 2.1) * 12;
    const a = .10 + .18 * (0.5 + 0.5 * Math.sin(now * .002 + i));
    r(g, x, y, i % 4 === 0 ? 4 : 3, i % 4 === 0 ? 4 : 3, hexA(stage === 2 ? '#ffe0a2' : '#fff2c5', a));
  }
}
function drawVignette(g) {
  const tl = g.createLinearGradient(0, 204, 0, 360); tl.addColorStop(0, 'rgba(8,15,29,.34)'); tl.addColorStop(1, 'rgba(8,15,29,0)'); g.fillStyle = tl; g.fillRect(0, 204, W, 160);
  const gl = g.createLinearGradient(0, 0, 46, 0); gl.addColorStop(0, 'rgba(8,15,29,.28)'); gl.addColorStop(1, 'rgba(8,15,29,0)'); g.fillStyle = gl; g.fillRect(0, 204, 46, 800);
  const gr = g.createLinearGradient(W - 46, 0, W, 0); gr.addColorStop(0, 'rgba(8,15,29,0)'); gr.addColorStop(1, 'rgba(8,15,29,.28)'); g.fillStyle = gr; g.fillRect(W - 46, 204, 46, 800);
}

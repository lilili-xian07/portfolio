import * as L from './logic.js';
import { drawScene } from './art.js';
import { SoundBox } from './audio.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage'), canvas = $('game'), scrim = $('scrim');
const clockBox = $('clockBox'), clockEl = $('clock'), floorEl = $('floor'), floorSub = $('floorSub'), comboEl = $('combo'), scoreEl = $('score');
const pauseBtn = $('pauseBtn'), muteBtn = $('muteBtn'), resumeBtn = $('resumeBtn');
const gazeBanner = $('gazeBanner'), gazeTitle = $('gazeTitle'), gazeSub = $('gazeSub');
const comboPop = $('comboPop'), chatBox = $('chatBox'), chatHead = $('chatHead'), chatLine = $('chatLine'), chatPenalty = $('chatPenalty');
const dockHint = $('dockHint'), actionBtn = $('actionBtn'), actionMain = $('actionMain'), actionSub = $('actionSub');
const card = $('card'), cardEyebrow = $('cardEyebrow'), cardTitle = $('cardTitle'), cardLede = $('cardLede'), resultGrid = $('resultGrid');
const resTime = $('resTime'), resCombo = $('resCombo'), resNear = $('resNear'), resScore = $('resScore');
const startBtn = $('start'), startLabel = $('startLabel'), startHint = $('startHint'), cardFoot = $('cardFoot');
const pauseCard = $('pauseCard'), loadError = $('loadError'), sr = $('sr');

const g = canvas.getContext('2d');
const sfx = new SoundBox();
const TICK_MS = 1000 / 30;
const KEY_BEST = 'bie-dazhaohu-best-v1';
const KEY_MUTE = 'bie-dazhaohu-mute-v1';

function storeGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function storeSet(k, v) { try { localStorage.setItem(k, String(v)); } catch { /* 沙箱或隐私模式：本次页面内保留 */ } }
let bestStored = Math.max(0, Math.floor(Number(storeGet(KEY_BEST)) || 0));
let muted = storeGet(KEY_MUTE) === '1';

let state = L.setup({ tick: 0, now: performance.now() });
let screen = 'start';
let acc = 0, lastFrame = performance.now(), holdWanted = false;
const seedParam = new URLSearchParams(location.search).get('seed');
let runSeedBase = seedParam !== null && /^\d+$/.test(seedParam) ? (Number(seedParam) >>> 0) : ((Math.random() * 0xffffffff) >>> 0);
let runCounter = 0;
function nextRunCtx(now) {
  runCounter++;
  let s = (runSeedBase + Math.imul(runCounter, 0x9e3779b1)) >>> 0 || 1;
  return { tick: 0, now, random: () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; } };
}
let lastEventId = 0, runBestBefore = 0;
let stepAt = -99999, caughtAt = -99999;
let chatHideAt = 0, comboHideAt = 0;
let lastGazeKey = '', lastGazeFloor = -1;
let lastLowSec = -1;
let floats = [];
let fps = 60, fpsFrames = 0, fpsStart = performance.now();
let artBroken = false, rafStarted = false;

function setUnit() {
  const w = stage.clientWidth || 720;
  stage.style.setProperty('--u', (w / 720).toFixed(5) + 'px');
}

function setMute(v, save = true) {
  muted = !!v;
  muteBtn.dataset.on = muted ? 'false' : 'true';
  muteBtn.setAttribute('aria-label', muted ? '打开声音' : '关闭声音');
  sfx.setMuted(muted);
  if (save) storeSet(KEY_MUTE, muted ? '1' : '0');
}

function applyScreen() {
  stage.dataset.screen = screen === 'start' ? 'start' : (screen === 'end' ? 'end' : 'play');
  stage.dataset.paused = screen === 'paused' ? '1' : '0';
  scrim.hidden = screen === 'playing';
  card.hidden = screen === 'playing' || screen === 'paused';
  pauseCard.hidden = screen !== 'paused';
  pauseBtn.setAttribute('aria-disabled', (screen === 'start' || screen === 'end') ? 'true' : 'false');
  pauseBtn.setAttribute('aria-pressed', screen === 'paused' ? 'true' : 'false');
}

function addFloat(text, opts = {}) {
  const { x = 360 + (Math.random() * 50 - 25), y = 936, size = 39, color = '#ffe08a', life = 760 } = opts;
  floats.push({ text, x, y, size, color, life, at: performance.now() });
  if (floats.length > 24) floats.shift();
}

function drainEvents(now) {
  const evs = state.events || [];
  for (const e of evs) {
    if (!e || e.id <= lastEventId) continue;
    lastEventId = e.id;
    if (e.kind === 'watch') {
      sfx.cueWatch();
    } else if (e.kind === 'relax') {
      sfx.cueSafe();
    } else if (e.kind === 'step') {
      holdWanted = false;
      stepAt = now;
      sfx.step(e.combo, e.nearMiss);
      addFloat('+' + e.gain, { x: 365 + Math.random() * 36 - 18, y: 892, size: 43 });
      if (e.nearMiss) addFloat('好险通过！+' + e.nearMissScore, { x: 360, y: 975, size: 29, color: '#fff2d3', life: 800 });
      if (e.combo >= 2) {
        comboPop.textContent = e.combo >= 10 ? '连下 ' + e.combo + ' 层！起飞！' : '连下 ' + e.combo + ' 层！';
        comboPop.hidden = false;
        comboHideAt = now + 760;
      }
      sr.textContent = '到 ' + e.toFloor + ' 楼。连下 ' + e.combo + ' 层，加 ' + e.gain + ' 分。';
    } else if (e.kind === 'caught') {
      holdWanted = false;
      caughtAt = now;
      sfx.caught();
      chatHead.textContent = '被' + e.name + '拉住了！';
      chatLine.textContent = e.line;
      chatPenalty.textContent = '−' + (Math.round(e.penaltySeconds * 10) / 10) + ' 秒';
      chatBox.hidden = false;
      chatHideAt = now + e.freezeSeconds * 1000;
      addFloat('聊了 ' + (Math.round(e.penaltySeconds * 10) / 10) + ' 秒', { x: 360, y: 920, size: 35, color: '#ff958b', life: 920 });
      sr.textContent = '被' + e.name + '拉住了，损失 ' + (Math.round(e.penaltySeconds * 10) / 10) + ' 秒。';
    }
  }
}

function updateHud() {
  const left = Math.max(0, L.timeLeftTicks(state, state.tick));
  const secs = Math.ceil(left / 30);
  clockEl.textContent = String(secs);
  floorEl.textContent = String(state.floor);
  floorSub.textContent = state.floor > 1 ? '还剩 ' + (state.floor - 1) + ' 层' : '到啦！';
  comboEl.textContent = String(state.combo || 0);
  scoreEl.textContent = String(state.score || 0);
  clockBox.classList.toggle('low', secs <= 10 && state.result !== 'win');
  clockBox.classList.toggle('critical', secs <= 3 && secs > 0 && screen === 'playing');
  const frozen = state.tick < state.caughtUntil;
  const watching = state.observer && state.observer.watching;
  const warning = state.observer && state.observer.warning;
  const holding = !!state.holding;
  const prog = state.progress || 0;
  const movePct = Math.max(0, Math.min(100, Math.round(prog / L.config.travelTicks * 100)));
  actionBtn.style.setProperty('--move', movePct + '%');
  stage.dataset.holding = holding ? '1' : '0';
  if (screen === 'playing' || screen === 'paused') {
    if (frozen) {
      dockHint.textContent = '被拉住了，等这句聊完…';
      actionMain.textContent = '正在聊天…';
      actionSub.textContent = '等 TA 说完这句';
    } else if (holding) {
      dockHint.textContent = '嘘——正在挪步，注意 TA 的头！';
      actionMain.textContent = '偷偷下楼中…';
      actionSub.textContent = '按住别松 · 走完这层自动停';
    } else if (watching) {
      dockHint.textContent = prog > 0 ? '邻居看过来了——先松手，进度还在！' : '邻居正看着你呢——千万别按！';
      actionMain.textContent = '先别动…';
      actionSub.textContent = prog > 0 ? '已经走了一半 · 等 TA 转身再按住' : '等 TA 哼起歌再按住下楼';
    } else if (warning) {
      dockHint.textContent = '邻居要回头了——先别按，等 TA 再哼歌！';
      actionMain.textContent = '先别动…';
      actionSub.textContent = prog > 0 ? '进度还在 · 等 TA 再哼歌' : 'TA 要回头了 · 等哼歌再按住';
    } else if (prog > 0) {
      dockHint.textContent = '走了一半——被发现了就快松手！';
      actionMain.textContent = '继续按住下楼！';
      actionSub.textContent = '松手就站住 · 刚才的进度还在';
    } else {
      dockHint.textContent = '趁现在没看你——按住下楼！';
      actionMain.textContent = '按住下楼！';
      actionSub.textContent = '按住别松 · 走完这层自动停';
    }
  }
  if (screen === 'playing' && !frozen && secs <= 10 && secs > 0 && secs !== lastLowSec) {
    lastLowSec = secs;
    sfx.tickLow(secs <= 3);
  }
}

function updateGaze() {
  let mode = 'safe', title = '快走！没在看你', sub = '趁现在没看你，按住下楼';
  if (state.result === 'win') {
    mode = 'safe'; title = '打卡成功！'; sub = '九点前冲进一楼，全勤保住';
  } else if (state.result) {
    mode = 'danger'; title = '迟到啦……'; sub = '看准了再下楼，下一趟别让邻居逮住';
  } else if (state.tick < state.caughtUntil) {
    mode = 'frozen'; title = '被拉住了……'; sub = '聊完这句，再找机会按住下楼';
  } else if (state.observer) {
    if (state.observer.watching) { mode = 'danger'; title = '别动！正看着你'; sub = '先松手！等 TA 哼起歌再按住'; }
    else if (state.observer.warning) { mode = 'warning'; title = '要回头了！'; sub = state.holding ? '快松手！别被抓个正着' : '先别按！等 TA 哼起歌再按住'; }
  }
  const key = mode + '|' + state.floor + '|' + (state.result || '') + '|' + title + '|' + sub;
  if (key !== lastGazeKey) {
    stage.dataset.gaze = mode;
    gazeBanner.className = 'gaze-banner ' + mode;
    gazeTitle.textContent = title;
    gazeSub.textContent = sub;
    lastGazeKey = key;
    lastGazeFloor = state.floor;
  }
}

function beginRun() {
  if (screen === 'playing' || screen === 'paused') return;
  const now = performance.now();
  sfx.unlock();
  const previousBest = Math.max(bestStored, Number(state.best) || 0);
  const rctx = nextRunCtx(now);
  if (state && state.result) {
    state = L.applyAction(state, state.selfId, { type: 'restart' }, rctx);
  } else {
    state = L.setup(rctx);
  }
  state.best = Math.max(Number(state.best) || 0, previousBest);
  runBestBefore = previousBest;
  lastEventId = state.serial || 0;
  acc = 0; holdWanted = false; lastFrame = now;
  stepAt = -99999; caughtAt = -99999; floats = [];
  chatHideAt = 0; comboHideAt = 0; lastGazeKey = ''; lastGazeFloor = -1; lastLowSec = -1;
  comboPop.hidden = true; chatBox.hidden = true;
  screen = 'playing';
  card.dataset.mode = 'start';
  applyScreen(); updateHud(); updateGaze();
  sfx.click();
  sr.textContent = '开始下楼。看准邻居没在看你，再按住不放。';
}

function finishRun(now) {
  if (screen === 'end') return;
  screen = 'end';
  holdWanted = false;
  const won = state.result === 'win';
  const leftSec = Math.max(0, L.timeLeftTicks(state, state.tick) / 30);
  const score = Number(state.score) || 0;
  const newBest = score > runBestBefore;
  if (newBest) { bestStored = score; storeSet(KEY_BEST, bestStored); }
  state.best = Math.max(Number(state.best) || 0, bestStored, score);
  card.dataset.mode = 'end';
  cardEyebrow.textContent = won ? '幸福里 7 号楼 · 全勤保住' : '幸福里 7 号楼 · 早高峰实录';
  cardTitle.innerHTML = won ? '打卡<span class="title-accent">成功</span>！' : '迟到<span class="title-accent">了</span>…';
  const lostWhy = (state.catches || 0) > 0
    ? '被拉住聊了几句，9 点就真的不等你了。'
    : '一路都在等邻居回头，9 点可不等人。';
  cardLede.innerHTML = won
    ? '一路憋住了招呼，你在 9:00 前冲进了 1 楼。<br>还富余 ' + leftSec.toFixed(1) + ' 秒，全勤奖到手。'
    : '还差 ' + Math.max(0, state.floor - 1) + ' 层才到 1 楼。<br>' + lostWhy;
  resTime.textContent = leftSec.toFixed(1);
  resCombo.textContent = String(state.bestCombo || 0);
  resNear.textContent = String(state.nearMisses || 0);
  resScore.textContent = String(score);
  resultGrid.hidden = false;
  startLabel.textContent = '再冲一次';
  startHint.textContent = '按 Enter / 空格马上重开';
  cardFoot.textContent = newBest && score > 0
    ? '新纪录！本次最佳 ' + state.best + ' 分'
    : '本次最佳 ' + Math.max(bestStored, state.best) + ' 分 · 看看你几点能打卡';
  applyScreen(); updateHud(); updateGaze();
  sr.textContent = (won ? '打卡成功！' : '迟到了。') + ' 本局 ' + score + ' 分。';
  if (won) sfx.win(); else sfx.loss();
}

function togglePause() {
  if (screen === 'playing') {
    holdWanted = false;
    if (state && state.holding) state = L.applyAction(state, state.selfId, { type: 'hold', on: false }, { tick: state.tick, now: performance.now() });
    screen = 'paused'; acc = 0;
    applyScreen(); updateHud(); sfx.pause(); sr.textContent = '已暂停。';
  } else if (screen === 'paused') {
    screen = 'playing'; acc = 0; lastFrame = performance.now();
    applyScreen(); sfx.click(); sr.textContent = '继续下楼。';
  }
}

function setHold(on) {
  if (!on) { holdWanted = false; return; }
  if (screen !== 'playing' || !state || state.result) return;
  if (state.tick < state.caughtUntil) return;
  if (!holdWanted) {
    holdWanted = true;
    sfx.unlock();
    sfx.tone(540, .035, { type: 'triangle', vol: .05 });
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.2, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  fpsFrames++;
  if (now - fpsStart >= 500) { fps = Math.round(fpsFrames * 1000 / (now - fpsStart)); fpsFrames = 0; fpsStart = now; }

  if (screen === 'playing' && state && !state.result) {
    acc += dt;
    let guard = 0;
    while (acc >= 1 / 30 && screen === 'playing' && state && !state.result && guard++ < 8) {
      acc -= 1 / 30;
      const tctx = { tick: (state.tick || 0) + 1, now };
      // Same order as game simulation: advance the world, drain its events, then apply our hold state for the next tick.
      state = L.applyAction(state, null, { type: 'tick' }, tctx);
      drainEvents(now);
      if (state.result) { finishRun(now); break; }
      if (holdWanted !== !!state.holding) {
        const ha = { type: 'hold', on: holdWanted };
        if (L.validateAction(state, state.selfId, ha, tctx)) state = L.applyAction(state, state.selfId, ha, tctx);
      }
    }
    if (screen === 'playing') { updateHud(); updateGaze(); }
  }

  if (!chatBox.hidden && chatHideAt && now >= chatHideAt) chatBox.hidden = true;
  if (!comboPop.hidden && comboHideAt && now >= comboHideAt) comboPop.hidden = true;

  draw(now, dt);
}

function draw(now, dt) {
  if (!g || artBroken) return;
  g.clearRect(0, 0, 720, 1280);
  try {
    drawScene(g, state, {
      now,
      stepAge: Math.max(0, (now - stepAt) / 1000),
      caughtAge: Math.max(0, (now - caughtAt) / 1000),
    });
  } catch (err) {
    artBroken = true;
    loadError.hidden = false;
    console.error('art render error', err);
    return;
  }
  if (!floats.length) return;
  const live = [];
  g.save();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const f of floats) {
    const k = (now - f.at) / f.life;
    if (k < 0 || k >= 1) continue;
    live.push(f);
    const y = f.y - Math.pow(k, .62) * 72;
    g.globalAlpha = Math.min(1, (1 - k) * 2.2);
    g.font = '900 ' + f.size + 'px "Microsoft YaHei", "PingFang SC", sans-serif';
    g.lineWidth = 10; g.strokeStyle = '#0a1426'; g.strokeText(f.text, f.x, y);
    g.fillStyle = f.color; g.fillText(f.text, f.x, y);
  }
  g.restore();
  floats = live;
}

// ---------- input ----------
startBtn.addEventListener('click', beginRun);
actionBtn.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  e.preventDefault();
  try { actionBtn.setPointerCapture(e.pointerId); } catch { /* not critical */ }
  setHold(true);
});
for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture']) actionBtn.addEventListener(evt, () => setHold(false));
actionBtn.addEventListener('contextmenu', (e) => e.preventDefault());
pauseBtn.addEventListener('click', togglePause);
resumeBtn.addEventListener('click', togglePause);
muteBtn.addEventListener('click', () => { setMute(!muted); sfx.unlock(); if (!muted) sfx.click(); });

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key;
  if (k === ' ' || k === 'Spacebar' || k === 'Enter') {
    e.preventDefault();
    if (screen === 'start' || screen === 'end') beginRun();
    else if (screen === 'playing') setHold(true);
    else if (screen === 'paused') togglePause();
  } else if (k === 'p' || k === 'P' || k === 'Escape') {
    e.preventDefault();
    togglePause();
  } else if (k === 'm' || k === 'M') {
    setMute(!muted); sfx.unlock();
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key;
  if (k === ' ' || k === 'Spacebar' || k === 'Enter') setHold(false);
});
window.addEventListener('blur', () => { holdWanted = false; });

document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'playing') togglePause();
});

let resizeRaf = 0;
window.addEventListener('resize', () => {
  cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(setUnit);
});
if (typeof ResizeObserver !== 'undefined') {
  try { new ResizeObserver(setUnit).observe(stage); } catch { /* older browsers */ }
}

// ---------- automation / test hooks ----------
window.__omGame = {
  getState() {
    const previewPhase = screen === 'start' ? 'start' : state.phase;
    return {
      ...state,
      phase: previewPhase,
      running: screen === 'playing',
      paused: screen === 'paused',
      screen,
      gaze: stage.dataset.gaze,
      timeLeftSeconds: Math.max(0, L.timeLeftTicks(state, state.tick) / 30),
      best: Math.max(bestStored, Number(state.best) || 0),
      holdWanted,
    };
  },
  getStats() {
    return { fps, screen, tick: state ? state.tick : 0, rafStarted };
  },
  sendAction(action) {
    if (!action) return false;
    if (typeof action === 'string') action = { type: action };
    if (action.type === 'hold') { if (screen !== 'playing') return false; setHold(!!action.on); return true; }
    if (action.type === 'start' || action.type === 'restart') {
      if (screen === 'start' || screen === 'end') { beginRun(); return true; }
      if (action.type === 'restart' && screen === 'playing') return false;
      return false;
    }
    if (action.type === 'pause') { if (screen !== 'paused') togglePause(); return true; }
    if (action.type === 'resume') { if (screen === 'paused') togglePause(); return true; }
    return false;
  },
};

// ---------- boot ----------
setUnit(); setMute(muted, false); applyScreen();
window.addEventListener('error', () => { loadError.hidden = false; });
window.addEventListener('unhandledrejection', () => { loadError.hidden = false; });
requestAnimationFrame((now) => {
  rafStarted = true; lastFrame = now; lastGazeKey = ''; lastGazeFloor = -1;
  updateHud(); updateGaze(); applyScreen();
  frame(now);
  if (new URLSearchParams(location.search).get('autostart') === '1') beginRun();
});

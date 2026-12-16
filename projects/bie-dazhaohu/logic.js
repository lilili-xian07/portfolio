// 《别打招呼！》 v2 — deterministic single-player stairwell stealth.
// Hold to sneak past each neighbor's door; release and the progress stays. Holding while watched gets you caught.
// Every run shuffles the encounters and timing. No imports, clock access or randomness outside ctx.random.

export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 30, serverTick: true };

export const config = {
  W: 720, H: 1280, tickRate: 30,
  duration: 1350,            // 45.0 seconds — keep the copy and cover in sync
  startFloor: 28, goalFloor: 1, totalFloors: 27,
  travelTicks: 12,           // holding for 0.4s gets you past one floor
  catchPenaltyTicks: 150,    // caught: -5.0 seconds
  freezeTicks: 33,           // caught: stuck chatting for 1.1 seconds
  nearMissTicks: 9,          // you finish with <=0.3s of the safe window left
  nearMissScore: 150,
  stepScore: 100,
  comboStepScore: 10,
  comboScoreCap: 20,
  timeBonusPerSecond: 20,
  warningTicks: 12,          // UI warns that a neighbor is about to look up
};

// Because every run shuffles this bag, people learn the look of each state — not a memorised floor list.
export const FLOOR_KINDS = [
  'aunt', 'dog', 'courier', 'worker', 'couple', 'heavy', 'urgent', 'aunt', 'worker',
  'dog', 'courier', 'heavy', 'couple', 'urgent', 'aunt', 'worker', 'dog', 'heavy',
  'couple', 'courier', 'urgent', 'aunt', 'worker', 'dog', 'couple', 'heavy', 'director',
];

export const KINDS = {
  worker: { name: '阿伟', role: '加班打工人', line: '阿伟！昨晚的日报交了没？正好，我给你讲讲！', color: '#2b7a78', accent: '#7de3c3', prop: 'coffee' },
  aunt: { name: '春梅阿姨', role: '整栋楼的红娘', line: '小强啊，对象找了伐？阿姨这儿有个特别合适的！', color: '#c86545', accent: '#ffd27d', prop: 'fan' },
  courier: { name: '小周', role: '快递小哥', line: '哥！正好，这箱猫砂帮您送上门！', color: '#e3a640', accent: '#ffedc2', prop: 'box' },
  couple: { name: '小陈 & 阿晴', role: '正在自拍的情侣', line: '快来帮我们拍张照！要拍得显瘦，再来二十张！', color: '#9b6bb5', accent: '#ffd6ec', prop: 'phone' },
  dog: { name: '王叔 & 来福', role: '遛狗二人组', line: '来福，快叫哥哥！再握个手，转个圈！', color: '#4e8c64', accent: '#ffcf66', prop: 'leash' },
  heavy: { name: '老赵', role: '添置大件家电', line: '搭把手！新冰箱，就差最后一层了！', color: '#8d5d49', accent: '#d8e3d5', prop: 'fridge' },
  urgent: { name: '林姐', role: '赶着送加急文件', line: '看见我那份加急文件没？就差你签字了！', color: '#b5485c', accent: '#ffe0a8', prop: 'folder' },
  director: { name: '方主任', role: '2F 打卡守门人', line: '哪个部门的？打卡了没？来，说说最近的工作！', color: '#394a72', accent: '#f3d784', prop: 'clipboard' },
};

function fallbackRng(seed) {
  let s = (seed >>> 0) || 1;
  return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

function shuffleKinds(rnd) {
  const bag = FLOOR_KINDS.slice(0, -1);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const t = bag[i]; bag[i] = bag[j]; bag[j] = t;
  }
  bag.push('director');
  return bag;
}

// Build this run's encounter order and rhythm. ctx.random makes this reproducible in simulation.
function buildSchedule(rnd) {
  const kinds = shuffleKinds(rnd);
  const list = [];
  for (let i = 0; i < config.totalFloors; i++) {
    let safe, danger, stage;
    if (i < 9) { stage = 0; safe = 36 + Math.floor(rnd() * 11); danger = 32 + Math.floor(rnd() * 9); }
    else if (i < 18) { stage = 1; safe = 23 + Math.floor(rnd() * 6); danger = 32 + Math.floor(rnd() * 9); }
    else { stage = 2; safe = 18 + Math.floor(rnd() * 6); danger = 34 + Math.floor(rnd() * 9); }
    if (i === config.totalFloors - 1) { stage = 2; safe = 21; danger = 36; }
    const period = safe + danger;
    const offset = Math.floor(rnd() * period);
    list.push({ idx: i, floor: config.startFloor - i, kind: kinds[i], safeTicks: safe, dangerTicks: danger, period, offset, stage });
  }
  return list;
}

// Pure observation for one floor at an absolute tick.
export function observe(schedule, floor, tick) {
  if (floor <= config.goalFloor) {
    return { floor, idx: config.totalFloors, kind: 'exit', name: '打卡机', line: '', watching: false, remainTicks: 0, safeTicks: 1, dangerTicks: 0, period: 1, stage: 3 };
  }
  const idx = Math.max(0, Math.min(config.totalFloors - 1, config.startFloor - floor));
  const sp = schedule && schedule[idx];
  if (!sp) return { floor, idx, kind: 'director', name: '方主任', line: '', watching: false, remainTicks: 0, safeTicks: 1, dangerTicks: 0, period: 1, stage: 2, warning: false };
  const pos = ((tick + sp.offset) % sp.period + sp.period) % sp.period;
  const watching = pos >= sp.safeTicks;
  const remainTicks = watching ? sp.period - pos : sp.safeTicks - pos;
  const info = KINDS[sp.kind];
  return { floor, idx, kind: sp.kind, name: info.name, line: info.line, watching, remainTicks, safeTicks: sp.safeTicks, dangerTicks: sp.dangerTicks, period: sp.period, stage: sp.stage, warning: !watching && remainTicks <= config.warningTicks };
}

function event(state, kind, extra = {}) {
  state.events.push({ id: ++state.serial, kind, tick: state.tick, ...extra });
  if (state.events.length > 48) state.events.shift();
}
function leftTicks(state, tick) {
  return Math.max(0, config.duration - (tick - state.startTick) - state.penaltyTicks);
}
export function timeLeftTicks(state, tick = state.tick) { return leftTicks(state, tick); }
function syncPlayer(state) {
  const p = state.players[state.selfId];
  if (p) { p.x = state.score; p.z = state.floor; p.connected = true; p.holding = !!state.holding; p.progress = state.progress || 0; }
}
function setObserver(state, tick) { state.observer = observe(state.schedule, state.floor, tick); }
function endLoss(state, reason) {
  if (state.result) return;
  state.result = 'loss'; state.phase = 'loss'; state.reason = reason;
  event(state, 'loss', { reason });
}
function finishFloor(state, ctx) {
  const o = state.observer;
  const fromFloor = state.floor;
  const near = o.remainTicks <= config.nearMissTicks;
  state.progress = 0;
  state.holding = false;
  state.floor = Math.max(config.goalFloor, state.floor - 1);
  state.steps++;
  state.combo++;
  if (state.combo > state.bestCombo) state.bestCombo = state.combo;
  const gain = config.stepScore + Math.min(state.combo, config.comboScoreCap) * config.comboStepScore + (near ? config.nearMissScore : 0);
  state.score += gain;
  if (near) state.nearMisses++;
  event(state, 'step', { fromFloor, toFloor: state.floor, gain, combo: state.combo, nearMiss: near, nearMissScore: near ? config.nearMissScore : 0 });
  if (state.floor <= config.goalFloor) {
    const timeBonus = Math.floor(leftTicks(state, ctx.tick) / config.tickRate) * config.timeBonusPerSecond;
    state.score += timeBonus;
    state.result = 'win'; state.phase = 'win'; state.reason = 'checkin';
    setObserver(state, ctx.tick);
    event(state, 'win', { timeBonus, timeLeftSeconds: leftTicks(state, ctx.tick) / config.tickRate });
    syncPlayer(state);
    return;
  }
  setObserver(state, ctx.tick);
  syncPlayer(state);
}

// Latest fresh state, used only by referenceRoute in the same runtime invocation.
let lastInitial = null;

// ---------- six required exports ----------
export function setup(ctx, players) {
  const c = ctx || {};
  const baseTick = Number.isFinite(c.tick) ? c.tick : 0;
  const id = (players && players[0]) || 'player-1';
  const rnd = typeof c.random === 'function' ? c.random : fallbackRng(0x9e3779b9);
  const schedule = buildSchedule(rnd);
  const s = {
    selfId: id, players: { [id]: { id, x: 0, z: config.startFloor, connected: true, holding: false, progress: 0 } },
    tick: baseTick, startTick: baseTick, floor: config.startFloor, steps: 0,
    progress: 0, holding: false,
    penaltyTicks: 0, caughtUntil: baseTick, result: null, phase: 'playing', reason: null,
    score: 0, combo: 0, bestCombo: 0, nearMisses: 0, catches: 0, best: 0,
    observer: null, events: [], serial: 0, schedule,
  };
  s.observer = observe(schedule, s.floor, baseTick);
  lastInitial = JSON.parse(JSON.stringify(s));
  return s;
}

// Active action: hold true/false. Restart is accepted only on the end screen.
export function validateAction(state, playerId, action, ctx) {
  if (!action || typeof action !== 'object' || !state || !state.players || !state.players[playerId]) return false;
  if (action.type === 'restart') return !!state.result;
  if (state.result) return false;
  if (action.type !== 'hold' || typeof action.on !== 'boolean') return false;
  if (action.on === true && ctx && Number.isFinite(ctx.tick) && ctx.tick < state.caughtUntil) return false;
  return true;
}

export function applyAction(state, playerId, action, ctx) {
  if (!action || typeof action !== 'object') return state;
  if (playerId === null) {
    if (action.type !== 'tick' || state.result) return state;
    state.tick = ctx.tick;
    if (leftTicks(state, ctx.tick) <= 0) { endLoss(state, 'late'); syncPlayer(state); return state; }

    const wasWatching = !!state.observer.watching;
    setObserver(state, ctx.tick);
    if (state.observer.watching !== wasWatching) {
      if (state.observer.watching) event(state, 'watch', { who: state.observer.kind });
      else event(state, 'relax', { who: state.observer.kind, remainTicks: state.observer.remainTicks });
    }

    // Still holding when the neighbor looks up: caught before another step counts.
    if (state.holding && state.observer.watching) {
      state.holding = false;
      state.progress = 0;
      state.caughtUntil = ctx.tick + config.freezeTicks;
      state.catches++;
      state.combo = 0;
      state.penaltyTicks += config.catchPenaltyTicks;
      event(state, 'caught', { who: state.observer.kind, name: state.observer.name, line: state.observer.line, penaltySeconds: config.catchPenaltyTicks / config.tickRate, freezeSeconds: config.freezeTicks / config.tickRate, floor: state.floor });
      if (leftTicks(state, ctx.tick) <= 0) endLoss(state, 'late');
      syncPlayer(state);
      return state;
    }

    if (state.holding && !state.observer.watching) {
      state.progress = (state.progress || 0) + 1;
      if (state.progress >= config.travelTicks) finishFloor(state, ctx);
    }
    syncPlayer(state);
    return state;
  }
  if (!validateAction(state, playerId, action, ctx)) return state;
  if (action.type === 'restart') {
    const fresh = setup(ctx, [playerId]);
    fresh.best = Math.max(Number(state.best) || 0, Number(state.score) || 0, Number(state.players && state.players[playerId] && state.players[playerId].best) || 0);
    return fresh;
  }
  // hold: the actual progress is advanced on the next tick, so the world always ticks first.
  state.holding = action.on === true;
  syncPlayer(state);
  return state;
}

export function isGameOver(state, ctx) {
  return { over: !!state.result, winners: state.result === 'win' ? [state.selfId] : [] };
}

export function viewFor(state, playerId, ctx) { return { ...state, rules: config, tickRate: meta.tickRate }; }

// ---------- reference route (validated hold actions only) ----------
export function pilot(state, ctx) {
  if (!state || state.result || state.holding) return null;
  const at = ctx && Number.isFinite(ctx.tick) ? ctx.tick : state.tick;
  if (at < state.caughtUntil) return null;
  const next = observe(state.schedule, state.floor, at + 1);
  const need = config.travelTicks - (state.progress || 0);
  if (!next.watching && next.remainTicks >= need) return { type: 'hold', on: true };
  return null;
}

export function referenceRoute(playerIndex = 0) {
  let s = lastInitial ? JSON.parse(JSON.stringify(lastInitial)) : setup({ tick: 0, now: 0 }, ['player-1']);
  const ctx = { tick: 0, now: 0 };
  const route = [];
  for (let tick = 1; tick <= config.duration + 5 && !s.result; tick++) {
    ctx.tick = tick; ctx.now = tick * 1000 / meta.tickRate;
    s = applyAction(s, null, { type: 'tick' }, ctx);
    if (s.result) break;
    const a = pilot(s, ctx);
    if (a && validateAction(s, s.selfId, a, ctx)) {
      const last = route[route.length - 1];
      if (last && last.toTick === tick - 1 && last.action.type === a.type && last.action.on === a.on) last.toTick = tick;
      else route.push({ fromTick: tick, toTick: tick, action: a });
      s = applyAction(s, s.selfId, a, ctx);
    }
  }
  return route.slice(0, 1000);
}

export function summarize(state) {
  return { phase: state.result ?? state.phase, floor: state.floor, steps: state.steps, score: state.score, timeLeftSeconds: Math.round(leftTicks(state, state.tick) / meta.tickRate * 10) / 10, bestCombo: state.bestCombo, nearMisses: state.nearMisses, catches: state.catches, progress: state.progress, holding: state.holding, result: state.result, reason: state.reason || null };
}

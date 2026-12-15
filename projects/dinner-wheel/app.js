(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const STORAGE_KEY = 'dinner-wheel-v1';
  const MIN_OPTIONS = 4;
  const MAX_OPTIONS = 12;
  const HISTORY_LIMIT = 6;
  const MAX_NAME_LENGTH = 4;
  const BULB_COUNT = 30;
  const RIM_COLOR = '#2A1B13';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FONT_UI = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Hiragino Sans GB", sans-serif';
  const FONT_EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif';

  const SEGMENT_PALETTE = [
    { bg: '#E4572E', fg: '#FFF8EA' },
    { bg: '#F3BC4C', fg: '#2A1B13' },
    { bg: '#1F6F78', fg: '#FFF8EA' },
    { bg: '#F08A4B', fg: '#2A1B13' },
    { bg: '#7B3F2A', fg: '#FFF8EA' },
    { bg: '#F5D77A', fg: '#2A1B13' },
    { bg: '#C8443C', fg: '#FFF8EA' },
    { bg: '#EA6A47', fg: '#2A1B13' },
    { bg: '#3F7D5B', fg: '#FFF8EA' },
    { bg: '#A9BE73', fg: '#2A1B13' },
    { bg: '#2C3E50', fg: '#FFF8EA' },
    { bg: '#D9A441', fg: '#2A1B13' }
  ];

  const DEFAULT_OPTIONS = [
    { name: '火锅', emoji: '🍲' },
    { name: '烤肉', emoji: '🥩' },
    { name: '日料', emoji: '🍣' },
    { name: '烧烤', emoji: '🍢' },
    { name: '麻辣烫', emoji: '🍜' },
    { name: '披萨', emoji: '🍕' },
    { name: '炸鸡', emoji: '🍗' },
    { name: '小龙虾', emoji: '🦞' },
    { name: '湘菜', emoji: '🥘' },
    { name: '轻食', emoji: '🥗' }
  ];

  const EMOJI_CHOICES = [
    '🍲', '🥩', '🍣', '🍢', '🍜', '🍕', '🍗', '🦞',
    '🥘', '🥗', '🍔', '🍟', '🌮', '🍛', '🥟', '🍚',
    '🍱', '🥙', '🍤', '🍝', '🌯', '🥪', '🍳', '🍽️'
  ];

  const RESULT_NOTES = {
    '火锅': '热气腾腾，今晚就涮它！',
    '烤肉': '滋滋冒油，快乐翻倍。',
    '日料': '清爽一点，精致一餐。',
    '烧烤': '烟火气，才是夜晚的灵魂。',
    '麻辣烫': '麻辣鲜香，一碗满足。',
    '披萨': '芝士拉丝，快乐也拉丝。',
    '炸鸡': '酥脆一口，烦恼清零。',
    '小龙虾': '戴上手套，开剥！',
    '湘菜': '无辣不欢，多干两碗饭。',
    '轻食': '给肠胃放个假。'
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    wheelArea: $('wheelArea'),
    canvas: $('wheelCanvas'),
    pointer: $('pointer'),
    hubBtn: $('hubBtn'),
    hubMain: $('hubMain'),
    hubSub: $('hubSub'),
    spinBtn: $('spinBtn'),
    spinBtnLabel: $('spinBtnLabel'),
    optionCount: $('optionCount'),
    resultCard: $('resultCard'),
    resultKicker: $('resultKicker'),
    resultBadge: $('resultBadge'),
    resultEmoji: $('resultEmoji'),
    resultName: $('resultName'),
    resultDesc: $('resultDesc'),
    resultFootText: $('resultFootText'),
    historyList: $('historyList'),
    clearHistoryBtn: $('clearHistoryBtn'),
    editMenuBtn: $('editMenuBtn'),
    soundToggle: $('soundToggle'),
    soundLabel: $('soundLabel'),
    menuDialog: $('menuDialog'),
    menuList: $('menuList'),
    menuError: $('menuError'),
    addEmojiBtn: $('addEmojiBtn'),
    addNameInput: $('addNameInput'),
    addOptionBtn: $('addOptionBtn'),
    resetOptionsBtn: $('resetOptionsBtn'),
    doneMenuBtn: $('doneMenuBtn'),
    closeMenuBtn: $('closeMenuBtn'),
    toast: $('toast'),
    confettiCanvas: $('confettiCanvas')
  };

  const ctx = el.canvas.getContext('2d');
  const confettiCtx = el.confettiCanvas.getContext('2d');

  let options = [];
  let history = [];
  let idSeed = 1;
  let addEmoji = '🍽️';
  let menuMessageTimer = null;
  let toastTimer = null;

  const view = { w: 0, h: 0, dpr: 1 };

  let rotation = 0;
  let spinning = false;
  let spinStart = 0;
  let spinDuration = 0;
  let spinFrom = 0;
  let spinTo = 0;
  let targetIndex = 0;
  let lastTickIndex = 0;
  let lastTickAt = 0;
  let pointerKick = 0;
  let settlePulse = 0;
  let rafId = null;

  /* ---------- Small helpers ---------- */

  function random01() {
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        return arr[0] / 4294967296;
      }
    } catch (error) {
      /* fall through to Math.random */
    }
    return Math.random();
  }

  function normalizeAngle(angle) {
    return ((angle % TAU) + TAU) % TAU;
  }

  function charLength(text) {
    return Array.from(text).length;
  }

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  function formatTime(ts) {
    const date = new Date(ts);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    const clock = pad2(date.getHours()) + ':' + pad2(date.getMinutes());
    if (date.toDateString() === now.toDateString()) return clock;
    return (date.getMonth() + 1) + '月' + date.getDate() + '日 ' + clock;
  }

  function cycleEmoji(current, step) {
    const found = EMOJI_CHOICES.indexOf(current);
    const next = ((found < 0 ? 0 : found) + step + EMOJI_CHOICES.length * 2) % EMOJI_CHOICES.length;
    return EMOJI_CHOICES[next];
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.classList.remove('show');
    }, 2200);
  }

  /* ---------- Sound ---------- */

  const sound = {
    enabled: true,
    ctx: null,

    ensure: function () {
      if (!this.ctx) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return null;
        try {
          this.ctx = new AudioCtor();
        } catch (error) {
          return null;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },

    tone: function (freq, delay, duration, type, volume) {
      const audio = this.ctx;
      if (!audio) return;
      const start = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(start);
      osc.stop(start + duration + 0.03);
    },

    tick: function (strength) {
      if (!this.enabled) return;
      if (!this.ensure()) return;
      const freq = 720 + Math.random() * 360;
      this.tone(freq, 0, 0.045, 'triangle', 0.026 * (strength == null ? 1 : strength));
    },

    win: function () {
      if (!this.enabled) return;
      if (!this.ensure()) return;
      const notes = [
        { freq: 523.25, delay: 0 },
        { freq: 659.25, delay: 0.11 },
        { freq: 783.99, delay: 0.22 },
        { freq: 1046.5, delay: 0.36 }
      ];
      for (let i = 0; i < notes.length; i += 1) {
        this.tone(notes[i].freq, notes[i].delay, 0.46, 'triangle', 0.052);
        this.tone(notes[i].freq / 2, notes[i].delay, 0.34, 'sine', 0.022);
      }
    }
  };

  function updateSoundUI() {
    el.soundToggle.setAttribute('aria-pressed', String(sound.enabled));
    el.soundToggle.title = sound.enabled ? '关闭音效' : '开启音效';
    el.soundLabel.textContent = sound.enabled ? '音效开' : '音效关';
  }

  /* ---------- Options & persistence ---------- */

  function createOption(raw) {
    return {
      id: idSeed++,
      name: raw.name,
      emoji: raw.emoji,
      bg: '',
      fg: ''
    };
  }

  function defaultOptionSet() {
    return DEFAULT_OPTIONS.map(function (item) {
      return createOption(item);
    });
  }

  function applyPalette() {
    options.forEach(function (option, index) {
      const color = SEGMENT_PALETTE[index % SEGMENT_PALETTE.length];
      option.bg = color.bg;
      option.fg = color.fg;
    });
  }

  function readStorage() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        options: options.map(function (option) {
          return { name: option.name, emoji: option.emoji };
        }),
        history: history,
        sound: sound.enabled
      }));
    } catch (error) {
      /* storage can be unavailable (private mode, file restrictions, etc.) */
    }
  }

  function initState() {
    const saved = readStorage();
    let loaded = [];

    if (saved && Array.isArray(saved.options)) {
      const seen = new Set();
      saved.options.forEach(function (raw) {
        if (!raw || typeof raw.name !== 'string') return;
        const name = raw.name.trim();
        if (!name || charLength(name) > MAX_NAME_LENGTH || seen.has(name)) return;
        let emoji = typeof raw.emoji === 'string' ? raw.emoji.trim() : '';
        if (!emoji || charLength(emoji) > 8) emoji = '🍽️';
        seen.add(name);
        loaded.push(createOption({ name: name, emoji: emoji }));
      });
      if (loaded.length < MIN_OPTIONS || loaded.length > MAX_OPTIONS) loaded = [];
    }

    options = loaded.length ? loaded : defaultOptionSet();
    applyPalette();

    if (saved && Array.isArray(saved.history)) {
      history = [];
      saved.history.forEach(function (entry) {
        if (!entry || typeof entry.name !== 'string') return;
        const option = options.find(function (item) { return item.name === entry.name; });
        if (!option) return;
        const ts = Number.isFinite(entry.ts) ? entry.ts : Date.now();
        history.push({ name: option.name, emoji: option.emoji, color: option.bg, ts: ts });
      });
      history = history.slice(0, HISTORY_LIMIT);
    }

    sound.enabled = !saved || saved.sound !== false;
  }

  function syncOptionMeta() {
    el.optionCount.textContent = String(options.length);
    const names = options.map(function (option) { return option.name; }).join('、');
    el.canvas.setAttribute('aria-label', '晚餐转盘，候选：' + names + '。点击转盘或开始按钮随机选择今晚的晚餐。');
  }

  function canvasRgba(hex, alpha) {
    const clean = String(hex || '').replace('#', '');
    if (clean.length !== 6) return 'rgba(255,255,255,' + alpha + ')';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function syncHistoryToOptions() {
    history = history
      .map(function (entry) {
        const option = options.find(function (item) { return item.name === entry.name; });
        if (!option) return null;
        return { name: option.name, emoji: option.emoji, color: option.bg, ts: entry.ts };
      })
      .filter(Boolean)
      .slice(0, HISTORY_LIMIT);
  }

  function optionsChanged() {
    applyPalette();
    syncOptionMeta();
    syncHistoryToOptions();
    currentWinner = null;
    renderResult('idle');
    renderHistory();
    saveState();
    if (!spinning && rafId === null) draw(performance.now());
  }

  /* ---------- Wheel drawing ---------- */

  function resizeWheel() {
    const rect = el.wheelArea.getBoundingClientRect();
    const w = Math.round(rect.width);
    if (w < 10) return;
    const h = Math.round(rect.height) || w;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (view.w === w && view.h === h && view.dpr === dpr) return;
    view.w = w;
    view.h = h;
    view.dpr = dpr;
    el.canvas.width = Math.round(w * dpr);
    el.canvas.height = Math.round(h * dpr);
    if (!spinning && rafId === null) draw(performance.now());
  }

  function bulbLevel(index, now) {
    if (spinning) {
      const t = (now - spinStart) / 1000;
      return 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(index * 1.37 - t * 14));
    }
    if (settlePulse > 0.004) {
      return 1 - settlePulse * 0.5 * (0.5 + 0.5 * Math.sin(now * 0.018 + index * 0.7));
    }
    return 1;
  }

  function draw(now) {
    const time = now == null ? performance.now() : now;
    const w = view.w;
    const h = view.h;
    if (!w || !h || !ctx) return;

    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const R = w * 0.402;
    const rim = w * 0.036;
    const outer = R + rim;
    const n = options.length;

    if (!n) return;

    /* Outer rim with soft drop shadow */
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, TAU);
    ctx.shadowColor = 'rgba(42, 27, 19, 0.3)';
    ctx.shadowBlur = w * 0.042;
    ctx.shadowOffsetY = w * 0.02;
    ctx.fillStyle = RIM_COLOR;
    ctx.fill();
    ctx.restore();

    /* Coloured segments and labels, clipped to the wheel disc */
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    const seg = TAU / n;
    for (let i = 0; i < n; i += 1) {
      const a0 = i * seg;
      const a1 = a0 + seg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R, a0, a1);
      ctx.closePath();
      ctx.fillStyle = options[i].bg;
      ctx.fill();
    }

    /* Divider lines */
    ctx.lineWidth = Math.max(1.8, w * 0.005);
    ctx.strokeStyle = 'rgba(255, 248, 234, 0.64)';
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i += 1) {
      const a = i * seg;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(ca * R * 0.29, sa * R * 0.29);
      ctx.lineTo(ca * R, sa * R);
      ctx.stroke();
    }

    /* Labels: kept upright in wheel space so the winner at the top is easy to read */
    const labelR = R * 0.675;
    const halfChord = labelR * Math.sin(seg / 2) * 0.87;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < n; i += 1) {
      const item = options[i];
      const len = charLength(item.name);
      const mid = (i + 0.5) * seg;
      const lx = Math.cos(mid) * labelR;
      const ly = Math.sin(mid) * labelR;
      const baseFont = w * (n <= 6 ? 0.052 : len <= 2 ? 0.047 : len === 3 ? 0.043 : 0.0365);
      const fontSize = Math.min(baseFont, (halfChord * 2) / len);

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(-rotation);

      ctx.font = (w * 0.052) + 'px ' + FONT_EMOJI;
      ctx.fillStyle = item.fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.emoji, 0, -R * 0.076);

      ctx.font = '800 ' + fontSize + 'px ' + FONT_UI;
      ctx.fillText(item.name, 0, R * 0.066);
      ctx.restore();
    }

    /* Soft top-left highlight and outer edge shading */
    const gloss = ctx.createRadialGradient(-R * 0.35, -R * 0.4, 0, -R * 0.1, -R * 0.1, R * 1.25);
    gloss.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    gloss.addColorStop(0.42, 'rgba(255, 255, 255, 0)');
    gloss.addColorStop(1, 'rgba(42, 27, 19, 0.12)');
    ctx.fillStyle = gloss;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.fill();

    ctx.restore();

    /* Cream ring between segments and the dark rim */
    ctx.beginPath();
    ctx.arc(cx, cy, R - w * 0.003, 0, TAU);
    ctx.lineWidth = w * 0.007;
    ctx.strokeStyle = 'rgba(255, 248, 234, 0.82)';
    ctx.stroke();

    /* Little lights around the rim */
    for (let i = 0; i < BULB_COUNT; i += 1) {
      const angle = -Math.PI / 2 + ((i + 0.5) * TAU) / BULB_COUNT;
      const bx = cx + Math.cos(angle) * (R + rim * 0.5);
      const by = cy + Math.sin(angle) * (R + rim * 0.5);
      const level = bulbLevel(i, time);

      ctx.save();
      ctx.globalAlpha = level;
      ctx.beginPath();
      ctx.arc(bx, by, Math.max(2.1, w * 0.0062), 0, TAU);
      ctx.fillStyle = i % 2 === 0 ? '#FFE4AA' : '#F5B946';
      ctx.shadowColor = 'rgba(255, 190, 85, 0.9)';
      ctx.shadowBlur = w * 0.012 * level;
      ctx.fill();
      ctx.restore();
    }
  }

  function pointerIndexFor(rot) {
    const n = options.length;
    const seg = TAU / n;
    const local = normalizeAngle(-Math.PI / 2 - rot);
    return Math.min(n - 1, Math.floor(local / seg));
  }

  function updatePointer() {
    const angle = (-11 * pointerKick).toFixed(2);
    el.pointer.style.transform = 'translateX(-50%) rotate(' + angle + 'deg)';
  }

  /* ---------- Result panel ---------- */

  function clearCardColors() {
    const props = ['--card-bg', '--card-fg', '--card-soft', '--card-line', '--card-glow'];
    for (let i = 0; i < props.length; i += 1) {
      el.resultCard.style.removeProperty(props[i]);
    }
  }

  function renderResult(state, option) {
    el.resultCard.dataset.state = state;

    if (state === 'result' && option) {
      const lightText = option.fg === '#FFF8EA';
      el.resultCard.style.setProperty('--card-bg', option.bg);
      el.resultCard.style.setProperty('--card-fg', option.fg);
      el.resultCard.style.setProperty('--card-soft', lightText ? 'rgba(255, 248, 234, 0.17)' : 'rgba(42, 27, 19, 0.08)');
      el.resultCard.style.setProperty('--card-line', lightText ? 'rgba(255, 248, 234, 0.26)' : 'rgba(42, 27, 19, 0.14)');
      el.resultCard.style.setProperty('--card-glow', lightText ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.34)');

      el.resultKicker.textContent = '今晚就吃';
      el.resultBadge.textContent = '转盘钦定';
      el.resultEmoji.textContent = option.emoji;
      el.resultName.textContent = option.name;
      el.resultDesc.textContent = RESULT_NOTES[option.name] || '就它了，今晚不纠结。';
      el.resultFootText.textContent = '不满意？那就再转一次';
      return;
    }

    clearCardColors();

    if (state === 'spinning') {
      el.resultKicker.textContent = '今晚吃啥';
      el.resultBadge.textContent = '转动中';
      el.resultEmoji.textContent = '🌀';
      el.resultName.textContent = '正在帮你选…';
      el.resultDesc.textContent = '别急，好吃的马上揭晓。';
      el.resultFootText.textContent = '转盘正在随机翻牌';
      return;
    }

    el.resultKicker.textContent = '今晚就吃';
    el.resultBadge.textContent = '等待开转';
    el.resultEmoji.textContent = '?';
    el.resultName.textContent = '交给运气吧';
    el.resultDesc.textContent = '点击「开始转盘」，' + options.length + ' 道晚餐随机翻牌。';
    el.resultFootText.textContent = '结果纯属随机，专治选择困难';
  }

  let currentWinner = null;

  function renderHistory() {
    el.historyList.replaceChildren();
    el.clearHistoryBtn.disabled = spinning || history.length === 0;

    if (!history.length) {
      const empty = document.createElement('li');
      empty.className = 'history-empty';
      empty.textContent = '还没有记录，第一顿由转盘决定。';
      el.historyList.appendChild(empty);
      return;
    }

    history.forEach(function (entry) {
      const li = document.createElement('li');
      li.className = 'history-item';

      const swatch = document.createElement('span');
      swatch.className = 'history-swatch';
      swatch.textContent = entry.emoji;
      swatch.style.background = entry.color;

      const name = document.createElement('span');
      name.className = 'history-name';
      name.textContent = entry.name;

      const time = document.createElement('span');
      time.className = 'history-time';
      time.textContent = formatTime(entry.ts);

      li.appendChild(swatch);
      li.appendChild(name);
      li.appendChild(time);
      el.historyList.appendChild(li);
    });
  }

  function addHistory(option) {
    history.unshift({
      name: option.name,
      emoji: option.emoji,
      color: option.bg,
      ts: Date.now()
    });
    history = history.slice(0, HISTORY_LIMIT);
    saveState();
    renderHistory();
  }

  /* ---------- Confetti ---------- */

  const confetti = {
    pieces: [],
    rafId: null,
    last: 0,
    w: 0,
    h: 0,
    dpr: 1,

    size: function () {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (this.w === w && this.h === h && this.dpr === dpr) return;
      this.w = w;
      this.h = h;
      this.dpr = dpr;
      el.confettiCanvas.width = Math.round(w * dpr);
      el.confettiCanvas.height = Math.round(h * dpr);
    },

    burst: function () {
      if (REDUCED_MOTION) return;
      this.size();

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cardRect = el.resultCard.getBoundingClientRect();
      const wheelRect = el.wheelArea.getBoundingClientRect();
      const sources = [];

      if (wheelRect.bottom > 0 && wheelRect.top < h) {
        sources.push({
          x: wheelRect.left + wheelRect.width / 2,
          y: wheelRect.top + wheelRect.height / 2,
          count: 56,
          spread: 12
        });
      }
      if (cardRect.bottom > 0 && cardRect.top < h) {
        sources.push({
          x: cardRect.left + cardRect.width / 2,
          y: cardRect.top + cardRect.height * 0.42,
          count: 44,
          spread: 10
        });
      }
      if (!sources.length) {
        sources.push({ x: w / 2, y: h * 0.35, count: 70, spread: 12 });
      }

      const colors = ['#E85533', '#F3BC4C', '#1F6F78', '#F08A4B', '#FFF8EA', '#C8443C', '#A9BE73', '#3F7D5B'];

      for (let s = 0; s < sources.length; s += 1) {
        const src = sources[s];
        for (let i = 0; i < src.count; i += 1) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
          const speed = (0.5 + Math.random() * 0.9) * src.spread;
          const size = 6 + Math.random() * 7;
          const maxLife = 78 + Math.random() * 42;
          this.pieces.push({
            x: src.x + (Math.random() - 0.5) * 12,
            y: src.y + (Math.random() - 0.5) * 12,
            vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3,
            vy: Math.sin(angle) * speed - 1.5,
            gravity: 0.3 + Math.random() * 0.12,
            size: size,
            color: colors[Math.floor(Math.random() * colors.length)],
            rot: Math.random() * TAU,
            vr: (Math.random() - 0.5) * 0.4,
            shape: Math.random() < 0.34 ? 'circle' : 'rect',
            life: maxLife,
            maxLife: maxLife,
            wobble: Math.random() * TAU,
            wobbleSpeed: 0.07 + Math.random() * 0.09,
            tilt: 0.35 + Math.random() * 0.55
          });
        }
      }

      if (this.pieces.length > 220) this.pieces.splice(0, this.pieces.length - 220);
      if (this.rafId === null) {
        this.last = performance.now();
        this.rafId = requestAnimationFrame(this.frame.bind(this));
      }
    },

    frame: function (now) {
      this.rafId = null;
      const dt = Math.min(2.2, Math.max(0.25, (now - this.last) / 16.6667));
      this.last = now;

      const c = confettiCtx;
      if (!c) return;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      c.clearRect(0, 0, this.w, this.h);

      const alive = [];
      for (let i = 0; i < this.pieces.length; i += 1) {
        const p = this.pieces[i];
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(0.992, dt);
        p.vy *= Math.pow(0.994, dt);
        p.wobble += p.wobbleSpeed * dt;
        p.x += (p.vx + Math.sin(p.wobble) * 0.55) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.life -= dt;

        if (p.life <= 0 || p.y > this.h + 50 || p.x < -70 || p.x > this.w + 70) continue;
        alive.push(p);

        c.save();
        c.globalAlpha = Math.min(1, p.life / 26);
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.fillStyle = p.color;
        if (p.shape === 'circle') {
          c.beginPath();
          c.ellipse(0, 0, p.size * 0.36, p.size * 0.36 * (0.45 + 0.55 * Math.abs(Math.cos(p.wobble))), 0, 0, TAU);
          c.fill();
        } else {
          c.fillRect(-p.size / 2, -p.size * 0.28 * p.tilt, p.size, p.size * 0.56 * p.tilt);
        }
        c.restore();
      }

      this.pieces = alive;
      if (alive.length) {
        this.rafId = requestAnimationFrame(this.frame.bind(this));
      } else {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, el.confettiCanvas.width, el.confettiCanvas.height);
      }
    }
  };

  /* ---------- Spin ---------- */

  function setSpinningUI(flag) {
    el.spinBtn.disabled = flag;
    el.hubBtn.disabled = flag;
    el.editMenuBtn.disabled = flag;
    el.clearHistoryBtn.disabled = flag || history.length === 0;

    el.spinBtn.classList.toggle('is-spinning', flag);
    el.spinBtn.setAttribute('aria-busy', String(flag));
    el.spinBtnLabel.textContent = flag ? '转盘转动中' : '开始转盘';

    el.hubMain.textContent = flag ? '转…' : '开转';
    el.hubSub.textContent = flag ? 'LUCKY' : 'SPIN';
    el.hubBtn.setAttribute('aria-label', flag ? '转盘转动中' : '开转转盘');
  }

  function startSpin() {
    if (spinning || !options.length) return;

    const n = options.length;
    const seg = TAU / n;
    const winner = Math.floor(random01() * n);
    const jitter = (random01() - 0.5) * seg * 0.56;
    const centerAngle = (winner + 0.5) * seg + jitter;
    const desiredRotation = normalizeAngle(-Math.PI / 2 - centerAngle);
    const rounds = REDUCED_MOTION ? 2 : 6 + Math.floor(random01() * 3);
    const delta = normalizeAngle(desiredRotation - normalizeAngle(rotation)) + rounds * TAU;

    targetIndex = winner;
    spinning = true;
    spinFrom = rotation;
    spinTo = rotation + delta;
    spinStart = performance.now();
    spinDuration = REDUCED_MOTION ? 1400 : 4300 + rounds * 90;
    lastTickIndex = pointerIndexFor(rotation);
    lastTickAt = 0;
    pointerKick = 0;
    settlePulse = 0;

    if (sound.enabled) sound.ensure();

    setSpinningUI(true);
    renderResult('spinning');

    if (rafId === null) rafId = requestAnimationFrame(frame);
  }

  function finishSpin() {
    spinning = false;
    rotation = spinTo;
    pointerKick = 1;
    settlePulse = 1;

    const winner = options[targetIndex] || options[pointerIndexFor(rotation)];
    currentWinner = winner;

    setSpinningUI(false);
    renderResult('result', winner);
    addHistory(winner);
    sound.win();
    confetti.burst();
  }

  function frame(now) {
    rafId = null;
    let keepGoing = false;

    if (spinning) {
      const t = Math.min(1, (now - spinStart) / spinDuration);
      const eased = 1 - Math.pow(1 - t, 5);
      rotation = spinFrom + (spinTo - spinFrom) * eased;

      const idx = pointerIndexFor(rotation);
      if (idx !== lastTickIndex) {
        lastTickIndex = idx;
        pointerKick = 1;
        if (now - lastTickAt > 30) {
          lastTickAt = now;
          sound.tick(0.85);
        }
      }
      updatePointer();

      if (t >= 1) finishSpin();
      keepGoing = true;
    } else if (pointerKick > 0.002 || settlePulse > 0.004) {
      pointerKick *= 0.82;
      settlePulse *= 0.93;
      if (pointerKick <= 0.002) pointerKick = 0;
      if (settlePulse <= 0.004) settlePulse = 0;
      updatePointer();
      keepGoing = true;
    }

    draw(now);

    if (keepGoing || spinning) {
      rafId = requestAnimationFrame(frame);
    }
  }

  /* ---------- Menu editor ---------- */

  function clearMenuMessage() {
    window.clearTimeout(menuMessageTimer);
    el.menuError.classList.remove('is-success');
    el.menuError.textContent = '';
  }

  function showMenuError(message) {
    window.clearTimeout(menuMessageTimer);
    el.menuError.classList.remove('is-success');
    el.menuError.textContent = message;
  }

  function showMenuSuccess(message) {
    window.clearTimeout(menuMessageTimer);
    el.menuError.classList.add('is-success');
    el.menuError.textContent = message;
    menuMessageTimer = window.setTimeout(clearMenuMessage, 2200);
  }

  function updateAddControls() {
    const full = options.length >= MAX_OPTIONS;
    el.addNameInput.disabled = full;
    el.addOptionBtn.disabled = full;
    el.addEmojiBtn.disabled = full;
    el.addNameInput.placeholder = full ? '最多 12 个候选，删一个再加吧' : '添加想吃的（最多 4 个字）';
  }

  function renderMenuList() {
    el.menuList.replaceChildren();

    options.forEach(function (item, index) {
      const row = document.createElement('div');
      row.className = 'menu-row';
      row.dataset.index = String(index);

      const emojiBtn = document.createElement('button');
      emojiBtn.type = 'button';
      emojiBtn.className = 'emoji-btn';
      emojiBtn.dataset.action = 'emoji';
      emojiBtn.textContent = item.emoji;
      emojiBtn.title = '点击换图标';
      emojiBtn.setAttribute('aria-label', '更换「' + item.name + '」的图标');

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'text-input';
      input.dataset.action = 'name';
      input.value = item.name;
      input.maxLength = MAX_NAME_LENGTH;
      input.autocomplete = 'off';
      input.enterKeyHint = 'done';
      input.setAttribute('aria-label', '第 ' + (index + 1) + ' 个候选名称，最多 ' + MAX_NAME_LENGTH + ' 个字');

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-btn';
      removeBtn.dataset.action = 'remove';
      removeBtn.title = '删除';
      removeBtn.setAttribute('aria-label', '删除「' + item.name + '」');
      removeBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

      row.appendChild(emojiBtn);
      row.appendChild(input);
      row.appendChild(removeBtn);
      el.menuList.appendChild(row);
    });
  }

  function openMenu() {
    if (spinning) return;
    clearMenuMessage();
    renderMenuList();
    updateAddControls();
    el.addNameInput.value = '';
    if (typeof el.menuDialog.showModal === 'function') {
      el.menuDialog.showModal();
    } else {
      el.menuDialog.setAttribute('open', '');
    }
    el.menuList.scrollTop = 0;
  }

  function closeMenu() {
    if (typeof el.menuDialog.close === 'function') {
      el.menuDialog.close();
    } else {
      el.menuDialog.removeAttribute('open');
    }
  }

  function handleMenuListClick(event) {
    const button = event.target.closest ? event.target.closest('button') : null;
    if (!button) return;
    const row = button.closest('.menu-row');
    if (!row) return;
    const index = Number(row.dataset.index);
    if (!Number.isInteger(index) || !options[index]) return;

    if (button.dataset.action === 'emoji') {
      const next = cycleEmoji(options[index].emoji, 1);
      options[index].emoji = next;
      button.textContent = next;
      clearMenuMessage();
      optionsChanged();
      return;
    }

    if (button.dataset.action === 'remove') {
      if (options.length <= MIN_OPTIONS) {
        showMenuError('至少保留 ' + MIN_OPTIONS + ' 个候选，不然就没得选啦。');
        return;
      }
      const removedName = options[index].name;
      options.splice(index, 1);
      clearMenuMessage();
      optionsChanged();
      renderMenuList();
      updateAddControls();
      showMenuSuccess('已删除「' + removedName + '」');
      const rows = el.menuList.querySelectorAll('.menu-row');
      const nextRow = rows[Math.min(index, rows.length - 1)];
      if (nextRow) {
        const nextButton = nextRow.querySelector('.emoji-btn');
        if (nextButton) nextButton.focus();
      }
    }
  }

  function handleMenuListChange(event) {
    const input = event.target;
    if (!input || !input.matches || !input.matches('input[data-action="name"]')) return;
    const row = input.closest('.menu-row');
    if (!row) return;
    const index = Number(row.dataset.index);
    if (!Number.isInteger(index) || !options[index]) return;

    const current = options[index].name;
    const next = input.value.trim();

    if (!next) {
      showMenuError('名字不能为空，换一个吧。');
      input.value = current;
      return;
    }
    if (charLength(next) > MAX_NAME_LENGTH) {
      showMenuError('名字最多 ' + MAX_NAME_LENGTH + ' 个字。');
      input.value = current;
      return;
    }
    if (options.some(function (item, i) { return i !== index && item.name === next; })) {
      showMenuError('这个已经在转盘里啦。');
      input.value = current;
      return;
    }
    if (next === current) {
      clearMenuMessage();
      input.value = next;
      return;
    }

    options[index].name = next;
    clearMenuMessage();
    optionsChanged();
    renderMenuList();
    const rows = el.menuList.querySelectorAll('.menu-row');
    const nextRow = rows[index];
    if (nextRow) {
      const nextInput = nextRow.querySelector('input[data-action="name"]');
      if (nextInput) {
        nextInput.focus();
        nextInput.select();
      }
    }
  }

  function addOption() {
    if (options.length >= MAX_OPTIONS) {
      showMenuError('最多 ' + MAX_OPTIONS + ' 个候选，删掉一个再加吧。');
      return;
    }

    const input = el.addNameInput;
    const name = input.value.trim();

    if (!name) {
      showMenuError('先写一个想吃的名字。');
      input.focus();
      return;
    }
    if (charLength(name) > MAX_NAME_LENGTH) {
      showMenuError('名字最多 ' + MAX_NAME_LENGTH + ' 个字。');
      input.focus();
      return;
    }
    if (options.some(function (item) { return item.name === name; })) {
      showMenuError('这个已经在转盘里啦。');
      input.focus();
      return;
    }

    options.push(createOption({ name: name, emoji: addEmoji }));
    input.value = '';
    addEmoji = cycleEmoji(addEmoji, 1);
    el.addEmojiBtn.textContent = addEmoji;
    clearMenuMessage();
    optionsChanged();
    renderMenuList();
    updateAddControls();
    el.menuList.scrollTop = el.menuList.scrollHeight;

    if (options.length >= MAX_OPTIONS) {
      input.blur();
      el.doneMenuBtn.focus();
    } else {
      input.focus();
    }
  }

  function resetOptions() {
    options = defaultOptionSet();
    addEmoji = '🍽️';
    el.addEmojiBtn.textContent = addEmoji;
    el.addNameInput.value = '';
    clearMenuMessage();
    optionsChanged();
    renderMenuList();
    updateAddControls();
    el.menuList.scrollTop = 0;
    showMenuSuccess('已恢复默认菜单');
  }

  /* ---------- Events ---------- */

  el.spinBtn.addEventListener('click', startSpin);
  el.hubBtn.addEventListener('click', startSpin);
  el.canvas.addEventListener('click', startSpin);

  el.soundToggle.addEventListener('click', function () {
    sound.enabled = !sound.enabled;
    updateSoundUI();
    saveState();
    if (sound.enabled) {
      sound.ensure();
      sound.tick(0.85);
      showToast('音效已开启');
    } else {
      showToast('音效已关闭');
    }
  });

  el.editMenuBtn.addEventListener('click', openMenu);
  el.closeMenuBtn.addEventListener('click', closeMenu);
  el.doneMenuBtn.addEventListener('click', closeMenu);
  el.resetOptionsBtn.addEventListener('click', resetOptions);
  el.addOptionBtn.addEventListener('click', addOption);

  el.addEmojiBtn.addEventListener('click', function () {
    addEmoji = cycleEmoji(addEmoji, 1);
    el.addEmojiBtn.textContent = addEmoji;
  });

  el.addNameInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      addOption();
    }
  });
  el.addNameInput.addEventListener('input', function () {
    if (el.menuError.textContent && !el.menuError.classList.contains('is-success')) clearMenuMessage();
  });

  el.menuList.addEventListener('click', handleMenuListClick);
  el.menuList.addEventListener('change', handleMenuListChange);
  el.menuList.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && event.target && event.target.matches && event.target.matches('input[data-action="name"]')) {
      event.preventDefault();
      event.target.blur();
    }
  });

  el.menuDialog.addEventListener('click', function (event) {
    if (event.target === el.menuDialog) closeMenu();
  });
  el.menuDialog.addEventListener('close', function () {
    clearMenuMessage();
  });
  el.menuDialog.addEventListener('cancel', function () {
    clearMenuMessage();
  });

  el.clearHistoryBtn.addEventListener('click', function () {
    if (spinning || !history.length) return;
    history = [];
    saveState();
    renderHistory();
    showToast('记录已清空');
  });

  /* ---------- Boot ---------- */

  initState();
  updateSoundUI();
  syncOptionMeta();
  renderResult('idle');
  renderHistory();
  resizeWheel();

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(function () {
      resizeWheel();
    });
    observer.observe(el.wheelArea);
  }
  window.addEventListener('resize', resizeWheel);
  window.addEventListener('resize', function () {
    if (confetti.rafId !== null) confetti.size();
  });

  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
    document.fonts.ready.then(function () {
      if (!spinning && rafId === null) draw(performance.now());
    });
  }
})();

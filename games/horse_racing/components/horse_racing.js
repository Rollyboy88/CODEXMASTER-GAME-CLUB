"use strict";

const HR_WAV_CLIPS = ["hr_bgm_lobby", "hr_bgm_race", "hr_sfx_horn", "hr_sfx_ready_go", "hr_sfx_win", "hr_sfx_coins"];
const hrWavBuffers = new Map();
const hrWavLoading = new Set();
const hrPendingPlays = new Set();
let hrBgmName = "";
let hrBgmLoop = true;
let hrBgmActiveName = "";
let hrBgmSrcNode = null;
let hrBgmGainNode = null;
const hrLastSfxAt = {};
let hrAudioPreloaded = false;

function normHrClipName(src) {
  return String(src || "").replace(/^(?:games\/horse_racing\/audio\/|hr_audio\/)/, "").replace(/\.(?:wav|m4a)$/, "");
}

function ensureHrClipLoaded(name) {
  const key = normHrClipName(name);
  if (!key || hrWavBuffers.has(key) || hrWavLoading.has(key) || typeof fetch !== "function" || !window.AudioContext) return;
  hrWavLoading.add(key);
  try {
    audio ??= new window.AudioContext();
    fetch(`games/horse_racing/audio/${key}.wav`)
      .then(res => res.arrayBuffer())
      .then(buf => audio.decodeAudioData(buf))
      .then(decoded => {
        hrWavBuffers.set(key, decoded);
        if (hrBgmName === key) syncMusic();
        if (hrPendingPlays.delete(key) && !hubScreen.hidden && hubScreen.className === "hub-horseracing") {
          playHrWav(key);
        }
      })
      .catch(() => {})
      .finally(() => { hrWavLoading.delete(key); });
  } catch {
    hrWavLoading.delete(key);
  }
}

function preloadHrAudio() {
  HR_WAV_CLIPS.forEach(ensureHrClipLoaded);
}

function stopHrBgm(clearName = true) {
  if (clearName) hrBgmName = "";
  hrBgmActiveName = "";
  if (hrBgmSrcNode) {
    try { hrBgmSrcNode.onended = null; hrBgmSrcNode.stop(); hrBgmSrcNode.disconnect(); } catch {}
    hrBgmSrcNode = null;
  }
  if (hrBgmGainNode) {
    try { hrBgmGainNode.disconnect(); } catch {}
    hrBgmGainNode = null;
  }
}

function syncHrBgmPlayback(gainVal) {
  if (!hrBgmName) { stopHrBgm(false); return; }
  ensureHrClipLoaded(hrBgmName);
  const decoded = hrWavBuffers.get(hrBgmName);
  if (!decoded || !audio) return;
  try {
    if (audio.state === "suspended") audio.resume().catch(() => {});
    if (hrBgmSrcNode && hrBgmActiveName === hrBgmName) {
      if (hrBgmGainNode) hrBgmGainNode.gain.setValueAtTime(gainVal, audio.currentTime);
      return;
    }
    stopHrBgm(false);
    const src = audio.createBufferSource();
    const gain = audio.createGain();
    src.buffer = decoded;
    src.loop = hrBgmLoop;
    gain.gain.setValueAtTime(gainVal, audio.currentTime);
    src.connect(gain).connect(audio.destination);
    src.onended = () => {
      if (hrBgmSrcNode === src) { hrBgmSrcNode = null; hrBgmGainNode = null; hrBgmActiveName = ""; }
      try { src.disconnect(); gain.disconnect(); } catch {}
    };
    hrBgmSrcNode = src;
    hrBgmGainNode = gain;
    hrBgmActiveName = hrBgmName;
    src.start(audio.currentTime);
  } catch {}
}

function setHrBgm(src, loop = true) {
  const key = normHrClipName(src);
  if (!key) { stopHrBgm(true); return; }
  hrBgmLoop = loop;
  if (hrBgmName !== key) { stopHrBgm(false); hrBgmName = key; }
  syncMusic();
}

function playHrWav(name, volMult = 1) {
  if (!soundVolume || document.hidden || !window.AudioContext) return false;
  const key = normHrClipName(name);
  const decoded = hrWavBuffers.get(key);
  if (!decoded) {
    if (key.startsWith("hr_sfx_")) hrPendingPlays.add(key);
    ensureHrClipLoaded(key);
    return false;
  }
  if (!audio) return false;
  try {
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const src = audio.createBufferSource();
    const gain = audio.createGain();
    const vol = Math.min(1, Math.max(0.08, (soundVolume / 85) * volMult));
    src.buffer = decoded;
    gain.gain.setValueAtTime(vol, audio.currentTime);
    src.connect(gain).connect(audio.destination);
    src.onended = () => { try { src.disconnect(); gain.disconnect(); } catch {} };
    src.start(audio.currentTime);
    return true;
  } catch { return false; }
}

function playHrSfx(kind) {
  if (!hrAudioPreloaded) { hrAudioPreloaded = true; preloadHrAudio(); }
  if (!soundVolume || document.hidden || !window.AudioContext) return;
  const nowMs = Date.now();
  const minGap = kind === "hoof" ? 135 : (kind === "chip" ? 28 : 35);
  if (nowMs - (hrLastSfxAt[kind] || 0) < minGap) return;
  hrLastSfxAt[kind] = nowMs;
  if (kind === "horn") { playHrWav("hr_sfx_horn", 1.05); return; }
  if (kind === "ready_go") { playHrWav("hr_sfx_ready_go", 1.1); return; }
  if (kind === "win") { playHrWav("hr_sfx_win", 1.0); return; }
  if (kind === "coins") { playHrWav("hr_sfx_coins", 1.05); return; }
  try {
    audio ??= new window.AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const now = audio.currentTime;
    const baseGain = Math.min(0.45, Math.max(0.05, soundVolume / 180));
    const beep = (freq, endFreq, dur, type = "sine", startOffset = 0, volScale = 1) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      const t0 = now + startOffset;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
      gain.gain.setValueAtTime(baseGain * volScale, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(audio.destination);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(t0);
      osc.stop(t0 + dur);
    };
    if (kind === "tap") beep(540, 390, 0.045, "sine", 0, 0.65);
    else if (kind === "select") beep(860, 1280, 0.055, "triangle", 0, 0.85);
    else if (kind === "chip") { beep(1720, 920, 0.042, "triangle", 0, 0.9); beep(240, 110, 0.065, "sine", 0.005, 0.75); }
    else if (kind === "tick") beep(780, 560, 0.035, "sine", 0, 0.55);
    else if (kind === "warn") beep(980, 1240, 0.085, "triangle", 0, 0.9);
    else if (kind === "bell") { [0, 0.13].forEach(off => { beep(1140, 1090, 0.28, "triangle", off, 1.0); beep(1710, 1640, 0.24, "sine", off, 0.7); }); }
    else if (kind === "hoof") { beep(96, 52, 0.052, "triangle", 0, 0.55); beep(118, 62, 0.045, "sine", 0.055, 0.42); }
    else if (kind === "finish") { beep(523.25, 523.25, 0.18, "triangle", 0, 0.95); beep(659.25, 659.25, 0.22, "triangle", 0.07, 0.95); beep(783.99, 783.99, 0.3, "triangle", 0.14, 1.0); }
    else if (kind === "payout") [660, 880, 1100, 1320].forEach((f, idx) => beep(f, f * 1.04, 0.12, "sine", idx * 0.055, 0.85));
  } catch {}
}

function openHorseRacingArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-horseracing";
  inGameMusic = "none";
  window.activeArenaBgm = vol => syncHrBgmPlayback((vol ?? (musicVolume / 100)) * 0.72);
  window.activeArenaBgmStop = () => stopHrBgm(false);

  const HR_HORSES = [
    { num: 1, name: "Black Storm", coat: "#1f2228", shade: "#0f1115", mane: "#08090b", silk: "#22c55e", silkDark: "#15803d", baseOdds: 6.8, cls: "hr-c1", head: "games/horse_racing/images/hr_head_1.png" },
    { num: 2, name: "Golden Bolt", coat: "#6e3828", shade: "#472116", mane: "#210e09", silk: "#eab308", silkDark: "#a16207", baseOdds: 8.5, cls: "hr-c2", head: "games/horse_racing/images/hr_head_2.png" },
    { num: 3, name: "Royal Comet", coat: "#cfc9d4", shade: "#938b9c", mane: "#554e5d", silk: "#a855f7", silkDark: "#6b21a8", baseOdds: 5.6, cls: "hr-c3", head: "games/horse_racing/images/hr_head_3.png" },
    { num: 4, name: "Amber Blaze", coat: "#4e2f23", shade: "#2f1b13", mane: "#180c08", silk: "#f97316", silkDark: "#c2410c", baseOdds: 5.7, cls: "hr-c4", head: "games/horse_racing/images/hr_head_4.png" },
    { num: 5, name: "Sky Arrow", coat: "#8e593a", shade: "#5c3621", mane: "#2c170c", silk: "#38bdf8", silkDark: "#0284c7", baseOdds: 10.9, cls: "hr-c5", head: "games/horse_racing/images/hr_head_5.png" },
    { num: 6, name: "Crimson King", coat: "#7b3420", shade: "#4e1e11", mane: "#2a0e07", silk: "#ef4444", silkDark: "#991b1b", baseOdds: 2.9, cls: "hr-c6", head: "games/horse_racing/images/hr_head_6.png" },
  ];
  const HR_CHIPS = [10, 50, 100, 1000, 5000, 10000];
  const storageKey = recordsKey() + "-horseracing-v1";
  let hrHistory = [6, 3, 6, 1, 4, 3, 6, 1, 6, 6, 4];
  let jackpotPool = 5000000;
  let cashbackPct = 0.0;
  let cashbackReward = 5;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved?.history) && saved.history.length) {
      hrHistory = saved.history.filter(n => n >= 1 && n <= 6).slice(-24);
    }
    if (Number.isFinite(saved?.jackpot) && saved.jackpot >= 5000000) jackpotPool = saved.jackpot;
    if (Number.isFinite(saved?.cashbackPct)) cashbackPct = Math.max(0, Math.min(100, saved.cashbackPct));
  } catch {}
  function saveHrState() {
    try { localStorage.setItem(storageKey, JSON.stringify({ history: hrHistory.slice(-24), jackpot: jackpotPool, cashbackPct })); } catch {}
  }

  let alive = true;
  let rafId = 0;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };

  const HR_MOODS = [
    { txt: "🔥 Fired Up", cls: "is-hyped" },
    { txt: "⚡ Lucky", cls: "is-lucky" },
    { txt: "😎 Chill", cls: "is-chill" },
    { txt: "🎯 Focused", cls: "is-lucky" },
    { txt: "🏇 Ready", cls: "is-hyped" },
    { txt: "💸 Bold Bet", cls: "is-win" },
    { txt: "😬 Tense", cls: "is-tense" },
    { txt: "🤩 Thrilled", cls: "is-hyped" },
  ];
  const HR_WIN_MOODS = [
    { txt: "🥳 Won Big!", cls: "is-win" },
    { txt: "👑 Champion", cls: "is-win" },
    { txt: "🤑 Cash In!", cls: "is-win" },
  ];
  const HR_LOSS_MOODS = [
    { txt: "😤 Next Race", cls: "is-tense" },
    { txt: "😅 Close!", cls: "is-chill" },
    { txt: "🔄 Rebetting", cls: "is-lucky" },
  ];
  const HR_PLAYER_ROSTER = [
    { name: "player_arz7F", av: "games/horse_racing/images/hr_av_1.png", minBal: 185000, maxBal: 540000 },
    { name: "Alap Shikh", av: "games/horse_racing/images/hr_av_2.png", minBal: 22000, maxBal: 96000 },
    { name: "player_xZUnB", av: "games/horse_racing/images/hr_av_3.png", minBal: 18000, maxBal: 82000 },
    { name: "player_frmCC", av: "games/horse_racing/images/hr_av_4.png", minBal: 12000, maxBal: 64000 },
    { name: "Malli Nalwade", av: "games/horse_racing/images/hr_av_5.png", minBal: 24000, maxBal: 88000 },
    { name: "Jk Ya Baba", av: "games/horse_racing/images/hr_av_6.png", minBal: 15000, maxBal: 74000 },
    { name: "Rohan_King99", av: "games/horse_racing/images/hr_av_7.png", minBal: 38000, maxBal: 165000 },
    { name: "Vikram_Turf", av: "games/horse_racing/images/hr_av_8.png", minBal: 27000, maxBal: 112000 },
    { name: "Sonia_Star", av: "games/horse_racing/images/hr_av_9.png", minBal: 44000, maxBal: 210000 },
    { name: "Kabir_777", av: "games/horse_racing/images/hr_av_10.png", minBal: 19000, maxBal: 79000 },
    { name: "Arjun_Speed", av: "games/horse_racing/images/hr_av_11.png", minBal: 31000, maxBal: 138000 },
    { name: "Meera_Gold", av: "games/horse_racing/images/hr_av_12.png", minBal: 52000, maxBal: 245000 },
    { name: "Neha_VIP", av: "games/horse_racing/images/hr_av_13.png", minBal: 64000, maxBal: 310000 },
    { name: "Dev_Racer", av: "games/horse_racing/images/hr_av_14.png", minBal: 41000, maxBal: 188000 },
    { name: "Zoya_Luck", av: "games/horse_racing/images/hr_av_1.png", minBal: 29000, maxBal: 118000 },
    { name: "Prakash_Pro", av: "games/horse_racing/images/hr_av_4.png", minBal: 35000, maxBal: 149000 },
  ];
  const pickMood = (list = HR_MOODS) => list[Math.floor(Math.random() * list.length)];
  const makeSeatBot = (side, profile, role = "") => ({
    side,
    role,
    name: profile.name,
    av: profile.av,
    bal: Math.round(profile.minBal + Math.random() * (profile.maxBal - profile.minBal)),
    mood: pickMood(HR_MOODS),
    stayRounds: 0,
    lane: -1,
    lanes: new Set(),
    favLanes: [Math.floor(Math.random() * 6)],
    laneStakes: [0, 0, 0, 0, 0, 0],
  });
  const initRoster = shuffle(HR_PLAYER_ROSTER).slice(0, 6);
  const sideBots = [
    makeSeatBot("L", initRoster[0], "winner"),
    makeSeatBot("L", initRoster[1], ""),
    makeSeatBot("L", initRoster[2], ""),
    makeSeatBot("R", initRoster[3], "lucky"),
    makeSeatBot("R", initRoster[4], ""),
    makeSeatBot("R", initRoster[5], ""),
  ];

  const trackLoopImg = typeof Image === "function" ? new Image() : null;
  let trackLoopReady = false;
  const standImgs = HR_HORSES.map((_, idx) => {
    if (typeof Image !== "function") return null;
    const im = new Image();
    im.src = `games/horse_racing/images/hr_stand_${idx + 1}.png`;
    return im;
  });
  const runnerImgs = HR_HORSES.map((_, idx) => {
    if (typeof Image !== "function") return null;
    const im = new Image();
    im.src = `games/horse_racing/images/hr_runner_${idx + 1}.png`;
    return im;
  });
  if (trackLoopImg) {
    trackLoopImg.onload = () => { trackLoopReady = true; };
    trackLoopImg.src = "games/horse_racing/images/hr_track_loop.png";
    [
      "games/horse_racing/images/hr_clock_badge.png", "games/horse_racing/images/hr_coin_stack.png", "games/horse_racing/images/hr_rupee_coin.png",
      "games/horse_racing/images/hr_fly_chip.png", ...HR_HORSES.map(h => h.head), ...HR_CHIPS.map(v => `games/horse_racing/images/hr_chip_${v}.png`)
    ].forEach(s => { const i = new Image(); i.src = s; });
  }
  preloadHrAudio();

  let selectedChip = 10;
  let phase = "betting"; // betting | running | payout
  let roundNum = 0;
  let countdown = 14;
  let onlineCount = 819;
  let odds = HR_HORSES.map(h => h.baseOdds);
  let myBets = [0, 0, 0, 0, 0, 0];
  let lastBets = [0, 0, 0, 0, 0, 0];
  let totBets = [0, 0, 0, 0, 0, 0];
  let starFlags = [false, false, false, false, false, true];

  // Race kinematics state (0s Bet Stops! + Bell -> 750ms later Ready GO! + Smooth 20f Race)
  let raceStartPerf = 0;
  const STOP_BANNER_MS = 750;
  const TOTAL_RUN_MS = 12400;
  const COAST_MS = 850;
  let racePlan = [];
  let winnerIdx = 5;
  let cameraWorld = 0;
  let photoFlashed = false;
  const dustParticles = [];

  const imgEl = (src, alt = "", cls = "") => {
    const im = document.createElement("img");
    im.src = src;
    im.alt = alt;
    if (cls) im.className = cls;
    return im;
  };
  const fmtMoney = n => {
    const r = Math.round(Number(n) * 100) / 100;
    return r >= 1000 ? Math.round(r).toLocaleString("en-IN") : r.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  };

  // DOM Shell
  const shell = el("div", "hr-shell");
  const flyLayer = el("div", "hr-fly-layer");
  const toastEl = el("div", "hr-toast");
  toastEl.hidden = true;
  let toastTid = 0;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTid);
    toastTid = after(() => { toastEl.hidden = true; }, 2200);
  }

  // Top Header
  const topBar = el("header", "hr-top");
  const topLeft = el("div", "hr-top-left");
  const backBtn = button("", () => closeHubScreen());
  backBtn.className = "hr-glass-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(imgEl("games/horse_racing/images/hr_btn_back.png", tr("Back")));

  const potBtn = button("", openJackpotModal);
  potBtn.className = "hr-pot-btn";
  potBtn.setAttribute("aria-label", tr("Jackpot"));
  const potAmtTxt = el("span", "hr-pot-amt", `₹${cashbackReward}`);
  const potPctTxt = el("span", "hr-pot-pct", `${cashbackPct.toFixed(1)}%`);
  potBtn.append(imgEl("games/horse_racing/images/hr_coin_stack.png", "₹"), potAmtTxt, potPctTxt);
  topLeft.append(backBtn, potBtn);

  const topCenter = el("div", "hr-top-center");
  const jpPill = button("", openJackpotModal);
  jpPill.className = "hr-jp-pill";
  const jpValEl = el("span", "hr-jp-lbl", `JACKPOT:${jackpotPool.toLocaleString("en-US")}`);
  jpPill.append(jpValEl, el("span", "hr-jp-info", "!"));

  const histPill = button("", openTrendModal);
  histPill.className = "hr-hist-pill";
  histPill.setAttribute("aria-label", tr("Race Trend"));
  topCenter.append(el("span", "hr-top-crest", "🐎"), jpPill, histPill, el("span", "hr-top-crest", "🐎"));

  const addCashBtn = button(tr("ADD CASH"), () => openAddCashScreen(500, openHorseRacingArena));
  addCashBtn.className = "hr-add-btn";
  addCashBtn.append(imgEl("games/horse_racing/images/hr_rupee_coin.png", "₹"));
  topBar.append(topLeft, topCenter, addCashBtn);

  function renderTopHist() {
    const items = hrHistory.slice(-11);
    histPill.replaceChildren(...items.map((n, idx) => {
      const cls = `hr-hist-ball hr-c${n}${idx === items.length - 1 ? " is-new" : ""}`;
      return el("span", cls, String(n));
    }));
  }

  // Body (Left 3 seats | Track + 6-Box Grid | Right 3 seats)
  const bodyEl = el("div", "hr-body");
  const leftSide = el("aside", "hr-side hr-side-left");
  const rightSide = el("aside", "hr-side hr-side-right");
  const seatDom = sideBots.map(bot => {
    const card = el("div", "hr-seat");
    if (bot.role === "winner") card.classList.add("is-winner-role");
    if (bot.role === "lucky") card.classList.add("is-lucky-role");
    const avWrap = el("div", "hr-av-wrap");
    const ring = el("div", "hr-av-ring");
    ring.append(imgEl(bot.av, bot.name));
    const ribbon = el("span", "hr-role-ribbon", bot.role === "winner" ? "WINNER" : "LUCKY");
    ribbon.hidden = !bot.role;
    avWrap.append(ring, ribbon);
    const nm = el("div", "hr-seat-name", bot.name);
    const bal = el("div", "hr-seat-cash", `₹ ${bot.bal.toLocaleString("en-IN")}`);
    const moodEl = el("div", `hr-seat-mood ${bot.mood.cls}`, bot.mood.txt);
    card.append(avWrap, nm, bal, moodEl);
    (bot.side === "L" ? leftSide : rightSide).append(card);
    return { card, avWrap, ribbon, nm, bal, moodEl, avImg: ring.firstChild };
  });

  function applySeatMood(idx, moodObj) {
    const b = sideBots[idx];
    const sd = seatDom[idx];
    if (!b || !sd || !moodObj) return;
    b.mood = moodObj;
    sd.moodEl.className = `hr-seat-mood ${moodObj.cls}`;
    sd.moodEl.textContent = moodObj.txt;
  }

  function refreshSeatCard(idx, swapped = false) {
    const b = sideBots[idx];
    const sd = seatDom[idx];
    if (!b || !sd) return;
    sd.card.classList.toggle("is-winner-role", b.role === "winner");
    sd.card.classList.toggle("is-lucky-role", b.role === "lucky");
    sd.ribbon.hidden = !b.role;
    if (b.role) sd.ribbon.textContent = b.role === "winner" ? "WINNER" : "LUCKY";
    sd.avImg.src = b.av;
    sd.avImg.alt = b.name;
    sd.nm.textContent = b.name;
    sd.bal.textContent = `₹ ${b.bal.toLocaleString("en-IN")}`;
    applySeatMood(idx, b.mood);
    if (swapped) {
      sd.card.classList.remove("is-swapping");
      void sd.card.offsetWidth;
      sd.card.classList.add("is-swapping");
    }
  }

  function rotateSideBots() {
    const usedNames = new Set(sideBots.map(b => b.name));
    const swapFlags = sideBots.map(b => {
      b.stayRounds += 1;
      // If a player stayed for 2 rounds, guarantee they rotate out on round 2+;
      // otherwise randomly swap after 1 round (~55% chance) so turnover mixes 1-round and 2-round stays.
      return b.stayRounds >= 2 || Math.random() < 0.55;
    });
    if (!swapFlags.some(Boolean)) {
      swapFlags[Math.floor(Math.random() * swapFlags.length)] = true;
    }
    const candidates = shuffle(HR_PLAYER_ROSTER.filter(p => !usedNames.has(p.name)));
    let cPtr = 0;
    sideBots.forEach((b, idx) => {
      if (swapFlags[idx]) {
        const pick = candidates[cPtr++] || HR_PLAYER_ROSTER[(roundNum + idx) % HR_PLAYER_ROSTER.length];
        usedNames.add(pick.name);
        b.name = pick.name;
        b.av = pick.av;
        b.bal = Math.round(pick.minBal + Math.random() * (pick.maxBal - pick.minBal));
        b.stayRounds = 0;
        b.mood = pickMood(HR_MOODS);
      } else {
        b.mood = pickMood(HR_MOODS);
      }
      b.role = "";
    });
    // Dynamically assign WINNER to highest-balance player and LUCKY to a different seat
    let winSeat = 0;
    sideBots.forEach((b, idx) => { if (b.bal > sideBots[winSeat].bal) winSeat = idx; });
    sideBots[winSeat].role = "winner";
    const luckyPool = sideBots.map((_, i) => i).filter(i => i !== winSeat);
    const luckySeat = luckyPool[Math.floor(Math.random() * luckyPool.length)];
    sideBots[luckySeat].role = "lucky";
    sideBots.forEach((_, idx) => refreshSeatCard(idx, swapFlags[idx]));
  }

  // Center Column: 60fps Canvas Track + 6-Card Betting Turf Board
  const centerEl = el("div", "hr-center");
  const trackStage = el("div", "hr-track-stage");
  const canvas = document.createElement("canvas");
  canvas.className = "hr-track-canvas";
  const clockWrap = el("div", "hr-clock-wrap");
  const clockNumEl = el("span", "hr-clock-num", "14");
  clockWrap.append(imgEl("games/horse_racing/images/hr_clock_badge.png", "Timer"), clockNumEl);
  const oddsCard = el("div", "hr-odds-card");
  const phaseToast = el("div", "hr-phase-toast", tr("Bet Stops!"));
  phaseToast.hidden = true;
  const photoFlash = el("div", "hr-photo-flash");

  const winBanner = el("div", "hr-win-banner");
  winBanner.hidden = true;
  const winMedallion = el("div", "hr-win-medallion");
  const winHeadImg = imgEl(HR_HORSES[0].head, "Winner");
  const winNumFlag = el("span", "hr-win-ribbon-num hr-c1", "1");
  winMedallion.append(winHeadImg, winNumFlag);
  const winCopy = el("div", "hr-win-copy");
  const winTitleTxt = el("b", "", tr("WIN"));
  const winOddsTxt = el("span", "", "6.8x");
  winCopy.append(winTitleTxt, winOddsTxt);
  const winBar = el("div", "hr-win-bar");
  winBar.append(winMedallion, winCopy);
  winBanner.append(winBar);

  trackStage.append(canvas, oddsCard, clockWrap, phaseToast, winBanner, photoFlash);

  // 6-Card Turf Betting Grid
  const betWrap = el("div", "hr-bet-wrap");
  const betGrid = el("div", "hr-bet-grid");
  const laneCards = HR_HORSES.map((h, i) => {
    const btn = button("", () => placeHrBet(i));
    btn.className = "hr-lane-card";
    const headRow = el("div", "hr-lane-head");
    const flag = el("span", `hr-num-flag ${h.cls}`, String(h.num));
    const oddsTxt = el("strong", "hr-lane-odds", `${h.baseOdds}x`);
    const tots = el("span", "hr-lane-tots");
    const myB = el("b", "", "0");
    const totVal = el("span", "", "/0");
    tots.append(myB, totVal);
    const star = el("span", "hr-fav-star", "★");
    headRow.append(flag, oddsTxt, tots, star);

    const bodyRow = el("div", "hr-lane-body");
    const headImg = imgEl(h.head, h.name, "hr-lane-head-img");
    const chipPit = el("div", "hr-lane-chips");
    const winStamp = el("div", "hr-card-winstamp", "");
    winStamp.hidden = true;
    bodyRow.append(headImg, chipPit);
    btn.append(headRow, bodyRow, winStamp);
    betGrid.append(btn);
    return { btn, oddsTxt, tots, myB, totVal, star, chipPit, winStamp, chipCount: 0 };
  });
  betWrap.append(betGrid);
  centerEl.append(trackStage, betWrap);
  bodyEl.append(leftSide, centerEl, rightSide);

  // Bottom Footer Dock
  const footerEl = el("footer", "hr-bottom");
  const botLeft = el("div", "hr-bot-left");
  const chatPop = el("div", "hr-chat-pop");
  chatPop.hidden = true;
  for (const line of ["Come on #6!", "Full speed!", "Big Win!", "Lucky race!", "Go #1!", "All in!"]) {
    chatPop.append(button(line, () => {
      chatPop.hidden = true;
      showSelfBubble(line);
    }));
  }
  const chatBtn = button("", () => { chatPop.hidden = !chatPop.hidden; });
  chatBtn.className = "hr-glass-btn";
  chatBtn.setAttribute("aria-label", tr("Quick Chat"));
  chatBtn.append(imgEl("games/horse_racing/images/hr_btn_chat.png", tr("Quick Chat")));

  const onlineBtn = button("", openPlayersModal);
  onlineBtn.className = "hr-online-btn";
  onlineBtn.setAttribute("aria-label", tr("Online Players"));
  const onlineCntEl = el("span", "hr-online-cnt", String(onlineCount));
  onlineBtn.append(document.createTextNode("👥"), onlineCntEl);

  const meChip = el("div", "hr-me-chip");
  const meAvBox = el("div", "hr-me-av");
  if (profile?.photo) {
    const customAv = el("span", "avatar-sprite tp-av-custom");
    applyAvatar(customAv);
    meAvBox.append(customAv);
  } else {
    meAvBox.append(imgEl("games/horse_racing/images/hr_av_self.png", profile?.name || "You"));
  }
  const meMeta = el("div", "hr-me-meta");
  const displayName = !profile?.name || ["Player Codex", "Local Guest", "Mobile Player"].includes(profile.name)
    ? "player_Ep3KB" : profile.name;
  const meNameEl = el("small", "", displayName);
  const meBalEl = el("strong", "hr-me-bal", `₹ ${fmtMoney(totalRs())}`);
  meBalEl.id = "hr-wallet-bal";
  meMeta.append(meNameEl, meBalEl);
  meChip.append(meAvBox, meMeta);
  botLeft.append(chatBtn, onlineBtn, meChip);

  const chipsRack = el("div", "hr-chips-rack");
  const chipPickBtns = HR_CHIPS.map(val => {
    const b = button("", () => {
      selectedChip = val;
      chipPickBtns.forEach(({ btn, v }) => btn.classList.toggle("is-selected", v === val));
      playHrSfx("select");
    });
    b.className = "hr-chip-pick" + (val === selectedChip ? " is-selected" : "");
    b.setAttribute("aria-label", `Chip ₹${val}`);
    b.append(imgEl(`games/horse_racing/images/hr_chip_${val}.png`, `₹${val}`));
    chipsRack.append(b);
    return { btn: b, v: val };
  });

  const botRight = el("div", "hr-bot-right");
  const rebetBtn = button(`↻ ${tr("Rebet")}`, () => {
    if (phase !== "betting") { showToast(tr("Wait for the next round to bet.")); return; }
    const sum = lastBets.reduce((a, b) => a + b, 0);
    if (sum <= 0) { showToast(tr("No previous bet to repeat.")); return; }
    if (totalRs() < sum) { showToast(tr("Insufficient cash!")); return; }
    lastBets.forEach((amt, idx) => {
      if (amt > 0) applyPlayerBet(idx, amt);
    });
    rebetBtn.disabled = true;
  });
  rebetBtn.className = "hr-rebet-btn";
  rebetBtn.disabled = true;

  const trendBtn = button("", openTrendModal);
  trendBtn.className = "hr-glass-btn";
  trendBtn.setAttribute("aria-label", tr("Race Trend"));
  trendBtn.append(imgEl("games/horse_racing/images/hr_btn_trend.png", tr("Race Trend")));
  botRight.append(rebetBtn, trendBtn);

  footerEl.append(botLeft, chipsRack, botRight);
  shell.append(topBar, bodyEl, footerEl, chatPop, toastEl, flyLayer);
  hubScreen.replaceChildren(shell);
  hubScreen.hidden = false;

  function showSelfBubble(txt) {
    const old = meChip.querySelector(".hr-chat-bubble");
    if (old) old.remove();
    const b = el("div", "hr-chat-bubble", txt);
    meChip.style.position = "relative";
    meChip.append(b);
    after(() => b.remove(), 2200);
  }

  function syncUiBets(updateWalletBar = true) {
    meBalEl.textContent = `₹ ${fmtMoney(totalRs())}`;
    jpValEl.textContent = `JACKPOT:${jackpotPool.toLocaleString("en-US")}`;
    potAmtTxt.textContent = `₹${cashbackReward}`;
    potPctTxt.textContent = `${cashbackPct.toFixed(1)}%`;
    if (updateWalletBar) renderPoints();
    laneCards.forEach((lc, i) => {
      lc.btn.classList.toggle("is-mybet", myBets[i] > 0);
      const myStr = fmtMoney(myBets[i]);
      const totStr = `/${Math.round(totBets[i])}`;
      if (lc.myB.textContent !== myStr) lc.myB.textContent = myStr;
      if (lc.totVal.textContent !== totStr) lc.totVal.textContent = totStr;
    });
  }

  function addMiniChip(laneIdx, val, skipFly = false) {
    const lc = laneCards[laneIdx];
    if (!lc) return;
    if (lc.chipCount < 44) {
      const chipSrc = HR_CHIPS.includes(val) ? `games/horse_racing/images/hr_chip_${val}.png` : "games/horse_racing/images/hr_fly_chip.png";
      const ch = imgEl(chipSrc, "", "hr-mini-chip");
      const rx = 4 + Math.random() * 72;
      const ry = 8 + Math.random() * 58;
      ch.style.left = `${rx.toFixed(1)}%`;
      ch.style.top = `${ry.toFixed(1)}%`;
      ch.style.transform = `rotate(${Math.round((Math.random() - 0.5) * 32)}deg)`;
      lc.chipPit.append(ch);
      lc.chipCount++;
    }
    if (!skipFly) {
      const p = el("span", "hr-box-plus", `+${val}`);
      lc.btn.append(p);
      after(() => p.remove(), 650);
    }
  }

  function flyStarTrailToLucky(fromEl) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const luckyTarget = seatDom[3]?.avWrap;
    const trRect = luckyTarget?.getBoundingClientRect?.();
    const fr = (fromEl || betWrap)?.getBoundingClientRect?.();
    if (!fr?.width || !trRect?.width) return;
    const sx = fr.left + fr.width * (0.35 + Math.random() * 0.3);
    const sy = fr.top + fr.height * 0.4;
    const ex = trRect.left + trRect.width * 0.5 - 10;
    const ey = trRect.top + trRect.height * 0.5 - 10;
    for (let s = 0; s < 6; s++) {
      after(() => {
        const star = el("span", "hr-star-fly", "★");
        flyLayer.append(star);
        const mx = (sx + ex) * 0.5 + (Math.random() - 0.5) * 26;
        const my = Math.min(sy, ey) - 18 - s * 3;
        const anim = star.animate?.(
          [
            { transform: `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) scale(.55) rotate(0deg)`, opacity: 0.98 },
            { transform: `translate3d(${mx.toFixed(1)}px,${my.toFixed(1)}px,0) scale(1.18) rotate(120deg)`, opacity: 1, offset: 0.55 },
            { transform: `translate3d(${ex.toFixed(1)}px,${ey.toFixed(1)}px,0) scale(.42) rotate(240deg)`, opacity: 0.1 }
          ],
          { duration: 540, easing: "cubic-bezier(.22,.8,.36,1)", fill: "forwards" }
        );
        if (anim) anim.onfinish = () => star.remove();
        else star.remove();
      }, s * 65);
    }
  }

  function flyChip(fromEl, toEl, src) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fr = fromEl?.getBoundingClientRect?.();
    const trRect = toEl?.getBoundingClientRect?.();
    if (!fr?.width || !trRect?.width) return;
    const sx = fr.left + fr.width / 2 - 12;
    const sy = fr.top + fr.height / 2 - 12;
    const ex = trRect.left + trRect.width * (0.45 + Math.random() * 0.25) - 12;
    const ey = trRect.top + trRect.height * (0.45 + Math.random() * 0.25) - 12;
    const tok = imgEl(src || "games/horse_racing/images/hr_fly_chip.png", "", "hr-fly-token");
    flyLayer.append(tok);
    const anim = tok.animate?.(
      [
        { transform: `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) scale(1.08)`, opacity: 0.95 },
        { transform: `translate3d(${((sx+ex)/2).toFixed(1)}px,${(Math.min(sy,ey)-28).toFixed(1)}px,0) scale(1.18)`, opacity: 1, offset: 0.5 },
        { transform: `translate3d(${ex.toFixed(1)}px,${ey.toFixed(1)}px,0) scale(.76)`, opacity: 0.2 }
      ],
      { duration: 390, easing: "cubic-bezier(.22,.8,.36,1)", fill: "forwards" }
    );
    if (anim) anim.onfinish = () => tok.remove();
    else tok.remove();
  }

  function applyPlayerBet(laneIdx, amount) {
    wallet.cash = Math.round((wallet.cash - amount) * 100) / 100;
    myBets[laneIdx] += amount;
    totBets[laneIdx] += amount;
    cashbackPct = Math.min(100, Math.round((cashbackPct + amount * 0.04) * 10) / 10);
    saveWallet();
    saveHrState();
    const chipSrc = HR_CHIPS.includes(amount) ? `games/horse_racing/images/hr_chip_${amount}.png` : `games/horse_racing/images/hr_chip_${selectedChip}.png`;
    const activeChipBtn = chipPickBtns.find(c => c.v === selectedChip)?.btn || meAvBox;
    flyChip(activeChipBtn, laneCards[laneIdx].chipPit, chipSrc);
    addMiniChip(laneIdx, amount, false);
    playHrSfx("chip");
    syncUiBets();
  }

  function placeHrBet(laneIdx) {
    if (phase !== "betting") {
      showToast(tr("Wait for the next round to bet."));
      return;
    }
    if (totalRs() < selectedChip) {
      showToast(tr("Insufficient cash!"));
      return;
    }
    applyPlayerBet(laneIdx, selectedChip);
  }

  // Modals: Trend, Online Players, Jackpot & Cashback
  function openHrModal(titleTxt, fillFn) {
    const dlg = el("dialog", "hr-modal");
    const hd = el("div", "hr-modal-head");
    const xBtn = button("✕", () => dlg.close());
    xBtn.className = "hr-modal-close";
    xBtn.setAttribute("aria-label", tr("Close"));
    hd.append(el("h3", "", titleTxt), xBtn);
    const content = el("div", "hr-modal-body");
    fillFn(content, dlg);
    dlg.append(hd, content);
    shell.append(dlg);
    dlg.addEventListener("close", () => dlg.remove(), { once: true });
    dlg.showModal();
  }

  function openTrendModal() {
    openHrModal(tr("Race Trend"), box => {
      const counts = [0, 0, 0, 0, 0, 0];
      hrHistory.forEach(n => { if (n >= 1 && n <= 6) counts[n - 1]++; });
      const tot = Math.max(1, hrHistory.length);
      const grid = el("div", "hr-trend-grid");
      HR_HORSES.forEach((h, i) => {
        const pct = Math.round((counts[i] / tot) * 100);
        const st = el("div", "hr-trend-stat");
        st.append(imgEl(h.head, h.name), el("span", `hr-num-flag ${h.cls}`, String(h.num)), el("b", "", `${pct}%`), el("small", "", `${counts[i]} wins`));
        grid.append(st);
      });
      const balls = el("div", "hr-trend-balls");
      hrHistory.forEach((n, idx) => {
        balls.append(el("span", `hr-hist-ball hr-c${n}${idx === hrHistory.length - 1 ? " is-new" : ""}`, String(n)));
      });
      box.append(grid, balls);
    });
  }

  function openPlayersModal() {
    openHrModal(`${tr("Online Players")} (${onlineCount})`, box => {
      const list = el("div", "hr-players-list");
      const rows = [
        { name: `${displayName} (You)`, av: profile?.photo ? "" : "games/horse_racing/images/hr_av_self.png", bal: totalRs() },
        ...sideBots.map(b => ({ name: b.name, av: b.av, bal: b.bal })),
      ];
      rows.forEach(r => {
        const row = el("div", "hr-player-row");
        const l = el("div", "hr-player-left");
        l.append(imgEl(r.av || "games/horse_racing/images/hr_av_self.png", r.name), el("strong", "", r.name));
        row.append(l, el("span", "hr-me-bal", `₹ ${fmtMoney(r.bal)}`));
        list.append(row);
      });
      box.append(list);
    });
  }

  function openJackpotModal() {
    openHrModal(`${tr("Jackpot")} ₹${jackpotPool.toLocaleString("en-US")}`, (box, dlg) => {
      const p1 = el("p", "", `Pick Horse #1–#6 and win up to 10.9x! Favorite horses carry a ★ badge.`);
      const p2 = el("p", "", `Cashback Pot Progress: ${cashbackPct.toFixed(1)}% towards ₹${cashbackReward} instant reward.`);
      box.append(p1, p2);
      if (cashbackPct >= 100) {
        const claim = button(`Claim ₹${cashbackReward}`, () => {
          wallet.cash = Math.round((wallet.cash + cashbackReward) * 100) / 100;
          cashbackPct = 0;
          saveWallet();
          saveHrState();
          syncUiBets();
          playHrSfx("payout");
          dlg.close();
          showToast(`+₹${cashbackReward} Cashback Claimed!`);
        });
        claim.className = "hr-rebet-btn";
        box.append(claim);
      }
    });
  }

  // 60FPS 4-Pose Centroid-Locked Sprite-Sheet Canvas Renderer (4x1 1280x210, 0-Hitch Track Pan)
  let lastScrollPx = 0;
  let prevFramePerf = 0;
  const stridePhases = [0.0, 1.1, 2.2, 0.5, 1.7, 2.9];
  const prevPositions = [0, 0, 0, 0, 0, 0];
  function drawRaceSpriteHorse(ctx, x, y, trackH, laneIdx, horse, framePos, isRunning, nowPerf) {
    const runH = Math.max(60, trackH * 0.52);
    const cellW = 320;
    const cellH = 210;
    const standImg = standImgs[laneIdx];
    const runImg = runnerImgs[laneIdx];
    const cycleRad = (framePos / 4) * Math.PI * 2;
    const bounce = isRunning
      ? (-Math.sin(cycleRad + 0.35) * (runH * 0.026))
      : (Math.sin(nowPerf * 0.0042 + laneIdx) * (runH * 0.007));
    const pitch = isRunning ? (Math.cos(cycleRad) * 0.028) : 0;

    // Oval ground contact shadow beneath hooves
    ctx.save();
    ctx.fillStyle = "rgba(38, 20, 4, 0.34)";
    ctx.beginPath();
    ctx.ellipse(x + runH * 0.02, y + runH * 0.385, runH * 0.44, runH * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    let drawn = false;
    if (isRunning && runImg && (runImg.complete ?? true) && (runImg.naturalWidth || runImg.width) >= cellW * 4 && (runImg.naturalHeight || runImg.height) >= cellH) {
      const fIdx = Math.abs(Math.floor(framePos)) % 4;
      const drawW = runH * (cellW / cellH);
      ctx.save();
      if (typeof ctx.translate === "function") ctx.translate(x, y + bounce);
      if (pitch && typeof ctx.rotate === "function") ctx.rotate(pitch);
      const dx = typeof ctx.translate === "function" ? (-drawW * 0.52) : (x - drawW * 0.52);
      const dy = typeof ctx.translate === "function" ? (-runH * 0.50) : (y + bounce - runH * 0.50);
      ctx.drawImage(runImg, fIdx * cellW + 2, 2, cellW - 4, cellH - 4, dx, dy, drawW, runH);
      ctx.restore();
      drawn = true;
    } else if (!isRunning && standImg && (standImg.complete ?? true) && (standImg.naturalWidth || standImg.width) > 0) {
      const sw = standImg.naturalWidth || standImg.width;
      const sh = standImg.naturalHeight || standImg.height;
      const standH = runH * 0.82;
      const drawW = standH * (sw / sh);
      ctx.drawImage(standImg, 0, 0, sw, sh, x - drawW * 0.56, y - standH * 0.50 + bounce, drawW, standH);
      drawn = true;
    }

    if (!drawn) {
      const sc = runH / 86;
      ctx.save();
      if (typeof ctx.translate === "function") ctx.translate(x, y + bounce);
      ctx.fillStyle = horse.coat;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26 * sc, 9 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = horse.silk;
      ctx.beginPath();
      ctx.roundRect(-9 * sc, -11 * sc, 18 * sc, 10 * sc, 3 * sc);
      ctx.fill();
      ctx.restore();
    }

    if (isRunning && Math.random() < 0.28 && dustParticles.length < 32) {
      dustParticles.push({
        x: x - runH * (0.38 + Math.random() * 0.16),
        y: y + runH * 0.37,
        vx: -2.6 - Math.random() * 1.8,
        vy: -0.35 - Math.random() * 0.6,
        r: runH * (0.036 + Math.random() * 0.042),
        alpha: 0.42,
      });
    }
    return x + runH * 0.56;
  }

  function renderTrackCanvas(nowPerf) {
    const rect = trackStage.getBoundingClientRect?.();
    const cw = Math.max(320, Math.round(rect?.width || 560));
    const ch = Math.max(130, Math.round(rect?.height || 185));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    const ctx = canvas.getContext?.("2d");
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Update Race Kinematics (starts cleanly on phase === "running" after Bet Stops + Bell!)
    const startWorldX = cw * 0.135;
    const raceSpanPx = cw * 4.4;
    const finishWorldX = startWorldX + raceSpanPx;
    const leadTargetScreenX = cw * 0.66;
    const maxFinishScroll = finishWorldX - cw * 0.84;

    const positions = [0, 0, 0, 0, 0, 0];
    const isGalloping = phase === "running";
    let scrollPx = phase === "payout" ? lastScrollPx : 0;

    if (isGalloping && racePlan.length === 6) {
      const originPerf = raceStartPerf || nowPerf;
      const elMs = Math.max(0, nowPerf - originPerf);
      const t = Math.min(1, elMs / TOTAL_RUN_MS);
      const coastT = elMs > TOTAL_RUN_MS ? Math.min(1, (elMs - TOTAL_RUN_MS) / COAST_MS) : 0;
      for (let i = 0; i < 6; i++) {
        const rp = racePlan[i];
        // Ultra-smooth C1 cubic acceleration out of the starting gate
        const gateEase = t < 0.14 ? (t * t * (0.28 - t) / (0.14 * 0.14 * 0.14) * 0.14) : t;
        const surge = Math.sin(t * Math.PI * rp.waves + rp.phase) * rp.amp * (1 - t) * t * 2.5;
        const kick = t > 0.72 ? ((t - 0.72) / 0.28) * rp.kick : 0;
        let p = gateEase * rp.finalPos + surge + kick * (1 - t * 0.22);
        const blendFinal = t > 0.86 ? (t - 0.86) / 0.14 : 0;
        p = p * (1 - blendFinal) + (t * rp.finalPos) * blendFinal;
        if (coastT > 0) p += coastT * 0.085;
        positions[i] = Math.max(0, p);
      }
      const leadPos = Math.max(...positions);
      const leadWorldX = startWorldX + leadPos * raceSpanPx;
      scrollPx = Math.min(maxFinishScroll, Math.max(0, leadWorldX - leadTargetScreenX));
      lastScrollPx = scrollPx;

      if (t >= 1 && !photoFlashed) {
        photoFlashed = true;
        photoFlash.classList.remove("is-flash");
        void photoFlash.offsetWidth;
        photoFlash.classList.add("is-flash");
        playHrSfx("finish");
        after(() => {
          if (phase === "running") showWinnerAndPayout();
        }, COAST_MS);
      }
    } else if (phase === "betting" || phase === "locked") {
      scrollPx = 0;
      lastScrollPx = 0;
    }

    // 2. Draw Seamless Track Background
    if (trackLoopReady && trackLoopImg.width) {
      const tileW = (trackLoopImg.width / trackLoopImg.height) * ch;
      const offX = -(scrollPx % tileW);
      for (let dx = offX; dx < cw; dx += tileW) {
        ctx.drawImage(trackLoopImg, dx, 0, tileW + 1.5, ch);
      }
    } else {
      const gSky = ctx.createLinearGradient(0, 0, 0, ch * 0.28);
      gSky.addColorStop(0, "#87cefa"); gSky.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = gSky; ctx.fillRect(0, 0, cw, ch * 0.28);
      ctx.fillStyle = "#84cc16"; ctx.fillRect(0, ch * 0.24, cw, ch * 0.06);
      ctx.fillStyle = "#c98a32"; ctx.fillRect(0, ch * 0.30, cw, ch * 0.70);
    }

    // 3. Draw Start Line & Finish Post in World Space
    const startGateX = startWorldX + cw * 0.045 - scrollPx;
    const finishLineX = finishWorldX - scrollPx;
    const dirtTop = ch * 0.285;
    if (startGateX > -20 && startGateX < cw + 20) {
      ctx.fillStyle = "rgba(255,255,255,0.84)";
      ctx.fillRect(startGateX, dirtTop, 3, ch - dirtTop);
    }
    if (finishLineX > -30 && finishLineX < cw + 30) {
      const postW = Math.max(4, cw * 0.0085);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(finishLineX, dirtTop, postW, (ch - dirtTop) * 0.22);
      ctx.fillRect(finishLineX, dirtTop + (ch - dirtTop) * 0.78, postW, (ch - dirtTop) * 0.22);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(finishLineX, dirtTop + (ch - dirtTop) * 0.22, postW, (ch - dirtTop) * 0.56);
    }

    // 4. Render & Update Sand Dust Particles
    for (let k = dustParticles.length - 1; k >= 0; k--) {
      const pt = dustParticles[k];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.r += 0.16;
      pt.alpha -= 0.028;
      if (pt.alpha <= 0) {
        dustParticles.splice(k, 1);
        continue;
      }
      ctx.fillStyle = `rgba(214, 168, 102, ${pt.alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Render All 6 Horses Depth-Sorted (Lane 1 back -> Lane 6 front)
    const dtMs = prevFramePerf ? Math.min(50, Math.max(0, nowPerf - prevFramePerf)) : 16.67;
    prevFramePerf = nowPerf;
    const leadIdx = positions.indexOf(Math.max(...positions));
    let leadNoseX = cw * 0.25;
    if (phase !== "payout") {
      for (let i = 0; i < 6; i++) {
        const hx = isGalloping
          ? (startWorldX + positions[i] * raceSpanPx - scrollPx)
          : (cw * (0.102 + i * 0.006));
        const hy = ch * (0.315 + i * 0.105);
        if (isGalloping) {
          const instVel = dtMs > 0 ? Math.max(0, (positions[i] - prevPositions[i]) / (dtMs / 1000)) : 0.0806;
          const speedMul = Math.max(0.75, Math.min(1.22, 0.72 + (instVel / 0.0806) * 0.32));
          stridePhases[i] = (stridePhases[i] + dtMs * 0.0128 * speedMul) % 4;
          prevPositions[i] = positions[i];
        } else {
          prevPositions[i] = 0;
        }
        const noseX = drawRaceSpriteHorse(ctx, hx, hy, ch, i, HR_HORSES[i], isGalloping ? stridePhases[i] : 0, isGalloping, nowPerf);
        if (i === leadIdx) leadNoseX = noseX;
      }
    }

    // 6. Vertical White Lead Tracer Line + Pointed #n Pennant
    if (isGalloping && leadNoseX < cw + 35) {
      const tracerX = Math.min(cw - 26, Math.max(20, leadNoseX + 8));
      const leadHorse = HR_HORSES[leadIdx];
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(tracerX, dirtTop * 0.35, 1.8, ch - dirtTop * 0.35);

      const pw = Math.max(18, ch * 0.115);
      const ph = Math.max(16, ch * 0.105);
      const py = dirtTop + ch * 0.06;
      const px = tracerX + 5;
      ctx.fillStyle = leadHorse.silk;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + pw - 5, py);
      ctx.lineTo(px + pw, py + ph * 0.5);
      ctx.lineTo(px + pw - 5, py + ph);
      ctx.lineTo(px, py + ph);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = `900 ${Math.max(10, Math.round(ph * 0.72))}px system-ui,sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(leadHorse.num), px + (pw - 4) * 0.5, py + ph * 0.52);
    }

    ctx.restore();
  }

  function frameLoop(nowPerf) {
    if (!alive) return;
    renderTrackCanvas(nowPerf);
    rafId = requestAnimationFrame(frameLoop);
  }
  if (typeof requestAnimationFrame === "function") {
    rafId = requestAnimationFrame(frameLoop);
  }

  function renderOddsOverlay() {
    oddsCard.replaceChildren(...HR_HORSES.map((h, i) => {
      const r = el("div", "hr-odds-row");
      r.append(el("span", `hr-odds-tag ${h.cls}`, String(h.num)), el("span", "", `${odds[i]}x`));
      return r;
    }));
  }

  function startRound() {
    roundNum++;
    phase = "betting";
    countdown = 14;
    racePlan = [];
    photoFlashed = false;
    cameraWorld = 0;
    lastScrollPx = 0;
    prevFramePerf = 0;
    prevPositions.fill(0);
    dustParticles.length = 0;

    // Generate balanced fresh odds each round
    const pool = shuffle([2.9, 5.6, 5.7, 6.8, 8.5, 10.9]);
    odds = pool.map(v => Math.max(2.6, Math.round((v + (Math.random() - 0.5) * 0.4) * 10) / 10));
    const sorted = [...odds].map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    starFlags = odds.map((_, idx) => sorted[0].i === idx || sorted[1].i === idx);

    myBets = [0, 0, 0, 0, 0, 0];
    totBets = [0, 0, 0, 0, 0, 0];
    if (roundNum > 1) rotateSideBots();
    sideBots.forEach(b => {
      b.lane = -1;
      b.lanes.clear();
      b.laneStakes = [0, 0, 0, 0, 0, 0];
      const picks = shuffle([0, 1, 2, 3, 4, 5]);
      b.favLanes = picks.slice(0, Math.random() < 0.65 ? 1 : 2);
    });
    laneCards.forEach((lc, i) => {
      lc.btn.classList.remove("is-win", "is-mybet");
      lc.winStamp.hidden = true;
      lc.winStamp.textContent = "";
      lc.oddsTxt.textContent = `${odds[i]}x`;
      lc.star.classList.toggle("is-off", !starFlags[i]);
      lc.chipPit.replaceChildren();
      lc.chipCount = 0;
    });

    winBanner.hidden = true;
    phaseToast.hidden = true;
    clockWrap.hidden = false;
    clockWrap.classList.remove("is-urg");
    clockNumEl.textContent = String(countdown);
    oddsCard.hidden = false;
    renderOddsOverlay();

    const prevTotal = lastBets.reduce((a, b) => a + b, 0);
    rebetBtn.disabled = prevTotal <= 0;
    onlineCount = 812 + Math.floor(Math.random() * 22);
    onlineCntEl.textContent = String(onlineCount);
    setHrBgm("hr_bgm_lobby", true);
    playHrSfx("horn");
    syncUiBets(true);
  }

  function prepareRacePlan(forcedWinnerIdx = null) {
    if (racePlan.length === 6) return;
    if (forcedWinnerIdx !== null && forcedWinnerIdx >= 0 && forcedWinnerIdx < 6) {
      winnerIdx = forcedWinnerIdx;
    } else {
      const weights = odds.map(o => 1 / o);
      const wSum = weights.reduce((a, b) => a + b, 0);
      let pickRoll = Math.random() * wSum;
      winnerIdx = 0;
      for (let i = 0; i < 6; i++) {
        pickRoll -= weights[i];
        if (pickRoll <= 0) { winnerIdx = i; break; }
      }
    }
    const gaps = shuffle([0.022, 0.046, 0.072, 0.104, 0.136]);
    let gCursor = 0;
    racePlan = HR_HORSES.map((_, i) => ({
      finalPos: i === winnerIdx ? 1.0 : 1.0 - gaps[gCursor++],
      waves: 1.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      amp: 0.032 + Math.random() * 0.042,
      kick: i === winnerIdx ? 0.068 : (Math.random() - 0.35) * 0.028,
    }));
  }

  async function stopBetsAndLaunchRace() {
    if (phase !== "betting") return;
    phase = "locked";
    rebetBtn.disabled = true;
    clockWrap.hidden = true;
    clockWrap.classList.remove("is-urg");
    oddsCard.hidden = true;
    phaseToast.textContent = tr("Bet Stops!");
    phaseToast.hidden = false;
    playHrSfx("bell");
    lastBets = [...myBets];
    const hrBetAmt = myBets.reduce((a, b) => a + (Number(b) || 0), 0);
    const hasMyBet = hrBetAmt > 0;
    let forcedWinner = null;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("horse_racing", hasMyBet, hrBetAmt);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value != null) {
          const cv = String(ctrl.custom_value).trim().toLowerCase();
          const num = parseInt(cv.replace(/[^0-9]/g, ""), 10);
          if (num >= 1 && num <= 6) {
            forcedWinner = num - 1;
          } else {
            const byName = HR_HORSES.findIndex(h => h.name.toLowerCase().includes(cv));
            if (byName >= 0) forcedWinner = byName;
          }
        } else if (hasMyBet && ctrl && ctrl.mode === "force_lose") {
          const minBet = Math.min(...myBets);
          const botHorses = myBets.map((v, i) => v === minBet ? i : -1).filter(i => i >= 0);
          if (botHorses.length) forcedWinner = botHorses[Math.floor(Math.random() * botHorses.length)];
        } else if (hasMyBet && ctrl && ctrl.mode === "force_win") {
          const maxBet = Math.max(...myBets);
          const myHorses = myBets.map((v, i) => v === maxBet ? i : -1).filter(i => i >= 0);
          if (myHorses.length) forcedWinner = myHorses[Math.floor(Math.random() * myHorses.length)];
        }
      } catch {}
    }
    if (!alive || phase !== "locked") return;
    prepareRacePlan(forcedWinner);

    after(() => {
      if (phase !== "locked") return;
      phase = "running";
      phaseToast.hidden = true;
      playHrSfx("ready_go");
      setHrBgm("hr_bgm_race", false);
      sideBots.forEach((_, idx) => {
        if (Math.random() < 0.68) applySeatMood(idx, Math.random() < 0.5 ? { txt: "🏇 Watching", cls: "is-hyped" } : { txt: "😬 Tense", cls: "is-tense" });
      });
      raceStartPerf = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
      after(() => {
        if (phase === "running") showWinnerAndPayout();
      }, TOTAL_RUN_MS + COAST_MS + 120);
    }, STOP_BANNER_MS);
  }

  function floatPayout(targetEl, amount) {
    if (!targetEl || amount <= 0) return;
    const p = el("div", "hr-payout-pop", `+${Math.round(amount)}`);
    targetEl.append(p);
    after(() => p.remove(), 1950);
  }

  function showWinnerAndPayout() {
    if (phase === "payout") return;
    phase = "payout";
    const winHorse = HR_HORSES[winnerIdx];
    const winMult = odds[winnerIdx];
    try{fetch("https://galexy.zutech.online/api/game/round",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game_slug:"horse_racing",outcome:("#"+(winnerIdx+1)+" "+(winHorse?.name||"")).trim()})}).catch(()=>{});}catch{} // __cxg_rr_hr
    hrHistory.push(winHorse.num);
    if (hrHistory.length > 24) hrHistory = hrHistory.slice(-24);
    jackpotPool += 500 + Math.floor(Math.random() * 1200);
    saveHrState();
    renderTopHist();

    winHeadImg.src = winHorse.head;
    winNumFlag.className = `hr-win-ribbon-num ${winHorse.cls}`;
    winNumFlag.textContent = String(winHorse.num);
    winOddsTxt.textContent = `${winMult}x`;
    winBanner.hidden = false;
    laneCards[winnerIdx].btn.classList.add("is-win");
    laneCards[winnerIdx].winStamp.textContent = `${tr("WIN")} x${winMult}`;
    laneCards[winnerIdx].winStamp.hidden = false;
    setHrBgm("");
    playHrSfx("win");

    // Clear losing chip piles visually & keep winning card chips
    laneCards.forEach((lc, idx) => {
      if (idx !== winnerIdx) {
        lc.chipPit.replaceChildren();
        lc.chipCount = 0;
      }
    });

    // Credit player winnings immediately, animate coins shower at 620ms
    const myWin = Math.round(myBets[winnerIdx] * winMult * 100) / 100;
    if (myWin > 0) {
      wallet.cash = Math.round((wallet.cash + myWin) * 100) / 100;
      saveWallet();
    }
    const coinDelay = 620;
    after(() => {
      if (myWin > 0) {
        for (let k = 0; k < 3; k++) {
          after(() => flyChip(laneCards[winnerIdx].chipPit, meAvBox, "games/horse_racing/images/hr_fly_chip.png"), k * 90);
        }
        floatPayout(meChip, myWin);
        showToast(`${tr("WIN")} +₹${fmtMoney(myWin)} (#${winHorse.num} ${winMult}x)`);
      }

      let anyBotWon = false;
      sideBots.forEach((b, idx) => {
        const staked = (b.laneStakes && b.laneStakes[winnerIdx]) || 0;
        if (staked > 0) {
          anyBotWon = true;
          const gain = Math.round(staked * winMult);
          b.bal += gain;
          seatDom[idx].bal.textContent = `₹ ${b.bal.toLocaleString("en-IN")}`;
          applySeatMood(idx, pickMood(HR_WIN_MOODS));
          for (let c = 0; c < 4; c++) {
            after(() => flyChip(laneCards[winnerIdx].chipPit, seatDom[idx].avWrap, "games/horse_racing/images/hr_chip_1000.png"), c * 70);
          }
          floatPayout(seatDom[idx].card, gain);
        } else {
          applySeatMood(idx, pickMood(HR_LOSS_MOODS));
        }
      });

      if (myWin > 0 || anyBotWon) playHrSfx("coins");
      syncUiBets();
    }, coinDelay);

    after(startRound, 4300);
  }

  // Dense multi-chip bright casino waves (10/50/100 + online crowd stream) & golden stars
  const BOT_CHIP_POOL = [10, 10, 10, 50, 50, 100, 100, 1000];
  every(() => {
    if (phase !== "betting") return;
    const numDrops = 4 + Math.floor(Math.random() * 4);
    for (let k = 0; k < numDrops; k++) {
      const botIdx = Math.floor(Math.random() * sideBots.length);
      const bot = sideBots[botIdx];
      const favs = bot.favLanes && bot.favLanes.length ? bot.favLanes : [botIdx % 6];
      const laneIdx = favs[Math.floor(Math.random() * favs.length)];
      const val = BOT_CHIP_POOL[Math.floor(Math.random() * BOT_CHIP_POOL.length)];
      if (bot.bal < val) continue;
      bot.bal -= val;
      totBets[laneIdx] += val;
      bot.lane = laneIdx;
      bot.lanes.add(laneIdx);
      bot.laneStakes[laneIdx] = (bot.laneStakes[laneIdx] || 0) + val;
      seatDom[botIdx].bal.textContent = `₹ ${bot.bal.toLocaleString("en-IN")}`;
      addMiniChip(laneIdx, val, true);
      if (k === 0 && (val >= 100 || Math.random() < 0.25)) {
        applySeatMood(botIdx, val >= 1000 ? { txt: "💸 All In!", cls: "is-win" } : pickMood(HR_MOODS));
      }
      if (k < 4 && flyLayer.children.length < 24) {
        const originEl = k < 2 ? onlineBtn : seatDom[botIdx].avWrap;
        flyChip(originEl, laneCards[laneIdx].chipPit, `games/horse_racing/images/hr_chip_${val}.png`);
      }
    }
    syncUiBets(false);
  }, 460);

  every(() => {
    if (phase !== "betting") return;
    countdown -= 1;
    if (countdown <= 0) {
      clockNumEl.textContent = "0";
      stopBetsAndLaunchRace();
      return;
    }
    clockNumEl.textContent = String(countdown);
    if (countdown === 10 || countdown === 7 || countdown === 4) flyStarTrailToLucky(betWrap);
    const isUrg = countdown <= 3;
    clockWrap.classList.toggle("is-urg", isUrg);
    playHrSfx(isUrg ? "warn" : "tick");
  }, 1000);

  hubCleanup = () => {
    alive = false;
    window.activeArenaBgm = null;
    window.activeArenaBgmStop = null;
    if (rafId) cancelAnimationFrame(rafId);
    while (timers.length) clearTimeout(timers.pop());
    while (intervals.length) clearInterval(intervals.pop());
    flyLayer.replaceChildren();
    setHrBgm("");
  };

  renderTopHist();
  startRound();
}

window.GameModules = window.GameModules || {};
window.GameModules["horse_racing"] = { slug: "horse_racing", name: "Horse Racing", open() { openHorseRacingArena(); } };

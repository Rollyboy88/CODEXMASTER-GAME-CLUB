"use strict";

const RR_WAV_CLIPS = [
  "rr_bgm_lounge", "rr_sfx_wheel_spin", "rr_sfx_ball_rattle", "rr_sfx_ball_drop",
  "rr_sfx_wheel_stop", "rr_sfx_chip_place", "rr_sfx_chip_select", "rr_sfx_click",
  "rr_sfx_clear", "rr_sfx_undo", "rr_sfx_round_start", "rr_sfx_tick", "rr_sfx_warn",
  "rr_sfx_win", "rr_sfx_big_win", "rr_sfx_no_win", "rr_sfx_popup_open", "rr_sfx_popup_close",
];
const rrWavBuffers = new Map();
const rrWavLoading = new Set();
const rrPendingPlays = new Set();
let rrBgmName = "";
let rrBgmLoop = true;
let rrBgmActiveName = "";
let rrBgmSrcNode = null;
let rrBgmGainNode = null;
const rrLastSfxAt = {};

function normRrClipName(src) {
  return String(src || "").replace(/^(?:games\/roulette_vip\/audio\/|rr_audio\/)/, "").replace(/\.wav$/, "");
}

function ensureRrClipLoaded(name) {
  const key = normRrClipName(name);
  if (!key || rrWavBuffers.has(key) || rrWavLoading.has(key) || typeof fetch !== "function" || !window.AudioContext) return;
  rrWavLoading.add(key);
  try {
    audio ??= new window.AudioContext();
    fetch(`games/roulette_vip/audio/${key}.wav`)
      .then(res => res.arrayBuffer())
      .then(buf => audio.decodeAudioData(buf))
      .then(decoded => {
        rrWavBuffers.set(key, decoded);
        if (rrBgmName === key) syncMusic();
        if (rrPendingPlays.delete(key) && !hubScreen.hidden && hubScreen.className === "hub-royalroulette") {
          playRrSfx(key);
        }
      })
      .catch(() => {})
      .finally(() => { rrWavLoading.delete(key); });
  } catch {
    rrWavLoading.delete(key);
  }
}

function preloadRrAudio() {
  RR_WAV_CLIPS.forEach(ensureRrClipLoaded);
}

function stopRrBgm(clearName = true) {
  if (clearName) rrBgmName = "";
  rrBgmActiveName = "";
  if (rrBgmSrcNode) {
    try { rrBgmSrcNode.onended = null; rrBgmSrcNode.stop(); rrBgmSrcNode.disconnect(); } catch {}
    rrBgmSrcNode = null;
  }
  if (rrBgmGainNode) {
    try { rrBgmGainNode.disconnect(); } catch {}
    rrBgmGainNode = null;
  }
}

function syncRrBgmPlayback(gainVal) {
  if (!rrBgmName) { stopRrBgm(false); return; }
  ensureRrClipLoaded(rrBgmName);
  const decoded = rrWavBuffers.get(rrBgmName);
  if (!decoded || !audio) return;
  try {
    if (audio.state === "suspended") audio.resume().catch(() => {});
    if (rrBgmSrcNode && rrBgmActiveName === rrBgmName) {
      if (rrBgmGainNode) rrBgmGainNode.gain.setValueAtTime(gainVal, audio.currentTime);
      return;
    }
    stopRrBgm(false);
    const src = audio.createBufferSource();
    const gain = audio.createGain();
    src.buffer = decoded;
    src.loop = rrBgmLoop;
    gain.gain.setValueAtTime(gainVal, audio.currentTime);
    src.connect(gain).connect(audio.destination);
    src.onended = () => {
      if (rrBgmSrcNode === src) { rrBgmSrcNode = null; rrBgmGainNode = null; rrBgmActiveName = ""; }
      try { src.disconnect(); gain.disconnect(); } catch {}
    };
    rrBgmSrcNode = src;
    rrBgmGainNode = gain;
    rrBgmActiveName = rrBgmName;
    src.start(audio.currentTime);
  } catch {}
}

function setRrBgm(src, loop = true) {
  const key = normRrClipName(src);
  if (!key) { stopRrBgm(true); return; }
  rrBgmLoop = loop;
  if (rrBgmName !== key) { stopRrBgm(false); rrBgmName = key; }
  syncMusic();
}

function playRrSfx(key, volMult = 1, minGap = 35) {
  if (!soundVolume || document.hidden || !window.AudioContext) return false;
  const clip = normRrClipName(key);
  const nowMs = Date.now();
  if (nowMs - (rrLastSfxAt[clip] || 0) < minGap) return false;
  rrLastSfxAt[clip] = nowMs;
  const decoded = rrWavBuffers.get(clip);
  if (!decoded) {
    ensureRrClipLoaded(clip);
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

const RR_WHEEL_SEQ = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
  5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];
const RR_RED_NUMS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

function rrNumColor(n) {
  if (n === 0) return "grn";
  return RR_RED_NUMS.has(n) ? "red" : "blk";
}

function rrWinReturnMult(betKey, winNum) {
  if (betKey.startsWith("n")) return Number(betKey.slice(1)) === winNum ? 36 : 0;
  if (winNum === 0) return 0;
  if (betKey === "red") return RR_RED_NUMS.has(winNum) ? 2 : 0;
  if (betKey === "black") return !RR_RED_NUMS.has(winNum) ? 2 : 0;
  if (betKey === "even") return winNum % 2 === 0 ? 2 : 0;
  if (betKey === "odd") return winNum % 2 === 1 ? 2 : 0;
  if (betKey === "low") return winNum >= 1 && winNum <= 18 ? 2 : 0;
  if (betKey === "high") return winNum >= 19 && winNum <= 36 ? 2 : 0;
  if (betKey === "d1") return winNum >= 1 && winNum <= 12 ? 3 : 0;
  if (betKey === "d2") return winNum >= 13 && winNum <= 24 ? 3 : 0;
  if (betKey === "d3") return winNum >= 25 && winNum <= 36 ? 3 : 0;
  if (betKey === "col1") return winNum % 3 === 1 ? 3 : 0;
  if (betKey === "col2") return winNum % 3 === 2 ? 3 : 0;
  if (betKey === "col3") return winNum % 3 === 0 ? 3 : 0;
  return 0;
}

function openRoyalRouletteArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-royalroulette";
  inGameMusic = "none";
  window.activeArenaBgm = vol => syncRrBgmPlayback((vol ?? (musicVolume / 100)) * 0.65);
  window.activeArenaBgmStop = () => stopRrBgm(false);
  preloadRrAudio();

  const RR_CHIPS = [
    { val: 10, lbl: "10", img: "games/roulette_vip/images/rr_chip_10.png" },
    { val: 50, lbl: "50", img: "games/roulette_vip/images/rr_chip_50.png" },
    { val: 100, lbl: "100", img: "games/roulette_vip/images/rr_chip_100.png" },
    { val: 500, lbl: "500", img: "games/roulette_vip/images/rr_chip_500.png" },
    { val: 1000, lbl: "1K", img: "games/roulette_vip/images/rr_chip_1k.png" },
    { val: 5000, lbl: "5K", img: "games/roulette_vip/images/rr_chip_5k.png" },
    { val: 10000, lbl: "10K", img: "games/roulette_vip/images/rr_chip_10k.png" },
  ];
  const chipImgFor = amt => {
    for (let i = RR_CHIPS.length - 1; i >= 0; i--) {
      if (amt >= RR_CHIPS[i].val) return RR_CHIPS[i].img;
    }
    return RR_CHIPS[0].img;
  };
  const imgEl = (src, alt = "", cls = "") => {
    const im = document.createElement("img");
    im.src = src;
    im.alt = alt;
    im.draggable = false;
    if (cls) im.className = cls;
    return im;
  };
  const fmtMoney = n => {
    const v = Math.round((Number(n) || 0) * 100) / 100;
    return v % 1 === 0 ? v.toLocaleString("en-IN") : v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  const fmtCompact = n => {
    if (n >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K`;
    return String(Math.round(n));
  };

  let alive = true;
  let rafId = 0;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };

  const RR_BOT_ROSTER = [
    { name: "Anaya_28", av: "games/roulette_vip/images/rr_av_1.png", min: 95000, max: 240000 },
    { name: "Rohit_09", av: "games/roulette_vip/images/rr_av_2.png", min: 35000, max: 110000 },
    { name: "Sana_77", av: "games/roulette_vip/images/rr_av_3.png", min: 28000, max: 94000 },
    { name: "Karan_21", av: "games/roulette_vip/images/rr_av_4.png", min: 18000, max: 76000 },
    { name: "Vivaan_Pro", av: "games/roulette_vip/images/rr_av_5.png", min: 42000, max: 168000 },
    { name: "Meera_77", av: "games/roulette_vip/images/rr_av_6.png", min: 52000, max: 195000 },
    { name: "Kabir_Roy", av: "games/roulette_vip/images/rr_av_7.png", min: 24000, max: 89000 },
    { name: "Zoya_VIP", av: "games/roulette_vip/images/rr_av_8.png", min: 64000, max: 225000 },
    { name: "Neha_Star", av: "games/roulette_vip/images/rr_av_9.png", min: 78000, max: 280000 },
    { name: "Dev_King", av: "games/roulette_vip/images/rr_av_10.png", min: 31000, max: 132000 },
  ];
  const shuffleRr = arr => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const initPool = shuffleRr(RR_BOT_ROSTER).slice(0, 4);
  const bots = initPool.map((p, idx) => ({
    name: p.name,
    av: p.av,
    bal: Math.round(p.min + Math.random() * (p.max - p.min)),
    crown: idx === 0,
    stay: 0,
    bets: {},
  }));

  let roundNum = 0;
  let history = [32, 0, 17, 25, 6, 36, 11, 30];
  let selectedChip = 100;
  let phase = "betting";
  let countdown = 12;
  let myBets = {};
  let botBets = {};
  let betUndoStack = [];
  let lastRoundBets = {};

  let rotorAngle = 0;
  let ballAngle = -Math.PI / 2;
  let ballRadiusFrac = 0.805;
  let spinPlan = null;
  let spinLoopNodes = [];

  function stopSpinLoops() {
    while (spinLoopNodes.length) {
      const n = spinLoopNodes.pop();
      try { n.stop(); n.disconnect(); } catch {}
    }
  }
  function startLoopSfx(key, volScale = 0.75) {
    if (!soundVolume || document.hidden || !window.AudioContext || !audio) return;
    const buf = rrWavBuffers.get(key);
    if (!buf) { ensureRrClipLoaded(key); return; }
    try {
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const src = audio.createBufferSource();
      const gain = audio.createGain();
      src.buffer = buf;
      src.loop = true;
      gain.gain.setValueAtTime(Math.min(0.85, Math.max(0.05, (soundVolume / 100) * volScale)), audio.currentTime);
      src.connect(gain).connect(audio.destination);
      src.start(audio.currentTime);
      spinLoopNodes.push(src);
    } catch {}
  }

  const shell = el("section", "rr-shell");
  shell.setAttribute("aria-label", tr("Royal Roulette"));

  // Top Bar
  const topBar = el("header", "rr-topbar");
  const topLeft = el("div", "rr-top-left");
  const backBtn = button("‹", () => { playRrSfx("rr_sfx_click", 0.85, 25); closeHubScreen(); });
  backBtn.className = "rr-back-btn";
  backBtn.setAttribute("aria-label", tr("Back"));

  const profPill = el("div", "rr-prof-pill");
  const profAv = imgEl(profile?.photo || "games/roulette_vip/images/rr_av_self.png", "Player", "rr-prof-av");
  const profMeta = el("div", "rr-prof-meta");
  profMeta.append(el("strong", "", profile?.name || "player_7XK3B"), el("span", "rr-vip-tag", "👑 VIP 2"));
  profPill.append(profAv, profMeta);

  const balPill = el("div", "rr-bal-pill");
  const balValEl = el("span", "rr-bal-val", `₹ ${formatTpAmount(totalRs())}`);
  balValEl.id = "rr-wallet-bal";
  const addBtn = button("", () => {
    playRrSfx("rr_sfx_click", 0.9, 25);
    setRrBgm("");
    openAddCashScreen(500, openRoyalRouletteArena);
  });
  addBtn.className = "rr-add-btn";
  addBtn.setAttribute("aria-label", tr("Add Cash"));
  addBtn.append(imgEl("games/roulette_vip/images/rr_btn_add.png", "+"));
  balPill.append(imgEl("games/roulette_vip/images/rr_chip_10k.png", "₹", "rr-bal-coin"), balValEl, addBtn);
  topLeft.append(backBtn, profPill, balPill);

  const logoWrap = el("div", "rr-logo-wrap");
  logoWrap.append(imgEl("games/roulette_vip/images/rr_logo.png", "Royal Roulette", "rr-logo-img"));

  const topRight = el("div", "rr-top-right");
  const navItems = [
    ["Bonus", "games/roulette_vip/images/rr_ico_bonus.png", openBonusModal],
    ["Leaderboard", "games/roulette_vip/images/rr_ico_leaderboard.png", openLeaderboardModal],
    ["History", "games/roulette_vip/images/rr_ico_history.png", openHistoryModal],
    ["Rules", "games/roulette_vip/images/rr_ico_rules.png", openRulesModal],
    ["Sound", "games/roulette_vip/images/rr_ico_menu.png", () => {
      soundVolume = soundVolume ? 0 : 80;
      musicVolume = musicVolume ? 0 : 80;
      store("codexmaster-sound", soundVolume);
      store("codexmaster-music", musicVolume);
      syncMusic();
      showToast(soundVolume ? "Audio ON" : "Audio Muted");
    }],
  ];
  navItems.forEach(([lbl, ico, fn]) => {
    const b = button("", fn);
    b.className = "rr-nav-btn";
    b.setAttribute("aria-label", tr(lbl));
    b.append(imgEl(ico, tr(lbl)), el("span", "", tr(lbl)));
    topRight.append(b);
  });
  topBar.append(topLeft, logoWrap, topRight);

  // Body (Left Bots Rail | Center Wheel | Right Betting Desk)
  const bodyEl = el("div", "rr-body");
  const playersRail = el("aside", "rr-players-rail");
  const onlineBtn = button("", openOnlineModal);
  onlineBtn.className = "rr-online-btn";
  onlineBtn.append(el("span", "rr-online-dot"), el("span", "", `${tr("Online")} 1,284`));

  const botsCol = el("div", "rr-bots-col");
  const botDom = bots.map(bot => {
    const card = el("div", "rr-bot-card");
    const avWrap = el("div", "rr-bot-av-wrap");
    const avImg = imgEl(bot.av, bot.name);
    const crownEl = el("span", "rr-bot-crown", "👑");
    crownEl.hidden = !bot.crown;
    avWrap.append(avImg, crownEl);
    const nm = el("div", "rr-bot-name", bot.name);
    const bal = el("div", "rr-bot-bal", `₹ ${bot.bal.toLocaleString("en-IN")}`);
    card.append(avWrap, nm, bal);
    botsCol.append(card);
    return { card, avWrap, avImg, crownEl, nm, bal };
  });

  function rotateBots() {
    const activeNames = new Set(bots.map(b => b.name));
    const swaps = bots.map(b => {
      b.stay += 1;
      return b.stay >= 2 || Math.random() < 0.6;
    });
    if (!swaps.some(Boolean)) swaps[Math.floor(Math.random() * swaps.length)] = true;
    const pool = shuffleRr(RR_BOT_ROSTER.filter(p => !activeNames.has(p.name)));
    let pIdx = 0;
    let richIdx = 0;
    bots.forEach((b, i) => {
      if (swaps[i] && pool[pIdx]) {
        const pick = pool[pIdx++];
        b.name = pick.name;
        b.av = pick.av;
        b.bal = Math.round(pick.min + Math.random() * (pick.max - pick.min));
        b.stay = 0;
      }
      b.crown = false;
      if (b.bal > bots[richIdx].bal) richIdx = i;
    });
    bots[richIdx].crown = true;
    bots.forEach((b, i) => {
      botDom[i].avImg.src = b.av;
      botDom[i].avImg.alt = b.name;
      botDom[i].nm.textContent = b.name;
      botDom[i].crownEl.hidden = !b.crown;
      botDom[i].bal.textContent = `₹ ${Math.round(b.bal).toLocaleString("en-IN")}`;
    });
  }
  const morePlayersBtn = button("▾", openOnlineModal);
  morePlayersBtn.className = "rr-more-players";
  playersRail.append(onlineBtn, botsCol, morePlayersBtn);

  // Wheel Stage
  const wheelStage = el("div", "rr-wheel-stage");
  const wheelCanvas = document.createElement("canvas");
  wheelCanvas.className = "rr-wheel-canvas";
  const wheelFullImg = typeof Image === "function" ? new Image() : null;
  if (wheelFullImg) wheelFullImg.src = "games/roulette_vip/images/rr_wheel_full.png";
  wheelStage.append(
    wheelCanvas,
    imgEl("games/roulette_vip/images/rr_wheel_bowl.png", "Wheel", "rr-wheel-bowl"),
    imgEl("games/roulette_vip/images/rr_chip_stacks.png", "", "rr-wheel-stacks")
  );

  // Right Desk (Status + Results + Board)
  const desk = el("div", "rr-desk");
  const statusRow = el("div", "rr-status-row");
  const timerBanner = el("div", "rr-timer-banner");
  const clockRing = el("div", "rr-clock-ring");
  const svgNS = "http://www.w3.org/2000/svg";
  const ringSvg = document.createElementNS ? document.createElementNS(svgNS, "svg") : el("div");
  ringSvg.setAttribute("viewBox", "0 0 36 36");
  const ringBg = document.createElementNS ? document.createElementNS(svgNS, "circle") : el("div");
  ringBg.setAttribute("cx", "18"); ringBg.setAttribute("cy", "18"); ringBg.setAttribute("r", "15");
  ringBg.setAttribute("fill", "none"); ringBg.setAttribute("stroke", "rgba(255,255,255,.15)"); ringBg.setAttribute("stroke-width", "3");
  const ringFg = document.createElementNS ? document.createElementNS(svgNS, "circle") : el("div");
  ringFg.setAttribute("cx", "18"); ringFg.setAttribute("cy", "18"); ringFg.setAttribute("r", "15");
  ringFg.setAttribute("fill", "none"); ringFg.setAttribute("stroke", "#22c55e"); ringFg.setAttribute("stroke-width", "3");
  ringFg.setAttribute("stroke-dasharray", "94.25"); ringFg.setAttribute("stroke-dashoffset", "0");
  ringSvg.append(ringBg, ringFg);
  const clockTxt = el("div", "rr-clock-txt");
  const clockNumEl = el("strong", "", "12");
  clockTxt.append(clockNumEl, el("small", "", tr("Sec")));
  clockRing.append(ringSvg, clockTxt);

  const phaseMeta = el("div", "rr-phase-meta");
  const phaseLblEl = el("span", "rr-phase-lbl", tr("PLACE YOUR BETS"));
  const progTrack = el("div", "rr-prog-track");
  const progFill = el("div", "rr-prog-fill");
  progTrack.append(progFill);
  phaseMeta.append(phaseLblEl, progTrack);
  timerBanner.append(clockRing, phaseMeta);

  const resultsPill = button("", openHistoryModal);
  resultsPill.className = "rr-results-pill";
  resultsPill.setAttribute("aria-label", tr("History"));
  const resBallsEl = el("div", "rr-res-balls");
  resultsPill.append(el("span", "rr-res-title", "Last Results"), resBallsEl, el("span", "", "›"));
  statusRow.append(timerBanner, resultsPill);

  // Emerald Betting Board
  const boardPanel = el("div", "rr-board-panel");
  const slotMap = new Map();
  function registerBetBtn(key, btn) {
    const chipsBox = el("div", "rr-cell-chips");
    btn.append(chipsBox);
    (slotMap.get(key) || (slotMap.set(key, []) && slotMap.get(key))).push({ btn, chipsBox });
    btn.addEventListener("click", () => placePlayerBet(key, btn));
    return btn;
  }

  const numGrid = el("div", "rr-num-grid");
  const zeroBtn = button("0", () => {});
  zeroBtn.className = "rr-bet-cell c-grn";
  zeroBtn.setAttribute("data-bet", "n0");
  numGrid.append(registerBetBtn("n0", zeroBtn));

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 12; col++) {
      const n = col * 3 + (3 - row);
      const b = button(String(n), () => {});
      b.className = `rr-bet-cell c-${rrNumColor(n)}`;
      b.setAttribute("data-bet", `n${n}`);
      numGrid.append(registerBetBtn(`n${n}`, b));
    }
    const colKey = `col${3 - row}`;
    const colBtn = button("2 to 1", () => {});
    colBtn.className = "rr-bet-cell is-col";
    colBtn.setAttribute("data-bet", colKey);
    numGrid.append(registerBetBtn(colKey, colBtn));
  }

  const dozGrid = el("div", "rr-doz-grid");
  dozGrid.append(el("span", ""));
  [["d1", "1st 12"], ["d2", "2nd 12"], ["d3", "3rd 12"]].forEach(([k, lbl]) => {
    const b = button(lbl, () => {});
    b.className = "rr-bet-cell rr-doz-cell";
    b.setAttribute("data-bet", k);
    dozGrid.append(registerBetBtn(k, b));
  });
  dozGrid.append(el("span", ""));

  const outGrid = el("div", "rr-out-grid");
  outGrid.append(el("span", ""));
  [
    ["low", "1 - 18", ""],
    ["even", "EVEN", ""],
    ["red", "", "is-red"],
    ["black", "", "is-blk"],
    ["odd", "ODD", ""],
    ["high", "19 - 36", ""],
  ].forEach(([k, lbl, dCls]) => {
    const b = button(lbl, () => {});
    b.className = "rr-bet-cell rr-out-cell";
    b.setAttribute("data-bet", k);
    if (dCls) b.append(el("span", `rr-diamond ${dCls}`));
    outGrid.append(registerBetBtn(k, b));
  });
  outGrid.append(el("span", ""));

  const quickStrip = el("div", "rr-quick-strip");
  ["red", "black", "n0", "even", "odd", "high", "low"].forEach(k => {
    const b = button("", () => {});
    b.className = "rr-bet-cell rr-qb-btn";
    b.setAttribute("data-bet", k);
    quickStrip.append(registerBetBtn(k, b));
  });

  boardPanel.append(numGrid, dozGrid, outGrid, quickStrip);
  desk.append(statusRow, boardPanel);
  bodyEl.append(playersRail, wheelStage, desk);

  // Footer
  const footer = el("footer", "rr-footer");
  const totalBetBox = el("div", "rr-total-bet");
  const totalBetMeta = el("div", "rr-total-bet-meta");
  const totalBetValEl = el("strong", "", "₹ 0.00");
  totalBetMeta.append(el("small", "", tr("Total Bet")), totalBetValEl);
  totalBetBox.append(imgEl("games/roulette_vip/images/rr_chip_10k.png", "₹", "rr-bal-coin"), totalBetMeta);

  const chipsBar = el("div", "rr-chips-bar");
  const prevChipBtn = button("‹", () => {
    const idx = Math.max(0, RR_CHIPS.findIndex(c => c.val === selectedChip) - 1);
    selectedChip = RR_CHIPS[idx].val;
    chipBtns.forEach(({ btn, val }) => btn.classList.toggle("is-selected", val === selectedChip));
    playRrSfx("rr_sfx_chip_select", 0.9, 30);
  });
  prevChipBtn.className = "rr-chip-nav";
  chipsBar.append(prevChipBtn);
  const chipBtns = RR_CHIPS.map(ch => {
    const b = button("", () => {
      selectedChip = ch.val;
      chipBtns.forEach(({ btn, val }) => btn.classList.toggle("is-selected", val === ch.val));
      playRrSfx("rr_sfx_chip_select", 0.9, 30);
    });
    b.className = "rr-chip-btn" + (ch.val === selectedChip ? " is-selected" : "");
    b.setAttribute("aria-label", `Chip ${ch.lbl}`);
    b.append(imgEl(ch.img, ch.lbl));
    chipsBar.append(b);
    return { btn: b, val: ch.val };
  });
  const nextChipBtn = button("›", () => {
    const idx = Math.min(RR_CHIPS.length - 1, RR_CHIPS.findIndex(c => c.val === selectedChip) + 1);
    selectedChip = RR_CHIPS[idx].val;
    chipBtns.forEach(({ btn, val }) => btn.classList.toggle("is-selected", val === selectedChip));
    playRrSfx("rr_sfx_chip_select", 0.9, 30);
  });
  nextChipBtn.className = "rr-chip-nav";
  chipsBar.append(nextChipBtn);

  const actionsBar = el("div", "rr-actions-bar");
  const doubleBtn = button("", doublePlayerBets);
  doubleBtn.className = "rr-act-btn";
  doubleBtn.setAttribute("aria-label", "Double Bets");
  doubleBtn.append(imgEl("games/roulette_vip/images/rr_btn_double.png", "x2"));

  const undoBtn = button("", undoOrRebet);
  undoBtn.className = "rr-act-btn";
  undoBtn.setAttribute("aria-label", "Undo");
  undoBtn.append(imgEl("games/roulette_vip/images/rr_btn_undo.png", "Undo"));

  const clearBtn = button("", clearPlayerBets);
  clearBtn.className = "rr-act-btn";
  clearBtn.setAttribute("aria-label", "Clear Bets");
  clearBtn.append(imgEl("games/roulette_vip/images/rr_btn_clear.png", "Clear"));
  actionsBar.append(doubleBtn, undoBtn, clearBtn);

  footer.append(totalBetBox, chipsBar, actionsBar);

  // FX, Fly Layer, Result Banner, Modal, Toast
  const fxCanvas = document.createElement("canvas");
  fxCanvas.className = "rr-fx-canvas";
  const particles = [];
  const flyLayer = el("div", "rr-fly-layer");
  const resBanner = el("div", "rr-res-banner");
  resBanner.hidden = true;
  const overlay = el("div", "rr-overlay");
  overlay.hidden = true;
  const modalBox = el("div", "rr-modal");
  overlay.append(modalBox);
  const toastEl = el("div", "rr-toast", "");
  toastEl.hidden = true;

  shell.append(topBar, bodyEl, footer, fxCanvas, resBanner, overlay, toastEl, flyLayer);
  hubScreen.replaceChildren(shell);
  hubScreen.hidden = false;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    after(() => { if (toastEl.textContent === msg) toastEl.hidden = true; }, 1900);
  }

  function sumBets(mapObj) {
    let s = 0;
    for (const v of Object.values(mapObj)) s += v;
    return Math.round(s * 100) / 100;
  }

  function renderResultsBar() {
    resBallsEl.replaceChildren(...history.slice(0, 8).map((n, i) => {
      return el("span", `rr-res-ball c-${rrNumColor(n)}${i === 0 ? " is-new" : ""}`, String(n));
    }));
  }

  function renderSlotChips() {
    for (const [key, list] of slotMap.entries()) {
      const myAmt = myBets[key] || 0;
      const botAmt = botBets[key] || 0;
      const tot = myAmt + botAmt;
      list.forEach(({ btn, chipsBox }) => {
        btn.classList.toggle("is-my", myAmt > 0);
        if (tot <= 0) {
          chipsBox.replaceChildren();
          return;
        }
        const stack = el("div", "rr-cell-stack");
        stack.append(imgEl(chipImgFor(myAmt || botAmt), ""));
        if (tot >= 500) stack.append(imgEl(chipImgFor(tot / 2), ""));
        const lbl = el("span", `rr-cell-amt${myAmt > 0 ? "" : " is-bot"}`, fmtCompact(myAmt > 0 ? myAmt : tot));
        chipsBox.replaceChildren(stack, lbl);
      });
    }
  }

  function syncUi() {
    balValEl.textContent = `₹ ${formatTpAmount(totalRs())}`;
    totalBetValEl.textContent = `₹ ${fmtMoney(sumBets(myBets))}`;
    const locked = phase !== "betting";
    doubleBtn.disabled = locked || sumBets(myBets) <= 0;
    clearBtn.disabled = locked || sumBets(myBets) <= 0;
    undoBtn.disabled = locked;
    botDom.forEach((bd, idx) => {
      bd.bal.textContent = `₹ ${Math.round(bots[idx].bal).toLocaleString("en-IN")}`;
    });
    renderPoints();
  }

  function flyChip(fromEl, toEl, chipSrc) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fr = fromEl?.getBoundingClientRect?.();
    const trRect = toEl?.getBoundingClientRect?.();
    if (!fr?.width || !trRect?.width) return;
    const sx = fr.left + fr.width * 0.5 - 11;
    const sy = fr.top + fr.height * 0.5 - 11;
    const ex = trRect.left + trRect.width * (0.35 + Math.random() * 0.3) - 11;
    const ey = trRect.top + trRect.height * (0.35 + Math.random() * 0.3) - 11;
    const tok = imgEl(chipSrc || "games/roulette_vip/images/rr_chip_100.png", "", "rr-fly-chip");
    flyLayer.append(tok);
    const anim = tok.animate?.(
      [
        { transform: `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) scale(1.05)`, opacity: 0.96 },
        { transform: `translate3d(${((sx + ex) * 0.5).toFixed(1)}px,${(Math.min(sy, ey) - 24).toFixed(1)}px,0) scale(1.18)`, opacity: 1, offset: 0.5 },
        { transform: `translate3d(${ex.toFixed(1)}px,${ey.toFixed(1)}px,0) scale(.72)`, opacity: 0.2 },
      ],
      { duration: 380, easing: "cubic-bezier(.22,.8,.36,1)", fill: "forwards" }
    );
    if (anim) anim.onfinish = () => tok.remove();
    else tok.remove();
  }

  function floatGain(parentEl, amount) {
    if (!parentEl || amount <= 0) return;
    const pop = el("div", "rr-pop-cash", `+${Math.round(amount)}`);
    parentEl.append(pop);
    after(() => pop.remove(), 1850);
  }

  function placePlayerBet(key, targetBtn) {
    if (phase !== "betting") {
      showToast(tr("NO MORE BETS"));
      return;
    }
    if (totalRs() < selectedChip) {
      showToast(tr("Insufficient cash!"));
      return;
    }
    wallet.cash = Math.round((wallet.cash - selectedChip) * 100) / 100;
    myBets[key] = (myBets[key] || 0) + selectedChip;
    betUndoStack.push({ key, amt: selectedChip });
    saveWallet();
    const chipOrigin = chipBtns.find(c => c.val === selectedChip)?.btn || balPill;
    flyChip(chipOrigin, targetBtn || slotMap.get(key)?.[0]?.btn, chipImgFor(selectedChip));
    playRrSfx("rr_sfx_chip_place", 0.92, 25);
    renderSlotChips();
    syncUi();
  }

  function doublePlayerBets() {
    if (phase !== "betting") return;
    const tot = sumBets(myBets);
    if (tot <= 0 || totalRs() < tot) {
      if (tot > 0) showToast(tr("Insufficient cash!"));
      return;
    }
    wallet.cash = Math.round((wallet.cash - tot) * 100) / 100;
    for (const [k, v] of Object.entries(myBets)) {
      myBets[k] = v * 2;
      betUndoStack.push({ key: k, amt: v });
    }
    saveWallet();
    playRrSfx("rr_sfx_chip_place", 1.0, 40);
    renderSlotChips();
    syncUi();
  }

  function clearPlayerBets() {
    if (phase !== "betting") return;
    const tot = sumBets(myBets);
    if (tot <= 0) return;
    wallet.cash = Math.round((wallet.cash + tot) * 100) / 100;
    myBets = {};
    betUndoStack = [];
    saveWallet();
    playRrSfx("rr_sfx_clear", 0.9, 50);
    renderSlotChips();
    syncUi();
  }

  function undoOrRebet() {
    if (phase !== "betting") return;
    if (betUndoStack.length > 0) {
      const last = betUndoStack.pop();
      myBets[last.key] = Math.max(0, (myBets[last.key] || 0) - last.amt);
      if (myBets[last.key] === 0) delete myBets[last.key];
      wallet.cash = Math.round((wallet.cash + last.amt) * 100) / 100;
      saveWallet();
      playRrSfx("rr_sfx_undo", 0.9, 40);
      renderSlotChips();
      syncUi();
      return;
    }
    const prevTot = sumBets(lastRoundBets);
    if (prevTot > 0 && totalRs() >= prevTot) {
      wallet.cash = Math.round((wallet.cash - prevTot) * 100) / 100;
      for (const [k, v] of Object.entries(lastRoundBets)) {
        myBets[k] = (myBets[k] || 0) + v;
        betUndoStack.push({ key: k, amt: v });
      }
      saveWallet();
      playRrSfx("rr_sfx_chip_place", 0.95, 40);
      renderSlotChips();
      syncUi();
    }
  }

  function spawnConfetti(count = 54) {
    const w = fxCanvas.width = Math.max(320, shell.clientWidth || 800);
    const h = fxCanvas.height = Math.max(200, shell.clientHeight || 400);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: w * (0.25 + Math.random() * 0.5),
        y: h * (0.28 + Math.random() * 0.25),
        vx: (Math.random() - 0.5) * 9,
        vy: -5 - Math.random() * 7,
        g: 0.22 + Math.random() * 0.08,
        sz: 6 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        color: ["#fde047", "#22c55e", "#ef4444", "#38bdf8", "#e879f9"][i % 5],
        life: 1,
      });
    }
  }

  function drawParticles() {
    if (!particles.length) return;
    const ctx = fxCanvas.getContext?.("2d");
    if (!ctx) { particles.length = 0; return; }
    ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.012;
      if (p.life <= 0 || p.y > fxCanvas.height + 24) { particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.sz, -p.sz * 0.45, p.sz * 2, p.sz * 0.9);
      ctx.restore();
    }
    if (!particles.length) ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  }

  function drawWheelCanvas() {
    const rect = wheelStage.getBoundingClientRect?.();
    const sz = Math.max(180, Math.round(Math.min(rect?.width || 280, rect?.height || 280)));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (wheelCanvas.width !== Math.round(sz * dpr) || wheelCanvas.height !== Math.round(sz * dpr)) {
      wheelCanvas.width = Math.round(sz * dpr);
      wheelCanvas.height = Math.round(sz * dpr);
    }
    const ctx = wheelCanvas.getContext?.("2d");
    if (!ctx) return;

    const R = sz * 0.5;
    const cx = R;
    const cy = R;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, sz, sz);

    // Outer mahogany ball track + 8 brass diamond deflectors
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.875, 0, Math.PI * 2);
    const trackGrad = ctx.createRadialGradient(cx, cy, R * 0.69, cx, cy, R * 0.88);
    trackGrad.addColorStop(0, "#3a1407");
    trackGrad.addColorStop(0.55, "#6b2812");
    trackGrad.addColorStop(0.92, "#4a1909");
    trackGrad.addColorStop(1, "#250b03");
    ctx.fillStyle = trackGrad;
    ctx.fill();

    // Subtle track groove
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.805, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(254, 240, 138, 0.22)";
    ctx.lineWidth = Math.max(1, R * 0.012);
    ctx.stroke();

    for (let d = 0; d < 8; d++) {
      const a = d * (Math.PI / 4);
      const dx = cx + Math.cos(a) * R * 0.805;
      const dy = cy + Math.sin(a) * R * 0.805;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(R * 0.032, 0);
      ctx.lineTo(0, R * 0.017);
      ctx.lineTo(-R * 0.032, 0);
      ctx.lineTo(0, -R * 0.017);
      ctx.closePath();
      ctx.fillStyle = "#fde047";
      ctx.fill();
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // 100% Concentric 37-Pocket European Roulette Rotor (zero wobble around cx, cy)
    const step = (Math.PI * 2) / 37;
    const rRimOut = R * 0.725;
    const rNumOut = R * 0.702;
    const rNumIn = R * 0.542;
    const rPockIn = R * 0.415;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotorAngle);

    // Outer brass bezel of rotor
    const bezelGrad = ctx.createRadialGradient(0, 0, rNumOut * 0.96, 0, 0, rRimOut);
    bezelGrad.addColorStop(0, "#78350f");
    bezelGrad.addColorStop(0.5, "#fde047");
    bezelGrad.addColorStop(1, "#92400e");
    ctx.beginPath();
    ctx.arc(0, 0, rRimOut, 0, Math.PI * 2);
    ctx.fillStyle = bezelGrad;
    ctx.fill();

    // 37 Colored Sectors (number ring + inner pocket cup)
    for (let i = 0; i < 37; i++) {
      const num = RR_WHEEL_SEQ[i];
      const angC = i * step - Math.PI / 2;
      const a0 = angC - step * 0.5;
      const a1 = angC + step * 0.5;
      const col = rrNumColor(num);
      const fillCol = col === "grn" ? "#15803d" : (col === "red" ? "#b91c1c" : "#111827");
      const cupCol = col === "grn" ? "#14532d" : (col === "red" ? "#7f1d1d" : "#070b14");

      // Outer number ring wedge
      ctx.beginPath();
      ctx.arc(0, 0, rNumOut, a0, a1);
      ctx.arc(0, 0, rNumIn, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = fillCol;
      ctx.fill();

      // Inner pocket recess
      ctx.beginPath();
      ctx.arc(0, 0, rNumIn, a0, a1);
      ctx.arc(0, 0, rPockIn, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = cupCol;
      ctx.fill();

      // Radial gold fret divider
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * rPockIn, Math.sin(a0) * rPockIn);
      ctx.lineTo(Math.cos(a0) * rNumOut, Math.sin(a0) * rNumOut);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = Math.max(0.9, R * 0.01);
      ctx.stroke();

      // Upright number aligned radially to sector center
      ctx.save();
      ctx.rotate(angC + Math.PI / 2);
      ctx.fillStyle = "#fef9c3";
      ctx.font = `900 ${Math.max(7, Math.round(R * 0.088))}px system-ui,sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(num), 0, -(rNumOut + rNumIn) * 0.5);
      ctx.restore();
    }

    // Concentric gold rings separating number track, pocket cup, and center cone
    for (const ringR of [rNumOut, rNumIn, rPockIn]) {
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = Math.max(1.1, R * 0.014);
      ctx.stroke();
    }

    // Inner polished mahogany & amber center cone
    const coneGrad = ctx.createRadialGradient(-R * 0.06, -R * 0.06, R * 0.04, 0, 0, rPockIn);
    coneGrad.addColorStop(0, "#b45309");
    coneGrad.addColorStop(0.45, "#782b12");
    coneGrad.addColorStop(0.85, "#451506");
    coneGrad.addColorStop(1, "#2a0b03");
    ctx.beginPath();
    ctx.arc(0, 0, rPockIn, 0, Math.PI * 2);
    ctx.fillStyle = coneGrad;
    ctx.fill();

    // 4-Spoke Symmetric Brass Turret Spinner
    ctx.strokeStyle = "#fde047";
    ctx.lineCap = "round";
    for (let k = 0; k < 4; k++) {
      const sa = k * (Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sa) * R * 0.24, Math.sin(sa) * R * 0.24);
      ctx.lineWidth = Math.max(2.5, R * 0.032);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(Math.cos(sa) * R * 0.24, Math.sin(sa) * R * 0.24, R * 0.028, 0, Math.PI * 2);
      ctx.fillStyle = "#fef08a";
      ctx.fill();
    }
    const hubGrad = ctx.createRadialGradient(-R * 0.03, -R * 0.03, R * 0.01, 0, 0, R * 0.11);
    hubGrad.addColorStop(0, "#fef9c3");
    hubGrad.addColorStop(0.55, "#f59e0b");
    hubGrad.addColorStop(1, "#78350f");
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.11, 0, Math.PI * 2);
    ctx.fillStyle = hubGrad;
    ctx.fill();
    ctx.restore();

    // 3D Ivory Roulette Ball
    const bx = cx + Math.cos(ballAngle) * (R * ballRadiusFrac);
    const by = cy + Math.sin(ballAngle) * (R * ballRadiusFrac);
    const br = Math.max(4, R * 0.036);
    ctx.beginPath();
    ctx.arc(bx + 1.5, by + 2, br, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,.48)";
    ctx.fill();
    const ballGrad = ctx.createRadialGradient(bx - br * 0.35, by - br * 0.35, br * 0.1, bx, by, br);
    ballGrad.addColorStop(0, "#ffffff");
    ballGrad.addColorStop(0.7, "#e2e8f0");
    ballGrad.addColorStop(1, "#94a3b8");
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = ballGrad;
    ctx.fill();

    ctx.restore();
  }

  async function launchWheelSpin() {
    if (phase !== "betting") return;
    phase = "spinning";
    phaseLblEl.textContent = tr("NO MORE BETS");
    clockNumEl.textContent = "0";
    ringFg.setAttribute("stroke-dashoffset", "94.25");
    progFill.style.width = "0%";
    lastRoundBets = { ...myBets };
    syncUi();

    const rrBetAmt = sumBets(myBets);
    const hasMyBet = rrBetAmt > 0;
    let forcedNum = null;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("roulette_vip", hasMyBet, rrBetAmt);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value != null) {
          const cv = String(ctrl.custom_value).trim().toLowerCase();
          if (/^\d+$/.test(cv)) {
            const n = parseInt(cv, 10);
            if (n >= 0 && n <= 36) forcedNum = n;
          } else {
            let pool = [];
            if (cv === "red" || cv === "r") pool = [...RR_RED_NUMS];
            else if (cv === "black" || cv === "blk" || cv === "b") pool = Array.from({ length: 36 }, (_, i) => i + 1).filter(n => !RR_RED_NUMS.has(n));
            else if (cv === "even") pool = Array.from({ length: 36 }, (_, i) => i + 1).filter(n => n % 2 === 0);
            else if (cv === "odd") pool = Array.from({ length: 36 }, (_, i) => i + 1).filter(n => n % 2 === 1);
            else if (cv === "low" || cv === "1-18") pool = Array.from({ length: 18 }, (_, i) => i + 1);
            else if (cv === "high" || cv === "19-36") pool = Array.from({ length: 18 }, (_, i) => i + 19);
            else if (cv === "green" || cv === "zero") pool = [0];
            else if (cv === "d1") pool = Array.from({ length: 12 }, (_, i) => i + 1);
            else if (cv === "d2") pool = Array.from({ length: 12 }, (_, i) => i + 13);
            else if (cv === "d3") pool = Array.from({ length: 12 }, (_, i) => i + 25);
            if (pool.length) forcedNum = pool[Math.floor(Math.random() * pool.length)];
          }
        } else if (hasMyBet && ctrl && (ctrl.mode === "force_lose" || ctrl.mode === "force_win")) {
          const payouts = Array.from({ length: 37 }, (_, n) => ({
            n,
            pay: Object.entries(myBets).reduce((s, [k, v]) => s + (Number(v) || 0) * rrWinReturnMult(k, n), 0)
          }));
          if (ctrl.mode === "force_lose") {
            const minP = Math.min(...payouts.map(x => x.pay));
            const cands = payouts.filter(x => x.pay === minP);
            forcedNum = cands[Math.floor(Math.random() * cands.length)].n;
          } else {
            const wins = payouts.filter(x => x.pay > 0);
            if (wins.length) forcedNum = wins[Math.floor(Math.random() * wins.length)].n;
          }
        }
      } catch {}
    }
    if (!alive || phase !== "spinning") return;

    const winNum = forcedNum !== null ? forcedNum : Math.floor(Math.random() * 37);
    const winIdx = RR_WHEEL_SEQ.indexOf(winNum);
    const step = (Math.PI * 2) / 37;
    const rotor0 = rotorAngle;
    const rotorEnd = rotor0 + Math.PI * 2 * (3.1 + Math.random() * 0.5);
    const pocketAtEnd = rotorEnd + winIdx * step - Math.PI / 2;
    const ball0 = ballAngle;
    let ballEnd = pocketAtEnd;
    while (ballEnd > ball0 - Math.PI * 2 * 5.2) ballEnd -= Math.PI * 2;

    spinPlan = {
      winNum,
      winIdx,
      startPerf: performance.now(),
      durMs: 5000,
      rotor0,
      rotorEnd,
      ball0,
      ballEnd,
      droppedSfx: false,
    };
    startLoopSfx("rr_sfx_wheel_spin", 0.72);
    startLoopSfx("rr_sfx_ball_rattle", 0.68);
  }

  function showResultAndPayout(winNum) {
    if (phase === "payout") return;
    phase = "payout";
    stopSpinLoops();
    playRrSfx("rr_sfx_wheel_stop", 0.95, 50);

    history.unshift(winNum);
    try{const _rc=winNum===0?"G":(RR_RED_NUMS.has(winNum)?"R":"B");fetch("https://galexy.zutech.online/api/game/round",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game_slug:"roulette_vip",outcome:(winNum+" "+_rc)})}).catch(()=>{});}catch{} // __cxg_rr_rv
    if (history.length > 24) history = history.slice(0, 24);
    renderResultsBar();

    const col = rrNumColor(winNum);
    const colLabel = col === "grn" ? "ZERO" : (col === "red" ? tr("RED") : tr("BLACK"));
    phaseLblEl.textContent = `${winNum} ${colLabel}`;

    const winCellEls = [];
    for (const [key, list] of slotMap.entries()) {
      if (rrWinReturnMult(key, winNum) > 0) {
        list.forEach(({ btn }) => {
          btn.classList.add("is-win");
          winCellEls.push(btn);
        });
      }
    }
    const primaryWinEl = slotMap.get(`n${winNum}`)?.[0]?.btn || winCellEls[0] || boardPanel;

    let myWin = 0;
    for (const [key, amt] of Object.entries(myBets)) {
      myWin += amt * rrWinReturnMult(key, winNum);
    }
    myWin = Math.round(myWin * 100) / 100;
    const myStake = sumBets(myBets);

    if (myWin > 0) {
      wallet.cash = Math.round((wallet.cash + myWin) * 100) / 100;
      saveWallet();
      for (let k = 0; k < 4; k++) {
        after(() => flyChip(primaryWinEl, balPill, "games/roulette_vip/images/rr_chip_10k.png"), k * 90);
      }
      floatGain(balPill, myWin);
      spawnConfetti(myWin >= myStake * 5 ? 64 : 28);
      playRrSfx(myWin >= myStake * 5 ? "rr_sfx_big_win" : "rr_sfx_win", 1.0, 80);
    } else if (myStake > 0) {
      playRrSfx("rr_sfx_no_win", 0.85, 80);
    } else {
      playRrSfx("rr_sfx_win", 0.65, 80);
    }

    bots.forEach((bot, idx) => {
      let bWin = 0;
      for (const [k, amt] of Object.entries(bot.bets)) {
        bWin += amt * rrWinReturnMult(k, winNum);
      }
      if (bWin > 0) {
        bot.bal += Math.round(bWin);
        botDom[idx].card.classList.add("is-win");
        for (let c = 0; c < 2; c++) {
          after(() => flyChip(primaryWinEl, botDom[idx].avWrap, chipImgFor(bWin / 2)), 140 + c * 110);
        }
        floatGain(botDom[idx].card, bWin);
      }
    });

    resBanner.replaceChildren(
      el("div", `rr-res-num-badge c-${col}`, String(winNum)),
      el("div", "rr-res-win-txt", myWin > 0 ? `${tr("YOU WIN")} ₹${fmtMoney(myWin)}` : `${winNum} ${colLabel}`)
    );
    resBanner.hidden = false;
    syncUi();

    after(() => {
      resBanner.hidden = true;
      startRound();
    }, 3600);
  }

  function startRound() {
    roundNum++;
    phase = "betting";
    countdown = 12;
    myBets = {};
    botBets = {};
    betUndoStack = [];
    if (roundNum > 1) rotateBots();
    const outSide = ["red", "black", "even", "odd", "high", "low"];
    const dozens = ["d1", "d2", "d3"];
    const inside = ["n0", "n7", "n17", "n23", "n32", "n11", "n20"];
    bots.forEach((b, i) => {
      b.bets = {};
      const pickOut = outSide[Math.floor(Math.random() * outSide.length)];
      const pickDoz = dozens[Math.floor(Math.random() * dozens.length)];
      const pickNum = inside[Math.floor(Math.random() * inside.length)];
      b.roundKeys = Math.random() < 0.45 ? [pickOut] : (Math.random() < 0.6 ? [pickDoz, pickNum] : [pickOut, pickNum]);
      botDom[i].card.classList.remove("is-win");
    });
    for (const list of slotMap.values()) {
      list.forEach(({ btn }) => btn.classList.remove("is-win", "is-my"));
    }
    clockNumEl.textContent = "12";
    ringFg.setAttribute("stroke", "#22c55e");
    ringFg.setAttribute("stroke-dashoffset", "0");
    progFill.style.width = "100%";
    progFill.classList.remove("is-urg");
    phaseLblEl.textContent = tr("PLACE YOUR BETS");
    renderSlotChips();
    syncUi();
    playRrSfx("rr_sfx_round_start", 0.85, 80);
  }

  function frameLoop(nowPerf) {
    if (!alive) return;
    if (phase === "spinning" && spinPlan) {
      const t = Math.min(1, (nowPerf - spinPlan.startPerf) / spinPlan.durMs);
      const easeR = 1 - Math.pow(1 - t, 2.2);
      rotorAngle = spinPlan.rotor0 + (spinPlan.rotorEnd - spinPlan.rotor0) * easeR;

      const step = (Math.PI * 2) / 37;
      const livePocketAng = rotorAngle + spinPlan.winIdx * step - Math.PI / 2;
      if (t < 0.64) {
        const bt = t / 0.64;
        const easeB = 1 - Math.pow(1 - bt, 1.55);
        ballAngle = spinPlan.ball0 + (spinPlan.ballEnd - spinPlan.ball0) * (easeB * 0.82);
        ballRadiusFrac = 0.805;
      } else if (t < 0.88) {
        if (!spinPlan.droppedSfx) {
          spinPlan.droppedSfx = true;
          stopSpinLoops();
          playRrSfx("rr_sfx_ball_drop", 0.95, 50);
        }
        const dt = (t - 0.64) / 0.24;
        const bounce = Math.sin(dt * Math.PI * 4) * (1 - dt) * 0.04;
        ballRadiusFrac = 0.805 - 0.33 * dt + bounce;
        const freeAng = spinPlan.ball0 + (spinPlan.ballEnd - spinPlan.ball0) * (0.82 + 0.18 * dt);
        ballAngle = freeAng * (1 - dt) + livePocketAng * dt;
      } else {
        ballRadiusFrac = 0.475;
        ballAngle = livePocketAng;
      }

      if (t >= 1) {
        const wNum = spinPlan.winNum;
        spinPlan = null;
        showResultAndPayout(wNum);
      }
    }
    drawWheelCanvas();
    drawParticles();
    rafId = requestAnimationFrame(frameLoop);
  }
  if (typeof requestAnimationFrame === "function") {
    rafId = requestAnimationFrame(frameLoop);
  }

  // Bot & Crowd Betting Simulation
  const BOT_KEYS = ["red", "black", "even", "odd", "high", "low", "d1", "d2", "d3", "n0", "n7", "n17", "n23", "n32"];
  const BOT_CHIPS = [100, 100, 500, 500, 1000];
  every(() => {
    if (phase !== "betting") return;
    const drops = 2 + Math.floor(Math.random() * 3);
    for (let d = 0; d < drops; d++) {
      const bIdx = Math.floor(Math.random() * bots.length);
      const bot = bots[bIdx];
      const val = BOT_CHIPS[Math.floor(Math.random() * BOT_CHIPS.length)];
      if (bot.bal < val) continue;
      const keysPool = (bot.roundKeys && bot.roundKeys.length) ? bot.roundKeys : BOT_KEYS;
      const key = keysPool[Math.floor(Math.random() * keysPool.length)];
      bot.bal -= val;
      bot.bets[key] = (bot.bets[key] || 0) + val;
      botBets[key] = (botBets[key] || 0) + val;
      const origin = d === 0 ? onlineBtn : botDom[bIdx].avWrap;
      const target = slotMap.get(key)?.[0]?.btn;
      if (flyLayer.children.length < 22) flyChip(origin, target, chipImgFor(val));
    }
    playRrSfx("rr_sfx_chip_place", 0.35, 280);
    renderSlotChips();
    syncUi();
  }, 540);

  // 15s Betting Countdown Timer
  every(() => {
    if (phase !== "betting") return;
    countdown -= 1;
    if (countdown <= 0) {
      launchWheelSpin();
      return;
    }
    clockNumEl.textContent = String(countdown);
    const frac = countdown / 12;
    ringFg.setAttribute("stroke-dashoffset", String((94.25 * (1 - frac)).toFixed(2)));
    progFill.style.width = `${Math.round(frac * 100)}%`;
    const isUrg = countdown <= 4;
    ringFg.setAttribute("stroke", isUrg ? "#ef4444" : "#22c55e");
    progFill.classList.toggle("is-urg", isUrg);
    playRrSfx(isUrg ? "rr_sfx_warn" : "rr_sfx_tick", 0.65, 200);
  }, 1000);

  function openRrModal(titleTxt, buildFn) {
    playRrSfx("rr_sfx_popup_open", 0.85, 50);
    modalBox.replaceChildren();
    const head = el("div", "rr-modal-head");
    const xBtn = button("✕", () => {
      overlay.hidden = true;
      playRrSfx("rr_sfx_popup_close", 0.85, 50);
    });
    xBtn.className = "rr-modal-close";
    xBtn.setAttribute("aria-label", tr("Close"));
    head.append(el("h3", "", titleTxt), xBtn);
    const body = el("div", "");
    buildFn(body);
    modalBox.append(head, body);
    overlay.hidden = false;
  }

  function openBonusModal() {
    openRrModal(tr("Bonus"), body => {
      const r = el("div", "rr-list-row");
      r.append(el("span", "", "VIP Cashback Bonus"), el("strong", "", "₹ 50 Available"));
      body.append(r);
    });
  }

  function openLeaderboardModal() {
    openRrModal(tr("Leaderboard"), body => {
      const list = [...bots.map(b => ({ name: b.name, bal: b.bal })), { name: profile?.name || "You", bal: totalRs() }]
        .sort((a, b) => b.bal - a.bal);
      list.forEach((p, idx) => {
        const r = el("div", "rr-list-row");
        r.append(el("span", "", `#${idx + 1} ${p.name}`), el("strong", "", `₹ ${Math.round(p.bal).toLocaleString("en-IN")}`));
        body.append(r);
      });
    });
  }

  function openHistoryModal() {
    openRrModal(tr("History"), body => {
      const row = el("div", "rr-res-balls");
      row.style.flexWrap = "wrap";
      row.append(...history.map(n => el("span", `rr-res-ball c-${rrNumColor(n)}`, String(n))));
      body.append(row);
    });
  }

  function openOnlineModal() {
    openRrModal(`${tr("Online")} (1,284)`, body => {
      bots.forEach(b => {
        const r = el("div", "rr-list-row");
        r.append(el("span", "", b.name), el("strong", "", `₹ ${Math.round(b.bal).toLocaleString("en-IN")}`));
        body.append(r);
      });
    });
  }

  function openRulesModal() {
    openRrModal(tr("Rules"), body => {
      [
        ["Straight (0..36)", "35 : 1 (36x)"],
        ["Dozen / Column (2 to 1)", "2 : 1 (3x)"],
        ["Red / Black / Even / Odd / 1-18 / 19-36", "1 : 1 (2x)"],
      ].forEach(([k, v]) => {
        const r = el("div", "rr-list-row");
        r.append(el("span", "", k), el("strong", "", v));
        body.append(r);
      });
    });
  }

  hubCleanup = () => {
    alive = false;
    window.activeArenaBgm = null;
    window.activeArenaBgmStop = null;
    if (rafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    while (timers.length) clearTimeout(timers.pop());
    while (intervals.length) clearInterval(intervals.pop());
    stopSpinLoops();
    flyLayer.replaceChildren();
    setRrBgm("");
  };

  renderResultsBar();
  startRound();
  setRrBgm("rr_bgm_lounge", true);
}

window.GameModules = window.GameModules || {};
window.GameModules["roulette_vip"] = { slug: "roulette_vip", name: "Roulette VIP", open() { openRoyalRouletteArena(); } };

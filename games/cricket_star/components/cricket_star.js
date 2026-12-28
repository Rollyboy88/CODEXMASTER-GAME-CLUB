"use strict";

const CS_WAV_CLIPS = [
  "cs_bgm_main", "cs_bgm_free", "button_click", "turbo",
  "spin_start", "reel_tick", "reel_stop", "wild",
  "win", "no_win", "big_win", "free_games", "fireball", "popup"
];
const csWavBuffers = new Map();
const csWavLoading = new Set();
const csPendingPlays = new Set();
let csBgmName = "";
let csBgmLoop = true;
let csBgmActiveName = "";
let csBgmSrcNode = null;
let csBgmGainNode = null;
const csLastSfxAt = {};

function normCsClipName(src) {
  return String(src || "").replace(/^(?:games\/cricket_star\/audio\/|cs_audio\/)/, "").replace(/\.(?:wav|m4a)$/, "");
}

function ensureCsClipLoaded(name) {
  const key = normCsClipName(name);
  if (!key || csWavBuffers.has(key) || csWavLoading.has(key) || typeof fetch !== "function" || !window.AudioContext) return;
  csWavLoading.add(key);
  try {
    audio ??= new window.AudioContext();
    fetch(`games/cricket_star/audio/${key}.wav`)
      .then(res => res.arrayBuffer())
      .then(buf => audio.decodeAudioData(buf))
      .then(decoded => {
        csWavBuffers.set(key, decoded);
        if (csBgmName === key) syncMusic();
        if (csPendingPlays.delete(key) && !hubScreen.hidden && hubScreen.className === "hub-cricketstar") {
          playCsSfx(key);
        }
      })
      .catch(() => {})
      .finally(() => { csWavLoading.delete(key); });
  } catch {
    csWavLoading.delete(key);
  }
}

function preloadCsAudio() {
  CS_WAV_CLIPS.forEach(ensureCsClipLoaded);
}

function stopCsBgm(clearName = true) {
  if (clearName) csBgmName = "";
  csBgmActiveName = "";
  if (csBgmSrcNode) {
    try { csBgmSrcNode.onended = null; csBgmSrcNode.stop(); csBgmSrcNode.disconnect(); } catch {}
    csBgmSrcNode = null;
  }
  if (csBgmGainNode) {
    try { csBgmGainNode.disconnect(); } catch {}
    csBgmGainNode = null;
  }
}

function syncCsBgmPlayback(gainVal) {
  if (!csBgmName) { stopCsBgm(false); return; }
  ensureCsClipLoaded(csBgmName);
  const decoded = csWavBuffers.get(csBgmName);
  if (!decoded || !audio) return;
  try {
    if (audio.state === "suspended") audio.resume().catch(() => {});
    if (csBgmSrcNode && csBgmActiveName === csBgmName) {
      if (csBgmGainNode) csBgmGainNode.gain.setValueAtTime(gainVal, audio.currentTime);
      return;
    }
    stopCsBgm(false);
    const src = audio.createBufferSource();
    const gain = audio.createGain();
    src.buffer = decoded;
    src.loop = csBgmLoop;
    gain.gain.setValueAtTime(gainVal, audio.currentTime);
    src.connect(gain).connect(audio.destination);
    src.onended = () => {
      if (csBgmSrcNode === src) { csBgmSrcNode = null; csBgmGainNode = null; csBgmActiveName = ""; }
      try { src.disconnect(); gain.disconnect(); } catch {}
    };
    csBgmSrcNode = src;
    csBgmGainNode = gain;
    csBgmActiveName = csBgmName;
    src.start(audio.currentTime);
  } catch {}
}

function setCsBgm(src, loop = true) {
  const key = normCsClipName(src);
  if (!key) { stopCsBgm(true); return; }
  csBgmLoop = loop;
  if (csBgmName !== key) { stopCsBgm(false); csBgmName = key; }
  syncMusic();
}

function playCsSfx(key, volMult = 1, minGap = 45) {
  if (!soundVolume || document.hidden || !window.AudioContext) return false;
  const clip = normCsClipName(key);
  const nowMs = Date.now();
  if (nowMs - (csLastSfxAt[clip] || 0) < minGap) return false;
  csLastSfxAt[clip] = nowMs;
  const decoded = csWavBuffers.get(clip);
  if (!decoded) {
    if (clip === "free_games" || clip === "big_win" || clip === "wild" || clip === "fireball") {
      csPendingPlays.add(clip);
    }
    ensureCsClipLoaded(clip);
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

const CS_SYMBOLS = [
  { id: "10", img: "games/cricket_star/images/cs_sym_10.png", name: "10" },
  { id: "J", img: "games/cricket_star/images/cs_sym_j.png", name: "J" },
  { id: "Q", img: "games/cricket_star/images/cs_sym_q.png", name: "Q" },
  { id: "K", img: "games/cricket_star/images/cs_sym_k.png", name: "K" },
  { id: "A", img: "games/cricket_star/images/cs_sym_a.png", name: "A" },
  { id: "fielder", img: "games/cricket_star/images/cs_sym_fielder.png", name: "Fielder" },
  { id: "keeper", img: "games/cricket_star/images/cs_sym_keeper.png", name: "Keeper" },
  { id: "bowler", img: "games/cricket_star/images/cs_sym_bowler.png", name: "Bowler" },
  { id: "batsman", img: "games/cricket_star/images/cs_sym_batsman.png", name: "Batsman" },
  { id: "wild", img: "games/cricket_star/images/cs_sym_wild.png", name: "Wild" },
  { id: "trophy", img: "games/cricket_star/images/cs_sym_trophy.png", name: "Trophy" },
  { id: "fireball", img: "games/cricket_star/images/cs_sym_fireball.png", name: "Fireball" },
];
const CS_SYM_MAP = Object.fromEntries(CS_SYMBOLS.map(s => [s.id, s]));
const CS_REGULAR_IDS = ["10", "J", "Q", "K", "A", "fielder", "keeper", "bowler", "batsman"];
const CS_PAYTABLE = {
  "10": [0, 0, 25, 80, 250],
  "J": [0, 0, 30, 95, 300],
  "Q": [0, 0, 35, 110, 360],
  "K": [0, 0, 45, 140, 450],
  "A": [0, 0, 60, 180, 600],
  fielder: [0, 0, 90, 280, 900],
  keeper: [0, 0, 120, 380, 1250],
  bowler: [0, 0, 160, 520, 1800],
  batsman: [0, 0, 240, 800, 2800],
};
const CS_BET_DENOMS = [0.01, 0.02, 0.04, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
const CS_BASE_WEIGHTS = {
  "10": 18, "J": 17, "Q": 15, "K": 14, "A": 12,
  fielder: 9, keeper: 7, bowler: 6, batsman: 5,
  wild: 6, trophy: 3.4, fireball: 0,
};

function csEvaluateWays(grid, multGrid, coinDenom, totalBet, freeMode = false, fireballPot = 0) {
  const winCells = new Set();
  const wayWins = [];
  let waysTotal = 0;

  for (const sym of CS_REGULAR_IDS) {
    let wayFactor = 0;
    let matchCols = 0;
    const matchedCoords = [];
    for (let c = 0; c < 5; c++) {
      let colFactor = 0;
      const colCells = [];
      for (let r = 0; r < 3; r++) {
        const cell = grid[c][r];
        if (cell === sym || (c > 0 && cell === "wild")) {
          colFactor += (cell === "wild" && multGrid?.[c]?.[r] === 2) ? 2 : 1;
          colCells.push(`${c},${r}`);
        }
      }
      if (!colFactor) break;
      matchCols += 1;
      wayFactor = c === 0 ? colFactor : wayFactor * colFactor;
      matchedCoords.push(...colCells);
    }
    if (matchCols >= 3) {
      const payUnits = CS_PAYTABLE[sym][matchCols - 1];
      const payout = Math.round(payUnits * coinDenom * wayFactor * 100) / 100;
      waysTotal = Math.round((waysTotal + payout) * 100) / 100;
      wayWins.push({ sym, len: matchCols, wayFactor, payout });
      matchedCoords.forEach(k => winCells.add(k));
    }
  }

  const trophyCoords = [];
  const fireballCoords = [];
  let hasWildHit = false;
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      const sym = grid[c][r];
      if (sym === "trophy") trophyCoords.push(`${c},${r}`);
      else if (sym === "fireball" && freeMode) fireballCoords.push(`${c},${r}`);
      else if (sym === "wild" && winCells.has(`${c},${r}`)) hasWildHit = true;
    }
  }

  let scatterWin = 0;
  let triggeredFree = 0;
  if (trophyCoords.length >= 3) {
    const sMult = trophyCoords.length >= 5 ? 25 : trophyCoords.length === 4 ? 5 : 2;
    scatterWin = Math.round(totalBet * sMult * 100) / 100;
    triggeredFree = freeMode ? 3 : 5;
    trophyCoords.forEach(k => winCells.add(k));
  }

  let fireballWin = 0;
  if (freeMode && fireballCoords.length > 0 && fireballPot > 0) {
    fireballWin = Math.round(fireballPot * fireballCoords.length * 100) / 100;
    fireballCoords.forEach(k => winCells.add(k));
  }

  const totalWin = Math.round((waysTotal + scatterWin + fireballWin) * 100) / 100;
  return { totalWin, waysTotal, scatterWin, fireballWin, fireballHits: fireballCoords.length, triggeredFree, hasWildHit, wayWins, winCells };
}

function openCricketStarArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-cricketstar";
  inGameMusic = "none";
  window.activeArenaBgm = vol => syncCsBgmPlayback((vol ?? (musicVolume / 100)) * 0.72);
  window.activeArenaBgmStop = () => stopCsBgm(false);
  preloadCsAudio();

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

  let alive = true;
  let rafId = 0;
  let lastTickSoundAt = 0;
  const timers = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };

  let betIdx = 0;
  let turboMode = false;
  let autoMode = false;
  let exActive = false;
  let freeSpinsLeft = 0;
  let freeSpinsTotal = 5;
  let freeTotalWin = 0;
  let fireballPot = 0;
  let cashbackPct = 0.2;
  let spinning = false;
  let pendingOutcome = null;
  let activeGrid = [
    ["Q", "batsman", "10"],
    ["fielder", "A", "K"],
    ["K", "wild", "keeper"],
    ["bowler", "10", "J"],
    ["trophy", "J", "A"],
  ];
  let activeMults = Array.from({ length: 5 }, () => [1, 1, 1]);

  // 1822 x 853 proportional Cricket Star frame matching approved_ui.png
  const shell = el("section", "cs-shell");
  shell.setAttribute("aria-label", tr("Cricket Star"));

  // Stadium & Pitch Background Layers
  const bgLayer = el("div", "cs-bg-layer");
  bgLayer.append(
    imgEl("games/cricket_star/images/cs_stadium_left.png", "", "cs-stadium-left"),
    imgEl("games/cricket_star/images/cs_stadium_right.png", "", "cs-stadium-right"),
    el("div", "cs-turf-floor"),
    imgEl("games/cricket_star/images/cs_grass_left.png", "", "cs-grass-left"),
    imgEl("games/cricket_star/images/cs_grass_right.png", "", "cs-grass-right"),
    el("div", "cs-console-deck")
  );

  // Top Header Artwork Controls
  const backBtn = button("", () => { playCsSfx("button_click", 0.85, 25); closeHubScreen(); });
  backBtn.className = "cs-img-btn cs-back-btn";
  backBtn.setAttribute("aria-label", tr("Back"));
  backBtn.append(imgEl("games/cricket_star/images/cs_btn_back.png", tr("Back")));

  const bonusBtn = button("", openBonusModal);
  bonusBtn.className = "cs-img-btn cs-bonus-btn";
  bonusBtn.setAttribute("aria-label", tr("Cashback"));
  const bonusAmtEl = el("span", "cs-bonus-mask-top", "₹ 5");
  const bonusPctEl = el("span", "cs-bonus-mask-pct", `${cashbackPct.toFixed(1)}%`);
  bonusBtn.append(imgEl("games/cricket_star/images/cs_btn_bonus.png", tr("Bonus")), bonusAmtEl, bonusPctEl);

  const logoImg = imgEl("games/cricket_star/images/cs_logo.png", "Cricket Star", "cs-logo-img");

  const fireballHud = el("div", "cs-fireball-pot");
  fireballHud.hidden = true;
  const fireballHudVal = el("span", "", "₹0");
  fireballHud.append(imgEl("games/cricket_star/images/cs_sym_fireball.png", "Fireball"), fireballHudVal);

  const balPill = el("div", "cs-bal-pill");
  const balMask = el("div", "cs-bal-mask");
  const balValEl = el("span", "cs-bal-val", `₹${formatTpAmount(totalRs())}`);
  balValEl.id = "cs-wallet-bal";
  const balUserEl = el("span", "cs-bal-user", (typeof userName === "string" && userName.trim()) ? userName.trim() : "Player");
  balMask.append(balValEl, balUserEl);
  balPill.append(imgEl("games/cricket_star/images/cs_ui_balance.png", "Balance", "cs-bal-bg"), balMask);

  const addCashBtn = button("", () => {
    playCsSfx("button_click", 0.9, 25);
    setCsBgm("");
    openAddCashScreen(100, openCricketStarArena);
  });
  addCashBtn.className = "cs-img-btn cs-add-btn";
  addCashBtn.setAttribute("aria-label", tr("Add Cash"));
  addCashBtn.append(imgEl("games/cricket_star/images/cs_btn_add_cash.png", tr("Add Cash")));

  // Side 243 Ways + EX1 + Help + Turbo Artwork Buttons
  const waysLeftBtn = button("", openPaytableModal);
  waysLeftBtn.className = "cs-img-btn cs-ways-left";
  waysLeftBtn.setAttribute("aria-label", "243 Ways");
  waysLeftBtn.append(imgEl("games/cricket_star/images/cs_ways_left.png", "243"));

  const waysRightBtn = button("", openPaytableModal);
  waysRightBtn.className = "cs-img-btn cs-ways-right";
  waysRightBtn.setAttribute("aria-label", "243 Ways");
  waysRightBtn.append(imgEl("games/cricket_star/images/cs_ways_right.png", "243"));

  const exBtn = button("", handleExClick);
  exBtn.className = "cs-img-btn cs-ex-btn";
  exBtn.setAttribute("aria-label", "EX1 Feature");
  const exTag = el("span", "cs-ex-badge", "VIP");
  exBtn.append(imgEl("games/cricket_star/images/cs_btn_ex.png", "EX1"), exTag);

  const helpBtn = button("", () => openVipModal(true));
  helpBtn.className = "cs-img-btn cs-help-btn";
  helpBtn.setAttribute("aria-label", "EX1 Help");
  helpBtn.append(imgEl("games/cricket_star/images/cs_btn_help.png", "?"));

  const turboBtn = button("", () => {
    turboMode = !turboMode;
    turboBtn.classList.toggle("is-active", turboMode);
    playCsSfx("turbo", 0.95, 40);
    showToast(turboMode ? "TURBO ON" : "TURBO OFF");
  });
  turboBtn.className = "cs-img-btn cs-turbo-btn";
  turboBtn.setAttribute("aria-label", tr("TURBO"));
  turboBtn.append(imgEl("games/cricket_star/images/cs_btn_turbo.png", "TURBO"));

  // Center 5x3 Cabinet & Golden Reel Animated Overlays
  const cabinet = el("div", "cs-cabinet");
  const reelsGrid = el("div", "cs-reels-grid");
  const reels = Array.from({ length: 5 }, (_, c) => {
    const colEl = el("div", "cs-reel-col");
    const stripEl = el("div", "cs-reel-strip");
    const auraEl = el("div", "cs-golden-aura");
    colEl.append(stripEl, auraEl);
    reelsGrid.append(colEl);
    return {
      colEl,
      stripEl,
      state: "idle",
      yPct: 0,
      speed: 245,
      stopAt: 0,
      brakeStart: 0,
      brakeDur: 240,
      isGolden: false,
      loopSyms: ["10", "J", "Q"],
    };
  });
  const bannerRibbon = el("div", "cs-banner-ribbon");
  bannerRibbon.hidden = true;
  cabinet.append(reelsGrid, bannerRibbon);

  // Bottom Console: Total Bet Frame + Good Luck / Total Win + Spin / Stop / Free Spins Artwork
  const betConsole = el("div", "cs-bet-console");
  const minusBtn = button("", () => stepBet(-1));
  minusBtn.className = "cs-step-btn cs-minus-btn";
  minusBtn.setAttribute("aria-label", "Decrease Bet");
  minusBtn.append(imgEl("games/cricket_star/images/cs_btn_minus.png", "-"));

  const betMask = el("div", "cs-bet-mask");
  const betAmtEl = el("div", "cs-bet-amt", "₹2.43");
  const betMidEl = el("div", "cs-bet-mid", "0.01x243");
  betMask.append(betAmtEl, betMidEl);

  const plusBtn = button("", () => stepBet(1));
  plusBtn.className = "cs-step-btn cs-plus-btn";
  plusBtn.setAttribute("aria-label", "Increase Bet");
  plusBtn.append(imgEl("games/cricket_star/images/cs_btn_plus.png", "+"));
  betConsole.append(imgEl("games/cricket_star/images/cs_ui_total_bet.png", "TOTAL BET", "cs-bet-bg"), minusBtn, betMask, plusBtn);

  const marquee = el("div", "cs-marquee");
  const marqueeMask = el("div", "cs-marquee-mask");
  const marqueeLbl = el("span", "cs-marquee-lbl", tr("GOOD LUCK"));
  const marqueeAmt = el("strong", "cs-marquee-amt", "");
  marqueeAmt.hidden = true;
  marqueeMask.append(marqueeLbl, marqueeAmt);
  marquee.append(imgEl("games/cricket_star/images/cs_ui_good_luck.png", "GOOD LUCK", "cs-marquee-bg"), marqueeMask);

  const spinBtn = button("", () => {});
  spinBtn.className = "cs-img-btn cs-spin-btn";
  spinBtn.setAttribute("aria-label", tr("SPIN"));
  const spinImg = imgEl("games/cricket_star/images/cs_btn_spin.png", tr("SPIN"));
  const spinSubTag = el("span", "cs-spin-subtag", "");
  spinSubTag.hidden = true;
  spinBtn.append(spinImg, spinSubTag);

  // Effects, Big Win Plaque & Modals
  const fxCanvas = document.createElement("canvas");
  fxCanvas.className = "cs-fx-canvas";
  const particles = [];

  const bigWinEl = el("div", "cs-bigwin");
  bigWinEl.hidden = true;
  const bigWinCard = el("div", "cs-bigwin-card");
  const bigWinCrestEl = imgEl("games/cricket_star/images/cs_sym_trophy.png", "Trophy", "cs-bigwin-crest");
  const bigWinTitleEl = el("div", "cs-bigwin-title", tr("BIG WIN!"));
  const bigWinAmtEl = el("div", "cs-bigwin-amt", "₹0.00");
  const bigWinHintEl = el("div", "cs-bigwin-hint", tr("Tap to collect"));
  bigWinCard.append(bigWinCrestEl, bigWinTitleEl, bigWinAmtEl, bigWinHintEl);
  bigWinEl.append(bigWinCard);

  const overlay = el("div", "cs-overlay");
  overlay.hidden = true;
  const modalBox = el("div", "cs-modal");
  overlay.append(modalBox);
  const toastEl = el("div", "cs-toast", "");
  toastEl.hidden = true;

  shell.append(
    bgLayer,
    backBtn, bonusBtn, logoImg, fireballHud, balPill, addCashBtn,
    waysLeftBtn, exBtn, helpBtn, cabinet, waysRightBtn, turboBtn,
    betConsole, marquee, spinBtn,
    fxCanvas, bigWinEl, overlay, toastEl
  );
  hubScreen.replaceChildren(shell);
  hubScreen.hidden = false;

  const currentDenom = () => CS_BET_DENOMS[betIdx];
  const baseTotalBet = () => Math.round(currentDenom() * 243 * 100) / 100;
  const effectiveSpinCost = () => Math.round(baseTotalBet() * (exActive ? 1.5 : 1) * 100) / 100;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    after(() => { if (toastEl.textContent === msg) toastEl.hidden = true; }, 1900);
  }

  function stepBet(delta) {
    if (spinning || freeSpinsLeft > 0) return;
    const next = Math.max(0, Math.min(CS_BET_DENOMS.length - 1, betIdx + delta));
    if (next === betIdx) return;
    betIdx = next;
    playCsSfx("button_click", 0.9, 25);
    syncControls();
  }

  function syncControls() {
    const freeMode = freeSpinsLeft > 0;
    const cost = effectiveSpinCost();
    betMidEl.textContent = `${currentDenom()}x243${exActive ? " · EX1" : ""}`;
    betAmtEl.textContent = `₹${fmtMoney(cost)}`;
    minusBtn.disabled = spinning || freeMode || betIdx <= 0;
    plusBtn.disabled = spinning || freeMode || betIdx >= CS_BET_DENOMS.length - 1;
    balValEl.textContent = `₹${formatTpAmount(totalRs())}`;
    bonusPctEl.textContent = `${cashbackPct.toFixed(1)}%`;
    exBtn.classList.toggle("is-active", exActive);
    exTag.textContent = exActive ? "ON" : (wallet.deposit > 0 ? "EX1" : "VIP");
    cabinet.classList.toggle("is-free", freeMode);
    fireballHud.hidden = !freeMode;
    fireballHudVal.textContent = `₹${fmtMoney(fireballPot)}`;

    spinBtn.classList.toggle("is-auto", autoMode && !freeMode);
    if (spinning) {
      spinImg.src = "games/cricket_star/images/cs_btn_stop.png";
      spinSubTag.hidden = !freeMode;
      spinSubTag.textContent = freeMode ? `${freeSpinsLeft}/${freeSpinsTotal} FREE` : "";
    } else if (freeMode) {
      spinImg.src = "games/cricket_star/images/cs_btn_free_spins.png";
      spinSubTag.hidden = false;
      spinSubTag.textContent = `${freeSpinsLeft}/${freeSpinsTotal} LEFT`;
    } else if (autoMode) {
      spinImg.src = "games/cricket_star/images/cs_btn_stop.png";
      spinSubTag.hidden = false;
      spinSubTag.textContent = "AUTO ON";
    } else {
      spinImg.src = "games/cricket_star/images/cs_btn_spin.png";
      spinSubTag.hidden = true;
    }
    renderPoints();
  }

  function makeCellEl(sym, mult = 1, isWin = false) {
    const cell = el("div", "cs-cell");
    if (isWin) cell.classList.add("is-win");
    const info = CS_SYM_MAP[sym] || CS_SYM_MAP["10"];
    cell.append(imgEl(info.img, info.name, "cs-sym-img"));
    if (sym === "wild" && mult === 2) {
      cell.append(el("span", "cs-cell-badge", "2X"));
    } else if (sym === "fireball") {
      cell.append(el("span", "cs-fire-val", `₹${fmtMoney(fireballPot || baseTotalBet() * 2)}`));
    }
    return cell;
  }

  function renderIdleColumn(c, winCells = null, goldenCol = -1) {
    const r = reels[c];
    r.colEl.classList.remove("is-spinning");
    r.colEl.classList.toggle("is-golden", c === goldenCol);
    r.stripEl.style.transform = "translate3d(0,0,0)";
    const frag = document.createDocumentFragment();
    for (let row = 0; row < 3; row++) {
      frag.append(makeCellEl(activeGrid[c][row], activeMults[c][row], winCells?.has(`${c},${row}`)));
    }
    r.stripEl.replaceChildren(frag);
  }

  function renderAllIdle(winCells = null, goldenCol = -1) {
    cabinet.classList.toggle("has-win", Boolean(winCells && winCells.size > 0));
    for (let c = 0; c < 5; c++) renderIdleColumn(c, winCells, goldenCol);
  }

  function pickWeightedSym(col, freeMode) {
    const weights = Object.entries(CS_BASE_WEIGHTS).map(([id, base]) => {
      let w = base;
      if (id === "wild") w = col === 0 ? 0 : (exActive || freeMode ? base * 1.9 : base);
      if (id === "trophy") w = exActive ? base * 1.65 : base;
      if (id === "fireball") w = freeMode ? (col >= 1 && col <= 3 ? 8.5 : 5.5) : 0;
      return [id, w];
    });
    const sum = weights.reduce((a, [, w]) => a + w, 0);
    let roll = Math.random() * sum;
    for (const [id, w] of weights) {
      roll -= w;
      if (roll <= 0) return id;
    }
    return "10";
  }

  function buildSpinOutcome(freeMode) {
    const grid = Array.from({ length: 5 }, (_, c) =>
      Array.from({ length: 3 }, () => pickWeightedSym(c, freeMode))
    );
    const multGrid = Array.from({ length: 5 }, () => [1, 1, 1]);

    for (let c = 0; c < 5; c++) {
      let seenTrophy = false;
      for (let r = 0; r < 3; r++) {
        if (grid[c][r] === "trophy") {
          if (seenTrophy) grid[c][r] = CS_REGULAR_IDS[Math.floor(Math.random() * 5)];
          seenTrophy = true;
        }
        if (grid[c][r] === "wild" && (freeMode || exActive || Math.random() < 0.25)) {
          multGrid[c][r] = 2;
        }
      }
    }

    let goldenCol = -1;
    const goldenChance = freeMode ? 0.26 : (exActive ? 0.18 : 0.11);
    if (Math.random() < goldenChance) {
      goldenCol = [1, 2, 3][Math.floor(Math.random() * 3)];
      for (let r = 0; r < 3; r++) {
        grid[goldenCol][r] = "wild";
        multGrid[goldenCol][r] = r === 1 || freeMode ? 2 : 1;
      }
    }

    const evalRes = csEvaluateWays(grid, multGrid, currentDenom(), baseTotalBet(), freeMode, fireballPot);
    return { grid, multGrid, goldenCol, ...evalRes };
  }

  function spawnFxBurst(count = 46, coins = true) {
    const w = fxCanvas.width = Math.max(320, shell.clientWidth || 800);
    const h = fxCanvas.height = Math.max(200, shell.clientHeight || 400);
    for (let i = 0; i < count; i++) {
      particles.push({
        kind: coins && i % 3 !== 0 ? "coin" : "confetti",
        x: w * (0.2 + Math.random() * 0.6),
        y: h * (0.35 + Math.random() * 0.25),
        vx: (Math.random() - 0.5) * 9.5,
        vy: -5.5 - Math.random() * 7.5,
        g: 0.24 + Math.random() * 0.08,
        size: coins && i % 3 !== 0 ? 11 + Math.random() * 6 : 6 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.28,
        color: ["#fde047", "#f97316", "#ec4899", "#38bdf8", "#4ade80"][i % 5],
        life: 1,
      });
    }
  }

  function drawParticles() {
    if (!particles.length) return;
    const ctx = fxCanvas.getContext?.("2d");
    if (!ctx) { particles.length = 0; return; }
    const w = fxCanvas.width;
    const h = fxCanvas.height;
    ctx.clearRect(0, 0, w, h);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 0.011;
      if (p.life <= 0 || p.y > h + 30) { particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.kind === "coin") {
        const sx = Math.cos(p.rot * 2.2);
        ctx.scale(Math.max(0.22, Math.abs(sx)), 1);
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#b45309";
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
      }
      ctx.restore();
    }
    if (!particles.length) ctx.clearRect(0, 0, w, h);
  }

  function showBigWinBanner(amount, label = tr("BIG WIN!"), isFreeMode = false, onDone = () => {}) {
    bigWinCrestEl.src = isFreeMode
      ? "games/cricket_star/images/cs_sym_fireball.png"
      : "games/cricket_star/images/cs_sym_trophy.png";
    bigWinTitleEl.textContent = label;
    bigWinAmtEl.textContent = "₹0.00";
    bigWinEl.hidden = false;
    spawnFxBurst(64, true);
    playCsSfx("big_win", 1.05, 100);
    const startT = performance.now();
    const countMs = 1250;
    let closed = false;
    const finishBanner = () => {
      if (closed) return;
      closed = true;
      bigWinEl.hidden = true;
      bigWinEl.onclick = null;
      onDone();
    };
    bigWinEl.onclick = finishBanner;
    const tickCount = () => {
      if (!alive || closed) return;
      const t = Math.min(1, (performance.now() - startT) / countMs);
      bigWinAmtEl.textContent = `₹${fmtMoney(amount * (1 - (1 - t) * (1 - t)))}`;
      if (t < 1) after(tickCount, 30);
      else {
        bigWinAmtEl.textContent = `₹${fmtMoney(amount)}`;
        after(finishBanner, turboMode ? 750 : 1200);
      }
    };
    tickCount();
  }

  function showBannerRibbon(text, ms = 1200) {
    bannerRibbon.textContent = text;
    bannerRibbon.hidden = false;
    after(() => { if (bannerRibbon.textContent === text) bannerRibbon.hidden = true; }, ms);
  }

  function startBrakingReel(c) {
    const r = reels[c];
    if (r.state === "idle" || r.state === "braking" || !pendingOutcome) return;
    r.state = "braking";
    r.brakeStart = performance.now();
    r.brakeDur = turboMode ? 140 : 230;
    r.yPct = -50;
    const frag = document.createDocumentFragment();
    for (let row = 0; row < 3; row++) {
      frag.append(makeCellEl(pendingOutcome.grid[c][row], pendingOutcome.multGrid[c][row], false));
    }
    for (let row = 0; row < 3; row++) {
      frag.append(makeCellEl(r.loopSyms[row], 1, false));
    }
    r.stripEl.replaceChildren(frag);
    r.stripEl.style.transform = "translate3d(0,-50%,0)";
  }

  function settleSpin() {
    if (!spinning || !pendingOutcome) return;
    const res = pendingOutcome;
    pendingOutcome = null;
    spinning = false;
    activeGrid = res.grid;
    activeMults = res.multGrid;
    renderAllIdle(res.winCells, res.goldenCol);

    const freeMode = freeSpinsLeft > 0;
    if (res.totalWin > 0) {
      wallet.cash = Math.round((wallet.cash + res.totalWin) * 100) / 100;
      saveWallet();
      if (freeMode) freeTotalWin = Math.round((freeTotalWin + res.totalWin) * 100) / 100;
      marquee.classList.add("is-win");
      marqueeLbl.textContent = res.fireballHits > 0 ? tr("FIREBALL WIN!") : tr("WIN");
      marqueeAmt.textContent = `₹${fmtMoney(res.totalWin)}`;
      marqueeAmt.hidden = false;
      const winShownAmt = marqueeAmt.textContent;
      after(() => {
        if (!spinning && !freeMode && marqueeAmt.textContent === winShownAmt) {
          marquee.classList.remove("is-win");
          marqueeLbl.textContent = tr("GOOD LUCK");
          marqueeAmt.hidden = true;
        }
      }, 2600);

      if (res.fireballHits > 0) {
        fireballHud.classList.remove("is-burst");
        void fireballHud.offsetWidth;
        fireballHud.classList.add("is-burst");
        playCsSfx("fireball", 1.05, 80);
      } else if (res.hasWildHit || res.goldenCol >= 0) {
        playCsSfx("wild", 1.0, 80);
      } else {
        playCsSfx("win", 1.0, 80);
      }
    } else {
      marquee.classList.remove("is-win");
      marqueeLbl.textContent = tr("GOOD LUCK");
      marqueeAmt.hidden = true;
      playCsSfx("no_win", 0.55, 160);
    }

    syncControls();

    const afterWinUi = () => {
      if (!alive) return;
      if (res.triggeredFree > 0 && !freeMode) {
        fireballPot = Math.max(Math.round(baseTotalBet() * 2 * 100) / 100, res.totalWin);
        freeTotalWin = 0;
        openFreeGamesIntro(res.triggeredFree, fireballPot);
        return;
      }
      if (res.triggeredFree > 0 && freeMode) {
        freeSpinsLeft += res.triggeredFree;
        freeSpinsTotal += res.triggeredFree;
        showBannerRibbon(`+${res.triggeredFree} ${tr("FREE SPINS")}!`, 1400);
        syncControls();
      }
      if (freeMode) {
        freeSpinsLeft -= 1;
        syncControls();
        if (freeSpinsLeft <= 0) {
          after(openFreeSummaryModal, 750);
          return;
        }
        after(() => triggerSpin(), turboMode ? 480 : 880);
        return;
      }
      if (autoMode && totalRs() >= effectiveSpinCost()) {
        after(() => triggerSpin(), turboMode ? 360 : 720);
      } else if (autoMode) {
        autoMode = false;
        syncControls();
      }
    };

    const bigThreshold = Math.max(effectiveSpinCost() * 6, 15);
    if (res.totalWin >= bigThreshold || res.fireballHits > 0) {
      const lbl = res.totalWin >= effectiveSpinCost() * 20 ? "MEGA WIN!" : (res.fireballHits > 0 ? "FIREBALL BIG WIN!" : tr("BIG WIN!"));
      showBigWinBanner(res.totalWin, lbl, freeMode, afterWinUi);
    } else {
      if (res.totalWin > 0) spawnFxBurst(24, false);
      afterWinUi();
    }
  }

  function stepFrame(now) {
    if (!alive) return;
    if (spinning && pendingOutcome) {
      let allDone = true;
      let anySpinning = false;
      for (let c = 0; c < 5; c++) {
        const r = reels[c];
        if (r.state === "spin") {
          allDone = false;
          anySpinning = true;
          if (now >= r.stopAt) {
            startBrakingReel(c);
          } else {
            r.yPct += (turboMode ? 3.9 : 2.55);
            if (r.yPct >= 0) r.yPct -= 50;
            r.stripEl.style.transform = `translate3d(0,${r.yPct.toFixed(2)}%,0)`;
          }
        } else if (r.state === "braking") {
          allDone = false;
          const t = Math.min(1, (now - r.brakeStart) / r.brakeDur);
          const ease = 1 - Math.pow(1 - t, 3);
          r.stripEl.style.transform = `translate3d(0,${(-50 * (1 - ease)).toFixed(2)}%,0)`;
          if (t >= 1) {
            r.state = "idle";
            r.colEl.classList.remove("is-spinning");
            if (c !== pendingOutcome.goldenCol) r.colEl.classList.remove("is-golden");
            r.colEl.classList.add("is-slam");
            after(() => r.colEl.classList.remove("is-slam"), 220);
            r.stripEl.style.transform = "translate3d(0,0,0)";
            const frag = document.createDocumentFragment();
            for (let row = 0; row < 3; row++) {
              frag.append(makeCellEl(pendingOutcome.grid[c][row], pendingOutcome.multGrid[c][row], false));
            }
            r.stripEl.replaceChildren(frag);
            playCsSfx("reel_stop", 0.9, 30);
          }
        }
      }
      if (anySpinning && now - lastTickSoundAt >= (turboMode ? 90 : 120)) {
        lastTickSoundAt = now;
        playCsSfx("reel_tick", 0.42, 75);
      }
      if (allDone) settleSpin();
    }
    drawParticles();
    rafId = requestAnimationFrame(stepFrame);
  }
  if (typeof requestAnimationFrame === "function") {
    rafId = requestAnimationFrame(stepFrame);
  }

  let spinFetching = false;
  async function triggerSpin() {
    if (!alive || !overlay.hidden || !bigWinEl.hidden || spinFetching) return;
    if (spinning) {
      for (let c = 0; c < 5; c++) {
        if (reels[c].state === "spin") {
          reels[c].stopAt = performance.now();
          startBrakingReel(c);
          reels[c].brakeDur = 75;
        }
      }
      return;
    }

    const freeMode = freeSpinsLeft > 0;
    const cost = freeMode ? 0 : effectiveSpinCost();
    if (!freeMode && totalRs() < cost) {
      autoMode = false;
      showToast(tr("Insufficient cash!"));
      syncControls();
      return;
    }

    if (cost > 0) {
      wallet.cash = Math.round((wallet.cash - cost) * 100) / 100;
      cashbackPct = Math.min(100, Math.round((cashbackPct + cost * 0.05) * 10) / 10);
      saveWallet();
    }

    cabinet.classList.remove("has-win");
    marquee.classList.remove("is-win");
    marqueeLbl.textContent = freeMode ? `${tr("FREE SPINS")} ${freeSpinsLeft}/${freeSpinsTotal}` : "✦ SPINNING ✦";
    marqueeAmt.hidden = true;

    let forcedMode = "";
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      spinFetching = true;
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("cricket_star", !freeMode, cost);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value) {
          forcedMode = String(ctrl.custom_value).trim().toLowerCase();
        } else if (!freeMode && ctrl && ctrl.mode === "force_lose") {
          forcedMode = "lose";
        } else if (!freeMode && ctrl && ctrl.mode === "force_win") {
          forcedMode = "win";
        }
      } catch {}
      spinFetching = false;
    }
    if (!alive) return;

    let chosen = buildSpinOutcome(freeMode);
    if (forcedMode === "lose") {
      for (let i = 0; i < 40 && (chosen.totalWin > 0 || chosen.triggeredFree); i++) {
        chosen = buildSpinOutcome(freeMode);
      }
    } else if (forcedMode === "win") {
      for (let i = 0; i < 40 && chosen.totalWin <= 0; i++) {
        chosen = buildSpinOutcome(freeMode);
      }
    } else if (forcedMode === "big") {
      let best = chosen;
      for (let i = 0; i < 60; i++) {
        const cand = buildSpinOutcome(freeMode);
        if (cand.totalWin > best.totalWin) best = cand;
        if (best.totalWin >= Math.max(cost * 5, 50)) break;
      }
      chosen = best;
    } else if (forcedMode === "free") {
      const g = chosen.grid.map(col => [...col]);
      g[0][1] = "trophy"; g[1][1] = "trophy"; g[2][1] = "trophy";
      const ev = csEvaluateWays(g, chosen.multGrid, currentDenom(), baseTotalBet(), freeMode, fireballPot);
      chosen = { grid: g, multGrid: chosen.multGrid, goldenCol: chosen.goldenCol, ...ev };
    }
    pendingOutcome = chosen;
    spinning = true;
    lastTickSoundAt = performance.now();
    playCsSfx("spin_start", 0.95, 50);

    const baseNow = performance.now();
    const stepMs = turboMode ? 85 : 165;
    const startMs = turboMode ? 190 : 440;
    let extraDelay = 0;
    for (let c = 0; c < 5; c++) {
      const r = reels[c];
      r.isGolden = pendingOutcome.goldenCol === c;
      if (r.isGolden) extraDelay += turboMode ? 320 : 720;
      r.stopAt = baseNow + startMs + c * stepMs + (r.isGolden ? extraDelay : extraDelay * 0.55);
      r.state = "spin";
      r.yPct = -50;
      r.loopSyms = [pickWeightedSym(c, freeMode), pickWeightedSym(c, freeMode), pickWeightedSym(c, freeMode)];
      const frag = document.createDocumentFragment();
      [...r.loopSyms, ...r.loopSyms].forEach(s => frag.append(makeCellEl(s, 1, false)));
      r.stripEl.replaceChildren(frag);
      r.colEl.classList.add("is-spinning");
      r.colEl.classList.toggle("is-golden", r.isGolden);
    }
    if (pendingOutcome.goldenCol >= 0) {
      showBannerRibbon("GOLDEN WILD REEL!", turboMode ? 700 : 1250);
      playCsSfx("wild", 1.0, 100);
    }
    syncControls();
  }

  let holdTimer = 0;
  let heldAuto = false;
  spinBtn.onpointerdown = () => {
    heldAuto = false;
    clearTimeout(holdTimer);
    if (!spinning && freeSpinsLeft <= 0 && !autoMode) {
      holdTimer = setTimeout(() => {
        heldAuto = true;
        autoMode = true;
        showToast("AUTO SPIN ON");
        triggerSpin();
      }, 520);
    }
  };
  spinBtn.onpointerup = spinBtn.onpointercancel = spinBtn.onpointerleave = () => clearTimeout(holdTimer);
  spinBtn.onclick = () => {
    clearTimeout(holdTimer);
    if (heldAuto) { heldAuto = false; return; }
    if (autoMode && !spinning) {
      autoMode = false;
      playCsSfx("button_click", 0.85, 25);
      syncControls();
      return;
    }
    triggerSpin();
  };

  function openCsModal(titleTxt, buildFn) {
    playCsSfx("popup", 0.9, 60);
    modalBox.replaceChildren();
    const head = el("div", "cs-modal-head");
    const closeX = button("✕", () => { playCsSfx("button_click", 0.8, 25); overlay.hidden = true; });
    closeX.className = "cs-modal-close";
    closeX.setAttribute("aria-label", tr("Close"));
    head.append(el("h3", "", titleTxt), closeX);
    const body = el("div", "cs-modal-body");
    buildFn(body);
    modalBox.append(head, body);
    overlay.hidden = false;
  }

  function handleExClick() {
    if (freeSpinsLeft > 0 || spinning) return;
    playCsSfx("button_click", 0.9, 25);
    if (wallet.deposit > 0) {
      exActive = !exActive;
      syncControls();
      showToast(exActive ? "EX1 SUPER WILD ACTIVE (1.5x Bet)" : "EX1 OFF");
      return;
    }
    openVipModal(false);
  }

  function openVipModal(infoOnly) {
    openCsModal("EX1 SUPER WILD VIP", body => {
      const card = el("div", "cs-vip-card");
      const msg = wallet.deposit > 0
        ? "VIP Unlocked! EX1 doubles Wild & Scatter odds + 2x Wild Multipliers (1.5x Bet)."
        : `${tr("Only VIP player can use this feature")} — ${tr("Add any amount of cash to become a VIP player")}.`;
      const crest = el("div", "cs-free-crest");
      crest.append(
        imgEl("games/cricket_star/images/cs_btn_ex.png", "EX1"),
        imgEl("games/cricket_star/images/cs_sym_wild.png", "Wild")
      );
      card.append(crest, el("p", "", msg));
      if (wallet.deposit <= 0) {
        const goCash = button(tr("Add Cash"), () => {
          overlay.hidden = true;
          setCsBgm("");
          openAddCashScreen(100, openCricketStarArena);
        });
        goCash.className = "cs-cta-btn";
        card.append(goCash);
      } else if (!infoOnly) {
        const toggleBtn = button(exActive ? "DISABLE EX1" : "ACTIVATE EX1", () => {
          exActive = !exActive;
          overlay.hidden = true;
          syncControls();
        });
        toggleBtn.className = "cs-cta-btn cs-cta-green";
        card.append(toggleBtn);
      }
      body.append(card);
    });
  }

  function openBonusModal() {
    openCsModal(tr("Bonus"), body => {
      const card = el("div", "cs-vip-card");
      const closeBtn = button(tr("Close"), () => { overlay.hidden = true; });
      closeBtn.className = "cs-cta-btn";
      card.append(
        imgEl("games/cricket_star/images/cs_btn_bonus.png", tr("Bonus"), "cs-popup-art"),
        el("p", "", `${tr("Cashback")}: ${cashbackPct.toFixed(1)}% · Earned ₹5`),
        closeBtn
      );
      body.append(card);
    });
  }

  function openPaytableModal() {
    openCsModal(tr("243 WAYS PAYTABLE"), body => {
      const gridEl = el("div", "cs-pay-grid");
      CS_REGULAR_IDS.slice().reverse().forEach(id => {
        const item = el("div", "cs-pay-item");
        const p = CS_PAYTABLE[id];
        const m = el("div", "cs-pay-meta");
        m.append(
          el("strong", "", CS_SYM_MAP[id].name.toUpperCase()),
          el("div", "", `5x: ${p[4]} · 4x: ${p[3]} · 3x: ${p[2]}`)
        );
        item.append(imgEl(CS_SYM_MAP[id].img, id), m);
        gridEl.append(item);
      });
      const rules = el("p", "", "WILD (2X) substitutes for all except Trophy & Fireball. 3+ Trophies trigger 5 FREE GAMES where Fireball symbols pay your stored Fireball Prize!");
      rules.style.cssText = "font-size:12px;color:#cbd5e1;margin-top:10px;line-height:1.4";
      body.append(gridEl, rules);
    });
  }

  function openFreeGamesIntro(count, pot) {
    playCsSfx("free_games", 1.05, 100);
    setCsBgm("cs_bgm_free", true);
    let launched = false;
    const launch = () => {
      if (launched) return;
      launched = true;
      overlay.hidden = true;
      freeSpinsLeft = count;
      freeSpinsTotal = count;
      syncControls();
      after(() => triggerSpin(), 280);
    };
    openCsModal(tr("5 Free Games"), body => {
      const card = el("div", "cs-vip-card");
      const crest = el("div", "cs-free-crest");
      crest.append(
        imgEl("games/cricket_star/images/cs_sym_trophy.png", "Trophy"),
        imgEl("games/cricket_star/images/cs_sym_fireball.png", "Fireball")
      );
      const startBtn = button(`▶ ${tr("START")} (${count} ${tr("FREE SPINS")})`, launch);
      startBtn.className = "cs-cta-btn cs-cta-green";
      card.append(
        crest,
        el("div", "cs-free-count", `${count} ${tr("FREE SPINS")} WON!`),
        el("p", "", `Fireball Pot: ₹${fmtMoney(pot)} — Free spins cost ₹0 & every win adds directly to your wallet!`),
        startBtn
      );
      body.append(card);
    });
    if (autoMode) after(() => { if (!overlay.hidden && freeSpinsLeft === 0) launch(); }, 1500);
  }

  function openFreeSummaryModal() {
    setCsBgm("cs_bgm_main", true);
    spawnFxBurst(48, true);
    openCsModal("FREE GAMES COMPLETE!", body => {
      const card = el("div", "cs-vip-card");
      const crest = el("div", "cs-free-crest");
      crest.append(
        imgEl("games/cricket_star/images/cs_sym_trophy.png", "Trophy"),
        imgEl("games/cricket_star/images/cs_sym_fireball.png", "Fireball")
      );
      const ok = button("COLLECT", () => {
        overlay.hidden = true;
        fireballPot = 0;
        syncControls();
        if (autoMode) after(() => triggerSpin(), 650);
      });
      ok.className = "cs-cta-btn cs-cta-green";
      card.append(
        crest,
        el("div", "cs-free-count", `TOTAL WIN: ₹${fmtMoney(freeTotalWin)}`),
        el("p", "", "All winnings credited directly to your wallet balance!"),
        ok
      );
      body.append(card);
    });
    if (autoMode) after(() => {
      if (!overlay.hidden && freeSpinsLeft === 0) {
        overlay.hidden = true;
        fireballPot = 0;
        syncControls();
        after(() => triggerSpin(), 650);
      }
    }, 2000);
  }

  hubCleanup = () => {
    alive = false;
    window.activeArenaBgm = null;
    window.activeArenaBgmStop = null;
    if (rafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    while (timers.length) clearTimeout(timers.pop());
    clearTimeout(holdTimer);
    if (spinning && pendingOutcome && pendingOutcome.totalWin > 0) {
      wallet.cash = Math.round((wallet.cash + pendingOutcome.totalWin) * 100) / 100;
      saveWallet();
      pendingOutcome = null;
    }
    setCsBgm("");
  };

  renderAllIdle();
  syncControls();
  setCsBgm("cs_bgm_main", true);
}

window.GameModules = window.GameModules || {};
window.GameModules["cricket_star"] = { slug: "cricket_star", name: "Cricket Star", open() { openCricketStarArena(); } };

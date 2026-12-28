"use strict";

function openJackpot3Patti() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-3patti";
  inGameMusic = "games/teen_patti/audio/bgm.mp3";
  syncMusic();

  const rankCodes = ["a", "2", "3", "4", "5", "6", "7", "8", "9", "10", "j", "q", "k"];
  const suitCodes = ["s", "h", "d", "c"];
  const cardSvgPath = (rIdx, sIdx) => `games/teen_patti/images/card_${suitCodes[sIdx]}_${rankCodes[rIdx]}.png`;
  const jpCardBackSrc = "games/teen_patti/images/card_back.png";
  const boxDefs = [
    ["SET", tr("SET"), tr("Jackpot 20%"), 0.2],
    ["PURE", tr("PURE SEQ"), "10X", 10],
    ["SEQ", tr("SEQ"), "6X", 6],
    ["COLOR", tr("COLOR"), "5X", 5],
    ["PAIR", tr("PAIR"), "4X", 4],
    ["HIGH", tr("HIGH CARD"), "3X", 3],
  ];
  const winnerNames = ["player_NgqKT", "player_zAbhT", "player_FuWal", "player_VFzKx", "player_H01xZ", "player_c1LvM", "player_EwkWR", "player_NSNXB"];
  let jackpot = 5000000;
  let seconds = 10;
  let phase = "betting";
  let selectedChip = 10;
  const jpHistory = ["PAIR", "HIGH", "PAIR", "HIGH", "PURE", "PAIR", "PURE", "PAIR", "SEQ", "PAIR", "PAIR"];
  const jackpotLogs = [
    { time: "11:46AM 02Dec", reward: 745692, cards: [{ r: 12, s: 0 }, { r: 12, s: 1 }, { r: 12, s: 2 }], name: "player_NgqKT", av: 3, bet: 460, get: 90268, winners: 92 },
    { time: "10:26AM 02Dec", reward: 721526, cards: [{ r: 8, s: 1 }, { r: 8, s: 0 }, { r: 8, s: 3 }], name: "player_zAbhT", av: 7, bet: 410, get: 82173, winners: 78 },
    { time: "07:59AM 02Dec", reward: 580452, cards: [{ r: 6, s: 2 }, { r: 6, s: 0 }, { r: 6, s: 1 }], name: "player_FuWal", av: 2, bet: 310, get: 81054, winners: 60 },
    { time: "07:34AM 02Dec", reward: 685260, cards: [{ r: 3, s: 0 }, { r: 3, s: 1 }, { r: 3, s: 3 }], name: "player_VFzKx", av: 9, bet: 290, get: 69516, winners: 64 },
    { time: "06:27AM 02Dec", reward: 755757, cards: [{ r: 7, s: 3 }, { r: 7, s: 0 }, { r: 7, s: 2 }], name: "player_H01xZ", av: 1, bet: 270, get: 115285, winners: 36 },
    { time: "02:39AM 02Dec", reward: 730494, cards: [{ r: 11, s: 1 }, { r: 11, s: 0 }, { r: 11, s: 3 }], name: "player_c1LvM", av: 5, bet: 370, get: 135820, winners: 40 }
  ];
  let bigWinner = { name: "player_Ngq...", cash: 90268, av: 3 };
  const myBets = { SET: 0, PURE: 0, SEQ: 0, COLOR: 0, PAIR: 0, HIGH: 0 };
  const totBets = { SET: 0, PURE: 0, SEQ: 0, COLOR: 0, PAIR: 0, HIGH: 0 };

  const timers = [];
  const intervals = [];
  let alive = true;
  const addTimer = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const addInterval = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };
  hubCleanup = () => { alive = false; timers.forEach(clearTimeout); intervals.forEach(clearInterval); };

  const cabinet = el("div", "jp-cabinet");
  const closeX = button("✕", closeHubScreen);
  closeX.className = "jp-close-x";
  closeX.setAttribute("aria-label", tr("Close"));

  // Top 3-column showcase
  const topGrid = el("div", "jp-top-grid");

  // Left: JACKPOT
  const jpCard = el("div", "jp-panel jp-panel-left");
  const jpHead = el("div", "jp-panel-head");
  const jpHistBtn = button("▤", openJackpotRecords);
  jpHistBtn.className = "jp-mini-icon";
  jpHistBtn.setAttribute("aria-label", tr("History"));
  jpHead.append(el("span", "", tr("JACKPOT")), jpHistBtn);
  const jpAmountEl = el("div", "jp-jackpot-val", `₹${jackpot.toLocaleString("en-IN").replace(/,/g, "")}`);
  jpCard.append(jpHead, jpAmountEl);

  // Center: Status/Timer + 3 cards
  const centerCard = el("div", "jp-panel jp-panel-center");
  const centerStatus = el("div", "jp-center-status", `${tr("Betting")} 10s`);
  const cardsStage = el("div", "jp-cards-stage");
  const cardsBox = el("div", "jp-cards");
  const cardNodes = [0, 1, 2].map(() => {
    const c = el("div", "dt-card");
    const back = el("div", "dt-face dt-back jp-card-back");
    const backImg = document.createElement("img");
    backImg.className = "dt-card-img";
    backImg.src = jpCardBackSrc;
    backImg.alt = tr("Hidden card");
    back.append(backImg);
    const front = el("div", "dt-face dt-front");
    const img = document.createElement("img");
    img.className = "dt-card-img";
    img.src = jpCardBackSrc;
    img.alt = "Card";
    front.append(img);
    c.append(back, front);
    cardsBox.append(c);
    return { c, img };
  });
  const betStopsRibbon = el("div", "jp-stops-ribbon", tr("Bet Stops"));
  betStopsRibbon.hidden = true;
  cardsStage.append(cardsBox, betStopsRibbon);
  centerCard.append(centerStatus, cardsStage);

  // Right: BIG WINNER
  const bwCard = el("div", "jp-panel jp-panel-right");
  const bwHead = el("div", "jp-panel-head");
  const bwHistBtn = button("🕒", openJackpotRecords);
  bwHistBtn.className = "jp-mini-icon";
  bwHistBtn.setAttribute("aria-label", tr("History"));
  bwHead.append(el("span", "", tr("BIG WINNER")), bwHistBtn);
  const bwBody = el("div", "jp-bw-body");
  const bwAv = el("span", "avatar-sprite jp-bw-av");
  applyAvatar(bwAv, { avatarIndex: bigWinner.av });
  const bwInfo = el("div", "jp-bw-info");
  const bwName = el("b", "", bigWinner.name);
  const bwCash = el("small", "", `₹${bigWinner.cash}`);
  bwInfo.append(bwName, bwCash);
  bwBody.append(bwAv, bwInfo);
  bwCard.append(bwHead, bwBody);

  topGrid.append(jpCard, centerCard, bwCard);

  // Middle history strip
  const histBar = el("div", "jp-strip-row");
  const histRow = el("div", "jp-history");
  const trendBtn = button("↗", openJackpotRecords);
  trendBtn.className = "jp-trend-btn";
  trendBtn.setAttribute("aria-label", tr("Trend"));
  histBar.append(histRow, trendBtn);

  function renderHist() {
    const items = jpHistory.slice(-11);
    histRow.replaceChildren(...items.map((t, idx) => {
      const wrap = el("span", "jp-tag-wrap");
      wrap.append(el("span", `jp-tag ${t}`, t));
      if (idx === items.length - 1) wrap.append(el("em", "jp-new-badge", tr("NEW")));
      return wrap;
    }));
  }

  // 6-column table
  const boxesGrid = el("div", "jp-boxes");
  const boxNodes = {};
  for (const [key, label, odds] of boxDefs) {
    const box = el("button", "jp-box");
    box.type = "button";
    const head = el("div", "jp-box-head", label);
    const totWrap = el("div", "jp-box-tot");
    const totEl = el("span", "", "0");
    const plusEl = el("em", "jp-box-plus", "");
    plusEl.hidden = true;
    totWrap.append(totEl, plusEl);
    const myEl = el("div", "jp-box-my", "0");
    const oddsEl = el("div", "jp-odds", odds);
    box.append(head, totWrap, myEl, oddsEl);
    box.onclick = () => placeJpBet(key);
    boxesGrid.append(box);
    boxNodes[key] = { box, totEl, plusEl, myEl };
  }

  // Bottom bar
  const bottom = el("div", "jp-bottom");
  const walletGroup = el("div", "jp-wallet-group");
  const coinIcon = el("span", "jp-coin-icon", "₹");
  const balEl = el("div", "jp-bal-pill", totalRs().toFixed(2));
  const addBtn = button(tr("ADD"), () => openAddCashScreen(500, openJackpot3Patti));
  addBtn.className = "jp-add-btn";
  const helpBtn = button("?", () => showToast(tr("Bet on the 3-card Teen Patti hand! Pair 4X, Color 5X, Seq 6X, Pure Seq 10X, Set Jackpot.")));
  helpBtn.className = "jp-help-btn";
  walletGroup.append(coinIcon, balEl, addBtn, helpBtn);

  const chipsDock = el("div", "jp-chips-dock");
  const chipBtns = {};
  for (const val of [10, 50, 100, 1000, 5000]) {
    const b = button(String(val), () => {
      selectedChip = val;
      Object.entries(chipBtns).forEach(([v, btn]) => btn.classList.toggle("selected", Number(v) === val));
    });
    b.className = `dt-chip-btn jp-chip c${val}` + (val === selectedChip ? " selected" : "");
    chipsDock.append(b);
    chipBtns[val] = b;
  }
  bottom.append(walletGroup, chipsDock);

  const toast = el("div", "dt-toast");
  toast.hidden = true;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    addTimer(() => { toast.hidden = true; }, 2200);
  }

  function openJackpotRecords() {
    const popup = el("dialog", "jp-records-modal");
    const head = el("div", "jp-rec-head");
    const titleWrap = el("div", "jp-rec-title");
    titleWrap.append(el("span", "jp-rec-coin", "₹"), el("strong", "", `${tr("JACKPOT")} : ${jackpot}`));
    const recClose = button("✕", () => popup.close());
    recClose.className = "jp-close-x jp-rec-close";
    head.append(titleWrap, recClose);

    const colHead = el("div", "jp-rec-cols");
    for (const h of [tr("Time"), tr("Rewards"), tr("Type"), tr("Big winner"), tr("Winners")]) {
      colHead.append(el("span", "", h));
    }

    const list = el("div", "jp-rec-list");
    for (const row of jackpotLogs) {
      const trRow = el("div", "jp-rec-row");
      const [t1, t2] = row.time.split(" ");
      const timeCol = el("div", "jp-rec-time");
      timeCol.append(el("span", "", t1), el("small", "", t2 || ""));
      const rewCol = el("div", "jp-rec-rew", `₹${row.reward}`);
      const typeCol = el("div", "jp-rec-cards");
      for (const c of row.cards) {
        const im = document.createElement("img");
        im.src = cardSvgPath(c.r, c.s);
        im.alt = "Card";
        typeCol.append(im);
      }
      const winCol = el("div", "jp-rec-winner");
      const av = el("span", "avatar-sprite jp-rec-av");
      applyAvatar(av, { avatarIndex: row.av });
      const txt = el("div", "jp-rec-wtxt");
      txt.append(el("b", "", row.name), el("small", "", `${tr("BET")}:₹${row.bet} ${tr("GET")}:₹${row.get}`));
      winCol.append(av, txt);
      const cntCol = el("div", "jp-rec-cnt", String(row.winners));
      trRow.append(timeCol, rewCol, typeCol, winCol, cntCol);
      list.append(trRow);
    }

    popup.append(head, colHead, list);
    cabinet.append(popup);
    popup.addEventListener("close", () => popup.remove(), { once: true });
    popup.showModal();
  }

  cabinet.append(closeX, topGrid, histBar, boxesGrid, bottom);
  hubScreen.replaceChildren(cabinet, toast);
  hubScreen.hidden = false;

  function syncJp() {
    balEl.textContent = totalRs().toFixed(2).replace(/\.00$/, "");
    renderPoints();
    jpAmountEl.textContent = `₹${jackpot}`;
    for (const [key] of boxDefs) {
      boxNodes[key].totEl.textContent = String(totBets[key]);
      boxNodes[key].myEl.textContent = String(myBets[key]);
    }
  }

  function showBoxPlus(key, delta) {
    const p = boxNodes[key].plusEl;
    p.textContent = `+${delta}`;
    p.hidden = false;
    p.style.animation = "none";
    void p.offsetWidth;
    p.style.animation = "";
    addTimer(() => { p.hidden = true; }, 700);
  }

  function placeJpBet(key) {
    if (phase !== "betting") { showToast(tr("Wait for the next round to bet.")); return; }
    if (totalRs() < selectedChip) { showToast(tr("Insufficient balance — choose a smaller chip or tap ADD.")); return; }
    wallet.cash -= selectedChip;
    myBets[key] += selectedChip;
    totBets[key] += selectedChip;
    saveWallet();
    syncJp();
    showBoxPlus(key, selectedChip);
    playCoinDrop();
  }

  function eval3Patti(cards) {
    const ranks = cards.map(c => c.r).sort((a, b) => a - b);
    const sameSuit = cards[0].s === cards[1].s && cards[1].s === cards[2].s;
    const isSet = ranks[0] === ranks[1] && ranks[1] === ranks[2];
    const isSeq = (ranks[0] + 1 === ranks[1] && ranks[1] + 1 === ranks[2]) || (ranks[0] === 0 && ranks[1] === 1 && ranks[2] === 12);
    if (isSet) return "SET";
    if (sameSuit && isSeq) return "PURE";
    if (isSeq) return "SEQ";
    if (sameSuit) return "COLOR";
    if (ranks[0] === ranks[1] || ranks[1] === ranks[2]) return "PAIR";
    return "HIGH";
  }

  function formatTimer(s) {
    return `${tr("Betting")} ${String(Math.max(0, s)).padStart(2, "0")}s`;
  }

  function startJpRound() {
    phase = "betting";
    seconds = 10;
    cabinet.classList.remove("is-reveal");
    centerCard.classList.remove("is-won");
    centerStatus.className = "jp-center-status";
    centerStatus.textContent = formatTimer(seconds);
    betStopsRibbon.hidden = true;
    for (const [k] of boxDefs) {
      myBets[k] = 0;
      totBets[k] = 120 + Math.floor(Math.random() * 90) * 10;
      boxNodes[k].box.classList.remove("winner");
      boxNodes[k].plusEl.hidden = true;
    }
    cardNodes.forEach(({ c, img }) => {
      c.classList.remove("flipped", "win-glow");
      img.src = jpCardBackSrc;
    });
    syncJp();
  }

  async function resolveJpRound() {
    phase = "reveal";
    cabinet.classList.add("is-reveal");
    centerStatus.textContent = formatTimer(0);
    betStopsRibbon.hidden = false;
    const deck = [];
    for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) deck.push({ r, s });
    let picked = shuffle(deck).slice(0, 3);
    const jpBetAmt = Object.values(myBets).reduce((a, b) => a + (Number(b) || 0), 0);
    const hasMyBet = jpBetAmt > 0;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("teen_patti", hasMyBet, jpBetAmt);
        let target = "";
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value) {
          const cv = String(ctrl.custom_value).trim().toUpperCase();
          target = cv === "TRAIL" ? "SET" : cv;
        } else if (hasMyBet && ctrl && ctrl.mode === "force_lose") {
          const tiers = ["HIGH", "PAIR", "COLOR", "SEQ", "PURE", "SET"];
          const zeros = tiers.filter(k => !(myBets[k] > 0));
          if (zeros.length) target = zeros[Math.floor(Math.random() * zeros.length)];
        } else if (hasMyBet && ctrl && ctrl.mode === "force_win") {
          const pickedTier = Object.entries(myBets).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
          if (pickedTier.length) target = pickedTier[0][0];
        }
        if (["SET", "PURE", "SEQ", "COLOR", "PAIR", "HIGH"].includes(target)) {
          for (let attempt = 0; attempt < 400; attempt++) {
            const cand = shuffle(deck).slice(0, 3);
            if (eval3Patti(cand) === target) { picked = cand; break; }
          }
        }
      } catch {}
    }
    picked.forEach((c, i) => {
      cardNodes[i].img.src = cardSvgPath(c.r, c.s);
      addTimer(() => {
        betStopsRibbon.hidden = true;
        cardNodes[i].c.classList.add("flipped");
        playTone(520 + i * 70, soundVolume, 0.07);
      }, 650 + i * 280);
    });
    addTimer(() => {
      const outcome = eval3Patti(picked);
      jpHistory.push(outcome);
      renderHist();
      boxNodes[outcome].box.classList.add("winner");
      centerCard.classList.add("is-won");
      cardNodes.forEach(({ c }) => c.classList.add("win-glow"));
      const fullLabel = boxDefs.find(([k]) => k === outcome)?.[1] || outcome;
      centerStatus.className = `jp-center-status tag-${outcome}`;
      centerStatus.textContent = fullLabel;

      const mult = boxDefs.find(([k]) => k === outcome)?.[3] ?? 3;
      const bet = myBets[outcome];
      const win = outcome === "SET" && bet > 0 ? Math.max(bet * 20, 500) : bet * mult;
      if (win > 0) {
        wallet.cash += win;
        saveWallet();
        playTone(880, soundVolume, 0.16);
        showToast(`${tr("YOU WIN")} +₹${win.toLocaleString()}`);
      } else {
        const idx = Math.floor(Math.random() * winnerNames.length);
        const wName = winnerNames[idx];
        const wBet = [250, 320, 460, 520][Math.floor(Math.random() * 4)];
        const wGet = wBet * (mult >= 3 ? mult * 28 : 42);
        bigWinner = { name: wName.slice(0, 10) + "...", cash: wGet, av: idx % 12 };
        bwName.textContent = bigWinner.name;
        bwCash.textContent = `₹${bigWinner.cash}`;
        applyAvatar(bwAv, { avatarIndex: bigWinner.av });
      }
      if (outcome === "SET" || outcome === "PURE") {
        const now = new Date();
        const hh = now.getHours() % 12 || 12;
        const mm = String(now.getMinutes()).padStart(2, "0");
        const ampm = now.getHours() >= 12 ? "PM" : "AM";
        jackpotLogs.unshift({
          time: `${String(hh).padStart(2, "0")}:${mm}${ampm} ${String(now.getDate()).padStart(2, "0")}Dec`,
          reward: Math.round(jackpot * 0.12),
          cards: picked,
          name: winnerNames[Math.floor(Math.random() * winnerNames.length)],
          av: bigWinner.av,
          bet: 460,
          get: bigWinner.cash,
          winners: 35 + Math.floor(Math.random() * 90)
        });
        if (jackpotLogs.length > 15) jackpotLogs.pop();
      }
      syncJp();
    }, 1850);
    addTimer(startJpRound, 4700);
  }

  addInterval(() => {
    if (phase !== "betting") return;
    jackpot += 50 + Math.floor(Math.random() * 140);
    for (const [k] of boxDefs) {
      if (Math.random() < 0.6) {
        const delta = [700, 1400, 2310, 4600, 10610][Math.floor(Math.random() * 5)];
        totBets[k] += delta;
        showBoxPlus(k, delta);
      }
    }
    syncJp();
  }, 950);

  addInterval(() => {
    if (phase !== "betting") return;
    seconds -= 1;
    centerStatus.textContent = formatTimer(seconds);
    if (seconds <= 0) resolveJpRound();
  }, 1000);

  renderHist();
  startJpRound();
}


const TP_SFX_FILES = [
  "button_tap", "card_deal", "card_flip", "chip_collect", "chip_place",
  "next_round", "pack_fold", "popup_close", "popup_open",
  "round_lose", "round_win", "showdown", "timer_tick", "timer_warning", "turn_start"
];
const TP_SFX_GAIN = {
  button_tap: 0.72, card_deal: 0.65, card_flip: 0.85, chip_collect: 0.9,
  chip_place: 0.78, next_round: 0.85, pack_fold: 0.82, popup_close: 0.72,
  popup_open: 0.78, round_lose: 0.9, round_win: 0.96, showdown: 0.95,
  timer_tick: 0.58, timer_warning: 0.78, turn_start: 0.85
};
const tpSfxBuffers = new Map();
const tpSfxLoading = new Set();
const tpSfxLastAt = new Map();
let tpAudioPreloaded = false;

function ensureTpSfxLoaded(name) {
  if (!name || tpSfxBuffers.has(name) || tpSfxLoading.has(name) || !window.AudioContext) return;
  tpSfxLoading.add(name);
  try {
    audio ??= new window.AudioContext();
    fetch(`games/teen_patti/audio/${name}.wav`)
      .then(res => (res.ok ? res.arrayBuffer() : Promise.reject()))
      .then(buf => audio.decodeAudioData(buf))
      .then(decoded => { tpSfxBuffers.set(name, decoded); })
      .catch(() => {})
      .finally(() => { tpSfxLoading.delete(name); });
  } catch { tpSfxLoading.delete(name); }
}

function preloadTpAudio() {
  if (tpAudioPreloaded) return;
  tpAudioPreloaded = true;
  TP_SFX_FILES.forEach(ensureTpSfxLoaded);
}

function playTpSfx(name, volMult = 1, minGapMs = 45) {
  if (!soundVolume || document.hidden || !name) return;
  const nowMs = Date.now();
  const prevAt = tpSfxLastAt.get(name) || 0;
  if (nowMs - prevAt < minGapMs) return;
  tpSfxLastAt.set(name, nowMs);
  ensureTpSfxLoaded(name);
  const gainScale = (TP_SFX_GAIN[name] ?? 0.8) * volMult;
  const vol = Math.min(1, Math.max(0.08, (soundVolume / 80) * gainScale));
  try {
    const decoded = tpSfxBuffers.get(name);
    if (decoded && audio) {
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const src = audio.createBufferSource();
      const gain = audio.createGain();
      src.buffer = decoded;
      gain.gain.setValueAtTime(vol, audio.currentTime);
      src.connect(gain).connect(audio.destination);
      src.onended = () => { src.disconnect(); gain.disconnect(); };
      src.start(audio.currentTime);
      return;
    }
  } catch {}
  try {
    const fallback = new Audio(`games/teen_patti/audio/${name}.wav`);
    fallback.volume = vol;
    fallback.play().catch(() => {});
  } catch {}
}

function openTeenPattiLobby(initialTab = "Teen Patti") {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-tplobby";
  inGameMusic = false;
  preloadTpAudio();
  syncMusic();

  let activeTab = initialTab;
  let activeSide = "Teen Patti";
  const topTabs = ["Teen Patti", "AK47", "Muflis", "Pot Blind", "Zandu", "Practice"];
  const sideCategories = [
    { id: "Teen Patti", label: "Teen Patti", icon: "games/teen_patti/images/cat_teen_patti.png", targetTab: "Teen Patti" },
    { id: "Andar Bahar", label: "Andar Bahar", icon: "games/teen_patti/images/cat_andar_bahar.png", targetTab: "Teen Patti" },
    { id: "Point Rummy", label: "Point Rummy", icon: "games/teen_patti/images/cat_point_rummy.png", targetTab: "Teen Patti" },
    { id: "Texas Hold'em", label: "Texas Hold'em", icon: "games/teen_patti/images/cat_texas_holdem.png", targetTab: "Teen Patti" },
    { id: "More Games", label: "More Games", icon: "games/teen_patti/images/cat_more_games.png", exit: true },
  ];
  const cashTables = [
    { boot: 0.3, min: 5, best: true, players: 8479 },
    { boot: 0.5, min: 30, best: false, players: 8010 },
    { boot: 1, min: 100, best: false, players: 4062 },
    { boot: 3, min: 200, best: false, players: 1802 },
    { boot: 10, min: 500, best: false, players: 1140 },
    { boot: 20, min: 1000, best: false, players: 642 },
    { boot: 50, min: 2500, best: false, players: 318 },
  ];
  const practiceTables = [
    { type: "AK47", boot: 1, min: 0, best: false, players: 52 },
    { type: "Muflis", boot: 1, min: 0, best: false, players: 52 },
    { type: "Pot Blind", boot: 1, min: 0, best: false, players: 62 },
    { type: "Zandu", boot: 1, min: 0, best: true, players: 52 },
  ];
  const fmtLobbyRs = formatTpAmount;
  const imgNode = (src, alt = "", cls = "") => {
    const im = document.createElement("img");
    im.src = src;
    im.alt = alt;
    if (cls) im.className = cls;
    return im;
  };

  const frame = el("div", "tp-frame");
  const topBar = el("header", "tp-lobby-top");
  const leftGroup = el("div", "tp-lobby-left");
  const lobbyBackBtn = button("‹", closeHubScreen);
  lobbyBackBtn.className = "tp-lobby-back";
  lobbyBackBtn.setAttribute("aria-label", tr("Back"));
  const brandBtn = button("", closeHubScreen);
  brandBtn.className = "tp-brand-btn";
  brandBtn.setAttribute("aria-label", tr("Return to lobby"));
  brandBtn.append(imgNode("games/teen_patti/images/lobby_logo.png", tr("Teen Patti Royale"), "tp-brand-logo"));
  leftGroup.append(lobbyBackBtn, brandBtn);

  const topCenter = el("div", "tp-top-center");
  const walletBar = el("div", "tp-wallet-bar");
  const coinArt = imgNode("games/teen_patti/images/coin_gold.png", "₹", "tp-coin-ico");
  const balText = el("span", "tp-bal-txt", `₹ ${fmtLobbyRs(totalRs())}`);
  balText.id = "tp-lobby-bal";
  const addBtn = button(`+ ${tr("Add Cash")}`, () => openAddCashScreen(500, () => openTeenPattiLobby(activeTab)));
  addBtn.className = "tp-top-add";
  walletBar.append(coinArt, balText, addBtn);

  const wdBtn = button(tr("Withdraw"), () => openWithdrawScreen(() => openTeenPattiLobby(activeTab)));
  wdBtn.className = "tp-top-wd";
  topCenter.append(walletBar, wdBtn);

  const rightGroup = el("div", "tp-right-group");
  const notifBtn = button("", () => openEmailModal());
  notifBtn.className = "tp-ico-btn";
  notifBtn.setAttribute("aria-label", tr("Email"));
  notifBtn.append(imgNode("games/teen_patti/images/ico_notification.png", tr("Email")));

  const giftBtn = button("", () => openBonusModal());
  giftBtn.className = "tp-ico-btn";
  giftBtn.setAttribute("aria-label", tr("Bonus"));
  giftBtn.append(imgNode("games/teen_patti/images/ico_gift.png", tr("Bonus")));

  const lobbyMenu = el("div", "tp-side-menu");
  lobbyMenu.hidden = true;
  lobbyMenu.append(
    button(`≡ ${tr("Menu")}`, () => { lobbyMenu.hidden = true; }),
    button(`ⓘ ${tr("How to play")}`, () => {
      lobbyMenu.hidden = true;
      const p = el("dialog", "tp-notice-modal");
      p.append(
        el("h2", "", tr("How to play")),
        el("p", "", `${tr("Trail > Pure Seq > Sequence > Color > Pair > High card.")} ${tr("Blind bets cost half of Seen bets.")}`),
        (() => {
          const r = el("div", "tp-notice-btns");
          const ok = button(tr("Close"), () => p.close());
          ok.className = "tp-btn-agree";
          r.append(ok);
          return r;
        })()
      );
      hubScreen.append(p);
      p.addEventListener("close", () => p.remove(), { once: true });
      p.showModal();
    }),
    button(`⚙ ${tr("Settings")}`, () => {
      lobbyMenu.hidden = true;
      if (!drawer.open) drawer.showModal();
    }),
    button(`↪ ${tr("Exit to lobby")}`, () => {
      lobbyMenu.hidden = true;
      closeHubScreen();
    })
  );

  const menuBtn = button("", () => { lobbyMenu.hidden = !lobbyMenu.hidden; });
  menuBtn.className = "tp-ico-btn";
  menuBtn.setAttribute("aria-label", tr("More"));
  menuBtn.append(imgNode("games/teen_patti/images/ico_menu.png", tr("More")));
  rightGroup.append(notifBtn, giftBtn, menuBtn);
  topBar.append(leftGroup, topCenter, rightGroup);

  const body = el("div", "tp-lobby-body");
  const sidebar = el("aside", "tp-side-list");
  const sideBtns = sideCategories.map(cat => {
    const b = button("", () => {
      if (cat.exit) {
        closeHubScreen();
        return;
      }
      activeSide = cat.id;
      activeTab = cat.targetTab || "Teen Patti";
      renderAll();
    });
    b.className = "tp-side-tile";
    b.append(imgNode(cat.icon, tr(cat.label)), el("span", "", tr(cat.label)));
    sidebar.append(b);
    return [cat.id, b];
  });

  const main = el("section", "tp-main-pane");
  const tabRow = el("div", "tp-tabs");
  const tabBtns = topTabs.map(name => {
    const t = button(tr(name), () => {
      activeTab = name;
      renderAll();
    });
    tabRow.append(t);
    return [name, t];
  });

  const colHead = el("div", "tp-col-head");
  const listWrap = el("div", "tp-rows");
  main.append(tabRow, colHead, listWrap);
  body.append(sidebar, main);
  frame.append(topBar, body, lobbyMenu);

  function renderAll() {
    balText.textContent = `₹ ${fmtLobbyRs(totalRs())}`;
    renderPoints();
    sideBtns.forEach(([id, b]) => b.classList.toggle("active", id === activeSide));
    tabBtns.forEach(([name, b]) => b.classList.toggle("active", name === activeTab));

    const isPractice = activeTab === "Practice";
    colHead.className = isPractice ? "tp-col-head is-practice" : "tp-col-head";
    colHead.replaceChildren(
      ...(isPractice ? [el("span", "", tr("Type"))] : []),
      el("span", "", tr("Boot")),
      el("span", "", tr("Min Buy-in")),
      el("span", "", ""),
      el("span", "", tr("Online Players")),
      el("span", "", "")
    );

    const rows = isPractice ? practiceTables : cashTables;
    listWrap.replaceChildren(...rows.map(row => {
      const card = el("div", isPractice ? "tp-row is-practice" : "tp-row");
      const modeName = isPractice ? row.type : (activeSide === "Teen Patti" ? activeTab : activeSide);
      const canJoin = isPractice || totalRs() >= row.min;
      const badge = el("span", "tp-best-badge");
      if (row.best) {
        badge.append(imgNode("games/teen_patti/images/best_match.png", tr("Best Match")));
      }
      const onlineCell = el("span", "tp-r-online");
      onlineCell.append(imgNode("games/teen_patti/images/ico_players.png", ""), el("b", "", row.players.toLocaleString("en-US")));
      const btnLabel = row.best ? `${tr("Play Now")} ▶` : tr("Join");
      const joinBtn = button(btnLabel, () => {
        if (canJoin) {
          openTeenPattiTable({ mode: modeName, boot: row.boot, minBuyin: row.min, isPractice });
        } else {
          openAddCashScreen(row.min, () => openTeenPattiLobby(activeTab));
        }
      });
      joinBtn.className = row.best ? "tp-join-btn best" : (canJoin ? "tp-join-btn play" : "tp-join-btn add");
      card.append(
        ...(isPractice ? [el("strong", "tp-r-type", modeName)] : []),
        el("strong", "tp-r-boot", `₹${fmtLobbyRs(row.boot)}`),
        el("span", "tp-r-min", `₹${fmtLobbyRs(row.min)}`),
        badge,
        onlineCell,
        joinBtn
      );
      return card;
    }));
  }

  hubScreen.replaceChildren(frame);
  hubScreen.hidden = false;
  renderAll();
}

function openTeenPattiTable({ mode = "Teen Patti", boot = 0.3, minBuyin = 5, isPractice = false } = {}) {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = () => openTeenPattiLobby(isPractice ? "Practice" : mode);
  hubScreen.className = "hub-tptable";
  inGameMusic = "games/teen_patti/audio/lounge_music_loop.wav";
  preloadTpAudio();
  syncMusic();

  const rankNames = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king"];
  const suitNames = ["spades", "hearts", "diamonds", "clubs"];
  const tpRankCodes = ["a", "2", "3", "4", "5", "6", "7", "8", "9", "10", "j", "q", "k"];
  const tpSuitCodes = ["s", "h", "d", "c"];
  const tpCardFacePath = (rIdx, sIdx) => `games/teen_patti/images/card_${tpSuitCodes[sIdx]}_${tpRankCodes[rIdx]}.png`;
  const tpCardBackImg = "games/teen_patti/images/card_back.png";
  const tpCrownSpadeSvg = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbeb"/><stop offset=".45" stop-color="#facc15"/><stop offset="1" stop-color="#b45309"/></linearGradient></defs><path d="M12 58 L4 22 L32 38 L60 6 L88 38 L116 22 L108 58 Z" fill="url(#cg)" stroke="#fef08a" stroke-width="2" stroke-linejoin="round"/><rect x="12" y="56" width="96" height="10" rx="4" fill="#d97706" stroke="#fde68a" stroke-width="1.5"/><circle cx="60" cy="40" r="14" fill="#2c123c" stroke="#fde047" stroke-width="2"/><path d="M60 30 C64 36 68 39 68 43 C68 46 65 48 62.5 47 C61.5 46.6 60.8 46 60.5 45 L62 49.5 L58 49.5 L59.5 45 C59.2 46 58.5 46.6 57.5 47 C55 48 52 46 52 43 C52 39 56 36 60 30 Z" fill="#facc15"/></svg>');
  const tpMiniCrownSvg = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 42"><defs><linearGradient id="mc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbeb"/><stop offset=".5" stop-color="#facc15"/><stop offset="1" stop-color="#b45309"/></linearGradient></defs><path d="M6 34 L4 12 L20 23 L32 5 L44 23 L60 12 L58 34 Z" fill="url(#mc)" stroke="#fef08a" stroke-width="1.8" stroke-linejoin="round"/><rect x="6" y="33" width="52" height="6" rx="3" fill="#d97706" stroke="#fde68a" stroke-width="1.2"/></svg>');
  const tpLaurelSvg = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 38"><g fill="#facc15" stroke="#fef08a" stroke-width=".6"><path d="M22 34 C11 29 7 18 11 4" fill="none" stroke="#f59e0b" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="14" cy="29" rx="5" ry="2.4" transform="rotate(-24 14 29)"/><ellipse cx="10" cy="23" rx="5" ry="2.4" transform="rotate(-12 10 23)"/><ellipse cx="8.5" cy="16.5" rx="4.8" ry="2.3" transform="rotate(6 8.5 16.5)"/><ellipse cx="9.5" cy="10" rx="4.5" ry="2.2" transform="rotate(24 9.5 10)"/><ellipse cx="12.5" cy="4.5" rx="4" ry="2" transform="rotate(42 12.5 4.5)"/></g></svg>');
  if (typeof Image === "function") {
    [
      "games/teen_patti/images/coin_gold.png", "games/teen_patti/images/dealer.png", "games/teen_patti/images/winner_banner.png",
      "games/teen_patti/images/tbl_surface.png", "games/teen_patti/images/tbl_bg.png", "games/teen_patti/images/card_back.png",
      "games/teen_patti/images/chip_gold.png", "games/teen_patti/images/chip_red.png", "games/teen_patti/images/chip_blue.png", "games/teen_patti/images/chip_green.png",
      "games/teen_patti/images/panel_showdown_blank.png", "games/teen_patti/images/panel_countdown_blank.png",
      "games/teen_patti/images/btn_claim.png", "games/teen_patti/images/btn_addcash_blank.png"
    ].forEach(src => { const pre = new Image(); pre.src = src; });
  }
  const oppRoster = [
    { name: "Ram Prasad", av: "games/teen_patti/images/av_ram_prasad.png", min: 2800, max: 18500 },
    { name: "player_r9dz6", av: "games/teen_patti/images/av_player_r9dz6.png", min: 1500, max: 14000 },
    { name: "Rahul Rathod", av: "games/teen_patti/images/av_rahul_rathod.png", min: 3400, max: 24000 },
    { name: "player_FvAhz", av: "games/teen_patti/images/av_player_fvahz.png", min: 2100, max: 16200 },
    { name: "Aman_VIP", av: "games/teen_patti/images/av_opp_1.png", min: 4800, max: 32000 },
    { name: "Rohan_King", av: "games/teen_patti/images/av_opp_2.png", min: 3200, max: 21500 },
    { name: "Kabir_777", av: "games/teen_patti/images/av_opp_3.png", min: 2400, max: 19400 },
    { name: "Vikram_Pro", av: "games/teen_patti/images/av_opp_4.png", min: 6500, max: 42000 },
    { name: "Neha_Star", av: "games/teen_patti/images/av_opp_5.png", min: 5400, max: 36500 },
    { name: "Dev_Royale", av: "games/teen_patti/images/av_opp_6.png", min: 3900, max: 27800 },
    { name: "Jignesh K", av: "games/teen_patti/images/av_ram_prasad.png", min: 1900, max: 12800 },
    { name: "Vinay_88", av: "games/teen_patti/images/av_player_r9dz6.png", min: 4100, max: 25600 },
  ];
  const imgNode = (src, alt = "", cls = "") => {
    const im = document.createElement("img");
    im.src = src;
    im.alt = alt;
    if (cls) im.className = cls;
    return im;
  };
  const fmtRs = formatTpAmount;

  let alive = true;
  const timers = [];
  let turnInterval = null;
  let nextInterval = null;
  const after = (fn, ms) => {
    const id = setTimeout(() => { if (alive) fn(); }, ms);
    timers.push(id);
    return id;
  };
  const stopTurnTimer = () => {
    if (turnInterval) {
      clearInterval(turnInterval);
      turnInterval = null;
    }
    if (typeof seatTimerEls !== "undefined") {
      seatTimerEls.forEach(t => {
        if (!t) return;
        t.sec.hidden = true;
        t.ring.style.setProperty("--tp-p", "100");
        t.ring.classList.remove("is-warn", "is-danger");
        t.sec.classList.remove("is-warn", "is-danger");
      });
    }
  };
  const clearAllTimers = () => {
    stopTurnTimer();
    if (nextInterval) {
      clearInterval(nextInterval);
      nextInterval = null;
    }
    while (timers.length) clearTimeout(timers.pop());
  };
  hubCleanup = () => { alive = false; clearAllTimers(); };

  let practiceCash = 100;
  const getCash = () => isPractice ? practiceCash : totalRs();
  const addCash = delta => {
    if (isPractice) {
      practiceCash = Math.max(0, Math.round((practiceCash + delta) * 100) / 100);
    } else {
      wallet.cash = Math.max(0, Math.round((wallet.cash + delta) * 100) / 100);
      saveWallet();
      renderPoints();
    }
  };

  let pot = 0;
  let shownPot = 0;
  let handEpoch = 0;
  let roundUnit = boot;
  let myRoundSpent = 0;
  let activeHand = false;
  let dealerIdx = 0;
  let turnIdx = 2;
  let userSeen = false;
  let winnerSeatIdx = -1;
  let seats = [];
  let deck = [];

  function rankValue(r) { return r === 0 ? 14 : r + 1; }
  function scoreCombo3(c3) {
    const vals = c3.map(c => rankValue(c.r)).sort((a, b) => b - a);
    const sameSuit = c3[0].s === c3[1].s && c3[1].s === c3[2].s;
    const isTrail = vals[0] === vals[1] && vals[1] === vals[2];
    const isSeq = (vals[0] - 1 === vals[1] && vals[1] - 1 === vals[2]) || (vals[0] === 14 && vals[1] === 3 && vals[2] === 2);
    const seqTop = vals[0] === 14 && vals[1] === 3 && vals[2] === 2 ? 3 : vals[0];
    let cat = 1;
    let label = "High Card";
    if (isTrail) { cat = 6; label = "Trail"; }
    else if (sameSuit && isSeq) { cat = 5; label = "Pure Seq"; }
    else if (isSeq) { cat = 4; label = "Sequence"; }
    else if (sameSuit) { cat = 3; label = "Color"; }
    else if (vals[0] === vals[1] || vals[1] === vals[2]) { cat = 2; label = "Pair"; }
    const kickers = cat === 2 ? (vals[0] === vals[1] ? [vals[0], vals[2], 0] : [vals[1], vals[0], 0]) : (isSeq ? [seqTop, 0, 0] : vals);
    const score = cat * 1e6 + kickers[0] * 1e4 + kickers[1] * 100 + kickers[2];
    return { score, label, cat };
  }
  function evalTpHand(cards3) {
    const isWildMode = mode === "AK47" || mode === "Zandu";
    const isJoker = c => (mode === "AK47" && [0, 12, 3, 6].includes(c.r)) || (mode === "Zandu" && c.r === 10);
    if (isWildMode && cards3.some(isJoker)) {
      let best = scoreCombo3(cards3);
      const jIdxs = cards3.map((c, idx) => isJoker(c) ? idx : -1).filter(x => x >= 0);
      if (jIdxs.length >= 2) return { score: 6141414, label: "Trail", cat: 6 };
      const j = jIdxs[0];
      for (let r = 0; r < 13; r++) {
        for (let s = 0; s < 4; s++) {
          const copy = cards3.map((c, idx) => idx === j ? { r, s } : c);
          const cand = scoreCombo3(copy);
          if (cand.score > best.score) best = cand;
        }
      }
      return best;
    }
    return scoreCombo3(cards3);
  }
  function compareHands(a, b) {
    return mode === "Muflis" ? (b.score - a.score) : (a.score - b.score);
  }

  const frame = el("div", "tp-frame");

  // Top HUD
  const topHud = el("div", "tp-tbl-top");
  const leftHud = el("div", "tp-tbl-left");
  const backHudBtn = button("", () => requestExit(() => openTeenPattiLobby(isPractice ? "Practice" : mode)));
  backHudBtn.className = "tp-circle-img-btn";
  backHudBtn.setAttribute("aria-label", tr("Back"));
  backHudBtn.append(imgNode("games/teen_patti/images/btn_back.png", tr("Back")));

  const infoHudBtn = button("", () => {
    const modeNote = mode === "AK47" ? "AK47: A, K, 4, 7 act as wild jokers."
      : mode === "Muflis" ? "Muflis: Lowest 3-card hand wins."
      : mode === "Pot Blind" ? "Pot Blind: Cards stay hidden until Showdown."
      : mode === "Zandu" ? "Zandu: Jacks act as wild jokers."
      : `${tr("Trail > Pure Seq > Sequence > Color > Pair > High card.")} ${tr("Blind bets cost half of Seen bets.")}`;
    showSimplePopup(tr("How to play"), modeNote);
  });
  infoHudBtn.className = "tp-circle-img-btn";
  infoHudBtn.setAttribute("aria-label", tr("How to play"));
  infoHudBtn.append(imgNode("games/teen_patti/images/btn_info.png", tr("How to play")));
  leftHud.append(backHudBtn, infoHudBtn);

  const ticker = el("div", "tp-ticker");
  const tickerText = el("span", "tp-ticker-msg");
  function setTickerHtml(player, verb, amt, suffix = "") {
    tickerText.replaceChildren(
      document.createTextNode(`${player} ${verb} `),
      el("b", "", `₹${amt}`),
      ...(suffix ? [document.createTextNode(" "), el("em", "", suffix)] : [])
    );
  }
  setTickerHtml("Player_ZoAnP", "withdraws", "2,000");
  ticker.append(imgNode("games/teen_patti/images/ico_sound.png", ""), tickerText);

  const rightHud = el("div", "tp-tbl-right");
  const chatPop = el("div", "tp-chat-pop");
  chatPop.hidden = true;
  for (const phrase of ["Nice hand!", "Play fast!", "Good luck!", "Big pot!", "Well played!", "Watch out!"]) {
    chatPop.append(button(phrase, () => {
      chatPop.hidden = true;
      showChatBubble(phrase);
    }));
  }
  const chatHudBtn = button("", () => { chatPop.hidden = !chatPop.hidden; });
  chatHudBtn.className = "tp-circle-img-btn";
  chatHudBtn.setAttribute("aria-label", tr("Quick Chat"));
  chatHudBtn.append(imgNode("games/teen_patti/images/btn_chat.png", tr("Quick Chat")));

  const settingsHudBtn = button("", () => openTableDrawer());
  settingsHudBtn.className = "tp-circle-img-btn";
  settingsHudBtn.setAttribute("aria-label", tr("Settings"));
  settingsHudBtn.append(imgNode("games/teen_patti/images/btn_settings.png", tr("Settings")));
  rightHud.append(chatHudBtn, settingsHudBtn);
  topHud.append(leftHud, ticker, rightHud);

  // Oval 3D Table
  const feltStage = el("div", "tp-felt-stage");
  const felt = el("div", "tp-felt");
  const dealerArch = el("div", "tp-dealer-arch");
  const feltBoard = el("div", "tp-felt-board");

  const dealerZone = el("div", "tp-dealer");
  const dealerAv = imgNode("games/teen_patti/images/dealer.png", tr("Dealer"), "tp-dealer-bust");
  const potPill = el("div", "tp-pot-pill");
  const potText = el("b", "", "₹ 0");
  potPill.append(imgNode("games/teen_patti/images/coin_gold.png", "₹", "tp-coin-ico"), potText);
  dealerZone.append(dealerAv, potPill);

  const winStage = el("div", "tp-win-stage");
  winStage.hidden = true;
  const nextPill = el("div", "tp-next-pill");
  nextPill.hidden = true;

  const addCashCornerBtn = button(tr("ADD CASH"), () => {
    openAddCashScreen(500, () => openTeenPattiTable({ mode, boot, minBuyin, isPractice }));
  });
  addCashCornerBtn.className = "tp-addcash-corner";
  addCashCornerBtn.setAttribute("aria-label", tr("Add Cash"));

  const bannerNote = el("div", "tp-start-note");
  bannerNote.hidden = true;

  const seatOriginPct = [
    { x: 20, y: 20 },
    { x: 14, y: 52 },
    { x: 50, y: 80 },
    { x: 86, y: 52 },
    { x: 80, y: 20 }
  ];
  function boxCenterRel(elm, refEl, fallbackX = 0.5, fallbackY = 0.5) {
    const rr = refEl?.getBoundingClientRect ? refEl.getBoundingClientRect() : null;
    const er = elm?.getBoundingClientRect ? elm.getBoundingClientRect() : null;
    if (rr?.width && er?.width) {
      return { x: er.left + er.width / 2 - rr.left, y: er.top + er.height / 2 - rr.top, w: rr.width, h: rr.height };
    }
    const w = refEl?.clientWidth || 720;
    const h = refEl?.clientHeight || 340;
    return { x: fallbackX * w, y: fallbackY * h, w, h };
  }
  function flyTpChip(seatIdx, amt, toSeat = false, delayMs = 0, countOverride = 0) {
    const o = seatOriginPct[seatIdx] || seatOriginPct[2];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return false;
    void felt.offsetWidth;
    const potPt = boxCenterRel(potPill, felt, 0.5, 0.25);
    const chipSrc = seatIdx === 2
      ? (meEls.chipTag && !meEls.chipTag.hidden ? meEls.chipTag : meEls.plate)
      : (seatEls[seatIdx]?.betPill && !seatEls[seatIdx].betPill.hidden ? seatEls[seatIdx].betPill : seatEls[seatIdx]?.box);
    if (!toSeat && chipSrc && chipSrc.classList?.contains("tp-bet-chip")) {
      chipSrc.classList.remove("is-pop");
      void chipSrc.offsetWidth;
      chipSrc.classList.add("is-pop");
      after(() => chipSrc.classList.remove("is-pop"), 220);
    }
    const seatPt = boxCenterRel(chipSrc, felt, o.x / 100, o.y / 100);
    const sx0 = toSeat ? potPt.x : seatPt.x;
    const sy0 = toSeat ? potPt.y : seatPt.y;
    const ex0 = toSeat ? seatPt.x : potPt.x;
    const ey0 = toSeat ? seatPt.y : potPt.y;
    if (!toSeat) {
      const burst = el("div", "tp-chip-burst");
      felt.append(burst);
      const bAnim = burst.animate(
        [
          { transform: `translate3d(${sx0.toFixed(1)}px,${sy0.toFixed(1)}px,0) scale(.45)`, opacity: 0.9 },
          { transform: `translate3d(${sx0.toFixed(1)}px,${sy0.toFixed(1)}px,0) scale(1.65)`, opacity: 0 }
        ],
        { duration: 300, delay: delayMs, easing: "ease-out", fill: "backwards" }
      );
      bAnim.onfinish = () => burst.remove();
    }
    const count = toSeat ? 8 : (countOverride || 3);
    const steps = 12;
    const arcOffsets = [0, 14, -10];
    const chipPalette = ["games/teen_patti/images/chip_gold.png", "games/teen_patti/images/chip_red.png", "games/teen_patti/images/chip_blue.png", "games/teen_patti/images/chip_green.png"];
    for (let k = 0; k < count; k++) {
      const coinOnly = toSeat || k > 0;
      const anchor = el("div", "tp-fly-anchor");
      const wrap = el("div", coinOnly ? "tp-fly-chip-wrap is-coin-only" : "tp-fly-chip-wrap");
      const flyImgSrc = (!toSeat && k === 0)
        ? "games/teen_patti/images/coin_gold.png"
        : (toSeat ? (k % 3 === 0 ? "games/teen_patti/images/coin_gold.png" : chipPalette[(seatIdx + k) % chipPalette.length]) : chipPalette[(seatIdx + k) % chipPalette.length]);
      const coinImg = imgNode(flyImgSrc, "₹", "tp-fly-coin");
      coinImg.width = 26;
      coinImg.height = 26;
      wrap.append(coinImg);
      if (!coinOnly && amt > 0) wrap.append(el("span", "tp-fly-amt", `₹${fmtRs(amt)}`));
      anchor.append(wrap);
      felt.append(anchor);
      const sx = sx0 + (toSeat ? (k - 3.5) * 4 : (k - 1) * 4);
      const sy = sy0 + (toSeat ? 0 : (k % 2) * 3);
      const ex = ex0 + (toSeat ? (k - 3.5) * 5 : 0);
      const ey = ey0;
      const baseLift = Math.max(28, Math.hypot(ex - sx, ey - sy) * 0.24);
      const lift = baseLift + (toSeat ? (k % 3) * 12 : arcOffsets[k % 3]);
      const cx = (sx + ex) * 0.5 + (toSeat ? (k - 3.5) * 6 : (k - 1) * 9);
      const cy = Math.min(sy, ey) - lift;
      const frames = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const p = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const omp = 1 - p;
        const bx = omp * omp * sx + 2 * omp * p * cx + p * p * ex;
        const by = omp * omp * sy + 2 * omp * p * cy + p * p * ey;
        const pulse = Math.sin(t * Math.PI * 2) * 0.08;
        const baseScale = t < 0.14 ? 0.72 + (t / 0.14) * 0.44 : (t < 0.65 ? 1.16 : 1.16 - (t - 0.65) * 0.85);
        const sc = Math.max(0.65, baseScale + (coinOnly ? pulse : 0));
        const op = t < 0.07 ? 0.45 + (t / 0.07) * 0.55 : (t > 0.87 ? Math.max(0, (1 - t) / 0.13) : 1);
        frames.push({
          transform: `translate3d(${bx.toFixed(1)}px,${by.toFixed(1)}px,0) scale(${sc.toFixed(3)})`,
          opacity: op
        });
      }
      const anim = anchor.animate(frames, {
        duration: toSeat ? 820 : 740,
        delay: delayMs + (toSeat ? k * 48 : k * 60),
        easing: "linear",
        fill: "backwards"
      });
      anim.onfinish = () => anchor.remove();
    }
    return true;
  }
  function tossBetChip(seatIdx, amt, delayMs = 0, trailCount = 3) {
    const seq = handEpoch;
    const launched = flyTpChip(seatIdx, amt, false, delayMs, trailCount);
    if (!launched) {
      shownPot = pot;
      potText.textContent = `₹ ${fmtRs(shownPot)}`;
      return;
    }
    after(() => {
      if (seq !== handEpoch) return;
      shownPot = Math.min(pot, Math.round((shownPot + amt) * 100) / 100);
      potText.textContent = `₹ ${fmtRs(shownPot)}`;
      potPill.classList.remove("is-bump");
      potPill.classList.add("is-bump");
      const ripple = el("div", "tp-pot-ripple");
      potPill.append(ripple);
      after(() => ripple.remove(), 430);
      after(() => potPill.classList.remove("is-bump"), 250);
    }, delayMs + 590);
  }

  const seatEls = [];
  const seatTimerEls = [];
  const meEls = {};
  const seatPosClasses = ["tp-seat-tl", "tp-seat-bl", "tp-seat-me", "tp-seat-br", "tp-seat-tr"];
  const myCardEls = [];
  const attachTurnRing = avRing => {
    const ring = el("div", "tp-turn-ring");
    const sec = el("span", "tp-turn-sec");
    sec.hidden = true;
    avRing.append(ring, sec);
    return { ring, sec };
  };
  const seeBtn = button(tr("See"), () => {
    if (!activeHand || userSeen || mode === "Pot Blind" || seats[2].packed) return;
    userSeen = true;
    seats[2].seen = true;
    seeBtn.hidden = true;
    revealMyCards();
    refreshTableUi();
    updateControls();
  });
  seeBtn.className = "tp-see-btn";

  for (let i = 0; i < 5; i++) {
    const box = el("div", `tp-seat ${seatPosClasses[i]}`);
    if (i === 2) {
      const chipTag = el("div", "tp-bet-chip");
      chipTag.hidden = true;
      const cardFan = el("div", "tp-my-cards");
      for (let c = 0; c < 3; c++) {
        const slot = el("div", "tp-card-slot");
        const im = imgNode(tpCardBackImg, tr("Hidden card"), "tp-card-img");
        slot.append(im);
        myCardEls.push(im);
        cardFan.append(slot);
      }
      const rankPill = el("div", "tp-rank-pill");
      rankPill.hidden = true;
      cardFan.append(seeBtn, rankPill);

      const plate = el("div", "tp-me-plate");
      const avRing = el("div", "tp-av-ring");
      if (profile?.photo) {
        const av = el("span", "avatar-sprite tp-av-custom");
        applyAvatar(av);
        avRing.append(av);
      } else {
        avRing.append(imgNode("games/teen_patti/images/av_self.png", profile?.name || "player_Ep3KB", "tp-av-img"));
      }
      const dTag = imgNode("games/teen_patti/images/dealer_badge.png", "D", "tp-d-chip");
      dTag.hidden = true;
      const winnerBanner = imgNode("games/teen_patti/images/winner_banner.png", tr("WINNER"), "tp-winner-banner");
      winnerBanner.hidden = true;
      avRing.append(dTag, winnerBanner);
      seatTimerEls[i] = attachTurnRing(avRing);

      const info = el("div", "tp-me-info");
      const cashRow = el("div", "tp-me-cash-row");
      const bal = el("strong", "tp-me-cash", fmtRs(getCash()));
      cashRow.append(imgNode("games/teen_patti/images/coin_gold.png", "₹", "tp-mini-coin-img"), bal);
      const displayName = !profile?.name || ["Player Codex", "Local Guest", "Mobile Player"].includes(profile.name)
        ? "player_Ep3KB" : profile.name;
      const nm = el("small", "", displayName);
      info.append(cashRow, nm);
      plate.append(avRing, info);

      box.append(chipTag, cardFan, plate);
      meEls.box = box;
      meEls.plate = plate;
      meEls.cardFan = cardFan;
      meEls.rankPill = rankPill;
      meEls.chipTag = chipTag;
      meEls.bal = bal;
      meEls.nm = nm;
      meEls.dTag = dTag;
      meEls.winnerBanner = winnerBanner;
    } else {
      const avCol = el("div", "tp-av-col");
      const avRing = el("div", "tp-av-ring");
      const avImg = imgNode("games/teen_patti/images/av_unknown.png", "", "tp-av-img");
      const avPacked = el("div", "tp-av-packed");
      avPacked.hidden = true;
      avPacked.append(el("span", "", tr("Packed")));
      const dTag = imgNode("games/teen_patti/images/dealer_badge.png", "D", "tp-d-chip");
      dTag.hidden = true;
      const winnerBanner = imgNode("games/teen_patti/images/winner_banner.png", tr("WINNER"), "tp-winner-banner");
      winnerBanner.hidden = true;
      avRing.append(avImg, avPacked, dTag, winnerBanner);
      seatTimerEls[i] = attachTurnRing(avRing);
      const nameEl = el("div", "tp-opp-name");
      const balEl = el("div", "tp-opp-bal");
      avCol.append(avRing, nameEl, balEl);

      const metaCol = el("div", "tp-opp-meta");
      const actionTxt = el("div", "tp-opp-act");
      actionTxt.hidden = true;
      const cardsWrap = el("div", "tp-opp-cards-wrap");
      const cardsMini = el("div", "tp-opp-cards");
      const miniImgs = [0, 1, 2].map(() => {
        const im = imgNode(tpCardBackImg, tr("Hidden card"));
        cardsMini.append(im);
        return im;
      });
      const statusPill = el("div", "tp-opp-status");
      statusPill.hidden = true;
      cardsWrap.append(cardsMini, statusPill);
      const betPill = el("div", "tp-bet-chip");
      betPill.hidden = true;
      metaCol.append(actionTxt, cardsWrap, betPill);

      box.append(avCol, metaCol);
      seatEls[i] = { box, avImg, avPacked, nameEl, balEl, statusPill, actionTxt, betPill, cardsMini, miniImgs, dTag, winnerBanner };
      felt.append(box);
    }
  }

  function showChatBubble(msg) {
    const existing = meEls.box.querySelector(".tp-chat-bubble");
    if (existing) existing.remove();
    const b = el("div", "tp-chat-bubble", msg);
    meEls.box.append(b);
    after(() => b.remove(), 2200);
  }

  // Bottom dock (Pack + Side Show | Self Seat | Chaal buttons)
  const ctrlBar = el("div", "tp-bottom-dock");
  const ctrlLeft = el("div", "tp-ctrl-left");
  const ctrlRight = el("div", "tp-ctrl-right");
  const packBtn = button(tr("Pack"), () => playerAction("pack"));
  packBtn.className = "tp-btn-pack";
  const showBtn = button(tr("Side Show"), () => playerAction("show"));
  showBtn.className = "tp-btn-show";
  const chaalBtn = button("", () => playerAction("chaal", 1));
  chaalBtn.className = "tp-btn-chaal";
  const chaal2Btn = button("", () => playerAction("chaal", 2));
  chaal2Btn.className = "tp-btn-chaal";
  ctrlLeft.append(packBtn, showBtn);
  ctrlRight.append(chaalBtn, chaal2Btn);
  ctrlBar.append(ctrlLeft, meEls.box, ctrlRight);

  // Slide drawer menu
  const sideMenu = el("div", "tp-side-menu");
  sideMenu.hidden = true;
  sideMenu.append(
    button(`≡ ${tr("Menu")}`, () => { sideMenu.hidden = true; }),
    button(`ⓘ ${tr("How to play")}`, () => {
      sideMenu.hidden = true;
      showSimplePopup(tr("How to play"), `${tr("Trail > Pure Seq > Sequence > Color > Pair > High card.")} ${tr("Blind bets cost half of Seen bets.")}`);
    }),
    button(`⚙ ${tr("Settings")}`, () => {
      sideMenu.hidden = true;
      openTpSettings();
    }),
    button(`⇄ ${tr("Switch table")}`, () => {
      sideMenu.hidden = true;
      clearAllTimers();
      initSeats(true);
      startHand();
    }),
    button(`↪ ${tr("Exit to lobby")}`, () => {
      sideMenu.hidden = true;
      requestExit(() => openTeenPattiLobby(isPractice ? "Practice" : mode));
    })
  );
  function openTableDrawer() {
    sideMenu.hidden = !sideMenu.hidden;
  }

  function showSimplePopup(title, bodyTxt) {
    const p = el("dialog", "tp-notice-modal");
    p.append(
      el("h2", "", title),
      el("p", "", bodyTxt),
      (() => {
        const r = el("div", "tp-notice-btns");
        const ok = button(tr("Close"), () => p.close());
        ok.className = "tp-btn-agree";
        r.append(ok);
        return r;
      })()
    );
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  function openTpSettings() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("Settings")), cx);
    const wrap = el("div", "ra-settings-body");
    for (const [lbl, ico, isOn, setFn] of [
      ["Sound", "🔊", () => soundVolume > 0, on => { soundVolume = on ? 45 : 0; store("codexmaster-sound", soundVolume); }],
      ["Music", "♫", () => musicVolume > 0, on => { musicVolume = on ? 60 : 0; store("codexmaster-music", musicVolume); syncMusic(); }]
    ]) {
      const row = el("div", "ra-set-row");
      row.append(el("strong", "", `${ico} ${tr(lbl)}`));
      const grp = el("div", "ra-set-btns");
      const bOn = button(tr("On"), () => { setFn(true); bOn.classList.add("active"); bOff.classList.remove("active"); });
      const bOff = button(tr("Off"), () => { setFn(false); bOff.classList.add("active"); bOn.classList.remove("active"); });
      bOn.classList.toggle("active", isOn());
      bOff.classList.toggle("active", !isOn());
      grp.append(bOn, bOff);
      row.append(grp);
      wrap.append(row);
    }
    const extraBtns = el("div", "tp-notice-btns");
    const sw = button(tr("Switch table"), () => {
      p.close();
      clearAllTimers();
      initSeats(true);
      startHand();
    });
    sw.className = "tp-btn-agree";
    const ex = button(tr("Exit to lobby"), () => {
      p.close();
      requestExit(() => openTeenPattiLobby(isPractice ? "Practice" : mode));
    });
    ex.className = "tp-btn-refuse";
    extraBtns.append(sw, ex);
    p.append(h, wrap, extraBtns);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  function requestExit(onConfirm) {
    if (!activeHand || myRoundSpent <= 0 || seats[2]?.packed || isPractice) {
      onConfirm();
      return;
    }
    const p = el("dialog", "tp-notice-modal");
    p.append(
      el("h2", "", tr("Notice")),
      el("p", "", tr("You will lost ₹{0}. Are you sure you want to leave the table?", fmtRs(myRoundSpent))),
      (() => {
        const row = el("div", "tp-notice-btns");
        const ref = button(tr("Refuse"), () => p.close());
        ref.className = "tp-btn-refuse";
        const agr = button(tr("Agree"), () => { p.close(); onConfirm(); });
        agr.className = "tp-btn-agree";
        row.append(ref, agr);
        return row;
      })()
    );
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  const vsOverlay = el("div", "tp-vs-overlay");
  vsOverlay.hidden = true;
  const rewardOverlay = el("div", "tp-reward-overlay");
  rewardOverlay.hidden = true;

  felt.append(dealerArch, feltBoard, dealerZone, winStage, ctrlBar, nextPill, bannerNote, vsOverlay, rewardOverlay);
  feltStage.append(felt);
  frame.append(topHud, feltStage, addCashCornerBtn, sideMenu, chatPop);
  hubScreen.replaceChildren(frame);
  hubScreen.hidden = false;
  syncMusic();

  let handCount = 0;
  let headToHeadChaals = 0;
  function initSeats(randomize = false) {
    const pickOpp = (pick) => ({
      name: pick.name,
      av: pick.av,
      bal: Math.max(boot * 120, Math.round((pick.min + Math.random() * (pick.max - pick.min)) * (boot >= 1 ? boot : 1))),
    });
    if (!randomize || !seats.length) {
      const oppOrder = shuffle([...oppRoster]).slice(0, 4);
      seats = [0, 1, 2, 3, 4].map(idx => {
        if (idx === 2) {
          return { idx, name: meEls.nm.textContent, isMe: true, cards: [], seen: false, packed: false, betShown: 0 };
        }
        const oIdx = idx > 2 ? idx - 1 : idx;
        const p = pickOpp(oppOrder[oIdx]);
        return { idx, name: p.name, av: p.av, bal: p.bal, stay: 0, isMe: false, cards: [], seen: false, packed: false, betShown: 0 };
      });
    } else {
      const activeNames = new Set(seats.filter(s => !s.isMe).map(s => s.name));
      const swapIndices = seats.filter(s => !s.isMe).map(s => {
        s.stay = (s.stay || 0) + 1;
        return s.stay >= 2 || Math.random() < 0.65;
      });
      if (!swapIndices.some(Boolean)) swapIndices[0] = true;
      const pool = shuffle(oppRoster.filter(r => !activeNames.has(r.name)));
      let ptr = 0;
      let oSlot = 0;
      seats.forEach(s => {
        if (s.isMe) return;
        if (swapIndices[oSlot++] && pool[ptr]) {
          const p = pickOpp(pool[ptr++]);
          s.name = p.name;
          s.av = p.av;
          s.bal = p.bal;
          s.stay = 0;
        } else {
          // Shift remaining player's balance dynamically
          s.bal = Math.max(boot * 50, Math.round(s.bal + (Math.random() - 0.45) * Math.max(200, boot * 80)));
        }
      });
    }
    seats.forEach((s, i) => {
      if (s.isMe) return;
      seatEls[i].avImg.src = s.av;
      seatEls[i].avImg.alt = s.name;
      seatEls[i].nameEl.textContent = s.name;
      seatEls[i].balEl.textContent = `₹${fmtRs(s.bal)}`;
    });
  }

  function revealMyCards(playFlipSound = true) {
    if (!seats[2]?.cards?.length) return;
    if (playFlipSound) playTpSfx("card_flip", 0.9, 60);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    seats[2].cards.forEach((c, idx) => {
      const im = myCardEls[idx];
      im.getAnimations?.().forEach(a => a.cancel());
      if (!reduced) {
        after(() => {
          const half = im.animate(
            [{ transform: "rotateY(0deg) scale(1)" }, { transform: "rotateY(88deg) scale(1.06)" }],
            { duration: 115, easing: "ease-in" }
          );
          half.onfinish = () => {
            im.src = tpCardFacePath(c.r, c.s);
            im.alt = `${rankNames[c.r]} of ${suitNames[c.s]}`;
            im.animate(
              [{ transform: "rotateY(-88deg) scale(1.06)" }, { transform: "rotateY(0deg) scale(1)" }],
              { duration: 155, easing: "cubic-bezier(.22,1,.36,1)" }
            );
          };
        }, idx * 55);
      } else {
        im.src = tpCardFacePath(c.r, c.s);
        im.alt = `${rankNames[c.r]} of ${suitNames[c.s]}`;
      }
    });
    const res = evalTpHand(seats[2].cards);
    meEls.rankPill.classList.remove("is-packed");
    meEls.rankPill.textContent = tr(res.label);
    meEls.rankPill.hidden = false;
  }

  function animateDeal() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void felt.offsetWidth;
    for (let c = 0; c < 3; c++) {
      after(() => playTpSfx("card_deal", 0.72, 25), 320 + c * 220);
    }
    const dPt = boxCenterRel(dealerAv, felt, 0.5, 0.12);
    const oppEndDeg = [-12, 0, 12];
    const oppEndY = [2, 0, 2];
    const steps = 8;
    for (let c = 0; c < 3; c++) {
      for (let step = 0; step < 5; step++) {
        const sIdx = (dealerIdx + 1 + step) % 5;
        const o = seatOriginPct[sIdx] || seatOriginPct[2];
        const im = sIdx === 2 ? myCardEls[c] : seatEls[sIdx]?.miniImgs?.[c];
        if (!im) continue;
        im.getAnimations?.().forEach(a => a.cancel());
        const cPt = boxCenterRel(im, felt, o.x / 100, o.y / 100);
        const sx = dPt.x - cPt.x;
        const sy = dPt.y - cPt.y;
        const ex = 0;
        const ey = sIdx === 2 ? 0 : oppEndY[c];
        const cx = sx * 0.45;
        const cy = Math.min(sy, ey) - 26;
        const endDeg = sIdx === 2 ? 0 : oppEndDeg[c];
        const startDeg = sx >= 0 ? 28 : -28;
        const frames = [];
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const p = 1 - Math.pow(1 - t, 3);
          const omp = 1 - p;
          const bx = omp * omp * sx + 2 * omp * p * cx + p * p * ex;
          const by = omp * omp * sy + 2 * omp * p * cy + p * p * ey;
          const sc = 0.36 + 0.64 * p;
          const deg = startDeg + (endDeg - startDeg) * p;
          const op = t < 0.08 ? 0.35 + (t / 0.08) * 0.65 : 1;
          frames.push({
            transform: `translate3d(${bx.toFixed(1)}px,${by.toFixed(1)}px,0) rotate(${deg.toFixed(1)}deg) scale(${sc.toFixed(3)})`,
            opacity: op
          });
        }
        im.animate(frames, {
          duration: 460,
          delay: 320 + (c * 5 + step) * 44,
          easing: "linear",
          fill: "backwards"
        });
      }
    }
  }

  function setChipPill(elPill, amt) {
    if (amt <= 0) {
      elPill.hidden = true;
      return;
    }
    elPill.hidden = false;
    elPill.replaceChildren(imgNode("games/teen_patti/images/coin_gold.png", "₹", "tp-mini-coin-img"), el("span", "", `₹ ${fmtRs(amt)}`));
  }

  function refreshTableUi() {
    potText.textContent = `₹ ${fmtRs(shownPot)}`;
    meEls.bal.textContent = fmtRs(getCash());
    seats.forEach((s, i) => {
      const activeTurn = activeHand && turnIdx === i && !s.packed;
      const isWin = winnerSeatIdx === i;
      if (s.isMe) {
        meEls.box.classList.toggle("is-turn", activeTurn);
        meEls.box.classList.toggle("is-seen", Boolean(s.seen));
        meEls.box.classList.toggle("is-packed", s.packed);
        meEls.box.classList.toggle("is-winner", isWin);
        meEls.dTag.hidden = dealerIdx !== 2;
        meEls.winnerBanner.hidden = !isWin;
        setChipPill(meEls.chipTag, s.betShown);
        if (s.packed) {
          meEls.rankPill.classList.add("is-packed");
          meEls.rankPill.textContent = s.timedOut ? tr("Time Out") : tr("Packed");
          meEls.rankPill.hidden = false;
        }
      } else {
        const ui = seatEls[i];
        ui.box.classList.toggle("is-turn", activeTurn);
        ui.box.classList.toggle("is-packed", s.packed);
        ui.box.classList.toggle("is-winner", isWin);
        ui.winnerBanner.hidden = !isWin;
        ui.avPacked.hidden = !s.packed;
        ui.dTag.hidden = dealerIdx !== i;
        if (s.packed) {
          ui.statusPill.hidden = false;
          ui.statusPill.className = "tp-opp-status is-pack";
          ui.statusPill.textContent = s.timedOut ? tr("Time Out") : tr("Packed");
        } else if (s.seen) {
          ui.statusPill.hidden = false;
          ui.statusPill.className = "tp-opp-status is-seen";
          ui.statusPill.textContent = tr("SEEN");
        } else {
          ui.statusPill.hidden = true;
        }
        setChipPill(ui.betPill, s.betShown);
        if (ui.balEl && typeof s.bal === "number") ui.balEl.textContent = `₹${fmtRs(s.bal)}`;
      }
    });
  }

  function myBetUnit(mult = 1) {
    const raw = userSeen ? roundUnit : Math.max(boot, Math.round((roundUnit / 2) * 100) / 100);
    return Math.round(raw * mult * 100) / 100;
  }

  function activeSeats() {
    return seats.filter(s => !s.packed);
  }

  function nextActiveIndex(fromIdx) {
    for (let step = 1; step <= 5; step++) {
      const idx = (fromIdx + step) % 5;
      if (!seats[idx].packed) return idx;
    }
    return fromIdx;
  }

  function prevActiveIndex(fromIdx) {
    for (let step = 1; step <= 5; step++) {
      const idx = (fromIdx - step + 5) % 5;
      if (!seats[idx].packed && idx !== fromIdx) return idx;
    }
    return fromIdx;
  }

  function setTwoLineBtn(btn, topTxt, amtTxt) {
    btn.replaceChildren(document.createTextNode(topTxt), el("small", "", amtTxt));
  }

  function updateControls() {
    const myTurn = activeHand && turnIdx === 2 && !seats[2].packed;
    const remCount = activeSeats().length;
    const prevIdx = prevActiveIndex(2);
    const canSideShow = remCount > 2 && userSeen && prevIdx !== 2 && seats[prevIdx]?.seen && mode !== "Pot Blind";
    const b1 = myBetUnit(1);
    const b2 = myBetUnit(2);
    packBtn.disabled = !myTurn;
    chaalBtn.disabled = !myTurn;
    chaal2Btn.disabled = !myTurn;
    showBtn.disabled = !myTurn || (remCount > 2 && !canSideShow);
    if (remCount <= 2) {
      setTwoLineBtn(showBtn, tr("Show"), fmtRs(b1));
    } else {
      showBtn.textContent = tr("Side Show");
    }
    setTwoLineBtn(chaalBtn, userSeen ? tr("Chaal") : tr("Blind"), fmtRs(b1));
    setTwoLineBtn(chaal2Btn, userSeen ? tr("Chaal") : tr("Blind"), fmtRs(b2));
    chaalBtn.classList.toggle("is-blind", !userSeen);
    chaal2Btn.classList.toggle("is-blind", !userSeen);
    seeBtn.hidden = !activeHand || userSeen || seats[2].packed || mode === "Pot Blind";
  }

  const TURN_TIMEOUT_MS = 15000;
  function startTurnTimer(idx, ms = TURN_TIMEOUT_MS) {
    stopTurnTimer();
    if (!activeHand || seats[idx]?.packed) return;
    const tUi = seatTimerEls[idx];
    if (!tUi) return;
    const seq = handEpoch;
    const startedAt = Date.now();
    let lastBeepSec = 6;
    if (idx === 2) playTpSfx("turn_start", 0.85, 80);
    const syncRing = () => {
      if (!alive || !activeHand || seq !== handEpoch || turnIdx !== idx) {
        stopTurnTimer();
        return;
      }
      const remMs = Math.max(0, ms - (Date.now() - startedAt));
      const pct = (remMs / ms) * 100;
      const secs = Math.max(0, Math.ceil(remMs / 1000));
      const warn = pct <= 40 && pct > 22;
      const danger = pct <= 22;
      tUi.ring.style.setProperty("--tp-p", pct.toFixed(1));
      tUi.ring.classList.toggle("is-warn", warn);
      tUi.ring.classList.toggle("is-danger", danger);
      tUi.sec.classList.toggle("is-warn", warn);
      tUi.sec.classList.toggle("is-danger", danger);
      tUi.sec.textContent = String(secs);
      tUi.sec.hidden = false;
      if (idx === 2 && secs >= 1 && secs < lastBeepSec) {
        if (secs <= 3) {
          lastBeepSec = secs;
          playTpSfx("timer_warning", 0.85, 250);
        } else if (secs <= 5) {
          lastBeepSec = secs;
          playTpSfx("timer_tick", 0.65, 250);
        }
      }
      if (remMs <= 0) {
        stopTurnTimer();
        playTpSfx("pack_fold", 0.78, 80);
        seats[idx].packed = true;
        seats[idx].timedOut = true;
        if (idx === 2) {
          seeBtn.hidden = true;
          updateControls();
        } else if (seatEls[idx]) {
          seatEls[idx].actionTxt.textContent = tr("Time Out");
          seatEls[idx].actionTxt.hidden = false;
        }
        advanceTurn();
      }
    };
    syncRing();
    turnInterval = setInterval(syncRing, 100);
  }

  function scheduleCurrentTurn() {
    if (!activeHand || seats[turnIdx]?.packed) return;
    startTurnTimer(turnIdx, TURN_TIMEOUT_MS);
    if (turnIdx !== 2) {
      const thinkMs = 980 + Math.floor(Math.random() * 680);
      after(() => runOppTurn(turnIdx), thinkMs);
    }
  }

  function advanceTurn() {
    stopTurnTimer();
    refreshTableUi();
    updateControls();
    const aliveList = activeSeats();
    if (aliveList.length <= 1) {
      finishHand(aliveList[0]?.idx ?? 2, false);
      return;
    }
    turnIdx = nextActiveIndex(turnIdx);
    refreshTableUi();
    updateControls();
    scheduleCurrentTurn();
  }

  function runOppTurn(idx) {
    if (!activeHand || turnIdx !== idx) return;
    stopTurnTimer();
    const s = seats[idx];
    const hand = evalTpHand(s.cards);
    const ui = seatEls[idx];
    if (!s.seen && mode !== "Pot Blind" && Math.random() < 0.42) {
      s.seen = true;
    }
    const rem = activeSeats().length;
    const stake = Math.round((s.seen ? roundUnit : Math.max(boot, roundUnit / 2)) * 100) / 100;
    if (rem === 2) {
      headToHeadChaals += 1;
      if (headToHeadChaals >= 3 && Math.random() < 0.34) {
        pot = Math.round((pot + stake) * 100) / 100;
        s.bal = Math.max(0, Math.round((s.bal - stake) * 100) / 100);
        s.betShown = stake;
        tossBetChip(idx, stake);
        playTpSfx("chip_place", 0.78, 70);
        ui.actionTxt.textContent = tr("Show");
        ui.actionTxt.hidden = false;
        finishHand(null, true);
        return;
      }
    }
    const packChance = rem > 2 ? (hand.cat <= 1 ? (pot > boot * 8 ? 0.42 : 0.22) : 0.08) : 0;
    if (rem > 2 && Math.random() < packChance) {
      playTpSfx("pack_fold", 0.62, 80);
      s.packed = true;
      s.timedOut = false;
      ui.actionTxt.hidden = true;
      advanceTurn();
      return;
    }
    const doubleUp = hand.cat >= 2 && Math.random() < 0.25;
    if (doubleUp) roundUnit = Math.min(boot * 8, Math.round(roundUnit * 2 * 100) / 100);
    const pay = Math.round((s.seen ? roundUnit : Math.max(boot, roundUnit / 2)) * 100) / 100;
    pot = Math.round((pot + pay) * 100) / 100;
    s.bal = Math.max(0, Math.round((s.bal - pay) * 100) / 100);
    s.betShown = pay;
    tossBetChip(idx, pay);
    playTpSfx("chip_place", 0.78, 70);
    ui.actionTxt.textContent = `${s.seen ? tr("Chaal") : tr("Blind")}`;
    ui.actionTxt.hidden = false;
    advanceTurn();
  }

  function showComparisonOverlay(sA, sB, aWins, titleLabel = "VS", onDone = null, winAmt = 0) {
    const evA = evalTpHand(sA.cards);
    const evB = evalTpHand(sB.cards);
    vsOverlay.replaceChildren();
    let settled = false;
    const finishOverlay = () => {
      if (settled) return;
      settled = true;
      vsOverlay.hidden = true;
      playTpSfx("popup_close", 0.72, 60);
      if (onDone) onDone();
    };
    playTpSfx("popup_open", 0.85, 60);
    if (titleLabel === "VS") playTpSfx("showdown", 0.95, 80);

    const panel = el("div", "tp-vs-panel");
    const ribbon = el("div", "tp-vs-ribbon");
    const titlePill = el("div", "tp-vs-title-pill");
    const titleTxt = titleLabel === "VS" ? tr("SHOWDOWN RESULT") : String(titleLabel).toUpperCase();
    titlePill.append(
      imgNode(tpLaurelSvg, "", "tp-vs-laurel"),
      el("span", "", titleTxt),
      imgNode(tpLaurelSvg, "", "tp-vs-laurel is-right")
    );
    ribbon.append(imgNode(tpCrownSpadeSvg, "", "tp-vs-crown-top"), titlePill);

    const closeBtn = button("✕", finishOverlay);
    closeBtn.className = "tp-vs-close";
    closeBtn.setAttribute("aria-label", tr("Close"));

    const cardSide = (s, ev, isWin) => {
      const d = el("div", "tp-vs-side");
      const playerRow = el("div", "tp-vs-player");
      const avWrap = el("div", "tp-vs-av-wrap");
      const avRing = el("div", "tp-vs-av-ring");
      if (s.isMe) {
        if (profile?.photo) {
          const av = el("span", "avatar-sprite tp-av-custom");
          applyAvatar(av);
          avRing.append(av);
        } else {
          avRing.append(imgNode("games/teen_patti/images/av_self.png", tr("You")));
        }
      } else {
        avRing.append(imgNode(s.av || "games/teen_patti/images/av_unknown.png", s.name));
      }
      if (isWin) avWrap.append(imgNode(tpMiniCrownSvg, "", "tp-vs-win-crown"));
      avWrap.append(avRing);
      const namePill = el("div", "tp-vs-name-pill", s.isMe ? tr("You") : s.name);
      playerRow.append(avWrap, namePill);

      const row = el("div", "tp-vs-cards");
      s.cards.forEach(c => {
        row.append(imgNode(tpCardFacePath(c.r, c.s), `${rankNames[c.r]} of ${suitNames[c.s]}`));
      });

      const badge = el("div", `tp-vs-badge ${isWin ? "is-win" : "is-lose"}`);
      if (isWin) {
        const winTxt = titleLabel === "VS" && winAmt > 0 ? `${tr("WIN")} +₹${fmtRs(winAmt)}` : tr("WIN");
        badge.append(
          imgNode(tpLaurelSvg, "", "tp-vs-laurel"),
          el("span", "", winTxt),
          imgNode(tpLaurelSvg, "", "tp-vs-laurel is-right")
        );
      } else {
        badge.append(el("span", "", tr("LOSE")));
      }
      d.append(playerRow, row, el("span", "tp-vs-cat", tr(ev.label)), badge);
      return d;
    };

    const vsCenter = el("div", "tp-vs-center");
    vsCenter.append(el("strong", "tp-vs-bolt", "VS"));
    const grid = el("div", "tp-vs-grid");
    grid.append(cardSide(sA, evA, aWins), vsCenter, cardSide(sB, evB, !aWins));
    panel.append(ribbon, closeBtn, grid);
    vsOverlay.append(panel);
    vsOverlay.hidden = false;
    after(finishOverlay, 2300);
  }

  function playerAction(type, mult = 1) {
    if (!activeHand || turnIdx !== 2 || seats[2].packed) return;
    stopTurnTimer();
    if (type === "pack") {
      playTpSfx("pack_fold", 0.9, 60);
      seats[2].packed = true;
      seats[2].timedOut = false;
      seeBtn.hidden = true;
      advanceTurn();
      return;
    }
    const remCount = activeSeats().length;
    const isSideShow = type === "show" && remCount > 2;
    const cost = myBetUnit(type === "show" ? 1 : mult);
    if (!isPractice && getCash() < cost) {
      openAddCashScreen(Math.ceil(cost), () => openTeenPattiTable({ mode, boot, minBuyin, isPractice }));
      return;
    }
    addCash(-cost);
    myRoundSpent = Math.round((myRoundSpent + cost) * 100) / 100;
    pot = Math.round((pot + cost) * 100) / 100;
    seats[2].betShown = cost;
    seats[2].timedOut = false;
    if (mult === 2) roundUnit = Math.min(boot * 8, Math.round(roundUnit * 2 * 100) / 100);
    tossBetChip(2, cost);
    playTpSfx("chip_place", 0.92, 40);

    if (isSideShow) {
      const prevIdx = prevActiveIndex(2);
      const target = seats[prevIdx];
      if (!target || !target.seen) {
        advanceTurn();
        return;
      }
      const cmp = compareHands(evalTpHand(seats[2].cards), evalTpHand(target.cards));
      const userWins = cmp > 0;
      activeHand = false;
      updateControls();
      showComparisonOverlay(seats[2], target, userWins, tr("Side Show"), () => {
        if (userWins) {
          target.packed = true;
          target.timedOut = false;
        } else {
          seats[2].packed = true;
          seats[2].timedOut = false;
          seeBtn.hidden = true;
        }
        activeHand = true;
        advanceTurn();
      });
      return;
    }

    if (type === "show") {
      finishHand(null, true);
    } else {
      advanceTurn();
    }
  }

  function finishHand(forcedWinnerIdx, isShowdown) {
    activeHand = false;
    stopTurnTimer();
    seeBtn.hidden = true;
    updateControls();

    const contenders = activeSeats();
    let winner = contenders[0] || seats[2];
    if (forcedWinnerIdx !== null && seats[forcedWinnerIdx]) {
      winner = seats[forcedWinnerIdx];
    } else {
      for (const s of contenders) {
        if (compareHands(evalTpHand(s.cards), evalTpHand(winner.cards)) > 0) winner = s;
      }
    }

    const wonAmount = pot;
    const announceWinner = () => {
      handEpoch++;
      winnerSeatIdx = winner.idx;
      flyTpChip(winner.idx, wonAmount, true);
      playTpSfx("chip_collect", 0.95, 60);
      if (winner.idx === 2) {
        addCash(wonAmount);
        playTpSfx("round_win", 0.96, 80);
        setTickerHtml(meEls.nm.textContent, tr("winning"), fmtRs(wonAmount), `in ${mode}`);
      } else {
        winner.bal = Math.round(((winner.bal || 0) + wonAmount) * 100) / 100;
        playTpSfx("round_lose", 0.88, 80);
        setTickerHtml(winner.name, tr("winning"), fmtRs(wonAmount), `in ${mode}`);
      }
      pot = 0;
      shownPot = 0;
      refreshTableUi();

      dealerZone.classList.add("is-hidden-win");
      ctrlBar.classList.add("is-winphase");
      const heroRow = el("div", "tp-win-hero-row");
      const avRing = el("div", "tp-win-av-ring");
      if (winner.isMe) {
        if (profile?.photo) {
          const av = el("span", "avatar-sprite tp-av-custom");
          applyAvatar(av);
          avRing.append(av);
        } else {
          avRing.append(imgNode("games/teen_patti/images/av_self.png", meEls.nm.textContent));
        }
      } else {
        avRing.append(imgNode(winner.av || "games/teen_patti/images/av_unknown.png", winner.name));
      }
      heroRow.append(
        el("div", "tp-win-halo"),
        imgNode(tpLaurelSvg, "", "tp-win-laurel-big"),
        avRing,
        imgNode(tpLaurelSvg, "", "tp-win-laurel-big is-right")
      );
      winStage.replaceChildren(
        el("div", "tp-win-headline", tr("WINNER")),
        heroRow,
        el("div", "tp-win-amt-pill", `+₹${fmtRs(wonAmount)}`)
      );
      winStage.hidden = false;

      const nextRing = el("span", "tp-next-ring");
      const nextSecBold = el("b", "", "3s...");
      const nextTxt = el("span", "tp-next-txt");
      nextTxt.append(document.createTextNode(`${tr("Next Round in")} `), nextSecBold);
      nextPill.replaceChildren(nextRing, nextTxt);
      nextPill.hidden = false;

      const winWaitMs = 2800;
      const winStartAt = Date.now();
      let playedNextChime = false;
      const tickNext = () => {
        if (!alive) return;
        const rem = Math.max(0, winWaitMs - (Date.now() - winStartAt));
        nextRing.style.setProperty("--tp-next-p", ((rem / winWaitMs) * 100).toFixed(1));
        nextSecBold.textContent = `${Math.max(1, Math.ceil(rem / 1000))}s...`;
        if (rem <= 320 && !playedNextChime) {
          playedNextChime = true;
          playTpSfx("next_round", 0.85, 80);
        }
      };
      tickNext();
      if (nextInterval) clearInterval(nextInterval);
      nextInterval = setInterval(tickNext, 80);
      after(() => {
        if (nextInterval) {
          clearInterval(nextInterval);
          nextInterval = null;
        }
        winStage.hidden = true;
        nextPill.hidden = true;
        dealerZone.classList.remove("is-hidden-win");
        ctrlBar.classList.remove("is-winphase");
        startHand();
      }, winWaitMs);
    };

    if (isShowdown) {
      const wasSeen = userSeen;
      if (!userSeen && !seats[2].packed) {
        userSeen = true;
        seats[2].seen = true;
      }
      revealMyCards(!wasSeen);
      const opp = contenders.find(s => !s.isMe) || seats.find(s => !s.isMe && s.cards.length);
      if (opp && !seats[2].packed) {
        showComparisonOverlay(seats[2], opp, winner.idx === 2, "VS", announceWinner, wonAmount);
        return;
      }
    }
    announceWinner();
  }

  function startHand() {
    clearAllTimers();
    handEpoch++;
    handCount++;
    headToHeadChaals = 0;
    if (handCount > 1) initSeats(true);
    felt.querySelectorAll(".tp-fly-anchor, .tp-fly-chip-wrap, .tp-chip-burst, .tp-pot-ripple").forEach(el => el.remove());
    vsOverlay.hidden = true;
    rewardOverlay.hidden = true;
    bannerNote.hidden = true;
    winStage.hidden = true;
    nextPill.hidden = true;
    dealerZone.classList.remove("is-hidden-win");
    ctrlBar.classList.remove("is-winphase");
    winnerSeatIdx = -1;
    activeHand = true;
    userSeen = false;
    myRoundSpent = 0;
    roundUnit = boot;
    pot = 0;
    shownPot = 0;
    dealerIdx = (dealerIdx + 1) % 5;
    deck = [];
    for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) deck.push({ r, s });
    deck = shuffle(deck);

    if (!isPractice && getCash() < boot) {
      addCash(Math.max(5, boot * 10));
    }

    seats.forEach((s, i) => {
      s.cards = deck.slice(i * 3, i * 3 + 3);
      s.seen = false;
      s.packed = false;
      s.timedOut = false;
      s.betShown = boot;
      pot = Math.round((pot + boot) * 100) / 100;
      if (s.isMe) {
        addCash(-boot);
        myRoundSpent = boot;
      } else {
        seatEls[i].actionTxt.hidden = true;
      }
    });
    myCardEls.forEach(im => {
      im.getAnimations?.().forEach(a => a.cancel());
      im.src = tpCardBackImg;
      im.alt = tr("Hidden card");
    });
    meEls.rankPill.hidden = true;
    meEls.rankPill.classList.remove("is-packed");
    seeBtn.hidden = mode === "Pot Blind";
    turnIdx = nextActiveIndex(dealerIdx);
    const firstSeq = handEpoch;
    const firstTurn = turnIdx;
    playTpSfx("chip_place", 0.85, 60);
    refreshTableUi();
    for (let step = 0; step < 5; step++) {
      tossBetChip((dealerIdx + 1 + step) % 5, boot, step * 70, 2);
    }
    animateDeal();
    updateControls();
    after(() => {
      if (activeHand && firstSeq === handEpoch && turnIdx === firstTurn && !turnInterval) {
        scheduleCurrentTurn();
      }
    }, 1250);
  }

  initSeats(false);
  startHand();
}

window.GameModules = window.GameModules || {};
window.GameModules["teen_patti"] = { slug: "teen_patti", name: "Teen Patti", open() { openTeenPattiLobby(); } };

"use strict";

function openJhandiMundaArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-jhandi-munda";
  inGameMusic = "games/jhandi_munda/audio/bgm.wav";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(false); } catch {}

  let alive = true;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };
  hubCleanup = () => {
    alive = false;
    while (timers.length) clearTimeout(timers.pop());
    while (intervals.length) clearInterval(intervals.pop());
    if (inGameMusic === "games/jhandi_munda/audio/bgm.wav") inGameMusic = false;
  };

  const playJmSfx = (vol = 0.7) => {
    if (!soundVolume || document.hidden) return;
    try {
      const a = new Audio("games/jhandi_munda/audio/sfx.wav");
      a.volume = Math.min(1, Math.max(0.05, (soundVolume / 100) * vol));
      a.play().catch(() => {});
    } catch {}
  };

  const fmtAmt = n => {
    const v = Math.round(Number(n) * 100) / 100;
    return Number.isInteger(v) ? v.toLocaleString("en-IN") : v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const ZONES = [
    { id: 0, name: "Chidi",   sym: "♧", img: "games/jhandi_munda/images/dice/die-01.png", gif: "games/jhandi_munda/images/dice/die-01.gif" },
    { id: 1, name: "Munda",   sym: "♛", img: "games/jhandi_munda/images/dice/die-02.png", gif: "games/jhandi_munda/images/dice/die-02.gif" },
    { id: 2, name: "Hukum",   sym: "♤", img: "games/jhandi_munda/images/dice/die-03.png", gif: "games/jhandi_munda/images/dice/die-03.gif" },
    { id: 3, name: "Eent",    sym: "♢", img: "games/jhandi_munda/images/dice/die-04.png", gif: "games/jhandi_munda/images/dice/die-04.gif" },
    { id: 4, name: "Jhandi",  sym: "⚑", img: "games/jhandi_munda/images/dice/die-05.png", gif: "games/jhandi_munda/images/dice/die-05.gif" },
    { id: 5, name: "Pan",     sym: "♡", img: "games/jhandi_munda/images/dice/die-06.png", gif: "games/jhandi_munda/images/dice/die-06.gif" },
  ];

  const BOT_ROSTER = [
    { name: "Piyaa",        av: "games/jhandi_munda/images/avatars/player-01.png", bal: 26696 },
    { name: "player_n66sj", av: "games/jhandi_munda/images/avatars/player-02.png", bal: 56052 },
    { name: "Mr. Dev",      av: "games/jhandi_munda/images/avatars/player-03.png", bal: 42713 },
    { name: "player_H1XAL", av: "games/jhandi_munda/images/avatars/player-04.png", bal: 32748 },
    { name: "player_s2675", av: "games/jhandi_munda/images/avatars/player-05.png", bal: 39464 },
    { name: "Rush_Meena",   av: "games/jhandi_munda/images/avatars/player-06.png", bal: 35638 },
    { name: "Aman_VIP",     av: "games/jhandi_munda/images/avatars/player-02.png", bal: 64120 },
    { name: "Neha_Queen",   av: "games/jhandi_munda/images/avatars/player-05.png", bal: 78540 },
    { name: "Raja_777",     av: "games/jhandi_munda/images/avatars/player-03.png", bal: 91200 },
    { name: "Karan_Pro",    av: "games/jhandi_munda/images/avatars/player-04.png", bal: 48300 },
  ];
  const sideBots = BOT_ROSTER.slice(0, 6).map(b => ({ ...b, bets: [0, 0, 0, 0, 0, 0], targets: [] }));

  const CHIPS = [10, 50, 100, 1000, 5000, 10000];
  let activeChip = 10;
  let phase = "betting";
  let countdown = 13;
  let onlineCount = 1078;
  let myBets = [0, 0, 0, 0, 0, 0];
  let poolBets = [78490, 54380, 47000, 69900, 82720, 40980];
  const zoneHist = [
    ["2", "X", "X", "X", "X", "X", "2"],
    ["3", "X", "X", "X", "2", "X", "X"],
    ["X", "2", "2", "2", "X", "2", "4"],
    ["X", "X", "X", "2", "X", "X", "2"],
    ["X", "2", "X", "2", "2", "2", "X"],
    ["X", "X", "2", "2", "X", "X", "X"],
  ];

  const imgEl = (src, cls = "") => {
    const im = document.createElement("img");
    im.src = src; im.alt = ""; im.draggable = false;
    if (cls) im.className = cls;
    return im;
  };

  const shell = el("section", "jm-shell");

  // Top Header
  const top = el("header", "jm-top");
  const topLeft = el("div", "jm-top-left");
  const backBtn = button("‹", () => { playJmSfx(0.8); closeHubScreen(); });
  backBtn.className = "jm-back";
  const stakePill = el("div", "jm-stake-pill");
  const stakeTxt = el("span", "");
  stakeTxt.append(el("b", "", "₹5"), el("small", "", "0.0%"));
  stakePill.append(el("span", "jm-stake-coin", "₹"), stakeTxt);
  topLeft.append(backBtn, stakePill);

  const dealerBar = el("div", "jm-dealer-bar");
  const clockEl = el("div", "jm-clock", "13");
  dealerBar.append(imgEl("games/jhandi_munda/images/dealer-host.png", "jm-dealer-img"), clockEl);

  const addBtn = button(`${tr("ADD")} ₹`, () => { playJmSfx(0.8); openAddCashScreen(500, openJhandiMundaArena); });
  addBtn.className = "jm-add-btn";
  top.append(topLeft, dealerBar, addBtn);

  // Body (Players + Emerald Board)
  const body = el("div", "jm-body");

  function buildPlayersCol(startIdx, cls) {
    const col = el("aside", `jm-players ${cls}`);
    const cards = [0, 1, 2].map(offset => {
      const idx = startIdx + offset;
      const b = sideBots[idx];
      const card = el("div", `jm-pcard${idx === 0 ? " is-winner" : idx === 3 ? " is-lucky" : ""}`);
      if (idx === 0) card.append(el("span", "jm-pribbon", "WINNER"));
      if (idx === 3) card.append(el("span", "jm-pribbon", "LUCKY"));
      const avWrap = el("div", "jm-pav-wrap");
      const avImg = imgEl(b.av);
      avWrap.append(avImg);
      const nm = el("b", "jm-pname", b.name);
      const bal = el("strong", "jm-pbal", `₹ ${b.bal.toLocaleString("en-IN")}`);
      card.append(avWrap, nm, bal);
      col.append(card);
      return { idx, card, avImg, nm, bal };
    });
    return { col, cards };
  }
  const leftCol = buildPlayersCol(0, "is-left");
  const rightCol = buildPlayersCol(3, "is-right");
  const seatDom = [...leftCol.cards, ...rightCol.cards];

  const boardWrap = el("div", "jm-board-wrap");
  const boardEl = el("section", "jm-board");
  const zoneNodes = ZONES.map(z => {
    const btn = button("", () => placeBet(z.id));
    btn.className = "jm-zone";
    const totEl = el("div", "jm-zone-tot", `0/${poolBets[z.id].toLocaleString("en-IN")}`);
    const symEl = el("div", "jm-zone-sym", z.sym);
    const dieImg = imgEl(z.img, "jm-zone-die");
    const chipsBox = el("div", "jm-zone-chips");
    const winBadge = el("div", "jm-win-badge");
    winBadge.hidden = true;
    winBadge.append(imgEl("games/jhandi_munda/images/components/win-x3.svg"));
    const histEl = el("div", "jm-zone-hist");
    btn.append(totEl, symEl, dieImg, chipsBox, winBadge, histEl);
    boardEl.append(btn);
    return { z, btn, totEl, dieImg, chipsBox, winBadge, histEl };
  });

  const rollTray = el("div", "jm-roll-tray");
  rollTray.hidden = true;
  const rollTitle = el("strong", "", tr("ROLLING 6 DICE..."));
  const rollDiceRow = el("div", "jm-roll-dice");
  rollTray.append(rollTitle, rollDiceRow);
  boardWrap.append(boardEl, rollTray);
  body.append(leftCol.col, boardWrap, rightCol.col);

  // Bottom Dock
  const dock = el("footer", "jm-dock");
  const dockLeft = el("div", "jm-dock-left");
  const onlineBtn = button("", () => showToast(`${tr("Online Players")}: ${onlineCount}`));
  onlineBtn.className = "jm-online";
  const onlineNum = el("b", "", String(onlineCount));
  onlineBtn.append(el("span", "", "👥"), onlineNum);

  const selfBox = el("div", "jm-self");
  const selfAv = imgEl(profile?.photo || "games/jhandi_munda/images/avatars/player-04.png", "jm-self-av");
  const selfMeta = el("div", "jm-self-meta");
  const selfBal = el("strong", "", `₹ ${fmtAmt(totalRs())}`);
  selfMeta.append(el("b", "", profile?.name || "Local Guest"), selfBal);
  selfBox.append(selfAv, selfMeta);
  dockLeft.append(onlineBtn, selfBox);

  const chipsBar = el("div", "jm-chips");
  const chipBtns = CHIPS.map(v => {
    const b = button("", () => {
      activeChip = v;
      playJmSfx(0.65);
      chipBtns.forEach(x => x.btn.classList.toggle("is-active", x.v === v));
    });
    b.className = "jm-chip-btn" + (v === activeChip ? " is-active" : "");
    b.append(imgEl(`games/jhandi_munda/images/chips/chip-${v}.svg`));
    chipsBar.append(b);
    return { v, btn: b };
  });
  dock.append(dockLeft, chipsBar);

  const toastEl = el("div", "jm-toast");
  toastEl.hidden = true;
  let toastTid = 0;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTid);
    toastTid = after(() => { toastEl.hidden = true; }, 2100);
  }

  shell.append(top, body, dock, toastEl);
  hubScreen.replaceChildren(shell);
  hubScreen.hidden = false;

  function floatJmCash(targetEl, amt) {
    if (!targetEl || amt <= 0) return;
    const pop = el("div", "jm-pop-cash", `+${Math.round(amt)}`);
    targetEl.append(pop);
    after(() => pop.remove(), 2000);
  }

  function renderZones() {
    zoneNodes.forEach((zn, i) => {
      zn.totEl.textContent = `${fmtAmt(myBets[i])}/${Math.round(poolBets[i]).toLocaleString("en-IN")}`;
      zn.histEl.replaceChildren(...zoneHist[i].slice(0, 7).map(t => el("i", t !== "X" ? "is-hit" : "", t)));
    });
    selfBal.textContent = `₹ ${fmtAmt(totalRs())}`;
    renderPoints();
  }

  function rotateJmPlayers() {
    const active = new Set(sideBots.map(b => b.name));
    const bench = shuffle(BOT_ROSTER.filter(r => !active.has(r.name)));
    let p = 0;
    const swapIdxs = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 2 + Math.floor(Math.random() * 2));
    for (const idx of swapIdxs) {
      const next = bench[p++];
      if (!next) continue;
      sideBots[idx].name = next.name;
      sideBots[idx].av = next.av;
      sideBots[idx].bal = 18000 + Math.floor(Math.random() * 68000);
      seatDom[idx].avImg.src = next.av;
      seatDom[idx].nm.textContent = next.name;
      seatDom[idx].bal.textContent = `₹ ${sideBots[idx].bal.toLocaleString("en-IN")}`;
      seatDom[idx].card.classList.remove("is-swapping");
      void seatDom[idx].card.offsetWidth;
      seatDom[idx].card.classList.add("is-swapping");
      after(() => seatDom[idx].card.classList.remove("is-swapping"), 420);
    }
  }

  function placeBet(zoneId) {
    if (phase !== "betting") { showToast(tr("Wait for next round")); return; }
    if (totalRs() < activeChip) { showToast(tr("Insufficient cash! Tap ADD.")); return; }
    wallet.cash = Math.round((wallet.cash - activeChip) * 100) / 100;
    saveWallet();
    myBets[zoneId] += activeChip;
    poolBets[zoneId] += activeChip;
    const ch = el("span", "jm-zone-chip", activeChip >= 1000 ? `${activeChip / 1000}K` : String(activeChip));
    zoneNodes[zoneId].chipsBox.append(ch);
    if (zoneNodes[zoneId].chipsBox.childElementCount > 8) zoneNodes[zoneId].chipsBox.firstChild.remove();
    playJmSfx(0.75);
    renderZones();
  }

  function rollDiceAndSettle() {
    if (phase !== "betting") return;
    phase = "rolling";
    clockEl.textContent = "0";
    clockEl.classList.remove("is-urg");

    // Animate 6 rolling dice GIFs inside tray
    rollTitle.textContent = tr("ROLLING 6 DICE...");
    rollDiceRow.replaceChildren(...Array.from({ length: 6 }, (_, i) => imgEl(ZONES[i].gif)));
    rollTray.hidden = false;
    playJmSfx(0.95);

    after(() => {
      if (!alive) return;
      phase = "result";
      const rolled = Array.from({ length: 6 }, () => Math.floor(Math.random() * 6));
      const counts = [0, 0, 0, 0, 0, 0];
      rolled.forEach(r => counts[r]++);
      rollTitle.textContent = tr("RESULT");
      rollDiceRow.replaceChildren(...rolled.map(r => imgEl(ZONES[r].img)));

      let myTotalWin = 0;
      zoneNodes.forEach((zn, i) => {
        const c = counts[i];
        const isWin = c >= 2;
        const mult = isWin ? c + 1 : 0;
        zn.btn.classList.toggle("is-win", isWin);
        zn.winBadge.hidden = !isWin;
        zoneHist[i].unshift(c >= 2 ? String(c) : "X");
        if (zoneHist[i].length > 8) zoneHist[i].pop();
        if (isWin && myBets[i] > 0) myTotalWin += myBets[i] * mult;
      });

      if (myTotalWin > 0) {
        wallet.cash = Math.round((wallet.cash + myTotalWin) * 100) / 100;
        saveWallet();
        floatJmCash(selfBox, myTotalWin);
        showToast(`${tr("YOU WIN")} +₹${fmtAmt(myTotalWin)}!`);
        playJmSfx(1.0);
      }

      // Only bots who backed winning zones earn +amount; non-winners get nothing
      sideBots.forEach((b, idx) => {
        let win = 0;
        for (let z = 0; z < 6; z++) {
          if (counts[z] >= 2 && b.bets[z] > 0) win += b.bets[z] * (counts[z] + 1);
        }
        if (win > 0) {
          b.bal += win;
          seatDom[idx].bal.textContent = `₹ ${b.bal.toLocaleString("en-IN")}`;
          floatJmCash(seatDom[idx].card, win);
        }
      });
      renderZones();

      after(() => {
        rollTray.hidden = true;
        startRound(true);
      }, 3100);
    }, 1500);
  }

  function startRound(doRotate = false) {
    phase = "betting";
    countdown = 13;
    myBets = [0, 0, 0, 0, 0, 0];
    poolBets = ZONES.map(() => 36000 + Math.floor(Math.random() * 48000));
    if (doRotate) rotateJmPlayers();
    sideBots.forEach(b => {
      b.bets = [0, 0, 0, 0, 0, 0];
      const opts = shuffle([0, 1, 2, 3, 4, 5]);
      b.targets = opts.slice(0, Math.random() < 0.65 ? 1 : 2);
    });
    zoneNodes.forEach(zn => {
      zn.btn.classList.remove("is-win");
      zn.winBadge.hidden = true;
      zn.chipsBox.replaceChildren();
    });
    clockEl.textContent = "13";
    clockEl.classList.remove("is-urg");
    renderZones();
  }

  every(() => {
    if (phase !== "betting") return;
    countdown--;
    if (countdown <= 0) {
      rollDiceAndSettle();
      return;
    }
    clockEl.textContent = String(countdown);
    clockEl.classList.toggle("is-urg", countdown <= 3);
    // Simulate seated bot bets on their chosen targets only
    const botIdx = Math.floor(Math.random() * sideBots.length);
    const b = sideBots[botIdx];
    const z = b.targets[Math.floor(Math.random() * b.targets.length)] ?? 0;
    const chip = [50, 100, 100, 500, 1000][Math.floor(Math.random() * 5)];
    if (b.bal >= chip) {
      b.bal -= chip;
      b.bets[z] += chip;
      poolBets[z] += chip;
      seatDom[botIdx].bal.textContent = `₹ ${b.bal.toLocaleString("en-IN")}`;
    }
    onlineCount = Math.max(920, Math.min(1340, onlineCount + Math.floor(Math.random() * 9) - 4));
    onlineNum.textContent = String(onlineCount);
    renderZones();
  }, 1000);

  startRound(false);
}

window.GameModules = window.GameModules || {};
window.GameModules["jhandi_munda"] = { slug: "jhandi_munda", name: "Jhandi Munda", open() { openJhandiMundaArena(); } };

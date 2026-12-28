"use strict";

function openLudoBetLobby() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-ludo-royal";
  inGameMusic = "none";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(true); } catch {}

  let stayPortrait = false;
  hubCleanup = () => {
    if (!stayPortrait) {
      try { window.CodexTts?.setPortrait?.(false); } catch {}
    }
  };

  const mkImg = (src, cls) => {
    const im = document.createElement("img");
    im.src = src;
    im.alt = "";
    im.draggable = false;
    if (cls) im.className = cls;
    return im;
  };
  const fmtAmt = n => {
    const v = Math.round(Number(n) * 100) / 100;
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.00$/, "").replace(/0$/, "");
  };

  const stakes = [
    { fee: 0,   label: "FREE", sub: "Practice Match", win: "Practice" },
    { fee: 10,  label: "₹10",  sub: "4 Players · 1 Winner", win: "Win ₹40" },
    { fee: 20,  label: "₹20",  sub: "4 Players · 1 Winner", win: "Win ₹80" },
    { fee: 50,  label: "₹50",  sub: "4 Players · 1 Winner", win: "Win ₹200", popular: true },
    { fee: 100, label: "₹100", sub: "4 Players · 1 Winner", win: "Win ₹400" },
    { fee: 500, label: "₹500", sub: "4 Players · 1 Winner", win: "Win ₹2,000" }
  ];
  let selectedFee = totalRs() >= 50 ? 50 : totalRs() >= 10 ? 10 : 0;

  const stage = el("div", "ld-stage");
  const wrap = el("div", "ld-lob-wrap");

  const top = el("div", "ld-lob-top");
  const backBtn = button("", closeHubScreen);
  backBtn.className = "ld-lob-ico";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkImg("games/ludo_royal/images/controls/back.png"));

  const logo = mkImg("games/ludo_royal/images/header/ludo_logo.png", "ld-lob-logo");

  const walBox = el("div", "ld-lob-wallet");
  const walVal = el("strong", "", `₹${fmtAmt(totalRs())}`);
  const addBtn = button(`+ ${tr("Add")}`, () => {
    stayPortrait = true;
    openAddCashScreen(500, openLudoBetLobby);
  });
  addBtn.className = "ld-lob-add";
  walBox.append(walVal, addBtn);
  top.append(backBtn, logo, walBox);

  const head = el("div", "ld-lob-head");
  head.append(
    el("h2", "", tr("Select Bet Amount")),
    el("p", "", tr("Choose entry fee to start Ludo Royale"))
  );

  const grid = el("div", "ld-lob-grid");
  const cardEls = stakes.map(st => {
    const card = button("", () => {
      playTone(520, soundVolume, 0.05);
      selectedFee = st.fee;
      syncBetUi();
    });
    card.className = `ld-bet-card${st.popular ? " is-popular" : ""}`;
    card.append(
      el("strong", "ld-bet-fee", st.label),
      el("span", "ld-bet-win", tr(st.win)),
      el("small", "ld-bet-sub", tr(st.sub))
    );
    grid.append(card);
    return [st, card];
  });

  const playWrap = el("div", "ld-lob-play-wrap");
  const playBtn = button("", () => {
    if (selectedFee > 0 && totalRs() < selectedFee) {
      playTone(180, soundVolume, 0.14);
      showLobToast(tr("Insufficient balance — tap + ADD."));
      return;
    }
    playTone(620, soundVolume, 0.06);
    stayPortrait = true;
    openLudoRoyaleArena(selectedFee, openLudoBetLobby);
  });
  playBtn.className = "ld-lob-play";
  playWrap.append(playBtn);

  const toast = el("div", "ld-toast");
  toast.hidden = true;
  function showLobToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    setTimeout(() => { toast.hidden = true; }, 2200);
  }

  function syncBetUi() {
    walVal.textContent = `₹${fmtAmt(totalRs())}`;
    for (const [st, card] of cardEls) {
      card.classList.toggle("is-selected", st.fee === selectedFee);
    }
    playBtn.textContent = selectedFee === 0
      ? tr("PLAY FREE")
      : `${tr("PLAY")} · ₹${selectedFee}`;
  }

  wrap.append(top, head, grid, playWrap);
  stage.append(wrap, toast);
  hubScreen.replaceChildren(stage);
  hubScreen.hidden = false;
  syncBetUi();
}

function openLudoRoyaleArena(selectedFee = 50, backFn = openLudoBetLobby) {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = backFn;
  hubScreen.className = "hub-ludo-royal";
  inGameMusic = "none";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(true); } catch {}

  let alive = true;
  let stayPortrait = false;
  const timers = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  hubCleanup = () => {
    alive = false;
    timers.forEach(clearTimeout);
    if (!stayPortrait && !hubBackHandler) {
      try { window.CodexTts?.setPortrait?.(false); } catch {}
    }
  };

  [
    "games/ludo_royal/audio/Dice_Roll.wav",
    "games/ludo_royal/audio/Pawn_Step.wav",
    "games/ludo_royal/audio/Winner.wav"
  ].forEach(preloadSfx);

  const mkImg = (src, cls) => {
    const im = document.createElement("img");
    im.src = src;
    im.alt = "";
    im.draggable = false;
    if (cls) im.className = cls;
    return im;
  };
  const fmtAmt = n => {
    const v = Math.round(Number(n) * 100) / 100;
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.00$/, "").replace(/0$/, "");
  };

  // True 15x15 standard Ludo grid coordinates (% of square board)
  const cellCenter = idx => +(((idx + 0.5) / 15) * 100).toFixed(2);
  const gx = Array.from({ length: 15 }, (_, i) => cellCenter(i));
  const gy = Array.from({ length: 15 }, (_, i) => cellCenter(i));

  // Standard 52-cell clockwise outer loop starting at Green Start (1, 6)
  const track = [
    [1, 6], [2, 6], [3, 6], [4, 6], [5, 6],
    [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0],
    [7, 0],
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
    [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6],
    [14, 7],
    [14, 8], [13, 8], [12, 8], [11, 8], [10, 8], [9, 8],
    [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14],
    [7, 14],
    [6, 14], [6, 13], [6, 12], [6, 11], [6, 10], [6, 9],
    [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    [0, 7], [0, 6]
  ];
  const safeTracks = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

  const colorCfg = {
    green: {
      start: 0,
      yard: [[1.75, 1.75], [4.25, 1.75], [1.75, 4.25], [4.25, 4.25]].map(([x, y]) => [+(x / 15 * 100).toFixed(2), +(y / 15 * 100).toFixed(2)]),
      home: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
      finish: [+(6.45 / 15 * 100).toFixed(2), 50]
    },
    yellow: {
      start: 13,
      yard: [[10.75, 1.75], [13.25, 1.75], [10.75, 4.25], [13.25, 4.25]].map(([x, y]) => [+(x / 15 * 100).toFixed(2), +(y / 15 * 100).toFixed(2)]),
      home: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
      finish: [50, +(6.45 / 15 * 100).toFixed(2)]
    },
    blue: {
      start: 26,
      yard: [[10.75, 10.75], [13.25, 10.75], [10.75, 13.25], [13.25, 13.25]].map(([x, y]) => [+(x / 15 * 100).toFixed(2), +(y / 15 * 100).toFixed(2)]),
      home: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
      finish: [+(8.55 / 15 * 100).toFixed(2), 50]
    },
    red: {
      start: 39,
      yard: [[1.75, 10.75], [4.25, 10.75], [1.75, 13.25], [4.25, 13.25]].map(([x, y]) => [+(x / 15 * 100).toFixed(2), +(y / 15 * 100).toFixed(2)]),
      home: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
      finish: [50, +(8.55 / 15 * 100).toFixed(2)]
    }
  };

  const botPool = [
    { name: "Imran",      av: "games/ludo_royal/images/players/imran/avatar.png" },
    { name: "Ammy",       av: "games/ludo_royal/images/players/ammy/avatar.png" },
    { name: "Manya",      av: "games/ludo_royal/images/players/manya/avatar.png" },
    { name: "Rajesh",     av: "games/ludo_royal/images/players/rajesh/avatar.png" },
    { name: "Karan_VIP",  avIdx: 2 },
    { name: "Simran_K",   avIdx: 10 },
    { name: "Arjun_88",   avIdx: 8 },
    { name: "Priya_Luck", av: "games/ludo_royal/images/players/avatar_2.png" },
    { name: "Mr Lalit",   av: "games/ludo_royal/images/players/avatar_3.png" },
    { name: "S.G.K",      avIdx: 1 },
    { name: "Ram Prasad", av: "games/ludo_royal/images/players/av_ram_prasad.png" },
    { name: "Rahul_R",    av: "games/ludo_royal/images/players/av_rahul_rathod.png" },
    { name: "Vikram_Pro", avIdx: 4 },
    { name: "Ananya_77",  avIdx: 3 }
  ];
  const randBal = () => 620 + Math.floor(Math.random() * 1950);

  const turnOrder = ["blue", "red", "green", "yellow"]; // clockwise starting with Human (blue)
  const pipMaps = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  let seats = {};
  let pawns = [];
  let turnIdx = 0;
  let diceValue = 5;
  let phase = "roll"; // roll | rolling | pick | moving | over
  let movableIds = new Set();
  let potAmount = 200;
  let entryFee = 50;

  const stage = el("div", "ld-stage");

  const backBtn = button("", () => {
    stayPortrait = Boolean(backFn);
    closeHubScreen();
  });
  backBtn.className = "ld-img-btn ld-back-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkImg("games/ludo_royal/images/controls/back.png"));

  const logoWrap = el("div", "ld-logo");
  logoWrap.append(mkImg("games/ludo_royal/images/header/ludo_logo.png"));

  const setBtn = button("", openLdSettings);
  setBtn.className = "ld-img-btn ld-set-btn";
  setBtn.setAttribute("aria-label", tr("Settings"));
  setBtn.append(mkImg("games/ludo_royal/images/controls/settings.png"));

  const amtPanel = el("div", "ld-amount-panel");
  const amtVal = el("strong", "ld-amount-val", "200");
  amtPanel.append(mkImg("games/ludo_royal/images/header/amount_panel.png"), amtVal);

  // 4 Player Seats
  const seatEls = Object.fromEntries(["green", "yellow", "red", "blue"].map(color => {
    const box = el("div", `ld-seat is-${color}`);
    const avWrap = el("div", "ld-seat-av");
    const avImg = mkImg("", "");
    const avSpr = el("span", "avatar-sprite");
    avWrap.append(avImg, avSpr);
    const plate = el("div", "ld-seat-plate");
    const nm = el("strong", "ld-seat-name", "");
    const bal = el("span", "ld-seat-bal", "");
    plate.append(nm, bal);
    box.append(avWrap, plate);
    stage.append(box);
    return [color, { box, avImg, avSpr, nm, bal }];
  }));

  // True 15x15 Ludo Board using Ludo_Royal_Assets homes & tiles + Pawns Layer
  const boardWrap = el("div", "ld-board-wrap");
  const boardGrid = el("div", "ld-board-grid");
  const homeAreas = [
    ["green", 1, 1],
    ["yellow", 10, 1],
    ["red", 1, 10],
    ["blue", 10, 10]
  ];
  for (const [color, gc, gr] of homeAreas) {
    const hb = el("div", "ld-home-box");
    hb.style.gridColumn = `${gc} / span 6`;
    hb.style.gridRow = `${gr} / span 6`;
    hb.append(mkImg(`games/ludo_royal/images/board/homes/${color}.png`));
    boardGrid.append(hb);
  }
  const finBox = el("div", "ld-finish-box");
  finBox.style.gridColumn = "7 / span 3";
  finBox.style.gridRow = "7 / span 3";
  finBox.append(mkImg("games/ludo_royal/images/board/tiles/finish.png"));
  boardGrid.append(finBox);

  const coloredTiles = new Map();
  for (const [c, r] of colorCfg.green.home) coloredTiles.set(`${c},${r}`, "green");
  for (const [c, r] of colorCfg.yellow.home) coloredTiles.set(`${c},${r}`, "yellow");
  for (const [c, r] of colorCfg.blue.home) coloredTiles.set(`${c},${r}`, "blue");
  for (const [c, r] of colorCfg.red.home) coloredTiles.set(`${c},${r}`, "red");
  coloredTiles.set("1,6", "star_green");
  coloredTiles.set("8,1", "star_yellow");
  coloredTiles.set("13,8", "star_blue");
  coloredTiles.set("6,13", "star_red");
  const neutralStars = new Set(["6,2", "12,6", "8,12", "2,8"]);

  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      const inYard = (c < 6 || c > 8) && (r < 6 || r > 8);
      const inFinish = c >= 6 && c <= 8 && r >= 6 && r <= 8;
      if (inYard || inFinish) continue;
      const key = `${c},${r}`;
      const cell = el("div", "ld-tile-cell");
      cell.style.gridColumn = String(c + 1);
      cell.style.gridRow = String(r + 1);
      const tileName = coloredTiles.get(key) || "neutral";
      cell.append(mkImg(`games/ludo_royal/images/board/tiles/${tileName}.png`));
      if (neutralStars.has(key)) {
        cell.append(el("span", "ld-tile-star", "★"));
      }
      boardGrid.append(cell);
    }
  }
  boardWrap.append(boardGrid);
  const pawnsLayer = el("div", "ld-pawns-layer");
  boardWrap.append(pawnsLayer);

  const pawnEls = {};
  for (const color of ["green", "yellow", "red", "blue"]) {
    for (let i = 1; i <= 4; i++) {
      const id = `${color}_${i}`;
      const btn = button("", () => onPawnClick(id));
      btn.className = "ld-pawn";
      btn.append(mkImg(`games/ludo_royal/images/pawns/${id}.png`));
      pawnsLayer.append(btn);
      pawnEls[id] = btn;
    }
  }

  // Dice Platform + Interactive Die + ROLL Button
  const dicePlat = el("div", "ld-dice-platform");
  dicePlat.append(mkImg("games/ludo_royal/images/controls/dice_platform.png"));

  const dieBtn = button("", () => {
    if (turnOrder[turnIdx] === "blue" && phase === "roll") triggerRoll();
  });
  dieBtn.className = "ld-die-btn";
  dieBtn.setAttribute("aria-label", tr("Roll"));
  const pipEls = Array.from({ length: 9 }, () => {
    const p = el("span", "ld-pip");
    dieBtn.append(p);
    return p;
  });

  const rollBtn = button("", () => {
    if (turnOrder[turnIdx] === "blue" && phase === "roll") triggerRoll();
  });
  rollBtn.className = "ld-img-btn ld-roll-btn";
  rollBtn.setAttribute("aria-label", tr("Roll"));
  rollBtn.append(mkImg("games/ludo_royal/images/controls/roll.png"));

  // Quick Emoji & Chat Buttons
  const emojiTray = el("div", "ld-quick-tray is-left");
  emojiTray.hidden = true;
  for (const em of ["😄", "🔥", "😎", "👏", "😱", "🎉"]) {
    const b = button(em, () => {
      emojiTray.hidden = true;
      popSeatBubble("blue", em);
    });
    b.className = "ld-quick-chip";
    emojiTray.append(b);
  }

  const msgTray = el("div", "ld-quick-tray is-right");
  msgTray.hidden = true;
  for (const txt of ["Good luck!", "Nice move!", "Hurry up!", "Oops!", "GG!"]) {
    const b = button(tr(txt), () => {
      msgTray.hidden = true;
      popSeatBubble("blue", tr(txt));
    });
    b.className = "ld-quick-chip";
    msgTray.append(b);
  }

  const emojiBtn = button("", () => {
    msgTray.hidden = true;
    emojiTray.hidden = !emojiTray.hidden;
  });
  emojiBtn.className = "ld-img-btn ld-emoji-btn";
  emojiBtn.setAttribute("aria-label", "Emoji");
  emojiBtn.append(mkImg("games/ludo_royal/images/controls/emoji.png"));

  const msgBtn = button("", () => {
    emojiTray.hidden = true;
    msgTray.hidden = !msgTray.hidden;
  });
  msgBtn.className = "ld-img-btn ld-msg-btn";
  msgBtn.setAttribute("aria-label", tr("Chat"));
  msgBtn.append(mkImg("games/ludo_royal/images/controls/message.png"));

  const toast = el("div", "ld-toast");
  toast.hidden = true;
  function showToast(msg, ms = 2200) {
    toast.textContent = msg;
    toast.hidden = false;
    after(() => { toast.hidden = true; }, ms);
  }

  function popSeatBubble(color, text) {
    const ui = seatEls[color];
    if (!ui) return;
    const old = ui.box.querySelector(".ld-seat-bubble");
    if (old) old.remove();
    const bub = el("div", "ld-seat-bubble", text);
    ui.box.append(bub);
    after(() => bub.remove(), 2100);
  }

  function renderDie(val) {
    const on = new Set(pipMaps[val] || pipMaps[5]);
    pipEls.forEach((p, idx) => p.classList.toggle("is-off", !on.has(idx)));
  }

  function pawnCoords(p) {
    const cfg = colorCfg[p.color];
    if (p.progress < 0) return cfg.yard[p.num - 1];
    if (p.progress <= 50) {
      const [col, row] = track[(cfg.start + p.progress) % 52];
      return [gx[col], gy[row]];
    }
    if (p.progress <= 55) {
      const [col, row] = cfg.home[p.progress - 51];
      return [gx[col], gy[row]];
    }
    return cfg.finish;
  }

  function tileKey(p) {
    const cfg = colorCfg[p.color];
    if (p.progress < 0) return `y_${p.color}_${p.num}`;
    if (p.progress <= 50) return `t_${(cfg.start + p.progress) % 52}`;
    if (p.progress <= 55) return `h_${p.color}_${p.progress}`;
    return `f_${p.color}`;
  }

  function renderPawns() {
    const groups = {};
    for (const p of pawns) {
      const k = tileKey(p);
      (groups[k] ??= []).push(p);
    }
    for (const p of pawns) {
      const elP = pawnEls[p.id];
      const [bx, by] = pawnCoords(p);
      const grp = groups[tileKey(p)];
      let ox = 0;
      let oy = 0;
      const stacked = grp.length > 1 && p.progress >= 0;
      if (stacked) {
        const idx = grp.indexOf(p);
        const angle = (idx / grp.length) * Math.PI * 2;
        ox = Math.cos(angle) * 1.35;
        oy = Math.sin(angle) * 1.35;
      }
      elP.style.left = `${bx + ox}%`;
      elP.style.top = `${by + oy}%`;
      elP.classList.toggle("is-stacked", stacked);
      elP.classList.toggle("is-movable", movableIds.has(p.id));
      elP.classList.toggle("is-home-done", p.progress === 56);
      elP.disabled = !movableIds.has(p.id);
    }
  }

  function renderSeats() {
    const activeColor = turnOrder[turnIdx];
    for (const color of ["green", "yellow", "red", "blue"]) {
      const s = seats[color];
      const ui = seatEls[color];
      ui.box.classList.toggle("is-turn", phase !== "over" && color === activeColor);
      ui.nm.textContent = s.name;
      const balAmt = s.isMe ? totalRs() : s.bal;
      ui.bal.textContent = `Rs ${fmtAmt(balAmt)}`;
      if (s.av) {
        ui.avImg.src = s.av;
        ui.avImg.hidden = false;
        ui.avSpr.hidden = true;
      } else {
        ui.avImg.hidden = true;
        ui.avSpr.hidden = false;
        applyAvatar(ui.avSpr, { avatarIndex: s.avIdx ?? 0 });
      }
    }
    amtVal.textContent = potAmount > 0 ? String(potAmount) : "FREE";
  }

  function syncControls() {
    const isMyRoll = turnOrder[turnIdx] === "blue" && phase === "roll";
    rollBtn.disabled = !isMyRoll;
    dieBtn.disabled = !isMyRoll;
    dieBtn.classList.toggle("is-turn", isMyRoll);
    dieBtn.classList.toggle("is-rolling", phase === "rolling");
  }

  function getMovablePawns(color, roll) {
    return pawns.filter(p => {
      if (p.color !== color || p.progress >= 56) return false;
      if (p.progress < 0) return roll === 6;
      return p.progress + roll <= 56;
    });
  }

  function advanceTurn(bonus) {
    if (!alive || phase === "over") return;
    movableIds.clear();
    if (!bonus) turnIdx = (turnIdx + 1) % turnOrder.length;
    phase = "roll";
    renderSeats();
    renderPawns();
    syncControls();
    const cur = turnOrder[turnIdx];
    if (cur !== "blue") {
      after(triggerRoll, 650);
    }
  }

  function pickAiPawn(list, roll) {
    let best = list[0];
    let bestScore = -1e9;
    for (const p of list) {
      let sc = 0;
      const next = p.progress < 0 ? 0 : p.progress + roll;
      if (next === 56) sc += 1000;
      if (p.progress < 0) sc += 320;
      if (next <= 50) {
        const gIdx = (colorCfg[p.color].start + next) % 52;
        const canCut = !safeTracks.has(gIdx) && pawns.some(o => o.color !== p.color && o.progress >= 0 && o.progress <= 50 && ((colorCfg[o.color].start + o.progress) % 52) === gIdx);
        if (canCut) sc += 750;
        if (safeTracks.has(gIdx)) sc += 140;
      }
      sc += next * 2 + Math.random() * 15;
      if (sc > bestScore) { bestScore = sc; best = p; }
    }
    return best;
  }

  function executeMove(pawn) {
    if (!alive || phase === "over") return;
    phase = "moving";
    movableIds.clear();
    syncControls();

    const wasSix = diceValue === 6;
    const totalSteps = pawn.progress < 0 ? 1 : diceValue;
    let done = 0;

    function hop() {
      if (!alive || phase === "over") return;
      pawn.progress = pawn.progress < 0 ? 0 : pawn.progress + 1;
      playSfxFile("games/ludo_royal/audio/Pawn_Step.wav", 0.35);
      renderPawns();
      done++;
      if (done < totalSteps) {
        after(hop, 145);
        return;
      }

      let captured = false;
      if (pawn.progress >= 0 && pawn.progress <= 50) {
        const gIdx = (colorCfg[pawn.color].start + pawn.progress) % 52;
        if (!safeTracks.has(gIdx)) {
          for (const other of pawns) {
            if (other.color !== pawn.color && other.progress >= 0 && other.progress <= 50) {
              const oIdx = (colorCfg[other.color].start + other.progress) % 52;
              if (oIdx === gIdx) {
                other.progress = -1;
                captured = true;
              }
            }
          }
          if (captured) {
            playTone(230, soundVolume, 0.14);
            renderPawns();
            popSeatBubble(pawn.color, "💥");
          }
        }
      }

      const reachedHome = pawn.progress === 56;
      const allHome = pawns.filter(x => x.color === pawn.color).every(x => x.progress === 56);
      if (allHome) {
        phase = "over";
        playSfxFile("games/ludo_royal/audio/Winner.wav", 0.5);
        if (pawn.color === "blue" && potAmount > 0) {
          wallet.cash = Math.round((wallet.cash + potAmount) * 100) / 100;
          saveWallet();
          renderPoints();
          playCoinDrop();
        } else if (potAmount > 0) {
          seats[pawn.color].bal += potAmount;
        }
        renderSeats();
        syncControls();
        const winnerName = seats[pawn.color].name;
        showToast(`${winnerName} ${tr("YOU WIN")}!${pawn.color === "blue" && potAmount > 0 ? ` +₹${potAmount}` : ""}`, 3200);
        after(startMatch, 3400);
        return;
      }

      advanceTurn(wasSix || captured || reachedHome);
    }

    hop();
  }

  function onPawnClick(id) {
    if (phase !== "pick" || !movableIds.has(id)) return;
    const p = pawns.find(x => x.id === id);
    if (p) executeMove(p);
  }

  function triggerRoll() {
    if (!alive || phase !== "roll") return;
    phase = "rolling";
    syncControls();
    playSfxFile("games/ludo_royal/audio/Dice_Roll.wav", 0.4);

    let forcedDie = null;
    const curColorNow = turnOrder[turnIdx];
    const fetchP = (curColorNow === "blue" && window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function")
      ? window.CodexAPI.fetchNextOutcome("ludo_royal", true, Number(entryFee) || 0).then(ctrl => {
          if (ctrl && ctrl.mode === "custom" && ctrl.custom_value != null) {
            const n = parseInt(String(ctrl.custom_value).replace(/[^0-9]/g, ""), 10);
            if (n >= 1 && n <= 6) forcedDie = n;
          } else if (ctrl && ctrl.mode === "force_lose") {
            forcedDie = Math.random() < 0.65 ? 1 : 2;
          } else if (ctrl && ctrl.mode === "force_win") {
            forcedDie = Math.random() < 0.55 ? 6 : 5;
          }
        }).catch(() => {})
      : Promise.resolve();

    let ticks = 0;
    const spin = async () => {
      if (!alive || phase !== "rolling") return;
      ticks++;
      renderDie(1 + Math.floor(Math.random() * 6));
      if (ticks < 6) {
        after(spin, 65);
        return;
      }
      await fetchP;
      if (!alive || phase !== "rolling") return;
      diceValue = forcedDie !== null ? forcedDie : (1 + Math.floor(Math.random() * 6));
      renderDie(diceValue);
      const curColor = turnOrder[turnIdx];
      const moves = getMovablePawns(curColor, diceValue);
      if (!moves.length) {
        phase = "moving";
        syncControls();
        after(() => advanceTurn(false), 480);
        return;
      }
      if (curColor === "blue") {
        if (moves.length === 1) {
          after(() => executeMove(moves[0]), 260);
        } else {
          phase = "pick";
          movableIds = new Set(moves.map(m => m.id));
          renderPawns();
          syncControls();
        }
      } else {
        const chosen = pickAiPawn(moves, diceValue);
        after(() => executeMove(chosen), 380);
      }
    };
    spin();
  }

  function startMatch() {
    if (!alive) return;
    const aiPick = [...botPool].sort(() => Math.random() - 0.5).slice(0, 3);
    if (selectedFee > 0 && totalRs() >= selectedFee) {
      entryFee = selectedFee;
      potAmount = selectedFee * 4;
      wallet.cash = Math.max(0, Math.round((wallet.cash - entryFee) * 100) / 100);
      saveWallet();
      renderPoints();
    } else if (selectedFee > 0) {
      stayPortrait = true;
      openLudoBetLobby();
      return;
    } else {
      entryFee = 0;
      potAmount = 0;
    }

    seats = {
      green:  { ...aiPick[0], bal: Math.max(0, randBal() - entryFee), isMe: false },
      yellow: { ...aiPick[1], bal: Math.max(0, randBal() - entryFee), isMe: false },
      red:    { ...aiPick[2], bal: Math.max(0, randBal() - entryFee), isMe: false },
      blue:   { name: profile?.name || tr("You"), avIdx: profile?.avatarIndex ?? 0, av: profile?.photo || "", isMe: true }
    };
    pawns = [];
    for (const color of ["green", "yellow", "red", "blue"]) {
      for (let i = 1; i <= 4; i++) {
        pawns.push({ id: `${color}_${i}`, color, num: i, progress: -1 });
      }
    }
    turnIdx = 0; // Human (blue) starts
    diceValue = 5;
    phase = "roll";
    movableIds.clear();
    renderDie(diceValue);
    renderSeats();
    renderPawns();
    syncControls();
  }

  function openLdSettings() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("Settings")), cx);
    const wrap = el("div", "ra-settings-body");
    const row = el("div", "ra-set-row");
    row.append(el("strong", "", `🔊 ${tr("Sound")}`));
    const grp = el("div", "ra-set-btns");
    const bOn = button(tr("On"), () => { soundVolume = 45; store("codexmaster-sound", 45); bOn.classList.add("active"); bOff.classList.remove("active"); });
    const bOff = button(tr("Off"), () => { soundVolume = 0; store("codexmaster-sound", 0); bOff.classList.add("active"); bOn.classList.remove("active"); });
    bOn.classList.toggle("active", soundVolume > 0);
    bOff.classList.toggle("active", soundVolume <= 0);
    grp.append(bOn, bOff);
    row.append(grp);
    const bBet = button(tr("Change Bet"), () => { p.close(); stayPortrait = true; openLudoBetLobby(); });
    const bExit = button(tr("Return to lobby"), () => { p.close(); stayPortrait = false; hubBackHandler = null; closeHubScreen(); });
    wrap.append(row, bBet, bExit);
    p.append(h, wrap);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  stage.append(
    backBtn, logoWrap, setBtn, amtPanel,
    boardWrap, dicePlat, dieBtn, rollBtn,
    emojiBtn, msgBtn, emojiTray, msgTray, toast
  );
  hubScreen.replaceChildren(stage);
  hubScreen.hidden = false;
  startMatch();
}

"use strict";

function openJhandiMundaArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-jhandimunda";
  inGameMusic = "games/jhandi_munda/audio/bgm.wav";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(false); } catch {}

  const B = {
    board: "games/jhandi_munda/images/components/board-panel.svg",
    dealer: "games/jhandi_munda/images/dealer-host.png",
    seats: [
      "games/jhandi_munda/images/avatars/player-01.png",
      "games/jhandi_munda/images/avatars/player-02.png",
      "games/jhandi_munda/images/avatars/player-03.png",
      "games/jhandi_munda/images/avatars/player-04.png",
      "games/jhandi_munda/images/avatars/player-05.png",
      "games/jhandi_munda/images/avatars/player-06.png",
    ],
    chips: {
      "10": "games/jhandi_munda/images/chips/chip-10.svg",
      "50": "games/jhandi_munda/images/chips/chip-50.svg",
      "100": "games/jhandi_munda/images/chips/chip-100.svg",
      "1000": "games/jhandi_munda/images/chips/chip-1000.svg",
      "5000": "games/jhandi_munda/images/chips/chip-5000.svg",
      "10000": "games/jhandi_munda/images/chips/chip-10000.svg",
    },
    back: "games/jhandi_munda/images/components/icon-back.svg",
    chat: "games/jhandi_munda/images/components/icon-chat.svg",
    chart: "games/jhandi_munda/images/components/icon-chart.svg",
    star: "games/jhandi_munda/images/components/icon-star.svg",
    spark: "games/jhandi_munda/images/components/icon-spark.svg",
    crown: "games/jhandi_munda/images/components/icon-crown.svg",
  };

  let lastSfxAt = 0;
  function playJmAudio(kind, volScale = 0.7, cooldown = 40) {
    if (!soundVolume || document.hidden) return;
    const now = Date.now();
    if (now - lastSfxAt < cooldown) return;
    lastSfxAt = now;
    const map = {
      chip: "games/roulette_vip/audio/rr_sfx_chip_place.wav",
      select: "games/roulette_vip/audio/rr_sfx_chip_select.wav",
      tick: "games/roulette_vip/audio/rr_sfx_tick.wav",
      warn: "games/roulette_vip/audio/rr_sfx_warn.wav",
      spin: "games/roulette_vip/audio/rr_sfx_wheel_spin.wav",
      drop: "games/roulette_vip/audio/rr_sfx_ball_drop.wav",
      win: "games/roulette_vip/audio/rr_sfx_big_win.wav",
      start: "games/roulette_vip/audio/rr_sfx_round_start.wav",
      sfx: "games/jhandi_munda/audio/sfx.wav",
    };
    const src = map[kind] || map.sfx;
    try {
      const a = new Audio(src);
      a.volume = Math.min(1, Math.max(0.05, (soundVolume / 100) * volScale));
      a.play().catch(() => {});
    } catch {}
  }

  // Pre-render ultra-realistic 3D rounded-bevel ceramic/ivory casino dice sprites once
  const REAL_3D_DICE = (() => {
    const roundPoly = (ctx, pts, r) => {
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[(i - 1 + pts.length) % pts.length];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        const v1x = p0[0] - p1[0], v1y = p0[1] - p1[1];
        const v2x = p2[0] - p1[0], v2y = p2[1] - p1[1];
        const l1 = Math.hypot(v1x, v1y) || 1, l2 = Math.hypot(v2x, v2y) || 1;
        const rr = Math.min(r, l1 * 0.42, l2 * 0.42);
        const ax = p1[0] + (v1x / l1) * rr, ay = p1[1] + (v1y / l1) * rr;
        const bx = p1[0] + (v2x / l2) * rr, by = p1[1] + (v2y / l2) * rr;
        if (i === 0) ctx.moveTo(ax, ay); else ctx.lineTo(ax, ay);
        ctx.quadraticCurveTo(p1[0], p1[1], bx, by);
      }
      ctx.closePath();
    };

    const drawSymbol = (ctx, symIdx) => {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      if (symIdx === 0) {
        // Crown (Crimson + Gold)
        ctx.fillStyle = "#b91c1c"; ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-16, 10); ctx.lineTo(-19, -7); ctx.lineTo(-8, 1); ctx.lineTo(0, -14);
        ctx.lineTo(8, 1); ctx.lineTo(19, -7); ctx.lineTo(16, 10); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(-15, 11.5, 30, 3.5);
        [[-19, -9], [0, -16], [19, -9]].forEach(([x, y]) => {
          ctx.beginPath(); ctx.arc(x, y, 2.3, 0, Math.PI * 2); ctx.fillStyle = "#ef4444"; ctx.fill();
        });
      } else if (symIdx === 1) {
        // Flower (5 Crimson Petals + Gold Center)
        ctx.fillStyle = "#dc2626"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1.8;
        for (let k = 0; k < 5; k++) {
          const a = k * (Math.PI * 2 / 5) - Math.PI / 2;
          ctx.beginPath(); ctx.arc(Math.cos(a) * 10, Math.sin(a) * 10, 7.5, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = "#facc15"; ctx.fill();
      } else if (symIdx === 2) {
        // Emerald Leaf Branch
        ctx.strokeStyle = "#b45309"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-13, 14); ctx.quadraticCurveTo(-1, 2, 14, -14); ctx.stroke();
        ctx.fillStyle = "#15803d"; ctx.strokeStyle = "#eab308"; ctx.lineWidth = 1.3;
        [[-8, 8, -0.9], [-2, 1, -0.9], [5, -6, -0.9], [-4, 9, 0.5], [3, 2, 0.5], [10, -5, 0.5]].forEach(([x, y, rot]) => {
          ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
          ctx.beginPath(); ctx.ellipse(0, -5, 3.6, 6.8, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke(); ctx.restore();
        });
      } else if (symIdx === 3) {
        // Spade (Emerald + Gold)
        ctx.fillStyle = "#15803d"; ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.bezierCurveTo(-11, -7, -18, 0, -18, 7);
        ctx.arc(-9, 7, 9, Math.PI, 0, true);
        ctx.arc(9, 7, 9, Math.PI, 0, true);
        ctx.bezierCurveTo(18, 0, 11, -7, 0, -17);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#d97706";
        ctx.beginPath(); ctx.moveTo(-2, 8); ctx.lineTo(-5, 17); ctx.lineTo(5, 17); ctx.lineTo(2, 8); ctx.fill();
      } else if (symIdx === 4) {
        // Fleur-de-lis (Crimson + Gold)
        ctx.fillStyle = "#b91c1c"; ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(7, -6, 3, 4); ctx.lineTo(-3, 4); ctx.quadraticCurveTo(-7, -6, 0, -18); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-3, 3); ctx.bezierCurveTo(-14, -6, -20, 4, -13, 10); ctx.lineTo(-4, 6); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(3, 3); ctx.bezierCurveTo(14, -6, 20, 4, 13, 10); ctx.lineTo(4, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f59e0b"; ctx.fillRect(-10, 4, 20, 3.5);
        ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.moveTo(-3, 7); ctx.lineTo(0, 17); ctx.lineTo(3, 7); ctx.fill();
      } else {
        // Flag (Pennant Banner Crimson + Gold)
        ctx.strokeStyle = "#d97706"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-12, 16); ctx.lineTo(-12, -16); ctx.stroke();
        ctx.fillStyle = "#dc2626"; ctx.strokeStyle = "#eab308"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-11, -15); ctx.lineTo(15, -7); ctx.lineTo(5, 0); ctx.lineTo(15, 7); ctx.lineTo(-11, 8); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    };

    const renderDie = (topSym, leftSym, rightSym, tiltDeg = 0) => {
      const c = document.createElement("canvas");
      c.width = 160; c.height = 160;
      const ctx = c.getContext?.("2d");
      if (!ctx) return `games/jhandi_munda/images/dice/die-0${(topSym % 6) + 1}.png`;
      ctx.save();
      ctx.translate(80, 80);
      ctx.rotate((tiltDeg * Math.PI) / 180);
      ctx.translate(-80, -80);

      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath(); ctx.ellipse(82, 142, 46, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const topP = [[80, 13], [141, 46], [80, 79], [19, 46]];
      const leftP = [[19, 46], [80, 79], [80, 143], [19, 110]];
      const rightP = [[80, 79], [141, 46], [141, 110], [80, 143]];
      const outerP = [[80, 12], [142, 45], [142, 111], [80, 144], [18, 111], [18, 45]];

      roundPoly(ctx, outerP, 13);
      const rimG = ctx.createLinearGradient(18, 12, 142, 144);
      rimG.addColorStop(0, "#ffffff"); rimG.addColorStop(0.45, "#e2e8f0"); rimG.addColorStop(1, "#64748b");
      ctx.fillStyle = rimG; ctx.fill();

      roundPoly(ctx, topP, 9);
      const topG = ctx.createRadialGradient(66, 36, 4, 80, 46, 56);
      topG.addColorStop(0, "#ffffff"); topG.addColorStop(0.7, "#f8fafc"); topG.addColorStop(1, "#e2e8f0");
      ctx.fillStyle = topG; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1.4; ctx.stroke();

      roundPoly(ctx, leftP, 9);
      const leftG = ctx.createLinearGradient(19, 46, 80, 143);
      leftG.addColorStop(0, "#f1f5f9"); leftG.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = leftG; ctx.fill();

      roundPoly(ctx, rightP, 9);
      const rightG = ctx.createLinearGradient(80, 79, 141, 143);
      rightG.addColorStop(0, "#cbd5e1"); rightG.addColorStop(1, "#94a3b8");
      ctx.fillStyle = rightG; ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.92)";
      ctx.lineWidth = 2.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(26, 49); ctx.lineTo(80, 79); ctx.lineTo(134, 49); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(80, 79); ctx.lineTo(80, 136); ctx.stroke();

      ctx.save(); ctx.translate(80, 46); ctx.scale(1.05, 0.58); ctx.rotate(-Math.PI / 4); drawSymbol(ctx, topSym); ctx.restore();
      ctx.save(); ctx.translate(49, 95); ctx.transform(0.86, 0.48, 0, 0.92, 0, 0); ctx.scale(0.68, 0.68); drawSymbol(ctx, leftSym); ctx.restore();
      ctx.save(); ctx.translate(111, 95); ctx.transform(0.86, -0.48, 0, 0.92, 0, 0); ctx.scale(0.68, 0.68); drawSymbol(ctx, rightSym); ctx.restore();

      ctx.restore();
      return c.toDataURL?.("image/png") || `games/jhandi_munda/images/dice/die-0${(topSym % 6) + 1}.png`;
    };

    const settled = [0, 1, 2, 3, 4, 5].map(s => renderDie(s, (s + 1) % 6, (s + 2) % 6, 0));
    const tumbles = [0, 1, 2, 3, 4, 5].map(s => renderDie((s + 3) % 6, (s + 5) % 6, s, (s - 2.5) * 14));
    return { settled, tumbles };
  })();

  const JM_BOXES = [
    { id: "crown",  name: "Crown",        sym: "♛", hist: ["2","X","X","X","X","X","X","X","X","X"] },
    { id: "flower", name: "Flower",       sym: "✿", hist: ["3","X","X","X","X","X","X","X","X","X"] },
    { id: "leaf",   name: "Leaf",         sym: "♣", hist: ["X","2","2","2","X","X","2","4","X","X"] },
    { id: "spade",  name: "Spade",        sym: "♠", hist: ["X","X","X","X","2","X","X","X","2","X"] },
    { id: "fleur",  name: "Fleur-de-lis", sym: "⚜", hist: ["X","2","X","X","2","2","2","2","X","X"] },
    { id: "flag",   name: "Flag",         sym: "⚑", hist: ["X","X","2","2","X","X","X","X","X","X"] },
  ];
  const JM_CHIPS = [
    { val: 10,    lbl: "10",    img: B.chips["10"] },
    { val: 50,    lbl: "50",    img: B.chips["50"] },
    { val: 100,   lbl: "100",   img: B.chips["100"] },
    { val: 1000,  lbl: "1000",  img: B.chips["1000"] },
    { val: 5000,  lbl: "5000",  img: B.chips["5000"] },
    { val: 10000, lbl: "10000", img: B.chips["10000"] },
  ];

  const PLAYER_NAMES = [
    "Piyaar", "player_H1X4L", "player_sZo7S", "player_o6GgJ", "Push.Meena", "Mr. Dev",
    "Aarav_99", "Riya_Queen", "Vikram_X", "Neha_Star", "Kabir_777", "Zoya_Khan",
    "Rohan_King", "Ananya_VIP", "Surya_Pro", "Kiran_007", "Meera_Roy", "Dev_Boss",
    "Tanya_91", "Arjun_Ace", "Simran_K", "Manish_G", "Pooja_M", "Nikhil_R"
  ];
  let nameCursor = 0;
  function buildSeatRoster(initial = false) {
    const avOrder = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
    const luckyIdx = 3 + Math.floor(Math.random() * 3);
    return [0, 1, 2, 3, 4, 5].map(i => {
      const nm = PLAYER_NAMES[(nameCursor + i) % PLAYER_NAMES.length];
      const bal = initial
        ? [267462, 33648, 41664, 60752, 39838, 50713][i]
        : (14500 + Math.floor(Math.random() * 285000));
      const badge = i === 0 ? "WINNER" : (i === luckyIdx ? "LUCKY" : "");
      return {
        side: i < 3 ? "left" : "right",
        name: nm,
        bal,
        badge,
        av: B.seats[avOrder[i]],
        bets: [0, 0, 0, 0, 0, 0],
        targets: shuffle([0, 1, 2, 3, 4, 5]).slice(0, Math.random() < 0.6 ? 1 : 2),
      };
    });
  }
  let seatRoster = buildSeatRoster(true);

  const chipSrcFor = amt => { for (let i = JM_CHIPS.length - 1; i >= 0; i--) if (amt >= JM_CHIPS[i].val) return JM_CHIPS[i].img; return JM_CHIPS[0].img; };
  const imgEl = (src, alt = "", cls = "") => { const im = document.createElement("img"); im.src = src; im.alt = alt; im.draggable = false; if (cls) im.className = cls; return im; };
  const fmtInt = n => Math.round(Number(n) || 0).toLocaleString("en-US");
  const fmtMoney = n => { const v = Math.round((Number(n) || 0) * 100) / 100; return v % 1 === 0 ? v.toLocaleString("en-US") : v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  let alive = true, selectedChip = 10, phase = "betting", countdown = 14, crowdCount = 1078, hotIdx = 2;
  let myBets = [0,0,0,0,0,0], totalBets = [0,0,0,0,0,0], lastRoundBets = [0,0,0,0,0,0], boxChipNodes = [[],[],[],[],[],[]];
  const timers = [], intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };

  const shell = el("section", "jm-shell");
  const topBar = el("header", "jm-topbar");
  const topLeft = el("div", "jm-top-left");
  const backBtn = button("", closeHubScreen); backBtn.className = "jm-round-btn"; backBtn.append(imgEl(B.back, "<"));
  const infoBtn = button("i", openRulesModal); infoBtn.className = "jm-round-btn";
  const bonusPill = button("", () => showToast(tr("Cashback Bonus: 0.0%"))); bonusPill.className = "jm-bonus-pill";
  bonusPill.innerHTML = `<span>🎲</span><span class="jm-bonus-txt"><strong>₹5</strong><small>0.0%</small></span>`;
  topLeft.append(backBtn, infoBtn, bonusPill);

  const dealerStage = el("div", "jm-dealer-stage");
  const timerBadge = el("div", "jm-timer-badge"); const timerNumEl = el("strong", "", "14"); timerBadge.append(timerNumEl);
  const dealerBust = el("div", "jm-dealer-bust"); dealerBust.append(imgEl(B.dealer, "Dealer", "jm-dealer-img"));
  const diceCupEl = el("div", "jm-dice-cup"); diceCupEl.innerHTML = `<div class="jm-cup-rim"></div><div class="jm-cup-body"></div><div class="jm-cup-base"></div>`;
  dealerStage.append(timerBadge, dealerBust, diceCupEl);

  const topRight = el("div", "jm-top-right");
  const addCashBtn = button("", () => openAddCashScreen(500, openJhandiMundaArena)); addCashBtn.className = "jm-add-pill";
  addCashBtn.innerHTML = `<span class="jm-add-coin">₹</span><span class="jm-add-txt"><strong>ADD</strong><small>Codex Club</small></span>`;
  const menuBtn = button("≡", () => { soundVolume = soundVolume ? 0 : 80; musicVolume = musicVolume ? 0 : 80; store("codexmaster-sound", soundVolume); store("codexmaster-music", musicVolume); syncMusic(); showToast(soundVolume ? "Sound ON" : "Muted"); });
  menuBtn.className = "jm-round-btn";
  topRight.append(addCashBtn, menuBtn);
  topBar.append(topLeft, dealerStage, topRight);

  const arena = el("div", "jm-arena");
  const leftCol = el("div", "jm-seats-col is-left"), rightCol = el("div", "jm-seats-col is-right");
  const THROWABLES = ["🌹", "🔫", "🍻", "🍅", "💋"];
  const seatWidgets = seatRoster.map(s => {
    const card = el("div", "jm-seat");
    const tag = el("div", "jm-seat-tag");
    const avWrap = button("", () => throwGift(playerAv, avWrap, THROWABLES[Math.floor(Math.random() * THROWABLES.length)]));
    avWrap.className = "jm-seat-av-btn";
    const avImg = imgEl(s.av, s.name, "jm-seat-av");
    avWrap.append(avImg);
    const nameEl = el("div", "jm-seat-name", s.name);
    const balEl = el("div", "jm-seat-bal", `₹ ${fmtInt(s.bal)}`);
    const winFloat = el("div", "jm-seat-win-float", ""); winFloat.hidden = true;
    card.append(tag, avWrap, nameEl, balEl, winFloat);
    (s.side === "left" ? leftCol : rightCol).append(card);
    return { data: s, card, tag, avWrap, avImg, nameEl, balEl, winFloat };
  });

  function applySeatWidgets(roster, animateSwap = false) {
    seatWidgets.forEach((sw, i) => {
      const s = roster[i];
      sw.data = s;
      if (animateSwap) sw.card.classList.add("is-swapping");
      after(() => {
        sw.avImg.src = s.av;
        sw.nameEl.textContent = s.name;
        sw.balEl.textContent = `₹ ${fmtInt(s.bal)}`;
        sw.tag.className = "jm-seat-tag" + (s.badge === "LUCKY" ? " is-lucky" : "");
        if (s.badge === "WINNER") sw.tag.replaceChildren(imgEl(B.crown, ""), el("span", "", "WINNER"));
        else if (s.badge) sw.tag.textContent = s.badge;
        else sw.tag.replaceChildren();
        sw.tag.hidden = !s.badge;
        sw.card.classList.remove("is-swapping");
      }, animateSwap ? 160 + i * 35 : 0);
    });
  }
  applySeatWidgets(seatRoster, false);

  const boardFrame = el("div", "jm-board-frame");
  boardFrame.append(imgEl(B.board, "Board", "jm-board-bg"));
  const boardGrid = el("div", "jm-board-grid");
  const boxWidgets = JM_BOXES.map((sym, idx) => {
    const cell = el("div", "jm-box");
    const counterEl = el("div", "jm-box-counter", "0/0");
    const hotStar = el("div", "jm-hot-star"); hotStar.append(imgEl(B.star, "★")); hotStar.hidden = idx !== hotIdx;
    const chipsLayer = el("div", "jm-box-chips"), diceLayer = el("div", "jm-box-dice");
    const winBanner = el("div", "jm-win-banner"); winBanner.hidden = true;
    const histStrip = el("div", "jm-box-hist");
    cell.append(counterEl, hotStar, chipsLayer, diceLayer, winBanner, histStrip);
    cell.addEventListener("click", () => placeUserBet(idx));
    boardGrid.append(cell);
    return { sym, cell, counterEl, hotStar, chipsLayer, diceLayer, winBanner, histStrip };
  });
  const betStopsBanner = el("div", "jm-bet-stops"); betStopsBanner.hidden = true; betStopsBanner.innerHTML = `<span>${tr("Bet Stops")}</span>`;
  boardGrid.append(betStopsBanner); boardFrame.append(boardGrid);
  arena.append(leftCol, boardFrame, rightCol);

  const footer = el("footer", "jm-footer"), footLeft = el("div", "jm-foot-left");
  const chatBtn = button("", () => showToast(tr("Table chat ready!"))); chatBtn.className = "jm-icon-circle"; chatBtn.append(imgEl(B.chat, "Chat"));
  const crowdBtn = button("", () => showToast(`${fmtInt(crowdCount)} players online`)); crowdBtn.className = "jm-crowd-btn";
  const crowdNumEl = el("span", "", String(crowdCount)); crowdBtn.append(el("span", "", "👥"), crowdNumEl);
  const playerBox = el("div", "jm-player-box");
  const playerAv = imgEl(profile?.photo || B.seats[0], "Player", "jm-player-av");
  const playerMeta = el("div", "jm-player-meta");
  const playerBalEl = el("span", "jm-player-bal", `₹ ${fmtMoney(totalRs())}`); playerBalEl.id = "jm-wallet-bal";
  playerMeta.append(el("strong", "", profile?.name || "Local Guest"), playerBalEl);
  playerBox.append(playerAv, playerMeta); footLeft.append(chatBtn, crowdBtn, playerBox);

  const chipsDock = el("div", "jm-chips-dock");
  const chipBtns = JM_CHIPS.map(ch => {
    const b = button("", () => { selectedChip = ch.val; chipBtns.forEach(({ btn, val }) => btn.classList.toggle("is-selected", val === ch.val)); playJmAudio("select", 0.9, 25); });
    b.className = "jm-chip-btn" + (ch.val === selectedChip ? " is-selected" : ""); b.append(imgEl(ch.img, ch.lbl)); chipsDock.append(b);
    return { btn: b, val: ch.val };
  });
  const footRight = el("div", "jm-foot-left");
  const repeatBtn = button("", repeatPreviousBets); repeatBtn.className = "jm-repeat-btn"; repeatBtn.innerHTML = `<span>↻</span><span>${tr("Repeat")}</span>`;
  const chartBtn = button("", openRulesModal); chartBtn.className = "jm-icon-circle"; chartBtn.append(imgEl(B.chart, "Stats"));
  footRight.append(repeatBtn, chartBtn);
  footer.append(footLeft, chipsDock, footRight);

  const flyLayer = el("div", "jm-fly-layer"), toastEl = el("div", "jm-toast", ""); toastEl.hidden = true;
  shell.append(topBar, arena, footer, flyLayer, toastEl);
  hubScreen.replaceChildren(shell); hubScreen.hidden = false;

  let cachedCenters = null;
  function getCenters() {
    if (cachedCenters) return cachedCenters;
    const boxes = boxWidgets.map(bw => {
      const r = bw.cell.getBoundingClientRect();
      return { x: r.left + r.width * 0.68, y: r.top + r.height * 0.50 };
    });
    const seats = seatWidgets.map(sw => {
      const r = sw.avWrap.getBoundingClientRect();
      return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
    });
    const cr = crowdBtn.getBoundingClientRect();
    const pr = playerAv.getBoundingClientRect();
    const cup = diceCupEl.getBoundingClientRect();
    cachedCenters = {
      boxes, seats,
      crowd: { x: cr.left + cr.width * 0.5, y: cr.top + cr.height * 0.5 },
      player: { x: pr.left + pr.width * 0.5, y: pr.top + pr.height * 0.5 },
      cup: { x: cup.left + cup.width * 0.5, y: cup.top + cup.height * 0.5 },
    };
    return cachedCenters;
  }
  const onResize = () => { cachedCenters = null; };
  window.addEventListener("resize", onResize);

  function showToast(msg) { toastEl.textContent = msg; toastEl.hidden = false; after(() => { if (toastEl.textContent === msg) toastEl.hidden = true; }, 1600); }
  function renderBoxHistories() {
    boxWidgets.forEach((bw, idx) => {
      bw.hotStar.hidden = idx !== hotIdx;
      bw.histStrip.replaceChildren(...bw.sym.hist.slice(-10).map(tok => el("span", `jm-h-slot ${tok !== "X" ? "is-win" : "is-loss"}`, tok)));
    });
  }
  function syncCounters() {
    boxWidgets.forEach((bw, idx) => { bw.counterEl.textContent = `${fmtInt(myBets[idx])}/${fmtInt(totalBets[idx])}`; });
    playerBalEl.textContent = `₹ ${fmtMoney(totalRs())}`;
    repeatBtn.disabled = phase !== "betting" || !lastRoundBets.some(v => v > 0);
    renderPoints();
  }
  function addChipToBox(idx, amt) {
    const bw = boxWidgets[idx]; if (!bw) return;
    const stack = boxChipNodes[idx];
    const chip = imgEl(chipSrcFor(amt), "", "jm-placed-chip");
    const rx = ((Math.random() - 0.5) * 32).toFixed(1);
    const ry = ((Math.random() - 0.5) * 24).toFixed(1);
    const rot = Math.round((Math.random() - 0.5) * 28);
    chip.style.transform = `translate3d(${rx}px,${ry}px,0) rotate(${rot}deg)`;
    bw.chipsLayer.append(chip);
    stack.push(chip);
    if (stack.length > 10) stack.shift()?.remove();
  }
  function flyChipPts(p0, p1, src) {
    if (!p0 || !p1 || flyLayer.children.length > 14) return;
    const sx = p0.x - 12, sy = p0.y - 12;
    const ex = p1.x + (Math.random() - 0.5) * 22 - 12, ey = p1.y + (Math.random() - 0.5) * 18 - 12;
    const tok = imgEl(src, "", "jm-fly-chip");
    flyLayer.append(tok);
    const anim = tok.animate([
      { transform: `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) scale(.85)`, opacity: 0.95 },
      { transform: `translate3d(${ex.toFixed(1)}px,${ey.toFixed(1)}px,0) scale(1)`, opacity: 0.35 }
    ], { duration: 310, easing: "cubic-bezier(.22,.85,.36,1)", fill: "forwards" });
    if (anim) anim.onfinish = () => tok.remove();
    else tok.remove();
  }
  function burstCupSparks(pt) {
    for (let i = 0; i < 10; i++) {
      const sp = el("div", "jm-cup-spark");
      flyLayer.append(sp);
      const ang = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 26 + Math.random() * 34;
      const ex = pt.x + Math.cos(ang) * dist;
      const ey = pt.y + Math.sin(ang) * dist;
      const anim = sp.animate([
        { transform: `translate3d(${pt.x}px,${pt.y}px,0) scale(1.1)`, opacity: 1 },
        { transform: `translate3d(${ex.toFixed(1)}px,${ey.toFixed(1)}px,0) scale(0.2)`, opacity: 0 }
      ], { duration: 420, easing: "ease-out", fill: "forwards" });
      if (anim) anim.onfinish = () => sp.remove();
      else sp.remove();
    }
  }
  function throwGift(fromEl, toEl, emoji) {
    const fr = fromEl?.getBoundingClientRect?.(), trRect = toEl?.getBoundingClientRect?.();
    if (!fr?.width || !trRect?.width) return;
    const sx = fr.left + fr.width * 0.5 - 14, sy = fr.top + fr.height * 0.5 - 14;
    const ex = trRect.left + trRect.width * 0.5 - 14, ey = trRect.top + trRect.height * 0.5 - 14;
    const gift = el("div", "jm-gift-proj", emoji); flyLayer.append(gift);
    const anim = gift.animate([
      { transform: `translate3d(${sx}px,${sy}px,0) scale(.75)` },
      { transform: `translate3d(${(sx+ex)*0.5}px,${Math.min(sy,ey)-30}px,0) scale(1.2) rotate(16deg)`, offset: 0.5 },
      { transform: `translate3d(${ex}px,${ey}px,0) scale(1.3)` }
    ], { duration: 480, easing: "cubic-bezier(.22,.85,.36,1)", fill: "forwards" });
    if (anim) anim.onfinish = () => gift.remove();
    else gift.remove();
  }
  function placeUserBet(idx) {
    if (phase !== "betting") { showToast(tr("Bet Stops — wait for next round")); return; }
    if (totalRs() < selectedChip) { showToast(tr("Insufficient cash!")); return; }
    wallet.cash = Math.round((wallet.cash - selectedChip) * 100) / 100;
    myBets[idx] += selectedChip; totalBets[idx] += selectedChip; saveWallet();
    const c = getCenters();
    flyChipPts(c.player, c.boxes[idx], chipSrcFor(selectedChip));
    addChipToBox(idx, selectedChip); playJmAudio("chip", 0.9, 25); syncCounters();
  }
  function repeatPreviousBets() {
    if (phase !== "betting") return;
    const sumPrev = lastRoundBets.reduce((a, b) => a + b, 0);
    if (sumPrev <= 0 || totalRs() < sumPrev) { if (sumPrev > 0) showToast(tr("Insufficient cash!")); return; }
    wallet.cash = Math.round((wallet.cash - sumPrev) * 100) / 100; saveWallet();
    const c = getCenters();
    lastRoundBets.forEach((amt, idx) => {
      if (amt > 0) { myBets[idx] += amt; totalBets[idx] += amt; addChipToBox(idx, amt); flyChipPts(c.player, c.boxes[idx], chipSrcFor(amt)); }
    });
    playJmAudio("chip", 0.95, 30); syncCounters();
  }
  async function rollAndSettleRound() {
    if (phase !== "betting") return;
    phase = "rolling"; lastRoundBets = [...myBets]; syncCounters();
    betStopsBanner.hidden = false; betStopsBanner.style.animation = "none"; void betStopsBanner.offsetWidth; betStopsBanner.style.animation = "";
    playJmAudio("warn", 0.85, 50); after(() => { betStopsBanner.hidden = true; }, 1300);

    let forcedJmSym = null;
    let forcedJmCnt = 3;
    let forcedJmLose = false;
    const jmBetAmt = myBets.reduce((a, b) => a + (Number(b) || 0), 0);
    const hasMyBet = jmBetAmt > 0;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("jhandi_munda", hasMyBet, jmBetAmt);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value != null) {
          const parts = String(ctrl.custom_value).trim().toLowerCase().split(":");
          const tok = parts[0].trim();
          const mapIdx = { crown: 0, "1": 0, flower: 1, "2": 1, leaf: 2, club: 2, "3": 2, spade: 3, "4": 3, fleur: 4, diamond: 4, "5": 4, flag: 5, "6": 5 };
          if (Object.prototype.hasOwnProperty.call(mapIdx, tok)) {
            forcedJmSym = mapIdx[tok];
            const c = parts[1] ? parseInt(parts[1], 10) : 3;
            forcedJmCnt = Math.max(1, Math.min(6, Number.isFinite(c) ? c : 3));
          }
        } else if (hasMyBet && ctrl && ctrl.mode === "force_lose") {
          forcedJmLose = true;
        } else if (hasMyBet && ctrl && ctrl.mode === "force_win") {
          let bestIdx = 0;
          myBets.forEach((v, i) => { if (v > myBets[bestIdx]) bestIdx = i; });
          forcedJmSym = bestIdx;
          forcedJmCnt = 3;
        }
      } catch {}
    }
    if (!alive) return;

    after(() => {
      diceCupEl.classList.add("is-shaking");
      playJmAudio("spin", 0.9, 50);
    }, 420);

    after(() => {
      diceCupEl.classList.remove("is-shaking");
      playJmAudio("drop", 0.95, 50);
      const c = getCenters();
      burstCupSparks(c.cup);

      let rolled = Array.from({ length: 6 }, () => Math.floor(Math.random() * 6));
      if (forcedJmLose) {
        const safe = [0, 1, 2, 3, 4, 5].filter(i => !(myBets[i] > 0));
        if (safe.length) {
          rolled = Array.from({ length: 6 }, () => safe[Math.floor(Math.random() * safe.length)]);
        }
      } else if (forcedJmSym !== null) {
        rolled = [];
        for (let i = 0; i < forcedJmCnt; i++) rolled.push(forcedJmSym);
        while (rolled.length < 6) {
          const r = Math.floor(Math.random() * 6);
          if (r !== forcedJmSym || forcedJmCnt >= 6) rolled.push(r);
        }
        rolled.sort(() => Math.random() - 0.5);
      }
      const counts = [0,0,0,0,0,0]; rolled.forEach(s => counts[s]++);

      rolled.forEach((symIdx, dOrder) => {
        const bw = boxWidgets[symIdx];
        const wrap = el("div", "jm-die-wrap");
        const dieImg = imgEl(REAL_3D_DICE.tumbles[dOrder % 6], JM_BOXES[symIdx].name, "jm-kit-die");
        wrap.append(dieImg);
        bw.diceLayer.append(wrap);

        const target = c.boxes[symIdx];
        const dx = c.cup.x - (target.x - 36);
        const dy = c.cup.y - target.y;
        const delay = dOrder * 55;

        after(() => { dieImg.src = REAL_3D_DICE.tumbles[(dOrder + 2) % 6]; }, delay + 110);
        after(() => { dieImg.src = REAL_3D_DICE.tumbles[(dOrder + 4) % 6]; }, delay + 230);
        after(() => {
          dieImg.src = REAL_3D_DICE.settled[symIdx];
          const ripple = el("div", "jm-die-ripple");
          wrap.append(ripple);
          after(() => ripple.remove(), 580);
        }, delay + 360);

        wrap.animate([
          { transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(0.32) rotate(-260deg)`, opacity: 0.25 },
          { transform: `translate3d(${(dx * 0.26).toFixed(1)}px,${(dy * 0.26 - 30).toFixed(1)}px,0) scale(1.18) rotate(32deg)`, opacity: 1, offset: 0.52 },
          { transform: "translate3d(0,0,0) scale(1.04) rotate(0deg)", opacity: 1, offset: 0.72 },
          { transform: "translate3d(0,-10px,0) scale(0.98) rotate(-4deg)", opacity: 1, offset: 0.86 },
          { transform: "translate3d(0,0,0) scale(1) rotate(0deg)", opacity: 1 }
        ], { duration: 640, delay, easing: "cubic-bezier(.22,.85,.34,1)", fill: "backwards" });
      });

      after(() => {
        phase = "payout"; let myTotalWin = 0, maxC = 0;
        counts.forEach((cnt, idx) => {
          const bw = boxWidgets[idx];
          if (cnt >= 2) {
            if (cnt > maxC) { maxC = cnt; hotIdx = idx; }
            bw.cell.classList.add("is-winner-box");
            bw.winBanner.replaceChildren(imgEl(B.spark, ""), el("span", "", `WIN x${cnt}`), imgEl(B.spark, ""));
            bw.winBanner.hidden = false;
            bw.sym.hist.push(String(cnt));
            if (myBets[idx] > 0) myTotalWin += myBets[idx] * cnt;
          } else {
            bw.sym.hist.push("X");
            while (boxChipNodes[idx].length) boxChipNodes[idx].pop()?.remove();
          }
          if (bw.sym.hist.length > 16) bw.sym.hist = bw.sym.hist.slice(-16);
        });
        renderBoxHistories();

        // Only bots who backed winning boxes earn +amount; non-winners get nothing
        seatWidgets.forEach((sw, sIdx) => {
          let wAmt = 0;
          for (let bIdx = 0; bIdx < 6; bIdx++) {
            if (counts[bIdx] >= 2 && sw.data.bets[bIdx] > 0) {
              wAmt += Math.round(sw.data.bets[bIdx] * counts[bIdx]);
            }
          }
          if (wAmt > 0) {
            sw.data.bal += wAmt; sw.balEl.textContent = `₹ ${fmtInt(sw.data.bal)}`;
            sw.winFloat.textContent = `+${wAmt}`; sw.winFloat.hidden = false;
            for (let k = 0; k < 2; k++) after(() => flyChipPts(c.boxes[hotIdx], c.seats[sIdx], B.chips["100"]), k * 80);
            after(() => { sw.winFloat.hidden = true; }, 2200);
          }
        });
        if (Math.random() > 0.35) after(() => throwGift(seatWidgets[Math.floor(Math.random()*3)].avWrap, seatWidgets[3+Math.floor(Math.random()*3)].avWrap, THROWABLES[Math.floor(Math.random()*THROWABLES.length)]), 1300);
        if (myTotalWin > 0) {
          wallet.cash = Math.round((wallet.cash + myTotalWin) * 100) / 100; saveWallet(); playJmAudio("win", 1.0, 80); showToast(`YOU WIN ₹${fmtMoney(myTotalWin)}!`);
          for (let k = 0; k < 4; k++) after(() => flyChipPts(c.boxes[hotIdx], c.player, B.chips["1000"]), k * 75);
        } else playJmAudio("sfx", 0.75, 80);
        syncCounters();

        after(() => {
          nameCursor = (nameCursor + 3 + Math.floor(Math.random() * 4)) % PLAYER_NAMES.length;
          seatRoster = buildSeatRoster(false);
          applySeatWidgets(seatRoster, true);
          beginBettingRound();
        }, 4200);
      }, 1120);
    }, 1150);
  }
  function beginBettingRound() {
    phase = "betting"; countdown = 14; myBets = [0,0,0,0,0,0]; totalBets = [0,0,0,0,0,0]; boxChipNodes = [[],[],[],[],[],[]];
    boxWidgets.forEach(bw => { bw.cell.classList.remove("is-winner-box"); bw.winBanner.hidden = true; bw.chipsLayer.replaceChildren(); bw.diceLayer.replaceChildren(); });
    timerNumEl.textContent = "14"; crowdCount = 1072 + Math.floor(Math.random() * 24); crowdNumEl.textContent = String(crowdCount);
    syncCounters(); playJmAudio("start", 0.85, 80);
  }
  const CROWD_VALS = [10, 10, 50, 100, 100, 1000];
  every(() => {
    if (phase !== "betting") return;
    const c = getCenters();
    const sIdx = Math.floor(Math.random() * seatWidgets.length);
    const sw = seatWidgets[sIdx];
    const tList = sw.data.targets?.length ? sw.data.targets : [0, 2];
    const bIdx = tList[Math.floor(Math.random() * tList.length)];
    const val = CROWD_VALS[Math.floor(Math.random() * CROWD_VALS.length)];
    if (sw.data.bal >= val) {
      sw.data.bal -= val;
      sw.data.bets[bIdx] += val;
      sw.balEl.textContent = `₹ ${fmtInt(sw.data.bal)}`;
      totalBets[bIdx] += val; addChipToBox(bIdx, val);
      flyChipPts(c.seats[sIdx], c.boxes[bIdx], chipSrcFor(val));
    }
    const cBox = Math.floor(Math.random() * 6), cVal = CROWD_VALS[Math.floor(Math.random() * 4)];
    totalBets[cBox] += cVal; addChipToBox(cBox, cVal);
    flyChipPts(c.crowd, c.boxes[cBox], chipSrcFor(cVal));
    playJmAudio("chip", 0.28, 280); syncCounters();
  }, 300);
  every(() => {
    if (phase !== "betting") return;
    countdown -= 1;
    if (countdown <= 0) { timerNumEl.textContent = "0"; rollAndSettleRound(); return; }
    timerNumEl.textContent = String(countdown);
    playJmAudio(countdown <= 3 ? "warn" : "tick", 0.55, 200);
  }, 1000);
  function openRulesModal() {
    const dlg = el("dialog", "jm-r-modal"), hd = el("div", "jm-r-head"), xBtn = button("✕", () => dlg.close());
    xBtn.className = "jm-r-close";
    const hTitle = el("h3", "jm-r-title"); hTitle.textContent = `🎲 ${tr("Jhandi Munda Rules")}`;
    hd.append(hTitle, xBtn);
    const body = el("div", "jm-r-body");
    [["6 Dice Rolled", "Crown, Flower, Leaf, Spade, Fleur-de-lis, Flag"], ["2 Matching Dice", "2x Payout"], ["3 Matching Dice", "3x Payout"], ["4 Matching Dice", "4x Payout"], ["5 Matching Dice", "5x Payout"], ["6 Matching Dice", "6x Payout"]].forEach(([k, v]) => {
      const r = el("div", "jm-r-row");
      const badge = el("span", "jm-r-badge", v);
      r.append(el("span", "", k), badge);
      body.append(r);
    });
    dlg.append(hd, body); shell.append(dlg); dlg.addEventListener("close", () => dlg.remove(), { once: true }); dlg.showModal();
  }
  hubCleanup = () => {
    alive = false;
    window.removeEventListener("resize", onResize);
    while (timers.length) clearTimeout(timers.pop());
    while (intervals.length) clearInterval(intervals.pop());
    flyLayer.replaceChildren();
    if (inGameMusic === "games/jhandi_munda/audio/bgm.wav") inGameMusic = false;
  };
  renderBoxHistories(); beginBettingRound();
}

window.GameModules = window.GameModules || {};
window.GameModules["jhandi_munda"] = { slug: "jhandi_munda", name: "Jhandi Munda", open() { openJhandiMundaArena(); } };

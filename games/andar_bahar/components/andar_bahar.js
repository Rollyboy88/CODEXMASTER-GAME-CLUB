"use strict";

function openAndarBaharArena(backFn = null) {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = backFn;
  hubScreen.className = "hub-andar-bahar";
  inGameMusic = "none";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(false); } catch {}

  let alive = true;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };
  hubCleanup = () => {
    alive = false;
    timers.forEach(clearTimeout);
    intervals.forEach(clearInterval);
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

  const ranks = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king"];
  const suits = ["spades", "hearts", "diamonds", "clubs"];
  const buildDeck = () => {
    const d = [];
    for (const r of ranks) for (const s of suits) d.push({ rank: r, suit: s });
    for (let i = d.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [d[i], d[j]] = [d[j], d[i]];
    }
    return d;
  };
  const cardSrc = c => `cards/${c.rank}_of_${c.suit}.svg`;

  const seatCoords = [
    { id: "riya", x: 15.5, y: 31.0 },
    { id: "aman", x: 10.5, y: 56.5 },
    { id: "neha", x: 86.0, y: 31.0 },
    { id: "dev",  x: 89.8, y: 56.5 }
  ];
  const randBal = () => 550 + Math.floor(Math.random() * 2450);
  const botPool = [
    { name: "Riya",        av: "games/andar_bahar/images/portraits/riya.png" },
    { name: "Aman",        av: "games/andar_bahar/images/portraits/aman.png" },
    { name: "Neha",        av: "games/andar_bahar/images/portraits/neha.png" },
    { name: "Dev",         av: "games/andar_bahar/images/portraits/dev.png" },
    { name: "Karan_VIP",   avIdx: 2 },
    { name: "Priya_Luck",  av: "games/andar_bahar/images/portraits/avatar_2.png" },
    { name: "Mr Lalit",    av: "games/andar_bahar/images/portraits/avatar_3.png" },
    { name: "Arjun_88",    avIdx: 8 },
    { name: "Simran_K",    avIdx: 10 },
    { name: "Rohan_Boss",  avIdx: 6 },
    { name: "Ram Prasad",  av: "games/andar_bahar/images/portraits/av_ram_prasad.png" },
    { name: "Rahul_R",     av: "games/andar_bahar/images/portraits/av_rahul_rathod.png" },
    { name: "player_qzc",  av: "games/andar_bahar/images/portraits/avatar_7.png" },
    { name: "Vikram_Pro",  avIdx: 4 },
    { name: "Ananya_77",   avIdx: 3 },
    { name: "Aryan_99",    avIdx: 11 }
  ].map(b => ({ ...b, bal: randBal() }));
  const seatPlayers = [...botPool].sort(() => Math.random() - 0.5).slice(0, 4);

  const chipValues = [20, 50, 100, 500, 1000];
  const chipXs = { 20: 38.0, 50: 49.8, 100: 61.2, 500: 73.1, 1000: 84.9 };

  let onlineCount = 890 + Math.floor(Math.random() * 320);
  let activeChip = 100;
  let phase = "betting"; // betting | dealing | result
  let timeLeft = 12;
  let deck = [];
  let gameCard = null;
  let andarCards = [];
  let baharCards = [];
  let winSide = null;
  let myBets = { andar: 0, bahar: 0 };
  let poolTotals = { andar: 0, bahar: 0 };
  let botBets = [];
  let roundTickId = null;
  let isFirstRound = true;

  const stage = el("div", "ab-stage");
  stage.append(mkImg("games/andar_bahar/images/layers/foreground.png", "ab-fg"));

  // Top navigation hitboxes matching layout.json
  const backBtn = button("", closeHubScreen);
  backBtn.className = "ab-hit-btn ab-back-hit";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));

  const addBtn = button("", () => openAddCashScreen(500, () => openAndarBaharArena(backFn)));
  addBtn.className = "ab-hit-btn ab-add-hit";
  addBtn.setAttribute("aria-label", tr("Add Cash"));

  const setBtn = button("", openAbSettings);
  setBtn.className = "ab-hit-btn ab-set-hit";
  setBtn.setAttribute("aria-label", tr("Settings"));

  // Header live online count + timer masks
  const onlineMask = el("div", "ab-online-mask");
  const onlineVal = el("strong", "", String(onlineCount));
  onlineMask.append(onlineVal);

  const timerMask = el("div", "ab-timer-mask");
  const timerVal = el("strong", "", "00:12");
  timerMask.append(timerVal);

  // Dynamic rotating player seats (avatar, name, live balance)
  const seatSlots = seatCoords.map((coord, idx) => {
    const avBox = el("div", `ab-seat-av is-${coord.id}`);
    const avImg = mkImg("", "");
    const avSpr = el("span", "avatar-sprite");
    avBox.append(avImg, avSpr);
    const nmBox = el("div", `ab-seat-name is-${coord.id}`);
    const nmLbl = el("span", "", "");
    nmBox.append(nmLbl);
    const balBox = el("div", `ab-seat-bal is-${coord.id}`);
    const balLbl = el("span", "", "");
    balBox.append(balLbl);
    stage.append(avBox, nmBox, balBox);
    return { coord, idx, avImg, avSpr, nmLbl, balLbl };
  });

  function renderSeatSlot(slot) {
    const pl = seatPlayers[slot.idx];
    if (pl.av) {
      slot.avImg.src = pl.av;
      slot.avImg.hidden = false;
      slot.avSpr.hidden = true;
    } else {
      slot.avImg.hidden = true;
      slot.avSpr.hidden = false;
      applyAvatar(slot.avSpr, { avatarIndex: pl.avIdx ?? 0 });
    }
    slot.nmLbl.textContent = pl.name;
    slot.balLbl.textContent = `Balance: ${Math.max(0, Math.round(pl.bal)).toLocaleString("en-IN")}`;
  }

  function rotateAbPlayers() {
    const activeSet = new Set(seatPlayers);
    const bench = botPool.filter(b => !activeSet.has(b));
    if (!bench.length) return;
    const swapIdxs = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));
    for (const i of swapIdxs) {
      if (!bench.length) break;
      const incoming = bench.splice(Math.floor(Math.random() * bench.length), 1)[0];
      incoming.bal = randBal();
      seatPlayers[i] = incoming;
      renderSeatSlot(seatSlots[i]);
    }
  }

  // Local player name & balance masks
  const localNameMask = el("div", "ab-local-name");
  const localNameEl = el("strong", "", profile?.name || tr("Local Guest"));
  localNameMask.append(localNameEl);

  const localBalMask = el("div", "ab-local-bal");
  const localBalEl = el("strong", "", `Balance: ₹${fmtAmt(totalRs())}`);
  localBalMask.append(localBalEl);

  // Table felt masks & interactive betting panels
  const andarMask = el("div", "ab-felt-mask is-andar");
  const gameMask = el("div", "ab-felt-mask is-game");
  const baharMask = el("div", "ab-felt-mask is-bahar");

  const andarZone = button("", () => placeBet("andar"));
  andarZone.className = "ab-side-zone is-andar";
  andarZone.setAttribute("aria-label", "Andar");

  const baharZone = button("", () => placeBet("bahar"));
  baharZone.className = "ab-side-zone is-bahar";
  baharZone.setAttribute("aria-label", "Bahar");

  const andarMatch = el("div", "ab-match-badge is-andar");
  andarMatch.hidden = true;
  andarMatch.append(mkImg("games/andar_bahar/images/effects/match_glow.webp"));

  const baharMatch = el("div", "ab-match-badge is-bahar");
  baharMatch.hidden = true;
  baharMatch.append(mkImg("games/andar_bahar/images/effects/match_glow.webp"));

  const andarCardSlot = el("div", "ab-card-slot is-andar");
  const gameCardSlot = el("div", "ab-card-slot is-game");
  const baharCardSlot = el("div", "ab-card-slot is-bahar");

  const andarAmtMask = el("div", "ab-amt-mask is-andar");
  const andarAmtVal = el("span", "ab-amt-val", "0");
  andarAmtMask.append(el("span", "ab-amt-star", "★"), andarAmtVal);

  const baharAmtMask = el("div", "ab-amt-mask is-bahar");
  const baharAmtVal = el("span", "ab-amt-val", "0");
  baharAmtMask.append(el("span", "ab-amt-star", "★"), baharAmtVal);

  const andarMyBet = el("div", "ab-my-bet is-andar");
  andarMyBet.hidden = true;
  const baharMyBet = el("div", "ab-my-bet is-bahar");
  baharMyBet.hidden = true;

  // 5 selectable milestone chips (20, 50, 100, 500, 1000)
  const chipBtns = chipValues.map(val => {
    const b = button("", () => {
      activeChip = val;
      playTone(540, soundVolume, 0.04);
      syncChips();
    });
    b.className = `ab-chip-btn is-${val}`;
    b.setAttribute("aria-label", `Bet ${val}`);
    stage.append(b);
    return [val, b];
  });

  const flyLayer = el("div", "ab-fly-layer");
  const bannerToast = el("div", "ab-banner-toast");
  bannerToast.hidden = true;

  function showBanner(msg, isWin = false, ms = 2400) {
    bannerToast.textContent = msg;
    bannerToast.classList.toggle("is-win", isWin);
    bannerToast.hidden = false;
    after(() => { bannerToast.hidden = true; }, ms);
  }

  function syncChips() {
    for (const [val, b] of chipBtns) {
      b.classList.toggle("is-active", val === activeChip);
    }
  }

  function renderSlotCards(slot, cards, side) {
    if (!cards.length) {
      const ph = el("div", "ab-card-empty", phase === "betting" ? tr("BET") : "");
      slot.replaceChildren(ph);
      return;
    }
    const trail = cards.length > 1 ? [el("div", "ab-card-trail")] : [];
    const topCard = cards[cards.length - 1];
    const cardEl = el("div", `ab-card${side === "andar" ? " is-andar-tilt" : side === "bahar" ? " is-bahar-tilt" : ""}`);
    if (winSide && winSide === side && topCard.rank === gameCard?.rank) {
      cardEl.classList.add("is-win");
    }
    cardEl.append(mkImg(cardSrc(topCard)));
    slot.replaceChildren(...trail, cardEl);
  }

  function syncUi() {
    onlineVal.textContent = String(onlineCount);
    localNameEl.textContent = profile?.name || tr("Local Guest");
    localBalEl.textContent = `Balance: ₹${fmtAmt(totalRs())}`;
    for (const slot of seatSlots) {
      renderSeatSlot(slot);
    }

    timerMask.classList.toggle("is-urgent", phase === "betting" && timeLeft <= 3);
    timerMask.classList.toggle("is-dealing", phase !== "betting");
    if (phase === "betting") {
      timerVal.textContent = `00:${String(timeLeft).padStart(2, "0")}`;
    } else if (phase === "dealing") {
      timerVal.textContent = tr("DEALING");
    } else {
      timerVal.textContent = winSide === "andar" ? "ANDAR" : "BAHAR";
    }

    andarZone.classList.toggle("is-disabled", phase !== "betting");
    baharZone.classList.toggle("is-disabled", phase !== "betting");
    andarZone.classList.toggle("is-win", winSide === "andar");
    baharZone.classList.toggle("is-win", winSide === "bahar");

    andarMatch.hidden = winSide !== "andar";
    baharMatch.hidden = winSide !== "bahar";

    andarAmtVal.textContent = poolTotals.andar.toLocaleString("en-IN");
    baharAmtVal.textContent = poolTotals.bahar.toLocaleString("en-IN");

    andarMyBet.hidden = myBets.andar <= 0;
    if (myBets.andar > 0) andarMyBet.textContent = `${tr("You")}: ₹${fmtAmt(myBets.andar)}`;
    baharMyBet.hidden = myBets.bahar <= 0;
    if (myBets.bahar > 0) baharMyBet.textContent = `${tr("You")}: ₹${fmtAmt(myBets.bahar)}`;

    renderSlotCards(gameCardSlot, gameCard ? [gameCard] : [], "game");
    renderSlotCards(andarCardSlot, andarCards, "andar");
    renderSlotCards(baharCardSlot, baharCards, "bahar");
  }

  function flyChip(fromX, fromY, side, val) {
    const toX = side === "andar" ? 33 + (Math.random() - 0.5) * 8 : 67 + (Math.random() - 0.5) * 8;
    const toY = 48 + (Math.random() - 0.5) * 8;
    const chip = el("div", "ab-fly-chip", String(val));
    chip.style.left = `${fromX}%`;
    chip.style.top = `${fromY}%`;
    flyLayer.append(chip);
    const anim = chip.animate(
      [
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        { transform: `translate(calc(-50% + ${toX - fromX}cqw), calc(-50% + ${(toY - fromY) * 0.5628}cqw)) scale(.82)`, opacity: 0.95 }
      ],
      { duration: 360, easing: "cubic-bezier(.22,.82,.28,1)", fill: "forwards" }
    );
    anim.onfinish = () => chip.remove();
  }

  function flyCardFromDeck(side, onLand) {
    const toX = side === "andar" ? 34.35 : side === "bahar" ? 66.35 : 50.22;
    const toY = side === "andar" ? 48.45 : side === "bahar" ? 46.85 : 47.55;
    const fc = el("div", "ab-fly-card");
    fc.style.left = "71%";
    fc.style.top = "20%";
    fc.append(mkImg("games/andar_bahar/images/deck/card_back.png"));
    flyLayer.append(fc);
    const dx = toX - 71;
    const dy = toY - 20;
    const anim = fc.animate(
      [
        { transform: "translate(-50%,-50%) scale(.75) rotate(-10deg)", opacity: 0.95 },
        { transform: `translate(calc(-50% + ${dx}cqw), calc(-50% + ${dy * 0.5628}cqw)) scale(1.02) rotate(0deg)`, opacity: 1 }
      ],
      { duration: 240, easing: "cubic-bezier(.2,.86,.3,1)", fill: "forwards" }
    );
    anim.onfinish = () => {
      fc.remove();
      if (alive) onLand();
    };
  }

  function placeBet(side) {
    if (phase !== "betting") {
      showBanner(tr("Wait for next round"));
      return;
    }
    if (totalRs() < activeChip) {
      playTone(180, soundVolume, 0.14);
      showBanner(tr("Insufficient balance — tap + ADD."));
      return;
    }
    wallet.cash = Math.max(0, Math.round((wallet.cash - activeChip) * 100) / 100);
    saveWallet();
    renderPoints();
    myBets[side] += activeChip;
    poolTotals[side] += activeChip;
    playCoinDrop();
    flyChip(chipXs[activeChip] ?? 61.2, 84, side, activeChip);
    syncUi();
  }

  function spawnBotBet() {
    if (!alive || phase !== "betting") return;
    const idx = Math.floor(Math.random() * seatPlayers.length);
    const b = seatPlayers[idx];
    const coord = seatCoords[idx];
    const side = b.roundSide || (Math.random() < 0.5 ? "andar" : "bahar");
    b.roundSide = side;
    const amt = [20, 50, 100, 100, 500][Math.floor(Math.random() * 5)];
    if (b.bal < amt) b.bal += 1200;
    b.bal -= amt;
    b.roundAmt = (b.roundAmt || 0) + amt;
    poolTotals[side] += amt;
    botBets.push({ idx, bot: b, side, amt });
    flyChip(coord.x, coord.y, side, amt);
    const pop = el("div", "ab-seat-pop", `${side === "andar" ? "A" : "B"} ₹${amt}`);
    pop.style.left = `${coord.x}%`;
    pop.style.top = `${coord.y - 4}%`;
    stage.append(pop);
    after(() => pop.remove(), 1100);
    syncUi();
  }

  function finishRound(matchedSide) {
    phase = "result";
    winSide = matchedSide;
    try{fetch("https://galexy.zutech.online/api/game/round",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game_slug:"andar_bahar",outcome:(matchedSide==="andar"?"Andar":"Bahar"),bet_amount:((myBets.andar||0)+(myBets.bahar||0))})}).catch(()=>{});}catch{} // __cxg_rr_ab
    const myWin = myBets[matchedSide] * 2;
    if (myWin > 0) {
      wallet.cash = Math.round((wallet.cash + myWin) * 100) / 100;
      saveWallet();
      renderPoints();
      playDiamondSfx();
      playCoinDrop();
      showBanner(`${matchedSide.toUpperCase()} MATCH · +₹${fmtAmt(myWin)}`, true, 3000);
    } else {
      const lost = myBets.andar + myBets.bahar;
      if (lost > 0) playTone(210, soundVolume, 0.16);
      showBanner(`${matchedSide.toUpperCase()} ${tr("MATCH")}!`, false, 2600);
    }
    seatPlayers.forEach((b, idx) => {
      if (b.roundSide === matchedSide && b.roundAmt > 0) {
        const winAmt = Math.round(b.roundAmt * 2);
        b.bal += winAmt;
        const coord = seatCoords[idx];
        const winPop = el("div", "ab-seat-win-pop", `+${winAmt}`);
        winPop.style.left = `${coord.x < 50 ? coord.x + 5.5 : coord.x - 5.5}%`;
        winPop.style.top = `${coord.y - 3}%`;
        stage.append(winPop);
        after(() => winPop.remove(), 2100);
      }
    });
    syncUi();
    after(startRound, 3200);
  }

  let forcedAbSide = null;
  function dealNextCard(side) {
    if (!alive || phase !== "dealing") return;
    if (!deck.length) deck = buildDeck();
    let nextCard = deck.pop();
    // If admin forced a winning side for this round, prevent accidental match on the opposite side
    // and ensure a natural match lands on the forced side within a few cards
    if (forcedAbSide && gameCard) {
      const targetMatch = (side === forcedAbSide);
      if (!targetMatch && nextCard.rank === gameCard.rank) {
        const swapIdx = deck.findIndex(c => c.rank !== gameCard.rank);
        if (swapIdx >= 0) {
          const tmp = deck[swapIdx];
          deck[swapIdx] = nextCard;
          nextCard = tmp;
        }
      } else if (targetMatch) {
        const dealtCount = andarCards.length + baharCards.length;
        if (dealtCount >= 2 && nextCard.rank !== gameCard.rank && (dealtCount >= 6 || Math.random() < 0.45)) {
          const mIdx = deck.findIndex(c => c.rank === gameCard.rank);
          if (mIdx >= 0) {
            const tmp = deck[mIdx];
            deck[mIdx] = nextCard;
            nextCard = tmp;
          }
        }
      }
    }
    playTone(360, soundVolume, 0.04);
    flyCardFromDeck(side, () => {
      if (phase !== "dealing") return;
      if (side === "andar") andarCards.push(nextCard);
      else baharCards.push(nextCard);
      if (nextCard.rank === gameCard.rank) {
        forcedAbSide = null;
        finishRound(side);
        return;
      }
      syncUi();
      after(() => dealNextCard(side === "andar" ? "bahar" : "andar"), 420);
    });
  }

  async function startDealing() {
    if (!alive) return;
    phase = "dealing";
    forcedAbSide = null;
    const abBetAmt = (myBets.andar || 0) + (myBets.bahar || 0);
    const hasMyBet = abBetAmt > 0;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("andar_bahar", hasMyBet, abBetAmt);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value) {
          const cv = String(ctrl.custom_value).trim().toLowerCase();
          if (cv === "a" || cv === "andar") forcedAbSide = "andar";
          else if (cv === "b" || cv === "bahar") forcedAbSide = "bahar";
        } else if (hasMyBet && ctrl && ctrl.mode === "force_lose") {
          forcedAbSide = myBets.andar >= myBets.bahar ? "bahar" : "andar";
        } else if (hasMyBet && ctrl && ctrl.mode === "force_win") {
          forcedAbSide = myBets.andar >= myBets.bahar ? "andar" : "bahar";
        }
      } catch {}
    }
    if (!alive) return;
    syncUi();
    // Classic Andar Bahar: black Game Card starts on Andar, red starts on Bahar
    const firstSide = (gameCard.suit === "spades" || gameCard.suit === "clubs") ? "andar" : "bahar";
    after(() => dealNextCard(firstSide), 320);
  }

  function startRound() {
    if (!alive) return;
    if (roundTickId) { clearInterval(roundTickId); roundTickId = null; }
    if (isFirstRound) isFirstRound = false;
    else rotateAbPlayers();
    phase = "betting";
    timeLeft = 12;
    deck = buildDeck();
    gameCard = deck.pop();
    andarCards = [];
    baharCards = [];
    winSide = null;
    myBets = { andar: 0, bahar: 0 };
    poolTotals = { andar: 0, bahar: 0 };
    botBets = [];
    seatPlayers.forEach(b => {
      b.roundSide = Math.random() < 0.5 ? "andar" : "bahar";
      b.roundAmt = 0;
    });
    onlineCount = Math.max(820, Math.min(1380, onlineCount + Math.floor(Math.random() * 17) - 8));
    syncUi();
    flyCardFromDeck("game", () => syncUi());

    // Initial crowd bets so table feels alive immediately
    after(spawnBotBet, 450);
    after(spawnBotBet, 950);

    roundTickId = every(() => {
      if (phase !== "betting") return;
      timeLeft--;
      if (timeLeft <= 3 && timeLeft > 0) playTone(760, soundVolume, 0.04);
      if (Math.random() < 0.7) spawnBotBet();
      if (timeLeft <= 0) {
        clearInterval(roundTickId);
        roundTickId = null;
        startDealing();
      } else {
        syncUi();
      }
    }, 1000);
  }

  // Continuously update online player count every 2.4s
  every(() => {
    onlineCount = Math.max(820, Math.min(1380, onlineCount + Math.floor(Math.random() * 13) - 6));
    onlineVal.textContent = String(onlineCount);
  }, 2400);

  function openAbSettings() {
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
    const bExit = button(tr("Return to lobby"), () => { p.close(); closeHubScreen(); });
    wrap.append(bExit);
    p.append(h, wrap);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  stage.append(
    backBtn, addBtn, setBtn,
    onlineMask, timerMask,
    localNameMask, localBalMask,
    andarMask, gameMask, baharMask,
    andarCardSlot, gameCardSlot, baharCardSlot,
    andarMatch, baharMatch,
    andarAmtMask, baharAmtMask,
    andarMyBet, baharMyBet,
    andarZone, baharZone,
    flyLayer, bannerToast
  );
  hubScreen.replaceChildren(stage);
  hubScreen.hidden = false;
  syncChips();
  startRound();
}

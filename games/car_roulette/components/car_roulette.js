"use strict";

function openCarRouletteArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-car-roulette";
  inGameMusic = "games/car_roulette/audio/bgm.mp3";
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
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, "");
  };

  const brands = [
    { id: "ferrari",     name: "Ferrari",     mult: 40, base: 18660, weight: 2 },
    { id: "lamborghini", name: "Lamborghini", mult: 25, base: 36720, weight: 4 },
    { id: "porsche",     name: "Porsche",     mult: 15, base: 37920, weight: 7 },
    { id: "tata",        name: "Tata",        mult: 10, base: 55960, weight: 12 },
    { id: "bmw",         name: "BMW",         mult: 5,  base: 85180, weight: 19 },
    { id: "audi",        name: "Audi",        mult: 5,  base: 58310, weight: 19 },
    { id: "mahindra",    name: "Mahindra",    mult: 5,  base: 71990, weight: 19 },
    { id: "mercedes",    name: "Mercedes",    mult: 5,  base: 79730, weight: 18 }
  ];
  const brandById = Object.fromEntries(brands.map(b => [b.id, b]));

  const trackSlots = [
    { brand: "ferrari",     x: 5.8,  y: 59.5 },
    { brand: "porsche",     x: 9.3,  y: 38.7 },
    { brand: "bmw",         x: 16.8, y: 31.5 },
    { brand: "mahindra",    x: 24.7, y: 31.4 },
    { brand: "audi",        x: 32.6, y: 31.4 },
    { brand: "tata",        x: 40.4, y: 31.4 },
    { brand: "lucky",       x: 49.7, y: 27.8, isLucky: true },
    { brand: "bmw",         x: 58.3, y: 31.5 },
    { brand: "mahindra",    x: 66.3, y: 31.5 },
    { brand: "audi",        x: 74.2, y: 31.5 },
    { brand: "tata",        x: 82.1, y: 31.5 },
    { brand: "mercedes",    x: 90.1, y: 38.7 },
    { brand: "lamborghini", x: 94.4, y: 58.3 },
    { brand: "porsche",     x: 90.1, y: 77.5 },
    { brand: "tata",        x: 82.1, y: 82.0 },
    { brand: "audi",        x: 74.2, y: 82.0 },
    { brand: "mahindra",    x: 66.3, y: 82.0 },
    { brand: "bmw",         x: 58.3, y: 82.0 },
    { brand: "mercedes",    x: 49.7, y: 82.0 },
    { brand: "tata",        x: 40.4, y: 82.0 },
    { brand: "audi",        x: 32.6, y: 82.0 },
    { brand: "mahindra",    x: 24.7, y: 82.0 },
    { brand: "bmw",         x: 16.8, y: 82.0 },
    { brand: "mercedes",    x: 9.3,  y: 77.5 }
  ];

  const botPool = [
    { name: "player_qzcAt", score: 525895, av: "games/car_roulette/images/avatar_7.png" },
    { name: "player_gQwJh", score: 49030,  av: "games/car_roulette/images/avatar_2.png" },
    { name: "Mr Lalit",     score: 21990,  av: "games/car_roulette/images/avatar_3.png" },
    { name: "S.G.K",        score: 52427,  avIdx: 1 },
    { name: "player_SEKTs", score: 90383,  av: "games/car_roulette/images/avatar_5.png" },
    { name: "player_W0oXQ", score: 49298,  av: "games/car_roulette/images/avatar_6.png" },
    { name: "Raja_777",     score: 148200, avIdx: 0 },
    { name: "Karan_VIP",    score: 83640,  avIdx: 2 },
    { name: "Neha_Queen",   score: 112450, avIdx: 3 },
    { name: "Vikram_Pro",   score: 67890,  avIdx: 4 },
    { name: "Aman_Star",    score: 38420,  avIdx: 5 },
    { name: "Rohan_Boss",   score: 219600, avIdx: 6 },
    { name: "Priya_Luck",   score: 94110,  avIdx: 7 },
    { name: "Arjun_88",     score: 41350,  avIdx: 8 },
    { name: "Dev_King",     score: 165900, avIdx: 9 },
    { name: "Simran_K",     score: 72540,  avIdx: 10 },
    { name: "Aryan_99",     score: 58300,  avIdx: 11 }
  ].map(b => ({ ...b, bets: {} }));

  const sidePlayers = botPool.slice(0, 6);
  let onlineCount = 1018 + Math.floor(Math.random() * 19);
  const botChips = [10, 50, 100, 1000];
  const betBrands = brands.map(b => b.id);

  let phase = "betting"; // betting | spinning | result
  let timeLeft = 10;
  let activeChip = 10;
  let activeSlotIdx = 0;
  let winBrandId = null;
  const myBets = Object.fromEntries(brands.map(b => [b.id, 0]));
  let lastBets = {};
  const poolTotals = Object.fromEntries(brands.map(b => [b.id, b.base]));
  const history = ["mercedes", "mercedes", "audi", "mahindra", "audi", "tata", "porsche", "lamborghini", "tata", "audi", "bmw", "mercedes", "bmw", "ferrari"];

  // Header Left & Right
  const topLeft = el("div", "cr-top-left");
  const backBtn = button("", closeHubScreen);
  backBtn.className = "cr-ico-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkImg("games/car_roulette/images/btn_back.png"));
  const vipBtn = button("", () => showToast(tr("VIP")));
  vipBtn.className = "cr-pill-img";
  vipBtn.append(mkImg("games/car_roulette/images/btn_vip.png"));
  topLeft.append(backBtn, vipBtn);

  const topRight = el("div", "cr-top-right");
  const gearBtn = button("", () => openCrSettings());
  gearBtn.className = "cr-ico-btn";
  gearBtn.append(mkImg("games/car_roulette/images/btn_settings.png"));
  const menuBtn = button("", () => openCrMenu());
  menuBtn.className = "cr-pill-img cr-menu-btn";
  menuBtn.append(mkImg("games/car_roulette/images/btn_menu.png"));
  topRight.append(gearBtn, menuBtn);

  // Side Columns (Left 3 Players, Right 3 Players)
  function renderPlayerSlot(slot) {
    const pl = slot.pl;
    if (pl.av) {
      slot.avImg.src = pl.av;
      slot.avImg.hidden = false;
      slot.avSpr.hidden = true;
    } else {
      slot.avImg.hidden = true;
      slot.avSpr.hidden = false;
      applyAvatar(slot.avSpr, { avatarIndex: pl.avIdx ?? 0 });
    }
    slot.nm.textContent = pl.name;
    slot.sc.textContent = `★ ${pl.score}`;
  }

  function buildPlayerCol(startIdx, cls) {
    const col = el("aside", `cr-players-col ${cls}`);
    const badgeMap = { 0: "games/car_roulette/images/badge_winner.png", 3: "games/car_roulette/images/badge_lucky.png" };
    return {
      col,
      els: [0, 1, 2].map(offset => {
        const slotIdx = startIdx + offset;
        const pl = sidePlayers[slotIdx];
        const card = el("div", "cr-pcard");
        if (badgeMap[slotIdx]) {
          card.append(mkImg(badgeMap[slotIdx], "cr-pbadge"));
        }
        const avImg = mkImg(pl.av || "games/car_roulette/images/avatar_2.png", "cr-pav");
        const avSpr = el("span", "avatar-sprite cr-pav");
        const nm = el("span", "cr-pname", pl.name);
        const sc = el("strong", "cr-pscore", `★ ${pl.score}`);
        card.append(avImg, avSpr, nm, sc);
        col.append(card);
        const slot = { slotIdx, card, avImg, avSpr, nm, sc, pl };
        renderPlayerSlot(slot);
        return slot;
      })
    };
  }
  const leftCol = buildPlayerCol(0, "is-left");
  const rightCol = buildPlayerCol(3, "is-right");
  const sideSlots = [...leftCol.els, ...rightCol.els];

  // Center Column: Oval Track + History Strip + 2x4 Bet Board
  const center = el("main", "cr-center");

  // 1. Oval Track
  const ovalWrap = el("div", "cr-oval-wrap");
  ovalWrap.append(mkImg("games/car_roulette/images/oval_track.png", "cr-oval-bg"));
  const slotEls = trackSlots.map((s, idx) => {
    const dot = el("span", `cr-slot ${s.isLucky ? "is-lucky" : ""}`);
    dot.style.left = `${s.x}%`;
    dot.style.top = `${s.y}%`;
    ovalWrap.append(dot);
    return dot;
  });
  const crownHud = el("div", "cr-crown-hud");
  const hudPhase = el("strong", "", `${tr("Betting")} 10s`);
  const spinNowBtn = button(tr("SPIN NOW"), () => {
    if (phase === "betting") startSpin();
  });
  spinNowBtn.className = "cr-spin-now";
  crownHud.append(hudPhase, spinNowBtn);
  ovalWrap.append(crownHud);

  // 2. History Strip
  const histBar = el("div", "cr-hist-bar");
  function renderHistory() {
    histBar.replaceChildren(
      ...history.slice(-13).map((id, i, arr) => {
        const w = el("span", `cr-h-ico ${i === arr.length - 1 ? "is-last" : ""}`);
        w.append(mkImg(`games/car_roulette/images/logo_${id}.png`));
        return w;
      }),
      el("span", "cr-h-lucky", tr("Lucky"))
    );
  }

  // 3. 2x4 Betting Board
  const board = el("div", "cr-bet-board");
  const cardMap = {};
  for (const b of brands) {
    const c = button("", () => placeBet(b.id));
    c.className = "cr-bcard";
    const top = el("div", "cr-bc-top");
    const logo = mkImg(`games/car_roulette/images/logo_${b.id}.png`, "cr-bc-logo");
    const poolTxt = el("small", "cr-bc-pool", `0/${b.base}`);
    const star = el("span", "cr-bc-star", "★");
    top.append(logo, poolTxt, star);
    const multWrap = el("div", "cr-bc-mult");
    const multTxt = el("strong", "", `${b.mult}x`);
    const winHead = el("em", "", tr("WIN"));
    winHead.hidden = true;
    multWrap.append(winHead, multTxt);
    const chipPile = el("div", "cr-chip-pile");
    c.append(top, multWrap, chipPile);
    board.append(c);
    cardMap[b.id] = { c, poolTxt, star, multTxt, winHead, chipPile };
  }

  center.append(ovalWrap, histBar, board);

  // Bottom Footer Dock
  const footer = el("footer", "cr-footer");
  const footLeft = el("div", "cr-foot-left");
  const chatBtn = button("", () => showToast(tr("Place your bets!")));
  chatBtn.className = "cr-foot-ico";
  chatBtn.append(mkImg("games/car_roulette/images/btn_chat.png"));
  const onlineCntEl = el("b", "cr-online-cnt", String(onlineCount));
  const playersBtn = button("", () => showToast(`${tr("Online Players")}: ${onlineCount}`));
  playersBtn.className = "cr-foot-ico";
  playersBtn.append(mkImg("games/car_roulette/images/btn_players.png"), onlineCntEl);

  const mePill = button("", () => openAddCashScreen(500, openCarRouletteArena));
  mePill.className = "cr-me-pill";
  const meAv = el("span", "avatar-sprite cr-me-av");
  applyAvatar(meAv);
  const meInfo = el("div", "cr-me-info");
  const meBal = el("strong", "", `★ ${fmtAmt(totalRs())}`);
  meInfo.append(el("span", "", profile?.name || tr("Player")), meBal);
  mePill.append(meAv, meInfo);
  footLeft.append(chatBtn, playersBtn, mePill);

  const chipRow = el("div", "cr-chips");
  const chipVals = [10, 50, 100, 1000, 5000, 10000];
  const chipBtns = chipVals.map(v => {
    const b = button("", () => {
      activeChip = v;
      playTone(540, soundVolume, 0.05);
      syncUi();
    });
    b.className = "cr-chip-btn";
    b.append(mkImg(`games/car_roulette/images/chip_${v}.png`));
    chipRow.append(b);
    return { v, b };
  });

  const trendBtn = button("", () => openCrTrend());
  trendBtn.className = "cr-foot-ico";
  trendBtn.append(mkImg("games/car_roulette/images/btn_trend.png"));
  footer.append(footLeft, chipRow, trendBtn);

  const flyLayer = el("div", "cr-fly-layer");
  const toast = el("div", "dt-toast");
  toast.hidden = true;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    after(() => { toast.hidden = true; }, 2200);
  }

  function syncUi() {
    meBal.textContent = `★ ${fmtAmt(totalRs())}`;
    let hasBet = false;
    for (const b of brands) {
      const m = myBets[b.id];
      if (m > 0) hasBet = true;
      const card = cardMap[b.id];
      card.poolTxt.textContent = `${fmtAmt(m)}/${poolTotals[b.id]}`;
      card.star.classList.toggle("is-on", m > 0);
      const isWinner = phase === "result" && winBrandId === b.id;
      card.c.classList.toggle("is-win", isWinner);
      card.winHead.hidden = !isWinner;
      card.multTxt.textContent = isWinner ? `x${b.mult}` : `${b.mult}x`;
    }
    chipBtns.forEach(({ v, b }) => b.classList.toggle("is-active", activeChip === v));
    spinNowBtn.hidden = phase !== "betting";
    spinNowBtn.textContent = hasBet ? tr("SPIN NOW") : tr("SPIN");
  }

  function throwChip(fromEl, brandId, chipVal) {
    const cardObj = cardMap[brandId];
    const targetCard = cardObj?.c;
    if (!alive || !flyLayer.isConnected || !fromEl || !targetCard) return;
    const fr = fromEl.getBoundingClientRect();
    const trRect = targetCard.getBoundingClientRect();
    if (!fr.width || !trRect.width) return;
    const fx = fr.left + fr.width * 0.5;
    const fy = fr.top + fr.height * 0.5;
    const tx = trRect.left + trRect.width * (0.24 + Math.random() * 0.52);
    const ty = trRect.top + trRect.height * (0.38 + Math.random() * 0.36);
    const chip = mkImg(`games/car_roulette/images/chip_${chipVal}.png`, "cr-fly-chip");
    flyLayer.append(chip);
    const deposit = () => {
      if (chip.isConnected) chip.remove();
      if (!alive || phase !== "betting" || !cardObj.chipPile) return;
      if (cardObj.chipPile.childElementCount >= 28) cardObj.chipPile.firstChild.remove();
      const landed = mkImg(`games/car_roulette/images/chip_${chipVal}.png`, "cr-landed-chip");
      landed.style.left = `${((tx - trRect.left) / trRect.width * 100).toFixed(1)}%`;
      landed.style.top = `${((ty - trRect.top) / trRect.height * 100).toFixed(1)}%`;
      cardObj.chipPile.append(landed);
    };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && chip.animate) {
      const midX = (fx + tx) * 0.5;
      const midY = Math.min(fy, ty) - 26;
      const anim = chip.animate([
        { transform: `translate3d(${fx}px,${fy}px,0) translate(-50%,-50%) scale(1.12)` },
        { transform: `translate3d(${midX}px,${midY}px,0) translate(-50%,-50%) scale(1.06)`, offset: 0.55 },
        { transform: `translate3d(${tx}px,${ty}px,0) translate(-50%,-50%) scale(.62)` }
      ], { duration: 480, easing: "ease-in-out" });
      anim.onfinish = deposit;
      after(() => { if (chip.isConnected) deposit(); }, 540);
    } else {
      after(deposit, 120);
    }
  }

  function pulseToss(node) {
    if (!node) return;
    node.classList.remove("is-toss");
    void node.offsetWidth;
    node.classList.add("is-toss");
    after(() => node.classList.remove("is-toss"), 240);
  }

  function floatCrCash(targetEl, amt) {
    if (!targetEl || amt <= 0) return;
    const pop = el("div", "cr-pop-cash", `+${Math.round(amt)}`);
    targetEl.append(pop);
    after(() => pop.remove(), 2100);
  }

  function rotateSidePlayers() {
    const activeSet = new Set(sideSlots.map(s => s.pl));
    const bench = botPool.filter(b => !activeSet.has(b));
    if (!bench.length) return;
    const idxs = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 3));
    for (const i of idxs) {
      if (!bench.length) break;
      const incoming = bench.splice(Math.floor(Math.random() * bench.length), 1)[0];
      if (incoming.score < 12000) incoming.score = 28000 + Math.floor(Math.random() * 140000);
      incoming.bets = {};
      sideSlots[i].pl = incoming;
      renderPlayerSlot(sideSlots[i]);
      sideSlots[i].card.classList.remove("is-swapping");
      void sideSlots[i].card.offsetWidth;
      sideSlots[i].card.classList.add("is-swapping");
      after(() => sideSlots[i].card.classList.remove("is-swapping"), 420);
    }
  }

  function placeBet(brandId) {
    if (phase !== "betting") {
      showToast(tr("Spinning..."));
      return;
    }
    if (totalRs() < activeChip) {
      showToast(tr("Insufficient balance — tap ADD."));
      return;
    }
    wallet.cash = Math.max(0, Math.round((wallet.cash - activeChip) * 100) / 100);
    saveWallet();
    renderPoints();
    myBets[brandId] += activeChip;
    poolTotals[brandId] += activeChip;
    playCoinDrop();
    throwChip(chipBtns.find(x => x.v === activeChip)?.b || mePill, brandId, activeChip);
    syncUi();
  }

  function pickWinnerBrand() {
    const totalW = brands.reduce((s, b) => s + b.weight, 0);
    let r = Math.random() * totalW;
    for (const b of brands) {
      r -= b.weight;
      if (r <= 0) return b.id;
    }
    return "bmw";
  }

  async function startSpin() {
    if (phase !== "betting") return;
    phase = "spinning";
    winBrandId = null;
    lastBets = { ...myBets };
    hudPhase.textContent = tr("Spinning...");
    syncUi();

    const crBetAmt = Object.values(myBets).reduce((a, b) => a + (Number(b) || 0), 0);
    const hasMyBet = crBetAmt > 0;
    let forcedBrand = null;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("car_roulette", hasMyBet, crBetAmt);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value) {
          const cv = String(ctrl.custom_value).trim().toLowerCase();
          const aliases = { lambo: "lamborghini", merc: "mercedes", benz: "mercedes", fer: "ferrari", por: "porsche", mah: "mahindra" };
          const key = aliases[cv] || cv;
          if (brandById[key]) forcedBrand = key;
          else {
            const match = brands.find(b => b.id.startsWith(key) || b.name.toLowerCase().includes(key));
            if (match) forcedBrand = match.id;
          }
        } else if (hasMyBet && ctrl && ctrl.mode === "force_lose") {
          const zeros = brands.filter(b => !(myBets[b.id] > 0));
          const pool = zeros.length ? zeros : [...brands].sort((a, b) => (myBets[a.id] || 0) - (myBets[b.id] || 0)).slice(0, 2);
          forcedBrand = pool[Math.floor(Math.random() * pool.length)].id;
        } else if (hasMyBet && ctrl && ctrl.mode === "force_win") {
          const picked = brands.filter(b => (myBets[b.id] || 0) > 0).sort((a, b) => (myBets[b.id] || 0) - (myBets[a.id] || 0));
          if (picked.length) forcedBrand = picked[0].id;
        }
      } catch {}
    }
    if (!alive || phase !== "spinning") return;

    const targetBrand = forcedBrand || pickWinnerBrand();
    const candidates = trackSlots.map((s, i) => (s.brand === targetBrand ? i : -1)).filter(i => i >= 0);
    const targetIdx = candidates[Math.floor(Math.random() * candidates.length)];
    const laps = 2 + Math.floor(Math.random() * 2);
    const totalSteps = laps * trackSlots.length + ((targetIdx - activeSlotIdx + trackSlots.length) % trackSlots.length);

    let step = 0;
    function tick() {
      if (!alive) return;
      slotEls.forEach(s => s.classList.remove("is-lit"));
      activeSlotIdx = (activeSlotIdx + 1) % trackSlots.length;
      slotEls[activeSlotIdx].classList.add("is-lit");
      playTone(460 + (step % 6) * 45, soundVolume, 0.04);
      step++;
      if (step < totalSteps) {
        const prog = step / totalSteps;
        const delay = prog < 0.6 ? 55 : Math.round(65 + Math.pow((prog - 0.6) / 0.4, 2) * 260);
        after(tick, delay);
      } else {
        settleRound(targetBrand);
      }
    }
    after(tick, 60);
  }

  function settleRound(brandId) {
    phase = "result";
    try{fetch("https://galexy.zutech.online/api/game/round",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game_slug:"car_roulette",outcome:String(brandId||"").toUpperCase()})}).catch(()=>{});}catch{} // __cxg_rr_cr
    winBrandId = brandId;
    const bObj = brandById[brandId];
    history.push(brandId);
    if (history.length > 20) history.shift();
    renderHistory();

    const winAmt = Math.round(myBets[brandId] * bObj.mult * 100) / 100;
    if (winAmt > 0) {
      wallet.cash = Math.round((wallet.cash + winAmt) * 100) / 100;
      wallet.freeTaskDone.winAmount = Math.min(50, (wallet.freeTaskDone.winAmount || 0) + Math.min(50, Math.round(winAmt)));
      saveWallet();
      renderPoints();
      playCoinDrop();
      floatCrCash(mePill, winAmt);
      hudPhase.textContent = `${tr("YOU WIN")} +₹${fmtAmt(winAmt)}`;
      showToast(`${bObj.name} ${bObj.mult}x · +₹${fmtAmt(winAmt)}`);
    } else {
      playTone(720, soundVolume, 0.14);
      hudPhase.textContent = `${bObj.name} ${bObj.mult}x`;
    }

    // Settle round bets for all 6 side players (only winners earn +amount, losers get nothing)
    sideSlots.forEach(slot => {
      const won = Math.round((slot.pl.bets?.[brandId] || 0) * bObj.mult);
      if (won > 0) {
        slot.pl.score += won;
        pulseToss(slot.card);
        floatCrCash(slot.card, won);
      }
      slot.sc.textContent = `★ ${slot.pl.score}`;
    });

    syncUi();
    after(startBetting, 3200);
  }

  function startBetting() {
    phase = "betting";
    winBrandId = null;
    timeLeft = 10;
    for (const b of brands) {
      myBets[b.id] = 0;
      poolTotals[b.id] = b.base + Math.floor(Math.random() * 600);
      cardMap[b.id]?.chipPile?.replaceChildren();
    }
    rotateSidePlayers();
    sideSlots.forEach(slot => {
      slot.pl.bets = {};
      const pool = [...betBrands].sort(() => Math.random() - 0.5);
      slot.pl.roundBrands = pool.slice(0, Math.random() < 0.55 ? 1 : 2);
      slot.sc.textContent = `★ ${slot.pl.score}`;
    });
    hudPhase.textContent = `${tr("Betting")} ${timeLeft}s`;
    syncUi();
    after(runBotBets, 160);
  }

  // Round countdown
  every(() => {
    if (phase !== "betting") return;
    if (timeLeft <= 1) {
      startSpin();
      return;
    }
    timeLeft--;
    hudPhase.textContent = `${tr("Betting")} ${timeLeft}s`;
    syncUi();
  }, 1000);

  // Live side-player + online-crowd flying chip bets (chips + pool numbers only, no names)
  function runBotBets() {
    if (phase !== "betting") return;
    const activeTurnCount = 1 + Math.floor(Math.random() * 2);
    for (let k = 0; k < activeTurnCount; k++) {
      const slot = sideSlots[Math.floor(Math.random() * sideSlots.length)];
      const chip = botChips[Math.floor(Math.random() * (slot.pl.score > 20000 ? 4 : 3))];
      if (slot.pl.score >= chip) {
        const choices = slot.pl.roundBrands?.length ? slot.pl.roundBrands : betBrands;
        const brandId = choices[Math.floor(Math.random() * choices.length)];
        slot.pl.score -= chip;
        slot.pl.bets[brandId] = (slot.pl.bets[brandId] || 0) + chip;
        poolTotals[brandId] += chip;
        slot.sc.textContent = `★ ${slot.pl.score}`;
        pulseToss(slot.card);
        const avOrigin = slot.avImg.hidden ? slot.avSpr : slot.avImg;
        throwChip(avOrigin, brandId, chip);
      }
    }
    if (Math.random() < 0.9) {
      const crowdBrand = betBrands[Math.floor(Math.random() * betBrands.length)];
      const crowdChip = botChips[Math.floor(Math.random() * 3)];
      poolTotals[crowdBrand] += crowdChip;
      pulseToss(playersBtn);
      throwChip(playersBtn, crowdBrand, crowdChip);
    }
    syncUi();
  }
  every(runBotBets, 480);
  after(runBotBets, 180);

  // Live fluctuating online player count
  every(() => {
    const delta = Math.floor(Math.random() * 11) - 5; // -5 .. +5
    onlineCount = Math.max(960, Math.min(1140, onlineCount + delta));
    onlineCntEl.textContent = String(onlineCount);
  }, 1400);

  function openCrTrend() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("Trend")), cx);
    const wrap = el("div", "cr-trend-grid");
    for (const id of [...history].reverse()) {
      const cell = el("div", "cr-trend-item");
      cell.append(mkImg(`games/car_roulette/images/logo_${id}.png`), el("strong", "", `${brandById[id].mult}x`));
      wrap.append(cell);
    }
    p.append(h, wrap);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  function openCrSettings() {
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
    p.append(h, wrap);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  function openCrMenu() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("Car Roulette")), cx);
    const wrap = el("div", "ra-settings-body");
    const bClear = button(tr("Clear Bets"), () => {
      if (phase !== "betting") return;
      let refund = 0;
      for (const b of brands) { refund += myBets[b.id]; myBets[b.id] = 0; }
      if (refund > 0) {
        wallet.cash = Math.round((wallet.cash + refund) * 100) / 100;
        saveWallet(); renderPoints(); syncUi();
      }
      p.close();
    });
    const bRebet = button(tr("Repeat Last Bet"), () => {
      if (phase !== "betting") return;
      const need = Object.values(lastBets).reduce((s, v) => s + v, 0);
      if (need <= 0) { showToast(tr("Place your bets!")); return; }
      if (totalRs() < need) { showToast(tr("Insufficient balance — tap ADD.")); return; }
      wallet.cash = Math.round((wallet.cash - need) * 100) / 100;
      saveWallet(); renderPoints();
      for (const b of brands) {
        const add = lastBets[b.id] || 0;
        myBets[b.id] += add;
        poolTotals[b.id] += add;
      }
      playCoinDrop(); syncUi(); p.close();
    });
    const bExit = button(tr("Return to lobby"), () => { p.close(); closeHubScreen(); });
    wrap.append(bClear, bRebet, bExit);
    p.append(h, wrap);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  hubScreen.replaceChildren(topLeft, topRight, leftCol.col, center, rightCol.col, footer, flyLayer, toast);
  hubScreen.hidden = false;
  slotEls[0].classList.add("is-lit");
  renderHistory();
  startBetting();
}

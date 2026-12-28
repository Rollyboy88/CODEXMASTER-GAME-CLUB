"use strict";

function openSevenUpArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-sevenup";
  inGameMusic = "games/roulette_vip/audio/rr_bgm_lounge.wav";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(false); } catch {}

  const SU_BASE = "games/7_up_down/images/su_assets/";
  const JM_CHIP_BASE = "games/jhandi_munda/images/chips/";
  const SU_CHIPS = [10, 50, 100, 1000, 5000, 10000];
  const SU_ZONES = [
    { key: "low", label: "2-6", mult: 2, cls: "is-low" },
    { key: "seven", label: "7", mult: 5, cls: "is-seven" },
    { key: "high", label: "8-12", mult: 2, cls: "is-high" },
  ];

  // Self-contained audio player using roulette_vip lounge/SFX clips
  const lastSfxTime = {};
  const playSuSfx = (name, volScale = 0.85, minGapMs = 45) => {
    if (!soundVolume || document.hidden) return;
    const now = Date.now();
    if (lastSfxTime[name] && now - lastSfxTime[name] < minGapMs) return;
    lastSfxTime[name] = now;
    try {
      const a = new Audio(`games/roulette_vip/audio/${name}.wav`);
      a.volume = Math.min(1, Math.max(0.05, (soundVolume / 100) * volScale));
      a.play().catch(() => {});
    } catch {}
  };

  const imgEl = (src, alt = "", cls = "") => {
    const im = document.createElement("img");
    im.src = src; im.alt = alt; im.draggable = false;
    if (cls) im.className = cls;
    return im;
  };
  const fmtMoney = n => {
    const v = Math.round((Number(n) || 0) * 100) / 100;
    return v % 1 === 0 ? v.toLocaleString("en-IN") : v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  let alive = true;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };

  const BOT_NAMES = [
    "Ganesh", "player_pwk", "player_lV1", "Ajay", "player_z58", "Shiva Shivu",
    "Aarav_99", "Riya_VIP", "Vikram_X", "Neha_Star", "Kabir_777", "Zoya_Khan",
    "Rohan_King", "Ananya_Pro", "Surya_Boss", "Karan_007", "Meera_Roy", "Dev_Ace"
  ];
  const BOT_AVS = [1, 2, 3, 4, 5].map(n => `${SU_BASE}player_${n}.png`);
  let nameCursor = 0;
  function buildRoster(initial = false) {
    const avOrder = [0, 1, 2, 3, 4, 0].sort(() => Math.random() - 0.5);
    const luckyIdx = 3 + Math.floor(Math.random() * 3);
    return [0, 1, 2, 3, 4, 5].map(i => ({
      side: i < 3 ? "L" : "R",
      role: i === 0 ? "WINNER" : (i === luckyIdx ? "LUCKY" : ""),
      name: BOT_NAMES[(nameCursor + i) % BOT_NAMES.length],
      av: initial ? `${SU_BASE}player_${(i % 5) + 1}.png` : BOT_AVS[avOrder[i]],
      bal: initial ? [595233, 12948, 15450, 12379, 58263, 89779][i] : (14500 + Math.floor(Math.random() * 340000)),
      bets: { low: 0, seven: 0, high: 0 },
    }));
  }
  let sideBots = buildRoster(true);

  let history = [7, 10, 10, 8, 6, 8, 4, 6, 3, 5, 8, 10, 9, 7, 4, 10];
  let selectedChip = 10;
  let phase = "betting";
  let countdown = 10;
  let onlineCount = 812;
  let myBets = { low: 0, seven: 0, high: 0 };
  let totBets = { low: 0, seven: 0, high: 0 };

  const shell = el("section", "su-shell");
  shell.setAttribute("aria-label", tr("7 Up Down"));

  // Top Bar
  const topBar = el("header", "su-topbar");
  const topLeft = el("div", "su-top-left");
  const backBtn = button("", closeHubScreen);
  backBtn.className = "su-icon-btn su-back-btn";
  backBtn.setAttribute("aria-label", tr("Back"));
  backBtn.append(imgEl(`${SU_BASE}ico_back.png`, tr("Back")));

  const infoBtn = button("i", openRulesModal);
  infoBtn.className = "su-round-btn";
  infoBtn.setAttribute("aria-label", tr("Rules"));

  const potBtn = button("", () => showToast(tr("Cashback Bonus: 1.5%")));
  potBtn.className = "su-pot-btn";
  potBtn.append(imgEl(`${SU_BASE}ico_cash.png`, "₹"), el("span", "", "₹5 · 1.5%"));
  topLeft.append(backBtn, infoBtn, potBtn);

  const dealerWrap = el("div", "su-dealer-wrap");
  const clockEl = el("div", "su-clock", "10");
  dealerWrap.append(imgEl("games/7_up_down/images/dealer.png", "Dealer", "su-dealer-img"), clockEl);

  const topRight = el("div", "su-top-right");
  const addBtn = button(tr("ADD"), () => {
    inGameMusic = false;
    syncMusic();
    openAddCashScreen(500, openSevenUpArena);
  });
  addBtn.className = "su-add-btn";
  addBtn.append(imgEl(`${SU_BASE}ico_cash.png`, "₹"));
  const sndBtn = button(soundVolume ? "🔊" : "🔇", () => {
    soundVolume = soundVolume ? 0 : 80;
    musicVolume = soundVolume ? 80 : 0;
    store("codexmaster-sound", soundVolume);
    store("codexmaster-music", musicVolume);
    syncMusic();
    sndBtn.textContent = soundVolume ? "🔊" : "🔇";
  });
  sndBtn.className = "su-round-btn";
  topRight.append(addBtn, sndBtn);
  topBar.append(topLeft, dealerWrap, topRight);

  // Body (Left 3 seats | Table | Right 3 seats)
  const bodyEl = el("div", "su-body");
  const leftSide = el("aside", "su-side");
  const rightSide = el("aside", "su-side");
  const seatDom = sideBots.map(bot => {
    const card = el("div", "su-seat");
    const avWrap = el("div", "su-av-wrap");
    const avImg = imgEl(bot.av, bot.name);
    const tag = el("span", `su-role-tag${bot.role === "LUCKY" ? " is-lucky" : ""}`, bot.role);
    tag.hidden = !bot.role;
    avWrap.append(avImg, tag);
    const nm = el("div", "su-seat-name", bot.name);
    const bal = el("div", "su-seat-bal", `₹ ${bot.bal.toLocaleString("en-IN")}`);
    card.append(avWrap, nm, bal);
    (bot.side === "L" ? leftSide : rightSide).append(card);
    return { card, avWrap, avImg, tag, nm, bal };
  });

  function applySeatRoster(roster, animateSwap = false) {
    seatDom.forEach((sd, i) => {
      const b = roster[i];
      if (animateSwap) sd.card.classList.add("is-swapping");
      after(() => {
        sd.avImg.src = b.av;
        sd.nm.textContent = b.name;
        sd.bal.textContent = `₹ ${Math.round(b.bal).toLocaleString("en-IN")}`;
        sd.tag.className = `su-role-tag${b.role === "LUCKY" ? " is-lucky" : ""}`;
        sd.tag.textContent = b.role || "";
        sd.tag.hidden = !b.role;
        sd.card.classList.remove("is-swapping");
      }, animateSwap ? 150 + i * 35 : 0);
    });
  }

  const tableEl = el("div", "su-table");
  const histRow = el("div", "su-hist-row");
  const zonesWrap = el("div", "su-zones");
  const zoneDom = {};
  SU_ZONES.forEach(z => {
    const btn = button("", () => placeBet(z.key));
    btn.className = "su-zone";
    btn.setAttribute("data-zone", z.key);
    const hd = el("div", "su-zone-head");
    hd.append(el("span", `su-zone-pill ${z.cls}`, z.label), el("span", "su-zone-odds", `${z.mult}x`));
    const pit = el("div", "su-zone-pit");
    const ft = el("div", "su-zone-foot", "0/0");
    btn.append(hd, pit, ft);
    zonesWrap.append(btn);
    zoneDom[z.key] = { btn, pit, ft, count: 0 };
  });

  const cupStage = el("div", "su-cup-stage");
  cupStage.hidden = true;
  const cupImg = imgEl(`${SU_BASE}result_4_3.png`, "Dice Cup", "su-cup-img");
  const ptsBadge = el("div", "su-pts-badge", "7 Points");
  ptsBadge.hidden = true;
  cupStage.append(cupImg, ptsBadge);

  const phaseBanner = el("div", "su-phase-banner", "");
  phaseBanner.hidden = true;

  tableEl.append(histRow, zonesWrap, cupStage, phaseBanner);
  bodyEl.append(leftSide, tableEl, rightSide);

  // Footer
  const footer = el("footer", "su-footer");
  const footLeft = el("div", "su-foot-left");
  const onlineBtn = button("", () => showToast(`${tr("Online Players")}: ${onlineCount}`));
  onlineBtn.className = "su-glass-btn";
  const onlineNumEl = el("span", "su-online-badge", String(onlineCount));
  onlineBtn.append(imgEl(`${SU_BASE}ico_group.png`, "Online"), onlineNumEl);

  const mePill = el("div", "su-me-pill");
  const meBalEl = el("strong", "su-me-bal", `₹ ${fmtMoney(totalRs())}`);
  meBalEl.id = "su-wallet-bal";
  mePill.append(imgEl(profile?.photo || `${SU_BASE}ico_profile.png`, "Me"), meBalEl);
  footLeft.append(onlineBtn, mePill);

  const chipsBar = el("div", "su-chips");
  const chipBtns = SU_CHIPS.map(val => {
    const b = button("", () => {
      selectedChip = val;
      chipBtns.forEach(({ btn, v }) => btn.classList.toggle("is-selected", v === val));
      playSuSfx("rr_sfx_chip_select", 0.9, 30);
    });
    b.className = "su-chip-btn" + (val === selectedChip ? " is-selected" : "");
    b.setAttribute("aria-label", `Chip ${val}`);
    b.append(imgEl(`${JM_CHIP_BASE}chip-${val}.svg`, String(val)));
    chipsBar.append(b);
    return { btn: b, v: val };
  });

  const footRight = el("div", "su-foot-right");
  const chartBtn = button("", openStatsModal);
  chartBtn.className = "su-glass-btn su-trend-btn";
  chartBtn.append(imgEl("games/7_up_down/images/ico_trend_3d.png", "Trend"));
  footRight.append(chartBtn);

  footer.append(footLeft, chipsBar, footRight);

  const flyLayer = el("div", "su-fly-layer");
  const toastEl = el("div", "su-toast", "");
  toastEl.hidden = true;

  shell.append(topBar, bodyEl, footer, toastEl, flyLayer);
  hubScreen.replaceChildren(shell);
  hubScreen.hidden = false;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    after(() => { if (toastEl.textContent === msg) toastEl.hidden = true; }, 1700);
  }

  function renderHistory() {
    histRow.replaceChildren(...history.slice(0, 16).map((s, idx) => {
      const cls = s === 7 ? "is-seven" : (s <= 6 ? "is-low" : "is-high");
      return el("span", `su-hist-ball ${cls}${idx === 0 ? " is-new" : ""}`, String(s));
    }));
  }

  function syncUi() {
    meBalEl.textContent = `₹ ${fmtMoney(totalRs())}`;
    SU_ZONES.forEach(z => {
      zoneDom[z.key].ft.textContent = `${myBets[z.key]}/${Math.round(totBets[z.key])}`;
    });
    seatDom.forEach((sd, i) => {
      sd.bal.textContent = `₹ ${Math.round(sideBots[i].bal).toLocaleString("en-IN")}`;
    });
    renderPoints();
  }

  function flyChip(fromEl, toEl, chipVal) {
    if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fr = fromEl?.getBoundingClientRect?.();
    const trRect = toEl?.getBoundingClientRect?.();
    if (!fr?.width || !trRect?.width) return;
    const sx = fr.left + fr.width * 0.5 - 11;
    const sy = fr.top + fr.height * 0.5 - 11;
    const ex = trRect.left + trRect.width * (0.25 + Math.random() * 0.5) - 11;
    const ey = trRect.top + trRect.height * (0.25 + Math.random() * 0.5) - 11;
    const tok = imgEl(`${JM_CHIP_BASE}chip-${chipVal}.svg`, "", "su-fly-chip");
    flyLayer.append(tok);
    const anim = tok.animate?.(
      [
        { transform: `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) scale(1.05)`, opacity: 0.95 },
        { transform: `translate3d(${((sx + ex) * 0.5).toFixed(1)}px,${(Math.min(sy, ey) - 20).toFixed(1)}px,0) scale(1.15)`, opacity: 1, offset: 0.5 },
        { transform: `translate3d(${ex.toFixed(1)}px,${ey.toFixed(1)}px,0) scale(.78)`, opacity: 0.2 },
      ],
      { duration: 360, easing: "cubic-bezier(.22,.8,.36,1)", fill: "forwards" }
    );
    if (anim) anim.onfinish = () => tok.remove();
    else tok.remove();
  }

  function addMiniChip(zoneKey, val) {
    const z = zoneDom[zoneKey];
    if (!z || z.count >= 48) return;
    const ch = imgEl(`${JM_CHIP_BASE}chip-${val}.svg`, "", "su-mini-chip");
    ch.style.left = `${8 + Math.random() * 72}%`;
    ch.style.top = `${8 + Math.random() * 64}%`;
    z.pit.append(ch);
    z.count += 1;
  }

  function floatGain(parentEl, amount) {
    if (!parentEl || amount <= 0) return;
    const pop = el("div", "su-pop-win", `+${Math.round(amount)}`);
    parentEl.append(pop);
    after(() => pop.remove(), 1850);
  }

  function placeBet(zoneKey) {
    if (phase !== "betting") {
      showToast(tr("Bet Stops!"));
      return;
    }
    if (totalRs() < selectedChip) {
      showToast(tr("Insufficient cash! Tap ADD."));
      return;
    }
    wallet.cash = Math.round((wallet.cash - selectedChip) * 100) / 100;
    myBets[zoneKey] += selectedChip;
    totBets[zoneKey] += selectedChip;
    saveWallet();
    const chipOrigin = chipBtns.find(c => c.v === selectedChip)?.btn || mePill;
    flyChip(chipOrigin, zoneDom[zoneKey].pit, selectedChip);
    addMiniChip(zoneKey, selectedChip);
    playSuSfx("rr_sfx_chip_place", 0.92, 25);
    syncUi();
  }

  async function rollDiceAndSettle() {
    if (phase !== "betting") return;
    phase = "rolling";
    phaseBanner.textContent = tr("Bet Stops!");
    phaseBanner.hidden = false;
    playSuSfx("rr_sfx_wheel_stop", 0.9, 50);

    const suBetAmt = (myBets.low || 0) + (myBets.seven || 0) + (myBets.high || 0);
    const hasMyBet = suBetAmt > 0;
    let forcedSum = null;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("7_up_down", hasMyBet, suBetAmt);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value != null) {
          const cv = String(ctrl.custom_value).trim().toLowerCase();
          if (/^\d+$/.test(cv)) {
            const n = parseInt(cv, 10);
            if (n >= 2 && n <= 12) forcedSum = n;
          } else if (cv === "low" || cv === "down" || cv === "2-6" || cv === "l" || cv === "d") {
            forcedSum = 2 + Math.floor(Math.random() * 5);
          } else if (cv === "seven" || cv === "s" || cv === "lucky7") {
            forcedSum = 7;
          } else if (cv === "high" || cv === "up" || cv === "8-12" || cv === "h" || cv === "u") {
            forcedSum = 8 + Math.floor(Math.random() * 5);
          }
        } else if (hasMyBet && ctrl && ctrl.mode === "force_lose") {
          const zones = [["low", myBets.low || 0], ["high", myBets.high || 0], ["seven", myBets.seven || 0]].sort((a, b) => a[1] - b[1]);
          const z = zones[0][0];
          forcedSum = z === "low" ? (2 + Math.floor(Math.random() * 5)) : (z === "high" ? (8 + Math.floor(Math.random() * 5)) : 7);
        } else if (hasMyBet && ctrl && ctrl.mode === "force_win") {
          const zones = [["low", myBets.low || 0], ["high", myBets.high || 0], ["seven", myBets.seven || 0]].sort((a, b) => b[1] - a[1]);
          const z = zones[0][0];
          forcedSum = z === "low" ? (2 + Math.floor(Math.random() * 5)) : (z === "high" ? (8 + Math.floor(Math.random() * 5)) : 7);
        }
      } catch {}
    }
    if (!alive) return;

    let d1 = 1 + Math.floor(Math.random() * 6);
    let d2 = 1 + Math.floor(Math.random() * 6);
    if (forcedSum !== null) {
      const pairs = [];
      for (let a = 1; a <= 6; a++) {
        const b = forcedSum - a;
        if (b >= 1 && b <= 6) pairs.push([a, b]);
      }
      if (pairs.length) [d1, d2] = pairs[Math.floor(Math.random() * pairs.length)];
    }
    const sum = d1 + d2;
    const winKey = sum === 7 ? "seven" : (sum <= 6 ? "low" : "high");
    const winMult = winKey === "seven" ? 5 : 2;

    after(() => {
      phaseBanner.hidden = true;
      cupImg.src = `${SU_BASE}roll_${d1}_${d2}.gif`;
      ptsBadge.hidden = true;
      cupStage.hidden = false;
      playSuSfx("rr_sfx_ball_drop", 0.95, 50);
    }, 650);

    after(() => {
      cupImg.src = `${SU_BASE}result_${d1}_${d2}.png`;
      ptsBadge.textContent = `${sum} Points`;
      ptsBadge.hidden = false;
      playSuSfx("rr_sfx_win", 0.95, 50);
    }, 2450);

    after(() => {
      cupStage.hidden = true;
      phase = "payout";
      history.unshift(sum);
      try{const _suLbl=sum===7?"7":(sum<7?("DN "+sum):("UP "+sum));fetch("https://galexy.zutech.online/api/game/round",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game_slug:"7_up_down",outcome:_suLbl})}).catch(()=>{});}catch{} // __cxg_rr_su
      if (history.length > 24) history = history.slice(0, 24);
      renderHistory();

      SU_ZONES.forEach(z => {
        if (z.key === winKey) zoneDom[z.key].btn.classList.add("is-win");
        else { zoneDom[z.key].pit.replaceChildren(); zoneDom[z.key].count = 0; }
      });

      const myWin = Math.round(myBets[winKey] * winMult * 100) / 100;
      if (myWin > 0) {
        wallet.cash = Math.round((wallet.cash + myWin) * 100) / 100;
        saveWallet();
        for (let k = 0; k < 3; k++) after(() => flyChip(zoneDom[winKey].pit, mePill, 1000), k * 90);
        floatGain(mePill, myWin);
        showToast(`${tr("YOU WIN")} ₹${fmtMoney(myWin)}!`);
        playSuSfx("rr_sfx_big_win", 1.0, 80);
      }

      sideBots.forEach((bot, idx) => {
        const gain = Math.round(bot.bets[winKey] * winMult);
        if (gain > 0) {
          bot.bal += gain;
          seatDom[idx].card.classList.add("is-win");
          for (let k = 0; k < 2; k++) after(() => flyChip(zoneDom[winKey].pit, seatDom[idx].avWrap, 100), k * 100);
          floatGain(seatDom[idx].card, gain);
        }
      });
      syncUi();

      after(() => {
        nameCursor = (nameCursor + 3 + Math.floor(Math.random() * 4)) % BOT_NAMES.length;
        sideBots = buildRoster(false);
        applySeatRoster(sideBots, true);
        startRound();
      }, 2600);
    }, 3400);
  }

  function startRound() {
    phase = "betting";
    countdown = 10;
    onlineCount = 780 + Math.floor(Math.random() * 90);
    onlineNumEl.textContent = String(onlineCount);
    myBets = { low: 0, seven: 0, high: 0 };
    totBets = { low: 0, seven: 0, high: 0 };
    sideBots.forEach((b, i) => {
      b.bets = { low: 0, seven: 0, high: 0 };
      seatDom[i].card.classList.remove("is-win");
    });
    SU_ZONES.forEach(z => {
      zoneDom[z.key].btn.classList.remove("is-win");
      zoneDom[z.key].pit.replaceChildren();
      zoneDom[z.key].count = 0;
    });
    clockEl.textContent = "10";
    clockEl.classList.remove("is-urg");
    phaseBanner.textContent = tr("Bet Begins");
    phaseBanner.hidden = false;
    after(() => { phaseBanner.hidden = true; }, 750);
    playSuSfx("rr_sfx_round_start", 0.9, 60);
    syncUi();
  }

  function openRulesModal() {
    const dlg = el("dialog", "su-modal"), hd = el("div", "su-m-head"), xBtn = button("✕", () => dlg.close());
    xBtn.className = "su-m-close";
    hd.append(el("h3", "", `🎲 ${tr("7 Up Down Rules")}`), xBtn);
    const body = el("div", "su-m-body");
    [["2 - 6 (DOWN)", "2x Payout"], ["7 (LUCKY 7)", "5x Payout"], ["8 - 12 (UP)", "2x Payout"]].forEach(([k, v]) => {
      const r = el("div", "su-m-row");
      r.append(el("span", "", k), el("span", "su-m-badge", v));
      body.append(r);
    });
    dlg.append(hd, body); shell.append(dlg); dlg.addEventListener("close", () => dlg.remove(), { once: true }); dlg.showModal();
  }

  function openStatsModal() {
    const dlg = el("dialog", "su-modal"), hd = el("div", "su-m-head"), xBtn = button("✕", () => dlg.close());
    xBtn.className = "su-m-close";
    hd.append(el("h3", "", `📊 ${tr("Recent Rolls")}`), xBtn);
    const body = el("div", "su-m-body");
    const n = Math.max(1, history.length);
    const lowP = Math.round((history.filter(v => v <= 6).length / n) * 100);
    const sevP = Math.round((history.filter(v => v === 7).length / n) * 100);
    const highP = Math.max(0, 100 - lowP - sevP);
    [["2 - 6 (DOWN)", `${lowP}%`], ["7 (LUCKY 7)", `${sevP}%`], ["8 - 12 (UP)", `${highP}%`]].forEach(([k, v]) => {
      const r = el("div", "su-m-row");
      r.append(el("span", "", k), el("span", "su-m-badge", v));
      body.append(r);
    });
    dlg.append(hd, body); shell.append(dlg); dlg.addEventListener("close", () => dlg.remove(), { once: true }); dlg.showModal();
  }

  const BOT_CHIP_POOL = [10, 10, 50, 50, 100, 1000];
  every(() => {
    if (phase !== "betting") return;
    const keys = ["low", "seven", "high"];
    for (let k = 0; k < 4; k++) {
      const zKey = keys[Math.floor(Math.random() * 3)];
      const val = BOT_CHIP_POOL[Math.floor(Math.random() * BOT_CHIP_POOL.length)];
      const bIdx = Math.floor(Math.random() * sideBots.length);
      if (sideBots[bIdx].bal >= val) {
        sideBots[bIdx].bal -= val;
        sideBots[bIdx].bets[zKey] += val;
      }
      totBets[zKey] += val;
      addMiniChip(zKey, val);
      if (flyLayer.children.length < 20) flyChip(k === 0 ? onlineBtn : seatDom[bIdx].avWrap, zoneDom[zKey].pit, val);
    }
    syncUi();
  }, 480);

  every(() => {
    if (phase !== "betting") return;
    countdown -= 1;
    if (countdown <= 0) {
      clockEl.textContent = "0";
      rollDiceAndSettle();
      return;
    }
    clockEl.textContent = String(countdown);
    const isUrg = countdown <= 3;
    clockEl.classList.toggle("is-urg", isUrg);
    playSuSfx(isUrg ? "rr_sfx_warn" : "rr_sfx_tick", 0.65, 200);
  }, 1000);

  hubCleanup = () => {
    alive = false;
    while (timers.length) clearTimeout(timers.pop());
    while (intervals.length) clearInterval(intervals.pop());
    flyLayer.replaceChildren();
    if (inGameMusic === "games/roulette_vip/audio/rr_bgm_lounge.wav") inGameMusic = false;
  };

  renderHistory();
  startRound();
}

window.GameModules = window.GameModules || {};
window.GameModules["7_up_down"] = { slug: "7_up_down", name: "7 Up Down", open() { openSevenUpArena(); } };

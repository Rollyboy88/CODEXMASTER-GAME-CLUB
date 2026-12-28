"use strict";

const avPlaneImg = new Image();
avPlaneImg.src = "games/aviator/images/aviator-plane.png";
function ensurePlaneCrashLoaded() { preloadSfx("games/aviator/audio/plane-crash.mp3"); }
function playPlaneCrash() { playSfxFile("games/aviator/audio/plane-crash.mp3", 0.25); }

function openAviator() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-aviator";
  inGameMusic = "games/aviator/audio/bgm.mp3";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(true); } catch {}

  let alive = true;
  let rafId = 0;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };
  hubCleanup = () => {
    alive = false;
    cancelAnimationFrame(rafId);
    timers.forEach(clearTimeout);
    intervals.forEach(clearInterval);
    try { planeCrashAudio.pause(); planeCrashAudio.currentTime = 0; } catch {}
    if (inGameMusic && String(inGameMusic).includes("aviator")) inGameMusic = false;
    try { window.CodexTts?.setPortrait?.(false); } catch {}
  };

  const avHistory = [1.04, 5.55, 35.63, 25.20, 1.09, 2.22, 1.48, 3.85, 12.40, 1.72, 2.08, 4.19];
  const botNames = ["player_vyjhr", "player_2...", "Ankit", "player_P...", "player_y...", "player_U...", "Hard", "player_c...", "player_e...", "player_4..."];
  const fmtAmt = n => {
    const v = Math.round(Number(n) * 100) / 100;
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, "");
  };

  let avPhase = "waiting"; // waiting | starting | flying | crashed
  let mult = 1.0;
  let crashAt = 2.0;
  let phaseStart = performance.now();
  let waitDuration = 4200;
  let pingMs = 47;
  let liveBetsCount = 114;
  let botBets = [];
  let lastPx = 56;
  let lastPy = 140;

  const shell = el("div", "av-shell");

  // Top Header
  const topBar = el("header", "av-top");
  const leftTools = el("div", "av-top-left");
  const backBtn = button("←", closeHubScreen);
  backBtn.className = "av-ico-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  const helpBtn = button("?", () => showToast(tr("Place bet before takeoff and tap Cash Out before the plane flies away!")));
  helpBtn.className = "av-ico-btn is-help";
  const pingWrap = el("div", "av-ping is-good");
  const pingBars = el("span", "av-bars");
  pingBars.append(el("i"), el("i"), el("i"));
  const pingTxt = el("small", "", "47ms");
  pingWrap.append(pingBars, pingTxt);
  function syncPing(ms) {
    pingTxt.textContent = `${ms}ms`;
    pingWrap.classList.remove("is-good", "is-mid", "is-bad");
    pingWrap.classList.add(ms < 70 ? "is-good" : ms <= 135 ? "is-mid" : "is-bad");
  }
  syncPing(pingMs);
  leftTools.append(backBtn, helpBtn, pingWrap);

  const rightTools = el("div", "av-top-right");
  const balWrap = el("div", "av-bal-wrap");
  const balText = el("strong", "", fmtAmt(totalRs()));
  balWrap.append(el("span", "tp-top-coin", "₹"), balText);
  const addBtn = button(tr("ADD"), () => openAddCashScreen(500, openAviator));
  addBtn.className = "av-add-btn";
  const sndBtn = button("", () => {
    const turnOn = !(musicVolume > 0 || soundVolume > 0);
    musicVolume = turnOn ? 65 : 0;
    soundVolume = turnOn ? 50 : 0;
    store("codexmaster-music", musicVolume);
    store("codexmaster-sound", soundVolume);
    syncMusic();
    syncSoundBtn();
    showToast(tr(turnOn ? "Sound & Music ON" : "Sound & Music OFF"));
  });
  function syncSoundBtn() {
    const on = musicVolume > 0 || soundVolume > 0;
    sndBtn.textContent = on ? "🔊" : "🔇";
    sndBtn.className = `av-ico-btn av-snd-btn ${on ? "is-on" : "is-off"}`;
    sndBtn.setAttribute("aria-label", tr(on ? "Sound & Music ON" : "Sound & Music OFF"));
  }
  syncSoundBtn();
  const menuBtn = button("≡", () => openAvSettings());
  menuBtn.className = "av-ico-btn";
  rightTools.append(balWrap, addBtn, sndBtn, menuBtn);
  topBar.append(leftTools, rightTools);

  // History Strip
  const histBar = el("div", "av-hist-strip");
  const histRow = el("div", "av-hist-row");
  let histExpanded = false;
  const histDrop = el("div", "av-hist-drop");
  histDrop.hidden = true;
  const histToggle = button("🕒 ▾", () => {
    histExpanded = !histExpanded;
    histDrop.hidden = !histExpanded;
  });
  histToggle.className = "av-hist-toggle";
  histBar.append(histRow, histToggle, histDrop);

  function chipTierClass(v) {
    if (v >= 10) return "av-m-pink";
    if (v >= 2) return "av-m-violet";
    return "av-m-cyan";
  }
  function renderHistory() {
    histRow.replaceChildren(...avHistory.slice(0, 7).map(v => el("span", `av-hist-pill ${chipTierClass(v)}`, v.toFixed(2) + "x")));
    histDrop.replaceChildren(...avHistory.slice(0, 24).map(v => el("span", `av-hist-pill ${chipTierClass(v)}`, v.toFixed(2) + "x")));
  }

  // Flight Stage
  const stage = el("div", "av-stage");
  const canvas = document.createElement("canvas");
  canvas.className = "av-canvas";
  const overlay = el("div", "av-stage-overlay");
  const propSpin = el("div", "av-prop-spin", "✦");
  const waitTitle = el("div", "av-wait-title", tr("WAITING FOR NEXT ROUND"));
  const waitBar = el("div", "av-wait-bar");
  const waitFill = el("span", "av-wait-fill");
  waitBar.append(waitFill);
  const multDisplay = el("div", "av-mult", "1.00x");
  const flewLabel = el("div", "av-flew-label", tr("FLEW AWAY!"));
  flewLabel.hidden = true;
  overlay.append(propSpin, waitTitle, waitBar, flewLabel, multDisplay);
  stage.append(canvas, overlay);

  // Dual Bet Panels
  const panels = [0, 1].map(idx => createBetPanel(idx));
  function createBetPanel(slotIdx) {
    const state = {
      stake: 10,
      status: "idle", // idle | queued | active | cashed
      betAmt: 0,
      autoBet: false,
      autoCash: false,
      autoCashVal: 1.1,
      cashOutMult: 0,
      cashOutWin: 0
    };

    const box = el("section", "av-bet-panel");
    const hdr = el("div", "av-bp-head", tr("BET"));
    const mainRow = el("div", "av-bp-main");

    const leftCol = el("div", "av-bp-left");
    const stepper = el("div", "av-stepper");
    const minusBtn = button("−", () => {
      if (state.status === "active" || state.status === "queued") return;
      state.stake = Math.max(10, state.stake - (state.stake >= 1000 ? 100 : 10));
      syncPanel();
    });
    const stakeVal = el("strong", "av-stake-val", String(state.stake));
    const plusBtn = button("+", () => {
      if (state.status === "active" || state.status === "queued") return;
      state.stake = Math.min(10000, state.stake + (state.stake >= 1000 ? 100 : 10));
      syncPanel();
    });
    stepper.append(minusBtn, stakeVal, plusBtn);

    const quickGrid = el("div", "av-quick-grid");
    for (const q of [100, 500, 2000, 10000]) {
      const qb = button(String(q), () => {
        if (state.status === "active" || state.status === "queued") return;
        state.stake = q;
        syncPanel();
      });
      quickGrid.append(qb);
    }
    leftCol.append(stepper, quickGrid);

    const actionBtn = button("", () => handlePanelClick());
    actionBtn.className = "av-bp-btn is-bet";
    const actTop = el("strong", "", tr("BET"));
    const actSub = el("small", "", `₹${state.stake}`);
    actionBtn.append(actTop, actSub);
    mainRow.append(leftCol, actionBtn);

    const toggleRow = el("div", "av-bp-toggles");
    const abWrap = el("label", "av-toggle-lbl");
    const abChk = document.createElement("input");
    abChk.type = "checkbox";
    abChk.onchange = () => { state.autoBet = abChk.checked; };
    abWrap.append(el("span", "", tr("Auto Bet")), abChk, el("i", "av-switch"));

    const acWrap = el("div", "av-ac-wrap");
    const acLbl = el("label", "av-toggle-lbl");
    const acChk = document.createElement("input");
    acChk.type = "checkbox";
    acChk.onchange = () => { state.autoCash = acChk.checked; };
    acLbl.append(el("span", "", tr("Auto Cash Out")), acChk, el("i", "av-switch"));

    const acInput = document.createElement("input");
    acInput.type = "number";
    acInput.className = "av-ac-input";
    acInput.min = "1.01";
    acInput.max = "100";
    acInput.step = "0.1";
    acInput.value = "1.1";
    acInput.onchange = () => {
      const v = parseFloat(acInput.value);
      state.autoCashVal = Number.isFinite(v) && v >= 1.01 ? Math.min(100, Math.round(v * 100) / 100) : 1.1;
      acInput.value = String(state.autoCashVal);
    };
    acWrap.append(acLbl, acInput, el("small", "", "x"));
    toggleRow.append(abWrap, acWrap);

    box.append(hdr, mainRow, toggleRow);

    function handlePanelClick() {
      syncMusic();
      ensurePlaneCrashLoaded();
      if (state.status === "idle") {
        if (totalRs() < state.stake) {
          showToast(tr("Insufficient balance — tap ADD."));
          return;
        }
        wallet.cash = Math.max(0, Math.round((wallet.cash - state.stake) * 100) / 100);
        saveWallet();
        state.betAmt = state.stake;
        state.cashOutMult = 0;
        state.cashOutWin = 0;
        if (avPhase === "waiting") {
          state.status = "active";
          playCoinDrop();
        } else {
          state.status = "queued";
        }
        syncAll();
        renderAllBets();
      } else if (state.status === "queued" || (state.status === "active" && avPhase === "waiting")) {
        wallet.cash = Math.round((wallet.cash + state.betAmt) * 100) / 100;
        saveWallet();
        state.status = "idle";
        state.betAmt = 0;
        syncAll();
        renderAllBets();
      } else if (state.status === "active" && avPhase === "flying") {
        cashOutPanel(state);
      }
    }

    function syncPanel() {
      stakeVal.textContent = String(state.stake);
      if (state.status === "idle") {
        actionBtn.className = "av-bp-btn is-bet";
        actTop.textContent = tr("BET");
        actSub.textContent = `₹${state.stake}`;
      } else if (state.status === "queued" || (state.status === "active" && avPhase === "waiting")) {
        actionBtn.className = "av-bp-btn is-cancel";
        actTop.textContent = tr("Cancel");
        actSub.textContent = state.status === "queued" ? tr("Next Round") : `₹${state.betAmt}`;
      } else if (state.status === "active" && avPhase === "starting") {
        actionBtn.className = "av-bp-btn is-cancel";
        actTop.textContent = tr("WAIT");
        actSub.textContent = `₹${state.betAmt}`;
      } else if (state.status === "active" && avPhase === "flying") {
        actionBtn.className = "av-bp-btn is-cash";
        actTop.textContent = tr("CASH OUT");
        actSub.textContent = `₹${(state.betAmt * mult).toFixed(2)}`;
      }
    }

    return { box, state, syncPanel };
  }

  function cashOutPanel(state) {
    if (state.status !== "active" || avPhase !== "flying") return;
    const win = Math.round(state.betAmt * mult * 100) / 100;
    state.status = "idle";
    state.cashOutMult = mult;
    state.cashOutWin = win;
    wallet.cash = Math.round((wallet.cash + win) * 100) / 100;
    saveWallet();
    playTone(880, soundVolume, 0.16);
    showToast(tr("You cashed out ₹{0} ({1}x)!", fmtAmt(win), mult.toFixed(2)));
    syncAll();
    renderAllBets();
  }

  // All Bets List
  const betsCard = el("section", "av-bets-card");
  const betsHead = el("div", "av-bets-head", tr("ALL BETS: {0}", liveBetsCount));
  const betsCols = el("div", "av-bets-cols");
  betsCols.append(el("span", "", tr("User")), el("span", "", tr("Bet INR")), el("span", "", "X"), el("span", "", tr("Cash out INR")));
  const betsList = el("div", "av-bets-list");
  betsCard.append(betsHead, betsCols, betsList);

  const toast = el("div", "dt-toast");
  toast.hidden = true;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    after(() => { toast.hidden = true; }, 2300);
  }

  function openAvSettings() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("Settings")), cx);
    const wrap = el("div", "ra-settings-body");
    for (const [lbl, ico, isOn, setFn] of [
      ["Sound", "🔊", () => soundVolume > 0, on => { soundVolume = on ? 45 : 0; store("codexmaster-sound", soundVolume); syncSoundBtn(); }],
      ["Music", "♫", () => musicVolume > 0, on => { musicVolume = on ? 60 : 0; store("codexmaster-music", musicVolume); syncMusic(); syncSoundBtn(); }]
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

  function genBots() {
    liveBetsCount = 110 + Math.floor(Math.random() * 14);
    betsHead.textContent = tr("ALL BETS: {0}", liveBetsCount);
    botBets = botNames.map((n, idx) => {
      const bet = [10, 20, 30, 60, 100, 130, 150, 200, 650][Math.floor(Math.random() * 9)];
      const target = Math.random() < 0.72 ? (1.15 + Math.random() * 2.8) : 99;
      return { name: n, av: (idx * 3 + Math.floor(Math.random() * 3)) % 12, bet, target, cashed: 0, out: 0 };
    });
  }

  function renderAllBets() {
    const rows = [];
    for (const p of panels) {
      if (p.state.status === "active" || p.state.cashOutWin > 0) {
        const won = p.state.cashOutWin > 0;
        const row = el("div", won ? "av-bet-row is-won" : "av-bet-row is-me");
        const uCol = el("span", "av-user-cell");
        const av = el("span", "avatar-sprite av-row-av");
        applyAvatar(av);
        uCol.append(av, el("b", "", profile?.name || tr("You")));
        row.append(
          uCol,
          el("span", "", `₹${won ? fmtAmt(p.state.betAmt || p.state.stake) : fmtAmt(p.state.betAmt)}`),
          el("span", "av-x-cell", won ? p.state.cashOutMult.toFixed(2) + "x" : ""),
          el("strong", "av-out-cell", won ? `₹${fmtAmt(p.state.cashOutWin)}` : "")
        );
        rows.push(row);
      }
    }
    for (const b of botBets) {
      const row = el("div", b.cashed > 0 ? "av-bet-row is-won" : "av-bet-row");
      const uCol = el("span", "av-user-cell");
      const av = el("span", "avatar-sprite av-row-av");
      applyAvatar(av, { avatarIndex: b.av });
      uCol.append(av, el("b", "", b.name));
      row.append(
        uCol,
        el("span", "", `₹${b.bet}`),
        el("span", "av-x-cell", b.cashed > 0 ? b.cashed.toFixed(2) + "x" : ""),
        el("strong", "av-out-cell", b.cashed > 0 ? `₹${fmtAmt(b.out)}` : "")
      );
      rows.push(row);
    }
    betsList.replaceChildren(...rows);
  }

  function syncAll() {
    balText.textContent = fmtAmt(totalRs());
    renderPoints();
    panels.forEach(p => p.syncPanel());
  }

  function pickCrashPoint() {
    const r = Math.random();
    if (r < 0.08) return 1.0 + Math.random() * 0.08;
    if (r < 0.42) return 1.12 + Math.random() * 0.95;
    if (r < 0.78) return 2.0 + Math.random() * 2.2;
    if (r < 0.94) return 4.2 + Math.random() * 6.5;
    return 11.0 + Math.random() * 26.0;
  }

  function startWaiting() {
    avPhase = "waiting";
    mult = 1.0;
    phaseStart = performance.now();
    flewLabel.hidden = true;
    multDisplay.hidden = true;
    propSpin.hidden = false;
    waitTitle.hidden = false;
    waitBar.hidden = false;
    genBots();
    panels.forEach(p => {
      p.state.cashOutWin = 0;
      p.state.cashOutMult = 0;
      if (p.state.status === "queued") {
        p.state.status = "active";
        playCoinDrop();
      } else if (p.state.autoBet && p.state.status === "idle" && totalRs() >= p.state.stake) {
        wallet.cash = Math.max(0, Math.round((wallet.cash - p.state.stake) * 100) / 100);
        saveWallet();
        p.state.betAmt = p.state.stake;
        p.state.status = "active";
        playCoinDrop();
      }
    });
    syncAll();
    renderAllBets();
  }

  async function startFlying() {
    if (avPhase !== "waiting") return;
    avPhase = "starting";
    mult = 1.0;
    waitFill.style.width = "0%";
    syncAll();
    const activeBetAmt = panels.reduce((s, p) => s + (p.state.status === "active" ? (Number(p.state.betAmt) || 0) : 0), 0);
    const hasPlayerBet = activeBetAmt > 0;
    let forcedCrash = null;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("aviator", hasPlayerBet, activeBetAmt);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value != null) {
          const v = parseFloat(String(ctrl.custom_value).replace(/[^0-9.]/g, ""));
          if (Number.isFinite(v) && v >= 1.0 && v <= 1000) forcedCrash = v;
        } else if (hasPlayerBet && ctrl && ctrl.mode === "force_lose") {
          forcedCrash = 1.01 + Math.random() * 0.16;
        } else if (hasPlayerBet && ctrl && ctrl.mode === "force_win") {
          forcedCrash = 2.6 + Math.random() * 5.2;
        }
      } catch {}
    }
    if (!alive || avPhase !== "starting") return;
    crashAt = forcedCrash !== null ? forcedCrash : pickCrashPoint();
    phaseStart = performance.now();
    avPhase = "flying";
    propSpin.hidden = true;
    waitTitle.hidden = true;
    waitBar.hidden = true;
    flewLabel.hidden = true;
    multDisplay.hidden = false;
    multDisplay.textContent = "1.00x";
    multDisplay.className = "av-mult";
    syncAll();
  }

  function triggerCrash() {
    avPhase = "crashed";
    phaseStart = performance.now();
    mult = crashAt;
    multDisplay.textContent = mult.toFixed(2) + "x";
    multDisplay.className = "av-mult is-crash";
    flewLabel.hidden = false;
    playPlaneCrash();
    avHistory.unshift(Math.round(crashAt * 100) / 100);
    try{fetch("https://galexy.zutech.online/api/game/round",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game_slug:"aviator",outcome:(crashAt.toFixed(2)+"x")})}).catch(()=>{});}catch{} // __cxg_rr_av
    if (avHistory.length > 30) avHistory.pop();
    renderHistory();
    panels.forEach(p => {
      if (p.state.status === "active") {
        p.state.status = "idle";
        p.state.betAmt = 0;
      }
    });
    syncAll();
    after(startWaiting, 2300);
  }

  function drawPlane(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (avPlaneImg.complete && avPlaneImg.naturalWidth > 0) {
      const pw = Math.min(74, Math.max(56, (canvas.clientWidth || 340) * 0.175));
      const ph = pw * (avPlaneImg.naturalHeight / avPlaneImg.naturalWidth);
      ctx.shadowColor = "rgba(239,68,68,0.52)";
      ctx.shadowBlur = 9;
      ctx.drawImage(avPlaneImg, -pw * 0.44, -ph * 0.78, pw, ph);
    } else {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(-22, 4);
      ctx.lineTo(14, -4);
      ctx.lineTo(22, 1);
      ctx.lineTo(12, 8);
      ctx.lineTo(-14, 9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(-18, -3);
      ctx.lineTo(8, -10);
      ctx.lineTo(6, -3);
      ctx.lineTo(-22, 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fca5a5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(22, 2, 2.5, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function frame(now) {
    if (!alive) return;
    const w = canvas.clientWidth || 340;
    const h = canvas.clientHeight || 180;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Radiating dark rays
    ctx.save();
    ctx.translate(w * 0.5, h * 0.85);
    const spin = now * 0.00018;
    for (let i = 0; i < 16; i++) {
      const a0 = spin + (i * Math.PI * 2) / 16;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, Math.max(w, h) * 1.4, a0, a0 + Math.PI / 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    if (avPhase === "waiting") {
      const elapsed = now - phaseStart;
      const pct = Math.max(0, 1 - elapsed / waitDuration);
      waitFill.style.width = `${pct * 100}%`;
      lastPx = 42;
      lastPy = h - 18;
      drawPlane(ctx, lastPx, lastPy, -0.06);
      if (elapsed >= waitDuration) startFlying();
    } else if (avPhase === "starting") {
      waitFill.style.width = "0%";
      lastPx = 42;
      lastPy = h - 18;
      drawPlane(ctx, lastPx, lastPy, -0.06);
    } else if (avPhase === "flying") {
      const sec = (now - phaseStart) / 1000;
      mult = Math.exp(0.115 * sec * Math.min(2.4, 1 + sec * 0.06));
      if (mult >= crashAt) {
        triggerCrash();
      } else {
        multDisplay.textContent = mult.toFixed(2) + "x";
        let changed = false;
        botBets.forEach(b => {
          if (b.cashed === 0 && mult >= b.target) {
            b.cashed = Math.round(mult * 100) / 100;
            b.out = Math.round(b.bet * b.cashed * 100) / 100;
            changed = true;
          }
        });
        if (changed) renderAllBets();
        panels.forEach(p => {
          if (p.state.status === "active") {
            if (p.state.autoCash && mult >= p.state.autoCashVal) {
              cashOutPanel(p.state);
            } else {
              p.syncPanel();
            }
          }
        });
        const tNorm = Math.min(1, sec / 5.5);
        const px = 40 + tNorm * (w - 86);
        const py = h - 20 - Math.pow(tNorm, 1.38) * (h - 62) + Math.sin(sec * 3.8) * 3;
        lastPx = px;
        lastPy = py;
        const grad = ctx.createLinearGradient(0, py, 0, h);
        grad.addColorStop(0, "rgba(220,38,38,0.52)");
        grad.addColorStop(1, "rgba(220,38,38,0.06)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(16, h - 14);
        ctx.quadraticCurveTo(px * 0.52, h - 16, px, py);
        ctx.lineTo(px, h - 14);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(16, h - 14);
        ctx.quadraticCurveTo(px * 0.52, h - 16, px, py);
        ctx.stroke();

        drawPlane(ctx, px, py, -0.26 + Math.cos(sec * 3.8) * 0.04);
      }
    } else if (avPhase === "crashed") {
      const elapsed = (now - phaseStart) / 1000;
      if (elapsed < 0.75) {
        drawPlane(ctx, lastPx + elapsed * 240, lastPy - elapsed * 145, -0.38);
      }
    }
    rafId = requestAnimationFrame(frame);
  }

  every(() => {
    if (navigator.onLine === false) {
      pingMs = 240;
    } else {
      const r = Math.random();
      pingMs = r < 0.62 ? 22 + Math.floor(Math.random() * 44) : r < 0.86 ? 74 + Math.floor(Math.random() * 56) : 142 + Math.floor(Math.random() * 64);
    }
    syncPing(pingMs);
  }, 1800);

  shell.append(topBar, histBar, stage, panels[0].box, panels[1].box, betsCard);
  hubScreen.replaceChildren(shell, toast);
  hubScreen.hidden = false;
  ensurePlaneCrashLoaded();
  renderHistory();
  startWaiting();
  rafId = requestAnimationFrame(frame);
}

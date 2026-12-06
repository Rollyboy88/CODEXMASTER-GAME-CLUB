"use strict";

function openStreetRace() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-street-race";
  inGameMusic = "games/street_race/audio/bgm.wav";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(false); } catch {}

  let alive = true;
  let rafId = 0;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };

  const SR_AUDIO = {
    click: "games/street_race/audio/ui_click.wav",
    tick: "games/street_race/audio/countdown_tick.wav",
    start: "games/street_race/audio/start_signal.wav",
    accel: "games/street_race/audio/acceleration.wav",
    nitro: "games/street_race/audio/nitro_boost.wav",
    skid: "games/street_race/audio/tyre_skid.wav",
    crash: "games/street_race/audio/collision.wav",
    win: "games/street_race/audio/race_finish.wav",
    idle: "games/street_race/audio/engine_idle.wav",
  };
  const playSfx = (key, volScale = 0.8) => {
    if (!soundVolume || document.hidden) return;
    const src = SR_AUDIO[key];
    if (!src) return;
    try {
      const a = new Audio(src);
      a.volume = Math.min(1, Math.max(0.05, (soundVolume / 100) * volScale));
      a.play().catch(() => {});
    } catch {}
  };

  hubCleanup = () => {
    alive = false;
    cancelAnimationFrame(rafId);
    while (timers.length) clearTimeout(timers.pop());
    while (intervals.length) clearInterval(intervals.pop());
    if (inGameMusic === "games/street_race/audio/bgm.wav") inGameMusic = false;
  };

  const fmtAmt = n => {
    const v = Math.round(Number(n) * 100) / 100;
    return v.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
  };

  let phase = "betting"; // betting | running | crashed
  let mult = 1.00;
  let crashAt = 2.00;
  let waitSec = 6;
  let raceStartPerf = 0;
  let crashPerf = 0;
  let scrollDist = 0;
  let lastPerf = 0;
  let myCarSkin = 1; // 0: yellow, 1: teal (matching reference hero foreground)
  let stakeAmt = 10;
  const STAKES = [10, 20, 50, 100, 200, 500, 1000, 5000];
  let betActive = false;
  let cashedOut = false;
  let nextQueued = false;
  let autoBetOn = false;
  let autoCashOn = false;
  let autoCashTarget = 1.1;
  let onlineCount = 141 + Math.floor(Math.random() * 24);
  let nitroPlayed = false;
  const history = [1.04, 1.14, 5.61, 2.52, 1.02, 3.89, 1.31, 2.63, 4.40, 4.86, 1.80];

  const RIVAL_POOL = [
    "player_eQhu1", "Hsjd", "LALKU KUMAR", "Banna Jaydeep", "player_8jWVY",
    "Shipu Kumar", "Vikram_GT", "Aarav_99", "Riya_Turbo", "player_kZ0P1"
  ];
  let rivals = [];
  const popups = [];
  const particles = [];
  const smokeClouds = [];
  const speedStreaks = Array.from({ length: 18 }, (_, i) => ({
    t: Math.random(),
    laneOffset: (Math.random() - 0.5) * 1.4,
    len: 40 + Math.random() * 90,
    spd: 0.9 + (i % 5) * 0.25,
    hue: i % 3 === 0 ? "rgba(56,189,248," : (i % 3 === 1 ? "rgba(250,204,21," : "rgba(255,255,255,"),
  }));

  function resetRivals() {
    const names = [...RIVAL_POOL].sort(() => Math.random() - 0.5).slice(0, 4);
    rivals = names.map((nm, i) => ({
      name: nm,
      target: Number((1.10 + i * 0.24 + Math.random() * 0.35).toFixed(2)),
      cashed: false,
      bet: [20, 50, 100, 200][i % 4],
    }));
  }

  const imgPre = src => {
    const i = typeof Image === "function" ? new Image() : null;
    if (i) i.src = src;
    return i;
  };
  const cityImg = imgPre("games/street_race/scene/city_clean.png");
  const yellowCarImg = imgPre("games/street_race/cars/yellow.png");
  const tealCarImg = imgPre("games/street_race/cars/teal.png");

  const shell = el("section", "sr-shell");

  // Top HUD
  const top = el("header", "sr-top");
  const topLeft = el("div", "sr-top-left");
  const backBtn = button("", () => { playSfx("click"); closeHubScreen(); });
  backBtn.className = "sr-nav-btn";
  backBtn.setAttribute("aria-label", tr("Back"));
  const backImg = document.createElement("img");
  backImg.src = "games/street_race/nav/back.png";
  backBtn.append(backImg);

  const infoBtn = button("i", () => { playSfx("click"); guideOverlay.hidden = false; });
  infoBtn.className = "sr-nav-btn";
  infoBtn.setAttribute("aria-label", tr("Rules"));

  const sndBtn = button(soundVolume > 0 ? "🔊" : "🔇", () => {
    soundVolume = soundVolume > 0 ? 0 : 45;
    musicVolume = soundVolume > 0 ? 60 : 0;
    store("codexmaster-sound", soundVolume);
    store("codexmaster-music", musicVolume);
    syncMusic();
    sndBtn.textContent = soundVolume > 0 ? "🔊" : "🔇";
  });
  sndBtn.className = "sr-nav-btn";
  topLeft.append(backBtn, infoBtn, sndBtn);

  const histBar = el("div", "sr-hist-bar");
  function renderHist() {
    histBar.replaceChildren(...history.slice(0, 14).map(v => {
      const cls = v >= 2.2 ? "is-high" : (v >= 1.4 ? "is-mid" : "is-low");
      return el("span", `sr-hist-pill ${cls}`, `${v.toFixed(2)}x`);
    }));
  }

  const topRight = el("div", "sr-top-right");
  const walPill = el("div", "sr-wal-pill");
  const walTxt = el("div", "sr-wal-txt");
  const balValEl = el("strong", "", `₹${fmtAmt(totalRs())}`);
  walTxt.append(balValEl, el("small", "", profile?.name || "Codex Club"));
  const addBtn = button("ADD ", () => { playSfx("click"); openAddCashScreen(500, openStreetRace); });
  addBtn.className = "sr-add-btn";
  const coinIc = document.createElement("img");
  coinIc.src = "games/street_race/hud/details/coin.png";
  addBtn.append(coinIc);
  walPill.append(walTxt, addBtn);

  const pingBox = el("div", "sr-ping-box");
  const pingBars = el("div", "sr-ping-bars");
  pingBars.append(el("i"), el("i"), el("i"));
  const pingTxt = el("span", "", "35ms");
  pingBox.append(pingBars, pingTxt);
  topRight.append(walPill, pingBox);
  top.append(topLeft, histBar, topRight);

  // Stage
  const stage = el("div", "sr-stage");
  const canvas = document.createElement("canvas");
  canvas.className = "sr-canvas";

  const centerHud = el("div", "sr-center-hud");
  const betBanner = el("div", "sr-bet-banner");
  const betBanTxt = el("strong", "", "");
  const betBanBar = el("div", "sr-bet-bar");
  const betBanFill = el("i");
  betBanBar.append(betBanFill);
  betBanner.append(betBanTxt, betBanBar);

  const crashBanner = el("div", "sr-crash-banner");
  crashBanner.hidden = true;
  const crashTxt = el("strong", "", "Crashed: 1.00x");
  crashBanner.append(crashTxt);

  const multDial = el("div", "sr-mult-dial");
  multDial.hidden = true;
  const dialRing = el("div", "sr-dial-ring");
  const dialNeedle = el("div", "sr-dial-needle");
  const dialArc = el("div", "sr-dial-arc");
  const multNum = el("strong", "sr-mult-num", "1.00x");
  multDial.append(dialRing, dialNeedle, dialArc, multNum);

  centerHud.append(betBanner, crashBanner, multDial);

  // Left HUD: Online Crowd + Zip Nitro Gauge
  const hudLeft = el("div", "sr-hud-left");
  const onlineBtn = button("", () => showToast(`${tr("Online Players")}: ${onlineCount}`));
  onlineBtn.className = "sr-online-btn";
  const onlineCntEl = el("b", "", String(onlineCount));
  onlineBtn.append(el("span", "", "👥"), onlineCntEl);

  const nitroHud = el("div", "sr-nitro-hud");
  const nitroImg = document.createElement("img");
  nitroImg.src = "games/street_race/hud/nitro.png";
  nitroImg.className = "sr-nitro-bg";
  const nitroGlow = el("div", "sr-nitro-glow");
  const nitroFillEl = el("i");
  nitroGlow.append(nitroFillEl);
  nitroHud.append(nitroImg, nitroGlow);
  hudLeft.append(onlineBtn, nitroHud);

  // Right HUD: Live Zip Speedometer + Car Skin Toggle
  const hudRight = el("div", "sr-hud-right");
  const speedoHud = el("div", "sr-speedo-hud");
  const speedoImg = document.createElement("img");
  speedoImg.src = "games/street_race/hud/speedometer.png";
  speedoImg.className = "sr-speedo-img";
  const speedoNeedle = el("div", "sr-speedo-needle");
  const speedoValEl = el("strong", "sr-speedo-val", "0");
  speedoHud.append(speedoImg, speedoNeedle, speedoValEl);

  const carSwitchBtn = button("", () => {
    playSfx("click");
    myCarSkin = 1 - myCarSkin;
    carSwitchImg.src = myCarSkin === 0 ? "games/street_race/cars/yellow.png" : "games/street_race/cars/teal.png";
  });
  carSwitchBtn.className = "sr-car-switch";
  carSwitchBtn.setAttribute("aria-label", tr("Switch Car"));
  const carSwitchImg = document.createElement("img");
  carSwitchImg.src = "games/street_race/cars/teal.png";
  carSwitchBtn.append(carSwitchImg);
  hudRight.append(carSwitchBtn, speedoHud);

  const toastEl = el("div", "sr-toast");
  toastEl.hidden = true;
  let toastTid = 0;
  function showToast(msg, isWin = false) {
    toastEl.textContent = msg;
    toastEl.classList.toggle("is-win", isWin);
    toastEl.hidden = false;
    clearTimeout(toastTid);
    toastTid = after(() => { toastEl.hidden = true; }, 2200);
  }

  stage.append(canvas, centerHud, hudLeft, hudRight, toastEl);

  // 999x Multiplier How-To Overlay (matches video & screenshot 5)
  const guideOverlay = el("div", "sr-overlay");
  guideOverlay.hidden = true;
  const guideBox = el("div", "sr-guide-box");
  const guideTop = el("div", "sr-guide-top");
  guideTop.append(el("b", "", "999x"), el("span", "", tr("Multiplier")));
  const guideCards = el("div", "sr-guide-cards");
  const c1 = el("div", "sr-guide-card");
  c1.append(
    (() => { const d = el("div", "sr-guide-demo"); d.append(el("span", "", "BET 20"), el("span", "sr-guide-pill is-green", tr("Bet Now"))); return d; })(),
    el("p", "", tr("Place a bet or bets on the round and watch the car's movement!"))
  );
  const c2 = el("div", "sr-guide-card");
  c2.append(
    (() => { const d = el("div", "sr-guide-demo"); d.append(el("span", "", "BET 20"), el("span", "sr-guide-pill is-gold", tr("Cash Out"))); return d; })(),
    el("p", "", tr("Take risks and claim winnings with higher multipliers!"))
  );
  guideCards.append(c1, c2);
  const continueBtn = button(tr("Continue"), () => { playSfx("click"); guideOverlay.hidden = true; });
  continueBtn.className = "sr-continue-btn";
  guideBox.append(guideTop, guideCards, continueBtn);
  guideOverlay.append(guideBox);
  stage.append(guideOverlay);

  // Bottom Control Footer
  const footer = el("footer", "sr-footer");
  const betCtrl = el("div", "sr-bet-ctrl");
  const minusBtn = button("", () => adjustStake(-1));
  minusBtn.className = "sr-step-btn";
  const mImg = document.createElement("img"); mImg.src = "games/street_race/controls/minus.png"; minusBtn.append(mImg);
  const betReadout = el("div", "sr-bet-readout");
  const betReadVal = el("strong", "", String(stakeAmt));
  betReadout.append(el("small", "", tr("BET")), betReadVal);
  const plusBtn = button("", () => adjustStake(1));
  plusBtn.className = "sr-step-btn";
  const pImg = document.createElement("img"); pImg.src = "games/street_race/controls/plus.png"; plusBtn.append(pImg);
  betCtrl.append(minusBtn, betReadout, plusBtn);

  const autoGrp = el("div", "sr-auto-group");
  const colAutoBet = el("div", "sr-toggle-col");
  const autoBetSwitch = button("", () => { playSfx("click"); autoBetOn = !autoBetOn; autoBetSwitch.classList.toggle("is-on", autoBetOn); });
  autoBetSwitch.className = "sr-switch";
  colAutoBet.append(el("span", "", tr("Auto Bet")), autoBetSwitch);

  const colAutoCash = el("div", "sr-toggle-col");
  const acRow = el("div", "sr-toggle-row");
  const autoCashSwitch = button("", () => { playSfx("click"); autoCashOn = !autoCashOn; autoCashSwitch.classList.toggle("is-on", autoCashOn); });
  autoCashSwitch.className = "sr-switch";
  const acInput = node("input", "");
  acInput.type = "number"; acInput.step = "0.1"; acInput.min = "1.05"; acInput.max = "500";
  acInput.value = "1.1"; acInput.className = "sr-ac-input";
  acInput.onchange = () => { autoCashTarget = Math.max(1.05, parseFloat(acInput.value) || 1.1); acInput.value = String(autoCashTarget); };
  acRow.append(autoCashSwitch, acInput);
  colAutoCash.append(el("span", "", tr("Auto Cash Out")), acRow);
  autoGrp.append(colAutoBet, colAutoCash);

  const actionBtn = button("", handleAction);
  actionBtn.className = "sr-action-btn";
  const actMain = el("strong", "", `✓ ${tr("Bet")}`);
  const actSub = el("small", "", `₹${stakeAmt}`);
  actionBtn.append(actMain, actSub);

  footer.append(betCtrl, autoGrp, actionBtn);
  shell.append(top, stage, footer);
  hubScreen.replaceChildren(shell);
  hubScreen.hidden = false;

  function adjustStake(dir) {
    if (betActive && phase === "betting") return;
    playSfx("click");
    const idx = STAKES.indexOf(stakeAmt);
    const nextIdx = Math.max(0, Math.min(STAKES.length - 1, (idx >= 0 ? idx : 0) + dir));
    stakeAmt = STAKES[nextIdx];
    betReadVal.textContent = String(stakeAmt);
    syncUi();
  }

  function syncUi() {
    balValEl.textContent = `₹${fmtAmt(totalRs())}`;
    renderPoints();
    minusBtn.disabled = betActive && phase === "betting";
    plusBtn.disabled = betActive && phase === "betting";
    actionBtn.className = "sr-action-btn";

    if (phase === "betting") {
      if (betActive) {
        actionBtn.classList.add("is-cancel");
        actMain.textContent = tr("Bet Placed ✓");
        actSub.textContent = tr("Tap to Cancel") + ` ₹${stakeAmt}`;
      } else {
        actionBtn.classList.add("is-wait");
        actMain.textContent = `✓ ${tr("Bet")}`;
        actSub.textContent = `₹${stakeAmt}`;
      }
    } else if (phase === "running") {
      if (betActive && !cashedOut) {
        actionBtn.classList.add("is-cash");
        actMain.textContent = tr("Cash Out");
        actSub.textContent = `₹${(stakeAmt * mult).toFixed(2)}`;
      } else {
        actionBtn.classList.add("is-wait");
        actMain.textContent = nextQueued ? tr("Next Round Queued ✓") : tr("Bet on next round");
        actSub.textContent = `₹${stakeAmt}`;
      }
    } else {
      actionBtn.classList.add("is-wait");
      actMain.textContent = nextQueued ? tr("Next Round Queued ✓") : tr("Bet on next round");
      actSub.textContent = `₹${stakeAmt}`;
    }
  }

  function placeBetNow() {
    if (totalRs() < stakeAmt) {
      showToast(tr("Insufficient cash! Tap ADD."));
      return false;
    }
    wallet.cash = Math.round((wallet.cash - stakeAmt) * 100) / 100;
    saveWallet();
    betActive = true;
    playSfx("click");
    syncUi();
    return true;
  }

  function cancelBetNow() {
    if (!betActive || phase !== "betting") return;
    wallet.cash = Math.round((wallet.cash + stakeAmt) * 100) / 100;
    saveWallet();
    betActive = false;
    playSfx("click");
    syncUi();
  }

  function cashOutNow() {
    if (!betActive || cashedOut || phase !== "running") return;
    cashedOut = true;
    const payout = Math.round(stakeAmt * mult * 100) / 100;
    wallet.cash = Math.round((wallet.cash + payout) * 100) / 100;
    saveWallet();
    playSfx("win", 0.95);
    popups.push({ name: profile?.name || "You", amt: payout, life: 1.6, side: 0, isMe: true });
    showToast(`${tr("CASHED OUT")} ${mult.toFixed(2)}x · +₹${fmtAmt(payout)}`, true);
    syncUi();
  }

  function handleAction() {
    if (phase === "betting") {
      if (betActive) cancelBetNow();
      else placeBetNow();
    } else if (phase === "running" && betActive && !cashedOut) {
      cashOutNow();
    } else {
      playSfx("click");
      nextQueued = !nextQueued;
      syncUi();
    }
  }

  function startBetting() {
    phase = "betting";
    mult = 1.00;
    cashedOut = false;
    betActive = false;
    nitroPlayed = false;
    waitSec = 6;
    particles.length = 0;
    smokeClouds.length = 0;
    popups.length = 0;
    resetRivals();
    if (nextQueued || autoBetOn) {
      nextQueued = false;
      placeBetNow();
    }
    crashBanner.hidden = true;
    multDial.hidden = true;
    betBanner.hidden = false;
    betBanTxt.innerHTML = `${tr("MAKE YOUR BETS")}: <b>${waitSec}s...</b>`;
    betBanFill.style.width = "100%";
    playSfx("idle", 0.32);
    syncUi();

    const tickInt = every(() => {
      if (phase !== "betting") { clearInterval(tickInt); return; }
      waitSec--;
      if (waitSec > 0) {
        playSfx("tick", 0.65);
        betBanTxt.innerHTML = `${tr("MAKE YOUR BETS")}: <b>${waitSec}s...</b>`;
        betBanFill.style.width = `${Math.round((waitSec / 6) * 100)}%`;
      } else {
        clearInterval(tickInt);
        launchRace();
      }
    }, 1000);
  }

  function launchRace() {
    phase = "running";
    const r = Math.random();
    crashAt = r < 0.08 ? 1.03 : Math.max(1.06, Math.min(180, Math.round((0.97 / (1 - r)) * 100) / 100));
    raceStartPerf = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    betBanner.hidden = true;
    crashBanner.hidden = true;
    multDial.hidden = false;
    multNum.textContent = "1.00x";
    playSfx("start", 0.85);
    after(() => { if (phase === "running") playSfx("accel", 0.72); }, 200);
    autoCashTarget = Math.max(1.05, parseFloat(acInput.value) || 1.1);
    syncUi();
  }

  function triggerCrash() {
    if (phase === "crashed") return;
    phase = "crashed";
    crashPerf = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    playSfx("skid", 0.8);
    playSfx("crash", 0.92);
    multDial.hidden = true;
    crashTxt.textContent = `${tr("Crashed")}: ${crashAt.toFixed(2)}x`;
    crashBanner.hidden = false;
    // Spawn dramatic tyre smoke burst at roadblock point
    for (let i = 0; i < 16; i++) {
      smokeClouds.push({
        ox: (Math.random() - 0.5) * 60,
        oy: (Math.random() - 0.5) * 26,
        vx: -24 - Math.random() * 48,
        vy: -14 - Math.random() * 28,
        r: 10 + Math.random() * 14,
        life: 1,
      });
    }
    history.unshift(crashAt);
    if (history.length > 20) history.pop();
    renderHist();
    syncUi();
    after(startBetting, 2800);
  }

  // Draw crisp perspective White & Navy POLICE Interceptor SUV on roadblock
  function drawPoliceInterceptor(ctx, px, py, scale, nowPerf) {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);

    // Dark tyre skid marks curving into roadblock stop
    ctx.strokeStyle = "rgba(10, 12, 18, 0.75)";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(78, -28); ctx.quadraticCurveTo(32, -8, -8, 12);
    ctx.moveTo(92, -16); ctx.quadraticCurveTo(44, 4, 6, 24);
    ctx.stroke();

    // Ground contact shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
    ctx.beginPath();
    ctx.ellipse(2, 16, 48, 16, -0.22, 0, Math.PI * 2);
    ctx.fill();

    // Rotate slightly across lanes blocking oncoming traffic
    ctx.rotate(-0.22);

    // Wheels
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.ellipse(-24, 12, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(22, 12, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath(); ctx.arc(-24, 12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(22, 12, 4, 0, Math.PI * 2); ctx.fill();

    // SUV Body (White lower chassis + dark navy middle door band)
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect?.(-44, -12, 88, 24, 6);
    ctx.fill();
    ctx.stroke();

    // Navy police door stripe
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(-16, -9, 34, 18);

    // Cabin / Tinted Windshield
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(-26, -12); ctx.lineTo(-14, -27); ctx.lineTo(18, -27); ctx.lineTo(28, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(-22, -13); ctx.lineTo(-12, -24); ctx.lineTo(15, -24); ctx.lineTo(23, -13);
    ctx.closePath();
    ctx.fill();

    // "POLICE" crisp label on side
    ctx.fillStyle = "#fde047";
    ctx.font = "900 7.5px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("POLICE", 1, 2);

    // Headlight cone facing oncoming race cars
    const hl = ctx.createLinearGradient(-44, 0, -105, 18);
    hl.addColorStop(0, "rgba(255, 248, 200, 0.72)");
    hl.addColorStop(1, "rgba(255, 248, 200, 0)");
    ctx.fillStyle = hl;
    ctx.beginPath();
    ctx.moveTo(-43, -2); ctx.lineTo(-108, -18); ctx.lineTo(-102, 26); ctx.lineTo(-43, 8);
    ctx.closePath();
    ctx.fill();

    // Rooftop Red/Blue Emergency Siren Lightbar
    ctx.fillStyle = "#111827";
    ctx.fillRect(-12, -31, 24, 4.5);
    const flash = Math.floor(nowPerf / 110) % 2 === 0;
    ctx.fillStyle = flash ? "#ef4444" : "#3b82f6";
    ctx.fillRect(-12, -31, 12, 4.5);
    ctx.fillStyle = flash ? "#3b82f6" : "#ef4444";
    ctx.fillRect(0, -31, 12, 4.5);

    // Volumetric siren strobe glow
    const redG = ctx.createRadialGradient(-6, -29, 2, -6, -29, flash ? 38 : 20);
    redG.addColorStop(0, flash ? "rgba(239,68,68,0.82)" : "rgba(59,130,246,0.45)");
    redG.addColorStop(1, "rgba(239,68,68,0)");
    ctx.fillStyle = redG;
    ctx.beginPath(); ctx.arc(-6, -29, flash ? 38 : 20, 0, Math.PI * 2); ctx.fill();

    const blueG = ctx.createRadialGradient(6, -29, 2, 6, -29, !flash ? 38 : 20);
    blueG.addColorStop(0, !flash ? "rgba(59,130,246,0.82)" : "rgba(239,68,68,0.45)");
    blueG.addColorStop(1, "rgba(59,130,246,0)");
    ctx.fillStyle = blueG;
    ctx.beginPath(); ctx.arc(6, -29, !flash ? 38 : 20, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // Draw crisp traffic light signal gantry during betting/start
  function drawTrafficSignal(ctx, sx, sy, sec) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.fillRect(-3, 0, 6, 48);
    ctx.beginPath(); ctx.roundRect?.(-12, -38, 24, 42, 6); ctx.fill(); ctx.stroke();

    const activeIdx = phase !== "betting" ? 2 : (sec <= 2 ? 1 : 0);
    const cols = ["#ef4444", "#facc15", "#22c55e"];
    cols.forEach((col, i) => {
      const cy = -28 + i * 11;
      const lit = i === activeIdx;
      if (lit) {
        const g = ctx.createRadialGradient(0, cy, 1, 0, cy, 16);
        g.addColorStop(0, col);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, cy, 16, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lit ? col : "rgba(15,23,42,0.9)";
      ctx.beginPath(); ctx.arc(0, cy, 4, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function renderFrame(nowPerf) {
    if (!alive) return;
    const rect = stage.getBoundingClientRect?.();
    const cw = Math.max(320, Math.round(rect?.width || 800));
    const ch = Math.max(180, Math.round(rect?.height || 400));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    const ctx = canvas.getContext?.("2d");
    const dt = lastPerf ? Math.min(0.05, (nowPerf - lastPerf) / 1000) : 0.016;
    lastPerf = nowPerf;

    let speedKmh = 0;
    let nitroPct = 12;

    if (phase === "running") {
      const elapsed = Math.max(0, (nowPerf - raceStartPerf) / 1000);
      mult = Math.round(Math.exp(elapsed * 0.145) * 100) / 100;
      multNum.textContent = `${mult.toFixed(2)}x`;
      dialNeedle.style.transform = `rotate(${((elapsed * 145) % 360).toFixed(1)}deg)`;

      speedKmh = Math.min(278, Math.round(68 + (mult - 1) * 115 + Math.sin(elapsed * 9) * 3));
      nitroPct = Math.min(100, Math.round(20 + (mult - 1) * 48));
      if (!nitroPlayed && mult >= 1.35) { nitroPlayed = true; playSfx("nitro", 0.72); }

      const speedPx = 280 + Math.min(720, (mult - 1) * 230);
      scrollDist = (scrollDist + speedPx * dt) % 1000;

      rivals.forEach(r => {
        if (!r.cashed && mult >= r.target) {
          r.cashed = true;
          popups.push({ name: r.name, amt: Math.round(r.bet * r.target), life: 1.5, side: 1, isMe: false });
        }
      });
      if (betActive && !cashedOut && autoCashOn && mult >= autoCashTarget) cashOutNow();
      if (betActive && !cashedOut) actSub.textContent = `₹${(stakeAmt * mult).toFixed(2)}`;

      if (Math.random() < 0.85) {
        particles.push({
          x: cw * (0.31 + Math.random() * 0.04),
          y: ch * (0.72 + Math.random() * 0.03),
          vx: -230 - Math.random() * 140,
          vy: 90 + Math.random() * 45,
          life: 1,
          col: mult > 1.5 ? "#22d3ee" : "#fde047",
        });
      }
      if (mult >= crashAt) {
        mult = crashAt;
        triggerCrash();
      }
    } else if (phase === "betting") {
      speedKmh = 0;
      nitroPct = 14 + Math.round(Math.sin(nowPerf / 450) * 6);
    } else {
      speedKmh = 0;
      nitroPct = 8;
    }

    // Update live HUD speedometer & nitro bar
    speedoValEl.textContent = String(speedKmh);
    const needleDeg = -125 + (speedKmh / 280) * 250;
    speedoNeedle.style.transform = `translate(-50%,-88%) rotate(${needleDeg.toFixed(1)}deg)`;
    nitroFillEl.style.width = `${nitroPct}%`;

    if (ctx) {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cw, ch);

      // Subtle camera shake on high speed or crash impact
      let shakeX = 0, shakeY = 0;
      if (phase === "crashed" && nowPerf - crashPerf < 280) {
        const mag = 6 * (1 - (nowPerf - crashPerf) / 280);
        shakeX = (Math.random() - 0.5) * mag * 2;
        shakeY = (Math.random() - 0.5) * mag * 2;
      } else if (phase === "running" && mult > 1.6) {
        shakeX = Math.sin(nowPerf * 0.05) * 1.1;
        shakeY = Math.cos(nowPerf * 0.06) * 0.9;
      }
      ctx.translate(shakeX, shakeY);

      // 1. Clean Seamless Night Street Scene (`city_clean.png` in smooth cover framing)
      if (cityImg && cityImg.complete && cityImg.naturalWidth) {
        const scale = Math.max(cw / cityImg.naturalWidth, ch / cityImg.naturalHeight);
        const surgeScale = phase === "running" ? (1.03 + 0.015 * Math.sin(nowPerf * 0.006)) : 1.015;
        const dw = cityImg.naturalWidth * scale * surgeScale;
        const dh = cityImg.naturalHeight * scale * surgeScale;
        const panX = phase === "running" ? Math.sin(nowPerf * 0.0022) * 8 : 0;
        const panY = phase === "running" ? Math.cos(nowPerf * 0.0028) * 4 : 0;
        ctx.drawImage(cityImg, (cw - dw) * 0.5 + panX, (ch - dh) * 0.5 + panY, dw, dh);
      } else {
        ctx.fillStyle = "#0b132b";
        ctx.fillRect(0, 0, cw, ch);
      }

      // 2. Smooth Asphalt Road Surface Refresh (covers static erased patches smoothly + animates racing road stripes)
      ctx.save();
      const roadGrad = ctx.createLinearGradient(cw * 0.2, ch * 0.95, cw * 0.85, ch * 0.35);
      roadGrad.addColorStop(0, "rgba(15, 23, 42, 0.52)");
      roadGrad.addColorStop(0.5, "rgba(22, 32, 52, 0.36)");
      roadGrad.addColorStop(1, "rgba(15, 23, 42, 0.14)");
      ctx.fillStyle = roadGrad;
      ctx.beginPath();
      ctx.moveTo(cw * 0.06, ch);
      ctx.lineTo(cw * 0.86, ch * 0.35);
      ctx.lineTo(cw * 0.98, ch * 0.42);
      ctx.lineTo(cw * 0.58, ch);
      ctx.closePath();
      ctx.fill();

      // Animated perspective dashed lane lines moving toward foreground along road vector
      const vX = cw * 0.88, vY = ch * 0.37;
      const bX = cw * 0.25, bY = ch * 0.96;
      const dashCount = 7;
      const phaseScroll = (scrollDist % 200) / 200;
      ctx.strokeStyle = "rgba(226, 232, 240, 0.72)";
      ctx.lineCap = "round";
      for (let i = 0; i < dashCount; i++) {
        const t0 = ((i + (phase === "running" ? (1 - phaseScroll) : 0)) / dashCount);
        const t1 = Math.min(1, t0 + 0.055 * (0.5 + t0));
        if (t0 < 0.08 || t0 > 0.96) continue;
        // Ease perspective so lines accelerate near foreground
        const p0 = t0 * t0 * 0.75 + t0 * 0.25;
        const p1 = t1 * t1 * 0.75 + t1 * 0.25;
        ctx.lineWidth = 1.5 + p0 * 5;
        ctx.beginPath();
        ctx.moveTo(vX + (bX - vX) * p0, vY + (bY - vY) * p0);
        ctx.lineTo(vX + (bX - vX) * p1, vY + (bY - vY) * p1);
        ctx.stroke();
      }
      ctx.restore();

      // Night contrast veil for UI readability
      ctx.fillStyle = phase === "running" ? "rgba(6, 10, 24, 0.18)" : "rgba(6, 10, 24, 0.32)";
      ctx.fillRect(0, 0, cw, ch);

      // 3. Kinetic Neon Speed Streaks when Racing
      if (phase === "running") {
        ctx.save();
        speedStreaks.forEach(s => {
          s.t = (s.t + dt * s.spd * (0.9 + Math.min(2.2, mult - 1) * 0.7)) % 1;
          const p = s.t;
          const sx = cw * (0.86 - p * 0.82) + s.laneOffset * cw * 0.28 * p;
          const sy = ch * (0.30 + p * 0.65) + s.laneOffset * ch * 0.16 * p;
          const dx = -s.len * (0.5 + p);
          const dy = s.len * 0.42 * (0.5 + p);
          ctx.strokeStyle = `${s.hue}${(0.15 + 0.35 * (1 - Math.abs(p - 0.5) * 2)).toFixed(2)})`;
          ctx.lineWidth = 1.5 + p * 2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + dx, sy + dy);
          ctx.stroke();
        });
        ctx.restore();
      }

      // Traffic signal beside start grid
      if (phase === "betting" || (phase === "running" && mult < 1.15)) {
        const sigDrift = phase === "running" ? (mult - 1) * cw * 1.4 : 0;
        drawTrafficSignal(ctx, cw * 0.34 - sigDrift, ch * 0.48 + sigDrift * 0.45, waitSec);
      }

      // 4. Exhaust Sparks & Smoke Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 2.3;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const myImg = myCarSkin === 0 ? yellowCarImg : tealCarImg;
      const altImg = myCarSkin === 0 ? tealCarImg : yellowCarImg;

      // 5. Rival Chase Car (upper-right lane ahead along Connaught Place corridor)
      const rivalWave = phase === "running" ? Math.sin(nowPerf * 0.004) * cw * 0.018 : 0;
      const rx = cw * 0.68 + rivalWave;
      const ry = ch * 0.50 - rivalWave * 0.44;
      if (altImg && altImg.complete && altImg.naturalWidth) {
        const rw = Math.min(200, cw * 0.19);
        const rh = rw * (altImg.naturalHeight / altImg.naturalWidth);
        // Contact shadow
        ctx.fillStyle = "rgba(0,0,0,0.52)";
        ctx.beginPath();
        ctx.ellipse(rx, ry + rh * 0.25, rw * 0.44, rh * 0.2, -0.22, 0, Math.PI * 2);
        ctx.fill();
        if (phase === "running") {
          const hlR = ctx.createLinearGradient(rx + rw * 0.2, ry - rh * 0.1, rx + rw * 0.9, ry - rh * 0.5);
          hlR.addColorStop(0, "rgba(254, 240, 138, 0.45)");
          hlR.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = hlR;
          ctx.beginPath();
          ctx.moveTo(rx + rw * 0.25, ry - rh * 0.05);
          ctx.lineTo(rx + rw * 1.15, ry - rh * 0.65);
          ctx.lineTo(rx + rw * 1.15, ry - rh * 0.2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.drawImage(altImg, rx - rw * 0.5, ry - rh * 0.5, rw, rh);
      }

      // 6. Player Foreground Supercar (large foreground lane, nitro jets & headlights)
      const myBob = phase === "running" ? Math.sin(nowPerf * 0.016) * 2.2 : 0;
      const mySurge = phase === "running" ? Math.cos(nowPerf * 0.003) * cw * 0.014 : 0;
      const mx = cw * 0.43 + mySurge;
      const my = ch * 0.68 - mySurge * 0.4 + myBob;
      if (myImg && myImg.complete && myImg.naturalWidth) {
        const mw = Math.min(275, cw * 0.27);
        const mh = mw * (myImg.naturalHeight / myImg.naturalWidth);
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.beginPath();
        ctx.ellipse(mx + 4, my + mh * 0.27, mw * 0.46, mh * 0.22, -0.18, 0, Math.PI * 2);
        ctx.fill();
        if (phase === "running") {
          // Warm headlight beams onto road
          const glow = ctx.createLinearGradient(mx + mw * 0.25, my - mh * 0.1, mx + mw * 1.15, my - mh * 0.65);
          glow.addColorStop(0, "rgba(254, 240, 138, 0.52)");
          glow.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.moveTo(mx + mw * 0.22, my - mh * 0.08);
          ctx.lineTo(mx + mw * 1.25, my - mh * 0.88);
          ctx.lineTo(mx + mw * 1.35, my - mh * 0.28);
          ctx.closePath();
          ctx.fill();

          // Cyan Nitro Exhaust Flame Jet
          const flameLen = (24 + Math.random() * 22) * (1 + Math.min(1, (mult - 1) * 0.6));
          const nf = ctx.createLinearGradient(mx - mw * 0.36, my + mh * 0.24, mx - mw * 0.36 - flameLen, my + mh * 0.24 + flameLen * 0.42);
          nf.addColorStop(0, "#ffffff");
          nf.addColorStop(0.35, "#38bdf8");
          nf.addColorStop(1, "rgba(56,189,248,0)");
          ctx.fillStyle = nf;
          ctx.beginPath();
          ctx.moveTo(mx - mw * 0.32, my + mh * 0.18);
          ctx.lineTo(mx - mw * 0.32 - flameLen, my + mh * 0.24 + flameLen * 0.42);
          ctx.lineTo(mx - mw * 0.26, my + mh * 0.29);
          ctx.closePath();
          ctx.fill();
        }
        ctx.drawImage(myImg, mx - mw * 0.5, my - mh * 0.5, mw, mh);
      }

      // 7. Rival & Self Cashout Callout Pills (floating above cars like video)
      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.life -= dt;
        if (pop.life <= 0) { popups.splice(i, 1); continue; }
        const progress = 1 - pop.life / 1.5;
        const bx = (pop.isMe ? mx : rx) - 10;
        const by = (pop.isMe ? my : ry) - 42 - progress * 44;
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life * 2);
        const label = `${pop.name} ↗ ₹${pop.amt}`;
        ctx.font = "900 11px system-ui,sans-serif";
        const tw = Math.max(88, ctx.measureText(label).width + 26);
        ctx.fillStyle = pop.isMe ? "rgba(21, 128, 61, 0.92)" : "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = pop.isMe ? "#86efac" : "#38bdf8";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect?.(bx - tw * 0.5, by, tw, 22, 11);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pop.isMe ? "#fef08a" : "#e2e8f0";
        ctx.textAlign = "center";
        ctx.fillText(label, bx, by + 15);
        ctx.restore();
      }

      // 8. Police Interceptor Roadblock & Smoke on Crash
      if (phase === "crashed") {
        const slideT = Math.min(1, (nowPerf - crashPerf) / 220);
        const easeSlide = 1 - Math.pow(1 - slideT, 3);
        const px = cw * 0.55 + (1 - easeSlide) * cw * 0.14;
        const py = ch * 0.56 - (1 - easeSlide) * ch * 0.08;
        drawPoliceInterceptor(ctx, px, py, Math.max(0.95, Math.min(1.45, cw / 540)), nowPerf);

        for (let i = smokeClouds.length - 1; i >= 0; i--) {
          const s = smokeClouds[i];
          s.ox += s.vx * dt; s.oy += s.vy * dt; s.r += dt * 16; s.life -= dt * 0.65;
          if (s.life <= 0) { smokeClouds.splice(i, 1); continue; }
          ctx.fillStyle = `rgba(226, 232, 240, ${(s.life * 0.42).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(px + s.ox, py + s.oy, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
    rafId = requestAnimationFrame(renderFrame);
  }
  if (typeof requestAnimationFrame === "function") {
    rafId = requestAnimationFrame(renderFrame);
  }

  every(() => {
    onlineCount = Math.max(98, Math.min(240, onlineCount + Math.floor(Math.random() * 7) - 3));
    onlineCntEl.textContent = String(onlineCount);
    pingTxt.textContent = `${24 + Math.floor(Math.random() * 28)}ms`;
  }, 2400);

  renderHist();
  startBetting();
}

window.GameModules = window.GameModules || {};
window.GameModules["street_race"] = { slug: "street_race", name: "Street Race", open() { openStreetRace(); } };

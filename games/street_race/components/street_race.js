"use strict";

function openStreetRace() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-street-race";
  // Silence lobby/game BGM during Street Race; only countdown ticks play until race launches!
  inGameMusic = "none";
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
  let runEngineAudio = null;
  let runAccelAudio = null;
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
  const startEngineAudio = () => {
    if (!soundVolume || document.hidden) return;
    try {
      if (!runEngineAudio) {
        runEngineAudio = new Audio(SR_AUDIO.idle);
        runEngineAudio.loop = true;
      }
      runEngineAudio.currentTime = 0;
      runEngineAudio.playbackRate = 1.0;
      runEngineAudio.volume = Math.min(1, Math.max(0.08, (soundVolume / 100) * 0.52));
      runEngineAudio.play().catch(() => {});
      if (!runAccelAudio) runAccelAudio = new Audio(SR_AUDIO.accel);
      runAccelAudio.currentTime = 0;
      runAccelAudio.volume = Math.min(1, Math.max(0.08, (soundVolume / 100) * 0.65));
      runAccelAudio.play().catch(() => {});
    } catch {}
  };
  const stopEngineAudio = () => {
    try {
      if (runEngineAudio) { runEngineAudio.pause(); runEngineAudio.currentTime = 0; }
      if (runAccelAudio) { runAccelAudio.pause(); runAccelAudio.currentTime = 0; }
    } catch {}
  };

  hubCleanup = () => {
    alive = false;
    stopEngineAudio();
    cancelAnimationFrame(rafId);
    while (timers.length) clearTimeout(timers.pop());
    while (intervals.length) clearInterval(intervals.pop());
    if (inGameMusic === "none") inGameMusic = false;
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
  let worldScrollPx = 0;
  let lastPerf = 0;
  let myCarSkin = 1; // 1: teal hero, 0: yellow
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
  const history = [1.4, 2.1, 1.6, 1.9, 1.2, 5.61, 2.52, 1.02, 3.89, 1.31];

  const RIVAL_POOL = [
    "player_eQhu1", "Hsjd", "LALKU KUMAR", "Banna Jaydeep", "player_8jWVY",
    "Shipu Kumar", "Vikram_GT", "Aarav_99", "Riya_Turbo", "player_kZ0P1"
  ];
  let rivals = [];
  const popups = [];
  const particles = [];
  const smokeClouds = [];
  const speedStreaks = Array.from({ length: 24 }, (_, i) => ({
    x: Math.random(),
    y: 0.45 + Math.random() * 0.5,
    len: 50 + Math.random() * 100,
    spd: 0.9 + (i % 6) * 0.28,
    hue: i % 3 === 0 ? "rgba(34,211,238," : (i % 3 === 1 ? "rgba(250,204,21," : "rgba(255,255,255,"),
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
  const blockImgs = [
    imgPre("games/street_race/scene/blocks/block_1_regal.jpg"),
    imgPre("games/street_race/scene/blocks/block_2_palace.jpg"),
    imgPre("games/street_race/scene/blocks/block_3_delhi.jpg"),
    imgPre("games/street_race/scene/blocks/block_4_plaza.jpg"),
  ];
  const signImg = imgPre("games/street_race/scene/details/street_signs.png");
  const yellowCarImg = imgPre("games/street_race/cars/yellow.png");
  const tealCarImg = imgPre("games/street_race/cars/teal.png");

  const shell = el("section", "sr-shell");
  const stage = el("div", "sr-stage");
  const canvas = document.createElement("canvas");
  canvas.className = "sr-canvas";

  // Top Floating HUD
  const top = el("header", "sr-top");
  const topLeft = el("div", "sr-top-left");
  const backBtn = button("", () => { playSfx("click"); closeHubScreen(); });
  backBtn.className = "sr-back-imgbtn";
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
    if (!soundVolume) stopEngineAudio();
    sndBtn.textContent = soundVolume > 0 ? "🔊" : "🔇";
  });
  sndBtn.className = "sr-nav-btn";
  topLeft.append(backBtn, infoBtn, sndBtn);

  const histWrap = el("div", "sr-hist-wrap");
  const histBar = el("div", "sr-hist-bar");
  histWrap.append(
    el("span", "sr-hist-slashes", "///"),
    el("span", "sr-hist-lbl", tr("RACE HISTORY")),
    histBar,
    el("span", "sr-hist-slashes", "//")
  );
  function renderHist() {
    histBar.replaceChildren(...history.slice(0, 12).map(v => {
      const cls = v >= 2.2 ? "is-high" : (v >= 1.4 ? "is-mid" : "is-low");
      return el("span", `sr-hist-pill ${cls}`, `${v.toFixed(1)}x`);
    }));
  }

  const topRight = el("div", "sr-top-right");
  const timerPill = el("div", "sr-timer-pill");
  const swIc = document.createElement("img");
  swIc.src = "games/street_race/hud/details/stopwatch.png";
  const timerValEl = el("strong", "", "00:06.000");
  const pingTxt = el("span", "sr-ping-txt", "35ms");
  timerPill.append(swIc, timerValEl, el("span", "sr-ping-dot", ""), pingTxt);

  const walPill = el("div", "sr-wal-pill");
  const avMini = document.createElement("img");
  avMini.src = "games/street_race/hud/details/avatar.png";
  avMini.className = "sr-av-mini";
  const walTxt = el("div", "sr-wal-txt");
  const balRow = el("div", "sr-wal-bal");
  const coinIc = document.createElement("img");
  coinIc.src = "games/street_race/hud/details/coin.png";
  const balValEl = el("strong", "", `₹${fmtAmt(totalRs())}`);
  balRow.append(coinIc, balValEl);
  walTxt.append(el("small", "", profile?.name || "Local Guest"), balRow);
  const addBtn = button("ADD", () => { playSfx("click"); openAddCashScreen(500, openStreetRace); });
  addBtn.className = "sr-add-btn";
  walPill.append(avMini, walTxt, addBtn);
  topRight.append(timerPill, walPill);
  top.append(topLeft, histWrap, topRight);

  // Center Phase Banner & Dial Multiplier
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

  // Right HUD: Car Switch + Live Zip Speedometer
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

  stage.append(canvas, top, centerHud, hudLeft, hudRight, toastEl);

  // 999x Multiplier How-To Overlay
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

  // Bottom Control Bar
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
  colAutoBet.append(el("span", "", tr("AUTO BET")), autoBetSwitch);

  const colAutoCash = el("div", "sr-toggle-col");
  const autoCashSwitch = button("", () => { playSfx("click"); autoCashOn = !autoCashOn; autoCashSwitch.classList.toggle("is-on", autoCashOn); });
  autoCashSwitch.className = "sr-switch";
  const acInput = node("input", "");
  acInput.type = "number"; acInput.step = "0.1"; acInput.min = "1.05"; acInput.max = "500";
  acInput.value = "1.1"; acInput.className = "sr-ac-input";
  acInput.onchange = () => { autoCashTarget = Math.max(1.05, parseFloat(acInput.value) || 1.1); acInput.value = String(autoCashTarget); };
  colAutoCash.append(el("span", "", tr("AUTO CASH")), autoCashSwitch, acInput);
  autoGrp.append(colAutoBet, colAutoCash);

  const actionBtn = button("", handleAction);
  actionBtn.className = "sr-action-btn";
  const actMain = el("strong", "", `✓ ${tr("Bet")}`);
  const actSub = el("small", "", `₹${stakeAmt}`);
  actionBtn.append(actMain, actSub);

  footer.append(el("span", "sr-bar-slash", "///"), betCtrl, autoGrp, actionBtn, el("span", "sr-bar-slash", "///"));
  shell.append(stage, footer);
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
        actMain.textContent = tr("BET PLACED ✓");
        actSub.textContent = tr("Tap to Cancel") + ` ₹${stakeAmt}`;
      } else {
        actionBtn.classList.add("is-wait");
        actMain.textContent = `✓ ${tr("BET")}`;
        actSub.textContent = `₹${stakeAmt}`;
      }
    } else if (phase === "running") {
      if (betActive && !cashedOut) {
        actionBtn.classList.add("is-cash");
        actMain.textContent = tr("CASH OUT");
        actSub.textContent = `₹${(stakeAmt * mult).toFixed(2)}`;
      } else {
        actionBtn.classList.add("is-wait");
        actMain.textContent = nextQueued ? tr("QUEUED ✓") : tr("NEXT ROUND");
        actSub.textContent = `₹${stakeAmt}`;
      }
    } else {
      actionBtn.classList.add("is-wait");
      actMain.textContent = nextQueued ? tr("QUEUED ✓") : tr("NEXT ROUND");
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
    popups.push({ name: profile?.name || "You", amt: payout, life: 1.6, isMe: true });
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
    stopEngineAudio(); // Keep engine completely silent during countdown!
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
    timerValEl.textContent = `00:0${waitSec}.000`;
    playSfx("tick", 0.8); // First clean countdown tick
    syncUi();

    const tickInt = every(() => {
      if (phase !== "betting") { clearInterval(tickInt); return; }
      waitSec--;
      if (waitSec > 0) {
        playSfx("tick", 0.85); // Clean "tik tik" every second during countdown
        betBanTxt.innerHTML = `${tr("MAKE YOUR BETS")}: <b>${waitSec}s...</b>`;
        betBanFill.style.width = `${Math.round((waitSec / 6) * 100)}%`;
        timerValEl.textContent = `00:0${waitSec}.000`;
      } else {
        clearInterval(tickInt);
        launchRace();
      }
    }, 1000);
  }

  async function launchRace() {
    if (phase !== "betting") return;
    phase = "starting";
    let forcedCrash = null;
    const betAmtNow = betActive ? (Number(stakeAmt) || 0) : 0;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("street_race", betActive, betAmtNow);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value != null) {
          const v = parseFloat(String(ctrl.custom_value).replace(/[^0-9.]/g, ""));
          if (Number.isFinite(v) && v >= 1.0 && v <= 1000) forcedCrash = v;
        } else if (betActive && ctrl && ctrl.mode === "force_lose") {
          forcedCrash = 1.01 + Math.random() * 0.16;
        } else if (betActive && ctrl && ctrl.mode === "force_win") {
          forcedCrash = 2.6 + Math.random() * 5.0;
        }
      } catch {}
    }
    if (!alive || phase !== "starting") return;
    phase = "running";
    const r = Math.random();
    crashAt = forcedCrash !== null ? forcedCrash : (r < 0.08 ? 1.03 : Math.max(1.06, Math.min(180, Math.round((0.97 / (1 - r)) * 100) / 100)));
    raceStartPerf = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    betBanner.hidden = true;
    crashBanner.hidden = true;
    multDial.hidden = false;
    multNum.textContent = "1.00x";
    playSfx("start", 0.9);
    startEngineAudio(); // Engine starts roaring ONLY now when cars begin moving!
    autoCashTarget = Math.max(1.05, parseFloat(acInput.value) || 1.1);
    syncUi();
  }

  function triggerCrash() {
    if (phase === "crashed") return;
    phase = "crashed";
    stopEngineAudio(); // Stop engine sound immediately on crash!
    crashPerf = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    playSfx("skid", 0.85);
    playSfx("crash", 0.95);
    multDial.hidden = true;
    crashTxt.textContent = `${tr("Crashed")}: ${crashAt.toFixed(2)}x`;
    crashBanner.hidden = false;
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
    history.unshift(Number(crashAt.toFixed(1)));
    try{fetch("https://galexy.zutech.online/api/game/round",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game_slug:"street_race",outcome:(crashAt.toFixed(2)+"x")})}).catch(()=>{});}catch{} // __cxg_rr_sr
    if (history.length > 20) history.pop();
    renderHist();
    syncUi();
    after(startBetting, 2800);
  }

  function drawPoliceInterceptor(ctx, px, py, scale, nowPerf) {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);

    ctx.strokeStyle = "rgba(10, 12, 18, 0.78)";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(78, -28); ctx.quadraticCurveTo(32, -8, -8, 12);
    ctx.moveTo(92, -16); ctx.quadraticCurveTo(44, 4, 6, 24);
    ctx.stroke();

    ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
    ctx.beginPath();
    ctx.ellipse(2, 16, 48, 16, -0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(-0.22);
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.ellipse(-24, 12, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(22, 12, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath(); ctx.arc(-24, 12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(22, 12, 4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect?.(-44, -12, 88, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(-16, -9, 34, 18);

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

    ctx.fillStyle = "#fde047";
    ctx.font = "900 7.5px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("POLICE", 1, 2);

    const hl = ctx.createLinearGradient(-44, 0, -105, 18);
    hl.addColorStop(0, "rgba(255, 248, 200, 0.72)");
    hl.addColorStop(1, "rgba(255, 248, 200, 0)");
    ctx.fillStyle = hl;
    ctx.beginPath();
    ctx.moveTo(-43, -2); ctx.lineTo(-108, -18); ctx.lineTo(-102, 26); ctx.lineTo(-43, 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#111827";
    ctx.fillRect(-12, -31, 24, 4.5);
    const flash = Math.floor(nowPerf / 110) % 2 === 0;
    ctx.fillStyle = flash ? "#ef4444" : "#3b82f6";
    ctx.fillRect(-12, -31, 12, 4.5);
    ctx.fillStyle = flash ? "#3b82f6" : "#ef4444";
    ctx.fillRect(0, -31, 12, 4.5);

    const redG = ctx.createRadialGradient(-6, -29, 2, -6, -29, flash ? 38 : 20);
    redG.addColorStop(0, flash ? "rgba(239,68,68,0.85)" : "rgba(59,130,246,0.45)");
    redG.addColorStop(1, "rgba(239,68,68,0)");
    ctx.fillStyle = redG;
    ctx.beginPath(); ctx.arc(-6, -29, flash ? 38 : 20, 0, Math.PI * 2); ctx.fill();

    const blueG = ctx.createRadialGradient(6, -29, 2, 6, -29, !flash ? 38 : 20);
    blueG.addColorStop(0, !flash ? "rgba(59,130,246,0.85)" : "rgba(239,68,68,0.45)");
    blueG.addColorStop(1, "rgba(59,130,246,0)");
    ctx.fillStyle = blueG;
    ctx.beginPath(); ctx.arc(6, -29, !flash ? 38 : 20, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function renderFrame(nowPerf) {
    if (!alive) return;
    const rect = stage.getBoundingClientRect?.();
    const cw = Math.max(320, Math.round(rect?.width || window.innerWidth || 800));
    const ch = Math.max(180, Math.round(rect?.height || window.innerHeight || 400));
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

      const sec = Math.floor(elapsed);
      const ms = Math.floor((elapsed - sec) * 1000);
      timerValEl.textContent = `00:${String(sec).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;

      speedKmh = Math.min(278, Math.round(82 + (mult - 1) * 115 + Math.sin(elapsed * 9) * 3));
      nitroPct = Math.min(100, Math.round(25 + (mult - 1) * 48));
      if (!nitroPlayed && mult >= 1.35) { nitroPlayed = true; playSfx("nitro", 0.78); }
      if (runEngineAudio) {
        try { runEngineAudio.playbackRate = Math.min(1.6, 0.95 + (speedKmh / 280) * 0.65); } catch {}
      }

      // Advance world scroll rapidly right-to-left so buildings + road rush continuously like a train!
      const speedPx = Math.max(360, cw * 0.45) + Math.min(cw * 1.4, (mult - 1) * cw * 0.42);
      worldScrollPx += speedPx * dt;

      rivals.forEach(r => {
        if (!r.cashed && mult >= r.target) {
          r.cashed = true;
          popups.push({ name: r.name, amt: Math.round(r.bet * r.target), life: 1.5, isMe: false });
        }
      });
      if (betActive && !cashedOut && autoCashOn && mult >= autoCashTarget) cashOutNow();
      if (betActive && !cashedOut) actSub.textContent = `₹${(stakeAmt * mult).toFixed(2)}`;

      if (Math.random() < 0.85) {
        particles.push({
          x: cw * 0.25 + (Math.random() - 0.5) * 20,
          y: ch * 0.75 + (Math.random() - 0.5) * 12,
          vx: -280 - Math.random() * 160,
          vy: (Math.random() - 0.5) * 36,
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
      nitroPct = 15 + Math.round(Math.sin(nowPerf / 450) * 5);
    } else {
      speedKmh = 0;
      nitroPct = 8;
    }

    speedoValEl.textContent = String(speedKmh);
    const needleDeg = -125 + (speedKmh / 280) * 250;
    speedoNeedle.style.transform = `translate(-50%,-88%) rotate(${needleDeg.toFixed(1)}deg)`;
    nitroFillEl.style.width = `${nitroPct}%`;

    if (ctx) {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cw, ch);

      // Subtle camera vibration during high speed / crash impact
      let shakeX = 0, shakeY = 0;
      if (phase === "crashed" && nowPerf - crashPerf < 280) {
        const mag = 6 * (1 - (nowPerf - crashPerf) / 280);
        shakeX = (Math.random() - 0.5) * mag * 2;
        shakeY = (Math.random() - 0.5) * mag * 2;
      } else if (phase === "running" && mult > 1.3) {
        shakeX = Math.sin(nowPerf * 0.05) * 1.1;
        shakeY = Math.cos(nowPerf * 0.06) * 1.1;
      }
      ctx.translate(shakeX, shakeY);

      // 1. CHANGING SCROLLING CITY BLOCKS (Regal Cinema -> Grand Taj Palace -> Delhi Nights / Club 777 -> Metro Plaza -> ...)
      const blockW = Math.max(cw * 1.05, Math.round(ch * 1.78));
      const roadHorizonY = Math.round(ch * 0.56);
      const blockH = Math.round(ch * 0.72);
      const scrollIdx = Math.floor(worldScrollPx / blockW);
      const localOff = worldScrollPx % blockW;

      for (let slot = 0; slot <= 1; slot++) {
        const bIdx = (scrollIdx + slot) % blockImgs.length;
        const bImg = blockImgs[bIdx];
        const bx = slot * blockW - localOff;
        if (bImg && bImg.complete && bImg.naturalWidth) {
          ctx.drawImage(bImg, bx, -ch * 0.02, blockW, blockH);
        } else {
          ctx.fillStyle = "#16193b";
          ctx.fillRect(bx, 0, blockW, blockH);
        }
        // Soft twilight blend seam + illuminated architectural streetlamp pillar between changing blocks
        const seamX = bx + blockW;
        if (seamX > -60 && seamX < cw + 60) {
          const blendG = ctx.createLinearGradient(seamX - 55, 0, seamX + 55, 0);
          blendG.addColorStop(0, "rgba(18,16,46,0)");
          blendG.addColorStop(0.5, "rgba(18,16,46,0.75)");
          blendG.addColorStop(1, "rgba(18,16,46,0)");
          ctx.fillStyle = blendG;
          ctx.fillRect(seamX - 55, 0, 110, roadHorizonY);

          // Glowing overhead streetlamp column at block transition
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(seamX - 4, ch * 0.16, 8, roadHorizonY - ch * 0.14);
          const lg = ctx.createRadialGradient(seamX, ch * 0.16, 2, seamX, ch * 0.16, 36);
          lg.addColorStop(0, "rgba(254, 240, 138, 0.92)");
          lg.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(seamX, ch * 0.16, 36, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Passing Connaught Place / India Gate highway gantry sign zooming right-to-left every block
      if (signImg && signImg.complete && signImg.naturalWidth) {
        const signX = cw * 0.72 - localOff * 1.18 + (scrollIdx % 2 === 0 ? 0 : blockW * 0.45);
        const drawSignAt = sx => {
          if (sx < -220 || sx > cw + 60) return;
          const sw = Math.min(200, cw * 0.24), sh = sw * (signImg.naturalHeight / signImg.naturalWidth);
          const sy = ch * 0.22;
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(sx + sw * 0.46, sy + sh * 0.9, 6, roadHorizonY - (sy + sh * 0.8));
          ctx.drawImage(signImg, sx, sy, sw, sh);
        };
        drawSignAt(signX);
        drawSignAt(signX + blockW);
      }

      // 2. CONTINUOUS MOVING WET ASPHALT ROAD (covers road patches cleanly & scrolls fast under cars!)
      const asphaltTop = Math.round(ch * 0.56);
      const asphaltGrad = ctx.createLinearGradient(0, asphaltTop, 0, ch);
      asphaltGrad.addColorStop(0, "rgba(18, 25, 42, 0.88)");
      asphaltGrad.addColorStop(0.14, "#1a2235");
      asphaltGrad.addColorStop(0.55, "#111827");
      asphaltGrad.addColorStop(1, "#090d16");
      ctx.fillStyle = asphaltGrad;
      ctx.fillRect(0, asphaltTop, cw, ch - asphaltTop);

      // Moving neon twilight reflections gliding across the wet tarmac
      const reflOffset = (worldScrollPx * 0.95) % 260;
      for (let rx = -reflOffset; rx < cw + 260; rx += 260) {
        const rg = ctx.createRadialGradient(rx + 80, asphaltTop + (ch - asphaltTop) * 0.24, 6, rx + 80, asphaltTop + (ch - asphaltTop) * 0.24, 130);
        rg.addColorStop(0, (Math.floor((worldScrollPx + rx) / 260) % 2 === 0) ? "rgba(251, 191, 36, 0.20)" : "rgba(34, 211, 238, 0.16)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.fillRect(rx - 50, asphaltTop, 260, ch - asphaltTop);
      }

      // Moving Alternating Black & Yellow/Gold Roadside Curb along y = asphaltTop
      const curbSegW = 28;
      const curbOff = worldScrollPx % (curbSegW * 2);
      for (let cx = -curbOff - curbSegW * 2; cx < cw + curbSegW * 2; cx += curbSegW) {
        const segIdx = Math.round((cx + worldScrollPx) / curbSegW);
        ctx.fillStyle = (segIdx % 2 === 0) ? "#facc15" : "#0f172a";
        ctx.fillRect(cx, asphaltTop - 3, curbSegW, 7);
      }

      // Passing White Pedestrian Zebra Crosswalk every block!
      const cwStep = blockW * 0.9;
      const cwPos = cwStep - ((worldScrollPx + cwStep * 0.35) % cwStep);
      if (cwPos > -120 && cwPos < cw + 120) {
        ctx.fillStyle = "rgba(241, 245, 249, 0.65)";
        const laneH = (ch - asphaltTop);
        for (let s = 0; s < 5; s++) {
          const sy = asphaltTop + laneH * (0.12 + s * 0.17);
          ctx.fillRect(cwPos - 26 + s * 6, sy, 52, Math.max(8, laneH * 0.08));
        }
      }

      // Moving Dashed Lane Dividers rushing right-to-left underneath BOTH cars
      const laneY1 = asphaltTop + (ch - asphaltTop) * 0.34;
      const laneY2 = asphaltTop + (ch - asphaltTop) * 0.68;
      const dashPeriod = 110;
      const dashOff = (worldScrollPx * 1.15) % dashPeriod;
      ctx.fillStyle = "rgba(248, 250, 252, 0.82)";
      for (let dx = -dashOff - dashPeriod; dx < cw + dashPeriod; dx += dashPeriod) {
        ctx.fillRect(dx, laneY1 - 2, 54, 4);
        ctx.fillRect(dx + 22, laneY2 - 2.5, 62, 5);
      }

      // Fast Foreground Light Bollards / Neon Bottom Reflectors (1.35x parallax)
      const fgPeriod = 180;
      const fgOff = (worldScrollPx * 1.35) % fgPeriod;
      for (let fx = -fgOff - fgPeriod; fx < cw + fgPeriod; fx += fgPeriod) {
        ctx.fillStyle = "rgba(34, 211, 238, 0.68)";
        ctx.fillRect(fx, ch - 12, 16, 4);
      }

      // 3. Kinetic Wind Speed Streaks when Driving
      if (phase === "running") {
        ctx.save();
        speedStreaks.forEach(s => {
          s.x -= dt * s.spd * (0.9 + Math.min(2.2, mult - 1) * 0.65);
          if (s.x < -0.2) s.x += 1.25;
          const sx = s.x * cw;
          const sy = s.y * ch;
          ctx.strokeStyle = `${s.hue}${(0.18 + Math.min(0.32, (mult - 1) * 0.15)).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + s.len, sy - s.len * 0.12);
          ctx.stroke();
        });
        ctx.restore();
      }

      // 4. Exhaust Sparks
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

      const myImg = myCarSkin === 1 ? tealCarImg : yellowCarImg;
      const altImg = myCarSkin === 1 ? yellowCarImg : tealCarImg;

      // 5. Chase Car on Upper Lane (yellow.png default)
      const rivalWave = phase === "running" ? Math.sin(nowPerf * 0.0042) * cw * 0.035 : 0;
      const rBob = phase === "running" ? Math.sin(nowPerf * 0.018) * 1.5 : 0;
      const rw = Math.min(220, cw * 0.21);
      const rh = rw * 0.53;
      const rx = cw * 0.56 + rivalWave;
      const ry = asphaltTop + (ch - asphaltTop) * 0.10 + rBob;
      if (altImg && altImg.complete && altImg.naturalWidth) {
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.beginPath();
        ctx.ellipse(rx + rw * 0.5, ry + rh * 0.84, rw * 0.44, rh * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        if (phase === "running") {
          const hlR = ctx.createLinearGradient(rx + rw * 0.72, ry + rh * 0.5, rx + rw * 1.6, ry + rh * 0.3);
          hlR.addColorStop(0, "rgba(254, 240, 138, 0.52)");
          hlR.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = hlR;
          ctx.beginPath();
          ctx.moveTo(rx + rw * 0.74, ry + rh * 0.45);
          ctx.lineTo(rx + rw * 1.75, ry + rh * 0.15);
          ctx.lineTo(rx + rw * 1.75, ry + rh * 0.65);
          ctx.closePath();
          ctx.fill();
        }
        ctx.drawImage(altImg, rx, ry, rw, rh);
      }

      // 6. Hero Supercar on Foreground Lane (teal.png default)
      const mySurge = phase === "running" ? Math.cos(nowPerf * 0.0034) * cw * 0.025 : 0;
      const myBob = phase === "running" ? Math.sin(nowPerf * 0.02) * 2.1 : 0;
      const mw = Math.min(340, cw * 0.34);
      const mh = mw * 0.48;
      const mx = cw * 0.22 + mySurge;
      const my = asphaltTop + (ch - asphaltTop) * 0.24 + myBob;
      if (myImg && myImg.complete && myImg.naturalWidth) {
        ctx.fillStyle = "rgba(0,0,0,0.62)";
        ctx.beginPath();
        ctx.ellipse(mx + mw * 0.5, my + mh * 0.85, mw * 0.45, mh * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        if (phase === "running") {
          const glow = ctx.createLinearGradient(mx + mw * 0.78, my + mh * 0.55, mx + mw * 1.65, my + mh * 0.22);
          glow.addColorStop(0, "rgba(254, 240, 138, 0.58)");
          glow.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.moveTo(mx + mw * 0.76, my + mh * 0.46);
          ctx.lineTo(mx + mw * 1.75, my + mh * 0.14);
          ctx.lineTo(mx + mw * 1.75, my + mh * 0.72);
          ctx.closePath();
          ctx.fill();

          const flameLen = (32 + Math.random() * 26) * (1 + Math.min(0.85, (mult - 1) * 0.5));
          const nf = ctx.createLinearGradient(mx + mw * 0.08, my + mh * 0.75, mx + mw * 0.08 - flameLen, my + mh * 0.75);
          nf.addColorStop(0, "#ffffff");
          nf.addColorStop(0.35, "#22d3ee");
          nf.addColorStop(1, "rgba(34,211,238,0)");
          ctx.fillStyle = nf;
          ctx.beginPath();
          ctx.moveTo(mx + mw * 0.1, my + mh * 0.68);
          ctx.lineTo(mx + mw * 0.1 - flameLen, my + mh * 0.75);
          ctx.lineTo(mx + mw * 0.12, my + mh * 0.82);
          ctx.closePath();
          ctx.fill();
        }
        ctx.drawImage(myImg, mx, my, mw, mh);
      }

      // 7. Rival & Self Cashout Popups
      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.life -= dt;
        if (pop.life <= 0) { popups.splice(i, 1); continue; }
        const progress = 1 - pop.life / 1.5;
        const bx = pop.isMe ? (mx + mw * 0.5) : (rx + rw * 0.5);
        const by = (pop.isMe ? my : ry) - 18 - progress * 44;
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life * 2);
        const label = `${pop.name} ↗ ₹${pop.amt}`;
        ctx.font = "900 11px system-ui,sans-serif";
        const tw = Math.max(88, ctx.measureText(label).width + 26);
        ctx.fillStyle = pop.isMe ? "rgba(21, 128, 61, 0.92)" : "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = pop.isMe ? "#86efac" : "#22d3ee";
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

      // 8. Police Interceptor Roadblock on Crash
      if (phase === "crashed") {
        const slideT = Math.min(1, (nowPerf - crashPerf) / 220);
        const easeSlide = 1 - Math.pow(1 - slideT, 3);
        const px = cw * 0.66 + (1 - easeSlide) * cw * 0.16;
        const py = asphaltTop + (ch - asphaltTop) * 0.36 - (1 - easeSlide) * ch * 0.08;
        drawPoliceInterceptor(ctx, px, py, Math.max(0.95, cw / 540), nowPerf);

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

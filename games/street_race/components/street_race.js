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
  let myCarSkin = 1; // 1: teal foreground hero, 0: yellow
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
  const speedStreaks = Array.from({ length: 20 }, (_, i) => ({
    t: Math.random(),
    laneOffset: (Math.random() - 0.5) * 1.4,
    len: 44 + Math.random() * 90,
    spd: 0.95 + (i % 5) * 0.25,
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
  const cityImg = imgPre("games/street_race/scene/city_clean.png");
  const yellowCarImg = imgPre("games/street_race/cars/yellow.png");
  const tealCarImg = imgPre("games/street_race/cars/teal.png");

  const shell = el("section", "sr-shell");

  // Stage canvas
  const stage = el("div", "sr-stage");
  const canvas = document.createElement("canvas");
  canvas.className = "sr-canvas";

  // Top Floating HUD (aligned to final_screen.png)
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
    syncMusic();
    sndBtn.textContent = soundVolume > 0 ? "🔊" : "🔇";
  });
  sndBtn.className = "sr-nav-btn";
  topLeft.append(backBtn, infoBtn, sndBtn);

  // Race History Cyan Pill Capsule (matches hud/history.png)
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

  // Top-Right Timer + Profile Balance Stack (matches hud/timer.png & hud/profile.png)
  const topRight = el("div", "sr-top-right");
  const timerPill = el("div", "sr-timer-pill");
  const swIc = document.createElement("img");
  swIc.src = "games/street_race/hud/details/stopwatch.png";
  const timerValEl = el("strong", "", "00:00.000");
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

  // Left Floating HUD: Online Players + Zip Nitro Gauge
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

  // Right Floating HUD: Car Switch + Live Zip Speedometer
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

  // Bottom Control Bar (matches full_bar.png cyan neon strip)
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
    playSfx("idle", 0.32);
    syncUi();

    const tickInt = every(() => {
      if (phase !== "betting") { clearInterval(tickInt); return; }
      waitSec--;
      if (waitSec > 0) {
        playSfx("tick", 0.65);
        betBanTxt.innerHTML = `${tr("MAKE YOUR BETS")}: <b>${waitSec}s...</b>`;
        betBanFill.style.width = `${Math.round((waitSec / 6) * 100)}%`;
        timerValEl.textContent = `00:0${waitSec}.000`;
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
    if (history.length > 20) history.pop();
    renderHist();
    syncUi();
    after(startBetting, 2800);
  }

  // Draw Police Interceptor SUV roadblock on crash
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

      // Live stopwatch 00:SS.mmm
      const sec = Math.floor(elapsed);
      const ms = Math.floor((elapsed - sec) * 1000);
      timerValEl.textContent = `00:${String(sec).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;

      speedKmh = Math.min(278, Math.round(78 + (mult - 1) * 115 + Math.sin(elapsed * 9) * 3));
      nitroPct = Math.min(100, Math.round(25 + (mult - 1) * 48));
      if (!nitroPlayed && mult >= 1.35) { nitroPlayed = true; playSfx("nitro", 0.72); }

      const speedPx = 290 + Math.min(720, (mult - 1) * 230);
      scrollDist = (scrollDist + speedPx * dt) % 1000;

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
          x: cw * 0.28 + (Math.random() - 0.5) * 18,
          y: ch * 0.78 + (Math.random() - 0.5) * 12,
          vx: -230 - Math.random() * 140,
          vy: 70 + Math.random() * 45,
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
      nitroPct = 18 + Math.round(Math.sin(nowPerf / 450) * 6);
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

      // Subtle camera shake
      let shakeX = 0, shakeY = 0;
      if (phase === "crashed" && nowPerf - crashPerf < 280) {
        const mag = 6 * (1 - (nowPerf - crashPerf) / 280);
        shakeX = (Math.random() - 0.5) * mag * 2;
        shakeY = (Math.random() - 0.5) * mag * 2;
      } else if (phase === "running" && mult > 1.5) {
        shakeX = Math.sin(nowPerf * 0.05) * 1.1;
        shakeY = Math.cos(nowPerf * 0.06) * 0.9;
      }
      ctx.translate(shakeX, shakeY);

      // 1. Scene background using exact 1671x941 layout cover transform from final_screen.png
      const refW = 1671, refH = 941;
      const baseScale = Math.max(cw / refW, ch / refH);
      const surgeScale = phase === "running" ? (1.02 + 0.014 * Math.sin(nowPerf * 0.005)) : 1.005;
      const sc = baseScale * surgeScale;
      const dw = refW * sc;
      const dh = refH * sc;
      const panX = phase === "running" ? Math.sin(nowPerf * 0.0022) * 8 : 0;
      const panY = phase === "running" ? Math.cos(nowPerf * 0.0028) * 4 : 0;
      const ox = (cw - dw) * 0.5 + panX;
      const oy = (ch - dh) * 0.5 + panY;

      if (cityImg && cityImg.complete && cityImg.naturalWidth) {
        ctx.drawImage(cityImg, ox, oy, dw, dh);
      } else {
        ctx.fillStyle = "#0b132b";
        ctx.fillRect(0, 0, cw, ch);
      }

      // Helper mapping exact 1671x941 layout.json coordinates -> screen coordinates
      const mapX = rx => ox + rx * sc;
      const mapY = ry => oy + ry * sc;

      // 2. Animated racing dashed lane markers along the Connaught Place road
      const roadTopX = mapX(1320), roadTopY = mapY(450);
      const roadBotX = mapX(580),  roadBotY = mapY(840);
      const dashCount = 7;
      const phaseScroll = (scrollDist % 200) / 200;
      ctx.save();
      ctx.strokeStyle = "rgba(226, 232, 240, 0.78)";
      ctx.lineCap = "round";
      for (let i = 0; i < dashCount; i++) {
        const t0 = ((i + (phase === "running" ? (1 - phaseScroll) : 0)) / dashCount);
        const t1 = Math.min(1, t0 + 0.06 * (0.5 + t0));
        if (t0 < 0.06 || t0 > 0.96) continue;
        const p0 = t0 * t0 * 0.7 + t0 * 0.3;
        const p1 = t1 * t1 * 0.7 + t1 * 0.3;
        ctx.lineWidth = (2 + p0 * 6) * Math.max(0.7, sc);
        ctx.beginPath();
        ctx.moveTo(roadTopX + (roadBotX - roadTopX) * p0, roadTopY + (roadBotY - roadTopY) * p0);
        ctx.lineTo(roadTopX + (roadBotX - roadTopX) * p1, roadTopY + (roadBotY - roadTopY) * p1);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Kinetic Neon Speed Streaks when Racing
      if (phase === "running") {
        ctx.save();
        speedStreaks.forEach(s => {
          s.t = (s.t + dt * s.spd * (0.95 + Math.min(2.2, mult - 1) * 0.7)) % 1;
          const p = s.t;
          const sx = cw * (0.86 - p * 0.82) + s.laneOffset * cw * 0.25 * p;
          const sy = ch * (0.34 + p * 0.56) + s.laneOffset * ch * 0.14 * p;
          const dx = -s.len * (0.5 + p);
          const dy = s.len * 0.36 * (0.5 + p);
          ctx.strokeStyle = `${s.hue}${(0.16 + 0.34 * (1 - Math.abs(p - 0.5) * 2)).toFixed(2)})`;
          ctx.lineWidth = 1.5 + p * 2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + dx, sy + dy);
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

      // 5. Rival Car mapped directly to zip layout.json chase car rectangle [1130, 403, 240, 129]
      const rivalWave = phase === "running" ? Math.sin(nowPerf * 0.004) * 26 : 0;
      const rx = mapX(1130 + rivalWave);
      const ry = mapY(403 - rivalWave * 0.45);
      const rw = 240 * sc;
      const rh = 129 * sc;
      if (altImg && altImg.complete && altImg.naturalWidth) {
        if (phase === "running") {
          const hlR = ctx.createLinearGradient(rx + rw * 0.65, ry + rh * 0.4, rx + rw * 1.4, ry + rh * 0.1);
          hlR.addColorStop(0, "rgba(254, 240, 138, 0.45)");
          hlR.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = hlR;
          ctx.beginPath();
          ctx.moveTo(rx + rw * 0.72, ry + rh * 0.45);
          ctx.lineTo(rx + rw * 1.65, ry + rh * 0.05);
          ctx.lineTo(rx + rw * 1.65, ry + rh * 0.55);
          ctx.closePath();
          ctx.fill();
        }
        ctx.drawImage(altImg, rx, ry, rw, rh);
      }

      // 6. Player Foreground Hero Car mapped directly to zip layout.json hero rectangle [418, 519, 593, 283]
      const myBob = phase === "running" ? Math.sin(nowPerf * 0.016) * 2.5 : 0;
      const mySurge = phase === "running" ? Math.cos(nowPerf * 0.003) * 20 : 0;
      const mx = mapX(418 + mySurge);
      const my = mapY(519 - mySurge * 0.35) + myBob;
      const mw = 593 * sc;
      const mh = 283 * sc;
      if (myImg && myImg.complete && myImg.naturalWidth) {
        if (phase === "running") {
          const glow = ctx.createLinearGradient(mx + mw * 0.78, my + mh * 0.52, mx + mw * 1.55, my + mh * 0.05);
          glow.addColorStop(0, "rgba(254, 240, 138, 0.52)");
          glow.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.moveTo(mx + mw * 0.76, my + mh * 0.44);
          ctx.lineTo(mx + mw * 1.65, my + mh * 0.02);
          ctx.lineTo(mx + mw * 1.65, my + mh * 0.58);
          ctx.closePath();
          ctx.fill();

          const flameLen = (28 + Math.random() * 24) * sc * (1 + Math.min(0.8, (mult - 1) * 0.5));
          const nf = ctx.createLinearGradient(mx + mw * 0.08, my + mh * 0.78, mx + mw * 0.08 - flameLen, my + mh * 0.78 + flameLen * 0.35);
          nf.addColorStop(0, "#ffffff");
          nf.addColorStop(0.35, "#22d3ee");
          nf.addColorStop(1, "rgba(34,211,238,0)");
          ctx.fillStyle = nf;
          ctx.beginPath();
          ctx.moveTo(mx + mw * 0.1, my + mh * 0.72);
          ctx.lineTo(mx + mw * 0.1 - flameLen, my + mh * 0.78 + flameLen * 0.35);
          ctx.lineTo(mx + mw * 0.14, my + mh * 0.85);
          ctx.closePath();
          ctx.fill();
        }
        ctx.drawImage(myImg, mx, my, mw, mh);
      }

      // 7. Floating Rival & Self Cashout Callout Pills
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
        const px = mapX(1020) + (1 - easeSlide) * cw * 0.14;
        const py = mapY(495) - (1 - easeSlide) * ch * 0.08;
        drawPoliceInterceptor(ctx, px, py, Math.max(0.95, sc * 1.8), nowPerf);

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

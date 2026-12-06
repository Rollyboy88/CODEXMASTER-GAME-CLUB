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
  let scrollDist = 0;
  let lastPerf = 0;
  let myCarSkin = 0; // 0: yellow, 1: teal
  let stakeAmt = 10;
  const STAKES = [10, 20, 50, 100, 200, 500, 1000, 5000];
  let betActive = false;
  let cashedOut = false;
  let nextQueued = false;
  let autoBetOn = false;
  let autoCashOn = false;
  let autoCashTarget = 1.1;
  let onlineCount = 141 + Math.floor(Math.random() * 24);
  const history = [1.11, 2.08, 1.32, 1.04, 1.14, 5.61, 2.52, 1.02, 3.89, 1.31, 2.63];

  const rivals = [
    { name: "player_eQhu1", target: 1.18, cashed: false, lane: 1, xOff: 0 },
    { name: "Hsjd", target: 1.44, cashed: false, lane: 1, xOff: 0.14 },
    { name: "player_8jWVY", target: 1.85, cashed: false, lane: 2, xOff: -0.06 },
  ];
  const particles = [];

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

  const infoBtn = button("ⓘ", () => { playSfx("click"); guideOverlay.hidden = false; });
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
  const dialArc = el("div", "sr-dial-arc");
  const multNum = el("strong", "sr-mult-num", "1.00x");
  multDial.append(dialRing, dialArc, multNum);

  centerHud.append(betBanner, crashBanner, multDial);

  const onlineBtn = button("", () => showToast(`${tr("Online Players")}: ${onlineCount}`));
  onlineBtn.className = "sr-online-btn";
  const onlineCntEl = el("b", "", String(onlineCount));
  onlineBtn.append(el("span", "", "👥"), onlineCntEl);

  const carSwitchBtn = button("", () => {
    playSfx("click");
    myCarSkin = 1 - myCarSkin;
    carSwitchImg.src = myCarSkin === 0 ? "games/street_race/cars/yellow.png" : "games/street_race/cars/teal.png";
  });
  carSwitchBtn.className = "sr-car-switch";
  carSwitchBtn.setAttribute("aria-label", tr("Switch Car"));
  const carSwitchImg = document.createElement("img");
  carSwitchImg.src = "games/street_race/cars/yellow.png";
  carSwitchBtn.append(carSwitchImg);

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

  stage.append(canvas, centerHud, onlineBtn, carSwitchBtn, toastEl);

  // Guide Modal Overlay (Screenshot 7: 999x Multiplier)
  const guideOverlay = el("div", "sr-overlay");
  guideOverlay.hidden = true;
  const guideBox = el("div", "sr-guide-box");
  const guideTop = el("div", "sr-guide-top");
  guideTop.append(el("b", "", "999x"), el("span", "", tr("Multiplier")));
  const guideCards = el("div", "sr-guide-cards");
  const c1 = el("div", "sr-guide-card");
  c1.append(
    (() => { const d = el("div", "sr-guide-demo"); d.append(el("span", "", "BET 20"), el("span", "sr-guide-pill is-green", tr("Bet Now"))); return d; })(),
    el("p", "", tr("Place a bet on the round and watch your supercar race through the night streets!"))
  );
  const c2 = el("div", "sr-guide-card");
  c2.append(
    (() => { const d = el("div", "sr-guide-demo"); d.append(el("span", "", "BET 20"), el("span", "sr-guide-pill is-gold", tr("Cash Out"))); return d; })(),
    el("p", "", tr("Cash Out before the police interceptor blocks the road to lock in higher multipliers!"))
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
    waitSec = 6;
    particles.length = 0;
    rivals.forEach((r, idx) => {
      r.target = 1.12 + Math.random() * 1.45;
      r.cashed = false;
      r.xOff = idx * 0.08;
    });
    if (nextQueued || autoBetOn) {
      nextQueued = false;
      placeBetNow();
    }
    crashBanner.hidden = true;
    multDial.hidden = true;
    betBanner.hidden = false;
    betBanTxt.innerHTML = `${tr("MAKE YOUR BETS")}: <b>${waitSec}s...</b>`;
    betBanFill.style.width = "100%";
    playSfx("idle", 0.35);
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
    crashAt = r < 0.09 ? 1.02 : Math.max(1.04, Math.min(250, Math.round((0.96 / (1 - r)) * 100) / 100));
    raceStartPerf = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    betBanner.hidden = true;
    crashBanner.hidden = true;
    multDial.hidden = false;
    multNum.textContent = "1.00x";
    playSfx("start", 0.85);
    after(() => { if (phase === "running") playSfx("accel", 0.72); }, 220);
    autoCashTarget = Math.max(1.05, parseFloat(acInput.value) || 1.1);
    syncUi();
  }

  function triggerCrash() {
    if (phase === "crashed") return;
    phase = "crashed";
    playSfx("skid", 0.75);
    playSfx("crash", 0.9);
    multDial.hidden = true;
    crashTxt.textContent = `${tr("Crashed")}: ${crashAt.toFixed(2)}x`;
    crashBanner.hidden = false;
    history.unshift(crashAt);
    if (history.length > 20) history.pop();
    renderHist();
    syncUi();
    after(startBetting, 2800);
  }

  // Isometric night road scrolling + racing cars + police crash renderer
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

    if (phase === "running") {
      const elapsed = Math.max(0, (nowPerf - raceStartPerf) / 1000);
      mult = Math.round(Math.exp(elapsed * 0.145) * 100) / 100;
      multNum.textContent = `${mult.toFixed(2)}x`;
      const speedPx = 220 + Math.min(620, (mult - 1) * 180);
      scrollDist = (scrollDist + speedPx * dt) % cw;

      rivals.forEach(r => {
        if (!r.cashed && mult >= r.target) r.cashed = true;
      });
      if (betActive && !cashedOut && autoCashOn && mult >= autoCashTarget) cashOutNow();
      if (betActive && !cashedOut) actSub.textContent = `₹${(stakeAmt * mult).toFixed(2)}`;

      if (Math.random() < 0.7) {
        particles.push({
          x: cw * (0.28 + Math.random() * 0.04),
          y: ch * (0.58 + Math.random() * 0.04),
          vx: -180 - Math.random() * 140,
          vy: 75 + Math.random() * 45,
          life: 1,
          col: mult > 1.8 ? "#38bdf8" : "#fde047",
        });
      }
      if (mult >= crashAt) {
        mult = crashAt;
        triggerCrash();
      }
    }

    if (ctx) {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cw, ch);

      // 1. Isometric Scrolling Cityscape (tiled seamlessly along diagonal street axis ~ -27 deg)
      if (cityImg && cityImg.complete && cityImg.naturalWidth) {
        const dx = -(scrollDist % cw);
        const dy = scrollDist * 0.42 % ch;
        const tilesX = [-1, 0, 1];
        const tilesY = [-1, 0, 1];
        for (const tx of tilesX) {
          for (const ty of tilesY) {
            ctx.drawImage(cityImg, dx + tx * cw + ty * cw * 0.3, dy + ty * ch - tx * ch * 0.42, cw * 1.02, ch * 1.02);
          }
        }
      } else {
        ctx.fillStyle = "#0b132b";
        ctx.fillRect(0, 0, cw, ch);
      }

      // Dark night contrast veil so cars & neon multiplier pop
      ctx.fillStyle = phase === "running" ? "rgba(6, 10, 24, 0.28)" : "rgba(6, 10, 24, 0.42)";
      ctx.fillRect(0, 0, cw, ch);

      // Exhaust sparks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 2.2;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const myImg = myCarSkin === 0 ? yellowCarImg : tealCarImg;
      const altImg = myCarSkin === 0 ? tealCarImg : yellowCarImg;

      // 2. Rival Car
      const rival = rivals[0];
      const rx = cw * (phase === "betting" ? 0.34 : Math.min(0.46, 0.34 + (mult - 1) * 0.05));
      const ry = ch * (phase === "betting" ? 0.62 : Math.max(0.50, 0.62 - (mult - 1) * 0.04));
      if (altImg && altImg.complete && altImg.naturalWidth) {
        const rw = Math.min(130, cw * 0.16);
        const rh = rw * 0.52;
        ctx.drawImage(altImg, rx - rw * 0.5, ry - rh * 0.5, rw, rh);
        if (phase === "running") {
          ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
          ctx.beginPath();
          ctx.roundRect?.(rx - 44, ry + rh * 0.25, 92, 20, 10);
          ctx.fill();
          ctx.fillStyle = rival.cashed ? "#4ade80" : "#e2e8f0";
          ctx.font = "800 10px system-ui,sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(rival.cashed ? `↗ ₹${Math.round(rival.target * 100)}` : rival.name, rx + 2, ry + rh * 0.25 + 14);
        }
      }

      // 3. Player Supercar
      const mx = cw * (phase === "betting" ? 0.28 : Math.min(0.39, 0.28 + (mult - 1) * 0.045));
      const my = ch * (phase === "betting" ? 0.58 : Math.max(0.47, 0.58 - (mult - 1) * 0.038));
      if (myImg && myImg.complete && myImg.naturalWidth) {
        const mw = Math.min(142, cw * 0.17);
        const mh = mw * 0.54;
        if (phase === "running") {
          const glow = ctx.createLinearGradient(mx, my, mx + mw * 0.85, my - mh * 0.6);
          glow.addColorStop(0, "rgba(254, 240, 138, 0.48)");
          glow.addColorStop(1, "rgba(254, 240, 138, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.moveTo(mx + mw * 0.25, my - mh * 0.1);
          ctx.lineTo(mx + mw * 1.15, my - mh * 0.95);
          ctx.lineTo(mx + mw * 1.35, my - mh * 0.35);
          ctx.closePath();
          ctx.fill();
        }
        ctx.drawImage(myImg, mx - mw * 0.5, my - mh * 0.5, mw, mh);
      }

      // 4. Police Interceptor Roadblock on Crash
      if (phase === "crashed") {
        const px = mx + cw * 0.09;
        const py = my - ch * 0.07;
        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2;
        ctx.fillRect(px - 30, py - 14, 60, 28);
        ctx.strokeRect(px - 30, py - 14, 60, 28);
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(px - 10, py - 14, 20, 28);
        const flashRed = Math.floor(nowPerf / 120) % 2 === 0;
        ctx.fillStyle = flashRed ? "rgba(239,68,68,0.85)" : "rgba(59,130,246,0.85)";
        ctx.beginPath();
        ctx.arc(px, py - 12, 16, 0, Math.PI * 2);
        ctx.fill();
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

"use strict";

function openChickenRoadArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-chicken";
  inGameMusic = "none";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(false); } catch {}

  let alive = true;
  let rafId = 0;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };

  // Preload all 8 Jungle Crossing WAV audio files + loop jungle wind ambience
  [
    "button_tap", "checkpoint", "chicken_hop",
    "falling_leaf", "finish", "leaves_rustle", "vehicle_pass"
  ].forEach(s => preloadSfx(`games/chicken_road/audio/snd_${s}.wav`));

  const windLoop = new Audio("games/chicken_road/audio/snd_jungle_wind_loop.wav");
  windLoop.loop = true;
  function syncJungleAudio() {
    const on = musicVolume > 0 && !document.hidden && alive;
    windLoop.volume = on ? Math.min(1, (musicVolume / 100) * 0.55) : 0;
    if (on) windLoop.play().catch(() => {});
    else try { windLoop.pause(); } catch {}
  }
  syncJungleAudio();

  hubCleanup = () => {
    alive = false;
    cancelAnimationFrame(rafId);
    timers.forEach(clearTimeout);
    intervals.forEach(clearInterval);
    try { windLoop.pause(); windLoop.currentTime = 0; } catch {}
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

  // Exact lane X% & checkpoints from Jungle_Crossing_Amount layout.json
  const laneXs = [24.85, 37.26, 49.40, 61.84, 73.92, 86.30];
  const difficulties = [
    { name: "Easy",   key: "easy",   survive: 0.86, speed: 30, mults: [1, 2, 3, 4, 6, 8] },
    { name: "Medium", key: "medium", survive: 0.74, speed: 44, mults: [1.5, 3, 5, 8, 12, 18] },
    { name: "Hard",   key: "hard",   survive: 0.58, speed: 60, mults: [2, 5, 10, 20, 40, 80] }
  ];
  const baseCpImgs = ["1x", "2x", "3x", "4x", "6x", "8x"];

  // All 15 traffic vehicles (jeep/bus/log_truck point down natively; rest rotated 180deg down)
  const downNative = new Set(["jeep", "bus", "log_truck"]);
  const vehicles = [
    "ambulance", "bus", "cargo_truck", "city_bus", "delivery_van",
    "dump_truck", "fire_truck", "jeep", "log_truck", "pickup",
    "police_car", "school_bus", "sedan", "sports_car", "taxi"
  ];
  const betSteps = [10, 50, 100, 200, 500, 1000];

  let betIdx = 0; // 10 default matching amount_10.png
  let diffIdx = 0; // easy default
  let score = 0;
  let roundActive = false;
  let hopping = false;
  let currentLane = 0; // 0 = jungle grass sidewalk, 1..6 = checkpoints
  let hazardLane = 7;

  const canvas = el("div", "ck-canvas");
  canvas.append(mkImg("games/chicken_road/images/jungle_road.jpg", "ck-bg-road"));

  // Animated dappled sunlight + canopy shadow shimmer on sunlit road areas
  const sunLayer = el("div", "ck-sun-layer");
  for (const pos of ["is-tl", "is-tc", "is-bl", "is-br"]) {
    const spot = el("div", `ck-sun-spot ${pos}`);
    sunLayer.append(spot);
  }
  for (const [mx, my, delay] of [
    [25, 16, 0], [31, 20, -1.4],
    [24, 64, -0.7], [30, 72, -2.1], [34, 61, -3.0],
    [73, 63, -1.1], [79, 71, -2.5]
  ]) {
    const mote = el("span", "ck-sun-mote");
    mote.style.left = `${mx}%`;
    mote.style.top = `${my}%`;
    mote.style.animationDelay = `${delay}s`;
    sunLayer.append(mote);
  }
  canvas.append(sunLayer);

  // Animated WebP jungle scenery layers (left tree canopy & falling leaf)
  canvas.append(
    mkImg("games/chicken_road/images/tree_sway.webp", "ck-anim ck-tree-l"),
    mkImg("games/chicken_road/images/leaf_fall.webp", "ck-anim ck-leaf-fall")
  );

  // Top-Left Back Button + User Profile / Balance Plaque
  const backBtn = button("", closeHubScreen);
  backBtn.className = "ck-back-img-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkImg("games/chicken_road/images/ui_back.png"));

  const playerBtn = button("", () => {
    playSfxFile("games/chicken_road/audio/snd_button_tap.wav", 0.35);
    openAddCashScreen(500, openChickenRoadArena);
  });
  playerBtn.className = "ck-player-panel";
  const ppImg = mkImg("games/chicken_road/images/ui_player_panel.png");
  const ppTxt = el("div", "ck-pp-txt");
  const ppName = el("small", "", `${profile?.name || tr("Player")} · ID: ${String(profile?.id || "100245").slice(0, 8)}`);
  const ppBal = el("strong", "", `Balance: ₹${fmtAmt(totalRs())}`);
  ppTxt.append(ppName, ppBal);
  playerBtn.append(ppImg, ppTxt);

  // Sound + Music toggle button beside Score plaque
  const sndBtn = button("", () => {
    const turnOn = !(musicVolume > 0 || soundVolume > 0);
    musicVolume = turnOn ? 60 : 0;
    soundVolume = turnOn ? 45 : 0;
    store("codexmaster-music", musicVolume);
    store("codexmaster-sound", soundVolume);
    syncMusic();
    syncJungleAudio();
    syncSndIcon();
  });
  sndBtn.className = "ck-snd-btn";
  function syncSndIcon() {
    const on = musicVolume > 0 || soundVolume > 0;
    sndBtn.textContent = on ? "🔊" : "🔇";
  }
  syncSndIcon();

  // Top-Right Carved Wooden SCORE Panel
  const scorePanel = el("div", "ck-score-panel");
  const spImg = mkImg("games/chicken_road/images/ui_score_panel.png");
  const spTxt = el("div", "ck-sp-txt");
  const spLbl = el("small", "", tr("SCORE"));
  const spVal = el("strong", "", "0");
  spTxt.append(spLbl, spVal);
  scorePanel.append(spImg, spTxt);

  // 6 Mayan Stone Checkpoints + Protective Barriers
  const carsLayer = el("div", "ck-cars-layer");
  const barriers = [];
  const checkpoints = [];
  for (let i = 0; i < 6; i++) {
    const xPct = laneXs[i];
    const bar = el("div", "ck-barrier");
    bar.style.left = `${xPct}%`;
    bar.hidden = true;
    barriers.push(bar);

    const cp = button("", () => {
      if (roundActive && !hopping && currentLane === i) stepForward();
    });
    cp.className = "ck-cp";
    cp.style.left = `${xPct}%`;
    const cpImg = mkImg(`games/chicken_road/images/cp_${baseCpImgs[i]}.png`);
    const cpAlt = el("span", "ck-cp-alt", "");
    cpAlt.hidden = true;
    cp.append(cpImg, cpAlt);
    checkpoints.push({ cp, cpImg, cpAlt });
    canvas.append(bar, cp);
  }

  // Chicken Character (idle chicken.png -> smooth hop Chicken_Hop.gif)
  const chickenEl = mkImg("games/chicken_road/images/chicken.png", "ck-chicken");
  chickenEl.style.left = "9.84%";
  const crashBadge = el("div", "ck-crash-badge");
  crashBadge.hidden = true;

  // Carved Wooden Bottom Bar (`layout.json` exact coordinates)
  const bottomBar = el("footer", "ck-bottom-bar");
  bottomBar.append(mkImg("games/chicken_road/images/ui_bottom_bar.png"));

  const amtWrap = el("div", "ck-amt-box");
  const amtImg = mkImg(`games/chicken_road/images/ui_amount_${betSteps[betIdx]}.png`);
  const minusHit = button("", () => {
    if (roundActive || betIdx <= 0) return;
    betIdx--;
    playSfxFile("games/chicken_road/audio/snd_button_tap.wav", 0.35);
    syncUi();
  });
  minusHit.className = "ck-step-hit is-minus";
  minusHit.setAttribute("aria-label", tr("Decrease bet"));
  const plusHit = button("", () => {
    if (roundActive || betIdx >= betSteps.length - 1) return;
    betIdx++;
    playSfxFile("games/chicken_road/audio/snd_button_tap.wav", 0.35);
    syncUi();
  });
  plusHit.className = "ck-step-hit is-plus";
  plusHit.setAttribute("aria-label", tr("Increase bet"));
  amtWrap.append(amtImg, minusHit, plusHit);

  const modeBtn = button("", () => {
    if (roundActive) return;
    diffIdx = (diffIdx + 1) % difficulties.length;
    playSfxFile("games/chicken_road/audio/snd_button_tap.wav", 0.35);
    syncUi();
  });
  modeBtn.className = "ck-mode-box";
  const modeImg = mkImg(`games/chicken_road/images/ui_mode_${difficulties[diffIdx].key}.png`);
  modeBtn.append(modeImg);

  const playBtn = button("", () => {
    syncJungleAudio();
    if (!roundActive) startRound();
    else if (!hopping) stepForward();
  });
  playBtn.className = "ck-play-img-btn";
  const playImg = mkImg("games/chicken_road/images/ui_play.png");
  const goOverlay = el("span", "ck-go-lbl", tr("GO"));
  goOverlay.hidden = true;
  playBtn.append(playImg, goOverlay);

  const cashFloatBtn = button("", () => cashOut());
  cashFloatBtn.className = "ck-cash-float";
  cashFloatBtn.hidden = true;

  bottomBar.append(amtWrap, modeBtn, playBtn);

  const toast = el("div", "dt-toast");
  toast.hidden = true;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    after(() => { toast.hidden = true; }, 2200);
  }

  canvas.append(backBtn, playerBtn, sndBtn, scorePanel, carsLayer, chickenEl, crashBadge, cashFloatBtn, bottomBar, toast);

  // Smooth 60fps 6-Lane Traffic Engine
  const activeCars = [];
  function spawnCar(laneNum, yStart = -22, forcedSpeed = 0) {
    const vname = vehicles[Math.floor(Math.random() * vehicles.length)];
    const vehEl = mkImg(`games/chicken_road/images/veh_${vname}.png`, `ck-veh${downNative.has(vname) ? "" : " is-rot180"}`);
    vehEl.style.left = `${laneXs[laneNum - 1]}%`;
    vehEl.style.top = `${yStart}%`;
    carsLayer.append(vehEl);
    activeCars.push({
      laneNum,
      y: yStart,
      speed: forcedSpeed || (difficulties[diffIdx].speed * (0.85 + Math.random() * 0.45)),
      passedSfx: false,
      el: vehEl
    });
  }
  for (let l = 1; l <= 6; l++) {
    if (Math.random() < 0.78) spawnCar(l, 10 + Math.random() * 68);
  }

  let lastTs = performance.now();
  function tickCars(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    for (let i = activeCars.length - 1; i >= 0; i--) {
      const car = activeCars[i];
      const blocked = roundActive && car.laneNum <= currentLane && car.y <= 15;
      if (blocked) continue;
      car.y += car.speed * dt;
      car.el.style.top = `${car.y}%`;
      if (!car.passedSfx && car.laneNum === currentLane + 1 && car.y > 42 && car.y < 52 && Math.random() < 0.35) {
        car.passedSfx = true;
        playSfxFile("games/chicken_road/audio/snd_vehicle_pass.wav", 0.16);
      }
      if (car.y > 118) {
        car.el.remove();
        activeCars.splice(i, 1);
      }
    }
    if (activeCars.length < 7 && Math.random() < 0.08) {
      const rndLane = 1 + Math.floor(Math.random() * 6);
      const busy = activeCars.some(c => c.laneNum === rndLane && c.y < 30);
      if (!busy) spawnCar(rndLane, -18);
    }
    rafId = requestAnimationFrame(tickCars);
  }
  rafId = requestAnimationFrame(tickCars);

  // Subtle ambient jungle leaf rustle & falling leaf sounds
  every(() => {
    if (soundVolume > 0 && Math.random() < 0.55) {
      playSfxFile(Math.random() < 0.5 ? "games/chicken_road/audio/snd_leaves_rustle.wav" : "games/chicken_road/audio/snd_falling_leaf.wav", 0.14);
    }
  }, 5500);

  function currentStake() { return betSteps[betIdx]; }
  function currentWin() {
    if (currentLane <= 0) return 0;
    return Math.round(currentStake() * difficulties[diffIdx].mults[currentLane - 1] * 100) / 100;
  }

  function syncUi() {
    ppBal.textContent = `Balance: ₹${fmtAmt(totalRs())}`;
    spVal.textContent = String(score);
    amtImg.src = `games/chicken_road/images/ui_amount_${currentStake()}.png`;
    modeImg.src = `games/chicken_road/images/ui_mode_${difficulties[diffIdx].key}.png`;
    minusHit.disabled = roundActive || betIdx <= 0;
    plusHit.disabled = roundActive || betIdx >= betSteps.length - 1;
    modeBtn.disabled = roundActive;

    const mults = difficulties[diffIdx].mults;
    const isEasy = diffIdx === 0;
    checkpoints.forEach(({ cp, cpAlt }, idx) => {
      cp.classList.toggle("is-done", roundActive && idx < currentLane);
      cp.classList.toggle("is-next", roundActive && idx === currentLane);
      if (isEasy) {
        cpAlt.hidden = true;
      } else {
        cpAlt.textContent = `${mults[idx]}x`;
        cpAlt.hidden = false;
      }
      barriers[idx].hidden = !(roundActive && idx < currentLane);
    });

    if (roundActive) {
      goOverlay.hidden = false;
      const m = currentLane > 0 ? mults[currentLane - 1] : 1;
      cashFloatBtn.hidden = currentLane <= 0;
      cashFloatBtn.textContent = `${tr("Cash Out")} ₹${fmtAmt(currentWin())} (${m}x)`;
    } else {
      goOverlay.hidden = true;
      cashFloatBtn.hidden = true;
    }
  }

  function rollHazardLane() {
    const pSurvive = difficulties[diffIdx].survive;
    for (let l = 1; l <= 6; l++) {
      if (Math.random() > pSurvive) return l;
    }
    return 7;
  }

  function resetToCurb() {
    chickenEl.classList.remove("is-hop", "is-crash");
    chickenEl.src = "games/chicken_road/images/chicken.png";
    chickenEl.style.left = "9.84%";
    crashBadge.hidden = true;
    currentLane = 0;
    roundActive = false;
    hopping = false;
    syncUi();
  }

  async function startRound() {
    if (roundActive) return;
    const stake = currentStake();
    if (totalRs() < stake) {
      playSfxFile("games/chicken_road/audio/snd_button_tap.wav", 0.35);
      showToast(tr("Insufficient balance — tap ADD."));
      openAddCashScreen(stake, openChickenRoadArena);
      return;
    }
    playSfxFile("games/chicken_road/audio/snd_button_tap.wav", 0.35);
    wallet.cash = Math.max(0, Math.round((wallet.cash - stake) * 100) / 100);
    saveWallet();
    renderPoints();
    roundActive = true;
    currentLane = 0;
    let forcedLane = null;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("chicken_road", true, stake);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value != null) {
          const raw = String(ctrl.custom_value).trim().toLowerCase();
          if (raw.startsWith("l")) {
            const ln = parseInt(raw.slice(1), 10);
            if (ln >= 1 && ln <= 7) forcedLane = ln;
          } else {
            const v = parseFloat(raw.replace(/[^0-9.]/g, ""));
            if (Number.isFinite(v)) {
              const mults = difficulties[diffIdx].mults;
              let idx = mults.findIndex(m => v <= m + 0.01);
              if (idx === -1) forcedLane = 7;
              else forcedLane = idx + 1;
            }
          }
        } else if (ctrl && ctrl.mode === "force_lose") {
          forcedLane = Math.random() < 0.7 ? 1 : 2;
        } else if (ctrl && ctrl.mode === "force_win") {
          forcedLane = Math.random() < 0.5 ? 6 : 7;
        }
      } catch {}
    }
    if (!alive) return;
    hazardLane = forcedLane !== null ? forcedLane : rollHazardLane();
    crashBadge.hidden = true;
    chickenEl.classList.remove("is-crash");
    syncUi();
    stepForward();
  }

  function stepForward() {
    if (!roundActive || hopping || currentLane >= 6) return;
    hopping = true;
    const nextLane = currentLane + 1;
    chickenEl.src = "games/chicken_road/images/chicken_hop.gif";
    chickenEl.classList.add("is-hop");
    chickenEl.style.left = `${laneXs[nextLane - 1]}%`;
    playSfxFile("games/chicken_road/audio/snd_chicken_hop.wav", 0.42);

    after(() => {
      chickenEl.classList.remove("is-hop");
      chickenEl.src = "games/chicken_road/images/chicken.png";
      if (!alive || !roundActive) return;
      if (nextLane === hazardLane) {
        spawnCar(nextLane, 4, 185);
        playSfxFile("games/chicken_road/audio/snd_vehicle_pass.wav", 0.48);
        after(() => {
          if (!alive) return;
          chickenEl.classList.add("is-crash");
          crashBadge.textContent = "CRASH!";
          try{fetch("https://galexy.zutech.online/api/game/round",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game_slug:"chicken_road",outcome:("Crash L"+nextLane),bet_amount:currentStake()})}).catch(()=>{});}catch{} // __cxg_rr_cr1
          crashBadge.style.left = `${laneXs[nextLane - 1]}%`;
          crashBadge.hidden = false;
          playTone(150, soundVolume, 0.25);
          showToast(`CRASH · -₹${fmtAmt(currentStake())}`);
          roundActive = false;
          hopping = false;
          syncUi();
          after(resetToCurb, 1450);
        }, 180);
      } else {
        currentLane = nextLane;
        score += 10 * (diffIdx + 1) * difficulties[diffIdx].mults[currentLane - 1];
        score = Math.round(score);
        hopping = false;
        playSfxFile("games/chicken_road/audio/snd_checkpoint.wav", 0.42);
        syncUi();
        if (currentLane === 6) {
          after(cashOut, 280);
        }
      }
    }, 280);
  }

  function cashOut() {
    if (!roundActive || currentLane <= 0) return;
    const win = currentWin();
    wallet.cash = Math.round((wallet.cash + win) * 100) / 100;
    wallet.freeTaskDone.winAmount = Math.min(50, (wallet.freeTaskDone.winAmount || 0) + Math.min(50, Math.round(win)));
    saveWallet();
    renderPoints();
    score += Math.round(win * 2);
    playSfxFile("games/chicken_road/audio/snd_finish.wav", 0.48);
    playCoinDrop();
    showToast(`${tr("YOU WIN")} +₹${fmtAmt(win)} (${difficulties[diffIdx].mults[currentLane - 1]}x)`);
    try{fetch("https://galexy.zutech.online/api/game/round",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game_slug:"chicken_road",outcome:(difficulties[diffIdx].mults[currentLane-1]+"x"),bet_amount:currentStake(),win_amount:win})}).catch(()=>{});}catch{} // __cxg_rr_cr2
    roundActive = false;
    hopping = false;
    syncUi();
    after(resetToCurb, 950);
  }

  hubScreen.replaceChildren(canvas);
  hubScreen.hidden = false;
  syncUi();
}

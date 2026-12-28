"use strict";

function playBombSfx() { playSfxFile("games/crystal_mines/audio/bomb.mp3", 0.28); }
function playDiamondSfx() { playSfxFile("games/crystal_mines/audio/diamond.mp3", 0.24); }

function openMinesArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-mines";
  inGameMusic = "games/crystal_mines/audio/bgm.mp3";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(false); } catch {}

  let alive = true;
  const timers = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  hubCleanup = () => { alive = false; timers.forEach(clearTimeout); };

  const mkImg = (src, cls) => {
    const im = document.createElement("img");
    im.src = src;
    im.alt = "";
    im.draggable = false;
    if (cls) im.className = cls;
    return im;
  };
  const minesMult = (bombs, hits) => {
    if (hits <= 0) return 1;
    let p = 1;
    for (let i = 0; i < hits; i++) p *= (25 - i) / (25 - bombs - i);
    return Math.round(0.97 * p * 100) / 100;
  };

  let minesCount = 3;
  let score = 0;
  let bestScore = stored("codexmaster-crystal-best", 0);
  let roundActive = false;
  let revealed = 0;
  let bombSet = new Set();
  const openedSet = new Set();

  // Ambient Cave Crystals & Hanging Lanterns
  const leftCryst = mkImg("games/crystal_mines/images/left_crystals.png", "cm-decor cm-crystals-l");
  const rightCryst = mkImg("games/crystal_mines/images/right_crystals.png", "cm-decor cm-crystals-r");
  const lanternL = mkImg("games/crystal_mines/images/lantern.png", "cm-decor cm-lantern is-l");
  const lanternR = mkImg("games/crystal_mines/images/lantern.png", "cm-decor cm-lantern is-r");

  // Top Navigation & Tools
  const topLeft = el("div", "cm-top-left");
  const backBtn = button("", closeHubScreen);
  backBtn.className = "cm-ico-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkImg("games/crystal_mines/images/btn_back.png"));

  const profPill = button("", () => openAddCashScreen(500, openMinesArena));
  profPill.className = "cm-profile-pill";
  const profAv = el("span", "avatar-sprite cm-prof-av");
  applyAvatar(profAv);
  const profTxt = el("div", "cm-prof-txt");
  const profName = el("span", "", profile?.name || tr("Player"));
  const profBal = el("strong", "", `₹ ${totalRs().toFixed(2).replace(/\.00$/, "")}`);
  profTxt.append(profName, profBal);
  profPill.append(profAv, profTxt, el("b", "cm-prof-add", "+"));
  topLeft.append(backBtn, profPill);

  const topRight = el("div", "cm-top-right");
  const helpBtn = button("", () => openCrystalRules());
  helpBtn.className = "cm-ico-btn";
  helpBtn.setAttribute("aria-label", tr("Rules"));
  helpBtn.append(mkImg("games/crystal_mines/images/btn_help.png"));

  const soundBtn = button("", () => {
    const turnOn = !(musicVolume > 0 || soundVolume > 0);
    musicVolume = turnOn ? 60 : 0;
    soundVolume = turnOn ? 45 : 0;
    store("codexmaster-music", musicVolume);
    store("codexmaster-sound", soundVolume);
    syncMusic();
    syncSoundUi();
  });
  soundBtn.className = "cm-ico-btn cm-snd-btn";
  soundBtn.append(mkImg("games/crystal_mines/images/btn_sound.png"));
  function syncSoundUi() {
    const muted = !(musicVolume > 0 || soundVolume > 0);
    soundBtn.classList.toggle("is-muted", muted);
  }
  syncSoundUi();

  const gearBtn = button("", () => openCrystalSettings());
  gearBtn.className = "cm-ico-btn";
  gearBtn.setAttribute("aria-label", tr("Settings"));
  gearBtn.append(mkImg("games/crystal_mines/images/btn_settings.png"));
  topRight.append(helpBtn, soundBtn, gearBtn);

  // Header Crown + Title + Stats Pills
  const headerWrap = el("header", "cm-header");
  const titleLockup = el("div", "cm-title-lockup");
  titleLockup.append(
    mkImg("games/crystal_mines/images/crown_crystals.png", "cm-crown-bg"),
    mkImg("games/crystal_mines/images/title.png", "cm-title-img")
  );

  const statsRow = el("div", "cm-stats-row");
  function makeStatPill(imgSrc, initVal, cls) {
    const p = el("div", `cm-stat-pill ${cls || ""}`);
    const val = el("strong", "cm-stat-val", String(initVal));
    p.append(mkImg(imgSrc), val);
    return { p, val };
  }
  const minesStat = makeStatPill("games/crystal_mines/images/stat_mines.png", minesCount, "is-mines");
  minesStat.p.style.cursor = "pointer";
  minesStat.p.onclick = () => {
    if (roundActive) return;
    const steps = [1, 3, 5, 7, 10, 15, 20, 24];
    const nextIdx = (steps.indexOf(minesCount) + 1) % steps.length;
    setMines(steps[nextIdx]);
  };
  const scoreStat = makeStatPill("games/crystal_mines/images/stat_score.png", score, "is-score");
  const bestStat = makeStatPill("games/crystal_mines/images/stat_best.png", bestScore, "is-best");
  statsRow.append(minesStat.p, scoreStat.p, bestStat.p);
  headerWrap.append(titleLockup, statsRow);

  // Center Twin Panels
  const mainRow = el("main", "cm-main");

  // Left 5x5 Board Frame
  const boardCard = el("section", "cm-board-card");
  const grid = el("div", "cm-grid");
  const winOverlay = el("div", "cm-win-banner");
  winOverlay.hidden = true;
  const tiles = Array.from({ length: 25 }, (_, idx) => {
    const t = button("", () => onTileClick(idx));
    t.className = "cm-tile";
    t.append(mkImg("games/crystal_mines/images/tile_hidden.png", "cm-tile-img"));
    grid.append(t);
    return t;
  });
  boardCard.append(grid, winOverlay);

  // Right Control Panel Frame
  const ctrlCard = el("aside", "cm-ctrl-card");
  const ctrlHead = mkImg("games/crystal_mines/images/ctrl_heading.png", "cm-ctrl-head");

  const stepperRow = el("div", "cm-ctrl-stepper");
  const minusBtn = button("", () => setMines(minesCount - 1));
  minusBtn.className = "cm-step-btn";
  minusBtn.append(mkImg("games/crystal_mines/images/btn_minus.png"));
  const countBox = el("div", "cm-count-box");
  const countVal = el("strong", "cm-count-val", String(minesCount));
  countBox.append(mkImg("games/crystal_mines/images/ctrl_count.png"), countVal);
  const plusBtn = button("", () => setMines(minesCount + 1));
  plusBtn.className = "cm-step-btn";
  plusBtn.append(mkImg("games/crystal_mines/images/btn_plus.png"));
  stepperRow.append(minusBtn, countBox, plusBtn);

  const progWrap = el("div", "cm-prog-wrap");
  const orb1 = el("span", "cm-orb o1");
  const orb2 = el("span", "cm-orb o2");
  const orb3 = el("span", "cm-orb o3");
  const multBadge = el("div", "cm-mult-badge", "1.00x");
  progWrap.append(mkImg("games/crystal_mines/images/ctrl_progress.png", "cm-prog-img"), orb1, orb2, orb3, multBadge);

  const playBtn = button("", handlePlayOrCash);
  playBtn.className = "cm-play-btn";
  const playImg = mkImg("games/crystal_mines/images/btn_play.png", "cm-play-img");
  const cashFace = el("div", "cm-cash-face");
  const cashTitle = el("strong", "", tr("CASH OUT"));
  const cashSub = el("small", "", "+0");
  cashFace.append(cashTitle, cashSub);
  cashFace.hidden = true;
  playBtn.append(playImg, cashFace);

  ctrlCard.append(ctrlHead, stepperRow, progWrap, playBtn);
  mainRow.append(boardCard, ctrlCard);

  const toast = el("div", "dt-toast");
  toast.hidden = true;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    after(() => { toast.hidden = true; }, 2200);
  }

  function resetTiles() {
    revealed = 0;
    bombSet.clear();
    openedSet.clear();
    winOverlay.hidden = true;
    tiles.forEach(t => {
      t.className = "cm-tile";
      t.replaceChildren(mkImg("games/crystal_mines/images/tile_hidden.png", "cm-tile-img"));
    });
  }

  function revealRemaining() {
    tiles.forEach((t, idx) => {
      if (openedSet.has(idx)) return;
      if (bombSet.has(idx)) {
        t.className = "cm-tile is-bomb is-dim";
        t.replaceChildren(mkImg("games/crystal_mines/images/bomb.png", "cm-bomb-img"));
      } else {
        t.className = "cm-tile is-open is-dim";
        t.replaceChildren(mkImg("games/crystal_mines/images/tile_revealed.png", "cm-tile-img"));
      }
    });
  }

  function setMines(next) {
    if (roundActive && revealed > 0) return;
    minesCount = Math.max(1, Math.min(24, next));
    if (roundActive && revealed === 0) roundActive = false;
    if (openedSet.size > 0) resetTiles();
    syncUi();
  }

  function syncUi() {
    profBal.textContent = `₹ ${totalRs().toFixed(2).replace(/\.00$/, "")}`;
    minesStat.val.textContent = String(minesCount);
    scoreStat.val.textContent = String(score);
    bestStat.val.textContent = String(bestScore);
    countVal.textContent = String(minesCount);
    const minesLocked = roundActive && revealed > 0;
    minusBtn.disabled = minesLocked || minesCount <= 1;
    plusBtn.disabled = minesLocked || minesCount >= 24;

    const maxSafe = 25 - minesCount;
    const m = roundActive && revealed > 0 ? minesMult(minesCount, revealed) : minesMult(minesCount, 1);
    multBadge.textContent = roundActive && revealed > 0 ? `${m.toFixed(2)}x` : `Next ${m.toFixed(2)}x`;
    orb1.classList.toggle("is-lit", revealed >= 1);
    orb2.classList.toggle("is-lit", revealed >= Math.min(2, maxSafe));
    orb3.classList.toggle("is-lit", revealed >= Math.min(3, maxSafe));

    if (!roundActive) {
      playImg.hidden = false;
      cashFace.hidden = true;
      playBtn.className = "cm-play-btn";
      playBtn.disabled = false;
    } else if (revealed === 0) {
      playImg.hidden = true;
      cashFace.hidden = false;
      cashTitle.textContent = tr("PICK A TILE");
      cashSub.textContent = `${minesCount} ${tr("Mines")}`;
      playBtn.className = "cm-play-btn is-picking";
      playBtn.disabled = true;
    } else {
      playImg.hidden = true;
      cashFace.hidden = false;
      cashTitle.textContent = tr("CASH OUT");
      cashSub.textContent = `+${score} (${m.toFixed(2)}x)`;
      playBtn.className = "cm-play-btn is-cash";
      playBtn.disabled = false;
    }
  }

  let startingRound = false;
  let forcedMineMode = null; // null | "safe" | number (bomb on Nth click)

  async function startRound() {
    if (startingRound || roundActive) return;
    startingRound = true;
    resetTiles();
    score = 0;
    forcedMineMode = null;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const estBet = minesCount >= 5 ? 600 : 100;
        const ctrl = await window.CodexAPI.fetchNextOutcome("crystal_mines", true, estBet);
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value != null) {
          const cv = String(ctrl.custom_value).trim().toLowerCase();
          if (cv === "safe" || cv === "win") forcedMineMode = "safe";
          else if (cv === "bomb" || cv === "lose") forcedMineMode = 1;
          else if (/^\d+$/.test(cv)) forcedMineMode = Math.max(1, Math.min(24, parseInt(cv, 10)));
        } else if (ctrl && ctrl.mode === "force_lose") {
          forcedMineMode = Math.random() < 0.7 ? 1 : 2;
        } else if (ctrl && ctrl.mode === "force_win") {
          forcedMineMode = "safe";
        }
      } catch {}
    }
    startingRound = false;
    if (!alive) return;
    const indices = Array.from({ length: 25 }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    bombSet = new Set(indices.slice(0, minesCount));
    roundActive = true;
    playTone(620, soundVolume, 0.08);
    syncUi();
  }

  function finishWin() {
    if (!roundActive || revealed <= 0) return;
    roundActive = false;
    if (score > bestScore) {
      bestScore = score;
      store("codexmaster-crystal-best", bestScore);
    }
    const rsReward = Math.max(5, Math.round(score / 10));
    wallet.cash = Math.round((wallet.cash + rsReward) * 100) / 100;
    wallet.freeTaskDone.winAmount = Math.min(50, (wallet.freeTaskDone.winAmount || 0) + rsReward);
    saveWallet();
    renderPoints();
    playCoinDrop();
    revealRemaining();
    winOverlay.replaceChildren(
      el("strong", "", tr("YOU WIN")),
      el("span", "", tr("Cash Out +₹{0} · Score {1}", rsReward, score))
    );
    winOverlay.hidden = false;
    syncUi();
  }

  function handlePlayOrCash() {
    if (!roundActive) {
      startRound();
    } else if (revealed > 0) {
      finishWin();
    }
  }

  async function onTileClick(idx) {
    if (!roundActive) {
      await startRound();
      if (!roundActive) return;
    }
    if (openedSet.has(idx)) return;
    const nextStep = openedSet.size + 1;
    if (forcedMineMode === "safe" && bombSet.has(idx)) {
      const swap = Array.from({ length: 25 }, (_, i) => i).find(i => !openedSet.has(i) && !bombSet.has(i));
      if (swap !== undefined) { bombSet.delete(idx); bombSet.add(swap); }
    } else if (typeof forcedMineMode === "number") {
      if (nextStep < forcedMineMode && bombSet.has(idx)) {
        const swap = Array.from({ length: 25 }, (_, i) => i).find(i => !openedSet.has(i) && !bombSet.has(i));
        if (swap !== undefined) { bombSet.delete(idx); bombSet.add(swap); }
      } else if (nextStep === forcedMineMode && !bombSet.has(idx)) {
        const remBomb = [...bombSet].find(i => !openedSet.has(i));
        if (remBomb !== undefined) bombSet.delete(remBomb);
        bombSet.add(idx);
      }
    }
    openedSet.add(idx);
    const tile = tiles[idx];
    if (bombSet.has(idx)) {
      tile.className = "cm-tile is-bomb";
      tile.replaceChildren(mkImg("games/crystal_mines/images/bomb.png", "cm-bomb-img"));
      playBombSfx();
      roundActive = false;
      score = 0;
      revealRemaining();
      showToast(tr("BOOM! Hit a bomb!"));
      syncUi();
      return;
    }
    revealed++;
    const stepGain = Math.max(25, Math.round(50 * minesMult(minesCount, revealed) / minesMult(3, Math.min(revealed, 22))));
    score += stepGain;
    tile.className = "cm-tile is-open";
    tile.replaceChildren(mkImg("games/crystal_mines/images/tile_revealed.png", "cm-tile-img"));
    playDiamondSfx();
    if (revealed >= 25 - minesCount) {
      finishWin();
    } else {
      syncUi();
    }
  }

  function openCrystalRules() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("CRYSTAL MINES")), cx);
    const body = el("div", "ra-rules-body");
    body.append(el("p", "", tr("Find glowing crystals to boost your SCORE without hitting hidden bombs. Tap Cash Out anytime to save your SCORE and update BEST!")));
    p.append(h, body);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  function openCrystalSettings() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("Settings")), cx);
    const wrap = el("div", "ra-settings-body");
    for (const [lbl, ico, isOn, setFn] of [
      ["Sound", "🔊", () => soundVolume > 0, on => { soundVolume = on ? 45 : 0; store("codexmaster-sound", soundVolume); syncSoundUi(); }],
      ["Music", "♫", () => musicVolume > 0, on => { musicVolume = on ? 60 : 0; store("codexmaster-music", musicVolume); syncMusic(); syncSoundUi(); }]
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

  hubScreen.replaceChildren(leftCryst, rightCryst, lanternL, lanternR, topLeft, topRight, headerWrap, mainRow, toast);
  hubScreen.hidden = false;
  preloadSfx("games/crystal_mines/audio/bomb.mp3");
  preloadSfx("games/crystal_mines/audio/diamond.mp3");
  syncUi();
}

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
  try { window.CodexTts?.setPortrait?.(true); } catch {}

  let alive = true;
  let rafId = 0;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };

  const sfx = {
    click: new Audio("games/street_race/audio/ui_click.wav"),
    tick: new Audio("games/street_race/audio/countdown_tick.wav"),
    start: new Audio("games/street_race/audio/start_signal.wav"),
    accel: new Audio("games/street_race/audio/acceleration.wav"),
    crash: new Audio("games/street_race/audio/collision.wav"),
    win: new Audio("games/street_race/audio/race_finish.wav")
  };
  const playSfx = (a) => { try { a.currentTime = 0; a.play().catch(()=>{}); } catch {} };

  hubCleanup = () => {
    alive = false;
    cancelAnimationFrame(rafId);
    timers.forEach(clearTimeout);
    intervals.forEach(clearInterval);
    Object.values(sfx).forEach(a => { try { a.pause(); a.currentTime = 0; } catch {} });
    if (inGameMusic === "games/street_race/audio/bgm.wav") inGameMusic = false;
    try { window.CodexTts?.setPortrait?.(false); } catch {}
  };

  let phase = "waiting";
  let mult = 1.00;
  let crashAt = 2.00;
  let betAmt = 10;
  let hasBet = false;
  let cashedOut = false;
  let waitSec = 6;
  const history = [2.45, 1.12, 5.61, 1.85, 3.20, 1.48];

  const shell = document.createElement("div");
  shell.style.cssText = "display:flex;flex-direction:column;height:100%;background:#0b0e17;color:#fff;font-family:sans-serif;overflow:hidden;";
  shell.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#0f172a;border-bottom:1px solid #1e293b;">
      <button id="sr-back" style="background:none;border:none;cursor:pointer;"><img src="games/street_race/nav/back.png" style="width:32px;height:32px;"></button>
      <div id="sr-hist" style="display:flex;gap:6px;overflow-x:auto;max-width:55%;font-size:12px;font-weight:bold;"></div>
      <div style="display:flex;align-items:center;gap:6px;background:#1e293b;padding:4px 10px;border-radius:16px;border:1px solid #f59e0b;">
        <img src="games/street_race/hud/details/coin.png" style="width:18px;height:18px;">
        <span id="sr-bal" style="color:#fbbf24;font-weight:800;">0</span>
      </div>
    </div>

    <div style="position:relative;flex:1;overflow:hidden;background:#111827;">
      <div id="sr-bg" style="position:absolute;inset:0;width:200%;background:url('games/street_race/scene/city_clean.png') repeat-x;background-size:50% 100%;"></div>
      <img id="sr-yellow" src="games/street_race/cars/yellow.png" style="position:absolute;bottom:32%;left:15%;width:105px;transition:transform 0.2s;">
      <img id="sr-teal" src="games/street_race/cars/teal.png" style="position:absolute;bottom:22%;left:22%;width:115px;transition:transform 0.2s;">

      <div style="position:absolute;top:36%;left:50%;transform:translate(-50%,-50%);text-align:center;width:90%;z-index:10;">
        <div id="sr-mult" style="display:none;font-size:48px;font-weight:900;color:#fde047;text-shadow:0 0 18px #000;">1.00x</div>
        <div id="sr-banner" style="background:rgba(15,23,42,0.9);padding:10px 16px;font-size:20px;font-weight:800;border-radius:10px;border:1px solid #334155;">MAKE YOUR BETS: 6s</div>
      </div>
    </div>

    <div style="background:#0f172a;padding:12px;border-top:2px solid #1e293b;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
      <div style="display:flex;align-items:center;gap:10px;background:#1e293b;padding:6px 12px;border-radius:10px;">
        <img id="sr-minus" src="games/street_race/controls/minus.png" style="width:26px;cursor:pointer;">
        <span id="sr-bet-val" style="font-size:18px;font-weight:800;min-width:50px;text-align:center;">10</span>
        <img id="sr-plus" src="games/street_race/controls/plus.png" style="width:26px;cursor:pointer;">
      </div>
      <label style="font-size:12px;color:#cbd5e1;">Auto <input id="sr-auto" type="number" value="2.0" step="0.1" min="1.1" style="width:50px;background:#1e293b;color:#fff;border:1px solid #475569;padding:4px;border-radius:6px;text-align:center;">x</label>
      <button id="sr-btn" style="flex:1;min-width:130px;padding:12px;border:none;border-radius:10px;font-size:16px;font-weight:800;color:#fff;background:#16a34a;cursor:pointer;">BET 10</button>
    </div>
  `;

  hubScreen.replaceChildren(shell);
  hubScreen.hidden = false;

  const balEl = shell.querySelector("#sr-bal");
  const histEl = shell.querySelector("#sr-hist");
  const multEl = shell.querySelector("#sr-mult");
  const bannerEl = shell.querySelector("#sr-banner");
  const btnEl = shell.querySelector("#sr-btn");
  const bgEl = shell.querySelector("#sr-bg");
  const tealEl = shell.querySelector("#sr-teal");

  const getBal = () => (typeof coins !== "undefined" ? coins : stored("coins", 1000));
  const setBal = (v) => {
    if (typeof coins !== "undefined") coins = v;
    store("coins", v);
    if (typeof renderCoins === "function") renderCoins();
    balEl.textContent = Number(v).toFixed(2);
  };

  const renderHist = () => {
    histEl.innerHTML = history.map(h => `<span style="padding:2px 6px;border-radius:6px;background:#1e293b;color:${h < 2 ? '#38bdf8' : '#facc15'};">${h.toFixed(2)}x</span>`).join("");
  };

  shell.querySelector("#sr-back").onclick = () => {
    playSfx(sfx.click);
    hubCleanup();
    if (typeof exitToHub === "function") exitToHub();
    else { hubScreen.hidden = true; board.hidden = false; }
  };

  shell.querySelector("#sr-minus").onclick = () => {
    if (phase !== "waiting" || hasBet) return;
    playSfx(sfx.click);
    betAmt = Math.max(10, betAmt - 10);
    shell.querySelector("#sr-bet-val").textContent = betAmt;
    btnEl.textContent = `BET ${betAmt}`;
  };

  shell.querySelector("#sr-plus").onclick = () => {
    if (phase !== "waiting" || hasBet) return;
    playSfx(sfx.click);
    betAmt = Math.min(10000, betAmt + 10);
    shell.querySelector("#sr-bet-val").textContent = betAmt;
    btnEl.textContent = `BET ${betAmt}`;
  };

  const doCashout = () => {
    cashedOut = true;
    const win = betAmt * mult;
    setBal(getBal() + win);
    playSfx(sfx.win);
    btnEl.textContent = `WON ${win.toFixed(2)}`;
    btnEl.style.background = "#2563eb";
  };

  btnEl.onclick = () => {
    playSfx(sfx.click);
    if (phase === "waiting" && !hasBet && getBal() >= betAmt) {
      setBal(getBal() - betAmt);
      hasBet = true;
      btnEl.textContent = "BET PLACED";
      btnEl.style.background = "#2563eb";
    } else if (phase === "running" && hasBet && !cashedOut) {
      doCashout();
    }
  };

  let bgX = 0;
  const animLoop = () => {
    if (!alive) return;
    if (phase === "running") {
      bgX = (bgX - 6) % (bgEl.offsetWidth / 2 || 400);
      bgEl.style.transform = `translateX(${bgX}px)`;
    }
    rafId = requestAnimationFrame(animLoop);
  };
  rafId = requestAnimationFrame(animLoop);

  const startWaiting = () => {
    phase = "waiting";
    hasBet = false;
    cashedOut = false;
    mult = 1.00;
    waitSec = 6;
    tealEl.style.transform = "translateX(0px)";
    multEl.style.display = "none";
    bannerEl.style.display = "block";
    bannerEl.style.background = "rgba(15,23,42,0.9)";
    bannerEl.textContent = `MAKE YOUR BETS: ${waitSec}s`;
    btnEl.textContent = `BET ${betAmt}`;
    btnEl.style.background = "#16a34a";

    const wInt = every(() => {
      waitSec--;
      playSfx(sfx.tick);
      if (waitSec > 0) {
        bannerEl.textContent = `MAKE YOUR BETS: ${waitSec}s`;
      } else {
        clearInterval(wInt);
        startRace();
      }
    }, 1000);
  };

  const startRace = () => {
    phase = "running";
    const r = Math.random();
    crashAt = r < 0.08 ? 1.00 : Math.max(1.03, Math.min(500, 0.96 / (1 - r)));
    playSfx(sfx.start);
    playSfx(sfx.accel);

    bannerEl.style.display = "none";
    multEl.style.display = "block";
    if (hasBet) {
      btnEl.textContent = `CASH OUT ${betAmt.toFixed(2)}`;
      btnEl.style.background = "#d97706";
    } else {
      btnEl.textContent = "WAITING...";
      btnEl.style.background = "#334155";
    }

    const autoVal = parseFloat(shell.querySelector("#sr-auto").value) || 2.0;
    const rInt = every(() => {
      mult += 0.01 * (1 + mult * 0.07);
      multEl.textContent = mult.toFixed(2) + "x";
      tealEl.style.transform = `translateX(${Math.min(55, (mult - 1) * 22)}px)`;

      if (hasBet && !cashedOut) {
        btnEl.textContent = `CASH OUT ${(betAmt * mult).toFixed(2)}`;
        if (mult >= autoVal) doCashout();
      }

      if (mult >= crashAt) {
        clearInterval(rInt);
        phase = "crashed";
        playSfx(sfx.crash);
        multEl.style.display = "none";
        bannerEl.style.display = "block";
        bannerEl.style.background = "rgba(220,38,38,0.9)";
        bannerEl.textContent = `Crashed: ${crashAt.toFixed(2)}x`;
        btnEl.textContent = "ROUND ENDED";
        btnEl.style.background = "#334155";
        history.unshift(crashAt);
        if (history.length > 8) history.pop();
        renderHist();
        after(startWaiting, 3000);
      }
    }, 60);
  };

  setBal(getBal());
  renderHist();
  startWaiting();
}

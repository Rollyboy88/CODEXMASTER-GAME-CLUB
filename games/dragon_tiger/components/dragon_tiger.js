"use strict";

function openDragonTigerArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  let alive = true;
  let roundTimers = [];
  let roundInterval = 0;
  function clearRoundTimers() {
    clearInterval(roundInterval);
    roundInterval = 0;
    while (roundTimers.length) clearTimeout(roundTimers.pop());
  }
  function after(fn, ms) {
    const id = setTimeout(() => { if (alive) fn(); }, ms);
    roundTimers.push(id);
    return id;
  }
  hubCleanup = () => {
    alive = false;
    clearRoundTimers();
    try { window.CodexTts?.stop?.(); } catch {}
    try { window.speechSynthesis?.cancel?.(); } catch {}
  };
  function speakDealer(text, flush = false) {
    if (!soundVolume || document.hidden || !text) return;
    if (window.CodexTts?.speak) {
      try { window.CodexTts.speak(text, flush); return; } catch {}
    }
    try {
      if (!("speechSynthesis" in window)) return;
      if (flush) window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices?.() || [];
      const female = voices.find(v => /female|samantha|victoria|karen|zira|veena|lekha|google us english|google uk english female/i.test(v.name));
      if (female) u.voice = female;
      u.lang = "en-US";
      u.pitch = 1.24;
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    } catch {}
  }
  inGameMusic = "games/dragon_tiger/audio/bgm.mp3";
  syncMusic();
  hubScreen.className = "rank-arena";
  hubScreen.replaceChildren();
  hubScreen.hidden = false;
  const labels = ["Dragon", "Tie", "Tiger"];
  const symbols = ["D", "=", "T"];
  const playerPool = [
    "Rohan_77", "Aarav99", "Priya_X", "KabirPro", "Vikram08",
    "Neha_K", "Arjun24", "Riya_S", "Dev_88", "Karan_91",
    "Simran_5", "Rahul_G", "Ananya3", "Sid_Pro", "Pooja_21", "Amit_7"
  ];
  const names = shuffle([...playerPool]).slice(0, 5);
  const avatarPool = shuffle(Array.from({ length: 12 }, (_, idx) => idx)).slice(0, 5);
  const seatCoords = [
    { x: 8.5, y: 24.5 },
    { x: 7.8, y: 47.5 },
    { x: 7.2, y: 70.5 },
    { x: 92.0, y: 31.0 },
    { x: 92.8, y: 58.0 }
  ];
  const initialBalances = names.map(() => (30 + Math.floor(Math.random() * 220)) * 10000);
  const storageKey = recordsKey() + "-rank-arena-v1";
  const globalHistoryKey = "cxg-dt-global-history-v1";
  const cardBackSvg = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><rect width="100" height="140" rx="10" fill="#172554" stroke="#facc15" stroke-width="5"/><rect x="9" y="9" width="82" height="122" rx="6" fill="#1e3a8a" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3"/><circle cx="50" cy="70" r="22" fill="#0f172a" stroke="#facc15" stroke-width="3"/><path d="M50 52 L64 70 L50 88 L36 70 Z" fill="#facc15"/></svg>');
  let history = [];
  let points = 0;
  let localNewRounds = [];
  let serverHistoryLoaded = false;
  let activeTrendRefresh = null;
  function persistDtHistory() {
    try { localStorage.setItem(storageKey, JSON.stringify({ points, history })); } catch {}
    try { localStorage.setItem(globalHistoryKey, JSON.stringify(history)); } catch {}
  }
  function parseDtOutcome(raw) {
    const s = String(raw ?? "").trim().toLowerCase();
    if (!s) return null;
    if (s === "d" || s.startsWith("dragon")) return 0;
    if (s === "tie" || s === "=" || s.includes("tie")) return 1;
    if (s === "t" || s.startsWith("tiger")) return 2;
    return null;
  }
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Number.isSafeInteger(saved?.points) && saved.points >= 0) points = saved.points;
    if (Array.isArray(saved?.history)) history = saved.history.filter(n => [0,1,2].includes(n)).slice(-30);
  } catch {}
  if (!history.length) {
    try {
      const shared = JSON.parse(localStorage.getItem(globalHistoryKey));
      if (Array.isArray(shared)) history = shared.filter(n => [0,1,2].includes(n)).slice(-30);
    } catch {}
  }
  async function loadServerHistory() {
    const inFlightMark = localNewRounds.length;
    try {
      const res = await fetch("https://galexy.zutech.online/api/game/rounds?game_slug=dragon_tiger&limit=30&t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!alive || !data?.ok || !Array.isArray(data.rounds)) return;
      const mapped = data.rounds
        .slice()
        .reverse()
        .map(r => parseDtOutcome(r?.outcome))
        .filter(n => n !== null);
      if (mapped.length) {
        const pendingLocal = localNewRounds.slice(inFlightMark);
        history = mapped.concat(pendingLocal).slice(-30);
        serverHistoryLoaded = true;
        persistDtHistory();
        renderScores();
        if (typeof activeTrendRefresh === "function") activeTrendRefresh();
      }
    } catch {}
  }
  let answer = 0;
  let roundNum = 0;
  let drawnRanks = [0, 0];
  let drawnCards = [];
  let phase = "betting";
  let seconds = 12;
  let bets = [0, 0, 0];
  let totalLaneBets = [0, 0, 0];
  let playerBets = names.map(() => [0, 0, 0]);
  let noticeTimer = 0;
  const header = el("header","ra-hero");
  const back = button("❮", closeHubScreen);
  back.setAttribute("aria-label",tr("Return to lobby"));
  const pair = el("div","ra-pair");
  const cards = [el("img","ra-card"),el("img","ra-card")];
  pair.append(cards[0],el("strong","","VS"),cards[1]);
  header.append(back,pair);
  const body = el("div","ra-body");
  const left = el("aside","ra-seats"), right = el("aside","ra-seats");
  const playerBalances = [...initialBalances];
  const seatPortraits = [];
  const seatNameEls = [];
  const botLabels = names.map((name,i) => {
    const seat = el("div","ra-seat ra-bot-" + i);
    const portrait = el("span","avatar-sprite ra-avatar");
    applyAvatar(portrait,{avatarIndex:avatarPool[i]});
    const nameEl = el("b","",name);
    const score = el("small","",tr("Rs {0}",playerBalances[i].toLocaleString()));
    seatPortraits.push(portrait);
    seatNameEls.push(nameEl);
    seat.append(portrait,nameEl,score);
    (i < 3 ? left : right).append(seat);
    return score;
  });
  function rotateSeat(i) {
    const inUseNames = new Set(names);
    const availableNames = playerPool.filter(n => !inUseNames.has(n));
    const nextName = availableNames.length ? availableNames[Math.floor(Math.random() * availableNames.length)] : playerPool[Math.floor(Math.random() * playerPool.length)];
    const inUseAvs = new Set(avatarPool);
    const availableAvs = Array.from({ length: 12 }, (_, idx) => idx).filter(a => !inUseAvs.has(a));
    const nextAv = availableAvs.length ? availableAvs[Math.floor(Math.random() * availableAvs.length)] : Math.floor(Math.random() * 12);
    names[i] = nextName;
    avatarPool[i] = nextAv;
    playerBalances[i] = (30 + Math.floor(Math.random() * 220)) * 10000;
    seatNameEls[i].textContent = nextName;
    applyAvatar(seatPortraits[i], { avatarIndex: nextAv });
  }
  const table = el("main","ra-table");
  const strip = el("div","ra-strip");
  const recent = el("div","ra-recent");
  function buildTrendColumns(items) {
    const cols = [];
    let currentCol = [];
    let lastVal = null;
    for (const val of items) {
      if (lastVal === null || (val === lastVal && currentCol.length < 6)) {
        currentCol.push(val);
      } else {
        cols.push(currentCol);
        currentCol = [val];
      }
      lastVal = val;
    }
    if (currentCol.length) cols.push(currentCol);
    return cols.slice(-20);
  }
  const trend = button("↗ Trend",() => {
    const popup = el("dialog","ra-popup ra-trend-popup");
    const head = el("div","ra-trend-head");
    const closeX = button("✕",() => popup.close());
    closeX.className = "ra-trend-close";
    closeX.setAttribute("aria-label",tr("Close"));
    head.append(el("h2","",tr("Trend")),closeX);

    const sample = history.slice(-20);
    const totalCount = sample.length;
    const dCount = sample.filter(n => n === 0).length;
    const tCount = sample.filter(n => n === 2).length;
    const dPct = totalCount ? Math.round((dCount / totalCount) * 100) : 0;
    const tPct = totalCount ? Math.round((tCount / totalCount) * 100) : 0;

    const pctBar = el("div","ra-trend-pct");
    const leftPct = el("div","ra-trend-side is-d");
    leftPct.append(el("strong","",tr("DRAGON WINS")),el("b","",dPct + "%"));
    const bolt = el("span","ra-trend-bolt","⚡");
    const rightPct = el("div","ra-trend-side is-t");
    rightPct.append(el("b","",tPct + "%"),el("strong","",tr("TIGER WINS")));
    pctBar.append(leftPct,bolt,rightPct);

    const trendStrip = el("div","ra-trend-strip");
    for (let idx = 0; idx < 20; idx++) {
      if (idx < sample.length) {
        const v = sample[idx];
        trendStrip.append(el("b","ra-trend-chip ra-t" + v,v === 1 ? "TIE" : symbols[v]));
      } else {
        trendStrip.append(el("b","ra-trend-chip is-empty",""));
      }
    }

    const routineHead = el("div","ra-trend-sub");
    routineHead.append(el("span","",""),el("b","","♦ " + tr("Play routines") + " ♦"),el("span","",""));

    const grid = el("div","ra-trend-grid");
    const cols = buildTrendColumns(history);
    for (let c = 0; c < 20; c++) {
      const colData = cols[c] || [];
      for (let r = 0; r < 6; r++) {
        const cell = el("div","ra-trend-cell");
        if (r < colData.length) {
          const v = colData[r];
          cell.append(el("b","ra-trend-chip ra-t" + v,v === 1 ? "TIE" : symbols[v]));
        }
        grid.append(cell);
      }
    }

    const bodyBox = el("div","ra-trend-body");
    function renderTrendBody() {
      const sampleNow = history.slice(-20);
      const totalNow = sampleNow.length;
      const dNow = sampleNow.filter(n => n === 0).length;
      const tNow = sampleNow.filter(n => n === 2).length;
      const dPctNow = totalNow ? Math.round((dNow / totalNow) * 100) : 0;
      const tPctNow = totalNow ? Math.round((tNow / totalNow) * 100) : 0;

      const pctBarNow = el("div","ra-trend-pct");
      const lPct = el("div","ra-trend-side is-d");
      lPct.append(el("strong","",tr("DRAGON WINS")),el("b","",dPctNow + "%"));
      const blt = el("span","ra-trend-bolt","⚡");
      const rPct = el("div","ra-trend-side is-t");
      rPct.append(el("b","",tPctNow + "%"),el("strong","",tr("TIGER WINS")));
      pctBarNow.append(lPct,blt,rPct);

      const tStrip = el("div","ra-trend-strip");
      for (let idx = 0; idx < 20; idx++) {
        if (idx < sampleNow.length) {
          const v = sampleNow[idx];
          tStrip.append(el("b","ra-trend-chip ra-t" + v,v === 1 ? "TIE" : symbols[v]));
        } else {
          tStrip.append(el("b","ra-trend-chip is-empty",""));
        }
      }

      const rHead = el("div","ra-trend-sub");
      rHead.append(el("span","",""),el("b","","♦ " + tr("Play routines") + " ♦"),el("span","",""));

      const grd = el("div","ra-trend-grid");
      const cs = buildTrendColumns(history);
      for (let c = 0; c < 20; c++) {
        const colData = cs[c] || [];
        for (let r = 0; r < 6; r++) {
          const cell = el("div","ra-trend-cell");
          if (r < colData.length) {
            const v = colData[r];
            cell.append(el("b","ra-trend-chip ra-t" + v,v === 1 ? "TIE" : symbols[v]));
          }
          grd.append(cell);
        }
      }
      bodyBox.replaceChildren(pctBarNow, tStrip, rHead, grd);
    }
    renderTrendBody();
    activeTrendRefresh = renderTrendBody;
    popup.append(head,bodyBox);
    hubScreen.append(popup);
    popup.addEventListener("close",() => {
      if (activeTrendRefresh === renderTrendBody) activeTrendRefresh = null;
      popup.remove();
    },{once:true});
    popup.showModal();
    loadServerHistory();
  });
  strip.append(recent,trend);
  const lanes = el("div","ra-lanes");
  const laneTotals = [];
  const betBadges = [];
  const picks = labels.map((label,i) => {
    const pick = button("",() => placeBet(i));
    pick.className = "ra-lane ra-lane-" + i;
    const laneTot = el("b","ra-lane-total","");
    laneTot.hidden = true;
    laneTotals.push(laneTot);
    const betSum = el("b","ra-bet-sum","");
    betSum.hidden = true;
    betBadges.push(betSum);
    pick.append(el("strong","",tr(label)),laneTot,betSum,el("span","ra-picks"));
    lanes.append(pick);
    return pick;
  });
  table.append(strip,lanes);
  body.append(left,table,right);
  const footer = el("footer","ra-foot");
  const avatar = el("span","avatar-sprite ra-avatar");
  applyAvatar(avatar);
  const total = el("strong","");
  total.id = "dt-wallet-balance";
  const message = el("span","ra-message");
  message.setAttribute("aria-live","polite");
  const next = button(tr("Next pair"),deal);
  next.hidden = true;
  footer.append(avatar,el("b","",profile?.name || tr("Player")),total,message,next);
  const stage = el("section","ra-stage");
  const home = button("",closeHubScreen);
  home.className = "ra-home";
  home.setAttribute("aria-label",tr("Return to lobby"));
  const help = button("",() => {
    const popup = el("dialog","ra-popup");
    popup.append(el("h2","",tr("Dragon Tiger")),el("p","",tr("Dragon vs Tiger: pick Dragon (2x), Tiger (2x), or Tie (9x). Higher card wins!")),button(tr("Close"),() => popup.close()));
    stage.append(popup);
    popup.addEventListener("close",() => popup.remove(),{once:true});
    popup.showModal();
  });
  help.className = "ra-info";
  help.setAttribute("aria-label",tr("Rules"));
  const menu = button("",openGameSettings);
  menu.className = "ra-menu";
  menu.setAttribute("aria-label",tr("Settings"));
  function openGameSettings() {
    const popup = el("dialog","ra-popup ra-settings-popup");
    const head = el("div","ra-trend-head");
    const closeX = button("✕",() => popup.close());
    closeX.className = "ra-trend-close";
    closeX.setAttribute("aria-label",tr("Close"));
    head.append(el("h2","",tr("Settings")),closeX);
    const rowsWrap = el("div","ra-settings-body");
    function makeToggleRow(title, icon, isOn, onToggle) {
      const row = el("div","ra-set-row");
      const label = el("strong","",icon + " " + tr(title));
      const group = el("div","ra-set-btns");
      const onBtn = button(tr("On"),() => { onToggle(true); refresh(); });
      const offBtn = button(tr("Off"),() => { onToggle(false); refresh(); });
      function refresh() {
        const active = isOn();
        onBtn.classList.toggle("active",active);
        offBtn.classList.toggle("active",!active);
      }
      refresh();
      group.append(onBtn,offBtn);
      row.append(label,group);
      return row;
    }
    rowsWrap.append(
      makeToggleRow("Sound","🔊",() => soundVolume > 0,on => {
        soundVolume = on ? 45 : 0;
        store("codexmaster-sound",soundVolume);
        if (!on) {
          try { window.CodexTts?.stop?.(); } catch {}
          try { window.speechSynthesis?.cancel?.(); } catch {}
        } else {
          playTone(480,soundVolume,0.09);
        }
      }),
      makeToggleRow("Music","♫",() => musicVolume > 0,on => {
        musicVolume = on ? 60 : 0;
        store("codexmaster-music",musicVolume);
        syncMusic();
      })
    );
    popup.append(head,rowsWrap);
    hubScreen.append(popup);
    popup.addEventListener("close",() => popup.remove(),{once:true});
    popup.showModal();
  }
  const milestones = el("div","ra-milestones");
  const thresholds = [50,100,500,1000,2000,5000];
  let selected = 0;
  const coinCenters = [41.7,50.7,59.9,69.1,78.2,87.4];
  const tokens = thresholds.map((value,index) => {
    const coin = button("",() => {
      selected = index;
      tokens.forEach((token,i) => token.setAttribute("aria-pressed",String(i === selected)));
    });
    coin.style.left = coinCenters[index] + "%";
    coin.setAttribute("aria-label",tr("Rs {0}",value));
    coin.setAttribute("aria-pressed",String(index === selected));
    milestones.append(coin);
    return coin;
  });
  function animateChoice(choice, chipIndex = selected, origin = null) {
    const flown = stage.querySelectorAll(".ra-medal-flight");
    if (flown.length >= 30) flown[0].remove();
    const token = el("span","ra-medal-flight");
    // Crop the actual illustrated medal from the same stage artwork.
    const diameter = 7.3;
    token.style.backgroundPosition = ((coinCenters[chipIndex] - diameter/2) / (100-diameter)*100) + "% 98.1%";
    const target = [27,50.8,74][choice] + (Math.random() - 0.5) * 6;
    const targetTop = 58 + (Math.random() - 0.5) * 8;
    token.style.left = target + "%";
    token.style.top = targetTop + "%";
    stage.append(token);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const fromX = origin ? origin.x : coinCenters[chipIndex];
      const fromY = origin ? origin.y : 90.5;
      const dx = (fromX - target) * stage.clientWidth / 100;
      const dy = ((fromY / 100) - (targetTop / 100)) * stage.clientHeight;
      const anim = token.animate([
        {transform:"translate(-50%,-50%) translate("+dx+"px,"+dy+"px) scale(1.15)"},
        {transform:"translate(-50%,-50%) translate("+dx*0.45+"px,"+(dy*0.35 - 0.06*stage.clientHeight)+"px) scale(1.12)",offset:0.55},
        {transform:"translate(-50%,-50%) scale(1)"}
      ],{duration:480,easing:"ease-in-out"});
      anim.onfinish = () => { if (alive) playCoinDrop(); };
      return;
    }
    after(() => playCoinDrop(), 120);
  }
  const seatGains = names.map((_,i) => {
    const gain = el("div","ra-seat-gain ra-gain-" + i);
    gain.hidden = true;
    return gain;
  });
  const winBanner = el("div","ra-win-banner");
  const winPlaqueSvg = '<svg class="ra-win-bg" viewBox="0 0 720 420" aria-hidden="true">'
    + '<defs>'
    + '<linearGradient id="dtRim" x1="0%" y1="50%" x2="100%" y2="50%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="44%" stop-color="#60a5fa"/><stop offset="50%" stop-color="#ffffff"/><stop offset="56%" stop-color="#fde047"/><stop offset="100%" stop-color="#f97316"/></linearGradient>'
    + '<linearGradient id="dtBg" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#0b2264"/><stop offset="46%" stop-color="#131942"/><stop offset="76%" stop-color="#5c2807"/><stop offset="100%" stop-color="#923d07"/></linearGradient>'
    + '<linearGradient id="dtGloss" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="55%" stop-color="#ffffff" stop-opacity="0.02"/><stop offset="100%" stop-color="#000000" stop-opacity="0.35"/></linearGradient>'
    + '<linearGradient id="dtCr" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#ffffff"/><stop offset="52%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/></linearGradient>'
    + '<linearGradient id="dtFlL" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0"/><stop offset="100%" stop-color="#e0f2fe" stop-opacity="0.9"/></linearGradient>'
    + '<linearGradient id="dtFlR" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.9"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/></linearGradient>'
    + '<filter id="dtGlow" x="-12%" y="-12%" width="124%" height="124%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    + '<clipPath id="dtInClip"><polygon points="79,38 641,38 676,73 676,347 641,382 79,382 44,347 44,73"/></clipPath>'
    + '</defs>'
    + '<polygon points="74,30 646,30 684,68 684,352 646,390 74,390 36,352 36,68" fill="none" stroke="url(#dtRim)" stroke-width="11" filter="url(#dtGlow)"/>'
    + '<g clip-path="url(#dtInClip)">'
    + '<rect x="36" y="30" width="648" height="360" fill="url(#dtBg)"/>'
    + '<g fill="#2b0f03" opacity="0.45">'
    + '<path d="M430,35 L475,35 L425,135 L395,120 Z"/><path d="M510,35 L560,35 L485,180 L455,165 Z"/>'
    + '<path d="M595,35 L650,35 L535,235 L505,215 Z"/><path d="M676,75 L676,135 L540,335 L505,315 Z"/>'
    + '<path d="M676,185 L676,255 L580,385 L535,385 Z"/><path d="M676,295 L676,355 L645,385 L605,385 Z"/>'
    + '</g>'
    + '<rect x="36" y="30" width="648" height="360" fill="url(#dtGloss)"/>'
    + '</g>'
    + '<polygon points="78,36 642,36 678,72 678,348 642,384 78,384 42,348 42,72" fill="none" stroke="#e2e8f0" stroke-opacity="0.42" stroke-width="2"/>'
    + '<ellipse cx="360" cy="30" rx="22" ry="4" fill="#ffffff" opacity="0.92"/>'
    + '<ellipse cx="360" cy="390" rx="22" ry="4" fill="#ffffff" opacity="0.92"/>'
    + '<rect x="175" y="76" width="136" height="3" rx="1.5" fill="url(#dtFlL)"/>'
    + '<rect x="409" y="76" width="136" height="3" rx="1.5" fill="url(#dtFlR)"/>'
    + '<g transform="translate(324,52) scale(1.12)">'
    + '<path d="M6 34 L4 12 L20 22 L32 6 L44 22 L60 12 L58 34 Z" fill="url(#dtCr)" stroke="#f8fafc" stroke-width="1.8" stroke-linejoin="round"/>'
    + '<rect x="8" y="34" width="48" height="5.5" rx="2.5" fill="#e2e8f0" stroke="#334155" stroke-width="1.4"/>'
    + '<circle cx="32" cy="5" r="3" fill="#ffffff"/><circle cx="4" cy="11" r="2.4" fill="#ffffff"/><circle cx="60" cy="11" r="2.4" fill="#ffffff"/>'
    + '<circle cx="32" cy="24" r="3.2" fill="#3b82f6"/><circle cx="18" cy="28" r="2.4" fill="#ef4444"/><circle cx="46" cy="28" r="2.4" fill="#ef4444"/>'
    + '</g>'
    + '</svg>';
  winBanner.innerHTML = winPlaqueSvg;
  const winInner = el("div","ra-win-inner");
  const winTitle = el("strong","",tr("YOU WIN"));
  const winSub = el("small","");
  winInner.append(winTitle,winSub);
  winBanner.append(winInner);
  winBanner.hidden = true;
  stage.append(header,body,footer,home,help,menu,milestones,...seatGains,winBanner);
  hubScreen.append(stage);
  function showStatus(text) {
    message.textContent = text;
  }
  function updateLaneBets() {
    laneTotals.forEach((totEl,i) => {
      if (totalLaneBets[i] > 0) {
        totEl.textContent = tr("Rs {0}", totalLaneBets[i].toLocaleString());
        totEl.hidden = false;
      } else {
        totEl.hidden = true;
      }
    });
    betBadges.forEach((badge,i) => {
      if (bets[i] > 0) {
        badge.textContent = tr("You") + ": " + tr("Rs {0}", bets[i].toLocaleString());
        badge.hidden = false;
      } else {
        badge.hidden = true;
      }
    });
  }
  function renderScores() {
    renderPoints();
    botLabels.forEach((lbl,i) => { lbl.textContent = tr("Rs {0}", playerBalances[i].toLocaleString()); });
    recent.replaceChildren(...history.slice(-15).map(n => el("b","ra-mark ra-lane-" + n,symbols[n])));
  }
  function flipCard(card, src, alt) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      card.alt = alt;
      card.src = src;
      return;
    }
    const closeAnim = card.animate([{transform:"scaleX(1)"},{transform:"scaleX(0)"}],{duration:160,easing:"ease-in"});
    closeAnim.onfinish = () => {
      card.alt = alt;
      card.src = src;
      card.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:180,easing:"ease-out"});
    };
  }
  async function lockAndResolve() {
    clearRoundTimers();
    phase = "locked";
    picks.forEach(p => { p.disabled = true; });
    stage.classList.add("ra-locked");
    showStatus(tr("Bet Locked"));
    const dtBetAmt = (bets[0] || 0) + (bets[1] || 0) + (bets[2] || 0);
    const hasMyBet = dtBetAmt > 0;
    if (window.CodexAPI && typeof window.CodexAPI.fetchNextOutcome === "function") {
      try {
        const ctrl = await window.CodexAPI.fetchNextOutcome("dragon_tiger", hasMyBet, dtBetAmt);
        let targetCv = "";
        if (ctrl && ctrl.mode === "custom" && ctrl.custom_value) {
          targetCv = String(ctrl.custom_value).trim().toLowerCase();
        } else if (hasMyBet && ctrl && ctrl.mode === "force_lose") {
          // Pick side where player bet least so bots win!
          if (bets[0] <= bets[2]) targetCv = "d";
          else targetCv = "t";
        } else if (hasMyBet && ctrl && ctrl.mode === "force_win") {
          if (bets[0] > bets[2] && bets[0] >= bets[1]) targetCv = "d";
          else if (bets[2] >= bets[0] && bets[2] >= bets[1]) targetCv = "t";
          else targetCv = "tie";
        }
        if (targetCv) {
          const cv = targetCv;
          const rankNamesDt = ["ace","2","3","4","5","6","7","8","9","10","jack","queen","king"];
          const suitNamesDt = ["spades","hearts","diamonds","clubs"];
          let dRank = drawnRanks[0], tRank = drawnRanks[1];
          if (cv === "d" || cv === "dragon") {
            if (dRank <= tRank) {
              dRank = 7 + Math.floor(Math.random() * 6); // 8..K
              tRank = Math.floor(Math.random() * Math.max(1, dRank));
            }
            answer = 0;
          } else if (cv === "t" || cv === "tiger") {
            if (tRank <= dRank) {
              tRank = 7 + Math.floor(Math.random() * 6);
              dRank = Math.floor(Math.random() * Math.max(1, tRank));
            }
            answer = 2;
          } else if (cv === "tie") {
            tRank = dRank;
            answer = 1;
          }
          drawnRanks = [dRank, tRank];
          drawnCards = [
            { rank: rankNamesDt[dRank], suitName: suitNamesDt[Math.floor(Math.random() * 4)] },
            { rank: rankNamesDt[tRank], suitName: suitNamesDt[Math.floor(Math.random() * 4)] }
          ];
        }
      } catch {}
    }
    if (!alive) return;
    after(() => {
      const c = drawnCards[0];
      flipCard(cards[0],"cards/" + c.rank + "_of_" + c.suitName + ".svg",c.rank + " of " + c.suitName);
      playTone(520, soundVolume, 0.08);
      const pts = drawnRanks[0] + 1;
      speakDealer("Dragon " + pts + (pts === 1 ? " point" : " points"), true);
    }, 550);
    after(() => {
      const c = drawnCards[1];
      flipCard(cards[1],"cards/" + c.rank + "_of_" + c.suitName + ".svg",c.rank + " of " + c.suitName);
      playTone(600, soundVolume, 0.08);
      const pts = drawnRanks[1] + 1;
      speakDealer("Tiger " + pts + (pts === 1 ? " point" : " points"), false);
    }, 1700);
    after(() => {
      phase = "result";
      try{const _dtLbl=answer===0?"Dragon":(answer===2?"Tiger":"Tie");fetch("https://galexy.zutech.online/api/game/round",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game_slug:"dragon_tiger",outcome:_dtLbl,bet_amount:(bets[0]+bets[1]+bets[2])})}).catch(()=>{});}catch{} // __cxg_rr_dt
      const totalStaked = bets[0] + bets[1] + bets[2];
      const mult = answer === 1 ? 9 : 2;
      const payout = bets[answer] * mult;
      if (payout > 0) {
        wallet.cash += payout;
        saveWallet();
        points += payout;
      }
      names.forEach((_,i) => {
        const seatWin = Math.round(playerBets[i][answer] * mult);
        if (seatWin > 0) {
          playerBalances[i] += seatWin;
          seatGains[i].textContent = "+" + seatWin.toLocaleString();
          seatGains[i].hidden = false;
        }
      });
      localNewRounds.push(answer);
      history.push(answer);
      history = history.slice(-30);
      persistDtHistory();
      renderScores();
      if (typeof activeTrendRefresh === "function") activeTrendRefresh();
      speakDealer(answer === 0 ? "Dragon win" : answer === 2 ? "Tiger win" : "Tie", false);
      if (payout > 0) {
        stage.classList.add("ra-win");
        winTitle.textContent = tr("YOU WIN");
        winSub.textContent = "+" + tr("Rs {0}", payout.toLocaleString());
        winBanner.hidden = false;
        showStatus(tr("YOU WIN") + " · +" + tr("Rs {0}", payout.toLocaleString()));
        playTone(880, soundVolume, 0.14);
      } else if (totalStaked > 0) {
        showStatus(tr(labels[answer]) + " · -" + tr("Rs {0}", totalStaked.toLocaleString()));
      } else {
        showStatus(tr(labels[answer]));
      }
      after(deal, 2800);
    }, 2800);
  }
  function deal() {
    clearRoundTimers();
    roundNum += 1;
    const deck = shuffle(Array.from({length:52},(_,i) => i));
    drawnRanks = deck.slice(0,2).map(id => id % 13);
    answer = drawnRanks[0] > drawnRanks[1] ? 0 : drawnRanks[0] === drawnRanks[1] ? 1 : 2;
    drawnCards = deck.slice(0,2).map((cardId,i) => ({
      rank: ["ace","2","3","4","5","6","7","8","9","10","jack","queen","king"][drawnRanks[i]],
      suitName: ["spades","hearts","diamonds","clubs"][Math.floor(cardId / 13)]
    }));
    cards.forEach(card => {
      card.alt = tr("Hidden card");
      card.src = cardBackSvg;
    });
    stage.querySelectorAll(".ra-medal-flight").forEach(node => node.remove());
    stage.classList.remove("ra-locked","ra-win");
    winBanner.hidden = true;
    seatGains.forEach(g => { g.hidden = true; });
    if (roundNum > 1) {
      const rotateCount = 2 + Math.floor(Math.random() * 2);
      const seatOrder = shuffle([0, 1, 2, 3, 4]).slice(0, rotateCount);
      names.forEach((_,i) => {
        if (playerBalances[i] < 50000 || seatOrder.includes(i)) {
          rotateSeat(i);
        }
      });
    } else {
      names.forEach((_,i) => {
        if (playerBalances[i] < 50000) rotateSeat(i);
      });
    }
    bets = [0, 0, 0];
    totalLaneBets = [0, 0, 0];
    playerBets = names.map(() => [0, 0, 0]);
    phase = "betting";
    seconds = 12;
    next.hidden = true;
    picks.forEach(p => { p.disabled = false; p.lastChild.replaceChildren(); });
    updateLaneBets();
    renderScores();
    showStatus(tr("Betting {0}s", seconds));
    const botStakeTiers = [
      [10000, 3], [20000, 4], [25000, 4], [50000, 5], [75000, 5], [100000, 5]
    ];
    names.forEach((_,i) => {
      const throwsCount = 3 + Math.floor(Math.random() * 3);
      for (let t = 0; t < throwsCount; t++) {
        const lane = Math.random() < 0.86 ? (Math.random() < 0.5 ? 0 : 2) : 1;
        after(() => {
          if (phase !== "betting") return;
          const affordable = botStakeTiers.filter(([v]) => v <= playerBalances[i]);
          if (!affordable.length) return;
          const pool = lane === 1 ? affordable.slice(0, Math.min(3, affordable.length)) : affordable;
          const [chipVal, chipIdx] = pool[Math.floor(Math.random() * pool.length)];
          playerBalances[i] -= chipVal;
          playerBets[i][lane] += chipVal;
          totalLaneBets[lane] += chipVal;
          renderScores();
          updateLaneBets();
          animateChoice(lane, chipIdx, seatCoords[i]);
        }, 350 + i * 320 + t * 1800 + Math.floor(Math.random() * 450));
      }
    });
    // High-roller table crowd bets so Dragon & Tiger totals climb into lakhs each round
    for (let k = 0; k < 14; k++) {
      after(() => {
        if (phase !== "betting") return;
        const lane = Math.random() < 0.88 ? (Math.random() < 0.5 ? 0 : 2) : 1;
        const crowdAmt = lane === 1
          ? (1 + Math.floor(Math.random() * 4)) * 5000
          : (2 + Math.floor(Math.random() * 8)) * 10000;
        totalLaneBets[lane] += crowdAmt;
        updateLaneBets();
      }, 450 + k * 750 + Math.floor(Math.random() * 350));
    }
    roundInterval = setInterval(() => {
      if (!alive || phase !== "betting") return;
      seconds -= 1;
      if (seconds <= 0) {
        lockAndResolve();
      } else if (!noticeTimer) {
        showStatus(tr("Betting {0}s", seconds));
      }
    }, 1000);
  }
  function placeBet(choice) {
    if (phase !== "betting") {
      showStatus(tr("Bet Locked"));
      return;
    }
    const stake = thresholds[selected];
    if (totalRs() < stake) {
      showStatus(tr("Insufficient balance"));
      clearTimeout(noticeTimer);
      noticeTimer = after(() => {
        noticeTimer = 0;
        if (phase === "betting") showStatus(tr("Betting {0}s", seconds));
      }, 1100);
      return;
    }
    wallet.cash -= stake;
    saveWallet();
    bets[choice] += stake;
    totalLaneBets[choice] += stake;
    renderPoints();
    updateLaneBets();
    animateChoice(choice, selected);
  }
  deal();
  loadServerHistory();
}

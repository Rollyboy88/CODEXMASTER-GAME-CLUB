"use strict";

function openJackpot3Patti() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-3patti";
  inGameMusic = "games/crown_table/audio/bgm.mp3";
  syncMusic();

  const rankNames = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king"];
  const suitNames = ["spades", "hearts", "diamonds", "clubs"];
  const cardSvgPath = (rIdx, sIdx) => `cards/${rankNames[rIdx]}_of_${suitNames[sIdx]}.svg`;
  const jpCardBackSvg = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><rect width="100" height="140" rx="8" fill="#ffffff"/><rect x="6" y="6" width="88" height="128" rx="5" fill="#b91c1c"/><rect x="11" y="11" width="78" height="118" rx="3" fill="none" stroke="#fca5a5" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="50" cy="70" r="18" fill="#991b1b" stroke="#fde68a" stroke-width="2"/><text x="50" y="74" text-anchor="middle" fill="#fde68a" font-family="serif" font-weight="bold" font-size="13">GAME</text></svg>');
  const boxDefs = [
    ["SET", tr("SET"), tr("Jackpot 20%"), 0.2],
    ["PURE", tr("PURE SEQ"), "10X", 10],
    ["SEQ", tr("SEQ"), "6X", 6],
    ["COLOR", tr("COLOR"), "5X", 5],
    ["PAIR", tr("PAIR"), "4X", 4],
    ["HIGH", tr("HIGH CARD"), "3X", 3],
  ];
  const winnerNames = ["player_NgqKT", "player_zAbhT", "player_FuWal", "player_VFzKx", "player_H01xZ", "player_c1LvM", "player_EwkWR", "player_NSNXB"];
  let jackpot = 5000000;
  let seconds = 10;
  let phase = "betting";
  let selectedChip = 10;
  const jpHistory = ["PAIR", "HIGH", "PAIR", "HIGH", "PURE", "PAIR", "PURE", "PAIR", "SEQ", "PAIR", "PAIR"];
  const jackpotLogs = [
    { time: "11:46AM 02Dec", reward: 745692, cards: [{ r: 12, s: 0 }, { r: 12, s: 1 }, { r: 12, s: 2 }], name: "player_NgqKT", av: 3, bet: 460, get: 90268, winners: 92 },
    { time: "10:26AM 02Dec", reward: 721526, cards: [{ r: 8, s: 1 }, { r: 8, s: 0 }, { r: 8, s: 3 }], name: "player_zAbhT", av: 7, bet: 410, get: 82173, winners: 78 },
    { time: "07:59AM 02Dec", reward: 580452, cards: [{ r: 6, s: 2 }, { r: 6, s: 0 }, { r: 6, s: 1 }], name: "player_FuWal", av: 2, bet: 310, get: 81054, winners: 60 },
    { time: "07:34AM 02Dec", reward: 685260, cards: [{ r: 3, s: 0 }, { r: 3, s: 1 }, { r: 3, s: 3 }], name: "player_VFzKx", av: 9, bet: 290, get: 69516, winners: 64 },
    { time: "06:27AM 02Dec", reward: 755757, cards: [{ r: 7, s: 3 }, { r: 7, s: 0 }, { r: 7, s: 2 }], name: "player_H01xZ", av: 1, bet: 270, get: 115285, winners: 36 },
    { time: "02:39AM 02Dec", reward: 730494, cards: [{ r: 11, s: 1 }, { r: 11, s: 0 }, { r: 11, s: 3 }], name: "player_c1LvM", av: 5, bet: 370, get: 135820, winners: 40 }
  ];
  let bigWinner = { name: "player_Ngq...", cash: 90268, av: 3 };
  const myBets = { SET: 0, PURE: 0, SEQ: 0, COLOR: 0, PAIR: 0, HIGH: 0 };
  const totBets = { SET: 0, PURE: 0, SEQ: 0, COLOR: 0, PAIR: 0, HIGH: 0 };

  const timers = [];
  const intervals = [];
  let alive = true;
  const addTimer = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const addInterval = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };
  hubCleanup = () => { alive = false; timers.forEach(clearTimeout); intervals.forEach(clearInterval); };

  const cabinet = el("div", "jp-cabinet");
  const closeX = button("✕", closeHubScreen);
  closeX.className = "jp-close-x";
  closeX.setAttribute("aria-label", tr("Close"));

  // Top 3-column showcase
  const topGrid = el("div", "jp-top-grid");

  // Left: JACKPOT
  const jpCard = el("div", "jp-panel jp-panel-left");
  const jpHead = el("div", "jp-panel-head");
  const jpHistBtn = button("▤", openJackpotRecords);
  jpHistBtn.className = "jp-mini-icon";
  jpHistBtn.setAttribute("aria-label", tr("History"));
  jpHead.append(el("span", "", tr("JACKPOT")), jpHistBtn);
  const jpAmountEl = el("div", "jp-jackpot-val", `₹${jackpot.toLocaleString("en-IN").replace(/,/g, "")}`);
  jpCard.append(jpHead, jpAmountEl);

  // Center: Status/Timer + 3 cards
  const centerCard = el("div", "jp-panel jp-panel-center");
  const centerStatus = el("div", "jp-center-status", `${tr("Betting")} 10s`);
  const cardsStage = el("div", "jp-cards-stage");
  const cardsBox = el("div", "jp-cards");
  const cardNodes = [0, 1, 2].map(() => {
    const c = el("div", "dt-card");
    const back = el("div", "dt-face dt-back jp-card-back");
    const backImg = document.createElement("img");
    backImg.className = "dt-card-img";
    backImg.src = jpCardBackSvg;
    backImg.alt = tr("Hidden card");
    back.append(backImg);
    const front = el("div", "dt-face dt-front");
    const img = document.createElement("img");
    img.className = "dt-card-img";
    img.alt = "Card";
    front.append(img);
    c.append(back, front);
    cardsBox.append(c);
    return { c, img };
  });
  const betStopsRibbon = el("div", "jp-stops-ribbon", tr("Bet Stops"));
  betStopsRibbon.hidden = true;
  cardsStage.append(cardsBox, betStopsRibbon);
  centerCard.append(centerStatus, cardsStage);

  // Right: BIG WINNER
  const bwCard = el("div", "jp-panel jp-panel-right");
  const bwHead = el("div", "jp-panel-head");
  const bwHistBtn = button("🕒", openJackpotRecords);
  bwHistBtn.className = "jp-mini-icon";
  bwHistBtn.setAttribute("aria-label", tr("History"));
  bwHead.append(el("span", "", tr("BIG WINNER")), bwHistBtn);
  const bwBody = el("div", "jp-bw-body");
  const bwAv = el("span", "avatar-sprite jp-bw-av");
  applyAvatar(bwAv, { avatarIndex: bigWinner.av });
  const bwInfo = el("div", "jp-bw-info");
  const bwName = el("b", "", bigWinner.name);
  const bwCash = el("small", "", `₹${bigWinner.cash}`);
  bwInfo.append(bwName, bwCash);
  bwBody.append(bwAv, bwInfo);
  bwCard.append(bwHead, bwBody);

  topGrid.append(jpCard, centerCard, bwCard);

  // Middle history strip
  const histBar = el("div", "jp-strip-row");
  const histRow = el("div", "jp-history");
  const trendBtn = button("↗", openJackpotRecords);
  trendBtn.className = "jp-trend-btn";
  trendBtn.setAttribute("aria-label", tr("Trend"));
  histBar.append(histRow, trendBtn);

  function renderHist() {
    const items = jpHistory.slice(-11);
    histRow.replaceChildren(...items.map((t, idx) => {
      const wrap = el("span", "jp-tag-wrap");
      wrap.append(el("span", `jp-tag ${t}`, t));
      if (idx === items.length - 1) wrap.append(el("em", "jp-new-badge", tr("NEW")));
      return wrap;
    }));
  }

  // 6-column table
  const boxesGrid = el("div", "jp-boxes");
  const boxNodes = {};
  for (const [key, label, odds] of boxDefs) {
    const box = el("button", "jp-box");
    box.type = "button";
    const head = el("div", "jp-box-head", label);
    const totWrap = el("div", "jp-box-tot");
    const totEl = el("span", "", "0");
    const plusEl = el("em", "jp-box-plus", "");
    plusEl.hidden = true;
    totWrap.append(totEl, plusEl);
    const myEl = el("div", "jp-box-my", "0");
    const oddsEl = el("div", "jp-odds", odds);
    box.append(head, totWrap, myEl, oddsEl);
    box.onclick = () => placeJpBet(key);
    boxesGrid.append(box);
    boxNodes[key] = { box, totEl, plusEl, myEl };
  }

  // Bottom bar
  const bottom = el("div", "jp-bottom");
  const walletGroup = el("div", "jp-wallet-group");
  const coinIcon = el("span", "jp-coin-icon", "₹");
  const balEl = el("div", "jp-bal-pill", totalRs().toFixed(2));
  const addBtn = button(tr("ADD"), () => openAddCashScreen(500, openJackpot3Patti));
  addBtn.className = "jp-add-btn";
  const helpBtn = button("?", () => showToast(tr("Bet on the 3-card Teen Patti hand! Pair 4X, Color 5X, Seq 6X, Pure Seq 10X, Set Jackpot.")));
  helpBtn.className = "jp-help-btn";
  walletGroup.append(coinIcon, balEl, addBtn, helpBtn);

  const chipsDock = el("div", "jp-chips-dock");
  const chipBtns = {};
  for (const val of [10, 50, 100, 1000, 5000]) {
    const b = button(String(val), () => {
      selectedChip = val;
      Object.entries(chipBtns).forEach(([v, btn]) => btn.classList.toggle("selected", Number(v) === val));
    });
    b.className = `dt-chip-btn jp-chip c${val}` + (val === selectedChip ? " selected" : "");
    chipsDock.append(b);
    chipBtns[val] = b;
  }
  bottom.append(walletGroup, chipsDock);

  const toast = el("div", "dt-toast");
  toast.hidden = true;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    addTimer(() => { toast.hidden = true; }, 2200);
  }

  function openJackpotRecords() {
    const popup = el("dialog", "jp-records-modal");
    const head = el("div", "jp-rec-head");
    const titleWrap = el("div", "jp-rec-title");
    titleWrap.append(el("span", "jp-rec-coin", "₹"), el("strong", "", `${tr("JACKPOT")} : ${jackpot}`));
    const recClose = button("✕", () => popup.close());
    recClose.className = "jp-close-x jp-rec-close";
    head.append(titleWrap, recClose);

    const colHead = el("div", "jp-rec-cols");
    for (const h of [tr("Time"), tr("Rewards"), tr("Type"), tr("Big winner"), tr("Winners")]) {
      colHead.append(el("span", "", h));
    }

    const list = el("div", "jp-rec-list");
    for (const row of jackpotLogs) {
      const trRow = el("div", "jp-rec-row");
      const [t1, t2] = row.time.split(" ");
      const timeCol = el("div", "jp-rec-time");
      timeCol.append(el("span", "", t1), el("small", "", t2 || ""));
      const rewCol = el("div", "jp-rec-rew", `₹${row.reward}`);
      const typeCol = el("div", "jp-rec-cards");
      for (const c of row.cards) {
        const im = document.createElement("img");
        im.src = cardSvgPath(c.r, c.s);
        im.alt = "Card";
        typeCol.append(im);
      }
      const winCol = el("div", "jp-rec-winner");
      const av = el("span", "avatar-sprite jp-rec-av");
      applyAvatar(av, { avatarIndex: row.av });
      const txt = el("div", "jp-rec-wtxt");
      txt.append(el("b", "", row.name), el("small", "", `${tr("BET")}:₹${row.bet} ${tr("GET")}:₹${row.get}`));
      winCol.append(av, txt);
      const cntCol = el("div", "jp-rec-cnt", String(row.winners));
      trRow.append(timeCol, rewCol, typeCol, winCol, cntCol);
      list.append(trRow);
    }

    popup.append(head, colHead, list);
    cabinet.append(popup);
    popup.addEventListener("close", () => popup.remove(), { once: true });
    popup.showModal();
  }

  cabinet.append(closeX, topGrid, histBar, boxesGrid, bottom);
  hubScreen.replaceChildren(cabinet, toast);
  hubScreen.hidden = false;

  function syncJp() {
    balEl.textContent = totalRs().toFixed(2).replace(/\.00$/, "");
    renderPoints();
    jpAmountEl.textContent = `₹${jackpot}`;
    for (const [key] of boxDefs) {
      boxNodes[key].totEl.textContent = String(totBets[key]);
      boxNodes[key].myEl.textContent = String(myBets[key]);
    }
  }

  function showBoxPlus(key, delta) {
    const p = boxNodes[key].plusEl;
    p.textContent = `+${delta}`;
    p.hidden = false;
    p.style.animation = "none";
    void p.offsetWidth;
    p.style.animation = "";
    addTimer(() => { p.hidden = true; }, 700);
  }

  function placeJpBet(key) {
    if (phase !== "betting") { showToast(tr("Wait for the next round to bet.")); return; }
    if (totalRs() < selectedChip) { showToast(tr("Insufficient balance — choose a smaller chip or tap ADD.")); return; }
    wallet.cash -= selectedChip;
    myBets[key] += selectedChip;
    totBets[key] += selectedChip;
    saveWallet();
    syncJp();
    showBoxPlus(key, selectedChip);
    playCoinDrop();
  }

  function eval3Patti(cards) {
    const ranks = cards.map(c => c.r).sort((a, b) => a - b);
    const sameSuit = cards[0].s === cards[1].s && cards[1].s === cards[2].s;
    const isSet = ranks[0] === ranks[1] && ranks[1] === ranks[2];
    const isSeq = (ranks[0] + 1 === ranks[1] && ranks[1] + 1 === ranks[2]) || (ranks[0] === 0 && ranks[1] === 1 && ranks[2] === 12);
    if (isSet) return "SET";
    if (sameSuit && isSeq) return "PURE";
    if (isSeq) return "SEQ";
    if (sameSuit) return "COLOR";
    if (ranks[0] === ranks[1] || ranks[1] === ranks[2]) return "PAIR";
    return "HIGH";
  }

  function formatTimer(s) {
    return `${tr("Betting")} ${String(Math.max(0, s)).padStart(2, "0")}s`;
  }

  function startJpRound() {
    phase = "betting";
    seconds = 10;
    cabinet.classList.remove("is-reveal");
    centerCard.classList.remove("is-won");
    centerStatus.className = "jp-center-status";
    centerStatus.textContent = formatTimer(seconds);
    betStopsRibbon.hidden = true;
    for (const [k] of boxDefs) {
      myBets[k] = 0;
      totBets[k] = 120 + Math.floor(Math.random() * 90) * 10;
      boxNodes[k].box.classList.remove("winner");
      boxNodes[k].plusEl.hidden = true;
    }
    cardNodes.forEach(({ c }) => c.classList.remove("flipped", "win-glow"));
    syncJp();
  }

  function resolveJpRound() {
    phase = "reveal";
    cabinet.classList.add("is-reveal");
    centerStatus.textContent = formatTimer(0);
    betStopsRibbon.hidden = false;
    const deck = [];
    for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) deck.push({ r, s });
    const picked = shuffle(deck).slice(0, 3);
    picked.forEach((c, i) => {
      cardNodes[i].img.src = cardSvgPath(c.r, c.s);
      addTimer(() => {
        betStopsRibbon.hidden = true;
        cardNodes[i].c.classList.add("flipped");
        playTone(520 + i * 70, soundVolume, 0.07);
      }, 650 + i * 280);
    });
    addTimer(() => {
      const outcome = eval3Patti(picked);
      jpHistory.push(outcome);
      renderHist();
      boxNodes[outcome].box.classList.add("winner");
      centerCard.classList.add("is-won");
      cardNodes.forEach(({ c }) => c.classList.add("win-glow"));
      const fullLabel = boxDefs.find(([k]) => k === outcome)?.[1] || outcome;
      centerStatus.className = `jp-center-status tag-${outcome}`;
      centerStatus.textContent = fullLabel;

      const mult = boxDefs.find(([k]) => k === outcome)?.[3] ?? 3;
      const bet = myBets[outcome];
      const win = outcome === "SET" && bet > 0 ? Math.max(bet * 20, 500) : bet * mult;
      if (win > 0) {
        wallet.cash += win;
        saveWallet();
        playTone(880, soundVolume, 0.16);
        showToast(`${tr("YOU WIN")} +₹${win.toLocaleString()}`);
      } else {
        const idx = Math.floor(Math.random() * winnerNames.length);
        const wName = winnerNames[idx];
        const wBet = [250, 320, 460, 520][Math.floor(Math.random() * 4)];
        const wGet = wBet * (mult >= 3 ? mult * 28 : 42);
        bigWinner = { name: wName.slice(0, 10) + "...", cash: wGet, av: idx % 12 };
        bwName.textContent = bigWinner.name;
        bwCash.textContent = `₹${bigWinner.cash}`;
        applyAvatar(bwAv, { avatarIndex: bigWinner.av });
      }
      if (outcome === "SET" || outcome === "PURE") {
        const now = new Date();
        const hh = now.getHours() % 12 || 12;
        const mm = String(now.getMinutes()).padStart(2, "0");
        const ampm = now.getHours() >= 12 ? "PM" : "AM";
        jackpotLogs.unshift({
          time: `${String(hh).padStart(2, "0")}:${mm}${ampm} ${String(now.getDate()).padStart(2, "0")}Dec`,
          reward: Math.round(jackpot * 0.12),
          cards: picked,
          name: winnerNames[Math.floor(Math.random() * winnerNames.length)],
          av: bigWinner.av,
          bet: 460,
          get: bigWinner.cash,
          winners: 35 + Math.floor(Math.random() * 90)
        });
        if (jackpotLogs.length > 15) jackpotLogs.pop();
      }
      syncJp();
    }, 1850);
    addTimer(startJpRound, 4700);
  }

  addInterval(() => {
    if (phase !== "betting") return;
    jackpot += 50 + Math.floor(Math.random() * 140);
    for (const [k] of boxDefs) {
      if (Math.random() < 0.6) {
        const delta = [700, 1400, 2310, 4600, 10610][Math.floor(Math.random() * 5)];
        totBets[k] += delta;
        showBoxPlus(k, delta);
      }
    }
    syncJp();
  }, 950);

  addInterval(() => {
    if (phase !== "betting") return;
    seconds -= 1;
    centerStatus.textContent = formatTimer(seconds);
    if (seconds <= 0) resolveJpRound();
  }, 1000);

  renderHist();
  startJpRound();
}

function openTeenPattiLobby(initialTab = "Teen Patti") {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-tplobby";
  inGameMusic = false;
  syncMusic();

  const mkTpImg = (file, cls = "") => {
    const im = document.createElement("img");
    im.src = `games/crown_table/images/${file}`;
    im.alt = "";
    im.draggable = false;
    if (cls) im.className = cls;
    return im;
  };

  let activeTab = initialTab;
  let activeSide = "Teen Patti";
  const topTabs = ["Teen Patti", "AK47", "Muflis", "Pot Blind", "Zandu", "Practice"];
  const sideCategories = [
    { id: "Teen Patti", img: "cat_teen_patti.png", tab: "Teen Patti" },
    { id: "Andar Bahar", img: "cat_andar_bahar.png", tab: "Teen Patti" },
    { id: "Point Rummy", img: "cat_point_rummy.png", tab: "Teen Patti" },
    { id: "Texas Hold'em", img: "cat_texas_holdem.png", tab: "Teen Patti" },
    { id: "More Games", img: "cat_more_games.png", isMore: true }
  ];
  const cashTables = [
    { boot: 0.3, min: 5, best: true, players: 8479 },
    { boot: 0.5, min: 30, best: false, players: 8010 },
    { boot: 1, min: 100, best: false, players: 4062 },
    { boot: 3, min: 200, best: false, players: 1802 },
    { boot: 10, min: 500, best: false, players: 1248 },
    { boot: 20, min: 1000, best: false, players: 743 },
    { boot: 50, min: 2500, best: false, players: 413 }
  ];
  const practiceTables = [
    { type: "AK47", boot: 1, min: 0, best: false, players: 52 },
    { type: "Muflis", boot: 1, min: 0, best: false, players: 64 },
    { type: "Pot Blind", boot: 1, min: 0, best: false, players: 78 },
    { type: "Zandu", boot: 1, min: 0, best: true, players: 52 }
  ];

  // Top Header matching TeenPatti.zip 01_screens/lobby.png
  const topBar = el("header", "tp-lobby-top");
  const leftGroup = el("div", "tp-home-group");
  const backBtn = button("", closeHubScreen);
  backBtn.className = "tp-img-ico-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkTpImg("btn_back.png"));
  const brandLogo = mkTpImg("lobby_logo.png", "tp-royale-logo");
  leftGroup.append(backBtn, brandLogo);

  const walletCluster = el("div", "tp-wallet-cluster");
  const walletBar = el("div", "tp-wallet-bar");
  const coinArt = el("span", "tp-top-coin", "₹");
  const balText = el("span", "tp-bal-txt", totalRs().toFixed(2));
  const addBtn = button("", () => openAddCashScreen(500, () => openTeenPattiLobby(activeTab)));
  addBtn.className = "tp-spr-btn tp-spr-add";
  addBtn.setAttribute("aria-label", tr("Add Cash"));
  addBtn.append(mkTpImg("btn_add_cash.png"));
  walletBar.append(coinArt, balText, addBtn);

  const wdBtn = button("", () => openWithdrawScreen(() => openTeenPattiLobby(activeTab)));
  wdBtn.className = "tp-spr-btn tp-spr-wd";
  wdBtn.setAttribute("aria-label", tr("Withdraw"));
  wdBtn.append(mkTpImg("btn_withdraw.png"));
  walletCluster.append(walletBar, wdBtn);

  const rightGroup = el("div", "tp-right-group");
  const bellBtn = button("", () => showToast(tr("No new notifications.")));
  bellBtn.className = "tp-top-spr-ico";
  bellBtn.append(mkTpImg("ico_bell.png"));
  const giftBtn = button("", () => openBonusModal());
  giftBtn.className = "tp-top-spr-ico";
  giftBtn.append(mkTpImg("ico_gift.png"));
  const menuBtn = button("", () => { if (!drawer.open) drawer.showModal(); });
  menuBtn.className = "tp-top-spr-ico";
  menuBtn.append(mkTpImg("ico_menu.png"));
  rightGroup.append(bellBtn, giftBtn, menuBtn);

  topBar.append(leftGroup, walletCluster, rightGroup);

  const body = el("div", "tp-lobby-body");
  const sidebar = el("aside", "tp-side-list");
  const sideBtns = sideCategories.map(cat => {
    const b = button("", () => {
      if (cat.isMore) {
        closeHubScreen();
        return;
      }
      activeSide = cat.id;
      activeTab = cat.tab;
      renderAll();
    });
    b.className = "tp-side-cat-btn";
    b.setAttribute("aria-label", cat.id);
    b.append(mkTpImg(cat.img));
    sidebar.append(b);
    return [cat.id, b];
  });

  const main = el("section", "tp-main-pane");
  const tabRow = el("div", "tp-tabs");
  const tabBtns = topTabs.map(name => {
    const t = button(tr(name), () => {
      activeTab = name;
      renderAll();
    });
    tabRow.append(t);
    return [name, t];
  });

  const colHead = el("div", "tp-col-head");
  const listWrap = el("div", "tp-rows");
  main.append(tabRow, colHead, listWrap);
  body.append(sidebar, main);

  function renderAll() {
    balText.textContent = Number(totalRs()).toFixed(2);
    renderPoints();
    sideBtns.forEach(([id, b]) => b.classList.toggle("active", id === activeSide));
    tabBtns.forEach(([name, b]) => b.classList.toggle("active", name === activeTab));

    const isPractice = activeTab === "Practice";
    colHead.className = isPractice ? "tp-col-head is-practice" : "tp-col-head";
    colHead.replaceChildren(
      ...(isPractice ? [el("span", "", tr("Type"))] : []),
      el("span", "", tr("Boot")),
      el("span", "", tr("Min Buy-in")),
      el("span", "", ""),
      el("span", "", tr("Online Players")),
      el("span", "", "")
    );

    const rows = isPractice ? practiceTables : cashTables;
    listWrap.replaceChildren(...rows.map(row => {
      const card = el("div", isPractice ? "tp-row is-practice" : "tp-row");
      const modeName = isPractice ? row.type : (activeSide !== "Teen Patti" ? activeSide : activeTab);
      const canJoin = isPractice || totalRs() >= row.min;
      const badge = el("span", "tp-best-badge");
      if (row.best) {
        badge.append(mkTpImg("best_match.png", "tp-best-img"));
      }
      const onlineCell = el("span", "tp-r-online");
      onlineCell.append(mkTpImg("ico_players.png", "tp-online-ico"), el("b", "", row.players.toLocaleString("en-IN")));

      const joinBtn = button("", () => {
        if (modeName === "Andar Bahar") {
          openAndarBaharArena(() => openTeenPattiLobby(activeTab));
          return;
        }
        if (canJoin) {
          openTeenPattiTable({ mode: modeName, boot: row.boot, minBuyin: row.min, isPractice });
        } else {
          openAddCashScreen(row.min, () => openTeenPattiLobby(activeTab));
        }
      });
      joinBtn.className = "tp-join-spr-btn";
      if (canJoin) {
        joinBtn.append(mkTpImg(row.best ? "btn_play_now.png" : "btn_join.png"));
      } else {
        joinBtn.append(mkTpImg("btn_add_cash.png"));
      }

      card.append(
        ...(isPractice ? [el("strong", "tp-r-type", row.type)] : []),
        el("strong", "tp-r-boot", `₹${row.boot}`),
        el("span", "tp-r-min", `₹${row.min}`),
        badge,
        onlineCell,
        joinBtn
      );
      return card;
    }));
  }

  hubScreen.replaceChildren(topBar, body);
  hubScreen.hidden = false;
  renderAll();
}

function openTeenPattiTable({ mode = "Teen Patti", boot = 0.3, minBuyin = 5, isPractice = false } = {}) {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = () => openTeenPattiLobby(isPractice ? "Practice" : mode);
  hubScreen.className = "hub-tptable";
  inGameMusic = "games/crown_table/audio/bgm.mp3";
  syncMusic();

  const mkTpImg = (file, cls = "") => {
    const im = document.createElement("img");
    im.src = `games/crown_table/images/${file}`;
    im.alt = "";
    im.draggable = false;
    if (cls) im.className = cls;
    return im;
  };

  const rankNames = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king"];
  const suitNames = ["spades", "hearts", "diamonds", "clubs"];
  const cardSvgPath = (rIdx, sIdx) => `cards/${rankNames[rIdx]}_of_${suitNames[sIdx]}.svg`;
  const tpCardBackSvg = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><rect width="100" height="140" rx="9" fill="#f8fafc"/><rect x="5" y="5" width="90" height="130" rx="6" fill="#be2327"/><rect x="10" y="10" width="80" height="120" rx="4" fill="none" stroke="#f5b3a8" stroke-width="1.4"/><path d="M50 32 L68 70 L50 108 L32 70 Z" fill="#991b1f" stroke="#fca5a5" stroke-width="1.3"/><circle cx="50" cy="70" r="10" fill="#d97706" opacity=".65"/></svg>');

  const oppRoster = [
    { name: "Ram Prasad", avImg: "games/crown_table/images/av_ram_prasad.png" },
    { name: "player_r9dz6", avIdx: 1 },
    { name: "Rahul Rathod", avImg: "games/crown_table/images/av_rahul_rathod.png" },
    { name: "player_FvAhz", avImg: "games/crown_table/images/av_fvahz.png" },
    { name: "Jignesh_Pro", avIdx: 2 },
    { name: "Pric_Hi", avIdx: 4 },
    { name: "Unknown", avImg: "games/crown_table/images/av_unknown.png" },
    { name: "Karan_King", avIdx: 6 }
  ];
  const tickers = [
    "Player_ZoAnP withdraws ₹2,000",
    "Ashiq winning ₹24,178 in Crash Big",
    "Pb3Mt winning ₹45,818 in ExplorerSlots",
    "Rohan_VIP won ₹12,500 on Teen Patti"
  ];
  const fmtRs = n => {
    const v = Math.round(Number(n) * 100) / 100;
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, "");
  };

  let alive = true;
  const timers = [];
  const after = (fn, ms) => {
    const id = setTimeout(() => { if (alive) fn(); }, ms);
    timers.push(id);
    return id;
  };
  const clearAllTimers = () => { while (timers.length) clearTimeout(timers.pop()); };
  hubCleanup = () => { alive = false; clearAllTimers(); };

  let practiceCash = 100;
  const getCash = () => isPractice ? practiceCash : totalRs();
  const addCash = delta => {
    if (isPractice) {
      practiceCash = Math.max(0, Math.round((practiceCash + delta) * 100) / 100);
    } else {
      wallet.cash = Math.max(0, Math.round((wallet.cash + delta) * 100) / 100);
      saveWallet();
      renderPoints();
    }
  };

  let pot = 0;
  let roundUnit = boot;
  let myRoundSpent = 0;
  let activeHand = false;
  let dealerIdx = 1;
  let turnIdx = 2;
  let userSeen = false;
  let lastWinnerIdx = -1;
  let seats = [];
  let deck = [];

  function rankValue(r) { return r === 0 ? 14 : r + 1; }
  function scoreCombo3(c3) {
    const vals = c3.map(c => rankValue(c.r)).sort((a, b) => b - a);
    const sameSuit = c3[0].s === c3[1].s && c3[1].s === c3[2].s;
    const isTrail = vals[0] === vals[1] && vals[1] === vals[2];
    const isSeq = (vals[0] - 1 === vals[1] && vals[1] - 1 === vals[2]) || (vals[0] === 14 && vals[1] === 3 && vals[2] === 2);
    const seqTop = vals[0] === 14 && vals[1] === 3 && vals[2] === 2 ? 3 : vals[0];
    let cat = 1;
    let label = "High Card";
    if (isTrail) { cat = 6; label = "Trail"; }
    else if (sameSuit && isSeq) { cat = 5; label = "Pure Seq"; }
    else if (isSeq) { cat = 4; label = "Sequence"; }
    else if (sameSuit) { cat = 3; label = "Color"; }
    else if (vals[0] === vals[1] || vals[1] === vals[2]) { cat = 2; label = "Pair"; }
    const kickers = cat === 2 ? (vals[0] === vals[1] ? [vals[0], vals[2], 0] : [vals[1], vals[0], 0]) : (isSeq ? [seqTop, 0, 0] : vals);
    const score = cat * 1e6 + kickers[0] * 1e4 + kickers[1] * 100 + kickers[2];
    return { score, label, cat };
  }
  function evalTpHand(cards3) {
    const isJokerMode = mode === "AK47" || mode === "Zandu";
    const isJoker = c => (mode === "AK47" && [0, 12, 3, 6].includes(c.r)) || (mode === "Zandu" && c.r === 10);
    if (isJokerMode && cards3.some(isJoker)) {
      let best = scoreCombo3(cards3);
      const jIdxs = cards3.map((c, idx) => isJoker(c) ? idx : -1).filter(x => x >= 0);
      if (jIdxs.length >= 2) return { score: 6141414, label: "Trail", cat: 6 };
      const j = jIdxs[0];
      for (let r = 0; r < 13; r++) {
        for (let s = 0; s < 4; s++) {
          const copy = cards3.map((c, idx) => idx === j ? { r, s } : c);
          const cand = scoreCombo3(copy);
          if (cand.score > best.score) best = cand;
        }
      }
      return best;
    }
    return scoreCombo3(cards3);
  }
  function compareHands(a, b) {
    return mode === "Muflis" ? (b.score - a.score) : (a.score - b.score);
  }

  // Top HUD matching table_hidden_cards.png
  const topHud = el("div", "tp-tbl-top");
  const leftHud = el("div", "tp-tbl-left");
  const backHudBtn = button("", () => requestExit(() => openTeenPattiLobby(isPractice ? "Practice" : mode)));
  backHudBtn.className = "tp-round-spr-btn";
  backHudBtn.append(mkTpImg("btn_back.png"));
  const infoHudBtn = button("", () => {
    showSimplePopup(tr("How to play"), `${tr("Trail > Pure Seq > Sequence > Color > Pair > High Card.")} ${tr("Blind bets cost half of Seen bets.")}`);
  });
  infoHudBtn.className = "tp-round-spr-btn";
  infoHudBtn.append(mkTpImg("btn_info.png"));
  leftHud.append(backHudBtn, infoHudBtn);

  const tickerWrap = el("div", "tp-ticker");
  tickerWrap.append(mkTpImg("ico_sound.png", "tp-tick-snd"));
  const tickerSpan = el("span", "", tickers[0]);
  tickerWrap.append(tickerSpan);

  const rightHud = el("div", "tp-tbl-right");
  const chatHudBtn = button("", () => {
    showToast(`${profile?.name || tr("You")}: ${tr("Good luck!")}`);
  });
  chatHudBtn.className = "tp-round-spr-btn";
  chatHudBtn.append(mkTpImg("btn_chat.png"));
  const settHudBtn = button("", () => openTableDrawer());
  settHudBtn.className = "tp-round-spr-btn";
  settHudBtn.append(mkTpImg("btn_settings.png"));
  rightHud.append(chatHudBtn, settHudBtn);

  topHud.append(leftHud, tickerWrap, rightHud);

  // Royal Blue Oval Table matching TeenPatti.zip
  const feltStage = el("div", "tp-felt-stage");
  const felt = el("div", "tp-felt");
  const feltSurface = el("div", "tp-felt-surface");
  const watermark = mkTpImg("table_watermark.png", "tp-watermark-img");

  const dealerZone = el("div", "tp-dealer");
  const dealerAv = mkTpImg("dealer_top.png", "tp-dealer-bust");
  const potPill = el("div", "tp-pot-spr");
  potPill.append(mkTpImg("pot_pill.png", "tp-pot-bg"));
  const potText = el("b", "tp-pot-val", `₹ ${fmtRs(0)}`);
  potPill.append(potText);
  dealerZone.append(dealerAv, potPill);

  const bannerNote = el("div", "tp-start-note");
  bannerNote.hidden = true;

  const seatOriginPct = [
    { x: 14, y: 20 },
    { x: 10, y: 58 },
    { x: 50, y: 88 },
    { x: 90, y: 58 },
    { x: 86, y: 20 }
  ];
  function flyTpChip(seatIdx, amt) {
    const chip = el("span", "tp-fly-coin", `₹${fmtRs(amt)}`);
    const o = seatOriginPct[seatIdx] || seatOriginPct[2];
    chip.style.left = "50%";
    chip.style.top = "34%";
    felt.append(chip);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const dx = ((o.x - 50) * felt.clientWidth) / 100;
      const dy = ((o.y - 34) * felt.clientHeight) / 100;
      const anim = chip.animate([
        { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(1.18)`, opacity: 1 },
        { transform: `translate(-50%,-50%) translate(${dx * 0.45}px,${dy * 0.35 - 20}px) scale(1.1)`, opacity: 1, offset: 0.55 },
        { transform: "translate(-50%,-50%) scale(.75)", opacity: 0 }
      ], { duration: 420, easing: "ease-in-out" });
      anim.onfinish = () => chip.remove();
    } else {
      chip.remove();
    }
  }

  const seatEls = [];
  const meEls = {};
  const seatPosClasses = ["tp-seat-tl", "tp-seat-bl", "tp-seat-me", "tp-seat-br", "tp-seat-tr"];
  const myCardEls = [];
  const seeBtn = button("", () => {
    if (!activeHand || userSeen || mode === "Pot Blind") return;
    userSeen = true;
    seats[2].seen = true;
    seeBtn.hidden = true;
    revealMyCards();
    updateControls();
  });
  seeBtn.className = "tp-see-spr-btn";
  seeBtn.setAttribute("aria-label", tr("See"));
  seeBtn.append(mkTpImg("btn_see.png"));

  for (let i = 0; i < 5; i++) {
    const box = el("div", `tp-seat ${seatPosClasses[i]}`);
    const winCrown = mkTpImg("winner_banner.png", "tp-seat-win-crown");
    winCrown.hidden = true;

    if (i === 2) {
      const cardFan = el("div", "tp-my-cards");
      for (let c = 0; c < 3; c++) {
        const im = document.createElement("img");
        im.className = "tp-card-img";
        im.src = tpCardBackSvg;
        im.alt = tr("Hidden card");
        myCardEls.push(im);
        cardFan.append(im);
      }
      cardFan.append(seeBtn);
      const rankPill = el("div", "tp-rank-pill");
      rankPill.hidden = true;
      const chipTag = el("div", "tp-bet-chip tp-me-chip-top");
      chipTag.hidden = true;
      const cardRow = el("div", "tp-me-plate");
      const avWrap = el("div", "tp-me-av-wrap");
      const av = el("span", "avatar-sprite tp-seat-av");
      applyAvatar(av);
      avWrap.append(av);
      const info = el("div", "tp-me-info");
      const cashRow = el("div", "tp-me-cash-row");
      const coinIco = el("span", "tp-top-coin tp-mini-coin", "₹");
      const bal = el("strong", "tp-me-cash", fmtRs(getCash()));
      cashRow.append(coinIco, bal);
      const nm = el("small", "", profile?.name || tr("You"));
      info.append(cashRow, nm);
      cardRow.append(avWrap, info);
      box.append(winCrown, chipTag, cardFan, rankPill, cardRow);
      meEls.box = box;
      meEls.winCrown = winCrown;
      meEls.rankPill = rankPill;
      meEls.chipTag = chipTag;
      meEls.bal = bal;
      meEls.nm = nm;
    } else {
      const isRightSide = i >= 3;
      const avCol = el("div", "tp-opp-av-col");
      const avRing = el("div", "tp-opp-av-ring");
      const avSpr = el("span", "avatar-sprite tp-seat-av");
      const avImg = document.createElement("img");
      avImg.className = "tp-seat-av tp-seat-av-img";
      avImg.alt = "";
      avImg.hidden = true;
      const packedBadge = el("span", "tp-av-packed-tag", tr("Packed"));
      packedBadge.hidden = true;
      const dTag = mkTpImg("dealer_badge.png", "tp-d-spr");
      dTag.hidden = true;
      avRing.append(avSpr, avImg, packedBadge, dTag);
      const nameEl = el("div", "tp-opp-name");
      avCol.append(winCrown, avRing, nameEl);

      const cardsCol = el("div", "tp-opp-side-col");
      const actionTxt = el("div", "tp-opp-act");
      actionTxt.hidden = true;
      const cardsSprite = mkTpImg(isRightSide ? "opp_hidden_right.png" : "opp_hidden.png", "tp-opp-cards-spr");
      const betPill = el("div", "tp-bet-chip");
      betPill.hidden = true;
      cardsCol.append(actionTxt, cardsSprite, betPill);

      if (isRightSide) {
        box.append(cardsCol, avCol);
      } else {
        box.append(avCol, cardsCol);
      }
      seatEls[i] = { box, winCrown, avSpr, avImg, packedBadge, nameEl, actionTxt, betPill, cardsSprite, dTag, isRightSide };
    }
    felt.append(box);
  }

  // Bottom action buttons matching table_seen_cards.png
  const ctrlBar = el("div", "tp-ctrl-bar");
  const ctrlLeft = el("div", "tp-ctrl-grp");
  const ctrlRight = el("div", "tp-ctrl-grp");

  const packBtn = button("", () => playerAction("pack"));
  packBtn.className = "tp-act-spr tp-btn-pack-spr";
  packBtn.setAttribute("aria-label", tr("Pack"));
  packBtn.append(mkTpImg("btn_pack.png"));

  const showBtn = button("", () => playerAction("show"));
  showBtn.className = "tp-act-spr tp-btn-show-spr";
  const showLbl = el("span", "tp-show-lbl", tr("Side Show"));
  showBtn.append(mkTpImg("btn_side_show.png"), showLbl);

  const makeChaalBtn = (mult) => {
    const b = button("", () => playerAction("chaal", mult));
    b.className = "tp-act-spr tp-btn-chaal-spr";
    const bg = mkTpImg("btn_chaal_bg.png");
    const txt = el("span", "tp-chaal-txt");
    const topL = el("small", "", tr("Chaal"));
    const botL = el("b", "", fmtRs(boot * mult));
    txt.append(topL, botL);
    b.append(bg, txt);
    return { b, topL, botL };
  };
  const ch1 = makeChaalBtn(1);
  const ch2 = makeChaalBtn(2);
  ctrlLeft.append(packBtn, showBtn);
  ctrlRight.append(ch1.b, ch2.b);
  ctrlBar.append(ctrlLeft, ctrlRight);

  // Slide settings/menu drawer
  const sideMenu = el("div", "tp-side-menu");
  sideMenu.hidden = true;
  sideMenu.append(
    button(`≡ ${tr("Close Menu")}`, () => { sideMenu.hidden = true; }),
    button(`ⓘ ${tr("How to play")}`, () => {
      sideMenu.hidden = true;
      showSimplePopup(tr("How to play"), `${tr("Trail > Pure Seq > Sequence > Color > Pair > High Card.")} ${tr("Blind bets cost half of Seen bets.")}`);
    }),
    button(`⚙ ${tr("Sound & Music")}`, () => {
      sideMenu.hidden = true;
      openTpSettings();
    }),
    button(`⇄ ${tr("Switch table")}`, () => {
      sideMenu.hidden = true;
      clearAllTimers();
      initSeats();
      startHand();
    }),
    button(`↪ ${tr("Exit to lobby")}`, () => {
      sideMenu.hidden = true;
      requestExit(() => openTeenPattiLobby(isPractice ? "Practice" : mode));
    })
  );
  function openTableDrawer() {
    sideMenu.hidden = !sideMenu.hidden;
  }

  function showSimplePopup(title, bodyTxt) {
    const p = el("dialog", "ra-popup tp-notice-dlg");
    p.append(el("h2", "", title), el("p", "", bodyTxt), button(tr("Close"), () => p.close()));
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  function openTpSettings() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("Settings")), cx);
    const wrap = el("div", "ra-settings-body");
    for (const [lbl, ico, isOn, setFn] of [
      ["Sound", "🔊", () => soundVolume > 0, on => { soundVolume = on ? 45 : 0; store("codexmaster-sound", soundVolume); }],
      ["Music", "♫", () => musicVolume > 0, on => { musicVolume = on ? 60 : 0; store("codexmaster-music", musicVolume); syncMusic(); }]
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

  function requestExit(onConfirm) {
    if (!activeHand || myRoundSpent <= 0 || seats[2]?.packed || isPractice) {
      onConfirm();
      return;
    }
    const p = el("dialog", "tp-notice-modal");
    p.append(
      el("h2", "", tr("Notice")),
      el("p", "", tr("You will lost ₹{0}. Are you sure you want to leave the table?", fmtRs(myRoundSpent))),
      (() => {
        const row = el("div", "tp-notice-btns");
        const ref = button(tr("Refuse"), () => p.close());
        ref.className = "tp-btn-refuse";
        const agr = button(tr("Agree"), () => { p.close(); onConfirm(); });
        agr.className = "tp-btn-agree";
        row.append(ref, agr);
        return row;
      })()
    );
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  const vsOverlay = el("div", "tp-vs-overlay");
  vsOverlay.hidden = true;

  felt.append(feltSurface, dealerZone, watermark, bannerNote, vsOverlay);
  feltStage.append(felt);
  hubScreen.replaceChildren(topHud, feltStage, ctrlBar, sideMenu);
  hubScreen.hidden = false;

  function initSeats() {
    const picked = shuffle([...oppRoster]).slice(0, 4);
    seats = [0, 1, 2, 3, 4].map(idx => {
      if (idx === 2) {
        return { idx, name: profile?.name || tr("You"), isMe: true, cards: [], seen: false, packed: false, betShown: 0 };
      }
      const o = picked[idx > 2 ? idx - 1 : idx];
      return { idx, name: o.name, avImg: o.avImg, avIdx: o.avIdx, isMe: false, cards: [], seen: false, packed: false, betShown: 0 };
    });
    seats.forEach((s, i) => {
      if (s.isMe) return;
      const ui = seatEls[i];
      if (s.avImg) {
        ui.avImg.src = s.avImg;
        ui.avImg.hidden = false;
        ui.avSpr.hidden = true;
      } else {
        ui.avImg.hidden = true;
        ui.avSpr.hidden = false;
        applyAvatar(ui.avSpr, { avatarIndex: s.avIdx ?? 0 });
      }
      ui.nameEl.textContent = s.name;
    });
  }

  function revealMyCards() {
    if (!seats[2]?.cards?.length) return;
    seats[2].cards.forEach((c, idx) => {
      const im = myCardEls[idx];
      im.src = cardSvgPath(c.r, c.s);
      im.alt = `${rankNames[c.r]} of ${suitNames[c.s]}`;
    });
    const res = evalTpHand(seats[2].cards);
    meEls.rankPill.textContent = tr(res.label);
    meEls.rankPill.hidden = false;
  }

  function refreshTableUi() {
    potText.textContent = `₹ ${fmtRs(pot)}`;
    meEls.bal.textContent = fmtRs(getCash());
    seats.forEach((s, i) => {
      const activeTurn = activeHand && turnIdx === i && !s.packed;
      const isWinnerSeat = !activeHand && lastWinnerIdx === i;
      if (s.isMe) {
        meEls.box.classList.toggle("is-turn", activeTurn);
        meEls.box.classList.toggle("is-packed", s.packed);
        meEls.box.classList.toggle("is-winner-seat", isWinnerSeat);
        meEls.winCrown.hidden = !isWinnerSeat;
        meEls.chipTag.hidden = s.betShown <= 0;
        meEls.chipTag.textContent = `₹ ${fmtRs(s.betShown)}`;
        if (s.packed) {
          meEls.rankPill.textContent = tr("Packed");
          meEls.rankPill.hidden = false;
        }
      } else {
        const ui = seatEls[i];
        ui.box.classList.toggle("is-turn", activeTurn);
        ui.box.classList.toggle("is-packed", s.packed);
        ui.box.classList.toggle("is-winner-seat", isWinnerSeat);
        ui.winCrown.hidden = !isWinnerSeat;
        ui.dTag.hidden = dealerIdx !== i;
        ui.packedBadge.hidden = !s.packed;
        if (s.packed) {
          ui.cardsSprite.src = "games/crown_table/images/opp_packed.png";
        } else if (s.seen) {
          ui.cardsSprite.src = "games/crown_table/images/opp_seen.png";
        } else {
          ui.cardsSprite.src = ui.isRightSide ? "games/crown_table/images/opp_hidden_right.png" : "games/crown_table/images/opp_hidden.png";
        }
        ui.betPill.hidden = s.betShown <= 0;
        ui.betPill.textContent = `₹ ${fmtRs(s.betShown)}`;
      }
    });
  }

  function myBetUnit(mult = 1) {
    const raw = userSeen ? roundUnit : Math.max(boot, Math.round((roundUnit / 2) * 100) / 100);
    return Math.round(raw * mult * 100) / 100;
  }

  function activeSeats() {
    return seats.filter(s => !s.packed);
  }

  function updateControls() {
    const myTurn = activeHand && turnIdx === 2 && !seats[2].packed;
    const remCount = activeSeats().length;
    const b1 = myBetUnit(1);
    const b2 = myBetUnit(2);
    packBtn.disabled = !myTurn;
    ch1.b.disabled = !myTurn;
    ch2.b.disabled = !myTurn;
    showBtn.disabled = !myTurn || remCount > 2;
    showLbl.textContent = remCount <= 2 ? `${tr("Show")} ${fmtRs(b1)}` : tr("Side Show");
    ch1.topL.textContent = userSeen ? tr("Chaal") : tr("Blind");
    ch1.botL.textContent = fmtRs(b1);
    ch2.topL.textContent = userSeen ? tr("Chaal") : tr("Blind");
    ch2.botL.textContent = fmtRs(b2);
    seeBtn.hidden = !activeHand || userSeen || seats[2].packed || mode === "Pot Blind";
  }

  function nextActiveIndex(fromIdx) {
    for (let step = 1; step <= 5; step++) {
      const idx = (fromIdx + step) % 5;
      if (!seats[idx].packed) return idx;
    }
    return fromIdx;
  }

  function advanceTurn() {
    refreshTableUi();
    updateControls();
    const aliveList = activeSeats();
    if (aliveList.length <= 1) {
      finishHand(aliveList[0]?.idx ?? 2, false);
      return;
    }
    if (pot >= boot * 24) {
      finishHand(null, true);
      return;
    }
    turnIdx = nextActiveIndex(turnIdx);
    refreshTableUi();
    updateControls();
    if (turnIdx !== 2) {
      after(() => runOppTurn(turnIdx), 850 + Math.floor(Math.random() * 500));
    }
  }

  function runOppTurn(idx) {
    if (!activeHand || turnIdx !== idx) return;
    const s = seats[idx];
    const hand = evalTpHand(s.cards);
    const ui = seatEls[idx];
    if (!s.seen && mode !== "Pot Blind" && Math.random() < 0.45) {
      s.seen = true;
    }
    const rem = activeSeats().length;
    const stake = Math.round((s.seen ? roundUnit : Math.max(boot, roundUnit / 2)) * 100) / 100;
    if (rem === 2 && Math.random() < 0.34 && pot >= boot * 5) {
      pot = Math.round((pot + stake) * 100) / 100;
      s.betShown = stake;
      flyTpChip(idx, stake);
      playCoinDrop();
      ui.actionTxt.textContent = tr("Show");
      ui.actionTxt.hidden = false;
      finishHand(null, true);
      return;
    }
    const packChance = hand.cat <= 1 ? (pot > boot * 7 ? 0.42 : 0.18) : 0.05;
    if (rem > 2 && Math.random() < packChance) {
      s.packed = true;
      ui.actionTxt.hidden = true;
      advanceTurn();
      return;
    }
    const doubleUp = hand.cat >= 2 && Math.random() < 0.28;
    if (doubleUp) roundUnit = Math.min(boot * 8, Math.round(roundUnit * 2 * 100) / 100);
    const pay = Math.round((s.seen ? roundUnit : Math.max(boot, roundUnit / 2)) * 100) / 100;
    pot = Math.round((pot + pay) * 100) / 100;
    s.betShown = pay;
    flyTpChip(idx, pay);
    playCoinDrop();
    ui.actionTxt.textContent = s.seen ? tr("Chaal") : tr("Blind");
    ui.actionTxt.hidden = false;
    advanceTurn();
  }

  function playerAction(type, mult = 1) {
    if (!activeHand || turnIdx !== 2 || seats[2].packed) return;
    if (type === "pack") {
      seats[2].packed = true;
      seeBtn.hidden = true;
      advanceTurn();
      return;
    }
    const cost = myBetUnit(type === "show" ? 1 : mult);
    if (!isPractice && getCash() < cost) {
      openAddCashScreen(Math.ceil(cost), () => openTeenPattiTable({ mode, boot, minBuyin, isPractice }));
      return;
    }
    addCash(-cost);
    myRoundSpent = Math.round((myRoundSpent + cost) * 100) / 100;
    pot = Math.round((pot + cost) * 100) / 100;
    seats[2].betShown = cost;
    if (mult === 2) roundUnit = Math.min(boot * 8, Math.round(roundUnit * 2 * 100) / 100);
    flyTpChip(2, cost);
    playCoinDrop();
    if (type === "show") {
      finishHand(null, true);
    } else {
      advanceTurn();
    }
  }

  function finishHand(forcedWinnerIdx, isShowdown) {
    activeHand = false;
    seeBtn.hidden = true;
    updateControls();

    const contenders = activeSeats();
    let winner = contenders[0] || seats[2];
    if (forcedWinnerIdx !== null && seats[forcedWinnerIdx]) {
      winner = seats[forcedWinnerIdx];
    } else {
      for (const s of contenders) {
        if (compareHands(evalTpHand(s.cards), evalTpHand(winner.cards)) > 0) winner = s;
      }
    }
    lastWinnerIdx = winner.idx;

    if (isShowdown) {
      revealMyCards();
      const opp = contenders.find(s => !s.isMe) || seats.find(s => !s.isMe && s.cards.length);
      if (opp && !seats[2].packed) {
        const myEval = evalTpHand(seats[2].cards);
        const oppEval = evalTpHand(opp.cards);
        const userWon = winner.idx === 2;
        vsOverlay.replaceChildren();
        const cardSide = (s, ev, isWin) => {
          const d = el("div", "tp-vs-side");
          d.append(el("b", "", s.isMe ? tr("You") : s.name));
          const row = el("div", "tp-vs-cards");
          s.cards.forEach(c => {
            const im = document.createElement("img");
            im.src = cardSvgPath(c.r, c.s);
            row.append(im);
          });
          d.append(row, el("span", "tp-vs-cat", tr(ev.label)), el("em", isWin ? "is-win" : "is-lose", isWin ? tr("WIN") : tr("LOSE")));
          return d;
        };
        vsOverlay.append(cardSide(seats[2], myEval, userWon), el("strong", "tp-vs-bolt", "VS"), cardSide(opp, oppEval, !userWon));
        vsOverlay.hidden = false;
        after(() => { vsOverlay.hidden = true; }, 1900);
      }
    }

    const wonPot = pot;
    if (winner.idx === 2) {
      addCash(wonPot);
      playTone(880, soundVolume, 0.16);
      tickerSpan.textContent = `${profile?.name || tr("You")} winning ₹${fmtRs(wonPot)} in ${mode}`;
    } else {
      tickerSpan.textContent = `${winner.name} winning ₹${fmtRs(wonPot)} in ${mode}`;
    }
    pot = 0;
    refreshTableUi();

    after(() => {
      bannerNote.textContent = `${winner.isMe ? tr("You") : winner.name} won ₹${fmtRs(wonPot)} · Dealing next hand...`;
      bannerNote.hidden = false;
      after(() => {
        bannerNote.hidden = true;
        startHand();
      }, 1700);
    }, isShowdown ? 2100 : 1800);
  }

  function startHand() {
    clearAllTimers();
    vsOverlay.hidden = true;
    bannerNote.hidden = true;
    activeHand = true;
    lastWinnerIdx = -1;
    userSeen = false;
    myRoundSpent = 0;
    roundUnit = boot;
    pot = 0;
    dealerIdx = (dealerIdx + 1) % 5;
    deck = [];
    for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) deck.push({ r, s });
    deck = shuffle(deck);

    if (!isPractice && getCash() < boot) {
      addCash(Math.max(5, boot * 10));
    }

    seats.forEach((s, i) => {
      s.cards = deck.slice(i * 3, i * 3 + 3);
      s.seen = false;
      s.packed = false;
      s.betShown = boot;
      pot = Math.round((pot + boot) * 100) / 100;
      if (s.isMe) {
        addCash(-boot);
        myRoundSpent = boot;
      } else {
        seatEls[i].actionTxt.hidden = true;
      }
    });
    myCardEls.forEach(im => {
      im.src = tpCardBackSvg;
      im.alt = tr("Hidden card");
    });
    meEls.rankPill.hidden = true;
    seeBtn.hidden = mode === "Pot Blind";
    turnIdx = nextActiveIndex(dealerIdx);
    playCoinDrop();
    refreshTableUi();
    updateControls();
    if (turnIdx !== 2) {
      after(() => runOppTurn(turnIdx), 900);
    }
  }

  initSeats();
  startHand();
}

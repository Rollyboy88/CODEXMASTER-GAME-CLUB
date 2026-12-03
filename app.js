"use strict";

const baseGames = [
  ["Crown Table", "♛", "Cards", "#7c40ab", memory, ["♛","♜","♞","♟","♚","♝"]],
  ["Gem Shift", "💎", "Puzzle", "#326eb8", slide, "💎"],
  ["Track Signal", "🏎️", "Reflex", "#a64b41", timing, 16],
  ["Card Ladder", "♦", "Cards", "#952a66", order, ["A","2","3","4","5","6","7","8","9","10","J","Q","K"]],
  ["Neon Relay", "⚡", "Reflex", "#7846c8", timing, 12],
  ["Circuit Grid", "🔋", "Puzzle", "#23847e", lights, 5],
  ["Forest Pairs", "🍃", "Cards", "#377e53", memory, ["🍃","🍒","🍄","🌿","🌼","🌻"]],
  ["Star Sequence", "⭐", "Puzzle", "#a47930", order, ["1","2","3","4","5","6","7","8","9"]],
  ["Orbit Dock", "🪐", "Reflex", "#4b54b2", timing, 10],
  ["Ocean Shift", "🐚", "Puzzle", "#286d94", slide, "🐚"],
  ["Rune Grid", "✦", "Puzzle", "#973f89", lights, 8],
  ["Sky Pairs", "☁️", "Cards", "#3c70a3", memory, ["☁️","🌙","⭐","🌈","☀️","⚡"]],
];
const extraGames = [
  ["Avatar", "🎭", "Adventure", "#1d4ed8", memory, ["🎭","🌳","✨","💧","🌙","🔥"], 12],
  ["Mines", "💣", "Puzzle", "#0f766e", minesPlay, 3, 13],
  ["Gorus", "𓂀", "Casino", "#b45309", order, ["𓂀","☀","🏺","🐍","👑","⚖","🗝","💎"], 14],
  ["Aviator", "✈", "Reflex", "#b91c1c", timing, 14, 15],
  ["Car Roulette", "🏎", "Casino", "#2563eb", timing, 12, 16],
  ["Andar Bahar", "🂡", "Cards", "#9333ea", rankDuel, null, 17],
  ["7 Up Down", "🎲", "Dice", "#d97706", memory, ["⚀","⚁","⚂","⚃","⚄","⚅"], 18],
  ["Jhandi Munda", "🏴", "Dice", "#7c3aed", memory, ["♛","🏴","♠","♥","♣","♦"], 19],
  ["Ludo Royale", "♟", "Board", "#0284c7", slide, "🎲", 20],
  ["Point Rummy", "🃏", "Cards", "#15803d", order, ["2","3","4","5","6","7","8","9","10","J","Q","K","A"], 21],
  ["Roulette VIP", "🎡", "Casino", "#991b1b", timing, 15, 22],
  ["Blackjack 21", "🂱", "Cards", "#4338ca", memory, ["A♠","K♥","Q♦","J♣","10","21"], 23],
  ["Plinko", "🟣", "Arcade", "#c2410c", lights, 6, 24],
  ["Color King", "🔮", "Puzzle", "#7e22ce", lights, 7, 25],
  ["Sic Bo", "🎲", "Dice", "#b91c1c", order, ["1","2","3","4","5","6","7","8"], 26],
  ["Baccarat", "🎴", "Cards", "#1e40af", order, ["1","2","3","4","5","6","7","8","9"], 27],
  ["Spin Wheel", "🎡", "Reflex", "#047857", timing, 18, 28],
  ["Fish Hunter", "🐠", "Arcade", "#0369a1", timing, 14, 29],
  ["Mega Slots", "🎰", "Slots", "#b45309", memory, ["7️⃣","🍒","🔔","💎","★","⚡"], 30],
  ["Bingo Bash", "🎱", "Numbers", "#6d28d9", order, ["10","20","30","40","50","60","70","80","90"], 31],
  ["Tower Rush", "🏰", "Puzzle", "#a16207", slide, "🏰", 32],
  ["Penalty Kick", "⚽", "Sports", "#0d9488", timing, 11, 33],
  ["Horse Derby", "🐎", "Racing", "#ca8a04", timing, 13, 34],
  ["Viking Gold", "🪓", "Adventure", "#1d4ed8", memory, ["🪓","🛡","⚔","👑","🪙","🔥"], 35],
  ["Keno Blast", "🟣", "Lottery", "#7e22ce", order, ["7","14","21","28","35","42","49","56"], 36],
  ["Coin Flip", "🪙", "Luck", "#c2410c", timing, 10, 37],
  ["Crash Rocket", "🚀", "Reflex", "#4f46e5", timing, 17, 38],
  ["Tiger Temple", "🐅", "Puzzle", "#15803d", lights, 9, 39],
  ["Dragon Pearl", "🐉", "Cards", "#059669", memory, ["🐉","🔮","💎","🐚","🔥","⭐"], 40],
  ["Safari Loot", "🦁", "Adventure", "#a16207", slide, "🦁", 41],
  ["Fruit Fiesta", "🍒", "Arcade", "#be123c", memory, ["🍒","🍉","🍍","🔔","🍇","🍓"], 42],
  ["Pharaoh Vault", "🏺", "Puzzle", "#b45309", lights, 10, 43],
  ["Ninja Blade", "⚔", "Reflex", "#991b1b", timing, 16, 44],
  ["Pool 8-Ball", "🎱", "Sports", "#166534", order, ["1","2","3","4","5","6","7","8"], 45],
  ["Cricket Clash", "🏏", "Sports", "#0284c7", timing, 15, 46],
  ["Cyber Vault", "🔐", "Puzzle", "#0f766e", minesPlay, 4, 47],
  ["Limbo Jet", "🛩", "Reflex", "#1d4ed8", timing, 19, 48],
];
const themes = [...baseGames, ...extraGames];
const [featured] = themes;
const dragonTiger = ["Dragon Tiger", "🐉 🐅", "Cards", "#25768a", rankDuel, null, 0];
const chickenRoad = ["Chicken Road", "🐔", "Arcade", "#16a34a", timing, 12];
themes.splice(1, 0, dragonTiger, chickenRoad);
const challengeCount = themes.length;
const get = selector => document.querySelector(selector);
const tiles = get("#tiles");
const dialog = get("#dialog");
const splash = get("#splash");
const drawer = get("#more-drawer");
const board = get("#board");
const controls = get("#controls");
const status = get("#status");
const search = get("#search");

let cleanup = () => {};
function stored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}

function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

let activeAccount = stored("codexmaster-active-account", null);
let loggedIn = stored("codexmaster-logged-in", false) === true;
const savedPhones = stored("codexmaster-phone-profiles", {});
const phoneAccount = () => typeof activeAccount === "string" && activeAccount.startsWith("phone-");
const isValidAccount = account => account === "guest" || account === "main" || (typeof account === "string" && account.startsWith("phone-") && Object.hasOwn(savedPhones, account));
const defaultName = () => activeAccount === "guest" ? "Local Guest" : phoneAccount() ? "Mobile Player" : "Player Codex";
let sortOrder = stored("codexmaster-sort", "featured");
let customOrder = stored("codexmaster-custom-order", []);
let smoothScroll = stored("codexmaster-smooth-scroll", true);
const recordsKey = () => phoneAccount() ? "codexmaster-records-" + activeAccount : activeAccount === "guest" ? "codexmaster-guest-records" : "codexmaster-arcade-records";
const vaultKey = () => phoneAccount() ? "codexmaster-vault-" + activeAccount : activeAccount === "guest" ? "codexmaster-guest-vault" : "codexmaster-arcade-vault";
const walletKey = () => phoneAccount() ? "codexmaster-wallet-" + activeAccount : activeAccount === "guest" ? "codexmaster-guest-wallet" : "codexmaster-arcade-wallet";
let records = {};
let vaultPoints = 0;

function defaultWallet() {
  return {
    cash: 10,
    deposit: 0,
    bonus: 0,
    bonusCash: 0,
    referCash: 0,
    invites: 0,
    xp: 0,
    depositHistory: [],
    withdrawHistory: [],
    kyc: null,
    dailyLastClaim: 0,
    dailyStreak: 0,
    gullakStartedAt: Date.now(),
    newcomerClaimed: [false, false, false, false],
    freeTaskDone: { invite: false, withdraw: false, winAmount: 0 },
    freeClaimed: false,
    spinsLeft: 1,
    spinEarned: 70,
    vipClaimed: { daily: 0, weekly: 0, monthly: 0 },
    redeemedCodes: [],
    ideaRewarded: false,
    emails: [
      { id: 1, title: "Welcome Bonus ₹10", body: "Your new account has been credited with ₹10 starting balance.", bonus: 0, read: false },
      { id: 2, title: "VIP & Cashback Ready", body: "Try Dragon Tiger, Jackpot 3Patti, and 7-Daily Rewards to earn more.", bonus: 2, read: false },
    ],
  };
}
let wallet = defaultWallet();
function loadWallet() {
  const saved = stored(walletKey(), null);
  wallet = saved && typeof saved === "object" ? { ...defaultWallet(), ...saved } : defaultWallet();
  if (!wallet.freeTaskDone) wallet.freeTaskDone = { invite: false, withdraw: false, winAmount: 0 };
  if (!Array.isArray(wallet.newcomerClaimed) || wallet.newcomerClaimed.length < 4) wallet.newcomerClaimed = [false, false, false, false];
  if (!wallet.vipClaimed) wallet.vipClaimed = { daily: 0, weekly: 0, monthly: 0 };
  if (!Array.isArray(wallet.redeemedCodes)) wallet.redeemedCodes = [];
  if (!Array.isArray(wallet.emails)) wallet.emails = defaultWallet().emails;
}
function saveWallet() {
  store(walletKey(), wallet);
}

const profileKey = () => phoneAccount() ? "codexmaster-player-" + activeAccount : activeAccount === "guest" ? "codexmaster-guest" : "codexmaster-player";
let profile;
function loadProfile() {
  profile = stored(profileKey(), null);
  if (profile && typeof profile.name === "string" && /^CX-[0-9A-F]{8}$/.test(profile.id)) {
    if (!Number.isInteger(profile.avatarIndex)) profile.avatarIndex = 0;
    return;
  }
  const id = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).toUpperCase().padStart(8, "0");
  profile = { name: defaultName(), id: "CX-" + id, avatarIndex: 0, photo: "" };
  saveProfile();
}

function saveProfile() {
  store(profileKey(), profile);
}

function applyAvatar(nodeEl, prof = profile) {
  if (!nodeEl) return;
  if (prof?.photo) {
    nodeEl.classList.add("custom");
    nodeEl.style.backgroundImage = `url(${prof.photo})`;
    nodeEl.style.removeProperty("--av-x");
    nodeEl.style.removeProperty("--av-y");
  } else {
    nodeEl.classList.remove("custom");
    nodeEl.style.backgroundImage = "";
    const idx = Math.max(0, Math.min(11, prof?.avatarIndex ?? 0));
    nodeEl.style.setProperty("--av-x", ((idx % 4) * 100 / 3) + "%");
    nodeEl.style.setProperty("--av-y", (Math.floor(idx / 4) * 50) + "%");
  }
  nodeEl.textContent = "";
}

function renderProfile() {
  if (!profile) return;
  get("#profile-name").textContent = ["Player Codex", "Local Guest", "Mobile Player"].includes(profile.name) ? tr(profile.name) : profile.name;
  get("#profile-id").textContent = tr("ID {0}", profile.id);
  applyAvatar(get("#profile-avatar"));
  renderPoints();
}

const pointsPerChallenge = 100;
const challengesPerBonus = 5;
const pointsPerBonus = 25;

function progressTotals() {
  const completed = Object.keys(records).length;
  const bonus = Math.floor(completed / challengesPerBonus) * pointsPerBonus;
  return { completed, bonus, total: completed * pointsPerChallenge + bonus };
}

function totalRs() {
  return Math.max(0, Math.round((wallet.cash + progressTotals().total - vaultBalance()) * 100) / 100);
}

function renderPoints() {
  const balance = tr("Rs {0}", totalRs().toLocaleString());
  get("#arcade-points").textContent = balance;
  const arenaBalance = get("#dt-wallet-balance");
  if (arenaBalance) arenaBalance.textContent = balance;
}

function vaultBalance() {
  return Number.isSafeInteger(vaultPoints) && vaultPoints > 0
    ? Math.min(vaultPoints, Math.max(0, wallet.cash + progressTotals().total)) : 0;
}

function el(tag, className, text = "") {
  const item = node(tag, text);
  if (className) item.className = className;
  return item;
}

function node(tag, label) {
  const item = document.createElement(tag);
  item.textContent = label;
  return item;
}
function button(label, action, primary = false) {
  const item = node("button", label);
  item.type = "button";
  if (primary) item.className = "primary";
  item.addEventListener("click", action);
  return item;
}
function levelRandom(art, level) {
  let seed = (art + 1) * 10007 + level * 67303;
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function shuffle(values, random = Math.random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function orderedThemes() {
  const games = [...themes];
  if (sortOrder === "name") games.sort(([a], [b]) => gameName(a).localeCompare(gameName(b), language, { numeric: true }));
  if (sortOrder === "unfinished") games.sort(([a], [b]) => Number(Object.hasOwn(records, a)) - Number(Object.hasOwn(records, b)));
  if (sortOrder === "custom") {
    const first = new Map(customOrder.map((name, index) => [name, index]));
    games.sort(([a], [b]) => (first.get(a) ?? themes.length) - (first.get(b) ?? themes.length));
  }
  return games;
}

function decorateTile(tile, theme) {
  const [,,,color,,, art = baseGames.indexOf(theme)] = theme;
  if (theme === dragonTiger) {
    tile.className = "tile duel-tile";
  } else if (theme === chickenRoad) {
    tile.className = "tile chicken-tile";
  } else if (art >= 12 && art < 32) {
    const idx = art - 12;
    tile.className = "tile pack2";
    tile.style.setProperty("--art-x", (idx % 5) * 25 + "%");
    tile.style.setProperty("--art-y", Math.floor(idx / 5) * 100 / 3 + "%");
  } else if (art >= 32) {
    const idx = art - 32;
    tile.className = "tile pack3";
    tile.style.setProperty("--art-x", (idx % 5) * 25 + "%");
    tile.style.setProperty("--art-y", Math.floor(idx / 5) * 100 / 3 + "%");
  } else {
    tile.className = "tile";
    tile.style.setProperty("--art-x", (art % 4) * 100 / 3 + "%");
    tile.style.setProperty("--art-y", Math.floor(art / 4) * 50 + "%");
  }
  tile.style.setProperty("--tone", color);
}

function render() {
  const query = search.value.trim().toLowerCase();
  const matching = orderedThemes().filter(([name]) => name.toLowerCase().includes(query) || gameName(name).toLowerCase().includes(query));
  tiles.replaceChildren(...matching.map(theme => {
    const [name, icon, type] = theme;
    const tile = button("", () => openGame(theme));
    decorateTile(tile, theme);
    const artwork = node("span", icon);
    artwork.setAttribute("aria-hidden", "true");
    tile.append(artwork, node("strong", gameName(name)), node("small", tr(type)));
    return tile;
  }));
  if (!matching.length) tiles.append(node("p", tr("No matching games.")));
  tiles.scrollLeft = 0;
  updateShelfArrows();
}

const previous = get("#previous");
const next = get("#next");

function updateShelfArrows() {
  const end = Math.max(0, tiles.scrollWidth - tiles.clientWidth);
  previous.disabled = tiles.scrollLeft <= 1;
  next.disabled = tiles.scrollLeft >= end - 1;
}

function moveShelf(direction) {
  const reducedMotion = !smoothScroll || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  tiles.scrollBy({ left: tiles.clientWidth * direction, behavior: reducedMotion ? "instant" : "smooth" });
}

previous.onclick = () => moveShelf(-1);
next.onclick = () => moveShelf(1);
tiles.addEventListener("scroll", updateShelfArrows, { passive: true });
window.addEventListener("resize", updateShelfArrows);
search.oninput = render;

function reset() {
  cleanup();
  cleanup = () => {};
  board.className = "";
  board.replaceChildren();
  controls.replaceChildren();
  get("#instructions").textContent = "";
  status.textContent = "";
}
function openGame(theme) {
  if (theme === featured) {
    openTeenPattiLobby();
    return;
  }
  if (theme === dragonTiger) {
    openDragonTigerArena();
    return;
  }
  if (theme[0] === "Aviator") {
    openAviator();
    return;
  }
  if (theme[0] === "Mines") {
    openMinesArena();
    return;
  }
  if (theme[0] === "Car Roulette") {
    openCarRouletteArena();
    return;
  }
  if (theme[0] === "Chicken Road") {
    openChickenRoadArena();
    return;
  }
  if (theme[0] === "Andar Bahar") {
    openAndarBaharArena();
    return;
  }
  if (theme[0] === "Ludo Royale") {
    openLudoBetLobby();
    return;
  }
  inGameMusic = true;
  syncMusic();
  if (!dialog.open) dialog.showModal();
  reset();
  const [name,,,, play, variant, art, level = 1] = theme;
  get("#title").textContent = gameName(name);
  controls.append(button(tr("Restart"), () => openGame(theme)));
  play(variant, (score, unit) => {
    const best = Math.min(score, records[name]?.score ?? Infinity);
    records[name] = { score: best, unit };
    wallet.freeTaskDone.winAmount = Math.min(50, (wallet.freeTaskDone.winAmount || 0) + 25);
    if (wallet.bonus > 0) {
      const converted = Math.min(wallet.bonus, Math.max(1, Math.round(wallet.bonus * 0.1)));
      wallet.bonus = Math.max(0, wallet.bonus - converted);
      wallet.bonusCash += converted;
    }
    saveWallet();
    renderPoints();
    try { localStorage.setItem(recordsKey(), JSON.stringify(records)); } catch {}
    status.textContent = tr("Complete · {0} {1} · best {2}", score, tr(unit), best);
  }, level, level === 1 ? Math.random : levelRandom(art, level));
}
const featureModal = get("#feature-modal");
const hubScreen = get("#hub-screen");
let hubBackHandler = null;
let hubCleanup = () => {};
let countdownTimer = null;

function stopCountdown() {
  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
}
featureModal.addEventListener("close", stopCountdown);

function closeHubScreen() {
  stopCountdown();
  hubCleanup();
  hubCleanup = () => {};
  inGameMusic = false;
  if (typeof hubBackHandler === "function") {
    const next = hubBackHandler;
    hubBackHandler = null;
    next();
    syncMusic();
    return;
  }
  hubScreen.hidden = true;
  hubScreen.replaceChildren();
  syncMusic();
}

window.closeArcadeGame = () => {
  if (drawer.open) { drawer.close(); return true; }
  if (splash.open) return true;
  if (featureModal.open) { featureModal.close(); return true; }
  if (!hubScreen.hidden) { closeHubScreen(); return true; }
  if (!dialog.open) return false;
  reset();
  dialog.close();
  return true;
};
get("#close").onclick = window.closeArcadeGame;
dialog.addEventListener("close", () => {
  if (!dialog.open) {
    reset();
    inGameMusic = false;
    syncMusic();
  }
});
get("#featured-play").onclick = () => openTeenPattiLobby();
const featuredHeroEl = get(".featured");
if (featuredHeroEl) {
  featuredHeroEl.style.cursor = "pointer";
  featuredHeroEl.onclick = event => {
    if (!event.target.closest("button")) openTeenPattiLobby();
  };
}
function showRecords() {
  reset();
  get("#title").textContent = tr("Personal Records");
  Object.entries(records).forEach(([name, result]) => board.append(node("p", gameName(name) + " · " + result.score + " " + tr(result.unit))));
  if (!board.children.length) board.append(node("p", tr("Complete a game to set your first record.")));
  if (!dialog.open) dialog.showModal();
}

function showEarnPoints() {
  const nextGame = themes.find(([name]) => !Object.hasOwn(records, name));
  reset();
  get("#title").textContent = tr("Earn Rs");
  board.append(node("p", tr("Earn Rs {0} the first time you complete each challenge.", pointsPerChallenge)));
  if (nextGame) controls.append(button(tr("Play {0}", gameName(nextGame[0])), () => openGame(nextGame), true));
  else board.append(node("p", tr("You have completed every challenge.")));
  if (!dialog.open) dialog.showModal();
}

function formatDuration(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function openPromoModal(buildContent, extraClass = "") {
  stopCountdown();
  if (drawer.open) drawer.close();
  if (dialog.open) { reset(); dialog.close(); }
  const card = el("div", ("promo-card " + extraClass).trim());
  const closeBtn = button("✕", () => featureModal.close());
  closeBtn.className = "promo-close";
  closeBtn.setAttribute("aria-label", tr("Close"));
  card.append(closeBtn);
  buildContent(card);
  featureModal.replaceChildren(card);
  if (!featureModal.open) featureModal.showModal();
}

function openBonusModal() {
  openPromoModal(card => {
    const statusLine = el("p", "promo-status");
    const badge = el("div", "promo-badge", tr("BONUS"));
    const lead = el("p", "promo-lead", tr("When you lose the game, the bonus will be converted into cash at 10% of the lost amount"));
    const stage = el("div", "bonus-stage");
    const left = el("div", "bonus-pedestal");
    const bonusAmt = el("div", "bonus-amount", `₹${wallet.bonus}`);
    left.append(el("div", "bonus-icon", "🏺"), el("strong", "", tr("Bonus")), bonusAmt);
    const right = el("div", "bonus-pedestal");
    const cashAmt = el("div", "bonus-amount", `₹${wallet.bonusCash}`);
    const collectBtn = button(tr("COLLECT"), () => {
      if (wallet.bonusCash <= 0) {
        statusLine.textContent = tr("No bonus cash ready to collect yet.");
        return;
      }
      const collected = wallet.bonusCash;
      wallet.cash += collected;
      wallet.bonusCash = 0;
      saveWallet();
      renderPoints();
      cashAmt.textContent = "₹0";
      statusLine.textContent = tr("Collected ₹{0} into your cash balance!", collected);
    });
    collectBtn.className = "btn-green";
    right.append(el("div", "bonus-icon", "🪙"), el("strong", "", tr("Cash")), cashAmt, collectBtn);
    stage.append(left, el("div", "bonus-arrow", "»"), right);
    card.append(badge, lead, stage, statusLine);
  });
}

function openCashbackModal() {
  openPromoModal(card => {
    card.append(
      el("div", "promo-badge", tr("SUPER CASH BACK")),
      el("div", "cashback-pill", tr("Get 200%")),
      el("div", "bonus-icon", "🧰"),
      (() => {
        const box = el("div", "cashback-box");
        for (const [label, value] of [[tr("Cash"), "₹500"], [tr("Task Cashback"), "₹1000"], [tr("Total Get"), "₹1500"]]) {
          const col = el("div", "");
          col.append(el("small", "", label), el("strong", "", value));
          box.append(col);
        }
        return box;
      })(),
      (() => {
        const btn = button(tr("Add Cash ₹500"), () => { featureModal.close(); openAddCashScreen(500); });
        btn.className = "btn-green";
        return btn;
      })(),
      (() => {
        const other = button(tr("Other Amount>>"), () => { featureModal.close(); openAddCashScreen(100); });
        other.className = "link-ghost";
        return other;
      })()
    );
  });
}

function openFreeBonusModal() {
  openPromoModal(card => {
    const statusLine = el("p", "promo-status");
    const inviteDone = wallet.freeTaskDone.invite || wallet.invites > 0 ? 1 : 0;
    const withdrawDone = wallet.freeTaskDone.withdraw || wallet.withdrawHistory.length > 0 ? 1 : 0;
    const winAmt = Math.min(50, wallet.freeTaskDone.winAmount || 0);
    const list = el("div", "task-list");
    const tasks = [
      [tr("Successfully invite 1 player to register for the game ({0}/1)", inviteDone), () => { featureModal.close(); openReferScreen("earn"); }],
      [tr("Make a withdrawal in Refer&Earn ({0}/1)", withdrawDone), () => { featureModal.close(); openReferScreen("cash"); }],
      [tr("Win 50 rupees at Dragon Tiger / Arcade ({0}/50)", winAmt), () => { featureModal.close(); openGame(dragonTiger); }],
    ];
    for (const [label, action] of tasks) {
      const row = el("div", "task-row");
      const go = button(tr("Go"), action);
      go.className = "btn-green";
      row.append(el("span", "", label), go);
      list.append(row);
    }
    const claimBtn = button(wallet.freeClaimed ? tr("Claimed ₹100") : tr("Claim ₹100"), () => {
      if (wallet.freeClaimed) return;
      if (!inviteDone || !withdrawDone || winAmt < 50) {
        statusLine.textContent = tr("Complete all 3 tasks first to claim ₹100.");
        return;
      }
      wallet.freeClaimed = true;
      wallet.cash += 100;
      saveWallet();
      renderPoints();
      claimBtn.disabled = true;
      claimBtn.textContent = tr("Claimed ₹100");
      statusLine.textContent = tr("₹100 free bonus added to your balance!");
    });
    claimBtn.className = "btn-green";
    if (wallet.freeClaimed) claimBtn.disabled = true;
    card.append(
      el("div", "promo-badge", tr("FREE BONUS")),
      el("p", "promo-lead", tr("Get a free bonus if you complete all the tasks · ₹100")),
      list,
      claimBtn,
      statusLine
    );
  });
}

function openDailyRewardsModal() {
  openPromoModal(card => {
    const statusLine = el("p", "promo-status");
    const rewards = [5, 8, 10, 12, 15, 20, 25];
    const dayMs = 24 * 60 * 60 * 1000;
    const reels = [el("div", "daily-reel", "?"), el("div", "daily-reel", "?"), el("div", "daily-reel", "?")];
    const reelsWrap = el("div", "daily-reels");
    reelsWrap.append(...reels);
    const actionWrap = el("div", "");
    function refreshDaily() {
      const remaining = (wallet.dailyLastClaim + dayMs) - Date.now();
      if (remaining > 0) {
        const timer = el("div", "daily-timer", `${tr("Get next time")} ${formatDuration(remaining)}`);
        actionWrap.replaceChildren(timer);
      } else {
        const spinBtn = button(tr("Claim Daily Reward"), () => {
          const reward = rewards[wallet.dailyStreak % rewards.length];
          wallet.dailyLastClaim = Date.now();
          wallet.dailyStreak += 1;
          wallet.cash += reward;
          saveWallet();
          renderPoints();
          reels.forEach(r => { r.textContent = `₹${reward}`; });
          statusLine.textContent = tr("Day {0} reward: ₹{1} added!", ((wallet.dailyStreak - 1) % 7) + 1, reward);
          refreshDaily();
        });
        spinBtn.className = "btn-green";
        actionWrap.replaceChildren(spinBtn);
      }
    }
    refreshDaily();
    countdownTimer = setInterval(refreshDaily, 1000);
    card.append(
      el("div", "promo-badge", tr("7 Daily Rewards")),
      reelsWrap,
      actionWrap,
      statusLine
    );
  }, "daily-marquee");
}

function openNewcomerModal() {
  openPromoModal(card => {
    const statusLine = el("p", "promo-status");
    const grid = el("div", "chest-grid");
    const prizes = [15, 10, 20, 25];
    prizes.forEach((amt, idx) => {
      const box = el("div", "chest-card");
      const claimed = wallet.newcomerClaimed[idx];
      const icon = el("span", "", claimed ? "🪙" : "🧰");
      const btn = button(claimed ? `₹${amt}` : idx === 1 || idx === 0 ? tr("Claim") : "?", () => {
        if (wallet.newcomerClaimed[idx]) return;
        if (idx > 0 && !wallet.newcomerClaimed[idx - 1]) {
          statusLine.textContent = tr("Claim the previous treasure chest first.");
          return;
        }
        wallet.newcomerClaimed[idx] = true;
        wallet.cash += amt;
        wallet.referCash += amt;
        saveWallet();
        renderPoints();
        btn.textContent = `₹${amt}`;
        btn.disabled = true;
        icon.textContent = "🪙";
        statusLine.textContent = tr("Claimed ₹{0} newcomer reward!", amt);
      });
      btn.className = claimed ? "" : "btn-green";
      btn.disabled = claimed;
      box.append(icon, btn);
      grid.append(box);
    });
    const shareBtn = button(tr("Share To WhatsApp"), () => {
      wallet.freeTaskDone.invite = true;
      wallet.invites += 1;
      saveWallet();
      statusLine.textContent = tr("Invite shared! Referral progress updated.");
    });
    shareBtn.className = "btn-green";
    card.append(
      el("div", "promo-badge", tr("Newcomer Rewards")),
      el("p", "promo-lead", tr("Open the four treasure chests to collect rewards up to ₹70.")),
      grid,
      shareBtn,
      statusLine
    );
  });
}

function openHubSheet(title, backFn, buildBody, rightControl = null) {
  stopCountdown();
  hubCleanup();
  hubCleanup = () => {};
  if (drawer.open) drawer.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = backFn;
  hubScreen.className = "hub-sheet";
  const bar = el("div", "hub-bar");
  const backBtn = button("❮", closeHubScreen);
  backBtn.className = "hub-back";
  backBtn.setAttribute("aria-label", tr("Back"));
  const left = el("div", "hub-bar-left");
  left.append(backBtn, el("strong", "", title));
  const right = el("div", "hub-bar-right");
  if (rightControl) right.append(rightControl);
  bar.append(left, right);
  const body = el("div", "hub-body");
  buildBody(body);
  hubScreen.replaceChildren(bar, body);
  hubScreen.hidden = false;
}

function openAddCashScreen(preselect = 500, backFn = null) {
  const tiers = [
    [11, 0], [30, 0], [50, 0], [100, 5], [300, 15], [500, 20],
    [1000, 25], [3000, 30], [5000, 35], [10000, 35], [20000, 35]
  ];
  const methods = [["UPI-VIP", "+20% Extra"], ["UPI-PA", ""], ["UPI-RA", ""], ["UPI-GL", ""], ["UPI-SE", ""], ["UPI-CS", ""]];
  let selectedAmt = preselect;
  let selectedBonusPct = tiers.find(([a]) => a === preselect)?.[1] ?? 20;
  let selectedMethod = "UPI-VIP";

  const histBtn = button(tr("History"), () => openDepositHistoryScreen(() => openAddCashScreen(selectedAmt, backFn)));
  histBtn.className = "hub-pill";

  openHubSheet(tr("Add Cash"), backFn, body => {
    const statusLine = el("p", "hub-status");
    const banner = el("div", "sheet-banner");
    const totalEl = el("strong", "", "");
    const cashEl = el("strong", "", "");
    const bonusEl = el("strong", "", "");
    const cta = button("", () => {
      const bonusAmt = Math.round((selectedAmt * selectedBonusPct) / 100);
      const orderId = String(Date.now()).slice(-9);
      wallet.cash += selectedAmt;
      wallet.deposit += selectedAmt;
      wallet.bonus += bonusAmt;
      wallet.depositHistory.unshift({ id: orderId, amount: selectedAmt, bonus: bonusAmt, method: selectedMethod, date: new Date().toLocaleString(), status: "Completed" });
      saveWallet();
      renderPoints();
      statusLine.textContent = tr("Added Rs {0} (+₹{1} bonus) via {2}. Order #{3}", selectedAmt, bonusAmt, selectedMethod, orderId);
    });
    cta.className = "btn-blue sheet-cta";

    function syncSummary() {
      const bonusAmt = Math.round((selectedAmt * selectedBonusPct) / 100);
      totalEl.textContent = `₹${selectedAmt + bonusAmt}`;
      cashEl.textContent = `₹${selectedAmt}`;
      bonusEl.textContent = `₹${bonusAmt}`;
      cta.textContent = tr("Add Cash ₹{0}", selectedAmt);
    }

    for (const [label, strong] of [[tr("TOTAL GET"), totalEl], [tr("CASH"), cashEl], [tr("BONUS"), bonusEl]]) {
      const col = el("div", "");
      col.append(el("small", "", label), strong);
      banner.append(col);
    }

    const amtCard = el("div", "sheet-card");
    const amtGrid = el("div", "amount-grid");
    const amtButtons = tiers.map(([amt, pct]) => {
      const chip = button("", () => {
        selectedAmt = amt;
        selectedBonusPct = pct;
        amtButtons.forEach(b => b.classList.toggle("active", b === chip));
        syncSummary();
      });
      chip.className = amt === selectedAmt ? "amount-chip active" : "amount-chip";
      if (pct > 0) chip.append(el("small", "", tr("Bonus {0}%", pct)));
      chip.append(el("span", "", `₹${amt}`));
      return chip;
    });
    amtGrid.append(...amtButtons);
    amtCard.append(el("strong", "", tr("Select payment amount")), amtGrid);

    const methodCard = el("div", "sheet-card");
    const methodGrid = el("div", "amount-grid");
    const methodButtons = methods.map(([name, tag]) => {
      const chip = button("", () => {
        selectedMethod = name;
        methodButtons.forEach(b => b.classList.toggle("active", b === chip));
      });
      chip.className = name === selectedMethod ? "amount-chip active" : "amount-chip";
      if (tag) chip.append(el("small", "", tag));
      chip.append(el("span", "", name));
      return chip;
    });
    methodGrid.append(...methodButtons);
    methodCard.append(el("strong", "", tr("Select payment method")), methodGrid);

    syncSummary();
    body.append(banner, amtCard, methodCard, cta, statusLine);
  }, histBtn);
}

function openHistoryScreen(title, notice, compTitle, compLabels, items, emptyText, backFn) {
  openHubSheet(`${title} (${tr("ID {0}", profile?.id || "LOCAL")})`, backFn, body => {
    const comp = el("div", "comp-bar");
    const steps = el("div", "comp-steps");
    for (const [t, v] of compLabels) {
      const d = el("div", "");
      d.append(el("strong", "", t), el("div", "", v));
      steps.append(d);
    }
    comp.append(el("strong", "", compTitle), steps);
    body.append(el("p", "sheet-note", notice), comp);
    if (!items.length) {
      body.append(el("div", "sheet-card", emptyText));
      return;
    }
    for (const item of items) {
      const row = el("div", "history-row");
      row.append(
        el("div", "", `₹${item.amount} · ${item.method || "KYC"}`),
        el("small", "", `${tr("Order ID")} ${item.id} · ${item.date}`),
        el("strong", "", item.status)
      );
      body.append(row);
    }
  });
}

function openDepositHistoryScreen(backFn) {
  openHistoryScreen(
    tr("Deposit History"),
    tr("Deposits are usually credited within minutes."),
    tr("Deposit Delay Compensation"),
    [["0-60min", tr("No compensation")], ["1-12h", "+₹50"], ["12-24h", "+₹100"], ["1d+", "+₹200"]],
    wallet.depositHistory,
    tr("No deposit records yet."),
    backFn
  );
}

function openWithdrawHistoryScreen(backFn) {
  openHistoryScreen(
    tr("Withdraw History"),
    tr("Withdrawals are usually processed within minutes."),
    tr("Withdraw Delay Compensation"),
    [["0-60min", tr("No compensation")], ["1-12h", "+₹4"], ["12-24h", "+1%"], ["1d+", "+3%"]],
    wallet.withdrawHistory,
    tr("No withdrawal records yet."),
    backFn
  );
}

function openVerifyKycScreen(backFn) {
  openHubSheet(tr("VERIFY KYC"), backFn, body => {
    const statusLine = el("p", "hub-status");
    const form = el("form", "kyc-form sheet-card");
    const phoneInput = node("input", "");
    phoneInput.type = "tel";
    phoneInput.required = true;
    phoneInput.placeholder = tr("10-digit mobile number");
    phoneInput.value = wallet.kyc?.phone || "";
    const nameInput = node("input", "");
    nameInput.required = true;
    nameInput.placeholder = tr("Enter your name");
    nameInput.value = wallet.kyc?.name || profile?.name || "";
    const emailInput = node("input", "");
    emailInput.type = "email";
    emailInput.required = true;
    emailInput.placeholder = tr("Enter your email");
    emailInput.value = wallet.kyc?.email || "";
    const okBtn = button(tr("OK"), () => {});
    okBtn.type = "submit";
    okBtn.className = "btn-blue sheet-cta";
    form.append(
      (() => { const l = node("label", "🇮🇳 " + tr("Mobile number")); l.append(phoneInput); return l; })(),
      el("small", "", tr("You can use your phone number to log in.")),
      (() => { const l = node("label", tr("Name")); l.append(nameInput); return l; })(),
      (() => { const l = node("label", tr("Email")); l.append(emailInput); return l; })(),
      okBtn,
      statusLine
    );
    form.onsubmit = event => {
      event.preventDefault();
      const digits = phoneInput.value.trim().replace(/[\s()-]/g, "");
      if (!/^(?:\+91|91)?([6-9][0-9]{9})$/.test(digits)) {
        statusLine.textContent = tr("Enter a valid 10-digit Indian mobile number.");
        return;
      }
      wallet.kyc = { phone: digits.slice(-10), name: nameInput.value.trim(), email: emailInput.value.trim() };
      saveWallet();
      backFn();
    };
    body.append(form);
  });
}

function openWithdrawScreen(backFn = null) {
  const amounts = [100, 300, 500, 1000, 2000, 3000, 5000, 10000, 20000];
  let selectedAmt = 100;
  const histBtn = button(tr("History"), () => openWithdrawHistoryScreen(() => openWithdrawScreen(backFn)));
  histBtn.className = "hub-pill";

  openHubSheet(tr("Withdraw"), backFn, body => {
    const statusLine = el("p", "hub-status");
    const bal = totalRs();
    const banner = el("div", "sheet-banner");
    for (const [label, value] of [
      [tr("Withdrawable Balance"), `₹${bal}`],
      [tr("Deposit Amount"), `₹${wallet.deposit}`],
      [tr("Total Balance"), `₹${bal}`]
    ]) {
      const col = el("div", "");
      col.append(el("small", "", label), el("strong", "", value));
      banner.append(col);
    }

    const card = el("div", "sheet-card");
    const grid = el("div", "amount-grid");
    const cta = button(wallet.kyc ? tr("Withdraw ₹{0}", selectedAmt) : tr("Verify KYC"), () => {
      if (!wallet.kyc) {
        openVerifyKycScreen(() => openWithdrawScreen(backFn));
        return;
      }
      if (selectedAmt > totalRs()) {
        statusLine.textContent = tr("Insufficient balance for ₹{0}. Play challenges or Add Cash first.", selectedAmt);
        return;
      }
      const orderId = String(Date.now()).slice(-9);
      wallet.cash -= selectedAmt;
      wallet.deposit = Math.max(0, wallet.deposit - selectedAmt);
      wallet.freeTaskDone.withdraw = true;
      wallet.withdrawHistory.unshift({ id: orderId, amount: selectedAmt, method: "KYC-UPI", date: new Date().toLocaleString(), status: "Processing" });
      saveWallet();
      renderPoints();
      openWithdrawScreen(backFn);
    });
    cta.className = "btn-blue sheet-cta";

    const chips = amounts.map(amt => {
      const chip = button(`₹${amt}`, () => {
        selectedAmt = amt;
        chips.forEach(c => c.classList.toggle("active", c === chip));
        if (wallet.kyc) cta.textContent = tr("Withdraw ₹{0}", selectedAmt);
      });
      chip.className = amt === selectedAmt ? "amount-chip active" : "amount-chip";
      return chip;
    });
    grid.append(...chips);
    card.append(
      el("strong", "", tr("Select Withdraw Amount")),
      grid,
      el("small", "", tr("1. No fees. What you withdraw is what you get.")),
      el("small", "", tr("2. Withdrawals are usually processed within 1 min."))
    );
    const note = !wallet.kyc ? el("p", "", tr("Please verify your information before withdrawing.")) : null;
    body.append(banner, card, ...(note ? [note] : []), cta, statusLine);
  }, histBtn);
}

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
  inGameMusic = true;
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
  const initialBalances = names.map(() => (60 + Math.floor(Math.random() * 240)) * 50);
  const storageKey = recordsKey() + "-rank-arena-v1";
  const cardBackSvg = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><rect width="100" height="140" rx="10" fill="#172554" stroke="#facc15" stroke-width="5"/><rect x="9" y="9" width="82" height="122" rx="6" fill="#1e3a8a" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3"/><circle cx="50" cy="70" r="22" fill="#0f172a" stroke="#facc15" stroke-width="3"/><path d="M50 52 L64 70 L50 88 L36 70 Z" fill="#facc15"/></svg>');
  let history = [];
  let points = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Number.isSafeInteger(saved?.points) && saved.points >= 0) points = saved.points;
    if (Array.isArray(saved?.history)) history = saved.history.filter(n => [0,1,2].includes(n)).slice(-30);
  } catch {}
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
    playerBalances[i] = (60 + Math.floor(Math.random() * 240)) * 50;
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
    bodyBox.append(pctBar,trendStrip,routineHead,grid);
    popup.append(head,bodyBox);
    hubScreen.append(popup);
    popup.addEventListener("close",() => popup.remove(),{once:true});
    popup.showModal();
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
  function lockAndResolve() {
    clearRoundTimers();
    phase = "locked";
    picks.forEach(p => { p.disabled = true; });
    stage.classList.add("ra-locked");
    showStatus(tr("Bet Locked"));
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
      const totalStaked = bets[0] + bets[1] + bets[2];
      const mult = answer === 1 ? 9 : 2;
      const payout = bets[answer] * mult;
      if (payout > 0) {
        wallet.cash += payout;
        saveWallet();
        points += payout;
      }
      names.forEach((_,i) => {
        const seatWin = playerBets[i][answer] * mult;
        if (seatWin > 0) {
          playerBalances[i] += seatWin;
          seatGains[i].textContent = "+₹" + seatWin.toLocaleString();
          seatGains[i].hidden = false;
        }
      });
      history.push(answer);
      history = history.slice(-30);
      try { localStorage.setItem(storageKey,JSON.stringify({points,history})); } catch {}
      renderScores();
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
      const rotateCount = 1 + Math.floor(Math.random() * 2);
      const seatOrder = shuffle([0, 1, 2, 3, 4]).slice(0, rotateCount);
      names.forEach((_,i) => {
        if (playerBalances[i] < 50 || seatOrder.includes(i)) {
          rotateSeat(i);
        }
      });
    } else {
      names.forEach((_,i) => {
        if (playerBalances[i] < 50) rotateSeat(i);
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
    names.forEach((_,i) => {
      const throwsCount = 1 + Math.floor(Math.random() * 2);
      const lane = Math.random() < 0.88 ? (Math.random() < 0.5 ? 0 : 2) : 1;
      for (let t = 0; t < throwsCount; t++) {
        after(() => {
          if (phase !== "betting") return;
          const affordable = thresholds.map((v,idx) => [v,idx]).filter(([v]) => v <= Math.min(2000, playerBalances[i]));
          if (!affordable.length) return;
          const [chipVal, chipIdx] = affordable[Math.floor(Math.random() * Math.min(affordable.length, 3))];
          playerBalances[i] -= chipVal;
          playerBets[i][lane] += chipVal;
          totalLaneBets[lane] += chipVal;
          renderScores();
          updateLaneBets();
          animateChoice(lane, chipIdx, seatCoords[i]);
        }, 550 + i * 500 + t * 2300 + Math.floor(Math.random() * 450));
      }
    });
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
}

function openReferScreen(initialTab = "earn") {
  stopCountdown();
  if (drawer.open) drawer.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-refer";
  let currentTab = initialTab;
  const tabs = [
    ["earn", tr("Earn Money")],
    ["cash", tr("My Cash")],
    ["upgrade", tr("Upgrade Reward")],
    ["gullak", tr("Gullak")],
    ["ranking", tr("Ranking")],
    ["tutorials", tr("Tutorials")],
    ["tc", tr("T&C")],
  ];

  const bar = el("div", "hub-bar");
  const backBtn = button("↩", closeHubScreen);
  backBtn.className = "hub-back";
  const left = el("div", "hub-bar-left");
  left.append(backBtn, el("strong", "", tr("Refer & Earn")));
  const right = el("div", "hub-bar-right");
  const balChip = el("span", "hub-pill", `🪙 ₹${totalRs()}`);
  const wdBtn = button(tr("Withdraw"), () => openWithdrawScreen(() => openReferScreen(currentTab)));
  wdBtn.className = "hub-pill";
  right.append(balChip, wdBtn);
  bar.append(left, right);

  const layout = el("div", "refer-layout");
  const nav = el("nav", "refer-nav");
  const main = el("div", "refer-main");
  const inviteLink = `https://codexmaster.club/invite/${profile?.id || "CLUB"}`;

  function renderTab() {
    stopCountdown();
    balChip.textContent = `🪙 ₹${totalRs()}`;
    nav.replaceChildren(...tabs.map(([id, label]) => {
      const b = button(label, () => { currentTab = id; renderTab(); });
      if (id === currentTab) b.className = "active";
      return b;
    }));
    main.replaceChildren();
    const statusLine = el("p", "hub-status");

    if (currentTab === "earn") {
      const hero = el("div", "refer-hero");
      const stats = el("div", "refer-stats");
      stats.append(
        (() => { const b = el("div", "refer-box"); b.append(el("strong", "", tr("Earn ₹20")), el("small", "", tr("Friends Install"))); return b; })(),
        (() => { const b = el("div", "refer-box"); b.append(el("strong", "", tr("Earn Up To 30%")), el("small", "", tr("Friends' Recharge Amount"))); return b; })()
      );
      hero.append(el("h2", "", tr("You Can Earn ₹3200 Within One Week")), stats);
      const strip = el("div", "share-strip");
      const copyBtn = button(tr("Copy"), () => {
        navigator.clipboard?.writeText(inviteLink).catch(() => {});
        wallet.freeTaskDone.invite = true;
        wallet.invites += 1;
        saveWallet();
        statusLine.textContent = tr("Invite link copied!");
      });
      copyBtn.className = "primary";
      const shareBtns = ["WhatsApp", "Facebook", "Telegram", "Instagram"].map(name => button(name, () => {
        wallet.freeTaskDone.invite = true;
        wallet.invites += 1;
        saveWallet();
        statusLine.textContent = tr("Shared invite via {0}!", name);
      }));
      const chestBtn = button("🧰 " + tr("Newcomer Rewards ₹25"), openNewcomerModal);
      chestBtn.className = "btn-green";
      strip.append(el("strong", "", tr("EARN CASH")), el("code", "", inviteLink), copyBtn, ...shareBtns);
      main.append(hero, strip, chestBtn, statusLine);
    } else if (currentTab === "cash") {
      const card = el("div", "refer-box");
      const goWd = button(tr("Withdraw"), () => openWithdrawScreen(() => openReferScreen("cash")));
      goWd.className = "btn-green";
      card.append(
        el("h2", "", tr("My Cash")),
        el("p", "", tr("Referral earnings: ₹{0}", wallet.referCash)),
        el("p", "", tr("Total invites shared: {0}", wallet.invites)),
        el("p", "", tr("Withdrawable Balance: ₹{0}", totalRs())),
        goWd
      );
      main.append(card);
    } else if (currentTab === "upgrade") {
      const card = el("div", "refer-box");
      const timerLine = el("small", "", "");
      const tick = () => { timerLine.textContent = `${tr("The rewards end in")} 4d ${formatDuration(12 * 3600000)}`; };
      tick();
      const waBtn = button(tr("WhatsApp"), () => {
        wallet.freeTaskDone.invite = true;
        wallet.invites += 1;
        saveWallet();
        statusLine.textContent = tr("Upgrade invite shared on WhatsApp!");
      });
      waBtn.className = "btn-green";
      card.append(
        el("h2", "", tr("Total Rewards ₹56,150")),
        el("p", "", tr("BRONZE 1 → BRONZE 2 · {0}/500 · Next Chest ₹100", wallet.xp)),
        el("p", "", tr("Tiers: ₹900 · ₹1,250 · ₹4,000 · ₹50,000")),
        waBtn,
        timerLine,
        statusLine
      );
      main.append(card);
    } else if (currentTab === "gullak") {
      const gullakAmt = () => Math.max(0, Math.floor((Date.now() - wallet.gullakStartedAt) / 3600000));
      const box = el("div", "gullak-card");
      const amtPill = el("div", "gullak-amount", `₹${gullakAmt()}`);
      const breakBtn = button(tr("BREAK GULLAK"), () => {
        const amt = gullakAmt();
        if (amt < 10) {
          statusLine.textContent = tr("Collect at least ₹10 in Gullak (earns ₹1/hour automatically). Current: ₹{0}", amt);
          return;
        }
        wallet.cash += amt;
        wallet.gullakStartedAt = Date.now();
        saveWallet();
        renderPoints();
        balChip.textContent = `🪙 ₹${totalRs()}`;
        amtPill.textContent = "₹0";
        statusLine.textContent = tr("Gullak broken! ₹{0} added to cash.", amt);
      });
      breakBtn.className = "primary";
      const invBtn = button(tr("INVITE"), () => { currentTab = "earn"; renderTab(); });
      invBtn.className = "btn-blue";
      box.append(
        el("div", "gullak-pot", "🏺"),
        amtPill,
        breakBtn,
        el("strong", "", tr("What is Gullak?")),
        el("p", "", tr("Gullak helps you earn ₹1 per hour automatically. Break it once ₹10 is collected.")),
        invBtn,
        statusLine
      );
      main.append(box);
    } else if (currentTab === "ranking") {
      const card = el("div", "refer-box");
      const table = el("table", "rank-table");
      table.innerHTML = "";
      const head = el("tr", "");
      head.append(el("th", "", tr("Top 100")), el("th", "", tr("Promoter")), el("th", "", tr("Commission")));
      table.append(head);
      const rows = [
        [tr("100+"), tr("PLAYER (ME)"), `₹${wallet.referCash}`, true],
        ["1", "G****T", "₹119,037", false],
        ["2", "G****T", "₹82,047", false],
        ["3", "G****T", "₹72,918", false],
        ["4", "G****T", "₹63,034", false],
        ["5", "G****T", "₹60,913", false],
        ["6", "P****R", "₹57,860", false],
      ];
      for (const [rank, name, comm, isMe] of rows) {
        const trEl = el("tr", isMe ? "me" : "");
        trEl.append(el("td", "", rank), el("td", "", name), el("td", "", comm));
        table.append(trEl);
      }
      card.append(el("h2", "", tr("Daily Ranking")), table);
      main.append(card);
    } else if (currentTab === "tutorials") {
      for (const [title, desc, views] of [
        [tr("Strategy for Beginners"), tr("Target: invite as many friends as possible to download and play games"), "15,222,878"],
        [tr("Strategy for Advanced Promoters"), tr("Target: build your own club group and develop more affiliates"), "1,905,917"]
      ]) {
        const card = el("div", "refer-box");
        card.append(el("strong", "", title), el("p", "", desc), el("small", "", `👁 ${views}`));
        main.append(card);
      }
    } else if (currentTab === "tc") {
      const faqs = [
        [tr("How to earn commission?"), tr("Invite your friends to download the App; you can earn commission from invitations and activity.")],
        [tr("How to invite your friends?"), tr("Copy your invite link in Earn Money and share it via WhatsApp, Telegram, Facebook, or Instagram.")],
        [tr("What's the purpose of divisions?"), tr("Higher divisions unlock larger tier rewards from Bronze up to Diamond.")],
        [tr("How to upgrade your division?"), tr("Earn experience points as your referrals join and play in the club.")],
        [tr("How to develop your referrals into affiliates?"), tr("Help your invited players share their own invite links with friends.")],
        [tr("How to get commission from your affiliates?"), tr("Affiliate activity automatically counts toward your daily ranking and cash rewards.")],
      ];
      const answer = el("div", "refer-box");
      const faqGrid = el("div", "faq-grid");
      let activeIdx = 0;
      function renderFaq() {
        const [q, a] = faqs[activeIdx];
        answer.replaceChildren(el("h2", "", q), el("p", "", a));
        faqGrid.replaceChildren(...faqs.map(([label], idx) => {
          const b = button(label, () => { activeIdx = idx; renderFaq(); });
          if (idx === activeIdx) b.className = "active";
          return b;
        }));
      }
      renderFaq();
      main.append(faqGrid, answer);
    }
  }

  renderTab();
  layout.append(nav, main);
  hubScreen.replaceChildren(bar, layout);
  hubScreen.hidden = false;
}

function openVipGiftModal() {
  openPromoModal(card => {
    const statusLine = el("p", "promo-status");
    const grid = el("div", "vip-cards");
    const items = [
      ["daily", tr("Daily Bonus"), 5, 24 * 3600000],
      ["weekly", tr("Weekly Bonus"), 10, 7 * 24 * 3600000],
      ["monthly", tr("Monthly Bonus"), 100, 30 * 24 * 3600000],
    ];
    function renderCards() {
      grid.replaceChildren(...items.map(([key, title, cap, cd]) => {
        const box = el("div", "vip-box");
        const last = wallet.vipClaimed[key] || 0;
        const leftMs = (last + cd) - Date.now();
        const ready = leftMs <= 0;
        const btn = button(ready ? tr("Claim") : formatDuration(leftMs), () => {
          if (leftMs > 0) return;
          wallet.vipClaimed[key] = Date.now();
          wallet.cash += cap;
          saveWallet();
          renderPoints();
          statusLine.textContent = tr("Claimed ₹{0} {1}!", cap, title);
          renderCards();
        });
        btn.className = ready ? "btn-green" : "";
        btn.disabled = !ready;
        box.append(el("strong", "", title), el("small", "", tr("Up to ₹{0}", cap)), el("div", "vip-have", `₹${cap}`), btn);
        return box;
      }));
    }
    renderCards();
    countdownTimer = setInterval(renderCards, 1000);
    card.append(
      el("div", "promo-badge", tr("VIP Gift")),
      el("p", "promo-lead", tr("Play more to earn bigger bonuses")),
      grid,
      statusLine
    );
  });
}

function openSpinWheelModal() {
  openPromoModal(card => {
    const statusLine = el("p", "promo-status");
    const prizes = [1, 2, 5, 10, 15, 20, 50, 3];
    let angle = 0;
    let spinning = false;
    const layout = el("div", "spin-layout");
    const stats = el("div", "spin-stats");
    const progText = el("strong", "", "");
    const leftText = el("small", "", "");
    const chestBtn = button("🧰 " + tr("Mystery Chest"), () => { featureModal.close(); openFreeBonusModal(); });
    chestBtn.className = "btn-blue";
    const shareBtn = button("💬 " + tr("Share to Friends"), () => {
      wallet.spinsLeft += 1;
      wallet.freeTaskDone.invite = true;
      wallet.invites += 1;
      saveWallet();
      syncSpin();
      statusLine.textContent = tr("Share Successful! You got 1 extra spin.");
    });
    shareBtn.className = "btn-green";
    stats.append(progText, leftText, chestBtn, shareBtn);

    const wheelWrap = el("div", "spin-wheel-wrap");
    const wheel = el("div", "spin-wheel");
    const spinBtn = button(tr("SPIN"), () => {
      if (spinning) return;
      if (wallet.spinsLeft <= 0) {
        statusLine.textContent = tr("No spins left. Share with friends to get 1 extra spin!");
        return;
      }
      spinning = true;
      wallet.spinsLeft -= 1;
      const idx = Math.floor(Math.random() * prizes.length);
      const reward = prizes[idx];
      angle += 1080 + idx * 45;
      wheel.style.transform = `rotate(${angle}deg)`;
      setTimeout(() => {
        spinning = false;
        wallet.cash += reward;
        wallet.spinEarned = Math.min(720, (wallet.spinEarned || 70) + reward);
        saveWallet();
        renderPoints();
        syncSpin();
        playTone(880, soundVolume, 0.14);
        statusLine.textContent = tr("You won ₹{0}!", reward);
      }, 2650);
    });
    spinBtn.className = "spin-center";
    wheelWrap.append(el("div", "spin-pointer", "▼"), wheel, spinBtn);

    function syncSpin() {
      progText.textContent = `${wallet.spinEarned || 70}/720 · ${tr("Withdrawable ₹20")}`;
      leftText.textContent = tr("Spins Left: {0}", wallet.spinsLeft);
    }
    syncSpin();
    layout.append(stats, wheelWrap);
    card.append(el("div", "promo-badge", tr("Free Cash")), layout, statusLine);
  });
}

function openSupportModal() {
  openPromoModal(card => {
    const answerBox = el("p", "promo-lead", tr("Select a topic for quick help."));
    const grid = el("div", "support-grid");
    const topics = [
      [tr("Recharge Help"), tr("Tap Add or ADD RS to pick an amount and payment method. Orders record instantly in Deposit History.")],
      [tr("Withdraw Help"), tr("Verify KYC once with mobile, name, and email, then submit withdrawals in Withdraw.")],
      [tr("Bonus Help"), tr("Bonus converts 10% on game losses into withdrawable Cash inside the Bonus screen.")],
      [tr("Invite Friends"), tr("Open Refer & Earn to copy your invite link and unlock Newcomer Rewards.")],
      [tr("Daily Reward"), tr("Open 7-Daily on the left rail every 24 hours to spin and claim daily Rs.")],
      [tr("Cards"), tr("Tap Dragon Tiger or Card Challenge (Jackpot 3Patti) to play with the full 52-card deck.")],
      [tr("ID Help"), tr("Tap your profile avatar in the top-left to view your ID, edit name, or switch accounts.")],
      [tr("Others Help"), tr("Official club support link: raj.lvgames.shop")],
    ];
    for (const [label, copy] of topics) {
      grid.append(button(label, () => { answerBox.textContent = copy; }));
    }
    card.append(el("div", "promo-badge", tr("Help & Support")), grid, answerBox);
  });
}

function openEmailModal() {
  openPromoModal(card => {
    const statusLine = el("p", "promo-status");
    let filter = "all";
    const topRow = el("div", "hub-bar-left");
    const filterSel = node("select", "");
    filterSel.append(new Option(tr("All"), "all"), new Option(tr("Unread"), "unread"));
    filterSel.onchange = () => { filter = filterSel.value; renderList(); };
    const list = el("div", "email-list");
    const claimBtn = button("", () => {
      let claimed = 0;
      wallet.emails.forEach(m => {
        if (!m.read) { claimed += m.bonus || 0; m.read = true; }
      });
      if (claimed > 0) { wallet.cash += claimed; renderPoints(); }
      saveWallet();
      renderList();
      statusLine.textContent = claimed > 0 ? tr("Claimed ₹{0} from emails!", claimed) : tr("All messages marked as read.");
    });
    claimBtn.className = "btn-green";
    function renderList() {
      const items = wallet.emails.filter(m => filter === "all" || !m.read);
      const unreadCount = wallet.emails.filter(m => !m.read).length;
      claimBtn.textContent = tr("Claim & Read All ({0})", unreadCount);
      list.replaceChildren(...(items.length ? items.map(m => {
        const row = el("div", "email-row" + (m.read ? "" : " unread"));
        row.append(el("strong", "", m.title), el("small", "", m.body));
        return row;
      }) : [el("p", "", tr("No messages."))]));
    }
    renderList();
    topRow.append(filterSel, claimBtn);
    card.append(el("div", "promo-badge", tr("EMAIL")), topRow, list, statusLine);
  });
}

function openActivityModal(initialTab = "vip") {
  stopCountdown();
  hubCleanup();
  hubCleanup = () => {};
  if (drawer.open) drawer.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-refer";
  let currentTab = initialTab;
  const tabs = [
    ["vip", tr("VIP-PAY GIFT")],
    ["promo", tr("Promo Code")],
    ["invite", tr("Invite Friends")],
    ["site", tr("Official site")],
    ["ideas", tr("Game ideas")],
  ];
  const bar = el("div", "hub-bar");
  const backBtn = button("❮", closeHubScreen);
  backBtn.className = "hub-back";
  const left = el("div", "hub-bar-left");
  left.append(backBtn, el("strong", "", tr("Activity")));
  bar.append(left, el("div", "hub-bar-right"));

  const layout = el("div", "refer-layout");
  const nav = el("nav", "refer-nav");
  const main = el("div", "refer-main");

  function renderTab() {
    nav.replaceChildren(...tabs.map(([id, label]) => {
      const b = button(label, () => { currentTab = id; renderTab(); });
      if (id === currentTab) b.className = "active";
      return b;
    }));
    main.replaceChildren();
    const statusLine = el("p", "hub-status");

    if (currentTab === "vip") {
      const box = el("div", "refer-box");
      const btn = button(tr("UPI-VIP"), () => openAddCashScreen(500, () => openActivityModal("vip")));
      btn.className = "primary";
      box.append(
        el("h2", "", tr("UPI-VIP First Payment: Bonus ₹2000")),
        el("p", "", tr("Every Payment Extra 5% Chips · 100% Secure Local Top-Up")),
        btn
      );
      main.append(box);
    } else if (currentTab === "promo") {
      const box = el("div", "refer-box");
      const input = node("input", "");
      input.placeholder = tr("Enter promo code");
      const codes = { CODEX10: 10, BONUS25: 25, CLUB50: 50, VIP100: 100 };
      const claim = button(tr("Claim"), () => {
        const code = input.value.trim().toUpperCase();
        if (!codes[code]) { statusLine.textContent = tr("Try codes: CODEX10, BONUS25, CLUB50, VIP100"); return; }
        if (wallet.redeemedCodes.includes(code)) { statusLine.textContent = tr("Code already redeemed on this account."); return; }
        wallet.redeemedCodes.push(code);
        wallet.cash += codes[code];
        saveWallet();
        renderPoints();
        statusLine.textContent = tr("Redeemed {0}! ₹{1} added.", code, codes[code]);
      });
      claim.className = "btn-green";
      box.append(el("h2", "", tr("PROMO CODE · Redeem Your Rewards Now")), input, claim, el("small", "", tr("Available codes: CODEX10, BONUS25, CLUB50, VIP100")), statusLine);
      main.append(box);
    } else if (currentTab === "invite") {
      const box = el("div", "refer-box");
      const btn = button(tr("TO EARN"), () => openReferScreen("earn"));
      btn.className = "btn-green";
      box.append(el("h2", "", tr("EVERYDAY I GET ₹88000")), el("p", "", tr("Invite others to get unlimited cash rewards!")), btn);
      main.append(box);
    } else if (currentTab === "site") {
      const box = el("div", "refer-box");
      const copy = button(tr("Copy"), () => {
        navigator.clipboard?.writeText("https://www.codexmaster.com").catch(() => {});
        statusLine.textContent = tr("Invite link copied!");
      });
      copy.className = "primary";
      box.append(el("h2", "", tr("Official site")), el("p", "", "https://www.codexmaster.com"), copy, statusLine);
      main.append(box);
    } else if (currentTab === "ideas") {
      const box = el("div", "refer-box");
      const area = node("textarea", "");
      area.rows = 4;
      area.placeholder = tr("Enter your idea or suggestions...");
      const send = button(tr("Send ideas"), () => {
        if (!area.value.trim()) { statusLine.textContent = tr("Please write your suggestion first."); return; }
        area.value = "";
        if (!wallet.ideaRewarded) {
          wallet.ideaRewarded = true;
          wallet.cash += 5;
          saveWallet();
          renderPoints();
          statusLine.textContent = tr("Thank you! ₹5 feedback bonus added.");
        } else {
          statusLine.textContent = tr("Thank you! Your suggestion has been saved.");
        }
      });
      send.className = "btn-green";
      box.append(el("h2", "", tr("Game ideas")), el("p", "", tr("Please tell us your ideas and suggestions.")), area, send, statusLine);
      main.append(box);
    }
  }
  renderTab();
  layout.append(nav, main);
  hubScreen.replaceChildren(bar, layout);
  hubScreen.hidden = false;
}

function openJackpot3Patti() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-3patti";
  inGameMusic = true;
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
    im.src = `teen_patti/${file}`;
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
  inGameMusic = true;
  syncMusic();

  const mkTpImg = (file, cls = "") => {
    const im = document.createElement("img");
    im.src = `teen_patti/${file}`;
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
    { name: "Ram Prasad", avImg: "teen_patti/av_ram_prasad.png" },
    { name: "player_r9dz6", avIdx: 1 },
    { name: "Rahul Rathod", avImg: "teen_patti/av_rahul_rathod.png" },
    { name: "player_FvAhz", avImg: "teen_patti/av_fvahz.png" },
    { name: "Jignesh_Pro", avIdx: 2 },
    { name: "Pric_Hi", avIdx: 4 },
    { name: "Unknown", avImg: "teen_patti/av_unknown.png" },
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
          ui.cardsSprite.src = "teen_patti/opp_packed.png";
        } else if (s.seen) {
          ui.cardsSprite.src = "teen_patti/opp_seen.png";
        } else {
          ui.cardsSprite.src = ui.isRightSide ? "teen_patti/opp_hidden_right.png" : "teen_patti/opp_hidden.png";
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

function openAviator() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-aviator";
  inGameMusic = "aviator";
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
    if (inGameMusic === "aviator") inGameMusic = false;
    try { window.CodexTts?.setPortrait?.(false); } catch {}
  };

  const avHistory = [1.04, 5.55, 35.63, 25.20, 1.09, 2.22, 1.48, 3.85, 12.40, 1.72, 2.08, 4.19];
  const botNames = ["player_vyjhr", "player_2...", "Ankit", "player_P...", "player_y...", "player_U...", "Hard", "player_c...", "player_e...", "player_4..."];
  const fmtAmt = n => {
    const v = Math.round(Number(n) * 100) / 100;
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, "");
  };

  let avPhase = "waiting"; // waiting | flying | crashed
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

  function startFlying() {
    avPhase = "flying";
    mult = 1.0;
    crashAt = pickCrashPoint();
    phaseStart = performance.now();
    propSpin.hidden = true;
    waitTitle.hidden = true;
    waitBar.hidden = true;
    flewLabel.hidden = true;
    multDisplay.hidden = false;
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

function openMinesArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-mines";
  inGameMusic = true;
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
  const leftCryst = mkImg("crystal_mines/left_crystals.png", "cm-decor cm-crystals-l");
  const rightCryst = mkImg("crystal_mines/right_crystals.png", "cm-decor cm-crystals-r");
  const lanternL = mkImg("crystal_mines/lantern.png", "cm-decor cm-lantern is-l");
  const lanternR = mkImg("crystal_mines/lantern.png", "cm-decor cm-lantern is-r");

  // Top Navigation & Tools
  const topLeft = el("div", "cm-top-left");
  const backBtn = button("", closeHubScreen);
  backBtn.className = "cm-ico-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkImg("crystal_mines/btn_back.png"));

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
  helpBtn.append(mkImg("crystal_mines/btn_help.png"));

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
  soundBtn.append(mkImg("crystal_mines/btn_sound.png"));
  function syncSoundUi() {
    const muted = !(musicVolume > 0 || soundVolume > 0);
    soundBtn.classList.toggle("is-muted", muted);
  }
  syncSoundUi();

  const gearBtn = button("", () => openCrystalSettings());
  gearBtn.className = "cm-ico-btn";
  gearBtn.setAttribute("aria-label", tr("Settings"));
  gearBtn.append(mkImg("crystal_mines/btn_settings.png"));
  topRight.append(helpBtn, soundBtn, gearBtn);

  // Header Crown + Title + Stats Pills
  const headerWrap = el("header", "cm-header");
  const titleLockup = el("div", "cm-title-lockup");
  titleLockup.append(
    mkImg("crystal_mines/crown_crystals.png", "cm-crown-bg"),
    mkImg("crystal_mines/title.png", "cm-title-img")
  );

  const statsRow = el("div", "cm-stats-row");
  function makeStatPill(imgSrc, initVal, cls) {
    const p = el("div", `cm-stat-pill ${cls || ""}`);
    const val = el("strong", "cm-stat-val", String(initVal));
    p.append(mkImg(imgSrc), val);
    return { p, val };
  }
  const minesStat = makeStatPill("crystal_mines/stat_mines.png", minesCount, "is-mines");
  minesStat.p.style.cursor = "pointer";
  minesStat.p.onclick = () => {
    if (roundActive) return;
    const steps = [1, 3, 5, 7, 10, 15, 20, 24];
    const nextIdx = (steps.indexOf(minesCount) + 1) % steps.length;
    setMines(steps[nextIdx]);
  };
  const scoreStat = makeStatPill("crystal_mines/stat_score.png", score, "is-score");
  const bestStat = makeStatPill("crystal_mines/stat_best.png", bestScore, "is-best");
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
    t.append(mkImg("crystal_mines/tile_hidden.png", "cm-tile-img"));
    grid.append(t);
    return t;
  });
  boardCard.append(grid, winOverlay);

  // Right Control Panel Frame
  const ctrlCard = el("aside", "cm-ctrl-card");
  const ctrlHead = mkImg("crystal_mines/ctrl_heading.png", "cm-ctrl-head");

  const stepperRow = el("div", "cm-ctrl-stepper");
  const minusBtn = button("", () => setMines(minesCount - 1));
  minusBtn.className = "cm-step-btn";
  minusBtn.append(mkImg("crystal_mines/btn_minus.png"));
  const countBox = el("div", "cm-count-box");
  const countVal = el("strong", "cm-count-val", String(minesCount));
  countBox.append(mkImg("crystal_mines/ctrl_count.png"), countVal);
  const plusBtn = button("", () => setMines(minesCount + 1));
  plusBtn.className = "cm-step-btn";
  plusBtn.append(mkImg("crystal_mines/btn_plus.png"));
  stepperRow.append(minusBtn, countBox, plusBtn);

  const progWrap = el("div", "cm-prog-wrap");
  const orb1 = el("span", "cm-orb o1");
  const orb2 = el("span", "cm-orb o2");
  const orb3 = el("span", "cm-orb o3");
  const multBadge = el("div", "cm-mult-badge", "1.00x");
  progWrap.append(mkImg("crystal_mines/ctrl_progress.png", "cm-prog-img"), orb1, orb2, orb3, multBadge);

  const playBtn = button("", handlePlayOrCash);
  playBtn.className = "cm-play-btn";
  const playImg = mkImg("crystal_mines/btn_play.png", "cm-play-img");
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
      t.replaceChildren(mkImg("crystal_mines/tile_hidden.png", "cm-tile-img"));
    });
  }

  function revealRemaining() {
    tiles.forEach((t, idx) => {
      if (openedSet.has(idx)) return;
      if (bombSet.has(idx)) {
        t.className = "cm-tile is-bomb is-dim";
        t.replaceChildren(mkImg("crystal_mines/bomb.png", "cm-bomb-img"));
      } else {
        t.className = "cm-tile is-open is-dim";
        t.replaceChildren(mkImg("crystal_mines/tile_revealed.png", "cm-tile-img"));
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

  function startRound() {
    resetTiles();
    score = 0;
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

  function onTileClick(idx) {
    if (!roundActive) startRound();
    if (openedSet.has(idx)) return;
    openedSet.add(idx);
    const tile = tiles[idx];
    if (bombSet.has(idx)) {
      tile.className = "cm-tile is-bomb";
      tile.replaceChildren(mkImg("crystal_mines/bomb.png", "cm-bomb-img"));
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
    tile.replaceChildren(mkImg("crystal_mines/tile_revealed.png", "cm-tile-img"));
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
  preloadSfx("bomb.mp3");
  preloadSfx("diamond.mp3");
  syncUi();
}

function openCarRouletteArena() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-car-roulette";
  inGameMusic = true;
  syncMusic();
  try { window.CodexTts?.setPortrait?.(false); } catch {}

  let alive = true;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };
  hubCleanup = () => {
    alive = false;
    timers.forEach(clearTimeout);
    intervals.forEach(clearInterval);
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
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, "");
  };

  const brands = [
    { id: "ferrari",     name: "Ferrari",     mult: 40, base: 18660, weight: 2 },
    { id: "lamborghini", name: "Lamborghini", mult: 25, base: 36720, weight: 4 },
    { id: "porsche",     name: "Porsche",     mult: 15, base: 37920, weight: 7 },
    { id: "tata",        name: "Tata",        mult: 10, base: 55960, weight: 12 },
    { id: "bmw",         name: "BMW",         mult: 5,  base: 85180, weight: 19 },
    { id: "audi",        name: "Audi",        mult: 5,  base: 58310, weight: 19 },
    { id: "mahindra",    name: "Mahindra",    mult: 5,  base: 71990, weight: 19 },
    { id: "mercedes",    name: "Mercedes",    mult: 5,  base: 79730, weight: 18 }
  ];
  const brandById = Object.fromEntries(brands.map(b => [b.id, b]));

  const trackSlots = [
    { brand: "ferrari",     x: 5.8,  y: 59.5 },
    { brand: "porsche",     x: 9.3,  y: 38.7 },
    { brand: "bmw",         x: 16.8, y: 31.5 },
    { brand: "mahindra",    x: 24.7, y: 31.4 },
    { brand: "audi",        x: 32.6, y: 31.4 },
    { brand: "tata",        x: 40.4, y: 31.4 },
    { brand: "lucky",       x: 49.7, y: 27.8, isLucky: true },
    { brand: "bmw",         x: 58.3, y: 31.5 },
    { brand: "mahindra",    x: 66.3, y: 31.5 },
    { brand: "audi",        x: 74.2, y: 31.5 },
    { brand: "tata",        x: 82.1, y: 31.5 },
    { brand: "mercedes",    x: 90.1, y: 38.7 },
    { brand: "lamborghini", x: 94.4, y: 58.3 },
    { brand: "porsche",     x: 90.1, y: 77.5 },
    { brand: "tata",        x: 82.1, y: 82.0 },
    { brand: "audi",        x: 74.2, y: 82.0 },
    { brand: "mahindra",    x: 66.3, y: 82.0 },
    { brand: "bmw",         x: 58.3, y: 82.0 },
    { brand: "mercedes",    x: 49.7, y: 82.0 },
    { brand: "tata",        x: 40.4, y: 82.0 },
    { brand: "audi",        x: 32.6, y: 82.0 },
    { brand: "mahindra",    x: 24.7, y: 82.0 },
    { brand: "bmw",         x: 16.8, y: 82.0 },
    { brand: "mercedes",    x: 9.3,  y: 77.5 }
  ];

  const botPool = [
    { name: "player_qzcAt", score: 525895, av: "car_roulette/avatar_7.png" },
    { name: "player_gQwJh", score: 49030,  av: "car_roulette/avatar_2.png" },
    { name: "Mr Lalit",     score: 21990,  av: "car_roulette/avatar_3.png" },
    { name: "S.G.K",        score: 52427,  avIdx: 1 },
    { name: "player_SEKTs", score: 90383,  av: "car_roulette/avatar_5.png" },
    { name: "player_W0oXQ", score: 49298,  av: "car_roulette/avatar_6.png" },
    { name: "Raja_777",     score: 148200, avIdx: 0 },
    { name: "Karan_VIP",    score: 83640,  avIdx: 2 },
    { name: "Neha_Queen",   score: 112450, avIdx: 3 },
    { name: "Vikram_Pro",   score: 67890,  avIdx: 4 },
    { name: "Aman_Star",    score: 38420,  avIdx: 5 },
    { name: "Rohan_Boss",   score: 219600, avIdx: 6 },
    { name: "Priya_Luck",   score: 94110,  avIdx: 7 },
    { name: "Arjun_88",     score: 41350,  avIdx: 8 },
    { name: "Dev_King",     score: 165900, avIdx: 9 },
    { name: "Simran_K",     score: 72540,  avIdx: 10 },
    { name: "Aryan_99",     score: 58300,  avIdx: 11 }
  ].map(b => ({ ...b, bets: {} }));

  const sidePlayers = botPool.slice(0, 6);
  let onlineCount = 1018 + Math.floor(Math.random() * 19);
  const botChips = [10, 50, 100, 1000];
  const betBrands = brands.map(b => b.id);

  let phase = "betting"; // betting | spinning | result
  let timeLeft = 10;
  let activeChip = 10;
  let activeSlotIdx = 0;
  let winBrandId = null;
  const myBets = Object.fromEntries(brands.map(b => [b.id, 0]));
  let lastBets = {};
  const poolTotals = Object.fromEntries(brands.map(b => [b.id, b.base]));
  const history = ["mercedes", "mercedes", "audi", "mahindra", "audi", "tata", "porsche", "lamborghini", "tata", "audi", "bmw", "mercedes", "bmw", "ferrari"];

  // Header Left & Right
  const topLeft = el("div", "cr-top-left");
  const backBtn = button("", closeHubScreen);
  backBtn.className = "cr-ico-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkImg("car_roulette/btn_back.png"));
  const vipBtn = button("", () => showToast(tr("VIP")));
  vipBtn.className = "cr-pill-img";
  vipBtn.append(mkImg("car_roulette/btn_vip.png"));
  topLeft.append(backBtn, vipBtn);

  const topRight = el("div", "cr-top-right");
  const gearBtn = button("", () => openCrSettings());
  gearBtn.className = "cr-ico-btn";
  gearBtn.append(mkImg("car_roulette/btn_settings.png"));
  const menuBtn = button("", () => openCrMenu());
  menuBtn.className = "cr-pill-img cr-menu-btn";
  menuBtn.append(mkImg("car_roulette/btn_menu.png"));
  topRight.append(gearBtn, menuBtn);

  // Side Columns (Left 3 Players, Right 3 Players)
  function renderPlayerSlot(slot) {
    const pl = slot.pl;
    if (pl.av) {
      slot.avImg.src = pl.av;
      slot.avImg.hidden = false;
      slot.avSpr.hidden = true;
    } else {
      slot.avImg.hidden = true;
      slot.avSpr.hidden = false;
      applyAvatar(slot.avSpr, { avatarIndex: pl.avIdx ?? 0 });
    }
    slot.nm.textContent = pl.name;
    slot.sc.textContent = `★ ${pl.score}`;
  }

  function buildPlayerCol(startIdx, cls) {
    const col = el("aside", `cr-players-col ${cls}`);
    const badgeMap = { 0: "car_roulette/badge_winner.png", 3: "car_roulette/badge_lucky.png" };
    return {
      col,
      els: [0, 1, 2].map(offset => {
        const slotIdx = startIdx + offset;
        const pl = sidePlayers[slotIdx];
        const card = el("div", "cr-pcard");
        if (badgeMap[slotIdx]) {
          card.append(mkImg(badgeMap[slotIdx], "cr-pbadge"));
        }
        const avImg = mkImg(pl.av || "car_roulette/avatar_2.png", "cr-pav");
        const avSpr = el("span", "avatar-sprite cr-pav");
        const nm = el("span", "cr-pname", pl.name);
        const sc = el("strong", "cr-pscore", `★ ${pl.score}`);
        card.append(avImg, avSpr, nm, sc);
        col.append(card);
        const slot = { slotIdx, card, avImg, avSpr, nm, sc, pl };
        renderPlayerSlot(slot);
        return slot;
      })
    };
  }
  const leftCol = buildPlayerCol(0, "is-left");
  const rightCol = buildPlayerCol(3, "is-right");
  const sideSlots = [...leftCol.els, ...rightCol.els];

  // Center Column: Oval Track + History Strip + 2x4 Bet Board
  const center = el("main", "cr-center");

  // 1. Oval Track
  const ovalWrap = el("div", "cr-oval-wrap");
  ovalWrap.append(mkImg("car_roulette/oval_track.png", "cr-oval-bg"));
  const slotEls = trackSlots.map((s, idx) => {
    const dot = el("span", `cr-slot ${s.isLucky ? "is-lucky" : ""}`);
    dot.style.left = `${s.x}%`;
    dot.style.top = `${s.y}%`;
    ovalWrap.append(dot);
    return dot;
  });
  const crownHud = el("div", "cr-crown-hud");
  const hudPhase = el("strong", "", `${tr("Betting")} 10s`);
  const spinNowBtn = button(tr("SPIN NOW"), () => {
    if (phase === "betting") startSpin();
  });
  spinNowBtn.className = "cr-spin-now";
  crownHud.append(hudPhase, spinNowBtn);
  ovalWrap.append(crownHud);

  // 2. History Strip
  const histBar = el("div", "cr-hist-bar");
  function renderHistory() {
    histBar.replaceChildren(
      ...history.slice(-13).map((id, i, arr) => {
        const w = el("span", `cr-h-ico ${i === arr.length - 1 ? "is-last" : ""}`);
        w.append(mkImg(`car_roulette/logo_${id}.png`));
        return w;
      }),
      el("span", "cr-h-lucky", tr("Lucky"))
    );
  }

  // 3. 2x4 Betting Board
  const board = el("div", "cr-bet-board");
  const cardMap = {};
  for (const b of brands) {
    const c = button("", () => placeBet(b.id));
    c.className = "cr-bcard";
    const top = el("div", "cr-bc-top");
    const logo = mkImg(`car_roulette/logo_${b.id}.png`, "cr-bc-logo");
    const poolTxt = el("small", "cr-bc-pool", `0/${b.base}`);
    const star = el("span", "cr-bc-star", "★");
    top.append(logo, poolTxt, star);
    const multWrap = el("div", "cr-bc-mult");
    const multTxt = el("strong", "", `${b.mult}x`);
    const winHead = el("em", "", tr("WIN"));
    winHead.hidden = true;
    multWrap.append(winHead, multTxt);
    const chipPile = el("div", "cr-chip-pile");
    c.append(top, multWrap, chipPile);
    board.append(c);
    cardMap[b.id] = { c, poolTxt, star, multTxt, winHead, chipPile };
  }

  center.append(ovalWrap, histBar, board);

  // Bottom Footer Dock
  const footer = el("footer", "cr-footer");
  const footLeft = el("div", "cr-foot-left");
  const chatBtn = button("", () => showToast(tr("Place your bets!")));
  chatBtn.className = "cr-foot-ico";
  chatBtn.append(mkImg("car_roulette/btn_chat.png"));
  const onlineCntEl = el("b", "cr-online-cnt", String(onlineCount));
  const playersBtn = button("", () => showToast(`${tr("Online Players")}: ${onlineCount}`));
  playersBtn.className = "cr-foot-ico";
  playersBtn.append(mkImg("car_roulette/btn_players.png"), onlineCntEl);

  const mePill = button("", () => openAddCashScreen(500, openCarRouletteArena));
  mePill.className = "cr-me-pill";
  const meAv = el("span", "avatar-sprite cr-me-av");
  applyAvatar(meAv);
  const meInfo = el("div", "cr-me-info");
  const meBal = el("strong", "", `★ ${fmtAmt(totalRs())}`);
  meInfo.append(el("span", "", profile?.name || tr("Player")), meBal);
  mePill.append(meAv, meInfo);
  footLeft.append(chatBtn, playersBtn, mePill);

  const chipRow = el("div", "cr-chips");
  const chipVals = [10, 50, 100, 1000, 5000, 10000];
  const chipBtns = chipVals.map(v => {
    const b = button("", () => {
      activeChip = v;
      playTone(540, soundVolume, 0.05);
      syncUi();
    });
    b.className = "cr-chip-btn";
    b.append(mkImg(`car_roulette/chip_${v}.png`));
    chipRow.append(b);
    return { v, b };
  });

  const trendBtn = button("", () => openCrTrend());
  trendBtn.className = "cr-foot-ico";
  trendBtn.append(mkImg("car_roulette/btn_trend.png"));
  footer.append(footLeft, chipRow, trendBtn);

  const flyLayer = el("div", "cr-fly-layer");
  const toast = el("div", "dt-toast");
  toast.hidden = true;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    after(() => { toast.hidden = true; }, 2200);
  }

  function syncUi() {
    meBal.textContent = `★ ${fmtAmt(totalRs())}`;
    let hasBet = false;
    for (const b of brands) {
      const m = myBets[b.id];
      if (m > 0) hasBet = true;
      const card = cardMap[b.id];
      card.poolTxt.textContent = `${fmtAmt(m)}/${poolTotals[b.id]}`;
      card.star.classList.toggle("is-on", m > 0);
      const isWinner = phase === "result" && winBrandId === b.id;
      card.c.classList.toggle("is-win", isWinner);
      card.winHead.hidden = !isWinner;
      card.multTxt.textContent = isWinner ? `x${b.mult}` : `${b.mult}x`;
    }
    chipBtns.forEach(({ v, b }) => b.classList.toggle("is-active", activeChip === v));
    spinNowBtn.hidden = phase !== "betting";
    spinNowBtn.textContent = hasBet ? tr("SPIN NOW") : tr("SPIN");
  }

  function throwChip(fromEl, brandId, chipVal) {
    const cardObj = cardMap[brandId];
    const targetCard = cardObj?.c;
    if (!alive || !flyLayer.isConnected || !fromEl || !targetCard) return;
    const fr = fromEl.getBoundingClientRect();
    const trRect = targetCard.getBoundingClientRect();
    if (!fr.width || !trRect.width) return;
    const fx = fr.left + fr.width * 0.5;
    const fy = fr.top + fr.height * 0.5;
    const tx = trRect.left + trRect.width * (0.24 + Math.random() * 0.52);
    const ty = trRect.top + trRect.height * (0.38 + Math.random() * 0.36);
    const chip = mkImg(`car_roulette/chip_${chipVal}.png`, "cr-fly-chip");
    flyLayer.append(chip);
    const deposit = () => {
      if (chip.isConnected) chip.remove();
      if (!alive || phase !== "betting" || !cardObj.chipPile) return;
      if (cardObj.chipPile.childElementCount >= 28) cardObj.chipPile.firstChild.remove();
      const landed = mkImg(`car_roulette/chip_${chipVal}.png`, "cr-landed-chip");
      landed.style.left = `${((tx - trRect.left) / trRect.width * 100).toFixed(1)}%`;
      landed.style.top = `${((ty - trRect.top) / trRect.height * 100).toFixed(1)}%`;
      cardObj.chipPile.append(landed);
    };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && chip.animate) {
      const midX = (fx + tx) * 0.5;
      const midY = Math.min(fy, ty) - 26;
      const anim = chip.animate([
        { transform: `translate3d(${fx}px,${fy}px,0) translate(-50%,-50%) scale(1.12)` },
        { transform: `translate3d(${midX}px,${midY}px,0) translate(-50%,-50%) scale(1.06)`, offset: 0.55 },
        { transform: `translate3d(${tx}px,${ty}px,0) translate(-50%,-50%) scale(.62)` }
      ], { duration: 480, easing: "ease-in-out" });
      anim.onfinish = deposit;
      after(() => { if (chip.isConnected) deposit(); }, 540);
    } else {
      after(deposit, 120);
    }
  }

  function pulseToss(node) {
    if (!node) return;
    node.classList.remove("is-toss");
    void node.offsetWidth;
    node.classList.add("is-toss");
    after(() => node.classList.remove("is-toss"), 240);
  }

  function rotateSidePlayers() {
    const activeSet = new Set(sideSlots.map(s => s.pl));
    const bench = botPool.filter(b => !activeSet.has(b));
    if (!bench.length) return;
    // Rotate 2 to 3 slots each round so side players visibly swap and stay fresh
    const idxs = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));
    for (const i of idxs) {
      if (!bench.length) break;
      const incoming = bench.splice(Math.floor(Math.random() * bench.length), 1)[0];
      if (incoming.score < 8000) incoming.score += 25000 + Math.floor(Math.random() * 35000);
      incoming.bets = {};
      sideSlots[i].pl = incoming;
      renderPlayerSlot(sideSlots[i]);
    }
  }

  function placeBet(brandId) {
    if (phase !== "betting") {
      showToast(tr("Spinning..."));
      return;
    }
    if (totalRs() < activeChip) {
      showToast(tr("Insufficient balance — tap ADD."));
      return;
    }
    wallet.cash = Math.max(0, Math.round((wallet.cash - activeChip) * 100) / 100);
    saveWallet();
    renderPoints();
    myBets[brandId] += activeChip;
    poolTotals[brandId] += activeChip;
    playCoinDrop();
    throwChip(chipBtns.find(x => x.v === activeChip)?.b || mePill, brandId, activeChip);
    syncUi();
  }

  function pickWinnerBrand() {
    const totalW = brands.reduce((s, b) => s + b.weight, 0);
    let r = Math.random() * totalW;
    for (const b of brands) {
      r -= b.weight;
      if (r <= 0) return b.id;
    }
    return "bmw";
  }

  function startSpin() {
    if (phase !== "betting") return;
    phase = "spinning";
    winBrandId = null;
    lastBets = { ...myBets };
    hudPhase.textContent = tr("Spinning...");
    syncUi();

    const targetBrand = pickWinnerBrand();
    const candidates = trackSlots.map((s, i) => (s.brand === targetBrand ? i : -1)).filter(i => i >= 0);
    const targetIdx = candidates[Math.floor(Math.random() * candidates.length)];
    const laps = 2 + Math.floor(Math.random() * 2);
    const totalSteps = laps * trackSlots.length + ((targetIdx - activeSlotIdx + trackSlots.length) % trackSlots.length);

    let step = 0;
    function tick() {
      if (!alive) return;
      slotEls.forEach(s => s.classList.remove("is-lit"));
      activeSlotIdx = (activeSlotIdx + 1) % trackSlots.length;
      slotEls[activeSlotIdx].classList.add("is-lit");
      playTone(460 + (step % 6) * 45, soundVolume, 0.04);
      step++;
      if (step < totalSteps) {
        const prog = step / totalSteps;
        const delay = prog < 0.6 ? 55 : Math.round(65 + Math.pow((prog - 0.6) / 0.4, 2) * 260);
        after(tick, delay);
      } else {
        settleRound(targetBrand);
      }
    }
    after(tick, 60);
  }

  function settleRound(brandId) {
    phase = "result";
    winBrandId = brandId;
    const bObj = brandById[brandId];
    history.push(brandId);
    if (history.length > 20) history.shift();
    renderHistory();

    const winAmt = Math.round(myBets[brandId] * bObj.mult * 100) / 100;
    if (winAmt > 0) {
      wallet.cash = Math.round((wallet.cash + winAmt) * 100) / 100;
      wallet.freeTaskDone.winAmount = Math.min(50, (wallet.freeTaskDone.winAmount || 0) + Math.min(50, Math.round(winAmt)));
      saveWallet();
      renderPoints();
      playCoinDrop();
      hudPhase.textContent = `${tr("YOU WIN")} +₹${fmtAmt(winAmt)}`;
      showToast(`${bObj.name} ${bObj.mult}x · +₹${fmtAmt(winAmt)}`);
    } else {
      playTone(720, soundVolume, 0.14);
      hudPhase.textContent = `${bObj.name} ${bObj.mult}x`;
    }

    // Settle actual round bets for all 6 side players
    sideSlots.forEach(slot => {
      const won = (slot.pl.bets?.[brandId] || 0) * bObj.mult;
      if (won > 0) {
        slot.pl.score += won;
        pulseToss(slot.card);
      } else if (slot.pl.score < 5000) {
        slot.pl.score += 18000;
      }
      slot.sc.textContent = `★ ${slot.pl.score}`;
    });

    syncUi();
    after(startBetting, 3200);
  }

  function startBetting() {
    phase = "betting";
    winBrandId = null;
    timeLeft = 10;
    for (const b of brands) {
      myBets[b.id] = 0;
      poolTotals[b.id] = b.base + Math.floor(Math.random() * 600);
      cardMap[b.id]?.chipPile?.replaceChildren();
    }
    sideSlots.forEach(slot => {
      slot.pl.bets = {};
      slot.sc.textContent = `★ ${slot.pl.score}`;
    });
    rotateSidePlayers();
    hudPhase.textContent = `${tr("Betting")} ${timeLeft}s`;
    syncUi();
    after(runBotBets, 160);
  }

  // Round countdown
  every(() => {
    if (phase !== "betting") return;
    if (timeLeft <= 1) {
      startSpin();
      return;
    }
    timeLeft--;
    hudPhase.textContent = `${tr("Betting")} ${timeLeft}s`;
    syncUi();
  }, 1000);

  // Live side-player + online-crowd flying chip bets (chips + pool numbers only, no names)
  function runBotBets() {
    if (phase !== "betting") return;
    const activeTurnCount = 1 + Math.floor(Math.random() * 2);
    for (let k = 0; k < activeTurnCount; k++) {
      const slot = sideSlots[Math.floor(Math.random() * sideSlots.length)];
      const chip = botChips[Math.floor(Math.random() * (slot.pl.score > 20000 ? 4 : 3))];
      if (slot.pl.score >= chip) {
        const brandId = betBrands[Math.floor(Math.random() * betBrands.length)];
        slot.pl.score -= chip;
        slot.pl.bets[brandId] = (slot.pl.bets[brandId] || 0) + chip;
        poolTotals[brandId] += chip;
        slot.sc.textContent = `★ ${slot.pl.score}`;
        pulseToss(slot.card);
        const avOrigin = slot.avImg.hidden ? slot.avSpr : slot.avImg;
        throwChip(avOrigin, brandId, chip);
      }
    }
    if (Math.random() < 0.9) {
      const crowdBrand = betBrands[Math.floor(Math.random() * betBrands.length)];
      const crowdChip = botChips[Math.floor(Math.random() * 3)];
      poolTotals[crowdBrand] += crowdChip;
      pulseToss(playersBtn);
      throwChip(playersBtn, crowdBrand, crowdChip);
    }
    syncUi();
  }
  every(runBotBets, 480);
  after(runBotBets, 180);

  // Live fluctuating online player count
  every(() => {
    const delta = Math.floor(Math.random() * 11) - 5; // -5 .. +5
    onlineCount = Math.max(960, Math.min(1140, onlineCount + delta));
    onlineCntEl.textContent = String(onlineCount);
  }, 1400);

  function openCrTrend() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("Trend")), cx);
    const wrap = el("div", "cr-trend-grid");
    for (const id of [...history].reverse()) {
      const cell = el("div", "cr-trend-item");
      cell.append(mkImg(`car_roulette/logo_${id}.png`), el("strong", "", `${brandById[id].mult}x`));
      wrap.append(cell);
    }
    p.append(h, wrap);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  function openCrSettings() {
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

  function openCrMenu() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("Car Roulette")), cx);
    const wrap = el("div", "ra-settings-body");
    const bClear = button(tr("Clear Bets"), () => {
      if (phase !== "betting") return;
      let refund = 0;
      for (const b of brands) { refund += myBets[b.id]; myBets[b.id] = 0; }
      if (refund > 0) {
        wallet.cash = Math.round((wallet.cash + refund) * 100) / 100;
        saveWallet(); renderPoints(); syncUi();
      }
      p.close();
    });
    const bRebet = button(tr("Repeat Last Bet"), () => {
      if (phase !== "betting") return;
      const need = Object.values(lastBets).reduce((s, v) => s + v, 0);
      if (need <= 0) { showToast(tr("Place your bets!")); return; }
      if (totalRs() < need) { showToast(tr("Insufficient balance — tap ADD.")); return; }
      wallet.cash = Math.round((wallet.cash - need) * 100) / 100;
      saveWallet(); renderPoints();
      for (const b of brands) {
        const add = lastBets[b.id] || 0;
        myBets[b.id] += add;
        poolTotals[b.id] += add;
      }
      playCoinDrop(); syncUi(); p.close();
    });
    const bExit = button(tr("Return to lobby"), () => { p.close(); closeHubScreen(); });
    wrap.append(bClear, bRebet, bExit);
    p.append(h, wrap);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  hubScreen.replaceChildren(topLeft, topRight, leftCol.col, center, rightCol.col, footer, flyLayer, toast);
  hubScreen.hidden = false;
  slotEls[0].classList.add("is-lit");
  renderHistory();
  startBetting();
}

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
  ].forEach(s => preloadSfx(`chicken_road/snd_${s}.wav`));

  const windLoop = new Audio("chicken_road/snd_jungle_wind_loop.wav");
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
  canvas.append(mkImg("chicken_road/jungle_road.jpg", "ck-bg-road"));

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
    mkImg("chicken_road/tree_sway.webp", "ck-anim ck-tree-l"),
    mkImg("chicken_road/leaf_fall.webp", "ck-anim ck-leaf-fall")
  );

  // Top-Left Back Button + User Profile / Balance Plaque
  const backBtn = button("", closeHubScreen);
  backBtn.className = "ck-back-img-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkImg("chicken_road/ui_back.png"));

  const playerBtn = button("", () => {
    playSfxFile("chicken_road/snd_button_tap.wav", 0.35);
    openAddCashScreen(500, openChickenRoadArena);
  });
  playerBtn.className = "ck-player-panel";
  const ppImg = mkImg("chicken_road/ui_player_panel.png");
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
  const spImg = mkImg("chicken_road/ui_score_panel.png");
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
    const cpImg = mkImg(`chicken_road/cp_${baseCpImgs[i]}.png`);
    const cpAlt = el("span", "ck-cp-alt", "");
    cpAlt.hidden = true;
    cp.append(cpImg, cpAlt);
    checkpoints.push({ cp, cpImg, cpAlt });
    canvas.append(bar, cp);
  }

  // Chicken Character (idle chicken.png -> smooth hop Chicken_Hop.gif)
  const chickenEl = mkImg("chicken_road/chicken.png", "ck-chicken");
  chickenEl.style.left = "9.84%";
  const crashBadge = el("div", "ck-crash-badge");
  crashBadge.hidden = true;

  // Carved Wooden Bottom Bar (`layout.json` exact coordinates)
  const bottomBar = el("footer", "ck-bottom-bar");
  bottomBar.append(mkImg("chicken_road/ui_bottom_bar.png"));

  const amtWrap = el("div", "ck-amt-box");
  const amtImg = mkImg(`chicken_road/ui_amount_${betSteps[betIdx]}.png`);
  const minusHit = button("", () => {
    if (roundActive || betIdx <= 0) return;
    betIdx--;
    playSfxFile("chicken_road/snd_button_tap.wav", 0.35);
    syncUi();
  });
  minusHit.className = "ck-step-hit is-minus";
  minusHit.setAttribute("aria-label", tr("Decrease bet"));
  const plusHit = button("", () => {
    if (roundActive || betIdx >= betSteps.length - 1) return;
    betIdx++;
    playSfxFile("chicken_road/snd_button_tap.wav", 0.35);
    syncUi();
  });
  plusHit.className = "ck-step-hit is-plus";
  plusHit.setAttribute("aria-label", tr("Increase bet"));
  amtWrap.append(amtImg, minusHit, plusHit);

  const modeBtn = button("", () => {
    if (roundActive) return;
    diffIdx = (diffIdx + 1) % difficulties.length;
    playSfxFile("chicken_road/snd_button_tap.wav", 0.35);
    syncUi();
  });
  modeBtn.className = "ck-mode-box";
  const modeImg = mkImg(`chicken_road/ui_mode_${difficulties[diffIdx].key}.png`);
  modeBtn.append(modeImg);

  const playBtn = button("", () => {
    syncJungleAudio();
    if (!roundActive) startRound();
    else if (!hopping) stepForward();
  });
  playBtn.className = "ck-play-img-btn";
  const playImg = mkImg("chicken_road/ui_play.png");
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
    const vehEl = mkImg(`chicken_road/veh_${vname}.png`, `ck-veh${downNative.has(vname) ? "" : " is-rot180"}`);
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
        playSfxFile("chicken_road/snd_vehicle_pass.wav", 0.16);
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
      playSfxFile(Math.random() < 0.5 ? "chicken_road/snd_leaves_rustle.wav" : "chicken_road/snd_falling_leaf.wav", 0.14);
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
    amtImg.src = `chicken_road/ui_amount_${currentStake()}.png`;
    modeImg.src = `chicken_road/ui_mode_${difficulties[diffIdx].key}.png`;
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
    chickenEl.src = "chicken_road/chicken.png";
    chickenEl.style.left = "9.84%";
    crashBadge.hidden = true;
    currentLane = 0;
    roundActive = false;
    hopping = false;
    syncUi();
  }

  function startRound() {
    const stake = currentStake();
    if (totalRs() < stake) {
      playSfxFile("chicken_road/snd_button_tap.wav", 0.35);
      showToast(tr("Insufficient balance — tap ADD."));
      openAddCashScreen(stake, openChickenRoadArena);
      return;
    }
    playSfxFile("chicken_road/snd_button_tap.wav", 0.35);
    wallet.cash = Math.max(0, Math.round((wallet.cash - stake) * 100) / 100);
    saveWallet();
    renderPoints();
    roundActive = true;
    currentLane = 0;
    hazardLane = rollHazardLane();
    crashBadge.hidden = true;
    chickenEl.classList.remove("is-crash");
    syncUi();
    stepForward();
  }

  function stepForward() {
    if (!roundActive || hopping || currentLane >= 6) return;
    hopping = true;
    const nextLane = currentLane + 1;
    chickenEl.src = "chicken_road/chicken_hop.gif";
    chickenEl.classList.add("is-hop");
    chickenEl.style.left = `${laneXs[nextLane - 1]}%`;
    playSfxFile("chicken_road/snd_chicken_hop.wav", 0.42);

    after(() => {
      chickenEl.classList.remove("is-hop");
      chickenEl.src = "chicken_road/chicken.png";
      if (!alive || !roundActive) return;
      if (nextLane === hazardLane) {
        spawnCar(nextLane, 4, 185);
        playSfxFile("chicken_road/snd_vehicle_pass.wav", 0.48);
        after(() => {
          if (!alive) return;
          chickenEl.classList.add("is-crash");
          crashBadge.textContent = "CRASH!";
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
        playSfxFile("chicken_road/snd_checkpoint.wav", 0.42);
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
    playSfxFile("chicken_road/snd_finish.wav", 0.48);
    playCoinDrop();
    showToast(`${tr("YOU WIN")} +₹${fmtAmt(win)} (${difficulties[diffIdx].mults[currentLane - 1]}x)`);
    roundActive = false;
    hopping = false;
    syncUi();
    after(resetToCurb, 950);
  }

  hubScreen.replaceChildren(canvas);
  hubScreen.hidden = false;
  syncUi();
}

function openAndarBaharArena(backFn = null) {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = backFn;
  hubScreen.className = "hub-andar-bahar";
  inGameMusic = "none";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(false); } catch {}

  let alive = true;
  const timers = [];
  const intervals = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  const every = (fn, ms) => { const id = setInterval(() => { if (alive) fn(); }, ms); intervals.push(id); return id; };
  hubCleanup = () => {
    alive = false;
    timers.forEach(clearTimeout);
    intervals.forEach(clearInterval);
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

  const ranks = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king"];
  const suits = ["spades", "hearts", "diamonds", "clubs"];
  const buildDeck = () => {
    const d = [];
    for (const r of ranks) for (const s of suits) d.push({ rank: r, suit: s });
    for (let i = d.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [d[i], d[j]] = [d[j], d[i]];
    }
    return d;
  };
  const cardSrc = c => `cards/${c.rank}_of_${c.suit}.svg`;

  const seatCoords = [
    { id: "riya", x: 15.5, y: 31.0 },
    { id: "aman", x: 10.5, y: 56.5 },
    { id: "neha", x: 86.0, y: 31.0 },
    { id: "dev",  x: 89.8, y: 56.5 }
  ];
  const randBal = () => 550 + Math.floor(Math.random() * 2450);
  const botPool = [
    { name: "Riya",        av: "andar_bahar/portraits/riya.png" },
    { name: "Aman",        av: "andar_bahar/portraits/aman.png" },
    { name: "Neha",        av: "andar_bahar/portraits/neha.png" },
    { name: "Dev",         av: "andar_bahar/portraits/dev.png" },
    { name: "Karan_VIP",   avIdx: 2 },
    { name: "Priya_Luck",  av: "car_roulette/avatar_2.png" },
    { name: "Mr Lalit",    av: "car_roulette/avatar_3.png" },
    { name: "Arjun_88",    avIdx: 8 },
    { name: "Simran_K",    avIdx: 10 },
    { name: "Rohan_Boss",  avIdx: 6 },
    { name: "Ram Prasad",  av: "teen_patti/av_ram_prasad.png" },
    { name: "Rahul_R",     av: "teen_patti/av_rahul_rathod.png" },
    { name: "player_qzc",  av: "car_roulette/avatar_7.png" },
    { name: "Vikram_Pro",  avIdx: 4 },
    { name: "Ananya_77",   avIdx: 3 },
    { name: "Aryan_99",    avIdx: 11 }
  ].map(b => ({ ...b, bal: randBal() }));
  const seatPlayers = [...botPool].sort(() => Math.random() - 0.5).slice(0, 4);

  const chipValues = [20, 50, 100, 500, 1000];
  const chipXs = { 20: 38.0, 50: 49.8, 100: 61.2, 500: 73.1, 1000: 84.9 };

  let onlineCount = 890 + Math.floor(Math.random() * 320);
  let activeChip = 100;
  let phase = "betting"; // betting | dealing | result
  let timeLeft = 12;
  let deck = [];
  let gameCard = null;
  let andarCards = [];
  let baharCards = [];
  let winSide = null;
  let myBets = { andar: 0, bahar: 0 };
  let poolTotals = { andar: 0, bahar: 0 };
  let botBets = [];
  let roundTickId = null;
  let isFirstRound = true;

  const stage = el("div", "ab-stage");
  stage.append(mkImg("andar_bahar/layers/foreground.png", "ab-fg"));

  // Top navigation hitboxes matching layout.json
  const backBtn = button("", closeHubScreen);
  backBtn.className = "ab-hit-btn ab-back-hit";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));

  const addBtn = button("", () => openAddCashScreen(500, () => openAndarBaharArena(backFn)));
  addBtn.className = "ab-hit-btn ab-add-hit";
  addBtn.setAttribute("aria-label", tr("Add Cash"));

  const setBtn = button("", openAbSettings);
  setBtn.className = "ab-hit-btn ab-set-hit";
  setBtn.setAttribute("aria-label", tr("Settings"));

  // Header live online count + timer masks
  const onlineMask = el("div", "ab-online-mask");
  const onlineVal = el("strong", "", String(onlineCount));
  onlineMask.append(onlineVal);

  const timerMask = el("div", "ab-timer-mask");
  const timerVal = el("strong", "", "00:12");
  timerMask.append(timerVal);

  // Dynamic rotating player seats (avatar, name, live balance)
  const seatSlots = seatCoords.map((coord, idx) => {
    const avBox = el("div", `ab-seat-av is-${coord.id}`);
    const avImg = mkImg("", "");
    const avSpr = el("span", "avatar-sprite");
    avBox.append(avImg, avSpr);
    const nmBox = el("div", `ab-seat-name is-${coord.id}`);
    const nmLbl = el("span", "", "");
    nmBox.append(nmLbl);
    const balBox = el("div", `ab-seat-bal is-${coord.id}`);
    const balLbl = el("span", "", "");
    balBox.append(balLbl);
    stage.append(avBox, nmBox, balBox);
    return { coord, idx, avImg, avSpr, nmLbl, balLbl };
  });

  function renderSeatSlot(slot) {
    const pl = seatPlayers[slot.idx];
    if (pl.av) {
      slot.avImg.src = pl.av;
      slot.avImg.hidden = false;
      slot.avSpr.hidden = true;
    } else {
      slot.avImg.hidden = true;
      slot.avSpr.hidden = false;
      applyAvatar(slot.avSpr, { avatarIndex: pl.avIdx ?? 0 });
    }
    slot.nmLbl.textContent = pl.name;
    slot.balLbl.textContent = `Balance: ${Math.max(0, Math.round(pl.bal)).toLocaleString("en-IN")}`;
  }

  function rotateAbPlayers() {
    const activeSet = new Set(seatPlayers);
    const bench = botPool.filter(b => !activeSet.has(b));
    if (!bench.length) return;
    const swapIdxs = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));
    for (const i of swapIdxs) {
      if (!bench.length) break;
      const incoming = bench.splice(Math.floor(Math.random() * bench.length), 1)[0];
      incoming.bal = randBal();
      seatPlayers[i] = incoming;
      renderSeatSlot(seatSlots[i]);
    }
  }

  // Local player name & balance masks
  const localNameMask = el("div", "ab-local-name");
  const localNameEl = el("strong", "", profile?.name || tr("Local Guest"));
  localNameMask.append(localNameEl);

  const localBalMask = el("div", "ab-local-bal");
  const localBalEl = el("strong", "", `Balance: ₹${fmtAmt(totalRs())}`);
  localBalMask.append(localBalEl);

  // Table felt masks & interactive betting panels
  const andarMask = el("div", "ab-felt-mask is-andar");
  const gameMask = el("div", "ab-felt-mask is-game");
  const baharMask = el("div", "ab-felt-mask is-bahar");

  const andarZone = button("", () => placeBet("andar"));
  andarZone.className = "ab-side-zone is-andar";
  andarZone.setAttribute("aria-label", "Andar");

  const baharZone = button("", () => placeBet("bahar"));
  baharZone.className = "ab-side-zone is-bahar";
  baharZone.setAttribute("aria-label", "Bahar");

  const andarMatch = el("div", "ab-match-badge is-andar");
  andarMatch.hidden = true;
  andarMatch.append(mkImg("andar_bahar/effects/match_glow.webp"));

  const baharMatch = el("div", "ab-match-badge is-bahar");
  baharMatch.hidden = true;
  baharMatch.append(mkImg("andar_bahar/effects/match_glow.webp"));

  const andarCardSlot = el("div", "ab-card-slot is-andar");
  const gameCardSlot = el("div", "ab-card-slot is-game");
  const baharCardSlot = el("div", "ab-card-slot is-bahar");

  const andarAmtMask = el("div", "ab-amt-mask is-andar");
  const andarAmtVal = el("span", "ab-amt-val", "0");
  andarAmtMask.append(el("span", "ab-amt-star", "★"), andarAmtVal);

  const baharAmtMask = el("div", "ab-amt-mask is-bahar");
  const baharAmtVal = el("span", "ab-amt-val", "0");
  baharAmtMask.append(el("span", "ab-amt-star", "★"), baharAmtVal);

  const andarMyBet = el("div", "ab-my-bet is-andar");
  andarMyBet.hidden = true;
  const baharMyBet = el("div", "ab-my-bet is-bahar");
  baharMyBet.hidden = true;

  // 5 selectable milestone chips (20, 50, 100, 500, 1000)
  const chipBtns = chipValues.map(val => {
    const b = button("", () => {
      activeChip = val;
      playTone(540, soundVolume, 0.04);
      syncChips();
    });
    b.className = `ab-chip-btn is-${val}`;
    b.setAttribute("aria-label", `Bet ${val}`);
    stage.append(b);
    return [val, b];
  });

  const flyLayer = el("div", "ab-fly-layer");
  const bannerToast = el("div", "ab-banner-toast");
  bannerToast.hidden = true;

  function showBanner(msg, isWin = false, ms = 2400) {
    bannerToast.textContent = msg;
    bannerToast.classList.toggle("is-win", isWin);
    bannerToast.hidden = false;
    after(() => { bannerToast.hidden = true; }, ms);
  }

  function syncChips() {
    for (const [val, b] of chipBtns) {
      b.classList.toggle("is-active", val === activeChip);
    }
  }

  function renderSlotCards(slot, cards, side) {
    if (!cards.length) {
      const ph = el("div", "ab-card-empty", phase === "betting" ? tr("BET") : "");
      slot.replaceChildren(ph);
      return;
    }
    const trail = cards.length > 1 ? [el("div", "ab-card-trail")] : [];
    const topCard = cards[cards.length - 1];
    const cardEl = el("div", `ab-card${side === "andar" ? " is-andar-tilt" : side === "bahar" ? " is-bahar-tilt" : ""}`);
    if (winSide && winSide === side && topCard.rank === gameCard?.rank) {
      cardEl.classList.add("is-win");
    }
    cardEl.append(mkImg(cardSrc(topCard)));
    slot.replaceChildren(...trail, cardEl);
  }

  function syncUi() {
    onlineVal.textContent = String(onlineCount);
    localNameEl.textContent = profile?.name || tr("Local Guest");
    localBalEl.textContent = `Balance: ₹${fmtAmt(totalRs())}`;
    for (const slot of seatSlots) {
      renderSeatSlot(slot);
    }

    timerMask.classList.toggle("is-urgent", phase === "betting" && timeLeft <= 3);
    timerMask.classList.toggle("is-dealing", phase !== "betting");
    if (phase === "betting") {
      timerVal.textContent = `00:${String(timeLeft).padStart(2, "0")}`;
    } else if (phase === "dealing") {
      timerVal.textContent = tr("DEALING");
    } else {
      timerVal.textContent = winSide === "andar" ? "ANDAR" : "BAHAR";
    }

    andarZone.classList.toggle("is-disabled", phase !== "betting");
    baharZone.classList.toggle("is-disabled", phase !== "betting");
    andarZone.classList.toggle("is-win", winSide === "andar");
    baharZone.classList.toggle("is-win", winSide === "bahar");

    andarMatch.hidden = winSide !== "andar";
    baharMatch.hidden = winSide !== "bahar";

    andarAmtVal.textContent = poolTotals.andar.toLocaleString("en-IN");
    baharAmtVal.textContent = poolTotals.bahar.toLocaleString("en-IN");

    andarMyBet.hidden = myBets.andar <= 0;
    if (myBets.andar > 0) andarMyBet.textContent = `${tr("You")}: ₹${fmtAmt(myBets.andar)}`;
    baharMyBet.hidden = myBets.bahar <= 0;
    if (myBets.bahar > 0) baharMyBet.textContent = `${tr("You")}: ₹${fmtAmt(myBets.bahar)}`;

    renderSlotCards(gameCardSlot, gameCard ? [gameCard] : [], "game");
    renderSlotCards(andarCardSlot, andarCards, "andar");
    renderSlotCards(baharCardSlot, baharCards, "bahar");
  }

  function flyChip(fromX, fromY, side, val) {
    const toX = side === "andar" ? 33 + (Math.random() - 0.5) * 8 : 67 + (Math.random() - 0.5) * 8;
    const toY = 48 + (Math.random() - 0.5) * 8;
    const chip = el("div", "ab-fly-chip", String(val));
    chip.style.left = `${fromX}%`;
    chip.style.top = `${fromY}%`;
    flyLayer.append(chip);
    const anim = chip.animate(
      [
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        { transform: `translate(calc(-50% + ${toX - fromX}cqw), calc(-50% + ${(toY - fromY) * 0.5628}cqw)) scale(.82)`, opacity: 0.95 }
      ],
      { duration: 360, easing: "cubic-bezier(.22,.82,.28,1)", fill: "forwards" }
    );
    anim.onfinish = () => chip.remove();
  }

  function flyCardFromDeck(side, onLand) {
    const toX = side === "andar" ? 34.35 : side === "bahar" ? 66.35 : 50.22;
    const toY = side === "andar" ? 48.45 : side === "bahar" ? 46.85 : 47.55;
    const fc = el("div", "ab-fly-card");
    fc.style.left = "71%";
    fc.style.top = "20%";
    fc.append(mkImg("andar_bahar/deck/card_back.png"));
    flyLayer.append(fc);
    const dx = toX - 71;
    const dy = toY - 20;
    const anim = fc.animate(
      [
        { transform: "translate(-50%,-50%) scale(.75) rotate(-10deg)", opacity: 0.95 },
        { transform: `translate(calc(-50% + ${dx}cqw), calc(-50% + ${dy * 0.5628}cqw)) scale(1.02) rotate(0deg)`, opacity: 1 }
      ],
      { duration: 240, easing: "cubic-bezier(.2,.86,.3,1)", fill: "forwards" }
    );
    anim.onfinish = () => {
      fc.remove();
      if (alive) onLand();
    };
  }

  function placeBet(side) {
    if (phase !== "betting") {
      showBanner(tr("Wait for next round"));
      return;
    }
    if (totalRs() < activeChip) {
      playTone(180, soundVolume, 0.14);
      showBanner(tr("Insufficient balance — tap + ADD."));
      return;
    }
    wallet.cash = Math.max(0, Math.round((wallet.cash - activeChip) * 100) / 100);
    saveWallet();
    renderPoints();
    myBets[side] += activeChip;
    poolTotals[side] += activeChip;
    playCoinDrop();
    flyChip(chipXs[activeChip] ?? 61.2, 84, side, activeChip);
    syncUi();
  }

  function spawnBotBet() {
    if (!alive || phase !== "betting") return;
    const idx = Math.floor(Math.random() * seatPlayers.length);
    const b = seatPlayers[idx];
    const coord = seatCoords[idx];
    const side = Math.random() < 0.5 ? "andar" : "bahar";
    const amt = [20, 50, 100, 100, 500][Math.floor(Math.random() * 5)];
    if (b.bal < amt) b.bal += 1200;
    b.bal -= amt;
    poolTotals[side] += amt;
    botBets.push({ bot: b, side, amt });
    flyChip(coord.x, coord.y, side, amt);
    const pop = el("div", "ab-seat-pop", `${side === "andar" ? "A" : "B"} ₹${amt}`);
    pop.style.left = `${coord.x}%`;
    pop.style.top = `${coord.y - 4}%`;
    stage.append(pop);
    after(() => pop.remove(), 1100);
    syncUi();
  }

  function finishRound(matchedSide) {
    phase = "result";
    winSide = matchedSide;
    const myWin = myBets[matchedSide] * 2;
    if (myWin > 0) {
      wallet.cash = Math.round((wallet.cash + myWin) * 100) / 100;
      saveWallet();
      renderPoints();
      playDiamondSfx();
      playCoinDrop();
      showBanner(`${matchedSide.toUpperCase()} MATCH · +₹${fmtAmt(myWin)}`, true, 3000);
    } else {
      const lost = myBets.andar + myBets.bahar;
      if (lost > 0) playTone(210, soundVolume, 0.16);
      showBanner(`${matchedSide.toUpperCase()} ${tr("MATCH")}!`, false, 2600);
    }
    for (const entry of botBets) {
      if (entry.side === matchedSide) entry.bot.bal += entry.amt * 2;
    }
    syncUi();
    after(startRound, 3200);
  }

  function dealNextCard(side) {
    if (!alive || phase !== "dealing") return;
    if (!deck.length) deck = buildDeck();
    const nextCard = deck.pop();
    playTone(360, soundVolume, 0.04);
    flyCardFromDeck(side, () => {
      if (phase !== "dealing") return;
      if (side === "andar") andarCards.push(nextCard);
      else baharCards.push(nextCard);
      if (nextCard.rank === gameCard.rank) {
        finishRound(side);
        return;
      }
      syncUi();
      after(() => dealNextCard(side === "andar" ? "bahar" : "andar"), 420);
    });
  }

  function startDealing() {
    if (!alive) return;
    phase = "dealing";
    syncUi();
    // Classic Andar Bahar: black Game Card starts on Andar, red starts on Bahar
    const firstSide = (gameCard.suit === "spades" || gameCard.suit === "clubs") ? "andar" : "bahar";
    after(() => dealNextCard(firstSide), 320);
  }

  function startRound() {
    if (!alive) return;
    if (roundTickId) { clearInterval(roundTickId); roundTickId = null; }
    if (isFirstRound) isFirstRound = false;
    else rotateAbPlayers();
    phase = "betting";
    timeLeft = 12;
    deck = buildDeck();
    gameCard = deck.pop();
    andarCards = [];
    baharCards = [];
    winSide = null;
    myBets = { andar: 0, bahar: 0 };
    poolTotals = { andar: 0, bahar: 0 };
    botBets = [];
    onlineCount = Math.max(820, Math.min(1380, onlineCount + Math.floor(Math.random() * 17) - 8));
    syncUi();
    flyCardFromDeck("game", () => syncUi());

    // Initial crowd bets so table feels alive immediately
    after(spawnBotBet, 450);
    after(spawnBotBet, 950);

    roundTickId = every(() => {
      if (phase !== "betting") return;
      timeLeft--;
      if (timeLeft <= 3 && timeLeft > 0) playTone(760, soundVolume, 0.04);
      if (Math.random() < 0.7) spawnBotBet();
      if (timeLeft <= 0) {
        clearInterval(roundTickId);
        roundTickId = null;
        startDealing();
      } else {
        syncUi();
      }
    }, 1000);
  }

  // Continuously update online player count every 2.4s
  every(() => {
    onlineCount = Math.max(820, Math.min(1380, onlineCount + Math.floor(Math.random() * 13) - 6));
    onlineVal.textContent = String(onlineCount);
  }, 2400);

  function openAbSettings() {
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
    const bExit = button(tr("Return to lobby"), () => { p.close(); closeHubScreen(); });
    wrap.append(bExit);
    p.append(h, wrap);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  stage.append(
    backBtn, addBtn, setBtn,
    onlineMask, timerMask,
    localNameMask, localBalMask,
    andarMask, gameMask, baharMask,
    andarCardSlot, gameCardSlot, baharCardSlot,
    andarMatch, baharMatch,
    andarAmtMask, baharAmtMask,
    andarMyBet, baharMyBet,
    andarZone, baharZone,
    flyLayer, bannerToast
  );
  hubScreen.replaceChildren(stage);
  hubScreen.hidden = false;
  syncChips();
  startRound();
}

function openLudoBetLobby() {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-ludo-royal";
  inGameMusic = "none";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(true); } catch {}

  let stayPortrait = false;
  hubCleanup = () => {
    if (!stayPortrait) {
      try { window.CodexTts?.setPortrait?.(false); } catch {}
    }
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

  const stakes = [
    { fee: 0,   label: "FREE", sub: "Practice Match", win: "Practice" },
    { fee: 10,  label: "₹10",  sub: "4 Players · 1 Winner", win: "Win ₹40" },
    { fee: 20,  label: "₹20",  sub: "4 Players · 1 Winner", win: "Win ₹80" },
    { fee: 50,  label: "₹50",  sub: "4 Players · 1 Winner", win: "Win ₹200", popular: true },
    { fee: 100, label: "₹100", sub: "4 Players · 1 Winner", win: "Win ₹400" },
    { fee: 500, label: "₹500", sub: "4 Players · 1 Winner", win: "Win ₹2,000" }
  ];
  let selectedFee = totalRs() >= 50 ? 50 : totalRs() >= 10 ? 10 : 0;

  const stage = el("div", "ld-stage");
  const wrap = el("div", "ld-lob-wrap");

  const top = el("div", "ld-lob-top");
  const backBtn = button("", closeHubScreen);
  backBtn.className = "ld-lob-ico";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkImg("ludo_royal/controls/back.png"));

  const logo = mkImg("ludo_royal/header/ludo_logo.png", "ld-lob-logo");

  const walBox = el("div", "ld-lob-wallet");
  const walVal = el("strong", "", `₹${fmtAmt(totalRs())}`);
  const addBtn = button(`+ ${tr("Add")}`, () => {
    stayPortrait = true;
    openAddCashScreen(500, openLudoBetLobby);
  });
  addBtn.className = "ld-lob-add";
  walBox.append(walVal, addBtn);
  top.append(backBtn, logo, walBox);

  const head = el("div", "ld-lob-head");
  head.append(
    el("h2", "", tr("Select Bet Amount")),
    el("p", "", tr("Choose entry fee to start Ludo Royale"))
  );

  const grid = el("div", "ld-lob-grid");
  const cardEls = stakes.map(st => {
    const card = button("", () => {
      playTone(520, soundVolume, 0.05);
      selectedFee = st.fee;
      syncBetUi();
    });
    card.className = `ld-bet-card${st.popular ? " is-popular" : ""}`;
    card.append(
      el("strong", "ld-bet-fee", st.label),
      el("span", "ld-bet-win", tr(st.win)),
      el("small", "ld-bet-sub", tr(st.sub))
    );
    grid.append(card);
    return [st, card];
  });

  const playWrap = el("div", "ld-lob-play-wrap");
  const playBtn = button("", () => {
    if (selectedFee > 0 && totalRs() < selectedFee) {
      playTone(180, soundVolume, 0.14);
      showLobToast(tr("Insufficient balance — tap + ADD."));
      return;
    }
    playTone(620, soundVolume, 0.06);
    stayPortrait = true;
    openLudoRoyaleArena(selectedFee, openLudoBetLobby);
  });
  playBtn.className = "ld-lob-play";
  playWrap.append(playBtn);

  const toast = el("div", "ld-toast");
  toast.hidden = true;
  function showLobToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    setTimeout(() => { toast.hidden = true; }, 2200);
  }

  function syncBetUi() {
    walVal.textContent = `₹${fmtAmt(totalRs())}`;
    for (const [st, card] of cardEls) {
      card.classList.toggle("is-selected", st.fee === selectedFee);
    }
    playBtn.textContent = selectedFee === 0
      ? tr("PLAY FREE")
      : `${tr("PLAY")} · ₹${selectedFee}`;
  }

  wrap.append(top, head, grid, playWrap);
  stage.append(wrap, toast);
  hubScreen.replaceChildren(stage);
  hubScreen.hidden = false;
  syncBetUi();
}

function openLudoRoyaleArena(selectedFee = 50, backFn = openLudoBetLobby) {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = backFn;
  hubScreen.className = "hub-ludo-royal";
  inGameMusic = "none";
  syncMusic();
  try { window.CodexTts?.setPortrait?.(true); } catch {}

  let alive = true;
  let stayPortrait = false;
  const timers = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  hubCleanup = () => {
    alive = false;
    timers.forEach(clearTimeout);
    if (!stayPortrait && !hubBackHandler) {
      try { window.CodexTts?.setPortrait?.(false); } catch {}
    }
  };

  [
    "ludo_royal/audio/Dice_Roll.wav",
    "ludo_royal/audio/Pawn_Step.wav",
    "ludo_royal/audio/Winner.wav"
  ].forEach(preloadSfx);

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

  // True 15x15 standard Ludo grid coordinates (% of square board)
  const cellCenter = idx => +(((idx + 0.5) / 15) * 100).toFixed(2);
  const gx = Array.from({ length: 15 }, (_, i) => cellCenter(i));
  const gy = Array.from({ length: 15 }, (_, i) => cellCenter(i));

  // Standard 52-cell clockwise outer loop starting at Green Start (1, 6)
  const track = [
    [1, 6], [2, 6], [3, 6], [4, 6], [5, 6],
    [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0],
    [7, 0],
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
    [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6],
    [14, 7],
    [14, 8], [13, 8], [12, 8], [11, 8], [10, 8], [9, 8],
    [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14],
    [7, 14],
    [6, 14], [6, 13], [6, 12], [6, 11], [6, 10], [6, 9],
    [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    [0, 7], [0, 6]
  ];
  const safeTracks = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

  const colorCfg = {
    green: {
      start: 0,
      yard: [[1.75, 1.75], [4.25, 1.75], [1.75, 4.25], [4.25, 4.25]].map(([x, y]) => [+(x / 15 * 100).toFixed(2), +(y / 15 * 100).toFixed(2)]),
      home: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
      finish: [+(6.45 / 15 * 100).toFixed(2), 50]
    },
    yellow: {
      start: 13,
      yard: [[10.75, 1.75], [13.25, 1.75], [10.75, 4.25], [13.25, 4.25]].map(([x, y]) => [+(x / 15 * 100).toFixed(2), +(y / 15 * 100).toFixed(2)]),
      home: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
      finish: [50, +(6.45 / 15 * 100).toFixed(2)]
    },
    blue: {
      start: 26,
      yard: [[10.75, 10.75], [13.25, 10.75], [10.75, 13.25], [13.25, 13.25]].map(([x, y]) => [+(x / 15 * 100).toFixed(2), +(y / 15 * 100).toFixed(2)]),
      home: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
      finish: [+(8.55 / 15 * 100).toFixed(2), 50]
    },
    red: {
      start: 39,
      yard: [[1.75, 10.75], [4.25, 10.75], [1.75, 13.25], [4.25, 13.25]].map(([x, y]) => [+(x / 15 * 100).toFixed(2), +(y / 15 * 100).toFixed(2)]),
      home: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
      finish: [50, +(8.55 / 15 * 100).toFixed(2)]
    }
  };

  const botPool = [
    { name: "Imran",      av: "ludo_royal/players/imran/avatar.png" },
    { name: "Ammy",       av: "ludo_royal/players/ammy/avatar.png" },
    { name: "Manya",      av: "ludo_royal/players/manya/avatar.png" },
    { name: "Rajesh",     av: "ludo_royal/players/rajesh/avatar.png" },
    { name: "Karan_VIP",  avIdx: 2 },
    { name: "Simran_K",   avIdx: 10 },
    { name: "Arjun_88",   avIdx: 8 },
    { name: "Priya_Luck", av: "car_roulette/avatar_2.png" },
    { name: "Mr Lalit",   av: "car_roulette/avatar_3.png" },
    { name: "S.G.K",      avIdx: 1 },
    { name: "Ram Prasad", av: "teen_patti/av_ram_prasad.png" },
    { name: "Rahul_R",    av: "teen_patti/av_rahul_rathod.png" },
    { name: "Vikram_Pro", avIdx: 4 },
    { name: "Ananya_77",  avIdx: 3 }
  ];
  const randBal = () => 620 + Math.floor(Math.random() * 1950);

  const turnOrder = ["blue", "red", "green", "yellow"]; // clockwise starting with Human (blue)
  const pipMaps = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  let seats = {};
  let pawns = [];
  let turnIdx = 0;
  let diceValue = 5;
  let phase = "roll"; // roll | rolling | pick | moving | over
  let movableIds = new Set();
  let potAmount = 200;
  let entryFee = 50;

  const stage = el("div", "ld-stage");

  const backBtn = button("", () => {
    stayPortrait = Boolean(backFn);
    closeHubScreen();
  });
  backBtn.className = "ld-img-btn ld-back-btn";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  backBtn.append(mkImg("ludo_royal/controls/back.png"));

  const logoWrap = el("div", "ld-logo");
  logoWrap.append(mkImg("ludo_royal/header/ludo_logo.png"));

  const setBtn = button("", openLdSettings);
  setBtn.className = "ld-img-btn ld-set-btn";
  setBtn.setAttribute("aria-label", tr("Settings"));
  setBtn.append(mkImg("ludo_royal/controls/settings.png"));

  const amtPanel = el("div", "ld-amount-panel");
  const amtVal = el("strong", "ld-amount-val", "200");
  amtPanel.append(mkImg("ludo_royal/header/amount_panel.png"), amtVal);

  // 4 Player Seats
  const seatEls = Object.fromEntries(["green", "yellow", "red", "blue"].map(color => {
    const box = el("div", `ld-seat is-${color}`);
    const avWrap = el("div", "ld-seat-av");
    const avImg = mkImg("", "");
    const avSpr = el("span", "avatar-sprite");
    avWrap.append(avImg, avSpr);
    const plate = el("div", "ld-seat-plate");
    const nm = el("strong", "ld-seat-name", "");
    const bal = el("span", "ld-seat-bal", "");
    plate.append(nm, bal);
    box.append(avWrap, plate);
    stage.append(box);
    return [color, { box, avImg, avSpr, nm, bal }];
  }));

  // True 15x15 Ludo Board using Ludo_Royal_Assets homes & tiles + Pawns Layer
  const boardWrap = el("div", "ld-board-wrap");
  const boardGrid = el("div", "ld-board-grid");
  const homeAreas = [
    ["green", 1, 1],
    ["yellow", 10, 1],
    ["red", 1, 10],
    ["blue", 10, 10]
  ];
  for (const [color, gc, gr] of homeAreas) {
    const hb = el("div", "ld-home-box");
    hb.style.gridColumn = `${gc} / span 6`;
    hb.style.gridRow = `${gr} / span 6`;
    hb.append(mkImg(`ludo_royal/board/homes/${color}.png`));
    boardGrid.append(hb);
  }
  const finBox = el("div", "ld-finish-box");
  finBox.style.gridColumn = "7 / span 3";
  finBox.style.gridRow = "7 / span 3";
  finBox.append(mkImg("ludo_royal/board/tiles/finish.png"));
  boardGrid.append(finBox);

  const coloredTiles = new Map();
  for (const [c, r] of colorCfg.green.home) coloredTiles.set(`${c},${r}`, "green");
  for (const [c, r] of colorCfg.yellow.home) coloredTiles.set(`${c},${r}`, "yellow");
  for (const [c, r] of colorCfg.blue.home) coloredTiles.set(`${c},${r}`, "blue");
  for (const [c, r] of colorCfg.red.home) coloredTiles.set(`${c},${r}`, "red");
  coloredTiles.set("1,6", "star_green");
  coloredTiles.set("8,1", "star_yellow");
  coloredTiles.set("13,8", "star_blue");
  coloredTiles.set("6,13", "star_red");
  const neutralStars = new Set(["6,2", "12,6", "8,12", "2,8"]);

  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      const inYard = (c < 6 || c > 8) && (r < 6 || r > 8);
      const inFinish = c >= 6 && c <= 8 && r >= 6 && r <= 8;
      if (inYard || inFinish) continue;
      const key = `${c},${r}`;
      const cell = el("div", "ld-tile-cell");
      cell.style.gridColumn = String(c + 1);
      cell.style.gridRow = String(r + 1);
      const tileName = coloredTiles.get(key) || "neutral";
      cell.append(mkImg(`ludo_royal/board/tiles/${tileName}.png`));
      if (neutralStars.has(key)) {
        cell.append(el("span", "ld-tile-star", "★"));
      }
      boardGrid.append(cell);
    }
  }
  boardWrap.append(boardGrid);
  const pawnsLayer = el("div", "ld-pawns-layer");
  boardWrap.append(pawnsLayer);

  const pawnEls = {};
  for (const color of ["green", "yellow", "red", "blue"]) {
    for (let i = 1; i <= 4; i++) {
      const id = `${color}_${i}`;
      const btn = button("", () => onPawnClick(id));
      btn.className = "ld-pawn";
      btn.append(mkImg(`ludo_royal/pawns/${id}.png`));
      pawnsLayer.append(btn);
      pawnEls[id] = btn;
    }
  }

  // Dice Platform + Interactive Die + ROLL Button
  const dicePlat = el("div", "ld-dice-platform");
  dicePlat.append(mkImg("ludo_royal/controls/dice_platform.png"));

  const dieBtn = button("", () => {
    if (turnOrder[turnIdx] === "blue" && phase === "roll") triggerRoll();
  });
  dieBtn.className = "ld-die-btn";
  dieBtn.setAttribute("aria-label", tr("Roll"));
  const pipEls = Array.from({ length: 9 }, () => {
    const p = el("span", "ld-pip");
    dieBtn.append(p);
    return p;
  });

  const rollBtn = button("", () => {
    if (turnOrder[turnIdx] === "blue" && phase === "roll") triggerRoll();
  });
  rollBtn.className = "ld-img-btn ld-roll-btn";
  rollBtn.setAttribute("aria-label", tr("Roll"));
  rollBtn.append(mkImg("ludo_royal/controls/roll.png"));

  // Quick Emoji & Chat Buttons
  const emojiTray = el("div", "ld-quick-tray is-left");
  emojiTray.hidden = true;
  for (const em of ["😄", "🔥", "😎", "👏", "😱", "🎉"]) {
    const b = button(em, () => {
      emojiTray.hidden = true;
      popSeatBubble("blue", em);
    });
    b.className = "ld-quick-chip";
    emojiTray.append(b);
  }

  const msgTray = el("div", "ld-quick-tray is-right");
  msgTray.hidden = true;
  for (const txt of ["Good luck!", "Nice move!", "Hurry up!", "Oops!", "GG!"]) {
    const b = button(tr(txt), () => {
      msgTray.hidden = true;
      popSeatBubble("blue", tr(txt));
    });
    b.className = "ld-quick-chip";
    msgTray.append(b);
  }

  const emojiBtn = button("", () => {
    msgTray.hidden = true;
    emojiTray.hidden = !emojiTray.hidden;
  });
  emojiBtn.className = "ld-img-btn ld-emoji-btn";
  emojiBtn.setAttribute("aria-label", "Emoji");
  emojiBtn.append(mkImg("ludo_royal/controls/emoji.png"));

  const msgBtn = button("", () => {
    emojiTray.hidden = true;
    msgTray.hidden = !msgTray.hidden;
  });
  msgBtn.className = "ld-img-btn ld-msg-btn";
  msgBtn.setAttribute("aria-label", tr("Chat"));
  msgBtn.append(mkImg("ludo_royal/controls/message.png"));

  const toast = el("div", "ld-toast");
  toast.hidden = true;
  function showToast(msg, ms = 2200) {
    toast.textContent = msg;
    toast.hidden = false;
    after(() => { toast.hidden = true; }, ms);
  }

  function popSeatBubble(color, text) {
    const ui = seatEls[color];
    if (!ui) return;
    const old = ui.box.querySelector(".ld-seat-bubble");
    if (old) old.remove();
    const bub = el("div", "ld-seat-bubble", text);
    ui.box.append(bub);
    after(() => bub.remove(), 2100);
  }

  function renderDie(val) {
    const on = new Set(pipMaps[val] || pipMaps[5]);
    pipEls.forEach((p, idx) => p.classList.toggle("is-off", !on.has(idx)));
  }

  function pawnCoords(p) {
    const cfg = colorCfg[p.color];
    if (p.progress < 0) return cfg.yard[p.num - 1];
    if (p.progress <= 50) {
      const [col, row] = track[(cfg.start + p.progress) % 52];
      return [gx[col], gy[row]];
    }
    if (p.progress <= 55) {
      const [col, row] = cfg.home[p.progress - 51];
      return [gx[col], gy[row]];
    }
    return cfg.finish;
  }

  function tileKey(p) {
    const cfg = colorCfg[p.color];
    if (p.progress < 0) return `y_${p.color}_${p.num}`;
    if (p.progress <= 50) return `t_${(cfg.start + p.progress) % 52}`;
    if (p.progress <= 55) return `h_${p.color}_${p.progress}`;
    return `f_${p.color}`;
  }

  function renderPawns() {
    const groups = {};
    for (const p of pawns) {
      const k = tileKey(p);
      (groups[k] ??= []).push(p);
    }
    for (const p of pawns) {
      const elP = pawnEls[p.id];
      const [bx, by] = pawnCoords(p);
      const grp = groups[tileKey(p)];
      let ox = 0;
      let oy = 0;
      const stacked = grp.length > 1 && p.progress >= 0;
      if (stacked) {
        const idx = grp.indexOf(p);
        const angle = (idx / grp.length) * Math.PI * 2;
        ox = Math.cos(angle) * 1.35;
        oy = Math.sin(angle) * 1.35;
      }
      elP.style.left = `${bx + ox}%`;
      elP.style.top = `${by + oy}%`;
      elP.classList.toggle("is-stacked", stacked);
      elP.classList.toggle("is-movable", movableIds.has(p.id));
      elP.classList.toggle("is-home-done", p.progress === 56);
      elP.disabled = !movableIds.has(p.id);
    }
  }

  function renderSeats() {
    const activeColor = turnOrder[turnIdx];
    for (const color of ["green", "yellow", "red", "blue"]) {
      const s = seats[color];
      const ui = seatEls[color];
      ui.box.classList.toggle("is-turn", phase !== "over" && color === activeColor);
      ui.nm.textContent = s.name;
      const balAmt = s.isMe ? totalRs() : s.bal;
      ui.bal.textContent = `Rs ${fmtAmt(balAmt)}`;
      if (s.av) {
        ui.avImg.src = s.av;
        ui.avImg.hidden = false;
        ui.avSpr.hidden = true;
      } else {
        ui.avImg.hidden = true;
        ui.avSpr.hidden = false;
        applyAvatar(ui.avSpr, { avatarIndex: s.avIdx ?? 0 });
      }
    }
    amtVal.textContent = potAmount > 0 ? String(potAmount) : "FREE";
  }

  function syncControls() {
    const isMyRoll = turnOrder[turnIdx] === "blue" && phase === "roll";
    rollBtn.disabled = !isMyRoll;
    dieBtn.disabled = !isMyRoll;
    dieBtn.classList.toggle("is-turn", isMyRoll);
    dieBtn.classList.toggle("is-rolling", phase === "rolling");
  }

  function getMovablePawns(color, roll) {
    return pawns.filter(p => {
      if (p.color !== color || p.progress >= 56) return false;
      if (p.progress < 0) return roll === 6;
      return p.progress + roll <= 56;
    });
  }

  function advanceTurn(bonus) {
    if (!alive || phase === "over") return;
    movableIds.clear();
    if (!bonus) turnIdx = (turnIdx + 1) % turnOrder.length;
    phase = "roll";
    renderSeats();
    renderPawns();
    syncControls();
    const cur = turnOrder[turnIdx];
    if (cur !== "blue") {
      after(triggerRoll, 650);
    }
  }

  function pickAiPawn(list, roll) {
    let best = list[0];
    let bestScore = -1e9;
    for (const p of list) {
      let sc = 0;
      const next = p.progress < 0 ? 0 : p.progress + roll;
      if (next === 56) sc += 1000;
      if (p.progress < 0) sc += 320;
      if (next <= 50) {
        const gIdx = (colorCfg[p.color].start + next) % 52;
        const canCut = !safeTracks.has(gIdx) && pawns.some(o => o.color !== p.color && o.progress >= 0 && o.progress <= 50 && ((colorCfg[o.color].start + o.progress) % 52) === gIdx);
        if (canCut) sc += 750;
        if (safeTracks.has(gIdx)) sc += 140;
      }
      sc += next * 2 + Math.random() * 15;
      if (sc > bestScore) { bestScore = sc; best = p; }
    }
    return best;
  }

  function executeMove(pawn) {
    if (!alive || phase === "over") return;
    phase = "moving";
    movableIds.clear();
    syncControls();

    const wasSix = diceValue === 6;
    const totalSteps = pawn.progress < 0 ? 1 : diceValue;
    let done = 0;

    function hop() {
      if (!alive || phase === "over") return;
      pawn.progress = pawn.progress < 0 ? 0 : pawn.progress + 1;
      playSfxFile("ludo_royal/audio/Pawn_Step.wav", 0.35);
      renderPawns();
      done++;
      if (done < totalSteps) {
        after(hop, 145);
        return;
      }

      let captured = false;
      if (pawn.progress >= 0 && pawn.progress <= 50) {
        const gIdx = (colorCfg[pawn.color].start + pawn.progress) % 52;
        if (!safeTracks.has(gIdx)) {
          for (const other of pawns) {
            if (other.color !== pawn.color && other.progress >= 0 && other.progress <= 50) {
              const oIdx = (colorCfg[other.color].start + other.progress) % 52;
              if (oIdx === gIdx) {
                other.progress = -1;
                captured = true;
              }
            }
          }
          if (captured) {
            playTone(230, soundVolume, 0.14);
            renderPawns();
            popSeatBubble(pawn.color, "💥");
          }
        }
      }

      const reachedHome = pawn.progress === 56;
      const allHome = pawns.filter(x => x.color === pawn.color).every(x => x.progress === 56);
      if (allHome) {
        phase = "over";
        playSfxFile("ludo_royal/audio/Winner.wav", 0.5);
        if (pawn.color === "blue" && potAmount > 0) {
          wallet.cash = Math.round((wallet.cash + potAmount) * 100) / 100;
          saveWallet();
          renderPoints();
          playCoinDrop();
        } else if (potAmount > 0) {
          seats[pawn.color].bal += potAmount;
        }
        renderSeats();
        syncControls();
        const winnerName = seats[pawn.color].name;
        showToast(`${winnerName} ${tr("YOU WIN")}!${pawn.color === "blue" && potAmount > 0 ? ` +₹${potAmount}` : ""}`, 3200);
        after(startMatch, 3400);
        return;
      }

      advanceTurn(wasSix || captured || reachedHome);
    }

    hop();
  }

  function onPawnClick(id) {
    if (phase !== "pick" || !movableIds.has(id)) return;
    const p = pawns.find(x => x.id === id);
    if (p) executeMove(p);
  }

  function triggerRoll() {
    if (!alive || phase !== "roll") return;
    phase = "rolling";
    syncControls();
    playSfxFile("ludo_royal/audio/Dice_Roll.wav", 0.4);

    let ticks = 0;
    const spin = () => {
      if (!alive || phase !== "rolling") return;
      ticks++;
      renderDie(1 + Math.floor(Math.random() * 6));
      if (ticks < 6) {
        after(spin, 65);
        return;
      }
      diceValue = 1 + Math.floor(Math.random() * 6);
      renderDie(diceValue);
      const curColor = turnOrder[turnIdx];
      const moves = getMovablePawns(curColor, diceValue);
      if (!moves.length) {
        phase = "moving";
        syncControls();
        after(() => advanceTurn(false), 480);
        return;
      }
      if (curColor === "blue") {
        if (moves.length === 1) {
          after(() => executeMove(moves[0]), 260);
        } else {
          phase = "pick";
          movableIds = new Set(moves.map(m => m.id));
          renderPawns();
          syncControls();
        }
      } else {
        const chosen = pickAiPawn(moves, diceValue);
        after(() => executeMove(chosen), 380);
      }
    };
    spin();
  }

  function startMatch() {
    if (!alive) return;
    const aiPick = [...botPool].sort(() => Math.random() - 0.5).slice(0, 3);
    if (selectedFee > 0 && totalRs() >= selectedFee) {
      entryFee = selectedFee;
      potAmount = selectedFee * 4;
      wallet.cash = Math.max(0, Math.round((wallet.cash - entryFee) * 100) / 100);
      saveWallet();
      renderPoints();
    } else if (selectedFee > 0) {
      stayPortrait = true;
      openLudoBetLobby();
      return;
    } else {
      entryFee = 0;
      potAmount = 0;
    }

    seats = {
      green:  { ...aiPick[0], bal: Math.max(0, randBal() - entryFee), isMe: false },
      yellow: { ...aiPick[1], bal: Math.max(0, randBal() - entryFee), isMe: false },
      red:    { ...aiPick[2], bal: Math.max(0, randBal() - entryFee), isMe: false },
      blue:   { name: profile?.name || tr("You"), avIdx: profile?.avatarIndex ?? 0, av: profile?.photo || "", isMe: true }
    };
    pawns = [];
    for (const color of ["green", "yellow", "red", "blue"]) {
      for (let i = 1; i <= 4; i++) {
        pawns.push({ id: `${color}_${i}`, color, num: i, progress: -1 });
      }
    }
    turnIdx = 0; // Human (blue) starts
    diceValue = 5;
    phase = "roll";
    movableIds.clear();
    renderDie(diceValue);
    renderSeats();
    renderPawns();
    syncControls();
  }

  function openLdSettings() {
    const p = el("dialog", "ra-popup ra-settings-popup");
    const h = el("div", "ra-trend-head");
    const cx = button("✕", () => p.close());
    cx.className = "ra-trend-close";
    h.append(el("h2", "", tr("Settings")), cx);
    const wrap = el("div", "ra-settings-body");
    const row = el("div", "ra-set-row");
    row.append(el("strong", "", `🔊 ${tr("Sound")}`));
    const grp = el("div", "ra-set-btns");
    const bOn = button(tr("On"), () => { soundVolume = 45; store("codexmaster-sound", 45); bOn.classList.add("active"); bOff.classList.remove("active"); });
    const bOff = button(tr("Off"), () => { soundVolume = 0; store("codexmaster-sound", 0); bOff.classList.add("active"); bOn.classList.remove("active"); });
    bOn.classList.toggle("active", soundVolume > 0);
    bOff.classList.toggle("active", soundVolume <= 0);
    grp.append(bOn, bOff);
    row.append(grp);
    const bBet = button(tr("Change Bet"), () => { p.close(); stayPortrait = true; openLudoBetLobby(); });
    const bExit = button(tr("Return to lobby"), () => { p.close(); stayPortrait = false; hubBackHandler = null; closeHubScreen(); });
    wrap.append(row, bBet, bExit);
    p.append(h, wrap);
    hubScreen.append(p);
    p.addEventListener("close", () => p.remove(), { once: true });
    p.showModal();
  }

  stage.append(
    backBtn, logoWrap, setBtn, amtPanel,
    boardWrap, dicePlat, dieBtn, rollBtn,
    emojiBtn, msgBtn, emojiTray, msgTray, toast
  );
  hubScreen.replaceChildren(stage);
  hubScreen.hidden = false;
  startMatch();
}

get("#add-points").onclick = () => openAddCashScreen(500);
get("#footer-add").onclick = () => openAddCashScreen(500);
get("#withdraw-points").onclick = () => openWithdrawScreen(null);
get("#bonus").onclick = openBonusModal;
get("#rail-daily").onclick = openDailyRewardsModal;
get("#rail-free").onclick = openFreeBonusModal;
get("#footer-free").onclick = openSpinWheelModal;
get("#footer-vip").onclick = openVipGiftModal;
get("#footer-service").onclick = openSupportModal;
get("#footer-email").onclick = openEmailModal;
get("#footer-activity").onclick = () => openActivityModal("vip");
get("#footer-challenge").onclick = openJackpot3Patti;
get("#rail-extra-cards").onclick = openJackpot3Patti;
get("#rail-extra-code").onclick = () => openActivityModal("promo");
get("#rail-more").onclick = () => {
  const show = get("#rail-extra-cards").hidden;
  get("#rail-extra-cards").hidden = !show;
  get("#rail-extra-code").hidden = !show;
};
get("#rail-cashback").onclick = openCashbackModal;
get("#footer-refer").onclick = () => openReferScreen("earn");
get("#rail-cards").onclick = () => {
  search.value = "";
  sortOrder = "featured";
  render();
  openGame(featured);
};

get("#more").onclick = () => drawer.showModal();
drawer.addEventListener("click", event => {
  if (event.target === drawer) {
    const rect = drawer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right) drawer.close();
  }
});

function selectLanguage(code) {
  language = code;
  try { localStorage.setItem("codexmaster-language", language); } catch {}
  translatePage();
  renderProfile();
  render();
  if (!accountScreen.hidden) renderAccountPicker();
}

for (const option of document.querySelectorAll("[data-language]")) {
  option.onclick = () => selectLanguage(option.dataset.language);
}

function drawerPage(title) {
  drawer.close();
  reset();
  get("#title").textContent = tr(title);
  dialog.showModal();
}

const appVersion = "3.45.0";

function guideFor(play) {
  if (play === memory) return ["Turn over two cards at a time. Remember their positions and match all pairs.", "◆  ♛  ♛  ◆"];
  if (play === slide) return ["Move a tile next to the gap. Put the numbers in order with the gap last.", "1  2  3   /   4  5  6   /   7  8  –"];
  if (play === timing) return ["Tap Hit when the moving marker enters the green zone. The required hits are shown in each challenge.", "│──── 🟩 ────│"];
  if (play === order) return ["Tap the lowest remaining item, then continue in ascending order. Ace counts as low.", "A  →  2  →  3  →  4"];
  if (play === lights) return ["Tap a light to toggle it and its edge neighbors. Turn all lights off to finish.", "○  ✦  ○   /   ✦  ✦  ✦   /   ○  ✦  ○"];
  if (play === minesPlay) return ["Open tiles to collect every glowing gem while avoiding hidden bombs.", "💎  💎  💣  💎"];
  return ["Compare the two visible cards. Pick the higher rank or Equal. Ace counts as low.", "🐉  J♠   <   K♥  🐅"];
}

get("#menu-help").onclick = () => {
  drawerPage("How to play");
  board.className = "guide-layout";
  const topics = node("nav", "");
  topics.className = "guide-topics";
  topics.setAttribute("aria-label", tr("Game guides"));
  const guide = node("section", "");
  guide.className = "guide-content";
  function show(active, title, description, example, theme) {
    for (const topic of topics.children) topic.setAttribute("aria-pressed", String(topic === active));
    const illustration = node("div", example);
    illustration.className = "guide-example";
    guide.replaceChildren(node("h3", title), node("p", tr(description)), illustration);
    if (theme) guide.append(button(tr("Play {0}", title), () => openGame(theme), true));
    guide.scrollTop = 0;
  }
  for (const theme of [featured, dragonTiger, ...baseGames.slice(1)]) {
    const label = gameName(theme[0]);
    const topic = button(label, () => show(topic, label, ...guideFor(theme[4]), theme));
    topics.append(topic);
  }
  for (const [label, description, example] of [
    ["Rummy sequences", "A sequence uses three or more consecutive cards of the same suit.", "3♥  4♥  5♥"],
    ["Rummy sets", "A set uses three or four cards of the same rank in different suits.", "8♠  8♥  8♦"],
  ]) {
    const topic = button(tr(label), () => show(topic, tr(label), description, example));
    topics.append(topic);
  }
  board.append(topics, guide);
  topics.firstElementChild.click();
};

get("#menu-sort").onclick = () => {
  drawerPage("Custom sorting");
  const draft = [...orderedThemes()].slice(0, 8);
  const slots = node("div", "");
  slots.className = "order-slots";
  const modes = node("select", "");
  modes.setAttribute("aria-label", tr("Sorting mode"));
  for (const [key, label] of [["custom", "Custom order"], ["featured", "Featured order"], ["name", "Name A–Z"], ["unfinished", "Unfinished first"]]) {
    const option = node("option", tr(label));
    option.value = key;
    modes.append(option);
  }
  modes.value = "custom";
  modes.onchange = () => { slots.hidden = modes.value !== "custom"; };
  const previews = [];
  const fields = draft.map((theme, index) => {
    const slot = node("label", tr("Slot {0}", index + 1));
    const preview = node("span", "");
    decorateTile(preview, theme);
    preview.setAttribute("aria-hidden", "true");
    previews.push(preview);
    const select = node("select", "");
    for (const candidate of themes) {
      const choice = node("option", gameName(candidate[0]));
      choice.value = candidate[0];
      select.append(choice);
    }
    select.value = theme[0];
    select.onchange = () => {
      const replacement = themes.find(candidate => candidate[0] === select.value);
      const other = draft.indexOf(replacement);
      if (other !== -1 && other !== index) {
        draft[other] = draft[index];
        fields[other].value = draft[other][0];
        decorateTile(previews[other], draft[other]);
      }
      draft[index] = replacement;
      decorateTile(preview, replacement);
    };
    slot.append(preview, select);
    slots.append(slot);
    return select;
  });
  board.append(modes, slots);
  controls.append(button(tr("Save"), () => {
    sortOrder = modes.value;
    customOrder = draft.map(theme => theme[0]);
    store("codexmaster-sort", sortOrder);
    store("codexmaster-custom-order", customOrder);
    render();
    dialog.close();
  }, true), button(tr("Cancel"), () => dialog.close()));
};

const updatesUrl = "https://github.com/Rollyboy88/CODEXMASTER-GAME-CLUB/actions";
get("#menu-updates").onclick = () => {
  drawerPage("Version Update");
  const link = node("a", tr("Open build page"));
  link.href = updatesUrl;
  link.className = "update-link";
  board.append(node("p", tr("Installed version: {0}", appVersion)),
    node("p", tr("Open the Codexmaster build page in a browser to check for newer APKs.")), link);
};

let soundVolume = stored("codexmaster-sound", 30);
let musicVolume = stored("codexmaster-music", 60);
let audio;
let inGameMusic = false;
const avPlaneImg = new Image();
avPlaneImg.src = "aviator-plane.png";
const lobbyBgm = new Audio("background.mp3");
lobbyBgm.loop = true;
const gameBgm = new Audio("game-bgm.mp3");
gameBgm.loop = true;
const avBgm = new Audio("background_bollywood.mp3");
avBgm.loop = true;
const planeCrashAudio = new Audio("plane-crash.mp3");
let coinDropBuffer = null;
let coinDropLoading = false;
let lastCoinDropAt = 0;
let planeCrashBuffer = null;
let planeCrashLoading = false;

function loadSfxBuffer(url, onLoaded, onDone) {
  if (!window.AudioContext) { onDone(); return; }
  try {
    audio ??= new window.AudioContext();
    fetch(url)
      .then(res => res.arrayBuffer())
      .then(buf => audio.decodeAudioData(buf))
      .then(onLoaded)
      .catch(() => {})
      .finally(onDone);
  } catch {
    onDone();
  }
}

function ensureCoinDropLoaded() {
  if (coinDropBuffer || coinDropLoading) return;
  coinDropLoading = true;
  loadSfxBuffer("coins-drop.mp3", d => { coinDropBuffer = d; }, () => { coinDropLoading = false; });
}

const sfxBuffers = {};
const sfxLoading = {};
const sfxFallbackAudios = {};

function preloadSfx(url) {
  if (sfxBuffers[url] || sfxLoading[url] || !window.AudioContext) return;
  sfxLoading[url] = true;
  loadSfxBuffer(url, d => { sfxBuffers[url] = d; }, () => { sfxLoading[url] = false; });
}

function playSfxFile(url, minGain = 0.25) {
  if (!soundVolume || document.hidden) return;
  preloadSfx(url);
  try {
    const buf = sfxBuffers[url];
    if (buf && audio) {
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const src = audio.createBufferSource();
      const gain = audio.createGain();
      src.buffer = buf;
      gain.gain.setValueAtTime(Math.min(1, Math.max(minGain, soundVolume / 45)), audio.currentTime);
      src.connect(gain).connect(audio.destination);
      src.onended = () => { src.disconnect(); gain.disconnect(); };
      src.start(0);
      return;
    }
  } catch {}
  try {
    const a = (sfxFallbackAudios[url] ??= new Audio(url));
    a.volume = Math.min(1, Math.max(minGain, soundVolume / 45));
    a.currentTime = 0;
    a.play().catch(() => {});
  } catch {}
}

function ensurePlaneCrashLoaded() { preloadSfx("plane-crash.mp3"); }
function playPlaneCrash() { playSfxFile("plane-crash.mp3", 0.25); }
function playBombSfx() { playSfxFile("bomb.mp3", 0.28); }
function playDiamondSfx() { playSfxFile("diamond.mp3", 0.24); }

function playCoinDrop() {
  if (!soundVolume || document.hidden) return;
  const nowMs = Date.now();
  if (nowMs - lastCoinDropAt < 80) return;
  lastCoinDropAt = nowMs;
  ensureCoinDropLoaded();
  try {
    if (coinDropBuffer && audio) {
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const src = audio.createBufferSource();
      const gain = audio.createGain();
      src.buffer = coinDropBuffer;
      const now = audio.currentTime;
      const vol = Math.min(1, Math.max(0.15, soundVolume / 45));
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 1.35);
      src.connect(gain).connect(audio.destination);
      src.onended = () => { src.disconnect(); gain.disconnect(); };
      src.start(now, 0.06, 1.35);
      return;
    }
  } catch {}
  try {
    const fallback = new Audio("coins-drop.mp3");
    fallback.volume = Math.min(1, Math.max(0.15, soundVolume / 45));
    fallback.currentTime = 0.06;
    fallback.play().catch(() => {});
  } catch {}
}

function playTone(frequency, volume, duration) {
  if (!volume || document.hidden || !window.AudioContext) return;
  try {
    audio ??= new window.AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(Math.min(100, volume) / 1600, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(now);
    oscillator.stop(now + duration);
  } catch {}
}

function syncMusic() {
  if (!musicVolume || document.hidden || !loggedIn || !accountScreen.hidden) {
    lobbyBgm.pause();
    gameBgm.pause();
    avBgm.pause();
    return;
  }
  const vol = Math.min(1, Math.max(0, musicVolume / 100));
  if (inGameMusic === "none") {
    lobbyBgm.pause();
    gameBgm.pause();
    avBgm.pause();
  } else if (inGameMusic === "aviator") {
    lobbyBgm.pause();
    gameBgm.pause();
    avBgm.volume = vol;
    avBgm.play().catch(() => {});
  } else if (inGameMusic) {
    lobbyBgm.pause();
    avBgm.pause();
    gameBgm.volume = vol;
    gameBgm.play().catch(() => {});
  } else {
    gameBgm.pause();
    avBgm.pause();
    lobbyBgm.volume = vol;
    lobbyBgm.play().catch(() => {});
  }
}

document.addEventListener("visibilitychange", syncMusic);
document.addEventListener("click", event => {
  if (event.target.closest("button:not(:disabled)")) playTone(480, soundVolume, .07);
}, true);
document.addEventListener("pointerdown", () => {
  ensureCoinDropLoaded();
  if (musicVolume) syncMusic();
}, { once: true });

function renderSettings() {
  get("#title").textContent = tr("Settings");
  const rows = [
    ["Sound", "🔊", soundVolume, value => { soundVolume = value; store("codexmaster-sound", value); playTone(480, value, .09); }],
    ["Music", "♫", musicVolume, value => { musicVolume = value; store("codexmaster-music", value); syncMusic(); }],
  ];
  board.replaceChildren(...rows.map(([name, icon, value, save]) => {
    const label = node("label", icon + " " + tr(name));
    label.className = "audio-row";
    const slider = node("input", "");
    slider.type = "range";
    slider.min = "0";
    slider.max = "100";
    slider.value = value;
    slider.oninput = () => save(Number(slider.value));
    label.append(slider);
    return label;
  }));
  const languages = node("div", "");
  languages.className = "language-options";
  for (const [code, label] of [["en", "English"], ["hi", "हिंदी"]]) {
    const option = button(label, () => { selectLanguage(code); renderSettings(); });
    option.lang = code;
    option.setAttribute("aria-pressed", String(code === language));
    languages.append(option);
  }
  const field = node("input", "");
  field.type = "checkbox";
  field.checked = smoothScroll;
  field.onchange = () => { smoothScroll = field.checked; store("codexmaster-smooth-scroll", smoothScroll); };
  const toggle = node("label", tr("Smooth game shelf scrolling"));
  toggle.className = "settings-toggle";
  toggle.prepend(field);
  board.append(languages, toggle, node("p", tr("Installed version: {0}", appVersion)));
  controls.replaceChildren(button(tr("Earn Rs"), showEarnPoints), button(tr("Personal Records"), showRecords));
}

get("#menu-settings").onclick = () => {
  drawerPage("Settings");
  renderSettings();
};

const accountScreen = get("#account-screen");
const accountPicker = get("#account-saved");
const accountLastLogin = get("#account-last-login");
const accountSelectView = get("#account-select-view");
const accountOtherView = get("#account-other-view");
const mobileForm = get("#mobile-form");
const mobileNumber = get("#mobile-number");
const accountStatus = get("#account-status");
const lobbySections = document.querySelectorAll(".club-header,.club-lobby,.club-footer");
const lastLogins = stored("codexmaster-last-logins", {});

function renderAccountPicker() {
  const previous = accountPicker.value || activeAccount;
  const optionsList = [];
  for (const [id, lastDigits] of Object.entries(savedPhones)) {
    optionsList.push([id, tr("Mobile ending {0}", lastDigits)]);
  }
  optionsList.push(["guest", tr("Local Guest")]);
  accountPicker.replaceChildren(...optionsList.map(([id, label]) => {
    const opt = node("option", label);
    opt.value = id;
    return opt;
  }));
  accountPicker.value = optionsList.some(([id]) => id === previous) ? previous : optionsList[0][0];
  updateLastLoginText();
}

function updateLastLoginText() {
  const stamp = lastLogins[accountPicker.value];
  accountLastLogin.textContent = stamp ? tr("Last login {0}", stamp) : tr("New account · Rs 10");
}
accountPicker.onchange = updateLastLoginText;

function showAccountScreen() {
  stopCountdown();
  hubCleanup();
  hubCleanup = () => {};
  inGameMusic = false;
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  hubScreen.hidden = true;
  hubScreen.replaceChildren();
  hubBackHandler = null;
  if (dialog.open) { reset(); dialog.close(); }
  loggedIn = false;
  store("codexmaster-logged-in", false);
  syncMusic();
  lobbySections.forEach(section => { section.hidden = true; });
  accountScreen.hidden = false;
  accountSelectView.hidden = false;
  accountOtherView.hidden = true;
  mobileNumber.value = "";
  accountStatus.textContent = "";
  get("#login-version").textContent = `${tr("Version")} : ${appVersion}`;
  renderAccountPicker();
}

function enterLobby(account) {
  activeAccount = account;
  loggedIn = true;
  inGameMusic = false;
  lastLogins[account] = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  store("codexmaster-last-logins", lastLogins);
  store("codexmaster-active-account", account);
  store("codexmaster-logged-in", true);
  loadProfile();
  loadWallet();
  records = stored(recordsKey(), {});
  vaultPoints = stored(vaultKey(), 0);
  renderProfile();
  accountScreen.hidden = true;
  mobileNumber.value = "";
  accountStatus.textContent = "";
  lobbySections.forEach(section => { section.hidden = false; });
  search.value = "";
  render();
  syncMusic();
}

get("#menu-account").onclick = showAccountScreen;
get("#account-login").onclick = () => enterLobby(accountPicker.value || "guest");
get("#account-other").onclick = () => {
  accountSelectView.hidden = true;
  accountOtherView.hidden = false;
  accountStatus.textContent = "";
  mobileNumber.focus();
};
get("#account-back").onclick = () => {
  accountSelectView.hidden = false;
  accountOtherView.hidden = true;
  accountStatus.textContent = "";
};
get("#account-guest").onclick = () => enterLobby("guest");
get("#login-support").onclick = () => { accountStatus.textContent = tr("Support") + ": raj.lvgames.shop"; };
get("#login-site-open").onclick = () => { accountStatus.textContent = "codexmaster.com · " + tr("Offline arcade mode"); };
get("#login-tc").onclick = () => { accountStatus.textContent = tr("18+ entertainment arcade. All balances stay local on this device."); };
get("#login-privacy").onclick = () => { accountStatus.textContent = tr("Your profiles and mobile keys stay stored locally on this device."); };
mobileForm.onsubmit = async event => {
  event.preventDefault();
  const digits = mobileNumber.value.trim().replace(/[\s()-]/g, "");
  const local = /^(?:\+91|91)?([6-9][0-9]{9})$/.exec(digits)?.[1];
  if (!local) {
    accountStatus.textContent = tr("Enter a valid 10-digit Indian mobile number.");
    return;
  }
  const submit = mobileForm.querySelector("button[type=submit]");
  submit.disabled = true;
  try {
    let salt = stored("codexmaster-phone-salt", null);
    if (!salt) {
      salt = [...crypto.getRandomValues(new Uint8Array(16))].join(".");
      if (!store("codexmaster-phone-salt", salt)) throw new Error("Storage unavailable");
    }
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ":" + local));
    const key = "phone-" + [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
    if (accountScreen.hidden) return;
    const lastDigits = local.slice(-4);
    if (!store("codexmaster-phone-profiles", { ...savedPhones, [key]: lastDigits })) throw new Error("Storage unavailable");
    savedPhones[key] = lastDigits;
    enterLobby(key);
  } catch {
    accountStatus.textContent = tr("Could not save this profile on this device. Try Guest.");
  } finally {
    submit.disabled = false;
  }
};

function openAvatarPicker() {
  openPromoModal(card => {
    const statusLine = el("p", "promo-status");
    const grid = el("div", "avatar-grid");
    const uploadWrap = el("label", "📷 " + tr("Upload Photo"));
    uploadWrap.className = "btn-blue";
    uploadWrap.style.cursor = "pointer";
    uploadWrap.style.padding = "8px 14px";
    uploadWrap.style.borderRadius = "10px";
    const fileInput = node("input", "");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.hidden = true;
    fileInput.onchange = () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = 160;
          canvas.height = 160;
          const ctx = canvas.getContext("2d");
          const s = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 160, 160);
          profile.photo = canvas.toDataURL("image/jpeg", 0.8);
          saveProfile();
          renderProfile();
          openProfileDrawer();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };
    uploadWrap.append(fileInput);

    for (let i = 0; i < 12; i++) {
      const btn = button("", () => {
        profile.avatarIndex = i;
        profile.photo = "";
        saveProfile();
        renderProfile();
        openProfileDrawer();
      });
      btn.className = "avatar-choice" + (!profile.photo && profile.avatarIndex === i ? " active" : "");
      const sp = el("span", "avatar-sprite");
      applyAvatar(sp, { avatarIndex: i, photo: "" });
      btn.append(sp);
      grid.append(btn);
    }
    card.append(el("div", "promo-badge", tr("CHANGE THE AVATAR")), uploadWrap, grid, statusLine);
  });
}

function openProfileDrawer() {
  openPromoModal(card => {
    card.className = "promo-card profile-drawer";
    const closeBtn = card.querySelector(".promo-close");
    const avCol = el("div", "pd-av-col");
    const av = el("span", "avatar-sprite");
    applyAvatar(av);
    const editAv = button(tr("Edit"), openAvatarPicker);
    editAv.className = "pd-edit-btn";
    avCol.append(av, editAv);

    const metaCol = el("div", "");
    const nameRow = el("div", "pd-name-row");
    const nameStrong = el("strong", "", profile.name);
    const editNameBtn = button("✎", () => {
      const form = node("form", "");
      form.className = "profile-form";
      const input = node("input", "");
      input.maxLength = 24;
      input.required = true;
      input.value = profile.name;
      const saveBtn = button(tr("Save"), () => {}, true);
      saveBtn.type = "submit";
      form.append(input, saveBtn);
      form.onsubmit = e => {
        e.preventDefault();
        if (!input.value.trim()) return;
        profile.name = input.value.trim();
        saveProfile();
        renderProfile();
        openProfileDrawer();
      };
      nameRow.replaceWith(form);
      input.focus();
    });
    editNameBtn.className = "pd-edit-btn";
    nameRow.append(nameStrong, editNameBtn);
    metaCol.append(nameRow, el("div", "pd-vip", tr("VIP")), el("div", "", tr("ID {0}", profile.id)));

    const head = el("div", "pd-head");
    head.append(avCol, metaCol);

    const rows = el("div", "pd-rows");
    const bal = totalRs();
    const winnings = Math.max(0, Math.round((bal - wallet.deposit) * 100) / 100);
    for (const [label, val] of [
      [tr("Deposited"), `₹${wallet.deposit}`],
      [tr("Winnings"), `₹${winnings}`],
      [tr("TotalCash"), `₹${bal}`],
      [tr("Bonus"), `₹${wallet.bonus}`],
    ]) {
      const r = el("div", "pd-row");
      r.append(el("span", "", label), el("strong", "", val));
      rows.append(r);
    }

    const mobileLabel = phoneAccount() && savedPhones[activeAccount]
      ? `+91 ••••••${savedPhones[activeAccount]}`
      : tr("Guest");
    const mobRow = el("div", "pd-row");
    mobRow.append(el("span", "", tr("Mobile")), el("strong", "", mobileLabel));
    const swBtn = button(tr("Switch Account >>"), showAccountScreen);
    swBtn.className = "btn-blue";
    card.replaceChildren(...(closeBtn ? [closeBtn] : []), head, rows, mobRow, swBtn);
  });
}

get("#edit-profile").onclick = openProfileDrawer;

const rule = text => { get("#instructions").textContent = text; };

function memory(symbols, finish, level, random) {
  symbols = [...symbols, ...["🔥", "🎵", "🌍", "🍇"].slice(0, level === 1 ? 0 : Math.floor(level / 2))];
  rule(tr("Turn over two cards at a time. Find all {0} pairs.", symbols.length));
  board.className = "memory";
  const deck = shuffle([...symbols, ...symbols], random);
  let first;
  let timer;
  let attempts = 0;
  let pairs = 0;
  board.append(...deck.map((symbol, index) => {
    const card = button("◆", () => {
      if (timer || first === card) return;
      card.textContent = symbol;
      card.setAttribute("aria-label", tr("{0} at card {1}", symbol, index + 1));
      if (!first) { first = card; return; }
      status.textContent = tr("Attempts {0}", ++attempts);
      if (first.textContent === symbol) {
        for (const match of [first, card]) { match.disabled = true; match.classList.add("solved"); }
        first = null;
        if (++pairs === symbols.length) finish(attempts, "attempts");
        return;
      }
      timer = setTimeout(() => {
        for (const shown of [first, card]) {
          shown.textContent = "◆";
          shown.setAttribute("aria-label", shown.dataset.hidden);
        }
        first = null;
        timer = null;
      }, 650);
    });
    card.dataset.hidden = tr("Hidden card {0}", index + 1);
    card.setAttribute("aria-label", card.dataset.hidden);
    return card;
  }));
  cleanup = () => clearTimeout(timer);
}
function order(ranks, finish, level, random) {
  rule(tr("Select the displayed items from lowest to highest. Ace is low."));
  board.className = "grid";
  const sorted = shuffle(ranks, random).slice(0, level === 1 ? 9 : Math.min(ranks.length, level + 4)).sort((a,b) => ranks.indexOf(a) - ranks.indexOf(b));
  let next = 0;
  let mistakes = 0;
  board.append(...shuffle(sorted, random).map(rank => {
    const card = button(rank, () => {
      if (sorted[next] !== rank) { status.textContent = tr("Try the lowest remaining item."); mistakes++; return; }
      card.disabled = true;
      card.classList.add("solved");
      next++;
      status.textContent = next + " / " + sorted.length;
      if (next === sorted.length) finish(mistakes, "mistakes");
    });
    return card;
  }));
}
function adjacent(a, b) {
  return Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) + Math.abs(a % 3 - b % 3) === 1;
}
function slide(icon, finish, level, random) {
  rule(tr("Slide neighboring tiles into the empty space. Arrange 1–8 in order."));
  board.className = "grid";
  const values = [1,2,3,4,5,6,7,8,0];
  let blank = 8;
  let moves = 0;
  const solved = () => values.every((value, index) => value === (index + 1) % 9);
  function swap(index) {
    [values[blank], values[index]] = [values[index], values[blank]];
    blank = index;
  }
  do {
    let previous = -1;
    for (let step = 0; step < (level === 1 ? 23 : level * 4 + 3); step++) {
      const [next] = shuffle(values.map((_, i) => i).filter(i => i !== previous && adjacent(i, blank)), random);
      previous = blank;
      swap(next);
    }
  } while (solved());
  const cells = values.map((_, i) => button("", () => {
    swap(i);
    status.textContent = tr("Moves {0}", ++moves);
    draw();
    if (solved()) finish(moves, "moves");
  }));
  function draw() {
    cells.forEach((cell,i) => {
      cell.textContent = values[i] ? values[i] + " " + icon : "–";
      cell.disabled = solved() || !adjacent(i, blank);
    });
  }
  board.append(...cells);
  draw();
}
function lights(scramble, finish, level, random) {
  rule(tr("Turn off every light. Each tap flips the selected tile and its edge neighbors."));
  board.className = "grid";
  const on = Array(9).fill(false);
  let moves = 0;
  function toggle(i) { on.forEach((_,j) => { if (i === j || adjacent(i,j)) on[j] = !on[j]; }); }
  shuffle(on.map((_,i) => i), random).slice(0, level === 1 ? scramble : level).forEach(toggle);
  if (!on.some(Boolean)) toggle(4);
  const cells = on.map((_,i) => button("", () => {
    toggle(i);
    status.textContent = tr("Moves {0}", ++moves);
    draw();
    if (!on.some(Boolean)) finish(moves, "moves");
  }));
  function draw() {
    cells.forEach((cell,i) => {
      cell.textContent = on[i] ? "✦" : "○";
      cell.classList.toggle("solved", on[i]);
      cell.setAttribute("aria-label", tr(on[i] ? "Light {0} on" : "Light {0} off", i + 1));
      cell.disabled = !on.some(Boolean);
    });
  }
  board.append(...cells);
  draw();
}
function timing(width, finish, level, random) {
  width = Math.max(6, width - (level - 1));
  const goal = level === 1 ? 5 : level + 4;
  rule(tr("Tap Hit when the marker crosses the green zone. Land {0} hits.", goal));
  const meter = node("div", "");
  meter.className = "meter";
  const zone = node("div", "");
  zone.className = "zone";
  const marker = node("div", "");
  marker.className = "marker";
  meter.append(zone, marker);
  board.append(meter);
  let target;
  let hits = 0;
  let attempts = 0;
  let position = 0;
  let frame;
  let previous;
  let distance = 0;
  function setTarget() {
    target = 10 + random() * (80 - width);
    zone.style.left = target + "%";
    zone.style.width = width + "%";
  }
  function tick(time) {
    if (previous !== undefined) distance += Math.min(40, time - previous) * (0.069 + (level - 1) * 0.004 + hits * 0.008);
    previous = time;
    position = 100 - Math.abs(distance % 200 - 100);
    marker.style.left = position + "%";
    frame = requestAnimationFrame(tick);
  }
  const hit = button(tr("Hit"), () => {
    attempts++;
    if (position >= target && position <= target + width) {
      hits++;
      if (hits === goal) {
        cancelAnimationFrame(frame);
        hit.disabled = true;
        finish(attempts, "attempts");
        return;
      }
      setTarget();
    }
    status.textContent = tr("Hits {0} / {1} · attempts {2}", hits, goal, attempts);
  }, true);
  controls.prepend(hit);
  setTarget();
  frame = requestAnimationFrame(tick);
  cleanup = () => cancelAnimationFrame(frame);
}
function rankDuel(_, finish, level, random) {
  rule(tr("Both cards are visible. Choose the side with the higher rank, or Equal. Ace is low."));
  board.className = "duel-board";
  const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const outcomes = shuffle([0, 0, 0, 1, 1, 1, 2, 2], random);
  let round = 0;
  let misses = 0;
  const dragonCard = node("strong", "");
  const tigerCard = node("strong", "");
  for (const [label, card] of [["🐉 " + tr("Dragon"), dragonCard], ["🐅 " + tr("Tiger"), tigerCard]]) {
    const side = node("div", "");
    side.className = "duel-side";
    side.append(node("span", label), card);
    board.append(side);
  }
  const choices = ["Dragon", "Tiger", "Equal"].map((label, index) => button(tr(label), () => {
    choices.forEach(choice => { choice.disabled = true; });
    const answer = outcomes[round];
    if (index !== answer) misses++;
    status.textContent = index === answer ? tr("Correct!") : answer === 2 ? tr("The ranks are equal.") : tr("{0} has the higher rank.", tr(answer === 0 ? "Dragon" : "Tiger"));
    const done = ++round === outcomes.length;
    const advance = button(tr(done ? "See result" : "Next pair"), () => {
      advance.remove();
      if (done) finish(misses, "mistakes");
      else deal();
    }, true);
    controls.append(advance);
  }));
  controls.prepend(...choices);
  function deal() {
    const low = Math.floor(random() * (outcomes[round] === 2 ? 13 : 12));
    const high = low + 1 + Math.floor(random() * (12 - low));
    const dragonRank = outcomes[round] === 0 ? high : low;
    const tigerRank = outcomes[round] === 1 ? high : low;
    dragonCard.textContent = ranks[dragonRank] + " ♠";
    tigerCard.textContent = ranks[tigerRank] + " ♥";
    choices.forEach(choice => { choice.disabled = false; });
    status.textContent = tr("Round {0} / {1}", round + 1, outcomes.length);
  }
  deal();
}

function minesPlay(bombCount, finish, level, random) {
  const mines = Math.min(5, Math.max(2, (bombCount || 3) + (level - 1)));
  const totalCells = 12;
  const safeGoal = totalCells - mines;
  rule(tr("Open tiles to collect every glowing gem while avoiding hidden bombs."));
  board.className = "wide-grid";
  const bombs = new Set(shuffle(Array.from({ length: totalCells }, (_, i) => i), random).slice(0, mines));
  let safeFound = 0;
  let moves = 0;
  let ended = false;
  const cells = Array.from({ length: totalCells }, (_, i) => {
    const btn = button("?", () => {
      if (ended || btn.disabled) return;
      moves += 1;
      if (bombs.has(i)) {
        ended = true;
        cells.forEach((c, idx) => {
          c.disabled = true;
          if (bombs.has(idx)) c.textContent = "💣";
        });
        status.textContent = tr("Boom! Tap Restart to try again.");
        return;
      }
      btn.textContent = "💎";
      btn.classList.add("solved");
      btn.disabled = true;
      safeFound += 1;
      status.textContent = tr("Gems {0} / {1}", safeFound, safeGoal);
      if (safeFound >= safeGoal) {
        ended = true;
        cells.forEach((c, idx) => {
          c.disabled = true;
          if (bombs.has(idx)) c.textContent = "💣";
        });
        finish(moves, "moves");
      }
    });
    return btn;
  });
  board.append(...cells);
  status.textContent = tr("Gems {0} / {1}", 0, safeGoal);
}

const splashFill = get("#splash-progress-fill");
const splashPercent = get("#splash-percent");
const splashBar = get(".splash-progress");
let loadingFinished = false;

splash.addEventListener("cancel", event => {
  if (!loadingFinished) event.preventDefault();
});

function routeAfterLoading() {
  loadingFinished = true;
  if (splash.open) splash.close();
  if (loggedIn && isValidAccount(activeAccount)) enterLobby(activeAccount);
  else showAccountScreen();
}

function startLoading() {
  translatePage();
  splash.showModal();
  const duration = 1500;
  let start = null;
  function step(timestamp) {
    if (start === null) start = timestamp;
    const progress = Math.min(100, Math.floor(((timestamp - start) / duration) * 100));
    splashFill.style.width = progress + "%";
    splashPercent.textContent = progress + "%";
    splashBar.setAttribute("aria-valuenow", String(progress));
    if (progress < 100) requestAnimationFrame(step);
    else setTimeout(routeAfterLoading, 160);
  }
  requestAnimationFrame(step);
}

startLoading();

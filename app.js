"use strict";

const baseGames = [
  ["Teen Patti", "♛", "Cards", "#7c40ab", memory, ["♛","♜","♞","♟","♚","♝"]],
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
  ["Street Race", "🏎️", "Racing", "#e11d48", "timing", 14, 15],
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
const featured = baseGames[0];
const dragonTiger = ["Dragon Tiger", "🐉 🐅", "Cards", "#25768a", rankDuel, null, 0];
const chickenRoad = ["Chicken Road", "🐔", "Arcade", "#16a34a", timing, 12];
const horseRacing = ["Horse Racing", "🐎", "Racing", "#ca8a04", timing, 13, 34];
const cricketStar = ["Cricket Star", "🏏", "Sports", "#0284c7", timing, 15, 46];
const allThemes = [...baseGames, ...extraGames, dragonTiger, chickenRoad, horseRacing, cricketStar];
const frontOrder = [
  "Teen Patti", "Chicken Road", "Dragon Tiger", "Horse Racing",
  "Cricket Star", "Andar Bahar", "Mines", "Aviator",
  "Car Roulette", "Ludo Royale", "Roulette VIP",
  "Street Race", "Jhandi Munda", "7 Up Down",
];
const themes = [
  ...frontOrder.map(n => allThemes.find(t => t[0] === n)).filter(Boolean),
  ...allThemes.filter(t => !frontOrder.includes(t[0])),
];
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
const defaultName = () => activeAccount === "guest" ? "Local Guest" : phoneAccount() ? "Mobile Player" : "Galaxy Player";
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
    firstDepositShown: false,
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
  get("#profile-name").textContent = ["Player Codex", "Gelexy Player", "Galaxy Player", "Local Guest", "Mobile Player"].includes(profile.name) ? tr(profile.name) : profile.name;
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

function formatTpAmount(n) {
  const v = Math.round(Number(n) * 100) / 100;
  return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function renderPoints() {
  const balance = tr("Rs {0}", totalRs().toLocaleString());
  get("#arcade-points").textContent = balance;
  const arenaBalance = get("#dt-wallet-balance");
  if (arenaBalance) arenaBalance.textContent = balance;
  const tpLobbyBal = get("#tp-lobby-bal");
  if (tpLobbyBal) tpLobbyBal.textContent = `₹ ${formatTpAmount(totalRs())}`;
  const hrBal = get("#hr-wallet-bal");
  if (hrBal) hrBal.textContent = `₹ ${formatTpAmount(totalRs())}`;
  const csBal = get("#cs-wallet-bal");
  if (csBal) csBal.textContent = `₹ ${formatTpAmount(totalRs())}`;
  const rrBal = get("#rr-wallet-bal");
  if (rrBal) rrBal.textContent = `₹ ${formatTpAmount(totalRs())}`;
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
  } else if (theme === horseRacing || theme?.[0] === "Horse Racing") {
    tile.className = "tile hr-tile";
  } else if (theme === cricketStar || theme?.[0] === "Cricket Star") {
    tile.className = "tile cs-tile";
  } else if (theme?.[0] === "Roulette VIP" || theme?.[0] === "Royal Roulette") {
    tile.className = "tile rr-tile";
  } else if (theme?.[0] === "Street Race") {
    tile.className = "tile sr-tile";
  } else if (theme?.[0] === "Jhandi Munda") {
    tile.className = "tile jm-tile";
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
  if (typeof window.__appendJdbTiles === "function") {
    window.__appendJdbTiles(tiles, query);
  }
  if (!tiles.children.length) tiles.append(node("p", tr("No matching games.")));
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
  delete dialog.dataset.gameTheme;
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
  if (theme[0] === "Street Race") {
    openStreetRace();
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
  if (theme === horseRacing || theme[0] === "Horse Racing") {
    openHorseRacingArena();
    return;
  }
  if (theme === cricketStar || theme[0] === "Cricket Star") {
    openCricketStarArena();
    return;
  }
  if (theme[0] === "Roulette VIP" || theme[0] === "Royal Roulette") {
    openRoyalRouletteArena();
    return;
  }
  if (theme[0] === "Jhandi Munda") {
    openJhandiMundaArena();
    return;
  }
  const slug = theme[0].toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  loadAndLaunchGame(theme, slug);
}

const loadedGameCss = new Set();
const loadedGameJs = new Set();

function loadAndLaunchGame(theme, slug) {
  if (!loadedGameCss.has(slug)) {
    loadedGameCss.add(slug);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `games/${slug}/css/style.css`;
    document.head?.append(link);
  }
  const mod = window.GameModules?.[slug];
  if (mod && typeof mod.open === "function") {
    mod.open(theme);
    return;
  }
  if (!loadedGameJs.has(slug) && typeof document.createElement === "function" && document.head) {
    loadedGameJs.add(slug);
    const s = document.createElement("script");
    s.src = `games/${slug}/components/${slug}.js`;
    s.onload = () => {
      const m = window.GameModules?.[slug];
      if (m && typeof m.open === "function") m.open(theme);
      else launchCatalogGame(theme, slug);
    };
    s.onerror = () => launchCatalogGame(theme, slug);
    document.head.append(s);
    return;
  }
  launchCatalogGame(theme, slug);
}

function launchCatalogGame(theme, slug) {
  const bgmUrl = `games/${slug}/audio/bgm.wav`;
  const sfxUrl = `games/${slug}/audio/sfx.wav`;
  preloadSfx(sfxUrl);
  inGameMusic = bgmUrl;
  syncMusic();
  setTimeout(() => { if (loggedIn && musicVolume && !inGameMusic && lobbyBgm.paused) syncMusic(); }, 350);
  if (!dialog.open) dialog.showModal();
  reset();
  const [name,,,, play, variant, art, level = 1] = theme;
  dialog.dataset.gameTheme = slug;
  const titleEl = get("#title");
  const badge = document.createElement("img");
  badge.src = `games/${slug}/images/icon.svg`;
  badge.alt = "";
  badge.className = "dlg-game-badge";
  titleEl.replaceChildren(badge, document.createTextNode(gameName(name)));
  controls.append(button(tr("Restart"), () => openGame(theme)));
  play(variant, (score, unit) => {
    playSfxFile(sfxUrl, 0.3);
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

function setPortraitMode(portrait) {
  try { window.CodexTts?.setPortrait?.(Boolean(portrait)); } catch {}
}

function applyHubPortrait(portrait) {
  hubScreen.classList.toggle("hub-portrait", Boolean(portrait));
  setPortraitMode(Boolean(portrait));
}

function stopCountdown() {
  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
}
featureModal.addEventListener("close", stopCountdown);

function closeHubScreen() {
  stopCountdown();
  hubCleanup();
  hubCleanup = () => {};
  try { window.activeArenaBgmStop?.(); } catch {}
  window.activeArenaBgm = null;
  window.activeArenaBgmStop = null;
  inGameMusic = false;
  if (typeof hubBackHandler === "function") {
    const next = hubBackHandler;
    hubBackHandler = null;
    applyHubPortrait(false);
    next();
    syncMusic();
    setTimeout(() => { if (loggedIn && musicVolume && !inGameMusic && lobbyBgm.paused) syncMusic(); }, 350);
    return;
  }
  applyHubPortrait(false);
  hubScreen.hidden = true;
  hubScreen.className = "";
  hubScreen.replaceChildren();
  syncMusic();
  setTimeout(() => { if (loggedIn && musicVolume && !inGameMusic && lobbyBgm.paused) syncMusic(); }, 350);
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
  setTimeout(() => { if (loggedIn && musicVolume && !inGameMusic && lobbyBgm.paused) syncMusic(); }, 350);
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

function openFirstDepositModal() {
  openPromoModal(card => {
    const tiers = [
      ["+60%", 550, 250, 800, 500, "is-purple"],
      ["+40%", 330, 90, 420, 300, "is-blue"],
      ["+20%", 55, 5, 60, 50, "is-blue"],
      ["+10%", 30, 3, 33, 30, "is-blue"],
    ];
    const ribbon = el("div", "fd-ribbon", tr("1st Deposit Bonus"));
    const list = el("div", "fd-list");
    for (const [pct, cashAmt, bonusAmt, totalGet, payAmt, flagCls] of tiers) {
      const row = el("div", "fd-row");
      const flag = el("span", `fd-flag ${flagCls}`, pct);
      const colCash = el("div", "fd-col");
      colCash.append(el("small", "", tr("Cash")), el("strong", "", `₹${cashAmt}`));
      const plus = el("span", "fd-plus", "+");
      const colBonus = el("div", "fd-col");
      colBonus.append(el("small", "", tr("Bonus")), el("strong", "", `₹${bonusAmt} =`));
      const colGet = el("div", "fd-col is-get");
      colGet.append(el("small", "", tr("Total Get")), el("strong", "", `₹${totalGet}`));
      const btn = button("", () => {
        featureModal.close();
        openAddCashScreen(payAmt, null, { payAmt, cashAmt, bonusAmt });
      });
      btn.className = "fd-btn";
      btn.append(el("span", "", tr("ADD CASH")), el("strong", "", `₹${payAmt}`));
      row.append(flag, colCash, plus, colBonus, colGet, btn);
      list.append(row);
    }
    const foot = el("div", "fd-foot");
    const warn = el("div", "fd-warn");
    warn.append(el("b", "", "!"), el("span", "", tr("Only one chance, choose any one to buy.")));
    const otherBtn = button(tr("Other Amount>>"), () => {
      featureModal.close();
      openAddCashScreen(500);
    });
    otherBtn.className = "fd-other";
    foot.append(warn, otherBtn);
    card.append(ribbon, list, foot);
  }, "fd-card");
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

function openHubSheet(title, backFn, buildBody, rightControl = null, portrait = false) {
  stopCountdown();
  hubCleanup();
  hubCleanup = () => {};
  if (drawer.open) drawer.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = backFn;
  hubScreen.className = portrait ? "hub-sheet hub-portrait" : "hub-sheet";
  setPortraitMode(portrait);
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

function openAddCashScreen(preselect = null, backFn = null, firstOffer = null) {
  const dCfg = window.__cxgDepositCfg || null;
  const defaultTiers = [
    [1, 0], [30, 0], [50, 0], [100, 5], [300, 15], [500, 20],
    [1000, 25], [3000, 30], [5000, 35], [10000, 35], [20000, 35]
  ];
  const tiers = (Array.isArray(dCfg?.tiers) && dCfg.tiers.length)
    ? dCfg.tiers.map(t => [Number(t[0]), Number(t[1] || 0)]).filter(([a]) => a > 0)
    : defaultTiers;
  const defaultMethods = [["UPI-VIP", "+20% Extra"], ["UPI-PA", ""], ["UPI-RA", ""], ["UPI-GL", ""], ["UPI-SE", ""], ["UPI-CS", ""]];
  const methods = (Array.isArray(dCfg?.methods) && dCfg.methods.length)
    ? dCfg.methods.map(m => [String(m[0] || "").trim(), String(m[1] || "").trim()]).filter(([n]) => n)
    : defaultMethods;
  if (dCfg?.manual_upi?.enabled && (dCfg.manual_upi.upi_id || dCfg.manual_upi.qr_url)
      && !methods.some(([n]) => n.toLowerCase().includes("manual"))) {
    methods.unshift(["Manual-UPI", "Pay via QR"]);
  }
  const cfgDefAmt = Number(dCfg?.default_amount || 0);
  let selectedAmt = (preselect != null && Number(preselect) > 0)
    ? Number(preselect)
    : (cfgDefAmt > 0 && tiers.some(([a]) => a === cfgDefAmt) ? cfgDefAmt : (tiers[0]?.[0] ?? 500));
  if (!firstOffer && !tiers.some(([a]) => a === selectedAmt)) {
    selectedAmt = (cfgDefAmt > 0 && tiers.some(([a]) => a === cfgDefAmt)) ? cfgDefAmt : (tiers[0]?.[0] ?? selectedAmt);
  }
  let selectedBonusPct = tiers.find(([a]) => a === selectedAmt)?.[1] ?? 0;
  let offerOverride = firstOffer && firstOffer.payAmt === selectedAmt ? firstOffer : null;
  let selectedMethod = methods[0]?.[0] || "UPI-VIP";

  const histBtn = button(tr("History"), () => openDepositHistoryScreen(() => openAddCashScreen(selectedAmt, backFn, offerOverride), true));
  histBtn.className = "hub-pill";

  openHubSheet(tr("Add Cash"), backFn, body => {
    const statusLine = el("p", "hub-status");
    const banner = el("div", "sheet-banner");
    const totalEl = el("strong", "", "");
    const cashEl = el("strong", "", "");
    const bonusEl = el("strong", "", "");
    const getBreakdown = () => {
      if (offerOverride) return { cashAmt: offerOverride.cashAmt, bonusAmt: offerOverride.bonusAmt };
      return { cashAmt: selectedAmt, bonusAmt: Math.round((selectedAmt * selectedBonusPct) / 100) };
    };
    const cta = button("", () => {
      const { cashAmt, bonusAmt } = getBreakdown();
      const orderId = String(Date.now()).slice(-9);
      wallet.cash += cashAmt;
      wallet.deposit += selectedAmt;
      wallet.bonus += bonusAmt;
      wallet.depositHistory.unshift({ id: orderId, amount: selectedAmt, bonus: bonusAmt, method: selectedMethod, date: new Date().toLocaleString(), status: "Completed" });
      offerOverride = null;
      saveWallet();
      renderPoints();
      statusLine.textContent = tr("Added Rs {0} (+₹{1} bonus) via {2}. Order #{3}", cashAmt, bonusAmt, selectedMethod, orderId);
    });
    cta.className = "btn-blue sheet-cta";

    function syncSummary() {
      const { cashAmt, bonusAmt } = getBreakdown();
      totalEl.textContent = `₹${cashAmt + bonusAmt}`;
      cashEl.textContent = `₹${cashAmt}`;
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
        offerOverride = null;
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
      chip.dataset.depMethod = name;
      if (tag) chip.append(el("small", "", tag));
      chip.append(el("span", "", name));
      return chip;
    });
    methodGrid.append(...methodButtons);
    methodCard.append(el("strong", "", tr("Select payment method")), methodGrid);

    syncSummary();
    body.append(banner, amtCard, methodCard, cta, statusLine);
  }, histBtn, true);
}

function openHistoryScreen(title, notice, compTitle, compLabels, items, emptyText, backFn, portrait = false) {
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
  }, null, portrait);
}

function openDepositHistoryScreen(backFn, portrait = false) {
  openHistoryScreen(
    tr("Deposit History"),
    tr("Deposits are usually credited within minutes."),
    tr("Deposit Delay Compensation"),
    [["0-60min", tr("No compensation")], ["1-12h", "+₹50"], ["12-24h", "+₹100"], ["1d+", "+₹200"]],
    wallet.depositHistory,
    tr("No deposit records yet."),
    backFn,
    portrait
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
    backFn,
    true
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
  }, null, true);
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
  }, histBtn, true);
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
  let refCodeLabel = profile?.id || "CLUB";
  let inviteLink = `https://galexy.zutech.online/?ref=${encodeURIComponent(refCodeLabel)}`;
  if (typeof window.getGalaxyReferralInfo === "function") {
    window.getGalaxyReferralInfo().then(info => {
      if (info?.code) {
        refCodeLabel = info.code;
        inviteLink = `https://galexy.zutech.online/?ref=${encodeURIComponent(info.code)}`;
        const ce = main.querySelector(".share-strip code");
        if (ce) ce.textContent = inviteLink;
      }
    }).catch(() => {});
  }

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
        const text = `Join Galaxy Club & get instant bonus! Use my invite code: ${refCodeLabel} ${inviteLink}`;
        if (window.CodexDownloader && typeof window.CodexDownloader.shareTo === "function") {
          window.CodexDownloader.shareTo(name.toLowerCase(), text, inviteLink);
        } else {
          const k = name.toLowerCase();
          const enc = encodeURIComponent;
          let target = "";
          if (k === "whatsapp") target = "https://wa.me/?text=" + enc(text);
          else if (k === "telegram") target = "https://t.me/share/url?url=" + enc(inviteLink) + "&text=" + enc(text);
          else if (k === "facebook") target = "https://www.facebook.com/sharer/sharer.php?u=" + enc(inviteLink);
          if (target) window.open(target, "_blank");
          else navigator.clipboard?.writeText?.(text).catch(() => {});
        }
        wallet.freeTaskDone.invite = true;
        wallet.invites += 1;
        saveWallet();
        statusLine.textContent = name === "Instagram"
          ? "Invite link copied! Paste in Instagram DM/Story."
          : tr("Shared invite via {0}!", name);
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
        const text = `Join Galaxy Club & get instant bonus! Code: ${refCodeLabel} ${inviteLink}`;
        if (window.CodexDownloader && typeof window.CodexDownloader.shareTo === "function") {
          window.CodexDownloader.shareTo("whatsapp", text, inviteLink);
        } else {
          window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
        }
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
    const shareBtn = button("💬 " + tr("Share to Friends"), async () => {
      const refInfo = (typeof window.getGalaxyReferralInfo === "function") ? await window.getGalaxyReferralInfo() : null;
      const code = refInfo?.code || "";
      const link = refInfo?.link || ("https://galexy.zutech.online/invite.php" + (code ? ("?ref=" + encodeURIComponent(code)) : ""));
      const shareText = `Join Galaxy Club & get free bonus! Use code ${code || "GALAXY"}: ${link}`;
      try {
        if (window.CodexDownloader && typeof window.CodexDownloader.shareTo === "function") {
          window.CodexDownloader.shareTo("whatsapp", shareText, link);
        } else if (navigator.share) {
          await navigator.share({ title: "Galaxy Club", text: shareText, url: link });
        } else {
          navigator.clipboard?.writeText?.(shareText).catch(() => {});
        }
      } catch {
        navigator.clipboard?.writeText?.(shareText).catch(() => {});
      }
      if (!wallet.freeTaskDone.invite) {
        wallet.spinsLeft += 1;
        wallet.freeTaskDone.invite = true;
        wallet.invites += 1;
        saveWallet();
        syncSpin();
        statusLine.textContent = tr("Share Successful! You got 1 extra spin.");
      } else {
        statusLine.textContent = "Invite link copied! " + (code ? ("Code: " + code) : link);
      }
    });
    shareBtn.className = "btn-green";
    stats.append(progText, leftText, chestBtn, shareBtn);

    const svgNS = "http://www.w3.org/2000/svg";
    const labelSvg = document.createElementNS(svgNS, "svg");
    labelSvg.setAttribute("class", "cxg-wheel-labels");
    labelSvg.setAttribute("viewBox", "0 0 200 200");
    prizes.forEach((val, i) => {
      const ang = i * 45;
      const rad = (ang - 90) * Math.PI / 180;
      const r = 70;
      const tx = 100 + r * Math.cos(rad);
      const ty = 100 + r * Math.sin(rad);
      const t = document.createElementNS(svgNS, "text");
      t.setAttribute("x", tx.toFixed(1));
      t.setAttribute("y", ty.toFixed(1));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("dominant-baseline", "middle");
      t.setAttribute("fill", "#fffdf0");
      t.setAttribute("stroke", "#2d0611");
      t.setAttribute("stroke-width", "2.6");
      t.setAttribute("paint-order", "stroke");
      t.setAttribute("font-size", "12");
      t.setAttribute("font-weight", "900");
      t.setAttribute("transform", `rotate(${ang} ${tx.toFixed(1)} ${ty.toFixed(1)})`);
      t.textContent = "₹" + val;
      labelSvg.appendChild(t);
    });

    const wheelWrap = el("div", "cxg-wheel-stage fc-wheel-stage");
    const bow = document.createElement("img");
    bow.className = "cxg-wheel-bow";
    bow.src = "promo_assets/promo_bow.png";
    bow.alt = "";
    const ptr = el("div", "cxg-wheel-ptr");
    const rot = el("div", "cxg-wheel-rot");
    const disc = document.createElement("img");
    disc.className = "cxg-wheel-img";
    disc.src = "promo_assets/promo_wheel_disc.png";
    disc.alt = "Free Cash Wheel";
    rot.append(disc, labelSvg);

    const spinBtn = button(tr("SPIN"), () => {
      if (spinning) return;
      if (wallet.spinsLeft <= 0) {
        statusLine.textContent = tr("No spins left. Share with friends to get 1 extra spin!");
        return;
      }
      spinning = true;
      spinBtn.disabled = true;
      wallet.spinsLeft -= 1;
      syncSpin();
      const idx = Math.floor(Math.random() * prizes.length);
      const reward = prizes[idx];
      const targetMod = (360 - idx * 45) % 360;
      const curMod = ((angle % 360) + 360) % 360;
      const delta = ((targetMod - curMod) + 360) % 360;
      angle += 1440 + delta;
      rot.style.transform = `rotate(${angle}deg)`;
      playTone(620, soundVolume, 0.08);
      setTimeout(() => {
        spinning = false;
        spinBtn.disabled = false;
        wallet.cash += reward;
        wallet.spinEarned = Math.min(720, (wallet.spinEarned || 70) + reward);
        saveWallet();
        renderPoints();
        syncSpin();
        playTone(880, soundVolume, 0.14);
        statusLine.textContent = tr("You won ₹{0}!", reward);
      }, 4100);
    });
    spinBtn.className = "cxg-spin-btn";
    wheelWrap.append(bow, ptr, rot, spinBtn);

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
      [tr("Others Help"), tr("Official club support link: galexy.zutech.online")],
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
        navigator.clipboard?.writeText("https://galexy.zutech.online").catch(() => {});
        statusLine.textContent = tr("Invite link copied!");
      });
      copy.className = "primary";
      box.append(el("h2", "", tr("Official site")), el("p", "", "https://galexy.zutech.online"), copy, statusLine);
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

get("#add-points").onclick = () => openAddCashScreen(null);
get("#footer-add").onclick = () => openAddCashScreen(null);
get("#withdraw-points").onclick = () => openWithdrawScreen(null);
get("#bonus").onclick = openBonusModal;
get("#rail-daily").onclick = openDailyRewardsModal;
get("#rail-free").onclick = openFreeBonusModal;
get("#footer-free").onclick = openSpinWheelModal;
get("#footer-vip").onclick = openVipGiftModal;
get("#footer-service").onclick = openSupportModal;
get("#footer-email").onclick = openEmailModal;
get("#footer-activity").onclick = () => openActivityModal("vip");
get("#footer-challenge").onclick = () => openJackpot3Patti();
get("#rail-extra-cards").onclick = () => openJackpot3Patti();
get("#rail-extra-code").onclick = () => openActivityModal("promo");
get("#rail-more").onclick = () => {
  const toPage2 = get("#rail-extra-cards").hidden;
  for (const id of ["#rail-cards", "#rail-daily", "#rail-free", "#rail-cashback"]) {
    get(id).hidden = toPage2;
  }
  get("#rail-extra-cards").hidden = !toPage2;
  get("#rail-extra-code").hidden = !toPage2;
  const arrow = get("#rail-more span");
  if (arrow) arrow.textContent = toPage2 ? "«" : "»";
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

const appVersion = "4.0.2";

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
    node("p", tr("Open the Galaxy Club build page in a browser to check for newer APKs.")), link);
};

let soundVolume = stored("codexmaster-sound", 30);
let musicVolume = stored("codexmaster-music", 60);
let audio;
let inGameMusic = false;
const lobbyBgm = new Audio("background.mp3");
lobbyBgm.loop = true;
lobbyBgm.preload = "auto";
let lobbyBgmBuf = null;
let lobbyBgmLoading = false;
let lobbyBgmSrc = null;
let lobbyBgmGain = null;
let lobbyBgmPlayingWeb = false;

function startLobbyWebAudio(vol) {
  if (!window.AudioContext) return false;
  try {
    audio ??= new window.AudioContext();
    if (audio.state === "suspended") {
      audio.resume().catch(() => {});
    }
    if (lobbyBgmBuf) {
      if (lobbyBgmPlayingWeb && lobbyBgmGain) {
        lobbyBgmGain.gain.setValueAtTime(vol, audio.currentTime);
        return true;
      }
      lobbyBgm.pause();
      const src = audio.createBufferSource();
      const gain = audio.createGain();
      src.buffer = lobbyBgmBuf;
      src.loop = true;
      gain.gain.setValueAtTime(vol, audio.currentTime);
      src.connect(gain).connect(audio.destination);
      src.onended = () => {
        if (lobbyBgmSrc === src) { lobbyBgmSrc = null; lobbyBgmPlayingWeb = false; }
      };
      src.start(0);
      lobbyBgmSrc = src;
      lobbyBgmGain = gain;
      lobbyBgmPlayingWeb = true;
      return true;
    }
    if (!lobbyBgmLoading) {
      lobbyBgmLoading = true;
      fetch("background.mp3")
        .then(r => r.arrayBuffer())
        .then(b => audio.decodeAudioData(b))
        .then(decoded => {
          lobbyBgmBuf = decoded;
          lobbyBgmLoading = false;
          if (musicVolume && !document.hidden && loggedIn && accountScreen.hidden && !inGameMusic) {
            syncMusic();
          }
        })
        .catch(() => { lobbyBgmLoading = false; });
    }
  } catch {}
  return false;
}

function stopLobbyAudio() {
  try { lobbyBgm.pause(); } catch {}
  if (lobbyBgmSrc) {
    try { lobbyBgmSrc.stop(); lobbyBgmSrc.disconnect(); } catch {}
    lobbyBgmSrc = null;
  }
  if (lobbyBgmGain) {
    try { lobbyBgmGain.disconnect(); } catch {}
    lobbyBgmGain = null;
  }
  lobbyBgmPlayingWeb = false;
}
const gameBgm = new Audio("game-bgm.mp3");
gameBgm.loop = true;
const customGameBgms = {};
let coinDropBuffer = null;
let coinDropLoading = false;
let lastCoinDropAt = 0;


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
  const pauseCustomBgms = (keep = "") => {
    for (const [k, a] of Object.entries(customGameBgms)) {
      if (k !== keep) a.pause();
    }
  };
  if (!musicVolume || document.hidden || !loggedIn || !accountScreen.hidden) {
    stopLobbyAudio();
    gameBgm.pause();
    pauseCustomBgms();
    try { window.activeArenaBgmStop?.(); } catch {}
    return;
  }
  const vol = Math.min(1, Math.max(0, musicVolume / 100));
  if (typeof window.activeArenaBgm === "function" && !hubScreen.hidden) {
    stopLobbyAudio();
    gameBgm.pause();
    pauseCustomBgms();
    window.activeArenaBgm(vol);
    return;
  }
  try { window.activeArenaBgmStop?.(); } catch {}
  if (inGameMusic === "none") {
    stopLobbyAudio();
    gameBgm.pause();
    pauseCustomBgms();
  } else if (typeof inGameMusic === "string") {
    stopLobbyAudio();
    gameBgm.pause();
    pauseCustomBgms(inGameMusic);
    const track = (customGameBgms[inGameMusic] ??= (() => {
      const a = new Audio(inGameMusic);
      a.loop = true;
      return a;
    })());
    track.volume = vol;
    track.play().catch(() => {});
  } else if (inGameMusic) {
    stopLobbyAudio();
    pauseCustomBgms();
    gameBgm.volume = vol;
    gameBgm.play().catch(() => {});
  } else {
    gameBgm.pause();
    pauseCustomBgms();
    if (!startLobbyWebAudio(vol)) {
      lobbyBgm.volume = vol;
      lobbyBgm.play().catch(() => {});
    }
  }
}

document.addEventListener("visibilitychange", syncMusic);
document.addEventListener("click", event => {
  const btn = event.target.closest("button:not(:disabled)");
  if (!btn) return;
  if (btn.closest(".hub-tptable, .hub-tplobby")) { playTpSfx("button_tap", 0.9, 35); return; }
  if (btn.closest(".hub-horseracing")) { playHrSfx("tap"); return; }
  if (btn.closest(".hub-cricketstar")) { playCsSfx("cs_sfx_click", 0.85, 25); return; }
  playTone(480, soundVolume, .07);
}, true);
let lobbyAudioRetryAt = 0;
document.addEventListener("pointerdown", () => {
  ensureCoinDropLoaded();
  if (!musicVolume || !loggedIn || !accountScreen.hidden) return;
  const now = Date.now();
  if (now - lobbyAudioRetryAt < 400) return;
  lobbyAudioRetryAt = now;
  if (!inGameMusic && (!lobbyBgmPlayingWeb || audio?.state === "suspended")) syncMusic();
  else if (typeof inGameMusic === "string" && customGameBgms[inGameMusic]?.paused) syncMusic();
  else if (inGameMusic && inGameMusic !== "none" && gameBgm.paused) syncMusic();
}, { passive: true });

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
const accountSelectedLabel = get("#account-selected-label");
const accountDdBtn = get("#account-dd-btn");
const accountDdList = get("#account-dd-list");
const accountSelectView = get("#account-select-view");
const accountOtherView = get("#account-other-view");
const accountBackBtn = get("#account-back");
const mobileForm = get("#mobile-form");
const mobileNumber = get("#mobile-number");
const mobileClear = get("#mobile-clear");
const accountStatus = get("#account-status");
const lobbySections = document.querySelectorAll(".club-header,.club-lobby,.club-footer");
const lastLogins = stored("codexmaster-last-logins", {});
const accountMeta = stored("codexmaster-account-meta", {});

function formatLoginStamp(raw) {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  const now = new Date();
  const sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  if (sameDay) {
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, "0");
    const ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${String(h).padStart(2, "0")}:${m}${ap}`;
  }
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${d.getFullYear()}`;
}

function getSavedAccountList() {
  const list = [];
  for (const [id, lastDigits] of Object.entries(savedPhones)) {
    const meta = accountMeta[id] || {};
    const label = meta.display || ("******" + lastDigits);
    const stampRaw = meta.iso || lastLogins[id] || "";
    const ts = meta.iso ? Date.parse(meta.iso) || 0 : 0;
    list.push({ id, label, stamp: formatLoginStamp(stampRaw), ts });
  }
  const hasGuestLogin = Boolean(accountMeta.guest?.iso || lastLogins.guest);
  if (hasGuestLogin || !list.length) {
    const stampRaw = accountMeta.guest?.iso || lastLogins.guest || "";
    const ts = accountMeta.guest?.iso ? Date.parse(accountMeta.guest.iso) || 0 : 0;
    list.push({ id: "guest", label: tr("Guest"), stamp: formatLoginStamp(stampRaw), ts });
  }
  list.sort((a, b) => b.ts - a.ts);
  return list;
}

function closeAccountDropdown() {
  accountDdList.hidden = true;
  accountDdBtn.setAttribute("aria-expanded", "false");
}

function renderAccountPicker() {
  const previous = accountPicker.value || activeAccount;
  const list = getSavedAccountList();
  accountPicker.replaceChildren(...list.map(item => {
    const opt = node("option", item.label);
    opt.value = item.id;
    return opt;
  }));
  const chosenId = list.some(item => item.id === previous) ? previous : list[0].id;
  accountPicker.value = chosenId;
  accountDdList.replaceChildren(...list.map(item => {
    const row = document.createElement("button");
    row.type = "button";
    row.role = "option";
    row.className = "account-dd-item" + (item.id === chosenId ? " is-selected" : "");
    row.setAttribute("aria-selected", String(item.id === chosenId));
    const nameEl = node("strong", item.label);
    const subEl = document.createElement("small");
    const ll = node("span", tr("Last login"));
    ll.className = "ll-lbl";
    const tm = node("em", item.stamp || "—");
    subEl.append(ll, tm);
    row.append(nameEl, subEl);
    row.onclick = () => {
      accountPicker.value = item.id;
      updateLastLoginText();
      renderAccountPicker();
      closeAccountDropdown();
    };
    return row;
  }));
  updateLastLoginText();
  accountBackBtn.hidden = list.length === 0;
}

function updateLastLoginText() {
  const id = accountPicker.value || "guest";
  const meta = accountMeta[id] || {};
  const label = id === "guest" ? tr("Guest") : (meta.display || (savedPhones[id] ? "******" + savedPhones[id] : id));
  const stampRaw = meta.iso || lastLogins[id] || "";
  if (accountSelectedLabel) accountSelectedLabel.textContent = label;
  accountLastLogin.textContent = formatLoginStamp(stampRaw) || tr("New");
}
accountPicker.onchange = updateLastLoginText;
accountDdBtn.onclick = ev => {
  ev.stopPropagation();
  const willOpen = accountDdList.hidden;
  accountDdList.hidden = !willOpen;
  accountDdBtn.setAttribute("aria-expanded", String(willOpen));
};
document.addEventListener("click", ev => {
  if (!accountDdList.hidden && !ev.target.closest?.("#account-dd-wrap")) {
    closeAccountDropdown();
  }
});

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
  setTimeout(() => { if (loggedIn && musicVolume && !inGameMusic && lobbyBgm.paused) syncMusic(); }, 350);
  lobbySections.forEach(section => { section.hidden = true; });
  accountScreen.hidden = false;
  closeAccountDropdown();
  const hasSaved = Object.keys(savedPhones).length > 0 || Boolean(accountMeta.guest?.iso || lastLogins.guest);
  accountSelectView.hidden = !hasSaved;
  accountOtherView.hidden = hasSaved;
  mobileNumber.value = "";
  accountStatus.textContent = "";
  get("#login-version").textContent = `version:${appVersion}`;
  renderAccountPicker();
}

function enterLobby(account) {
  activeAccount = account;
  loggedIn = true;
  inGameMusic = false;
  const nowIso = new Date().toISOString();
  lastLogins[account] = formatLoginStamp(nowIso);
  accountMeta[account] = { ...(accountMeta[account] || {}), iso: nowIso };
  store("codexmaster-last-logins", lastLogins);
  store("codexmaster-account-meta", accountMeta);
  store("codexmaster-active-account", account);
  store("codexmaster-logged-in", true);
  loadProfile();
  loadWallet();
  records = stored(recordsKey(), {});
  vaultPoints = stored(vaultKey(), 0);
  renderProfile();
  closeAccountDropdown();
  accountScreen.hidden = true;
  mobileNumber.value = "";
  accountStatus.textContent = "";
  lobbySections.forEach(section => { section.hidden = false; });
  search.value = "";
  render();
  syncMusic();
  setTimeout(() => { if (loggedIn && musicVolume && !inGameMusic && lobbyBgm.paused) syncMusic(); }, 350);
  setTimeout(() => {
    if (!loggedIn || !hubScreen.hidden) return;
    if (typeof window.showConfiguredLoginPopups === "function") {
      window.showConfiguredLoginPopups();
    } else if (!wallet.firstDepositShown && wallet.deposit === 0 && !featureModal.open) {
      wallet.firstDepositShown = true;
      saveWallet();
      openFirstDepositModal();
    }
  }, 260);
}

get("#menu-account").onclick = showAccountScreen;
get("#account-login").onclick = () => enterLobby(accountPicker.value || "guest");
get("#account-other").onclick = () => {
  closeAccountDropdown();
  accountSelectView.hidden = true;
  accountOtherView.hidden = false;
  accountStatus.textContent = "";
  mobileNumber.focus();
};
get("#account-back").onclick = () => {
  closeAccountDropdown();
  accountSelectView.hidden = false;
  accountOtherView.hidden = true;
  accountStatus.textContent = "";
  renderAccountPicker();
};
get("#account-guest").onclick = () => enterLobby("guest");
if (mobileClear) {
  mobileClear.onclick = () => {
    mobileNumber.value = "";
    accountStatus.textContent = "";
    mobileNumber.focus();
  };
}
mobileNumber.addEventListener("input", () => {
  const clean = mobileNumber.value.replace(/\D/g, "").slice(0, 10);
  if (mobileNumber.value !== clean) mobileNumber.value = clean;
});
get("#login-support").onclick = () => {
  const url = "https://galexy.zutech.online/";
  if (window.CodexDownloader?.openExternal) window.CodexDownloader.openExternal(url);
  else accountStatus.textContent = tr("Support") + ": galexy.zutech.online";
};
get("#login-site-open").onclick = () => {
  const url = "https://galexy.zutech.online/";
  if (window.CodexDownloader?.openExternal) window.CodexDownloader.openExternal(url);
  else window.open(url, "_blank", "noopener");
};
get("#login-tc").onclick = () => { accountStatus.textContent = tr("18+ entertainment arcade. Play responsibly."); };
get("#login-privacy").onclick = () => { accountStatus.textContent = tr("Your profiles and mobile keys stay securely synced."); };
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
    accountMeta[key] = { ...(accountMeta[key] || {}), display: local, iso: new Date().toISOString() };
    store("codexmaster-account-meta", accountMeta);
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

const TA_MODES = {
  "7_up_down": { kind: "bet", zones: [["down", "2 - 6 DOWN", "2x"], ["lucky7", "LUCKY 7", "5x"], ["up", "8 - 12 UP", "2x"]] },
  "jhandi_munda": { kind: "bet", zones: [["crown", "♛ CROWN", "3x"], ["flag", "🏴 FLAG", "3x"], ["spade", "♠ SPADE", "3x"], ["heart", "♥ HEART", "3x"], ["club", "♣ CLUB", "3x"], ["diamond", "♦ DIAMOND", "3x"]] },
  "sic_bo": { kind: "bet", zones: [["small", "SMALL (4-10)", "2x"], ["double", "DOUBLE", "6x"], ["triple", "TRIPLE", "24x"], ["big", "BIG (11-17)", "2x"]] },
  "color_king": { kind: "bet", zones: [["green", "GREEN", "2x"], ["violet", "VIOLET", "4.5x"], ["red", "RED", "2x"], ["big5", "NUM 5-9", "1.95x"]] },
  "baccarat": { kind: "bet", zones: [["player", "PLAYER", "2x"], ["tie", "TIE", "8x"], ["banker", "BANKER", "1.95x"]] },
  "coin_flip": { kind: "bet", zones: [["heads", "🪙 HEADS", "1.95x"], ["edge", "⚡ EDGE", "12x"], ["tails", "🪙 TAILS", "1.95x"]] },
  "horse_derby": { kind: "bet", zones: [["h1", "🐎 #1 STORM", "3.6x"], ["h2", "🐎 #2 BLAZE", "3.6x"], ["h3", "🐎 #3 GOLD", "3.6x"], ["h4", "🐎 #4 THUNDER", "3.6x"]] },
  "track_signal": { kind: "bet", zones: [["s1", "🏎️ RED TURBO", "2.4x"], ["s2", "🏎️ BLUE APEX", "2.4x"], ["s3", "🏎️ GOLD NITRO", "4x"]] },
  "neon_relay": { kind: "bet", zones: [["n1", "⚡ CYAN PULSE", "2x"], ["n2", "⚡ VIOLET SURGE", "2x"], ["n3", "⚡ OVERDRIVE", "6x"]] },
  "orbit_dock": { kind: "bet", zones: [["o1", "🪐 INNER ORBIT", "2x"], ["o2", "🪐 GOLD RING", "4x"], ["o3", "🪐 OUTER DOCK", "2x"]] },
  "blackjack_21": { kind: "card", variant: "bj" },
  "point_rummy": { kind: "card", variant: "rummy" },
  "card_ladder": { kind: "card", variant: "ladder" },
  "mega_slots": { kind: "slots", syms: ["7️⃣", "💎", "🔔", "★", "🍒", "⚡"] },
  "fruit_fiesta": { kind: "slots", syms: ["🍒", "🍉", "🍍", "🔔", "🍇", "🍓"] },
  "viking_gold": { kind: "slots", syms: ["🪓", "🛡", "⚔", "👑", "🪙", "🔥"] },
  "dragon_pearl": { kind: "slots", syms: ["🐉", "🔮", "💎", "🐚", "🔥", "⭐"] },
  "gorus": { kind: "slots", syms: ["𓂀", "☀", "🏺", "🐍", "👑", "💎"] },
  "safari_loot": { kind: "slots", syms: ["🦁", "🐘", "🦓", "🦒", "🌴", "💎"] },
  "avatar": { kind: "slots", syms: ["🎭", "🌳", "✨", "💧", "🌙", "🔥"] },
  "gem_shift": { kind: "slots", syms: ["💎", "🔷", "🔶", "💚", "💜", "⭐"] },
  "ocean_shift": { kind: "slots", syms: ["🐚", "🐠", "🐙", "🦀", "💎", "🌊"] },
  "spin_wheel": { kind: "wheel", mults: [0.5, 2, 0, 3, 1.5, 5, 0, 2, 8, 1, 12, 0] },
  "plinko": { kind: "climb", mults: [0.5, 1.2, 2.2, 5, 12, 5, 2.2, 1.2, 0.5] },
  "crash_rocket": { kind: "climb", crash: true },
  "limbo_jet": { kind: "climb", crash: true },
  "tower_rush": { kind: "climb", steps: [1.4, 2.1, 3.4, 5.5, 9.0] },
  "cyber_vault": { kind: "climb", steps: [1.35, 2.0, 3.2, 5.0, 8.5] },
  "pharaoh_vault": { kind: "climb", steps: [1.45, 2.3, 3.8, 6.2, 10.0] },
  "tiger_temple": { kind: "climb", steps: [1.4, 2.2, 3.6, 5.8, 9.5] },
  "circuit_grid": { kind: "climb", steps: [1.3, 1.9, 2.9, 4.5, 7.5] },
  "rune_grid": { kind: "climb", steps: [1.4, 2.1, 3.3, 5.2, 8.8] },
  "keno_blast": { kind: "keno", mode: "draw" },
  "bingo_bash": { kind: "keno", mode: "draw" },
  "fish_hunter": { kind: "keno", mode: "shoot", targets: [["🐠 GOLDEN KOI", 2], ["🦈 REEF SHARK", 3.5], ["🐙 KRAKEN BOSS", 6]] },
  "penalty_kick": { kind: "keno", mode: "shoot", targets: [["⚽ TOP LEFT", 2.4], ["⚽ CENTER DIP", 2], ["⚽ TOP RIGHT", 3.2]] },
  "pool_8_ball": { kind: "keno", mode: "shoot", targets: [["🎱 CORNER POCKET", 2.5], ["🎱 BANK SHOT", 3.5], ["🎱 BREAK GOLDEN", 5]] },
  "cricket_clash": { kind: "keno", mode: "shoot", targets: [["🏏 COVER DRIVE", 2], ["🏏 STRAIGHT SIX", 3.2], ["🏏 HELICOPTER 6", 5]] },
  "ninja_blade": { kind: "keno", mode: "shoot", targets: [["⚔ SWIFT CUT", 2], ["⚔ SHADOW SLASH", 3.5], ["⚔ CRIT DRAGON", 6]] },
  "star_sequence": { kind: "keno", mode: "shoot", targets: [["⭐ CONSTELLATION", 2.2], ["🌠 METEOR LINE", 3.4], ["🌟 SUPERNOVA", 5.5]] },
  "forest_pairs": { kind: "keno", mode: "shoot", targets: [["🍃 HERB PAIR", 2], ["🍄 GOLDEN TRIO", 3.2], ["🌻 SUN JACKPOT", 5]] },
  "sky_pairs": { kind: "keno", mode: "shoot", targets: [["☁️ CLOUD PAIR", 2], ["🌈 PRISM TRIO", 3.4], ["⚡ THUNDER JACKPOT", 5]] },
};

function openThemedArena(theme, slug) {
  stopCountdown();
  hubCleanup();
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  if (dialog.open) { reset(); dialog.close(); }
  hubBackHandler = null;
  hubScreen.className = "hub-themed";
  inGameMusic = true;
  syncMusic();
  setTimeout(() => { if (loggedIn && musicVolume && !inGameMusic && lobbyBgm.paused) syncMusic(); }, 350);

  const [rawTitle = slug, iconChar = "🎮", , tone = "#f59e0b"] = theme || [slug];
  const cfg = TA_MODES[slug] || { kind: "slots", syms: ["7️⃣", "💎", "🔔", "★", "🍒", "⚡"] };
  const botRoster = ["Anaya_28", "Rohit_09", "Sana_77", "Karan_21", "Neha_VIP", "Vikram_Pro", "Meera_Gold", "Kabir_777", "Zoya_Star", "Dev_King"];
  let bots = shuffle(botRoster).slice(0, 4).map(n => ({ name: n, bal: 14000 + Math.floor(Math.random() * 68000), stay: 0 }));

  let alive = true;
  const timers = [];
  const after = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
  hubCleanup = () => { alive = false; timers.forEach(clearTimeout); };

  const chips = [10, 50, 100, 500, 1000];
  let chip = 50;
  let roundNum = 0;

  const shell = el("section", "ta-shell");
  shell.style.setProperty("--ta-tone", tone);
  const top = el("header", "ta-top");
  const topL = el("div", "ta-top-left");
  const back = button("‹", closeHubScreen);
  back.className = "ta-back";
  const titleEl = el("div", "ta-title", `${iconChar} ${gameName(rawTitle)}`);
  topL.append(back, titleEl);

  const balBox = el("div", "ta-bal");
  const balTxt = el("span", "", `₹${formatTpAmount(totalRs())}`);
  const addBtn = button(`+ ${tr("ADD")}`, () => openAddCashScreen(200, () => openThemedArena(theme, slug)));
  addBtn.className = "ta-add";
  balBox.append(balTxt, addBtn);
  top.append(topL, balBox);

  const body = el("div", "ta-body");
  const botsCol = el("aside", "ta-bots");
  const botNodes = bots.map(b => {
    const card = el("div", "ta-bot");
    const nm = el("b", "", b.name);
    const bl = el("small", "", `₹${b.bal.toLocaleString("en-IN")}`);
    card.append(nm, bl);
    botsCol.append(card);
    return { card, nm, bl };
  });

  function rotateThemedBots() {
    roundNum++;
    const active = new Set(bots.map(b => b.name));
    const pool = shuffle(botRoster.filter(n => !active.has(n)));
    let p = 0;
    const winners = shuffle([0, 1, 2, 3]).slice(0, Math.floor(Math.random() * 3));
    bots.forEach((b, i) => {
      b.stay++;
      if ((b.stay >= 2 || Math.random() < 0.6) && pool[p]) {
        b.name = pool[p++];
        b.bal = 14000 + Math.floor(Math.random() * 68000);
        b.stay = 0;
      } else if (winners.includes(i)) {
        const gain = (4 + Math.floor(Math.random() * 26)) * 100;
        b.bal += gain;
        const pop = el("div", "ta-bot-win", `+${gain}`);
        botNodes[i].card.append(pop);
        after(() => pop.remove(), 1900);
      }
      botNodes[i].nm.textContent = b.name;
      botNodes[i].bl.textContent = `₹${b.bal.toLocaleString("en-IN")}`;
    });
  }

  const stage = el("div", "ta-stage");
  const histBar = el("div", "ta-hist");
  const displayBox = el("div", "ta-display");
  const workGrid = el("div", "ta-zone-grid");
  stage.append(histBar, displayBox, workGrid);
  body.append(botsCol, stage);

  const foot = el("footer", "ta-foot");
  const chipRow = el("div", "ta-chips");
  const chipBtns = chips.map(v => {
    const b = button(`₹${v}`, () => {
      chip = v;
      chipBtns.forEach(x => x.btn.classList.toggle("active", x.v === v));
    });
    b.className = "ta-chip" + (v === chip ? " active" : "");
    chipRow.append(b);
    return { btn: b, v };
  });
  const actRow = el("div", "ta-chips");
  foot.append(chipRow, actRow);

  shell.append(top, body, foot);
  hubScreen.replaceChildren(shell);
  hubScreen.hidden = false;

  const histItems = [];
  const pushHist = (lbl, isWin = false) => {
    histItems.unshift({ lbl, isWin });
    if (histItems.length > 9) histItems.pop();
    histBar.replaceChildren(...histItems.map(h => el("span", `ta-pill${h.isWin ? " is-win" : ""}`, h.lbl)));
  };
  const syncBal = () => {
    balTxt.textContent = `₹${formatTpAmount(totalRs())}`;
    renderPoints();
  };
  const spendChip = (mult = 1) => {
    const cost = Math.round(chip * mult * 100) / 100;
    if (totalRs() < cost) {
      displayBox.replaceChildren(el("div", "ta-pill", tr("Insufficient cash!")));
      return 0;
    }
    wallet.cash = Math.round((wallet.cash - cost) * 100) / 100;
    saveWallet();
    syncBal();
    return cost;
  };
  const creditWin = (win) => {
    if (win > 0) {
      wallet.cash = Math.round((wallet.cash + win) * 100) / 100;
      saveWallet();
      playCoinDrop();
    }
    syncBal();
  };

  if (cfg.kind === "bet") {
    const bets = {};
    const zoneEls = {};
    cfg.zones.forEach(([k, lbl, odds]) => {
      const z = button("", () => {
        const s = spendChip(1);
        if (!s) return;
        bets[k] = (bets[k] || 0) + s;
        amtEl.textContent = `₹${bets[k]}`;
        playCoinDrop();
      });
      z.className = "ta-zone";
      const amtEl = el("em", "", "₹0");
      z.append(el("strong", "", lbl), el("small", "", odds), amtEl);
      workGrid.append(z);
      zoneEls[k] = { z, amtEl };
    });
    const rollBtn = button("▶ PLAY / DEAL", () => {
      if (Object.values(bets).reduce((a, b) => a + b, 0) <= 0) {
        const autoKey = cfg.zones[0][0];
        const s = spendChip(1);
        if (!s) return;
        bets[autoKey] = s;
        zoneEls[autoKey].amtEl.textContent = `₹${s}`;
      }
      rollBtn.disabled = true;
      displayBox.replaceChildren(el("div", "ta-die", "⏳"));
      after(() => {
        let winZone = cfg.zones[Math.floor(Math.random() * cfg.zones.length)][0];
        let winMult = 2;
        if (slug === "7_up_down") {
          const d1 = 1 + Math.floor(Math.random() * 6), d2 = 1 + Math.floor(Math.random() * 6), sum = d1 + d2;
          displayBox.replaceChildren(el("div", "ta-die", String(d1)), el("div", "ta-die", String(d2)), el("div", "ta-pill is-win", `SUM ${sum}`));
          winZone = sum < 7 ? "down" : (sum === 7 ? "lucky7" : "up");
          winMult = sum === 7 ? 5 : 2;
        } else if (slug === "sic_bo") {
          const ds = [1, 2, 3].map(() => 1 + Math.floor(Math.random() * 6));
          const sum = ds[0] + ds[1] + ds[2];
          const isTriple = ds[0] === ds[1] && ds[1] === ds[2];
          displayBox.replaceChildren(...ds.map(d => el("div", "ta-die", String(d))), el("div", "ta-pill", `SUM ${sum}`));
          winZone = isTriple ? "triple" : (ds[0] === ds[1] || ds[1] === ds[2] ? "double" : (sum <= 10 ? "small" : "big"));
          winMult = isTriple ? 24 : (winZone === "double" ? 6 : 2);
        } else if (slug === "baccarat") {
          const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king", "ace"];
          const suits = ["spades", "hearts", "clubs", "diamonds"];
          const pCards = [0, 1].map(() => ({ r: Math.floor(Math.random() * 13), s: Math.floor(Math.random() * 4) }));
          const bCards = [0, 1].map(() => ({ r: Math.floor(Math.random() * 13), s: Math.floor(Math.random() * 4) }));
          const val = c => (c.r >= 8 && c.r <= 11) ? 0 : (c.r === 12 ? 1 : c.r + 2);
          const ps = (val(pCards[0]) + val(pCards[1])) % 10;
          const bs = (val(bCards[0]) + val(bCards[1])) % 10;
          const cardImg = c => { const m = document.createElement("img"); m.src = `cards/${ranks[c.r]}_of_${suits[c.s]}.svg`; m.className = "ta-svg-card"; return m; };
          displayBox.replaceChildren(
            el("div", "ta-pill", `PLAYER ${ps}`), ...pCards.map(cardImg),
            el("div", "ta-pill", `BANKER ${bs}`), ...bCards.map(cardImg)
          );
          winZone = ps > bs ? "player" : (bs > ps ? "banker" : "tie");
          winMult = winZone === "tie" ? 8 : (winZone === "banker" ? 1.95 : 2);
        } else {
          const lbl = cfg.zones.find(z => z[0] === winZone)[1];
          const odStr = cfg.zones.find(z => z[0] === winZone)[2];
          winMult = parseFloat(odStr) || 2;
          displayBox.replaceChildren(el("div", "ta-die", lbl.split(" ")[0]), el("div", "ta-pill is-win", lbl));
        }
        const payout = Math.round((bets[winZone] || 0) * winMult * 100) / 100;
        creditWin(payout);
        pushHist(payout > 0 ? `+₹${payout}` : winZone.toUpperCase(), payout > 0);
        Object.keys(bets).forEach(k => { delete bets[k]; zoneEls[k].amtEl.textContent = "₹0"; zoneEls[k].z.classList.toggle("is-win", k === winZone); });
        rotateThemedBots();
        rollBtn.disabled = false;
      }, 420);
    });
    rollBtn.className = "ta-cta";
    actRow.append(rollBtn);
  } else if (cfg.kind === "card") {
    const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king", "ace"];
    const suits = ["spades", "hearts", "diamonds", "clubs"];
    const drawCard = () => ({ r: Math.floor(Math.random() * 13), s: Math.floor(Math.random() * 4) });
    const cVal = c => c.r === 12 ? 11 : (c.r >= 8 ? 10 : c.r + 2);
    const handSum = cards => {
      let total = cards.reduce((a, c) => a + cVal(c), 0), aces = cards.filter(c => c.r === 12).length;
      while (total > 21 && aces-- > 0) total -= 10;
      return total;
    };
    let stake = 0, pHand = [], dHand = [];
    const renderCards = (showDealer = false) => {
      const mk = c => { const im = document.createElement("img"); im.src = `cards/${ranks[c.r]}_of_${suits[c.s]}.svg`; im.className = "ta-svg-card"; return im; };
      displayBox.replaceChildren(
        el("div", "ta-pill", `YOU: ${handSum(pHand)}`), ...pHand.map(mk),
        el("div", "ta-pill", showDealer ? `DEALER: ${handSum(dHand)}` : "DEALER"),
        ...(showDealer ? dHand.map(mk) : [mk(dHand[0])])
      );
    };
    const hitBtn = button("HIT", () => {
      if (!stake) return;
      pHand.push(drawCard());
      renderCards(false);
      if (handSum(pHand) > 21) settleBj();
    });
    const standBtn = button("STAND", () => { if (stake) settleBj(); });
    const dealBtn = button("DEAL HAND", () => {
      stake = spendChip(1);
      if (!stake) return;
      pHand = [drawCard(), drawCard()];
      dHand = [drawCard(), drawCard()];
      renderCards(false);
      dealBtn.disabled = true; hitBtn.disabled = false; standBtn.disabled = false;
      if (handSum(pHand) === 21) settleBj();
    });
    function settleBj() {
      while (handSum(pHand) <= 21 && handSum(dHand) < 17) dHand.push(drawCard());
      renderCards(true);
      const ps = handSum(pHand), ds = handSum(dHand);
      let win = 0;
      if (ps <= 21 && (ds > 21 || ps > ds)) win = ps === 21 && pHand.length === 2 ? stake * 2.5 : stake * 2;
      else if (ps <= 21 && ps === ds) win = stake;
      win = Math.round(win * 100) / 100;
      creditWin(win);
      pushHist(win > stake ? `WIN +₹${win}` : (win === stake ? "PUSH" : "DEALER"), win > stake);
      stake = 0; dealBtn.disabled = false; hitBtn.disabled = true; standBtn.disabled = true;
      rotateThemedBots();
    }
    hitBtn.className = "ta-cta is-alt"; standBtn.className = "ta-cta"; dealBtn.className = "ta-cta";
    hitBtn.disabled = true; standBtn.disabled = true;
    actRow.append(dealBtn, hitBtn, standBtn);
    displayBox.replaceChildren(el("div", "ta-pill", tr("Tap DEAL HAND to start!")));
  } else if (cfg.kind === "slots" || cfg.kind === "wheel") {
    const syms = cfg.syms || ["7️⃣", "💎", "🔔", "★", "🍒", "⚡"];
    const grid = el("div", "ta-slots-grid");
    const cells = Array.from({ length: 9 }, (_, i) => el("div", "ta-slot-cell", syms[i % syms.length]));
    grid.append(...cells);
    workGrid.append(grid);
    const spinBtn = button("↻ SPIN", () => {
      const stake = spendChip(1);
      if (!stake) return;
      spinBtn.disabled = true;
      displayBox.replaceChildren(el("div", "ta-pill", "SPINNING..."));
      after(() => {
        const res = Array.from({ length: 9 }, () => syms[Math.floor(Math.random() * syms.length)]);
        cells.forEach((c, idx) => { c.textContent = res[idx]; c.classList.remove("is-win"); });
        let winMult = 0;
        [[0, 1, 2], [3, 4, 5], [6, 7, 8]].forEach(row => {
          if (res[row[0]] === res[row[1]] && res[row[1]] === res[row[2]]) {
            winMult += 6;
            row.forEach(i => cells[i].classList.add("is-win"));
          } else if (res[row[0]] === res[row[1]] || res[row[1]] === res[row[2]]) {
            winMult += 1.25;
            cells[row[1]].classList.add("is-win");
          }
        });
        if (cfg.kind === "wheel") {
          const m = cfg.mults[Math.floor(Math.random() * cfg.mults.length)];
          winMult = m;
          displayBox.replaceChildren(el("div", "ta-die", `${m}x`));
        }
        const payout = Math.round(stake * winMult * 100) / 100;
        creditWin(payout);
        pushHist(payout > 0 ? `+₹${payout}` : "TRY AGAIN", payout > 0);
        displayBox.replaceChildren(el("div", `ta-pill${payout > 0 ? " is-win" : ""}`, payout > 0 ? `WIN ₹${payout}!` : "GOOD LUCK"));
        rotateThemedBots();
        spinBtn.disabled = false;
      }, 360);
    });
    spinBtn.className = "ta-cta";
    actRow.append(spinBtn);
  } else if (cfg.kind === "climb") {
    const ladder = cfg.steps || cfg.mults || [1.4, 2.2, 3.6, 6.0, 10.0];
    let step = 0, betAmt = 0;
    const stepBtns = ladder.map((m, idx) => {
      const b = button("", () => {
        if (!betAmt || idx !== step) return;
        if (Math.random() < (cfg.crash ? 0.65 : 0.72)) {
          b.classList.add("is-win");
          step++;
          displayBox.replaceChildren(el("div", "ta-pill is-win", `SAFE! ${m}x (₹${Math.round(betAmt * m)})`));
          if (step >= ladder.length) cashOut();
        } else {
          displayBox.replaceChildren(el("div", "ta-pill", "💥 BOOM! Round Lost"));
          pushHist("💥 BOOM", false);
          betAmt = 0; step = 0; startBtn.disabled = false; cashBtn.disabled = true;
          rotateThemedBots();
        }
      });
      b.className = "ta-zone";
      b.append(el("strong", "", `LEVEL ${idx + 1}`), el("em", "", `${m}x`));
      workGrid.append(b);
      return b;
    });
    const cashOut = () => {
      if (!betAmt || step <= 0) return;
      const win = Math.round(betAmt * ladder[step - 1] * 100) / 100;
      creditWin(win);
      pushHist(`CASHED ₹${win}`, true);
      displayBox.replaceChildren(el("div", "ta-pill is-win", `CASHED OUT ₹${win}!`));
      betAmt = 0; step = 0; startBtn.disabled = false; cashBtn.disabled = true;
      rotateThemedBots();
    };
    const startBtn = button("▶ START", () => {
      betAmt = spendChip(1);
      if (!betAmt) return;
      step = 0;
      stepBtns.forEach(b => b.classList.remove("is-win"));
      startBtn.disabled = true; cashBtn.disabled = false;
      displayBox.replaceChildren(el("div", "ta-pill", "Pick LEVEL 1!"));
    });
    const cashBtn = button("CASH OUT", cashOut);
    startBtn.className = "ta-cta"; cashBtn.className = "ta-cta is-alt"; cashBtn.disabled = true;
    actRow.append(startBtn, cashBtn);
  } else {
    const targets = cfg.targets || Array.from({ length: 8 }, (_, i) => [`BALL ${i + 1}`, 2.5 + (i % 3)]);
    targets.forEach(([lbl, mult]) => {
      const b = button("", () => {
        const s = spendChip(1);
        if (!s) return;
        const hit = Math.random() < (0.85 / mult);
        const win = hit ? Math.round(s * mult * 100) / 100 : 0;
        creditWin(win);
        pushHist(win > 0 ? `+₹${win}` : "MISS", win > 0);
        displayBox.replaceChildren(el("div", `ta-pill${win > 0 ? " is-win" : ""}`, win > 0 ? `${lbl} HIT! +₹${win}` : `${lbl} MISSED`));
        rotateThemedBots();
      });
      b.className = "ta-zone";
      b.append(el("strong", "", lbl), el("em", "", `${mult}x`));
      workGrid.append(b);
    });
    displayBox.replaceChildren(el("div", "ta-pill", tr("Tap any target to bet & play!")));
  }
}

const splashFill = get("#splash-progress-fill");
const splashChip = get("#splash-chip");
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
  const duration = 2200;
  let start = null;
  function step(timestamp) {
    if (start === null) start = timestamp;
    const t = Math.min(1, (timestamp - start) / duration);
    // Smooth eased progression that slows slightly near 90% then snaps cleanly to 100%
    const eased = t < 0.7 ? (t / 0.7) * 0.78 : 0.78 + (1 - Math.pow(1 - (t - 0.7) / 0.3, 2)) * 0.22;
    const progress = Math.min(100, Math.round(eased * 100));
    splashFill.style.width = progress + "%";
    if (splashChip) splashChip.style.left = Math.max(2, Math.min(98, progress)) + "%";
    splashPercent.textContent = progress + "%";
    splashBar.setAttribute("aria-valuenow", String(progress));
    if (t < 1) requestAnimationFrame(step);
    else setTimeout(routeAfterLoading, 240);
  }
  requestAnimationFrame(step);
}

startLoading();

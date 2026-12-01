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
const challengeCount = 99;
const themes = [...baseGames, ...Array.from({ length: challengeCount - baseGames.length }, (_, index) => {
  const art = index % baseGames.length;
  const level = 2 + Math.floor(index / baseGames.length);
  const [name, icon, category, color, play, variant] = baseGames[art];
  return [name + " " + level, icon, category, color, play, variant, art, level];
})];
const [featured] = themes;
const dragonTiger = ["Dragon Tiger", "🐉 🐅", "Cards", "#25768a", rankDuel, null, 0];
themes.splice(1, 0, dragonTiger);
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
  };
}
let wallet = defaultWallet();
function loadWallet() {
  const saved = stored(walletKey(), null);
  wallet = saved && typeof saved === "object" ? { ...defaultWallet(), ...saved } : defaultWallet();
  if (!wallet.freeTaskDone) wallet.freeTaskDone = { invite: false, withdraw: false, winAmount: 0 };
  if (!Array.isArray(wallet.newcomerClaimed) || wallet.newcomerClaimed.length < 4) wallet.newcomerClaimed = [false, false, false, false];
}
function saveWallet() {
  store(walletKey(), wallet);
}

const profileKey = () => phoneAccount() ? "codexmaster-player-" + activeAccount : activeAccount === "guest" ? "codexmaster-guest" : "codexmaster-player";
let profile;
function loadProfile() {
  profile = stored(profileKey(), null);
  if (profile && typeof profile.name === "string" && /^CX-[0-9A-F]{8}$/.test(profile.id)) return;
  const id = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).toUpperCase().padStart(8, "0");
  profile = { name: defaultName(), id: "CX-" + id };
  saveProfile();
}

function saveProfile() {
  store(profileKey(), profile);
}

function renderProfile() {
  if (!profile) return;
  get("#profile-name").textContent = ["Player Codex", "Local Guest", "Mobile Player"].includes(profile.name) ? tr(profile.name) : profile.name;
  get("#profile-id").textContent = tr("ID {0}", profile.id);
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map(word => [...word][0]);
  get("#profile-avatar").textContent = initials.join("").toUpperCase();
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
  get("#arcade-points").textContent = tr("Rs {0}", totalRs().toLocaleString());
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
  tile.className = theme === dragonTiger ? "tile duel-tile" : "tile";
  tile.style.setProperty("--tone", color);
  tile.style.setProperty("--art-x", (art % 4) * 100 / 3 + "%");
  tile.style.setProperty("--art-y", Math.floor(art / 4) * 50 + "%");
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
  if (theme === dragonTiger) {
    openDragonTigerArena();
    return;
  }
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
  if (typeof hubBackHandler === "function") {
    const next = hubBackHandler;
    hubBackHandler = null;
    next();
    return;
  }
  hubScreen.hidden = true;
  hubScreen.replaceChildren();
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
dialog.addEventListener("close", () => { if (!dialog.open) reset(); });
get("#featured-play").onclick = () => openGame(featured);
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
  hubScreen.className = "hub-dt";

  const rankNames = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king"];
  const suitNames = ["spades", "hearts", "diamonds", "clubs"];
  const cardSvgPath = (rIdx, sIdx) => `cards/${rankNames[rIdx]}_of_${suitNames[sIdx]}.svg`;
  const chipValues = [10, 50, 100, 500, 1000, 5000, 10000];
  let selectedChip = 10;
  let phase = "betting";
  let seconds = 12;
  let roundTotalBet = 0;
  const dtHistory = ["T", "T", "TIE", "D", "D", "T", "D", "D", "T", "T", "T", "T"];
  const myBets = { D: 0, TIE: 0, T: 0 };
  const totalBets = { D: 0, TIE: 0, T: 0 };
  const seatData = [
    { side: "left", tag: "WINNER", av: "W", name: "player_7...", cash: 138341 },
    { side: "left", tag: "", av: "R", name: "Da Radhe", cash: 26659 },
    { side: "left", tag: "", av: "Z", name: "player_Z...", cash: 14594 },
    { side: "right", tag: "LUCKY", av: "L", name: "player_u...", cash: 4049 },
    { side: "right", tag: "", av: "K", name: "Raikuu", cash: 8367 },
    { side: "right", tag: "", av: "P", name: "Zala Pru...", cash: 18509 },
  ];

  const timers = [];
  const intervals = [];
  let alive = true;
  const addTimer = (fn, ms) => {
    const id = setTimeout(() => { if (alive) fn(); }, ms);
    timers.push(id);
    return id;
  };
  const addInterval = (fn, ms) => {
    const id = setInterval(() => { if (alive) fn(); }, ms);
    intervals.push(id);
    return id;
  };
  hubCleanup = () => {
    alive = false;
    timers.forEach(clearTimeout);
    intervals.forEach(clearInterval);
  };

  // Top bar
  const topbar = el("div", "dt-topbar");
  const backBtn = button("❮", closeHubScreen);
  backBtn.className = "hub-back";
  backBtn.setAttribute("aria-label", tr("Return to lobby"));
  const rulesBtn = button("?", () => showToast(tr("Dragon vs Tiger: pick Dragon (2x), Tiger (2x), or Tie (9x). Higher card wins!")));
  rulesBtn.className = "hub-pill";
  const cashPill = el("div", "dt-cashpill");
  const cashPillText = el("span", "", "");
  cashPill.append(el("span", "", "🎁"), cashPillText);
  const topLeft = el("div", "dt-top-left");
  topLeft.append(backBtn, rulesBtn, cashPill);

  const addBtn = button("", () => openAddCashScreen(500, openDragonTigerArena));
  addBtn.className = "dt-addbtn";
  addBtn.append(el("span", "coin-icon", "₹"), el("span", "", tr("ADD")));
  const topRight = el("div", "dt-top-right");
  topRight.append(addBtn);
  topbar.append(topLeft, topRight);

  // Articulated animated Dragon & Tiger SVGs facing off in exact video pose
  const dragonSvg = `<svg viewBox="0 0 260 170" aria-hidden="true">
    <defs>
      <linearGradient id="dgBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a855f7"/><stop offset="55%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient>
      <linearGradient id="dgWing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>
    </defs>
    <g class="dt-wing">
      <path d="M55 92 L12 18 L66 42 L95 16 L108 58 L138 30 L122 86 Z" fill="url(#dgWing)" stroke="#c4b5fd" stroke-width="2.2"/>
      <path d="M55 92 L42 36 M76 80 L84 32 M98 78 L116 44" stroke="#67e8f9" stroke-width="1.8" opacity=".75"/>
    </g>
    <path d="M18 148 Q56 112 96 122 Q128 130 144 96 Q152 68 176 58 L194 78 Q174 106 168 134 Q146 160 88 158 Z" fill="url(#dgBody)" stroke="#93c5fd" stroke-width="2"/>
    <path d="M130 128 Q148 102 162 84" stroke="#67e8f9" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M150 58 L128 24 L158 46 L146 14 L172 44" fill="#c4b5fd" stroke="#38bdf8" stroke-width="1.8"/>
    <path d="M164 52 Q196 34 226 48 L216 66 L176 70 Z" fill="url(#dgBody)" stroke="#bae6fd" stroke-width="2"/>
    <g class="dt-jaw">
      <path d="M174 68 L222 72 L208 88 L168 82 Z" fill="#312e81" stroke="#93c5fd" stroke-width="1.8"/>
      <path d="M188 70 L193 62 L198 70 M205 71 L210 62 L214 72" fill="#fff"/>
    </g>
    <path d="M186 58 L191 66 L196 58 M206 58 L212 67 L218 57" fill="#fff"/>
    <ellipse cx="195" cy="52" rx="5.5" ry="3.5" fill="#fef08a"/>
    <circle cx="196" cy="52" r="2" fill="#0284c7"/>
    <path d="M216 56 Q240 44 252 54 M210 64 Q236 68 248 80" stroke="#67e8f9" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`;

  const tigerSvg = `<svg viewBox="0 0 260 170" aria-hidden="true">
    <defs>
      <linearGradient id="tgBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffd166"/><stop offset="45%" stop-color="#f97316"/><stop offset="100%" stop-color="#9a3412"/></linearGradient>
    </defs>
    <path d="M244 148 Q208 100 162 94 Q122 88 94 74 L74 110 Q106 146 164 156 Z" fill="url(#tgBody)" stroke="#fed7aa" stroke-width="2"/>
    <path d="M126 96 L136 124 M150 96 L158 134 M174 102 L180 142 M198 112 L202 146" stroke="#291105" stroke-width="5.5" stroke-linecap="round" opacity=".82"/>
    <path d="M74 106 L52 138 L78 144 L96 118" fill="#fb923c" stroke="#fed7aa" stroke-width="2"/>
    <path d="M108 40 L122 18 L128 42 M68 38 L76 16 L88 38" fill="#ea580c" stroke="#fed7aa" stroke-width="2"/>
    <path d="M116 42 Q84 26 50 44 L44 68 L98 76 Q116 64 116 42 Z" fill="url(#tgBody)" stroke="#ffedd5" stroke-width="2"/>
    <path d="M62 42 L74 52 M84 38 L92 50 M102 48 L92 60" stroke="#291105" stroke-width="4" stroke-linecap="round"/>
    <g class="dt-jaw">
      <path d="M96 72 L46 76 L58 94 L102 88 Z" fill="#c2410c" stroke="#fed7aa" stroke-width="1.8"/>
      <path d="M56 76 L62 66 L68 76 M76 75 L82 67 L88 75" fill="#fff"/>
    </g>
    <path d="M54 66 L60 76 L66 66 M74 66 L80 75 L86 66" fill="#fff"/>
    <ellipse cx="70" cy="52" rx="5.5" ry="3.5" fill="#fef08a"/>
    <circle cx="69" cy="52" r="2.2" fill="#dc2626"/>
    <path d="M48 64 L22 58 M48 69 L20 70 M48 74 L24 80" stroke="#fff7ed" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>
  </svg>`;

  const arenaBody = el("div", "dt-arena-body");
  const heroStage = el("div", "dt-hero-stage");
  const dragonWrap = el("div", "dt-fighter dragon");
  dragonWrap.innerHTML = dragonSvg;
  const tigerWrap = el("div", "dt-fighter tiger");
  tigerWrap.innerHTML = tigerSvg;
  const fireBeam = el("div", "dt-fire-beam");

  const centerCards = el("div", "dt-center-cards");
  function makeCard() {
    const card = el("div", "dt-card");
    const back = el("div", "dt-face dt-back");
    const front = el("div", "dt-face dt-front");
    const img = document.createElement("img");
    img.className = "dt-card-img";
    img.alt = "Playing card";
    front.append(img);
    card.append(back, front);
    return { card, img };
  }
  const dCard = makeCard();
  const tCard = makeCard();
  const clockEl = el("div", "dt-clock", "12");
  centerCards.append(dCard.card, clockEl, tCard.card);
  heroStage.append(dragonWrap, centerCards, tigerWrap, fireBeam);

  // Table: left seats + gold-framed casino table + right seats
  const table = el("div", "dt-table");
  const leftCol = el("div", "dt-players left");
  const rightCol = el("div", "dt-players right");
  const seatNodes = seatData.map(seat => {
    const box = el("div", "dt-seat");
    if (seat.tag) box.append(el("span", "dt-seat-tag", seat.tag));
    const av = el("div", "dt-seat-av", seat.av);
    const info = el("div", "dt-seat-info");
    const nameEl = el("small", "", seat.name);
    const balEl = el("strong", "", `₹${seat.cash}`);
    info.append(nameEl, balEl);
    box.append(av, info);
    (seat.side === "left" ? leftCol : rightCol).append(box);
    return { seat, box, balEl };
  });
  leftCol.append(el("div", "dt-online", "👥 241"));
  rightCol.append(el("div", "dt-online", "👥 174"));

  const tableShell = el("div", "dt-table-shell");
  const duelBar = el("div", "dt-duel-bar");
  duelBar.append(el("div", "dt-duel-d"), el("div", "dt-duel-t"));
  const beadsBar = el("div", "dt-beads-bar");
  const beadsRow = el("div", "dt-beads");
  beadsBar.append(el("span", "", "📜"), beadsRow, el("span", "", "📈"));

  const zonesWrap = el("div", "dt-zones");
  const zoneMeta = {
    D: { cls: "dragon", mark: "2x", title: tr("Dragon") },
    TIE: { cls: "tie", mark: "TIE 9x", title: tr("Tie") },
    T: { cls: "tiger", mark: "2x", title: tr("Tiger") },
  };
  const zoneNodes = {};
  for (const key of ["D", "TIE", "T"]) {
    const meta = zoneMeta[key];
    const zone = el("div", `dt-zone ${meta.cls}`);
    zone.setAttribute("role", "button");
    zone.setAttribute("tabindex", "0");
    zone.setAttribute("aria-label", `${meta.title} ${meta.mark}`);
    const betPill = el("div", "dt-zone-bet", "0/0");
    const mark = el("div", "dt-zone-mark", meta.mark);
    const pit = el("div", "dt-chip-pit");
    zone.append(betPill, mark, pit);
    zone.onclick = () => placePlayerBet(key);
    zone.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); placePlayerBet(key); } };
    zonesWrap.append(zone);
    zoneNodes[key] = { zone, betPill, pit };
  }
  tableShell.append(duelBar, beadsBar, zonesWrap);
  table.append(leftCol, tableShell, rightCol);
  arenaBody.append(heroStage, table);

  // Bottom bar
  const bottom = el("div", "dt-bottom");
  const meBox = el("div", "dt-me");
  const meAv = el("div", "dt-seat-av", (profile?.name?.[0] || "P").toUpperCase());
  const meMeta = el("div", "dt-me-meta");
  const meBal = el("span", "", `₹${totalRs()}`);
  meMeta.append(el("strong", "", profile?.name || tr("Player")), meBal);
  meBox.append(meAv, meMeta);

  const chipsRow = el("div", "dt-chips");
  const chipBtns = {};
  for (const val of chipValues) {
    const b = button(String(val), () => {
      selectedChip = val;
      Object.entries(chipBtns).forEach(([v, btn]) => btn.classList.toggle("selected", Number(v) === val));
    });
    b.className = `dt-chip-btn c${val}` + (val === selectedChip ? " selected" : "");
    chipsRow.append(b);
    chipBtns[val] = b;
  }
  bottom.append(meBox, chipsRow);

  // Overlay effects
  const flyLayer = el("div", "dt-fly-layer");
  const banner = el("div", "dt-banner");
  const bannerCards = el("div", "dt-stops-cards");
  const stopCardA = document.createElement("img");
  stopCardA.src = "cards/ace_of_spades.svg";
  stopCardA.alt = "";
  const stopCardK = document.createElement("img");
  stopCardK.src = "cards/king_of_hearts.svg";
  stopCardK.alt = "";
  bannerCards.append(stopCardA, stopCardK);
  const bannerPill = el("div", "dt-banner-pill", "");
  banner.append(bannerCards, bannerPill);

  const toast = el("div", "dt-toast");
  toast.hidden = true;
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = addTimer(() => { toast.hidden = true; }, 2200);
  }

  hubScreen.replaceChildren(topbar, arenaBody, bottom, flyLayer, banner, toast);
  hubScreen.hidden = false;

  function syncHud() {
    const bal = totalRs();
    meBal.textContent = `₹${bal}`;
    renderPoints();
    cashPillText.textContent = `${tr("Cash")} ₹${wallet.cash} · ${tr("Total Bet")} ₹${roundTotalBet}/1000`;
    for (const k of ["D", "TIE", "T"]) {
      zoneNodes[k].betPill.textContent = `${myBets[k]}/${totalBets[k]}`;
    }
  }

  function renderHistory() {
    const recent = dtHistory.slice(-14);
    beadsRow.replaceChildren(...recent.map((item, idx) => {
      return el("span", `dt-bead ${item}` + (idx === recent.length - 1 ? " latest" : ""), item);
    }));
  }

  function showBanner(text, ms = 1100, withCards = false) {
    bannerCards.style.display = withCards ? "flex" : "none";
    bannerPill.textContent = text;
    banner.classList.add("show");
    addTimer(() => banner.classList.remove("show"), ms);
  }

  function spawnFlyingCoin(sourceEl, zoneKey, val) {
    const { pit } = zoneNodes[zoneKey];
    const pitRect = pit.getBoundingClientRect();
    if (!pitRect.width || !pitRect.height) return;
    const srcRect = sourceEl.getBoundingClientRect();
    const coinSize = Math.max(20, Math.min(28, pitRect.width * 0.2));
    const destX = 4 + Math.random() * Math.max(8, pitRect.width - coinSize - 8);
    const destY = 4 + Math.random() * Math.max(8, pitRect.height - coinSize - 8);

    const flyer = el("div", `dt-coin dt-fly-coin c${val}`, String(val));
    const startX = srcRect.left + srcRect.width / 2 - coinSize / 2;
    const startY = srcRect.top + srcRect.height / 2 - coinSize / 2;
    flyer.style.left = `${startX}px`;
    flyer.style.top = `${startY}px`;
    flyLayer.append(flyer);

    const targetX = pitRect.left + destX - startX;
    const targetY = pitRect.top + destY - startY;
    requestAnimationFrame(() => {
      flyer.style.transform = `translate(${targetX}px, ${targetY}px)`;
    });

    addTimer(() => {
      flyer.remove();
      if (!alive) return;
      if (pit.children.length > 44) pit.firstChild.remove();
      const landed = el("div", `dt-coin c${val}`, String(val));
      landed.style.left = `${destX}px`;
      landed.style.top = `${destY}px`;
      pit.append(landed);
    }, 440);
  }

  function flyWinWave(fromZoneKey, targetEl) {
    const { pit } = zoneNodes[fromZoneKey];
    const pitRect = pit.getBoundingClientRect();
    const tgtRect = targetEl.getBoundingClientRect();
    if (!pitRect.width || !tgtRect.width) return;
    const vals = [10, 50, 100, 500];
    for (let i = 0; i < 6; i++) {
      const val = vals[i % vals.length];
      const coin = el("div", `dt-coin dt-fly-coin c${val}`, String(val));
      const sx = pitRect.left + pitRect.width * (0.25 + Math.random() * 0.5);
      const sy = pitRect.top + pitRect.height * (0.25 + Math.random() * 0.5);
      coin.style.left = `${sx}px`;
      coin.style.top = `${sy}px`;
      flyLayer.append(coin);
      const dx = tgtRect.left + tgtRect.width / 2 - sx;
      const dy = tgtRect.top + tgtRect.height / 2 - sy;
      addTimer(() => {
        coin.style.transform = `translate(${dx}px, ${dy}px)`;
        coin.style.opacity = "0";
      }, i * 55);
      addTimer(() => coin.remove(), 520 + i * 55);
    }
  }

  function placePlayerBet(zoneKey) {
    if (phase !== "betting") {
      showToast(tr("Wait for the next round to bet."));
      return;
    }
    if (totalRs() < selectedChip) {
      showToast(tr("Insufficient balance — choose a smaller chip or tap ADD."));
      return;
    }
    wallet.cash -= selectedChip;
    myBets[zoneKey] += selectedChip;
    totalBets[zoneKey] += selectedChip;
    roundTotalBet += selectedChip;
    saveWallet();
    syncHud();
    spawnFlyingCoin(chipBtns[selectedChip], zoneKey, selectedChip);
    playTone(620, soundVolume, 0.05);
  }

  function startRound() {
    phase = "betting";
    seconds = 12;
    myBets.D = myBets.TIE = myBets.T = 0;
    totalBets.D = totalBets.TIE = totalBets.T = 0;
    for (const k of ["D", "TIE", "T"]) {
      zoneNodes[k].pit.replaceChildren();
      zoneNodes[k].zone.classList.remove("winner");
    }
    dCard.card.classList.remove("flipped", "win-glow");
    tCard.card.classList.remove("flipped", "win-glow");
    dragonWrap.classList.remove("roar", "flinch");
    tigerWrap.classList.remove("roar", "flinch");
    fireBeam.className = "dt-fire-beam";
    hubScreen.classList.remove("shake");
    clockEl.classList.remove("vs");
    clockEl.textContent = String(seconds).padStart(2, "0");
    syncHud();
    showBanner(tr("Place your bets"), 1000, false);
  }

  function resolveRound() {
    phase = "reveal";
    clockEl.classList.add("vs");
    clockEl.textContent = "VS";
    showBanner(tr("Bet Stops"), 950, true);

    const dRankIdx = Math.floor(Math.random() * 13);
    const tRankIdx = Math.floor(Math.random() * 13);
    const dSuitIdx = Math.floor(Math.random() * 4);
    const tSuitIdx = Math.floor(Math.random() * 4);

    dCard.img.src = cardSvgPath(dRankIdx, dSuitIdx);
    tCard.img.src = cardSvgPath(tRankIdx, tSuitIdx);

    addTimer(() => {
      dCard.card.classList.add("flipped");
      playTone(520, soundVolume, 0.08);
    }, 900);

    addTimer(() => {
      tCard.card.classList.add("flipped");
      playTone(640, soundVolume, 0.08);
    }, 1500);

    addTimer(() => {
      const winner = dRankIdx > tRankIdx ? "D" : tRankIdx > dRankIdx ? "T" : "TIE";
      dtHistory.push(winner);
      renderHistory();

      zoneNodes[winner].zone.classList.add("winner");
      if (winner === "D") {
        dCard.card.classList.add("win-glow");
        dragonWrap.classList.add("roar");
        tigerWrap.classList.add("flinch");
        fireBeam.className = "dt-fire-beam dragon";
        hubScreen.classList.add("shake");
        playTone(220, soundVolume, 0.22);
        showBanner(tr("DRAGON WIN!"), 1400, false);
      } else if (winner === "T") {
        tCard.card.classList.add("win-glow");
        tigerWrap.classList.add("roar");
        dragonWrap.classList.add("flinch");
        fireBeam.className = "dt-fire-beam tiger";
        hubScreen.classList.add("shake");
        playTone(190, soundVolume, 0.24);
        showBanner(tr("TIGER WIN!"), 1400, false);
      } else {
        dCard.card.classList.add("win-glow");
        tCard.card.classList.add("win-glow");
        showBanner(tr("TIE WIN!"), 1400, false);
      }

      // Sweep losing pits & fly winning coin waves to winning seats
      for (const k of ["D", "TIE", "T"]) {
        if (k !== winner) zoneNodes[k].pit.replaceChildren();
      }
      seatNodes.forEach(({ seat, box, balEl }, idx) => {
        if ((winner === "D" && idx % 2 === 0) || (winner === "T" && idx % 2 === 1) || (winner === "TIE" && idx === 0)) {
          const gain = [14000, 10500, 600, 8000, 1300, 320][idx];
          seat.cash += gain;
          balEl.textContent = `₹${seat.cash}`;
          flyWinWave(winner, box);
          const pop = el("span", "dt-pop", `+${gain}`);
          box.append(pop);
          addTimer(() => pop.remove(), 1300);
        }
      });

      // Player payout
      const betSum = myBets.D + myBets.TIE + myBets.T;
      let payout = 0;
      if (winner === "D") payout = myBets.D * 2;
      else if (winner === "T") payout = myBets.T * 2;
      else payout = myBets.TIE * 9 + Math.round((myBets.D + myBets.T) * 0.5);

      if (payout > 0) {
        wallet.cash += payout;
        wallet.freeTaskDone.winAmount = Math.min(50, (wallet.freeTaskDone.winAmount || 0) + payout);
        records["Dragon Tiger"] = { score: payout, unit: "moves" };
        try { localStorage.setItem(recordsKey(), JSON.stringify(records)); } catch {}
        flyWinWave(winner, meAv);
        const mePop = el("span", "dt-pop", `+₹${payout}`);
        meBox.style.position = "relative";
        meBox.append(mePop);
        addTimer(() => mePop.remove(), 1300);
        playTone(880, soundVolume, 0.14);
        showToast(tr("You won ₹{0}!", payout));
      } else if (betSum > 0 && wallet.bonus > 0) {
        const converted = Math.min(wallet.bonus, Math.max(1, Math.round(betSum * 0.1)));
        wallet.bonus = Math.max(0, wallet.bonus - converted);
        wallet.bonusCash += converted;
      }
      saveWallet();
      syncHud();
    }, 2200);

    addTimer(startRound, 5400);
  }

  // Bot chip stream during betting phase
  addInterval(() => {
    if (phase !== "betting") return;
    const count = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
      const seatObj = seatNodes[Math.floor(Math.random() * seatNodes.length)];
      const roll = Math.random();
      const target = roll < 0.45 ? "D" : roll < 0.9 ? "T" : "TIE";
      const val = [10, 10, 50, 100, 500, 1000][Math.floor(Math.random() * 6)];
      totalBets[target] += val;
      spawnFlyingCoin(seatObj.box, target, val);
    }
    syncHud();
  }, 520);

  // Countdown tick
  addInterval(() => {
    if (phase !== "betting") return;
    seconds -= 1;
    if (seconds > 0) {
      clockEl.textContent = String(seconds).padStart(2, "0");
    } else {
      clockEl.textContent = "00";
      resolveRound();
    }
  }, 1000);

  renderHistory();
  startRound();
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

get("#add-points").onclick = () => openAddCashScreen(500);
get("#footer-add").onclick = () => openAddCashScreen(500);
get("#withdraw-points").onclick = () => openWithdrawScreen(null);
get("#bonus").onclick = openBonusModal;
get("#rail-daily").onclick = openDailyRewardsModal;
get("#rail-free").onclick = openFreeBonusModal;
get("#footer-free").onclick = openFreeBonusModal;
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
  if (!accountScreen.hidden) renderSavedPhones();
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

const appVersion = "3.8.0";

function guideFor(play) {
  if (play === memory) return ["Turn over two cards at a time. Remember their positions and match all pairs.", "◆  ♛  ♛  ◆"];
  if (play === slide) return ["Move a tile next to the gap. Put the numbers in order with the gap last.", "1  2  3   /   4  5  6   /   7  8  –"];
  if (play === timing) return ["Tap Hit when the moving marker enters the green zone. The required hits are shown in each challenge.", "│──── 🟩 ────│"];
  if (play === order) return ["Tap the lowest remaining item, then continue in ascending order. Ace counts as low.", "A  →  2  →  3  →  4"];
  if (play === lights) return ["Tap a light to toggle it and its edge neighbors. Turn all lights off to finish.", "○  ✦  ○   /   ✦  ✦  ✦   /   ○  ✦  ○"];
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
let musicVolume = stored("codexmaster-music", 0);
let audio;
let musicTimer;
let melodyIndex = 0;
const melody = [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66];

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
  clearInterval(musicTimer);
  if (!musicVolume || document.hidden) return;
  playTone(melody[melodyIndex++ % melody.length], musicVolume * .6, .48);
  musicTimer = setInterval(() => playTone(melody[melodyIndex++ % melody.length], musicVolume * .6, .48), 700);
}

document.addEventListener("visibilitychange", syncMusic);
document.addEventListener("click", event => {
  if (event.target.closest("button:not(:disabled)")) playTone(480, soundVolume, .07);
}, true);
document.addEventListener("click", () => {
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
const mobileForm = get("#mobile-form");
const mobileNumber = get("#mobile-number");
const savedPhonesBox = get("#saved-phones");
const accountStatus = get("#account-status");
const lobbySections = document.querySelectorAll(".club-header,.club-lobby,.club-footer");

function renderSavedPhones() {
  const entries = Object.entries(savedPhones);
  if (!entries.length) {
    savedPhonesBox.hidden = true;
    savedPhonesBox.replaceChildren();
    return;
  }
  savedPhonesBox.hidden = false;
  savedPhonesBox.replaceChildren(...entries.map(([id, lastDigits]) => button(tr("Mobile ending {0}", lastDigits), () => enterLobby(id))));
}

function showAccountScreen() {
  stopCountdown();
  hubCleanup();
  hubCleanup = () => {};
  if (drawer.open) drawer.close();
  if (featureModal.open) featureModal.close();
  hubScreen.hidden = true;
  hubScreen.replaceChildren();
  hubBackHandler = null;
  if (dialog.open) { reset(); dialog.close(); }
  loggedIn = false;
  store("codexmaster-logged-in", false);
  lobbySections.forEach(section => { section.hidden = true; });
  accountScreen.hidden = false;
  mobileNumber.value = "";
  accountStatus.textContent = "";
  renderSavedPhones();
}

function enterLobby(account) {
  activeAccount = account;
  loggedIn = true;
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
}

get("#menu-account").onclick = showAccountScreen;
get("#account-guest").onclick = () => enterLobby("guest");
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

get("#edit-profile").onclick = () => {
  reset();
  get("#title").textContent = tr("Player profile");
  const form = node("form", "");
  form.className = "profile-form";
  const field = node("input", "");
  field.id = "profile-display-name";
  field.maxLength = 24;
  field.required = true;
  field.value = profile.name;
  const label = node("label", tr("Display name"));
  label.htmlFor = field.id;
  const save = node("button", tr("Save"));
  save.type = "submit";
  save.className = "primary";
  form.append(label, field, node("small", tr("ID {0}", profile.id)), save);
  form.onsubmit = event => {
    event.preventDefault();
    const name = field.value.trim();
    if (!name) { status.textContent = tr("Enter a display name."); return; }
    profile.name = name;
    saveProfile();
    renderProfile();
    dialog.close();
  };
  board.append(form);
  controls.append(button(tr("Personal Records"), showRecords));
  if (!dialog.open) dialog.showModal();
  field.focus();
};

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

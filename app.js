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

let guestActive = stored("codexmaster-guest-active", false);
let sortOrder = stored("codexmaster-sort", "featured");
let smoothScroll = stored("codexmaster-smooth-scroll", true);
const recordsKey = () => guestActive ? "codexmaster-guest-records" : "codexmaster-arcade-records";
const vaultKey = () => guestActive ? "codexmaster-guest-vault" : "codexmaster-arcade-vault";
let records = stored(recordsKey(), {});
let vaultPoints = stored(vaultKey(), 0);

const profileKey = () => guestActive ? "codexmaster-guest" : "codexmaster-player";
let profile;
function loadProfile() {
  profile = stored(profileKey(), null);
  if (profile && typeof profile.name === "string" && /^CX-[0-9A-F]{8}$/.test(profile.id)) return;
  const id = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).toUpperCase().padStart(8, "0");
  profile = { name: guestActive ? "Local Guest" : "Player Codex", id: "CX-" + id };
  saveProfile();
}

function saveProfile() {
  store(profileKey(), profile);
}

function renderProfile() {
  get("#profile-name").textContent = ["Player Codex", "Local Guest"].includes(profile.name) ? tr(profile.name) : profile.name;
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

function renderPoints() {
  get("#arcade-points").textContent = (progressTotals().total - vaultBalance()).toLocaleString();
}

function vaultBalance() {
  return Number.isSafeInteger(vaultPoints) && vaultPoints > 0
    ? Math.min(vaultPoints, progressTotals().total) : 0;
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
function render() {
  const query = search.value.trim().toLowerCase();
  const matching = themes.filter(([name]) => name.toLowerCase().includes(query) || gameName(name).toLowerCase().includes(query));
  if (sortOrder === "name") matching.sort(([a], [b]) => gameName(a).localeCompare(gameName(b), language, { numeric: true }));
  if (sortOrder === "unfinished") matching.sort(([a], [b]) => Number(Object.hasOwn(records, a)) - Number(Object.hasOwn(records, b)));
  tiles.replaceChildren(...matching.map(theme => {
    const [name, icon, type, color,,, art = baseGames.indexOf(theme)] = theme;
    const tile = button("", () => openGame(theme));
    tile.className = theme === dragonTiger ? "tile duel-tile" : "tile";
    tile.style.setProperty("--tone", color);
    tile.style.setProperty("--art-x", (art % 4) * 100 / 3 + "%");
    tile.style.setProperty("--art-y", Math.floor(art / 4) * 50 + "%");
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
  if (!dialog.open) dialog.showModal();
  reset();
  const [name,,,, play, variant, art, level = 1] = theme;
  get("#title").textContent = gameName(name);
  controls.append(button(tr("Restart"), () => openGame(theme)));
  play(variant, (score, unit) => {
    const best = Math.min(score, records[name]?.score ?? Infinity);
    records[name] = { score: best, unit };
    renderPoints();
    try { localStorage.setItem(recordsKey(), JSON.stringify(records)); } catch {}
    status.textContent = tr("Complete · {0} {1} · best {2}", score, tr(unit), best);
  }, level, level === 1 ? Math.random : levelRandom(art, level));
}
window.closeArcadeGame = () => {
  if (drawer.open) { drawer.close(); return true; }
  if (splash.open) {
    splash.close();
    return true;
  }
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

function openVault(adding) {
  reset();
  const action = adding ? "Add" : "Withdraw";
  get("#title").textContent = tr(adding ? "Add points to vault" : "Withdraw points from vault");
  const balance = node("p", "");
  const form = node("form", "");
  form.className = "profile-form";
  const label = node("label", tr("Arcade points"));
  label.htmlFor = "vault-amount";
  const amount = node("input", "");
  amount.id = label.htmlFor;
  amount.type = "number";
  amount.min = "1";
  amount.step = "1";
  amount.required = true;
  const confirm = node("button", tr(action + " points"));
  confirm.type = "submit";
  confirm.className = "primary";
  form.append(label, amount, confirm);
  board.append(balance, form);
  function refresh() {
    const saved = vaultBalance();
    const available = progressTotals().total - saved;
    const limit = adding ? available : saved;
    balance.textContent = tr("Available {0} · Vault {1}", available.toLocaleString(), saved.toLocaleString());
    amount.max = String(limit);
    amount.disabled = confirm.disabled = limit === 0;
    return limit;
  }
  form.onsubmit = event => {
    event.preventDefault();
    const value = amount.valueAsNumber;
    if (!Number.isSafeInteger(value) || value < 1 || value > refresh()) {
      status.textContent = tr("Enter an amount within the available points.");
      return;
    }
    const updated = vaultBalance() + (adding ? value : -value);
    try { localStorage.setItem(vaultKey(), String(updated)); } catch {
      status.textContent = tr("Points could not be saved on this device.");
      return;
    }
    vaultPoints = updated;
    amount.value = "";
    refresh();
    renderPoints();
    status.textContent = tr(adding ? "{0} points moved to your vault." : "{0} points moved to your balance.", value.toLocaleString());
  };
  if (refresh() === 0) status.textContent = tr(adding ? "Complete a challenge to earn points." : "Your vault is empty.");
  dialog.showModal();
}

get("#add-points").onclick = () => openVault(true);
get("#withdraw-points").onclick = () => openVault(false);

function showEarnPoints() {
  const nextGame = themes.find(([name]) => !Object.hasOwn(records, name));
  reset();
  get("#title").textContent = tr("Earn Points");
  board.append(node("p", tr("Earn {0} arcade points the first time you complete each challenge.", pointsPerChallenge)));
  if (nextGame) controls.append(button(tr("Play {0}", gameName(nextGame[0])), () => openGame(nextGame), true));
  else board.append(node("p", tr("You have completed every challenge.")));
  if (!dialog.open) dialog.showModal();
}

get("#bonus").onclick = () => {
  const { completed, bonus } = progressTotals();
  reset();
  get("#title").textContent = tr("Completion Bonus");
  board.append(node("p", tr("Each group of {0} completed challenges earns {1} bonus points automatically.", challengesPerBonus, pointsPerBonus)));
  board.append(node("p", tr("Bonus earned: {0} points", bonus)));
  if (completed < themes.length) {
    const remaining = challengesPerBonus - completed % challengesPerBonus;
    board.append(node("p", tr(remaining === 1 ? "{0} challenge to your next bonus." : "{0} challenges to your next bonus.", remaining)));
  }
  dialog.showModal();
};

get("#more").onclick = () => drawer.showModal();
drawer.addEventListener("click", event => {
  if (event.target === drawer) {
    const rect = drawer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right) drawer.close();
  }
});

for (const option of document.querySelectorAll("[data-language]")) {
  option.onclick = () => {
    language = option.dataset.language;
    try { localStorage.setItem("codexmaster-language", language); } catch {}
    translatePage();
    renderProfile();
    render();
  };
}

function drawerPage(title) {
  drawer.close();
  reset();
  get("#title").textContent = tr(title);
  dialog.showModal();
}

function showHelp(title) {
  drawerPage(title);
  board.append(node("p", tr("Swipe sideways to browse. Tap a tile to start and follow the instructions for that challenge.")));
}

get("#menu-help").onclick = () => showHelp("How to play");
get("#menu-service").onclick = () => showHelp("Service");
get("#menu-sort").onclick = () => {
  drawerPage("Custom sorting");
  for (const [key, label] of [["featured", "Featured order"], ["name", "Name A–Z"], ["unfinished", "Unfinished first"]]) {
    const choice = button(tr(label), () => {
      sortOrder = key;
      store("codexmaster-sort", key);
      render();
      dialog.close();
    });
    choice.disabled = sortOrder === key;
    controls.append(choice);
  }
};

get("#menu-updates").onclick = () => {
  drawerPage("Check for Updates");
  const url = node("input", "");
  url.readOnly = true;
  url.className = "update-url";
  url.value = "https://github.com/Rollyboy88/CODEXMASTER-GAME-CLUB/actions";
  url.setAttribute("aria-label", tr("Build page"));
  url.onclick = () => url.select();
  board.append(node("p", tr("Installed version: {0}", "3.2.0")),
    node("p", tr("Open the Codexmaster build page in a browser to check for newer APKs.")), url);
};

get("#menu-settings").onclick = () => {
  drawerPage("Settings");
  const field = node("input", "");
  field.type = "checkbox";
  field.checked = smoothScroll;
  field.onchange = () => {
    smoothScroll = field.checked;
    store("codexmaster-smooth-scroll", smoothScroll);
  };
  const label = node("label", tr("Smooth game shelf scrolling"));
  label.className = "settings-toggle";
  label.prepend(field);
  board.append(label);
  controls.append(button(tr("Earn Points"), showEarnPoints), button(tr("Personal Records"), showRecords));
};

get("#menu-account").onclick = () => {
  drawerPage("Switch Account");
  board.append(node("p", tr("Choose a profile saved on this device. Each profile has its own records and points.")));
  for (const [guest, fallback] of [[false, "Player Codex"], [true, "Local Guest"]]) {
    const account = stored(guest ? "codexmaster-guest" : "codexmaster-player", null);
    const display = account ? (account.name === fallback ? tr(fallback) : account.name) : tr("Create guest profile");
    const choice = button(display + (guest === guestActive ? " · " + tr("Active") : ""), () => {
      guestActive = guest;
      store("codexmaster-guest-active", guest);
      loadProfile();
      records = stored(recordsKey(), {});
      vaultPoints = stored(vaultKey(), 0);
      renderProfile();
      render();
      dialog.close();
    });
    choice.disabled = guest === guestActive;
    controls.append(choice);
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

loadProfile();
translatePage();
renderProfile();
render();
splash.showModal();
const introTimer = setTimeout(() => { if (splash.open) splash.close(); }, 1400);
splash.addEventListener("close", () => clearTimeout(introTimer), { once: true });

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
let records = {};
let vaultPoints = 0;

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

const welcomeRs = 10;
const pointsPerChallenge = 100;
const challengesPerBonus = 5;
const pointsPerBonus = 25;

function progressTotals() {
  const completed = Object.keys(records).length;
  const bonus = Math.floor(completed / challengesPerBonus) * pointsPerBonus;
  return { completed, bonus, total: welcomeRs + completed * pointsPerChallenge + bonus };
}

function renderPoints() {
  get("#arcade-points").textContent = tr("Rs {0}", (progressTotals().total - vaultBalance()).toLocaleString());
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
  if (splash.open) return true;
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
  get("#title").textContent = tr(adding ? "Add Rs to vault" : "Withdraw Rs from vault");
  const balance = node("p", "");
  const form = node("form", "");
  form.className = "profile-form";
  const label = node("label", tr("Amount (Rs)"));
  label.htmlFor = "vault-amount";
  const amount = node("input", "");
  amount.id = label.htmlFor;
  amount.type = "number";
  amount.min = "1";
  amount.step = "1";
  amount.required = true;
  const confirm = node("button", tr(adding ? "Add Rs" : "Withdraw Rs"));
  confirm.type = "submit";
  confirm.className = "primary";
  form.append(label, amount, confirm);
  board.append(balance, form);
  function refresh() {
    const saved = vaultBalance();
    const available = progressTotals().total - saved;
    const limit = adding ? available : saved;
    balance.textContent = tr("Available Rs {0} · Vault Rs {1}", available.toLocaleString(), saved.toLocaleString());
    amount.max = String(limit);
    amount.disabled = confirm.disabled = limit === 0;
    return limit;
  }
  form.onsubmit = event => {
    event.preventDefault();
    const value = amount.valueAsNumber;
    if (!Number.isSafeInteger(value) || value < 1 || value > refresh()) {
      status.textContent = tr("Enter an amount within the available Rs.");
      return;
    }
    const updated = vaultBalance() + (adding ? value : -value);
    try { localStorage.setItem(vaultKey(), String(updated)); } catch {
      status.textContent = tr("Rs could not be saved on this device.");
      return;
    }
    vaultPoints = updated;
    amount.value = "";
    refresh();
    renderPoints();
    status.textContent = tr(adding ? "Rs {0} moved to your vault." : "Rs {0} moved to your balance.", value.toLocaleString());
  };
  if (refresh() === 0) status.textContent = tr(adding ? "Complete a challenge to earn more Rs." : "Your vault is empty.");
  dialog.showModal();
}

get("#add-points").onclick = () => openVault(true);
get("#withdraw-points").onclick = () => openVault(false);

function showEarnPoints() {
  const nextGame = themes.find(([name]) => !Object.hasOwn(records, name));
  reset();
  get("#title").textContent = tr("Earn Rs");
  board.append(node("p", tr("Earn Rs {0} the first time you complete each challenge.", pointsPerChallenge)));
  if (nextGame) controls.append(button(tr("Play {0}", gameName(nextGame[0])), () => openGame(nextGame), true));
  else board.append(node("p", tr("You have completed every challenge.")));
  if (!dialog.open) dialog.showModal();
}

get("#bonus").onclick = () => {
  const { completed, bonus } = progressTotals();
  reset();
  get("#title").textContent = tr("Completion Bonus");
  board.append(node("p", tr("Each group of {0} completed challenges earns Rs {1} bonus automatically.", challengesPerBonus, pointsPerBonus)));
  board.append(node("p", tr("Bonus earned: Rs {0}", bonus)));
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

const appVersion = "3.5.0";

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
  if (drawer.open) drawer.close();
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

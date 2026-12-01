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
const get = selector => document.querySelector(selector);
const tiles = get("#tiles");
const dialog = get("#dialog");
const board = get("#board");
const controls = get("#controls");
const status = get("#status");
const categoryButtons = [...document.querySelectorAll("#categories button")];
const search = get("#search");
const pageSize = 8;
let page = 0;
let cleanup = () => {};
let records = {};
try { records = JSON.parse(localStorage.getItem("codexmaster-arcade-records")) || {}; } catch {}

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
  const category = categoryButtons.find(item => item.getAttribute("aria-pressed") === "true").dataset.category;
  const query = search.value.trim().toLowerCase();
  const matching = themes.filter(([name,,group]) => (category === "All" || category === group) && name.toLowerCase().includes(query));
  get("#completed").textContent = Object.keys(records).length + " / " + themes.length;
  const total = Math.max(1, Math.ceil(matching.length / pageSize));
  page = Math.min(total - 1, Math.max(0, page));
  tiles.replaceChildren(...matching.slice(page * pageSize, page * pageSize + pageSize).map(theme => {
    const [name, icon, type, color,,, art = baseGames.indexOf(theme)] = theme;
    const tile = button("", () => openGame(theme));
    tile.className = "tile";
    tile.style.setProperty("--tone", color);
    tile.style.setProperty("--art-x", (art % 4) * 100 / 3 + "%");
    tile.style.setProperty("--art-y", Math.floor(art / 4) * 50 + "%");
    const artwork = node("span", icon);
    artwork.setAttribute("aria-hidden", "true");
    tile.append(artwork, node("strong", name), node("small", type));
    return tile;
  }));
  if (!matching.length) tiles.append(node("p", "No matching games."));
  get("#page").textContent = (page + 1) + " / " + total;
  get(".pagination").hidden = total <= 1;
  get("#previous").disabled = page === 0;
  get("#next").disabled = page + 1 >= total;
}
function setPage(delta) { page += delta; render(); }
get("#previous").onclick = () => setPage(-1);
get("#next").onclick = () => setPage(1);
let swipeStart;
let suppressTap = false;
tiles.addEventListener("touchstart", event => {
  swipeStart = event.touches.length === 1 ? [event.touches[0].clientX, event.touches[0].clientY] : null;
}, { passive: true });
tiles.addEventListener("touchend", event => {
  if (!swipeStart) return;
  const [x, y] = swipeStart;
  swipeStart = null;
  const dx = event.changedTouches[0].clientX - x;
  const dy = event.changedTouches[0].clientY - y;
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
  suppressTap = true;
  setPage(dx < 0 ? 1 : -1);
  setTimeout(() => { suppressTap = false; }, 350);
}, { passive: true });
tiles.addEventListener("click", event => { if (suppressTap) event.stopImmediatePropagation(); }, true);
for (const item of categoryButtons) item.onclick = () => {
  categoryButtons.forEach(control => control.setAttribute("aria-pressed", String(item === control)));
  page = 0;
  render();
};
search.oninput = () => { page = 0; render(); };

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
  get("#title").textContent = name;
  controls.append(button("Restart", () => openGame(theme)));
  play(variant, (score, unit) => {
    const best = Math.min(score, records[name]?.score ?? Infinity);
    records[name] = { score: best, unit };
    get("#completed").textContent = Object.keys(records).length + " / " + themes.length;
    try { localStorage.setItem("codexmaster-arcade-records", JSON.stringify(records)); } catch {}
    status.textContent = "Complete · " + score + " " + unit + " · best " + best;
  }, level, level === 1 ? Math.random : levelRandom(art, level));
}
window.closeArcadeGame = () => {
  if (!dialog.open) return false;
  reset();
  dialog.close();
  return true;
};
get("#close").onclick = window.closeArcadeGame;
dialog.addEventListener("close", () => { if (!dialog.open) reset(); });
get("#featured-play").onclick = () => openGame(featured);
get("#records").onclick = () => {
  reset();
  get("#title").textContent = "Personal Records";
  Object.entries(records).forEach(([name, result]) => board.append(node("p", name + " · " + result.score + " " + result.unit)));
  if (!board.children.length) board.append(node("p", "Complete a game to set your first record."));
  dialog.showModal();
};
get("#footer-records").onclick = () => get("#records").click();
get("#surprise").onclick = () => openGame(shuffle(themes)[0]);
for (const shortcut of document.querySelectorAll("[data-game]")) {
  shortcut.onclick = () => openGame(themes.find(theme => theme[0] === shortcut.dataset.game));
}
for (const shortcut of document.querySelectorAll("[data-filter]")) {
  shortcut.onclick = () => {
    search.value = "";
    categoryButtons.find(item => item.dataset.category === shortcut.dataset.filter).click();
    get("#categories").scrollIntoView({ block: "nearest" });
  };
}

const rule = text => { get("#instructions").textContent = text; };

function memory(symbols, finish, level, random) {
  symbols = [...symbols, ...["🔥", "🎵", "🌍", "🍇"].slice(0, level === 1 ? 0 : Math.floor(level / 2))];
  rule("Turn over two cards at a time. Find all " + symbols.length + " pairs.");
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
      card.setAttribute("aria-label", symbol + " at card " + (index + 1));
      if (!first) { first = card; return; }
      status.textContent = "Attempts " + ++attempts;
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
    card.dataset.hidden = "Hidden card " + (index + 1);
    card.setAttribute("aria-label", card.dataset.hidden);
    return card;
  }));
  cleanup = () => clearTimeout(timer);
}
function order(ranks, finish, level, random) {
  rule("Select the displayed items from lowest to highest. Ace is low.");
  board.className = "grid";
  const sorted = shuffle(ranks, random).slice(0, level === 1 ? 9 : Math.min(ranks.length, level + 4)).sort((a,b) => ranks.indexOf(a) - ranks.indexOf(b));
  let next = 0;
  let mistakes = 0;
  board.append(...shuffle(sorted, random).map(rank => {
    const card = button(rank, () => {
      if (sorted[next] !== rank) { status.textContent = "Try the lowest remaining item."; mistakes++; return; }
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
  rule("Slide neighboring tiles into the empty space. Arrange 1–8 in order.");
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
    status.textContent = "Moves " + ++moves;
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
  rule("Turn off every light. Each tap flips the selected tile and its edge neighbors.");
  board.className = "grid";
  const on = Array(9).fill(false);
  let moves = 0;
  function toggle(i) { on.forEach((_,j) => { if (i === j || adjacent(i,j)) on[j] = !on[j]; }); }
  shuffle(on.map((_,i) => i), random).slice(0, level === 1 ? scramble : level).forEach(toggle);
  if (!on.some(Boolean)) toggle(4);
  const cells = on.map((_,i) => button("", () => {
    toggle(i);
    status.textContent = "Moves " + ++moves;
    draw();
    if (!on.some(Boolean)) finish(moves, "moves");
  }));
  function draw() {
    cells.forEach((cell,i) => {
      cell.textContent = on[i] ? "✦" : "○";
      cell.classList.toggle("solved", on[i]);
      cell.setAttribute("aria-label", "Light " + (i + 1) + (on[i] ? " on" : " off"));
      cell.disabled = !on.some(Boolean);
    });
  }
  board.append(...cells);
  draw();
}
function timing(width, finish, level, random) {
  width = Math.max(6, width - (level - 1));
  const goal = level === 1 ? 5 : level + 4;
  rule("Tap Hit when the marker crosses the green zone. Land " + goal + " hits.");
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
  const hit = button("Hit", () => {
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
    status.textContent = "Hits " + hits + " / " + goal + " · attempts " + attempts;
  }, true);
  controls.prepend(hit);
  setTarget();
  frame = requestAnimationFrame(tick);
  cleanup = () => cancelAnimationFrame(frame);
}
render();

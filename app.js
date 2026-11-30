"use strict";

const games = [
  ...clubGames,
  { id: "race", name: "Neon Racer", category: "Arcade", icon: "🏎️", color: "#ba234a", play: race },
  { id: "memory", name: "Card Match", category: "Cards", icon: "🃏", color: "#a1319c", play: memory },
  { id: "three", name: "Tic-Tac-Toe", category: "Board", icon: "❌", color: "#274cbd", play: three },
  { id: "reflex", name: "Quick Draw", category: "Arcade", icon: "⚡", color: "#955821", play: reflex },
  { id: "slide", name: "Tile Slide", category: "Board", icon: "🧩", color: "#168776", play: slide },
  { id: "order", name: "Card Sort", category: "Cards", icon: "♦️", color: "#aa385e", play: order },
];

const library = document.querySelector("#library");
const search = document.querySelector("#search");
const filters = [...document.querySelectorAll(".filters button")];
const modal = document.querySelector("#modal");
const title = document.querySelector("#modal-title");
const game = document.querySelector("#game");
const points = document.querySelector("#points");
let progress = { xp: 0, records: {} };
try {
  const saved = JSON.parse(localStorage.getItem("codexmaster-progress"));
  if (saved && Number.isFinite(saved.xp) && saved.records) progress = saved;
} catch {}
points.textContent = progress.xp;
let cleanup = () => {};

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, action, className = "control") {
  const node = element("button", label, className);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}

function render() {
  const category = filters.find(filter => filter.getAttribute("aria-pressed") === "true").textContent;
  const query = search.value.trim().toLowerCase();
  const matches = games.filter(item => (category === "All Games" || item.category === category) && item.name.toLowerCase().includes(query));
  library.replaceChildren(...matches.map(item => {
    const tile = button("", () => openGame(item), "tile");
    tile.style.setProperty("--tone", item.color);
    const icon = element("span", item.icon, "icon");
    icon.setAttribute("aria-hidden", "true");
    tile.append(icon, element("strong", item.name), element("small", item.mode || item.category));
    return tile;
  }));
  if (!matches.length) library.append(element("p", "No games match your search."));
}

function openGame(item) {
  title.textContent = item.name;
  game.replaceChildren();
  modal.showModal();
  start(item);
}

function start(item) {
  cleanup();
  cleanup = () => {};
  game.replaceChildren();
  item.play(item);
}

function layout(item, instructions) {
  const status = element("p", "", "status");
  status.setAttribute("role", "status");
  const board = element("div", "", "board");
  const controls = element("div", "", "controls");
  controls.append(button("Restart", () => start(item)));
  game.append(element("p", instructions), status, board, controls);
  return { status, board, controls };
}

function finish(item, status, message, score, xp) {
  if (score !== null) {
    const previous = progress.records[item.id];
    const higherWins = ["race", "crash", "aviator"].includes(item.id);
    if (previous === undefined || (higherWins ? score > previous : score < previous)) {
      progress.records[item.id] = score;
    }
  }
  progress.xp += xp;
  points.textContent = progress.xp;
  try { localStorage.setItem("codexmaster-progress", JSON.stringify(progress)); } catch {}
  status.textContent = xp ? message + " +" + xp + " XP" : message;
}

function shuffle(values) {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function race(item) {
  const { status, board, controls } = layout(item, "Use ← and → or the lane buttons to dodge traffic.");
  board.classList.add("track");
  const rows = 6;
  const cells = Array.from({ length: rows * 3 }, () => element("span", "", "cell"));
  board.append(...cells);
  board.setAttribute("aria-hidden", "true");
  let lane = 1;
  let obstacles = [];
  let score = 0;
  let timer;
  let active = false;
  function draw() {
    for (const cell of cells) cell.textContent = "";
    for (const car of obstacles) cells[car.row * 3 + car.lane].textContent = "🚧";
    cells[(rows - 1) * 3 + lane].textContent = "🏎️";
  }
  function collision() {
    if (!obstacles.some(car => car.row === rows - 1 && car.lane === lane)) return false;
    clearInterval(timer);
    active = false;
    finish(item, status, "Crash! Score " + score + ".", score, score);
    return true;
  }
  function move(offset) {
    if (!active) return;
    lane = Math.max(0, Math.min(2, lane + offset));
    draw();
    collision();
  }
  function key(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }
  const begin = button("Start race", () => {
    begin.disabled = true;
    active = true;
    status.textContent = "Score 0";
    timer = setInterval(() => {
      obstacles = obstacles.map(car => ({ ...car, row: car.row + 1 })).filter(car => car.row < rows);
      if (score % 2 === 0) obstacles.push({ row: 0, lane: Math.floor(Math.random() * 3) });
      draw();
      if (!collision()) status.textContent = "Score " + ++score;
    }, 360);
  }, "gold");
  controls.prepend(begin, button("← Left", () => move(-1)), button("Right →", () => move(1)));
  modal.addEventListener("keydown", key);
  cleanup = () => { clearInterval(timer); modal.removeEventListener("keydown", key); };
  status.textContent = "Ready to race";
  draw();
}

function memory(item) {
  const { status, board } = layout(item, "Flip two cards at a time to find all six pairs.");
  board.style.gridTemplateColumns = "repeat(4,1fr)";
  const symbols = ["🌙", "⚡", "💎", "🔥", "🍀", "⭐"];
  const deck = shuffle([...symbols, ...symbols]);
  let first = null;
  let locked = false;
  let pairs = 0;
  let moves = 0;
  let timer;
  status.textContent = "Moves 0";
  deck.forEach((symbol, index) => {
    const card = button("?", () => {
      if (locked || first === card) return;
      card.textContent = symbol;
      card.setAttribute("aria-label", "Card " + (index + 1) + ", " + symbol);
      if (!first) { first = card; return; }
      moves++;
      status.textContent = "Moves " + moves;
      if (first.textContent === symbol) {
        for (const match of [first, card]) { match.disabled = true; match.classList.add("matched"); }
        first = null;
        if (++pairs === symbols.length) finish(item, status, "All pairs in " + moves + " moves.", moves, 20);
        return;
      }
      locked = true;
      timer = setTimeout(() => {
        for (const hidden of [first, card]) {
          hidden.textContent = "?";
          hidden.setAttribute("aria-label", hidden.dataset.label);
        }
        first = null;
        locked = false;
      }, 650);
    }, "cell");
    card.dataset.label = "Hidden card " + (index + 1);
    card.setAttribute("aria-label", card.dataset.label);
    board.append(card);
  });
  cleanup = () => clearTimeout(timer);
}

function three(item) {
  const { status, board } = layout(item, "Two players share this board. Get three in a row to win.");
  board.style.gridTemplateColumns = "repeat(3,1fr)";
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const marks = Array(9).fill("");
  let turn = "X";
  status.textContent = "X to play";
  const cells = marks.map((_, index) => {
    const cell = button("", () => {
      marks[index] = turn;
      cell.textContent = turn;
      cell.setAttribute("aria-label", "Square " + (index + 1) + ", " + turn);
      cell.disabled = true;
      const won = lines.some(line => line.every(position => marks[position] === turn));
      if (won || marks.every(Boolean)) {
        cells.forEach(square => { square.disabled = true; });
        finish(item, status, won ? turn + " wins!" : "Draw.", won ? marks.filter(Boolean).length : null, won ? 10 : 0);
        return;
      }
      turn = turn === "X" ? "O" : "X";
      status.textContent = turn + " to play";
    }, "cell");
    cell.setAttribute("aria-label", "Empty square " + (index + 1));
    return cell;
  });
  board.append(...cells);
}

function reflex(item) {
  const { status, controls } = layout(item, "Wait for GO, then tap as quickly as you can.");
  let phase = "ready";
  let started;
  let timer;
  const target = button("Start", () => {
    if (phase === "ready") {
      phase = "wait";
      status.textContent = "Wait…";
      target.textContent = "Wait…";
      timer = setTimeout(() => {
        phase = "go";
        status.textContent = "GO!";
        target.textContent = "GO!";
        started = performance.now();
      }, 850 + Math.random() * 2300);
    } else if (phase === "wait") {
      clearTimeout(timer);
      status.textContent = "Too early. Try again.";
      phase = "ready";
      target.textContent = "Start";
    } else if (phase === "go") {
      const score = Math.round(performance.now() - started);
      finish(item, status, score + " ms reaction time.", score, 10);
      phase = "ready";
      target.textContent = "Try again";
    }
  }, "gold");
  controls.prepend(target);
  cleanup = () => clearTimeout(timer);
}

function slide(item) {
  const { status, board } = layout(item, "Slide neighboring tiles into the empty square. Arrange tiles 1–8 in order.");
  board.style.gridTemplateColumns = "repeat(3,1fr)";
  const tiles = [1,2,3,4,5,6,7,8,0];
  let blank = 8;
  let moves = 0;
  let won = false;
  function adjacent(index) {
    return Math.abs(Math.floor(index / 3) - Math.floor(blank / 3)) + Math.abs(index % 3 - blank % 3) === 1;
  }
  function swap(index) {
    [tiles[blank], tiles[index]] = [tiles[index], tiles[blank]];
    blank = index;
  }
  function solved() { return tiles.every((value, index) => value === (index + 1) % 9); }
  do {
    let lastBlank = -1;
    for (let step = 0; step < 26; step++) {
      const next = shuffle(tiles.map((_, index) => index).filter(index => index !== lastBlank && adjacent(index)))[0];
      lastBlank = blank;
      swap(next);
    }
  } while (solved());
  const cells = tiles.map((_, index) => button("", () => {
    swap(index);
    moves++;
    won = solved();
    draw();
    if (won) finish(item, status, "Solved in " + moves + " moves.", moves, 20);
  }, "cell"));
  function draw() {
    status.textContent = "Moves " + moves;
    cells.forEach((cell, index) => {
      cell.textContent = tiles[index] || "";
      cell.setAttribute("aria-label", tiles[index] ? "Tile " + tiles[index] : "Empty square");
      cell.disabled = won || !adjacent(index);
    });
  }
  board.append(...cells);
  draw();
}

function order(item) {
  const { status, board } = layout(item, "Tap all the cards from lowest to highest. Ace is low.");
  board.style.gridTemplateColumns = "repeat(4,1fr)";
  const ranks = shuffle(["A","2","3","4","5","6","7","8","9","10","J","Q","K"]).slice(0, 8);
  const rankOrder = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
  const sorted = [...ranks].sort((a, b) => rankOrder.indexOf(a) - rankOrder.indexOf(b));
  let next = 0;
  let mistakes = 0;
  status.textContent = "Cards sorted 0 / 8";
  for (const rank of ranks) {
    const card = button(rank + "♦", () => {
      if (rank !== sorted[next]) { mistakes++; status.textContent = "Choose the lowest remaining card."; return; }
      card.disabled = true;
      card.classList.add("matched");
      next++;
      status.textContent = "Cards sorted " + next + " / 8";
      if (next === sorted.length) finish(item, status, "Sorted with " + mistakes + " mistakes.", mistakes, 15);
    }, "cell");
    board.append(card);
  }
}

document.querySelector("#play").addEventListener("click", () => openGame(games.find(item => item.id === "race")));
document.querySelector("#scores").addEventListener("click", () => {
  title.textContent = "Personal Records";
  const list = element("ul", "", "records");
  const units = { race: "points", memory: "moves", three: "turns", reflex: "ms", slide: "moves", order: "mistakes", wheel: "attempts", symbols: "moves", crash: "s", aviator: "s", carrom: "shots", pool: "shots" };
  games.filter(item => units[item.id]).forEach(item => {
    const record = progress.records[item.id];
    const row = element("li", "");
    row.append(element("span", item.name), element("strong", record === undefined ? "—" : record + " " + units[item.id]));
    list.append(row);
  });
  game.replaceChildren(list);
  modal.showModal();
});
function clearGame() {
  cleanup();
  cleanup = () => {};
  game.replaceChildren();
}
modal.addEventListener("close", () => {
  if (!modal.open) clearGame();
});
window.closeArcadeGame = () => {
  if (!modal.open) return false;
  modal.close();
  clearGame();
  return true;
};
search.addEventListener("input", render);
filters.forEach(filter => filter.addEventListener("click", () => {
  filters.forEach(option => option.setAttribute("aria-pressed", String(option === filter)));
  render();
}));
render();

"use strict";

const clubGames = [
  { id: "rummy", name: "Rummy", category: "Cards", icon: "🂡", color: "#3b792e", mode: "Meld puzzle", play: rummy },
  { id: "teen", name: "Teen Patti", category: "Cards", icon: "👑", color: "#b81b40", mode: "Hand ranking", play: item => handQuiz(item, 3) },
  { id: "andar", name: "Andar Bahar", category: "Cards", icon: "🔀", color: "#233db8", mode: "Matching drill", play: andar },
  { id: "wheel", name: "Car Roulette", category: "Arcade", icon: "🏁", color: "#b45321", mode: "Timing challenge", play: wheel },
  { id: "duel", name: "Dragon Tiger", category: "Cards", icon: "🐉", color: "#166c99", mode: "Rank comparison", play: duel },
  { id: "ludo", name: "Ludo", category: "Board", icon: "🎲", color: "#6c35af", mode: "Two players", play: ludo },
  { id: "carrom", name: "Carrom", category: "Board", icon: "🟤", color: "#955523", mode: "Pocket practice", play: item => cueGame(item, true) },
  { id: "chess", name: "Chess", category: "Board", icon: "♞", color: "#926122", mode: "Two players", play: chess },
  { id: "pool", name: "8 Ball Pool", category: "Board", icon: "🎱", color: "#176295", mode: "Pocket practice", play: item => cueGame(item, false) },
  { id: "symbols", name: "Slots", category: "Arcade", icon: "🍒", color: "#a72a98", mode: "Symbol alignment", play: symbols },
  { id: "baccarat", name: "Baccarat", category: "Cards", icon: "♦️", color: "#a72a41", mode: "Card arithmetic", play: baccarat },
  { id: "call", name: "Call Break", category: "Cards", icon: "♠️", color: "#775317", mode: "One deal vs. bots", play: callBreak },
  { id: "poker", name: "Poker", category: "Cards", icon: "🃏", color: "#9b245b", mode: "Hand ranking", play: item => handQuiz(item, 5) },
  { id: "crash", name: "Crash", category: "Arcade", icon: "🚀", color: "#4b2dbf", mode: "Orbital obstacle course", play: item => flight(item, false) },
  { id: "aviator", name: "Aviator", category: "Arcade", icon: "✈️", color: "#b52a3f", mode: "Flight obstacle course", play: item => flight(item, true) },
];

const suits = ["♠", "♥", "♦", "♣"];
const deck = suits.flatMap(suit => Array.from({ length: 13 }, (_, index) => ({ suit, rank: index + 2 })));
const rankName = rank => ({ 11: "J", 12: "Q", 13: "K", 14: "A" })[rank] || String(rank);
const face = card => rankName(card.rank) + card.suit;
const handText = cards => cards.map(face).join("  ");

function cardButton(card, action) {
  return button(face(card), action, "cell playing-card" + ("♥♦".includes(card.suit) ? " red-card" : ""));
}

function quiz(item, instructions, next) {
  const { status, board, controls } = layout(item, instructions);
  board.classList.add("quiz");
  let round = 0;
  let correct = 0;
  function show() {
    const question = next();
    status.textContent = "Question " + (round + 1) + " / 5";
    const choices = question.choices.map((label, index) => button(label, () => {
      choices.forEach(choice => { choice.disabled = true; });
      const right = index === question.answer;
      if (right) correct++;
      round++;
      status.textContent = (right ? "Correct. " : "Answer: " + question.choices[question.answer] + ". ") + question.reason;
      if (round === 5) {
        controls.prepend(button("See result", () => {
          controls.firstChild.remove();
          finish(item, status, correct + " / 5 correct.", null, correct * 3);
        }, "gold"));
      } else {
        controls.prepend(button("Next", () => {
          controls.firstChild.remove();
          show();
        }, "gold"));
      }
    }));
    board.replaceChildren(element("p", question.prompt, "question"), ...choices);
  }
  show();
}

function rummy(item) {
  const { status, board, controls } = layout(item, "Select a set of matching ranks or a suited run, then submit the meld. Clear all 13 cards, including at least two runs.");
  board.classList.add("hand");
  const ordered = shuffle(suits);
  const cards = shuffle([
    ...[2, 3, 4].map(rank => ({ rank, suit: ordered[0] })),
    ...[7, 8, 9].map(rank => ({ rank, suit: ordered[1] })),
    ...[11, 12, 13, 14].map(rank => ({ rank, suit: ordered[2] })),
    ...ordered.slice(0, 3).map(suit => ({ rank: 5, suit })),
  ]);
  const selected = new Set();
  let runs = 0;
  let remaining = cards.length;
  const tiles = cards.map(card => {
    const tile = cardButton(card, () => {
      if (selected.has(card)) selected.delete(card);
      else selected.add(card);
      tile.setAttribute("aria-pressed", String(selected.has(card)));
    });
    tile.setAttribute("aria-pressed", "false");
    return tile;
  });
  board.append(...tiles);
  status.textContent = remaining + " cards left";
  const submit = button("Submit meld", () => {
    const group = [...selected].sort((a, b) => a.rank - b.rank);
    const set = group.length >= 3 && group.every(card => card.rank === group[0].rank);
    const run = group.length >= 3 && group.every((card, index) => card.suit === group[0].suit && card.rank === group[0].rank + index);
    if (!set && !run) {
      status.textContent = "Choose at least three cards forming a set or run.";
      return;
    }
    if (run) runs++;
    for (const card of group) {
      const tile = tiles[cards.indexOf(card)];
      tile.disabled = true;
      tile.classList.add("matched");
      tile.setAttribute("aria-pressed", "false");
    }
    remaining -= group.length;
    selected.clear();
    status.textContent = remaining + " cards left · " + runs + " runs";
    if (!remaining) {
      submit.disabled = true;
      if (runs >= 2) finish(item, status, "All cards melded.", null, 25);
      else status.textContent = "Restart and complete at least two runs.";
    }
  }, "gold");
  controls.prepend(submit);
}

function handQuiz(item, count) {
  const names = count === 3
    ? ["High card", "Pair", "Color", "Sequence", "Pure sequence", "Trail"]
    : ["High card", "Pair", "Two pair", "Three of a kind", "Straight", "Flush", "Full house", "Four of a kind", "Straight flush"];
  const examples = count === 3
    ? [[2, 6, 10], [5, 5, 9], [2, 6, 10], [4, 5, 6], [4, 5, 6], [9, 9, 9]]
    : [[2, 5, 7, 9, 12], [2, 2, 7, 9, 12], [2, 2, 7, 7, 12], [2, 2, 2, 9, 12], [4, 5, 6, 7, 8], [2, 5, 7, 9, 12], [2, 2, 2, 9, 9], [2, 2, 2, 2, 12], [4, 5, 6, 7, 8]];
  const types = shuffle(names.map((_, index) => index));
  quiz(item, "Choose the category of each hand.", () => {
    const type = types.pop();
    const suited = (count === 3 ? [2, 4] : [5, 8]).includes(type);
    const suitOrder = shuffle(suits);
    const cards = shuffle(examples[type].map((rank, index) => ({ rank, suit: suitOrder[suited ? 0 : index % 4] })));
    const choices = shuffle([names[type], ...shuffle(names.filter((_, index) => index !== type)).slice(0, 3)]);
    return { prompt: handText(cards), choices, answer: choices.indexOf(names[type]), reason: "Hand category: " + names[type] + "." };
  });
}

function andar(item) {
  quiz(item, "Read each row left to right. Find which alternating side receives the first card matching the target rank.", () => {
    const cards = shuffle(deck);
    const target = cards.pop();
    const position = 2 + Math.floor(Math.random() * 6);
    const row = cards.filter(card => card.rank !== target.rank).slice(0, 8);
    row[position] = cards.find(card => card.rank === target.rank);
    return { prompt: "Target " + face(target) + "\n" + handText(row), choices: ["Andar (1st, 3rd…)", "Bahar (2nd, 4th…)"], answer: position % 2, reason: "The rank matches at position " + (position + 1) + "." };
  });
}

function duel(item) {
  quiz(item, "Compare the two visible ranks. Ace is low.", () => {
    const [dragon, tiger] = shuffle(deck);
    const value = card => card.rank === 14 ? 1 : card.rank;
    const delta = value(dragon) - value(tiger);
    return { prompt: "Dragon " + face(dragon) + "   ·   Tiger " + face(tiger), choices: ["Dragon", "Tiger", "Equal"], answer: delta === 0 ? 2 : Number(delta < 0), reason: "Rank values: " + value(dragon) + " and " + value(tiger) + "." };
  });
}

function baccarat(item) {
  quiz(item, "Add the two visible cards. Use the last digit of the total. An ace is 1 and tens or face cards count as 0.", () => {
    const cards = shuffle(deck).slice(0, 2);
    const total = cards.reduce((sum, card) => sum + (card.rank === 14 ? 1 : card.rank % 10 * Number(card.rank < 10)), 0);
    const digit = String(total % 10);
    const choices = shuffle([digit, ...shuffle(Array.from({ length: 10 }, (_, index) => String(index)).filter(value => value !== digit)).slice(0, 3)]);
    return { prompt: handText(cards), choices, answer: choices.indexOf(digit), reason: "Total " + total + " gives " + digit + "." };
  });
}

function symbols(item) {
  const { status, board, controls } = layout(item, "Move each column up or down to copy the target row.");
  const icons = ["🍒", "⭐", "🍋", "💎", "🔔"];
  const target = shuffle(icons).slice(0, 3);
  const positions = target.map(icon => (icons.indexOf(icon) + 1 + Math.floor(Math.random() * 4)) % icons.length);
  let moves = 0;
  status.textContent = "Target " + target.join(" ");
  board.classList.add("reels");
  const faces = positions.map(() => element("span", "", "reel"));
  positions.forEach((_, column) => {
    const up = button("↑", () => move(column, 1));
    const down = button("↓", () => move(column, -1));
    up.setAttribute("aria-label", "Move column " + (column + 1) + " up");
    down.setAttribute("aria-label", "Move column " + (column + 1) + " down");
    const reel = element("div", "", "reel-column");
    reel.append(up, faces[column], down);
    board.append(reel);
  });
  function draw() { faces.forEach((node, index) => { node.textContent = icons[positions[index]]; }); }
  function move(column, direction) {
    positions[column] = (positions[column] + direction + icons.length) % icons.length;
    moves++;
    draw();
    if (positions.every((index, column) => icons[index] === target[column])) {
      board.querySelectorAll("button").forEach(control => { control.disabled = true; });
      finish(item, status, "Matched in " + moves + " moves.", moves, 15);
    }
  }
  draw();
}

function wheel(item) {
  const { status, board, controls } = layout(item, "Stop the car marker inside the highlighted sector five times. Each hit makes it faster.");
  const dial = element("div", "", "wheel");
  const marker = element("span", "🏎️", "wheel-marker");
  dial.append(marker);
  board.append(dial);
  let hits = 0;
  let tries = 0;
  let angle = 0;
  let target = 0;
  let frame;
  let previous;
  function setTarget() {
    target = (target + 65 + Math.random() * 220) % 360;
    dial.style.setProperty("--target", target + "deg");
  }
  function tick(time) {
    if (previous !== undefined) angle = (angle + Math.min(50, time - previous) * (0.14 + hits * 0.035)) % 360;
    previous = time;
    marker.style.transform = "rotate(" + angle + "deg) translateY(-80px)";
    frame = requestAnimationFrame(tick);
  }
  const stop = button("Check timing", () => {
    tries++;
    const relative = (angle - target + 360) % 360;
    const hit = relative <= 54;
    if (hit) hits++;
    status.textContent = (hit ? "Hit!" : "Miss.") + "  " + hits + " / 5";
    if (hits === 5) {
      cancelAnimationFrame(frame);
      stop.disabled = true;
      finish(item, status, "Finished in " + tries + " attempts.", tries, 20);
    } else if (hit) setTarget();
  }, "gold");
  controls.prepend(stop);
  setTarget();
  frame = requestAnimationFrame(tick);
  cleanup = () => cancelAnimationFrame(frame);
}

function flight(item, plane) {
  const rules = plane ? "Fly up and down through the gaps. Use the arrow keys or touch controls." : "Move left and right to avoid descending meteors. Use the arrow keys or touch controls.";
  const { status, board, controls } = layout(item, rules);
  const canvas = element("canvas", "", "flight");
  canvas.width = 360;
  canvas.height = 260;
  canvas.setAttribute("aria-label", item.name + " obstacle course");
  board.append(canvas);
  const ctx = canvas.getContext("2d");
  let flyers = [];
  let position = plane ? 130 : 180;
  let frame;
  let active = false;
  let previous;
  let elapsed = 0;
  let nextObstacle = 0;
  let score = 0;
  function draw() {
    ctx.fillStyle = plane ? "#113567" : "#211641";
    ctx.fillRect(0, 0, 360, 260);
    ctx.fillStyle = "#ffffff55";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 89 - elapsed * 0.025 + 360000) % 360, i * 53 % 260, 2, 2);
    ctx.font = "26px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const obstacle of flyers) {
      if (plane) {
        ctx.fillStyle = "#b669fb";
        ctx.fillRect(obstacle.x, 0, 24, obstacle.gap - 43);
        ctx.fillRect(obstacle.x, obstacle.gap + 43, 24, 260);
      } else {
        ctx.fillText("☄️", obstacle.x, obstacle.y);
      }
    }
    ctx.fillText(plane ? "✈️" : "🚀", plane ? 65 : position, plane ? position : 225);
  }
  function tick(time) {
    const dt = previous === undefined ? 0 : Math.min(42, time - previous);
    previous = time;
    elapsed += dt;
    if (elapsed >= nextObstacle) {
      flyers.push(plane ? { x: 360, gap: 57 + Math.random() * 146 } : { x: 20 + Math.random() * 320, y: -20 });
      nextObstacle += plane ? 1650 : 565;
    }
    const speed = 0.095 + Math.min(0.1, elapsed / 240000);
    for (const obstacle of flyers) {
      if (plane) obstacle.x -= dt * speed;
      else obstacle.y += dt * speed;
    }
    flyers = flyers.filter(obstacle => plane ? obstacle.x > -25 : obstacle.y < 285);
    score = Math.floor(elapsed / 1000);
    status.textContent = score + " s";
    draw();
    const hit = flyers.some(obstacle => plane
      ? obstacle.x < 75 && obstacle.x + 24 > 55 && Math.abs(obstacle.gap - position) > 33
      : Math.abs(obstacle.y - 225) < 19 && Math.abs(obstacle.x - position) < 20);
    if (hit) {
      active = false;
      finish(item, status, "Course time " + score + " s.", score, score);
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  function move(direction) {
    if (active) position = Math.min(plane ? 247 : 345, Math.max(13, position + direction * 23));
  }
  function key(event) {
    const direction = (plane ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"]).indexOf(event.key);
    if (active && direction >= 0) { event.preventDefault(); move(direction * 2 - 1); }
  }
  const begin = button("Start", () => {
    begin.disabled = true;
    active = true;
    frame = requestAnimationFrame(tick);
  }, "gold");
  controls.prepend(begin, button(plane ? "↑ Up" : "← Left", () => move(-1)), button(plane ? "↓ Down" : "Right →", () => move(1)));
  modal.addEventListener("keydown", key);
  cleanup = () => { cancelAnimationFrame(frame); modal.removeEventListener("keydown", key); };
  status.textContent = "Ready";
  draw();
}

function ludo(item) {
  const { status, board, controls } = layout(item, "Two players share the board. Roll a six to enter or roll again. Capture rivals and finish all four pawns with exact rolls.");
  const path = [[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
  const safe = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
  const players = [{ name: "Gold", token: "🟡", offset: 0 }, { name: "Violet", token: "🟣", offset: 26 }];
  const pawns = players.map(() => [-1, -1, -1, -1]);
  const square = (position, player) => (players[player].offset + position) % path.length;
  const track = element("div", "", "ludo-track");
  const cells = Array.from({ length: 225 }, () => element("span", "", "ludo-cell"));
  const indexOf = ([row, col]) => row * 15 + col;
  path.forEach((point, index) => {
    const cell = cells[indexOf(point)];
    cell.classList.add(safe.has(index) ? "ludo-safe" : "ludo-path");
  });
  function home(position, player) { return player === 0 ? [7, position - 50] : [7, 64 - position]; }
  for (let owner = 0; owner < 2; owner++) {
    for (let step = 51; step <= 56; step++) cells[indexOf(home(step, owner))].classList.add("ludo-home-" + owner);
  }
  track.append(...cells);
  track.setAttribute("aria-hidden", "true");
  const pieces = element("div", "", "ludo-pieces");
  board.append(track, pieces);
  let turn = 0;
  let die = 0;
  let ended = false;
  let passTimer;
  const roll = button("Roll die", () => {
    die = 1 + Math.floor(Math.random() * 6);
    render(players[turn].name + " rolled " + die + ".");
    if (!pawns[turn].some(canMove)) {
      status.textContent += " No moves.";
      passTimer = setTimeout(() => advance(false), 750);
    }
  }, "gold");
  controls.prepend(roll);
  cleanup = () => clearTimeout(passTimer);
  function canMove(position) { return die > 0 && (position < 0 ? die === 6 : position < 56 && position + die <= 56); }
  function render(message) {
    status.textContent = message;
    roll.disabled = ended || die !== 0;
    cells.forEach(cell => { cell.textContent = ""; });
    pawns.forEach((team, owner) => team.forEach(position => {
      if (position < 0) return;
      const point = position <= 50 ? path[square(position, owner)] : home(position, owner);
      cells[indexOf(point)].textContent = players[owner].token;
    }));
    pieces.replaceChildren(...pawns.flatMap((team, owner) => team.map((position, number) => {
      const marker = position < 0 ? "Base" : position === 56 ? "Home" : String(position + 1);
      const pawn = button(players[owner].token + " " + (number + 1) + " · " + marker, () => move(number));
      pawn.disabled = ended || owner !== turn || !canMove(position);
      return pawn;
    })));
  }
  function advance(extra) {
    if (!extra) turn = 1 - turn;
    die = 0;
    render(players[turn].name + " to roll.");
  }
  function move(number) {
    const position = pawns[turn][number];
    const next = position < 0 ? 0 : position + die;
    pawns[turn][number] = next;
    let captured = false;
    if (next <= 50) {
      const landing = square(next, turn);
      if (!safe.has(landing)) {
        pawns[1 - turn] = pawns[1 - turn].map(other => {
          if (other < 0 || other > 50 || square(other, 1 - turn) !== landing) return other;
          captured = true;
          return -1;
        });
      }
    }
    if (pawns[turn].every(position => position === 56)) {
      ended = true;
      render("");
      finish(item, status, players[turn].name + " wins!", null, 30);
      return;
    }
    advance(die === 6 || captured);
  }
  advance(true);
}

function chess(item) {
  const { status, board } = layout(item, "Two players share the board. Select a piece, then a highlighted destination.");
  const match = new Chess();
  const icons = { wp: "♙", wn: "♘", wb: "♗", wr: "♖", wq: "♕", wk: "♔", bp: "♟", bn: "♞", bb: "♝", br: "♜", bq: "♛", bk: "♚" };
  const names = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
  let selected;
  let promoting = false;
  const promotion = element("div", "", "controls");
  board.after(promotion);
  board.classList.add("chess-board");
  const squares = Array.from({ length: 64 }, (_, index) => "abcdefgh"[index % 8] + (8 - Math.floor(index / 8)));
  const nodes = squares.map((square, index) => button("", () => choose(square), "cell " + ((Math.floor(index / 8) + index % 8) % 2 ? "chess-dark" : "chess-light")));
  board.append(...nodes);
  const player = color => color === "w" ? "White" : "Black";
  function render() {
    const legal = selected ? match.moves({ square: selected, verbose: true }) : [];
    squares.forEach((square, index) => {
      const piece = match.get(square);
      const node = nodes[index];
      node.textContent = piece ? icons[piece.color + piece.type] : "";
      node.setAttribute("aria-label", square + (piece ? " " + player(piece.color) + " " + names[piece.type] : ""));
      node.setAttribute("aria-pressed", String(square === selected));
      node.classList.toggle("legal", legal.some(move => move.to === square));
      node.disabled = promoting || match.isGameOver();
    });
    if (!match.isGameOver()) status.textContent = player(match.turn()) + " to move" + (match.isCheck() ? " · check" : "");
  }
  function move(choice) {
    match.move(choice);
    selected = null;
    promoting = false;
    promotion.replaceChildren();
    render();
    if (match.isCheckmate()) finish(item, status, player(match.turn() === "w" ? "b" : "w") + " wins by checkmate.", null, 30);
    else if (match.isDraw()) status.textContent = "Draw.";
  }
  function choose(square) {
    const piece = match.get(square);
    if (selected === square) { selected = null; render(); return; }
    if (piece && piece.color === match.turn()) { selected = square; render(); return; }
    if (!selected) return;
    const options = match.moves({ square: selected, verbose: true }).filter(option => option.to === square);
    if (options.length === 1) { move(options[0]); return; }
    if (!options.length) return;
    promoting = true;
    render();
    status.textContent = "Choose a promotion";
    promotion.replaceChildren(...options.map(option => button(names[option.promotion], () => move(option))));
  }
  render();
}

function callBreak(item) {
  const { status, board, controls } = layout(item, "Bid how many tricks you will win. Follow suit when possible, otherwise play a spade if you can. Beat the current winning card when possible.");
  board.classList.add("call-board");
  const hands = shuffle(deck).reduce((teams, card, index) => {
    teams[index % 4].push(card);
    return teams;
  }, [[], [], [], []]);
  hands[0].sort((a, b) => suits.indexOf(a.suit) - suits.indexOf(b.suit) || a.rank - b.rank);
  const trick = element("div", "", "question");
  const hand = element("div", "", "board hand");
  const bidPanel = element("div", "", "controls");
  board.append(trick, hand, bidPanel);
  const won = [0, 0, 0, 0];
  let bid;
  let trickCards = [];
  let timer;
  let completed = 0;
  let waiting = false;
  const playerName = player => player === 0 ? "You" : "Bot " + player;
  const points = (card, lead) => card.rank + (card.suit === "♠" ? 32 : card.suit === lead ? 16 : 0);
  function winner() {
    const lead = trickCards[0].card.suit;
    return trickCards.reduce((best, entry) => points(entry.card, lead) > points(best.card, lead) ? entry : best);
  }
  function legal(player) {
    const cards = hands[player];
    if (!trickCards.length) return cards;
    const lead = trickCards[0].card.suit;
    const following = cards.filter(card => card.suit === lead);
    const trump = cards.filter(card => card.suit === "♠");
    const eligible = following.length ? following : trump.length ? trump : cards;
    const winning = eligible.filter(card => points(card, lead) > points(winner().card, lead));
    return winning.length ? winning : eligible;
  }
  function render(turn) {
    trick.textContent = trickCards.map(entry => playerName(entry.player) + " " + face(entry.card)).join("  ·  ") || "Trick " + (completed + 1);
    const available = bid && turn === 0 && !waiting ? legal(0) : [];
    hand.replaceChildren(...hands[0].map(card => {
      const node = cardButton(card, () => play(0, card));
      node.disabled = !available.includes(card);
      return node;
    }));
  }
  function play(player, card) {
    hands[player].splice(hands[player].indexOf(card), 1);
    trickCards.push({ player, card });
    if (trickCards.length < 4) {
      advance((player + 1) % 4);
      return;
    }
    const victor = winner().player;
    won[victor]++;
    completed++;
    waiting = true;
    render(-1);
    status.textContent = (victor === 0 ? "You win" : playerName(victor) + " wins") + " trick " + completed + ". Your tricks " + won[0] + " / " + bid + ".";
    if (completed === 13) {
      const made = won[0] >= bid;
      finish(item, status, (made ? "Bid made." : "Bid missed.") + " Tricks " + won[0] + " / " + bid + ".", null, made ? 25 : 0);
      return;
    }
    timer = setTimeout(() => { trickCards = []; advance(victor); }, 800);
  }
  function advance(turn) {
    waiting = turn !== 0;
    render(turn);
    status.textContent = (waiting ? playerName(turn) + " to play." : "Choose a highlighted card.") + " Your tricks " + won[0] + " / " + bid + ".";
    if (waiting) timer = setTimeout(() => {
      const card = [...legal(turn)].sort((a, b) => a.rank - b.rank)[0];
      play(turn, card);
    }, 320);
  }
  const selection = element("select", "");
  selection.setAttribute("aria-label", "Trick bid");
  selection.append(...Array.from({ length: 13 }, (_, index) => element("option", String(index + 1))));
  selection.value = "3";
  bidPanel.append(selection, button("Confirm bid", () => {
    bid = Number(selection.value);
    bidPanel.remove();
    advance(0);
  }, "gold"));
  status.textContent = "Choose your bid";
  render(-1);
  cleanup = () => clearTimeout(timer);
}

function cueGame(item, carrom) {
  const { status, board, controls } = layout(item, "Tap the board to aim, adjust power, then shoot. Pocket all targets" + (carrom ? "." : " and save the black 8 ball for last."));
  const canvas = element("canvas", "", "cue-table");
  const width = 360;
  const height = carrom ? 360 : 225;
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute("aria-label", item.name + " practice table. Use Left and Right to adjust aim and Space to shoot.");
  canvas.tabIndex = 0;
  board.append(canvas);
  const ctx = canvas.getContext("2d");
  const radius = carrom ? 10 : 8;
  const border = 17;
  const pockets = [[border, border], [width - border, border], [border, height - border], [width - border, height - border]];
  if (!carrom) pockets.push([width / 2, border - 3], [width / 2, height - border + 3]);
  const cueStart = { x: width / 2, y: height - 55 };
  const cue = { ...cueStart, vx: 0, vy: 0, cue: true, active: true };
  const colors = ["#ffcf5e", "#ed5263", "#428cf5", "#b970ee", "#ff9044", "#38ba83", "#ebd25d"];
  const targets = Array.from({ length: carrom ? 6 : 7 }, (_, index) => {
    const direction = index * Math.PI * 2 / (carrom ? 6 : 7);
    return { x: width / 2 + Math.cos(direction) * 25, y: height * 0.38 + Math.sin(direction) * 25, vx: 0, vy: 0, active: true, index };
  });
  if (!carrom) targets.push({ x: width / 2, y: height * 0.38, vx: 0, vy: 0, active: true, black: true, index: 7 });
  const balls = [cue, ...targets];
  const range = element("input", "");
  range.type = "range";
  range.min = "1";
  range.max = "10";
  range.value = "6";
  range.setAttribute("aria-label", "Shot power");
  const powerLabel = element("label", "Power ");
  powerLabel.append(range);
  let aim = -Math.PI / 2;
  let frame;
  let shots = 0;
  let rolling = false;
  let ended = false;
  let foul = false;
  function draw() {
    ctx.fillStyle = carrom ? "#824a26" : "#3a201c";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = carrom ? "#e5b27b" : "#176653";
    ctx.fillRect(12, 12, width - 24, height - 24);
    ctx.fillStyle = "#190f17";
    for (const [x, y] of pockets) { ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); }
    if (!rolling && !ended && cue.active) {
      ctx.strokeStyle = carrom ? "#472a21" : "#f8f7c7";
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(cue.x, cue.y);
      ctx.lineTo(cue.x + Math.cos(aim) * 110, cue.y + Math.sin(aim) * 110);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const ball of balls.filter(piece => piece.active)) {
      ctx.fillStyle = ball.cue ? "#fffbe0" : ball.black ? "#171321" : carrom ? (ball.index % 2 ? "#80412b" : "#fff1c4") : colors[ball.index];
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, radius, 0, 7);
      ctx.fill();
      if (!carrom && !ball.cue) {
        ctx.fillStyle = ball.black ? "#fff" : "#151020";
        ctx.font = "10px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(ball.index + 1), ball.x, ball.y);
      }
    }
  }
  function physics() {
    for (const ball of balls.filter(piece => piece.active)) {
      ball.x += ball.vx;
      ball.y += ball.vy;
      ball.vx *= 0.987;
      ball.vy *= 0.987;
      if (pockets.some(([x, y]) => Math.hypot(ball.x - x, ball.y - y) < 14)) {
        ball.active = false;
        ball.vx = ball.vy = 0;
        if (ball.black && targets.some(target => target !== ball && target.active)) foul = true;
        continue;
      }
      const wall = 11 + radius;
      if (ball.x < wall || ball.x > width - wall) {
        ball.x = Math.max(wall, Math.min(width - wall, ball.x));
        ball.vx *= -0.9;
      }
      if (ball.y < wall || ball.y > height - wall) {
        ball.y = Math.max(wall, Math.min(height - wall, ball.y));
        ball.vy *= -0.9;
      }
    }
    const active = balls.filter(piece => piece.active);
    for (let first = 0; first < active.length; first++) {
      for (let second = first + 1; second < active.length; second++) {
        const a = active[first];
        const b = active[second];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy);
        if (distance >= radius * 2) continue;
        const nx = distance ? dx / distance : 1;
        const ny = distance ? dy / distance : 0;
        const overlap = (radius * 2 - distance) / 2;
        a.x -= nx * overlap; a.y -= ny * overlap;
        b.x += nx * overlap; b.y += ny * overlap;
        const impact = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (impact > 0) {
          a.vx -= nx * impact; a.vy -= ny * impact;
          b.vx += nx * impact; b.vy += ny * impact;
        }
      }
    }
  }
  function tick() {
    physics();
    draw();
    if (balls.some(ball => Math.hypot(ball.vx, ball.vy) > 0.09)) {
      frame = requestAnimationFrame(tick);
      return;
    }
    rolling = false;
    const left = targets.filter(ball => ball.active).length;
    ended = foul || left === 0;
    if (foul) status.textContent = "8 ball pocketed early. Restart to try again.";
    else if (ended) finish(item, status, "Cleared in " + shots + " shots.", shots, 30);
    else {
      for (const ball of balls) ball.vx = ball.vy = 0;
      if (!cue.active) {
        Object.assign(cue, cueStart, { active: true });
        while (targets.some(ball => ball.active && Math.hypot(ball.x - cue.x, ball.y - cue.y) < radius * 2)) cue.y -= 3;
      }
      status.textContent = left + " targets left · " + shots + " shots";
      shoot.disabled = false;
    }
    draw();
  }
  const shoot = button("Shoot", () => {
    if (rolling || ended) return;
    shots++;
    rolling = true;
    shoot.disabled = true;
    const speed = Number(range.value) * 0.64 + 1;
    cue.vx = Math.cos(aim) * speed;
    cue.vy = Math.sin(aim) * speed;
    frame = requestAnimationFrame(tick);
  }, "gold");
  controls.prepend(powerLabel, shoot);
  canvas.addEventListener("pointerdown", event => {
    if (rolling || ended) return;
    const bounds = canvas.getBoundingClientRect();
    aim = Math.atan2((event.clientY - bounds.top) * height / bounds.height - cue.y, (event.clientX - bounds.left) * width / bounds.width - cue.x);
    draw();
  });
  canvas.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", " "].includes(event.key)) return;
    event.preventDefault();
    if (event.key === " ") shoot.click();
    else if (!rolling && !ended) { aim += event.key === "ArrowLeft" ? -0.12 : 0.12; draw(); }
  });
  cleanup = () => cancelAnimationFrame(frame);
  status.textContent = targets.length + " targets left";
  draw();
}

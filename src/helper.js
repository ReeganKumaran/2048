export const SIZE = 4;
export const WIN_VALUE = 2048;

const index = (row, col) => row * SIZE + col;

/**
 * Slide and merge a single line towards index 0.
 * Each tile can merge only once per move.
 * Returns the new line and the points gained from merges.
 */
export const slideLine = (line) => {
  const compressed = line.filter((n) => n !== 0);
  const merged = [];
  let score = 0;
  for (let i = 0; i < compressed.length; i++) {
    if (compressed[i] === compressed[i + 1]) {
      const value = compressed[i] * 2;
      merged.push(value);
      score += value;
      i++; // skip its neighbour
    } else {
      merged.push(compressed[i]);
    }
  }
  while (merged.length < SIZE) merged.push(0);
  return { line: merged, score };
};

// For each direction, the list of board indices that make up each line,
// ordered from the edge the tiles slide towards.
const buildLines = (direction) => {
  const lines = [];
  for (let a = 0; a < SIZE; a++) {
    const line = [];
    for (let b = 0; b < SIZE; b++) {
      switch (direction) {
        case "up":
          line.push(index(b, a));
          break;
        case "down":
          line.push(index(SIZE - 1 - b, a));
          break;
        case "left":
          line.push(index(a, b));
          break;
        case "right":
          line.push(index(a, SIZE - 1 - b));
          break;
        default:
          throw new Error(`Unknown direction: ${direction}`);
      }
    }
    lines.push(line);
  }
  return lines;
};

const LINES = {
  up: buildLines("up"),
  down: buildLines("down"),
  left: buildLines("left"),
  right: buildLines("right"),
};

export const DIRECTIONS = Object.keys(LINES);

/**
 * Apply a move to the board.
 * Returns { board, score, moved } without mutating the input.
 */
export const move = (board, direction) => {
  const lines = LINES[direction];
  if (!lines) throw new Error(`Unknown direction: ${direction}`);
  const next = [...board];
  let score = 0;
  for (const cells of lines) {
    const { line, score: gained } = slideLine(cells.map((i) => board[i]));
    cells.forEach((cell, i) => {
      next[cell] = line[i];
    });
    score += gained;
  }
  const moved = next.some((v, i) => v !== board[i]);
  return { board: next, score, moved };
};

/** Place a new tile (90% a 2, 10% a 4) on a random empty cell. */
export const addRandomTile = (board) => {
  const empty = [];
  board.forEach((v, i) => {
    if (v === 0) empty.push(i);
  });
  if (empty.length === 0) return board;
  const next = [...board];
  const idx = empty[Math.floor(Math.random() * empty.length)];
  next[idx] = Math.random() < 0.9 ? 2 : 4;
  return next;
};

/** A fresh board with the two starting tiles. */
export const createBoard = () =>
  addRandomTile(addRandomTile(Array(SIZE * SIZE).fill(0)));

/** True when at least one move would change the board. */
export const canMove = (board) => {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const v = board[index(row, col)];
      if (v === 0) return true;
      if (col < SIZE - 1 && v === board[index(row, col + 1)]) return true;
      if (row < SIZE - 1 && v === board[index(row + 1, col)]) return true;
    }
  }
  return false;
};

export const hasWon = (board) => board.some((v) => v >= WIN_VALUE);

const TILE_STYLES = {
  0: "bg-amber-100/60 text-transparent",
  2: "bg-orange-100 text-stone-700",
  4: "bg-orange-200 text-stone-700",
  8: "bg-orange-300 text-stone-800",
  16: "bg-orange-400 text-white",
  32: "bg-orange-500 text-white",
  64: "bg-orange-600 text-white",
  128: "bg-red-400 text-white",
  256: "bg-red-500 text-white",
  512: "bg-red-600 text-white",
  1024: "bg-rose-600 text-white",
  2048: "bg-rose-700 text-white ring-4 ring-amber-300",
};

/** Tailwind classes (background + readable text colour) for a tile value. */
export const tileClasses = (value) =>
  TILE_STYLES[value] ?? "bg-stone-800 text-amber-200";

/** Font size that keeps long numbers inside the tile. */
export const tileTextSize = (value) => {
  const digits = String(value).length;
  if (digits <= 2) return "text-3xl sm:text-4xl";
  if (digits === 3) return "text-2xl sm:text-3xl";
  if (digits === 4) return "text-xl sm:text-2xl";
  return "text-lg sm:text-xl";
};

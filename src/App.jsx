import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import {
  addRandomTile,
  canMove,
  createBoard,
  hasWon,
  move,
  tileClasses,
  tileTextSize,
  WIN_VALUE,
} from "./helper";

const BEST_KEY = "2048-best-score";
const SWIPE_THRESHOLD = 30;

const KEY_TO_DIRECTION = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
  W: "up",
  S: "down",
  A: "left",
  D: "right",
};

const readBestScore = () => {
  try {
    const stored = Number(window.localStorage.getItem(BEST_KEY));
    return Number.isFinite(stored) && stored > 0 ? stored : 0;
  } catch {
    return 0;
  }
};

const newGameState = () => ({
  board: createBoard(),
  score: 0,
  previous: null,
  won: false,
  keepPlaying: false,
  over: false,
});

function ScoreBox({ label, value }) {
  return (
    <div className="min-w-20 rounded-lg bg-stone-700 px-3 py-1.5 text-center text-white shadow-sm">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-200">
        {label}
      </div>
      <div className="text-lg font-bold tabular-nums">{value}</div>
    </div>
  );
}

const buttonClass =
  "rounded-lg px-4 py-2 font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 disabled:cursor-not-allowed disabled:opacity-40";

export default function App() {
  const [game, setGame] = useState(newGameState);
  const [best, setBest] = useState(readBestScore);
  const touchStart = useRef(null);

  const { board, score, previous, won, keepPlaying, over } = game;
  const showWin = won && !keepPlaying;

  const handleMove = useCallback((direction) => {
    setGame((prev) => {
      if (prev.over || (prev.won && !prev.keepPlaying)) return prev;
      const result = move(prev.board, direction);
      if (!result.moved) return prev; // no tile moved: no new tile, no turn used
      const nextBoard = addRandomTile(result.board);
      return {
        ...prev,
        board: nextBoard,
        score: prev.score + result.score,
        previous: { board: prev.board, score: prev.score },
        won: prev.won || hasWon(nextBoard),
        over: !canMove(nextBoard),
      };
    });
  }, []);

  const restart = () => setGame(newGameState());

  const undo = () =>
    setGame((prev) =>
      prev.previous
        ? {
            ...prev,
            board: prev.previous.board,
            score: prev.previous.score,
            previous: null,
            over: false,
            won: hasWon(prev.previous.board),
          }
        : prev
    );

  const continuePlaying = () =>
    setGame((prev) => ({ ...prev, keepPlaying: true }));

  // Keep the best score in sync and persisted.
  useEffect(() => {
    if (score > best) {
      setBest(score);
      try {
        window.localStorage.setItem(BEST_KEY, String(score));
      } catch {
        // storage unavailable (private mode etc.) - ignore
      }
    }
  }, [score, best]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const direction = KEY_TO_DIRECTION[e.key];
      if (!direction) return;
      // Don't hijack typing or button activation.
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      e.preventDefault(); // stop arrow keys scrolling the page
      handleMove(direction);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleMove]);

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return;
    if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? "right" : "left");
    else handleMove(dy > 0 ? "down" : "up");
  };

  const status = over
    ? `Game over. Final score ${score}.`
    : showWin
      ? `You reached ${WIN_VALUE}!`
      : "";

  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-orange-50 px-4 py-8 text-stone-800">
      <div className="flex w-full max-w-md flex-col gap-5">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-5xl font-extrabold tracking-tight text-stone-700 sm:text-6xl">
              2048
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Join the tiles to reach <strong>{WIN_VALUE}</strong>.
            </p>
          </div>
          <div className="flex gap-2" aria-live="polite">
            <ScoreBox label="Score" value={score} />
            <ScoreBox label="Best" value={best} />
          </div>
        </header>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={undo}
            disabled={!previous}
            className={`${buttonClass} bg-amber-200 text-stone-800 hover:bg-amber-300`}
          >
            Undo
          </button>
          <button
            type="button"
            onClick={restart}
            className={`${buttonClass} bg-stone-700 text-white hover:bg-stone-800`}
          >
            New game
          </button>
        </div>

        <section
          aria-label="Game board"
          className="relative touch-none select-none rounded-xl bg-orange-200 p-2.5 shadow-md sm:p-3"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3" role="grid">
            {board.map((n, i) => (
              <div
                key={i}
                role="gridcell"
                aria-label={n ? String(n) : "empty"}
                className={`flex aspect-square items-center justify-center rounded-lg font-bold tabular-nums transition-colors duration-150 ${tileClasses(
                  n
                )} ${tileTextSize(n)}`}
              >
                {n !== 0 ? n : ""}
              </div>
            ))}
          </div>

          {(over || showWin) && (
            <div
              role="alertdialog"
              aria-labelledby="game-status"
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-orange-50/85 backdrop-blur-[2px]"
            >
              <p
                id="game-status"
                className="text-center text-3xl font-extrabold text-stone-700"
              >
                {over ? "Game over!" : "You win!"}
              </p>
              <p className="text-stone-600">Score: {score}</p>
              <div className="flex gap-2">
                {showWin && (
                  <button
                    type="button"
                    onClick={continuePlaying}
                    className={`${buttonClass} bg-amber-200 text-stone-800 hover:bg-amber-300`}
                  >
                    Keep going
                  </button>
                )}
                {over && previous && (
                  <button
                    type="button"
                    onClick={undo}
                    className={`${buttonClass} bg-amber-200 text-stone-800 hover:bg-amber-300`}
                  >
                    Undo
                  </button>
                )}
                <button
                  type="button"
                  onClick={restart}
                  autoFocus
                  className={`${buttonClass} bg-stone-700 text-white hover:bg-stone-800`}
                >
                  Try again
                </button>
              </div>
            </div>
          )}
        </section>

        <p className="sr-only" aria-live="assertive">
          {status}
        </p>

        <footer className="space-y-1 text-center text-sm text-stone-600">
          <p>
            Use the <kbd className="font-semibold">arrow keys</kbd> or{" "}
            <kbd className="font-semibold">WASD</kbd> on desktop, or swipe on
            touch screens.
          </p>
          <p>Created by Reegan 🔥</p>
        </footer>
      </div>
    </main>
  );
}

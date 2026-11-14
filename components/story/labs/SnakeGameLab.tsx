"use client";

import React, { useState, useEffect, useRef } from "react";
import LabFrame from "./LabFrame";

const GRID_SIZE = 14;

export default function SnakeGameLab() {
  const [snake, setSnake] = useState<[number, number][]>([
    [7, 7],
    [7, 6],
    [7, 5],
  ]);
  const [food, setFood] = useState<[number, number]>([4, 4]);
  const [dir, setDir] = useState<[number, number]>([0, 1]); // Moving right
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);

  const dirRef = useRef(dir);
  dirRef.current = dir;

  // Game loop tick
  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const interval = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const currentDir = dirRef.current;
        const newHead: [number, number] = [
          (head[0] + currentDir[0] + GRID_SIZE) % GRID_SIZE,
          (head[1] + currentDir[1] + GRID_SIZE) % GRID_SIZE,
        ];

        // Self collision check
        if (prevSnake.some(([r, c]) => r === newHead[0] && c === newHead[1])) {
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Food collision
        if (newHead[0] === food[0] && newHead[1] === food[1]) {
          setScore((s) => {
            const nextScore = s + 10;
            if (nextScore > bestScore) setBestScore(nextScore);
            return nextScore;
          });
          setFood([
            Math.floor(Math.random() * GRID_SIZE),
            Math.floor(Math.random() * GRID_SIZE),
          ]);
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, 170);

    return () => clearInterval(interval);
  }, [isPlaying, gameOver, food, bestScore]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isPlaying) return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
    }
    if (e.key === "ArrowUp" && dirRef.current[0] === 0) setDir([-1, 0]);
    if (e.key === "ArrowDown" && dirRef.current[0] === 0) setDir([1, 0]);
    if (e.key === "ArrowLeft" && dirRef.current[1] === 0) setDir([0, -1]);
    if (e.key === "ArrowRight" && dirRef.current[1] === 0) setDir([0, 1]);
  };

  const restart = () => {
    setSnake([
      [7, 7],
      [7, 6],
      [7, 5],
    ]);
    setFood([4, 4]);
    setDir([0, 1]);
    setGameOver(false);
    setScore(0);
    setIsPlaying(true);
  };

  return (
    <LabFrame
      title="Assembly Snake Engine"
      badge="x86 REGISTERS"
      concept="VGA Video Memory & Timer Interrupts"
      rules={[
        "Simulates direct VGA memory writing without high-level runtime overhead.",
        "CPU timer ticks (INT 1Ah) drive frame updates; keyboard interrupts (INT 16h) update direction vectors.",
        "Coordinates wrap around screen bounds through register modulo arithmetic.",
      ]}
      bestScoreLabel="High Score"
      bestScoreValue={`${bestScore} pts`}
      onReset={restart}
    >
      <div
        className="lab-container font-mono"
        onKeyDown={handleKeyDown}
        tabIndex={0}
        aria-label="Assembly Snake Mini Game"
      >
        <div className="lab-header-row">
          <span className="lab-badge">
            SCORE: {score} | LEN: {snake.length}
          </span>
          <span className="lab-status-badge">
            EAX: 0x13 | EBX: 0x{score.toString(16).padStart(2, "0")}
          </span>
        </div>

        <div className="snake-grid-frame">
          <div
            className="snake-board"
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              aspectRatio: "1",
              maxWidth: "200px",
              margin: "0 auto",
              gap: "2px",
              background: "rgb(var(--bg-rgb) / .8)",
              padding: "4px",
              borderRadius: "8px",
              border: "1px solid var(--line)",
            }}
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
              const r = Math.floor(idx / GRID_SIZE);
              const c = idx % GRID_SIZE;
              const isHead = snake[0][0] === r && snake[0][1] === c;
              const isBody = snake.slice(1).some(([sr, sc]) => sr === r && sc === c);
              const isFood = food[0] === r && food[1] === c;

              return (
                <div
                  key={idx}
                  style={{
                    aspectRatio: "1",
                    borderRadius: "2px",
                    backgroundColor: isHead
                      ? "var(--signal)"
                      : isBody
                      ? "rgb(var(--signal-rgb) / .6)"
                      : isFood
                      ? "var(--ink)"
                      : "transparent",
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Controls */}
        <div className="snake-controls-wrap">
          {!isPlaying ? (
            <button type="button" onClick={restart} className="lab-action-btn">
              {gameOver ? "Restart Snake (INT 19h)" : "Start Game (Arrow Keys / D-Pad)"}
            </button>
          ) : (
            <div className="dpad-buttons">
              <button
                type="button"
                onClick={() => dirRef.current[0] === 0 && setDir([-1, 0])}
                className="dpad-btn"
                aria-label="Up"
              >
                ▲
              </button>
              <div className="dpad-row">
                <button
                  type="button"
                  onClick={() => dirRef.current[1] === 0 && setDir([0, -1])}
                  className="dpad-btn"
                  aria-label="Left"
                >
                  ◀
                </button>
                <button
                  type="button"
                  onClick={() => dirRef.current[0] === 0 && setDir([1, 0])}
                  className="dpad-btn"
                  aria-label="Down"
                >
                  ▼
                </button>
                <button
                  type="button"
                  onClick={() => dirRef.current[1] === 0 && setDir([0, 1])}
                  className="dpad-btn"
                  aria-label="Right"
                >
                  ▶
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </LabFrame>
  );
}

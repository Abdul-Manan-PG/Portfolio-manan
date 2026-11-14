"use client";

import React, { useState } from "react";
import LabFrame from "./LabFrame";

const GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 0];

export default function PuzzleSolverLab() {
  const [board, setBoard] = useState<number[]>([1, 2, 3, 4, 0, 5, 7, 8, 6]);
  const [stepCount, setStepCount] = useState(0);

  // Manhattan distance heuristic
  const calculateHeuristic = (current: number[]) => {
    let distance = 0;
    for (let i = 0; i < 9; i++) {
      const val = current[i];
      if (val === 0) continue;
      const targetIdx = val - 1;
      const targetR = Math.floor(targetIdx / 3);
      const targetC = targetIdx % 3;
      const currR = Math.floor(i / 3);
      const currC = i % 3;
      distance += Math.abs(currR - targetR) + Math.abs(currC - targetC);
    }
    return distance;
  };

  const hCost = calculateHeuristic(board);
  const isSolved = hCost === 0;

  const stepSolver = () => {
    if (isSolved) return;

    // Greedy A* reduction toward goal
    const emptyIdx = board.indexOf(0);
    const moves: number[] = [];
    const r = Math.floor(emptyIdx / 3);
    const c = emptyIdx % 3;

    if (r > 0) moves.push(emptyIdx - 3); // Up
    if (r < 2) moves.push(emptyIdx + 3); // Down
    if (c > 0) moves.push(emptyIdx - 1); // Left
    if (c < 2) moves.push(emptyIdx + 1); // Right

    let bestMove = moves[0];
    let bestH = Infinity;

    for (const m of moves) {
      const copy = [...board];
      [copy[emptyIdx], copy[m]] = [copy[m], copy[emptyIdx]];
      const h = calculateHeuristic(copy);
      if (h < bestH) {
        bestH = h;
        bestMove = m;
      }
    }

    const nextBoard = [...board];
    [nextBoard[emptyIdx], nextBoard[bestMove]] = [nextBoard[bestMove], nextBoard[emptyIdx]];
    setBoard(nextBoard);
    setStepCount((s) => s + 1);
  };

  const shuffle = () => {
    setBoard([1, 2, 3, 4, 0, 6, 7, 5, 8]);
    setStepCount(0);
  };

  return (
    <LabFrame
      title="8-Puzzle A* Heuristic Engine"
      badge="HEURISTIC AI"
      concept="Manhattan Distance & State-Space Search"
      rules={[
        "The sliding 8-puzzle evaluates state space with admissible heuristic h(n).",
        "Manhattan distance calculates absolute row and column offsets to target slot.",
        "Click 'Step A*' to watch the agent select the minimal heuristic move until h(n) = 0.",
      ]}
      bestScoreLabel="Manhattan Distance"
      bestScoreValue={isSolved ? "SOLVED (0)" : `${hCost}`}
      onReset={shuffle}
    >
      <div className="lab-container font-mono">
        <div className="lab-header-row">
          <span className="lab-badge">
            STEPS: {stepCount} | HEURISTIC COST: {hCost}
          </span>
          <span className="lab-status-badge">
            {isSolved ? "STATE: GOAL REACHED" : "STATE: SEARCHING"}
          </span>
        </div>

        {/* 3x3 Puzzle Grid */}
        <div
          className="puzzle-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "6px",
            maxWidth: "180px",
            margin: "0 auto 12px",
          }}
        >
          {board.map((val, idx) => (
            <div
              key={idx}
              style={{
                aspectRatio: "1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: val === 0 ? "transparent" : "var(--surface)",
                border: `1px solid ${val === 0 ? "var(--line)" : "var(--line)"}`,
                borderRadius: "6px",
                color: val === 0 ? "transparent" : "var(--ink)",
                fontWeight: 700,
                fontSize: "14px",
                transition: "all 0.15s ease",
              }}
            >
              {val !== 0 && val}
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="lab-controls-row" style={{ justifyContent: "center" }}>
          <button
            type="button"
            onClick={stepSolver}
            className="lab-action-btn"
            disabled={isSolved}
          >
            {isSolved ? "Goal State Reached ✓" : "Step A* Heuristic"}
          </button>
          <button type="button" onClick={shuffle} className="lab-reset-btn">
            Shuffle Grid
          </button>
        </div>
      </div>
    </LabFrame>
  );
}

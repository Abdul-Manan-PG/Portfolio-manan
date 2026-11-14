"use client";

import React, { useState } from "react";
import LabFrame from "./LabFrame";

export default function GuessGameLab() {
  const [target, setTarget] = useState(() => Math.floor(Math.random() * 100) + 1);
  const [inputVal, setInputVal] = useState("");
  const [log, setLog] = useState<string[]>([
    "Terminal Number Guessing Engine (Python simulation)",
    "Target selected between 1 and 100. Enter your guess:",
  ]);
  const [attempts, setAttempts] = useState(0);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(inputVal, 10);
    if (isNaN(num) || num < 1 || num > 100) {
      setLog((prev) => [...prev, `> ${inputVal}: Invalid input. Enter 1-100.`]);
      setInputVal("");
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (num === target) {
      setLog((prev) => [
        ...prev,
        `> Guess: ${num} -> 🎉 [CORRECT] Found target in ${nextAttempts} attempts!`,
      ]);
      setSolved(true);
      if (bestScore === null || nextAttempts < bestScore) {
        setBestScore(nextAttempts);
      }
    } else if (num < target) {
      setLog((prev) => [...prev, `> Guess: ${num} -> [TOO LOW] Try higher.`]);
    } else {
      setLog((prev) => [...prev, `> Guess: ${num} -> [TOO HIGH] Try lower.`]);
    }
    setInputVal("");
  };

  const resetGame = () => {
    setTarget(Math.floor(Math.random() * 100) + 1);
    setAttempts(0);
    setSolved(false);
    setInputVal("");
    setLog([
      "Game reset. New target selected between 1 and 100.",
      "Enter your guess:",
    ]);
  };

  return (
    <LabFrame
      title="Number Guessing Engine"
      badge="PYTHON LOGIC"
      concept="Binary Search · O(log n)"
      rules={[
        "Target is pseudo-randomly assigned between 1 and 100 at genesis.",
        "Optimal binary search bounds the problem: bisecting intervals guarantees solution in ≤ 7 attempts.",
        "Directional feedback steers the search space until exact integer convergence.",
      ]}
      bestScoreLabel="Fewest Attempts"
      bestScoreValue={bestScore ? `${bestScore} tries` : "--"}
      onReset={resetGame}
    >
      <div className="lab-container font-mono">
        <div className="lab-terminal-output" tabIndex={0} aria-label="Terminal output">
          {log.slice(-5).map((line, idx) => (
            <div key={idx} className="lab-term-line">
              {line}
            </div>
          ))}
        </div>

        <form onSubmit={handleGuess} className="lab-input-row">
          <span className="lab-prompt">$</span>
          <input
            type="number"
            min="1"
            max="100"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="1-100"
            className="lab-input"
            disabled={solved}
            autoFocus={false}
          />
          <button type="submit" className="lab-action-btn" disabled={solved}>
            Guess
          </button>
          {solved && (
            <button type="button" onClick={resetGame} className="lab-reset-btn">
              Play Again
            </button>
          )}
        </form>
      </div>
    </LabFrame>
  );
}

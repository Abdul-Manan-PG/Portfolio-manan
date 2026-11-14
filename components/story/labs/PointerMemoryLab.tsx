"use client";

import React, { useState } from "react";
import LabFrame from "./LabFrame";

export default function PointerMemoryLab() {
  const [price, setPrice] = useState(14.5);
  const [lastAddress, setLastAddress] = useState("0x7ffee14a");
  const [isDerefActive, setIsDerefActive] = useState(false);
  const [history, setHistory] = useState<string[]>([
    "Stack initialized at frame 0x7ffee140",
    "Medicine med = { id: 101, price: 14.50 }",
    "Medicine* ptr = &med (holds 0x7ffee14a)",
  ]);

  const updateViaPointer = (newVal: number) => {
    setIsDerefActive(true);
    setPrice(newVal);
    setHistory((prev) => [
      ...prev,
      `*ptr = ${newVal.toFixed(2)} (dereferenced ${lastAddress} directly in memory)`,
    ]);
    setTimeout(() => setIsDerefActive(false), 800);
  };

  const reallocate = () => {
    const randomHex = "0x7ffee" + Math.floor(Math.random() * 0x8fff + 0x1000).toString(16);
    setLastAddress(randomHex);
    setPrice(12.0);
    setHistory((prev) => [
      ...prev,
      `Reallocated stack block -> new &med address: ${randomHex}`,
    ]);
  };

  const resetAll = () => {
    setPrice(14.5);
    setLastAddress("0x7ffee14a");
    setHistory([
      "Stack reset to default frame 0x7ffee140",
      "Medicine med = { id: 101, price: 14.50 }",
      "Medicine* ptr = &med (holds 0x7ffee14a)",
    ]);
  };

  return (
    <LabFrame
      title="C++ Memory Visualizer"
      badge="C++ LOW-LEVEL"
      concept="Stack Frames & Pointer Dereferencing"
      rules={[
        "Struct members occupy contiguous memory offsets in the local stack frame.",
        "Pointer `Medicine* ptr` stores the raw 64-bit hexadecimal address of `med.price`.",
        "Direct dereferencing `*ptr = value` mutates the underlying memory cell immediately.",
      ]}
      bestScoreLabel="Target Pointer"
      bestScoreValue={lastAddress}
      onReset={resetAll}
    >
      <div className="lab-container font-mono">
        <div className="memory-grid">
          {/* Variable Slot 1: ID */}
          <div className="memory-cell">
            <div className="mem-addr">0x7ffee144</div>
            <div className="mem-var-name">med.id (int)</div>
            <div className="mem-val">101</div>
          </div>

          {/* Variable Slot 2: Price (pointed to) */}
          <div className={`memory-cell target-cell${isDerefActive ? " pulse-highlight" : ""}`}>
            <div className="mem-addr">{lastAddress}</div>
            <div className="mem-var-name">med.price (double)</div>
            <div className="mem-val highlight">${price.toFixed(2)}</div>
          </div>

          {/* Pointer Slot */}
          <div className="memory-cell pointer-cell">
            <div className="mem-addr">0x7ffee150</div>
            <div className="mem-var-name">Medicine* ptr</div>
            <div className="mem-val ptr-val">{lastAddress}</div>
          </div>
        </div>

        {/* Pointer Controls */}
        <div className="lab-controls-row">
          <button
            type="button"
            onClick={() => updateViaPointer(Number((price + 2.5).toFixed(2)))}
            className="lab-action-btn"
          >
            *ptr += 2.50 (Dereference)
          </button>
          <button
            type="button"
            onClick={() => updateViaPointer(Number((price > 5 ? price - 1.75 : 19.99).toFixed(2)))}
            className="lab-action-btn secondary"
          >
            *ptr -= 1.75
          </button>
          <button
            type="button"
            onClick={reallocate}
            className="lab-reset-btn"
            title="Simulate new stack allocation"
          >
            New Stack Frame
          </button>
        </div>

        {/* Live log */}
        <div className="lab-terminal-output mini">
          {history.slice(-3).map((item, idx) => (
            <div key={idx} className="lab-term-line">
              &gt; {item}
            </div>
          ))}
        </div>
      </div>
    </LabFrame>
  );
}

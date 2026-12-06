import React, { useState } from "react";

const modes = [
  {
    label: "Shared accounting",
    title: "Both fills write the same ledger.",
    note: "Even with separate makers and traders, updating common fee and cash totals makes one fill wait.",
  },
  {
    label: "Partitioned fees",
    title: "Disjoint fills can execute in parallel.",
    note: "Each trade debits its trader and accrues its fee to a counter. If neither trade writes an account the other needs, the runtime can schedule them independently.",
  },
  {
    label: "Shared nominee",
    title: "A common maker still creates a lock.",
    note: "JIT transactions reserve writable accounts before selecting a winner. Even an unused nominee can serialize two fills. Fee-counter collisions and shared risk pages can do the same.",
  },
];
function Node({ x, y, width, label, highlight = false }) {
  return (
    <g className={highlight ? "lock-node hot" : "lock-node"}>
      <rect x={x} y={y - 16} width={width} height="32" rx="3" />
      <text x={x + width / 2} y={y + 4} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}
export function ParallelClearing() {
  const [mode, setMode] = useState(1);
  const shared = mode !== 1;
  return (
    <div className="parallel-figure">
      <div className="case-select" role="group" aria-label="Accounting design">
        {modes.map((m, i) => (
          <button
            key={m.label}
            aria-pressed={mode === i}
            onClick={() => setMode(i)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <svg
        key={mode}
        viewBox="0 0 480 178"
        role="img"
        aria-label={modes[mode].title}
      >
        <text x="17" y="25">
          TRANSACTION
        </text>
        <text x="166" y="25">
          WRITE ACCESS
        </text>
        <text x="346" y="25">
          {mode === 0 ? "FEE POSTING" : "FEE ACCRUAL"}
        </text>
        {[65, 135].map((y, i) => (
          <g key={y}>
            <path
              d={`M97 ${y}C131 ${y} 131 ${shared ? 100 : y} 162 ${shared ? 100 : y} M287 ${shared ? 100 : y}C318 ${shared ? 100 : y} 319 ${mode === 0 ? 100 : y} 344 ${mode === 0 ? 100 : y}`}
              className="lock-wire"
              pathLength="1"
            />
            <Node x={12} y={y} width={85} label={"Trade " + (i ? "B" : "A")} />
            {mode !== 0 && (
              <Node
                x={344}
                y={y}
                width={124}
                label={"Counter " + (i ? "B" : "A")}
              />
            )}
            {!shared && (
              <Node
                x={162}
                y={y}
                width={125}
                label={"Maker lane " + (i ? "B" : "A")}
              />
            )}
          </g>
        ))}
        {shared && (
          <Node
            x={162}
            y={100}
            width={125}
            label={mode === 0 ? "Cash ledger" : "Same nominee"}
            highlight
          />
        )}
        {mode === 0 && (
          <Node x={344} y={100} width={124} label="Market fees" highlight />
        )}
      </svg>
      <div className="custody-line">
        <strong>Common collateral vault</strong>
        <span>Tokens stay in custody during ordinary fills.</span>
      </div>
      <div aria-live="polite" className="parallel-note">
        <strong>{modes[mode].title}</strong>
        <p>{modes[mode].note}</p>
      </div>
    </div>
  );
}

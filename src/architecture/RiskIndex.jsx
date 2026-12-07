import React, { useState } from "react";

const positions = [
  { key: 81, shard: 0 },
  { key: 83, shard: 1 },
  { key: 85, shard: 1 },
  { key: 86.5, shard: 0 },
  { key: 88.6, shard: 0 },
  { key: 89.3, shard: 1 },
  { key: 90.8, shard: 0 },
  { key: 93, shard: 0, selected: true },
  { key: 94.9, shard: 1 },
];
const cases = [
  {
    name: "Initial book",
    mark: 108,
    title: "Every cohort clears the threshold.",
    body: "Each dot is an isolated long. Its risk key depends on its entry, funded balance and obligations.",
  },
  {
    name: "Price falls",
    mark: 100,
    title: "A price move narrows the search.",
    body: "The 88–92 band straddles the threshold. Its members need individual checks. Clearing verifies exact maintenance before a forced transfer.",
  },
  {
    name: "Add collateral",
    mark: 100,
    title: "More collateral moves one position.",
    body: "Eight units added to the highlighted one-lot long move its key from 93 to 85. The balance and its index membership change in the same transaction.",
  },
];
const bins = [80, 84, 88, 92];
const scale = (k) => 56 + (k - 80) * 19;
export function RiskIndex() {
  const [step, setStep] = useState(1);
  const state = cases[step],
    threshold = state.mark * 0.9;
  return (
    <div className="risk-instrument">
      <div className="figure-top">
        <strong>Isolated longs</strong>
        <span>Illustrative risk index</span>
      </div>
      <div className="risk-metrics">
        <span>
          Oracle mark <b>{state.mark}</b>
        </span>
        <span>
          Risk threshold <b>{+threshold.toFixed(1)}</b>
        </span>
      </div>
      <svg
        viewBox="0 0 430 180"
        role="img"
        aria-label={
          "Risk keys on two shards. " + state.title + " " + state.body
        }
      >
        {bins.map((k) => (
          <g key={k}>
            <rect
              x={scale(k)}
              y="36"
              width="75"
              height="95"
              className={k + 4 > threshold ? "band band-review" : "band"}
            />
            <text x={scale(k) + 37} y="152" textAnchor="middle">
              {k}–{k + 4}
            </text>
          </g>
        ))}
        <text x="8" y="27">
          Shard
        </text>
        <text x="20" y="69">
          A
        </text>
        <text x="20" y="114">
          B
        </text>
        {[65, 110].map((y) => (
          <path key={y} d={`M56 ${y}H359`} className="shard-rule" />
        ))}
        {positions.map((p) => (
          <g
            key={p.key}
            className="position-dot"
            style={{
              transform: `translate(${scale(p.selected && step === 2 ? 85 : p.key)}px, ${p.shard ? 110 : 65}px)`,
            }}
          >
            <circle
              r={p.selected ? 7 : 4}
              className={p.selected ? "moving-member" : "member"}
            />
          </g>
        ))}
        <g
          className="risk-cursor"
          style={{ transform: `translateX(${scale(threshold)}px)` }}
        >
          <path d="M0 29V133" />
          <path d="M-4 23H4L0 29Z" />
        </g>
      </svg>
      <p className="risk-legend">
        Risk-key bands · 10% maintenance, zero funding. Shaded bands are
        candidates for review.
      </p>
      <div
        className="case-select"
        role="group"
        aria-label="Risk index scenario"
      >
        {cases.map((c, i) => (
          <button
            key={c.name}
            aria-pressed={i === step}
            onClick={() => setStep(i)}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="risk-explanation" aria-live="polite">
        <strong>{state.title}</strong>
        <p>{state.body}</p>
      </div>
    </div>
  );
}

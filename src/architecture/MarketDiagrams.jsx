import React from "react";

function Diagram({ description, children }) {
  return (
    <svg
      viewBox="0 0 320 180"
      role="img"
      aria-label={description}
      className="market-diagram"
    >
      {children}
    </svg>
  );
}

export function BookDiagram() {
  const sides = [
    {
      side: "Bid",
      levels: [
        [99, 4],
        [98, 7],
        [97, 9],
      ],
    },
    {
      side: "Ask",
      levels: [
        [100, 3],
        [101, 6],
        [102, 8],
      ],
    },
  ];
  return (
    <Diagram description="Illustrative depth. Best bid 99 USDC for four lots and best ask 100 for three lots. Longer bars represent more lots.">
      <text x="16" y="23" className="diagram-heading">
        Resting depth
      </text>
      {sides.map(({ side, levels }, column) => (
        <g key={side} transform={`translate(${column * 150 + 16},0)`}>
          <text y="52" className="diagram-muted">
            {side} · USDC
          </text>
          {levels.map(([price, quantity], i) => (
            <g key={price} transform={`translate(0,${65 + i * 28})`}>
              <rect
                width={quantity * 14}
                height="23"
                rx="2"
                className={column ? "depth-ask" : "depth-bid"}
              />
              <text x="5" y="16">
                {price}
              </text>
              <text x="133" y="16" textAnchor="end">
                {quantity} lots
              </text>
            </g>
          ))}
        </g>
      ))}
      <text x="16" y="168" className="diagram-muted">
        Spread · 1 USDC
      </text>
    </Diagram>
  );
}

export function PoolDiagram() {
  const x = (reserve) => 52 + (reserve - 6) * 34;
  const y = (reserve) => 137 - (1000 / reserve - 80) * 0.95;
  const curve = Array.from({ length: 61 }, (_, i) => {
    const reserve = 6 + i / 10;
    return (i ? "L" : "M") + x(reserve) + " " + y(reserve);
  }).join(" ");
  return (
    <Diagram description="Illustrative constant-product pool before fees. Buying two base units moves reserves from 10 base and 100 quote to 8 base and 125 quote.">
      <text x="16" y="23" className="diagram-heading">
        Pool reserves
      </text>
      <text x="16" y="47" className="diagram-muted">
        Quote
      </text>
      <path d="M44 53V138H294" className="diagram-guide" />
      <path d={curve} className="reserve-curve" />
      {[
        [8, 125],
        [10, 100],
      ].map(([base, quote]) => (
        <g key={base}>
          <path d={`M44 ${y(base)}H${x(base)}V138`} className="reserve-guide" />
          <circle cx={x(base)} cy={y(base)} r="4" className="reserve-point" />
          <text x="38" y={y(base) + 4} textAnchor="end">
            {quote}
          </text>
          <text x={x(base)} y="155" textAnchor="middle">
            {base}
          </text>
        </g>
      ))}
      <text x="294" y="155" textAnchor="end" className="diagram-muted">
        Base
      </text>
      <text x="16" y="174" className="diagram-muted">
        Buy 2 base · pay 25 quote
      </text>
    </Diagram>
  );
}

export function DirectDiagram() {
  return (
    <Diagram description="Illustrative ten-lot buy. Maker A supplies four lots at 100 and maker B six at 101. Maker C asks 102 and is unused.">
      <text x="16" y="23" className="diagram-heading">
        One buy · 10 lots
      </text>
      <text x="16" y="49" className="diagram-muted">
        Maker / ask
      </text>
      {[
        [100, 4],
        [101, 6],
        [102, 0],
      ].map(([price, qty], i) => {
        const y = 68 + i * 32;
        return (
          <g key={price}>
            <text x="16" y={y + 4}>
              {["A", "B", "C"][i]} · {price}
            </text>
            <text x="83" y={y + 4} className="diagram-muted">
              {qty} lots
            </text>
            <path
              d={qty ? `M144 ${y}C181 ${y} 179 96 220 96` : `M144 ${y}h40`}
              className={qty ? "quote-leg" : "reserve-guide"}
            />
          </g>
        );
      })}
      <rect x="220" y="79" width="84" height="34" rx="5" className="fill-box" />
      <text x="262" y="101" textAnchor="middle">
        10 lots
      </text>
      <text x="16" y="168" className="diagram-muted">
        Average fill · 100.60 per lot
      </text>
    </Diagram>
  );
}

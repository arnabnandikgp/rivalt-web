import React from "react";

const systems = [
  {
    title: "Orderbook",
    body: "Bids and asks meet under a market’s matching rules. Maker books and splines can add richer ways to quote.",
  },
  {
    title: "Shared-pool AMM",
    body: "Traders face a pool. Its inventory and pricing rules determine the terms of the trade.",
  },
  {
    title: "Direct quoting",
    body: "Makers publish prices against their own capital. Rivalt compares those quotes on-chain and can split one order across makers.",
  },
];
function StructureDrawing({ kind }) {
  return (
    <svg viewBox="0 0 204 62" aria-hidden="true" className="structure-drawing">
      {kind === 0 && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path
                d={`M${27 - i * 7} ${14 + i * 12}H99`}
                className="structure-ink"
              />
              <path
                d={`M111 ${22 + i * 12}h${45 + i * 10}`}
                className="structure-rust"
              />
            </g>
          ))}
          <path d="M105 4v51" className="structure-rule" />
        </g>
      )}
      {kind === 1 && (
        <g>
          <path d="M10 29h37m109 0h37" className="structure-rule" />
          {[0, 9, 18].map((offset) => (
            <ellipse
              key={offset}
              cx="102"
              cy={19 + offset}
              rx="48"
              ry="12"
              className="pool-ring"
            />
          ))}
        </g>
      )}
      {kind === 2 && (
        <g>
          {[12, 31, 50].map((y, i) => (
            <g key={y}>
              <rect
                x="10"
                y={y - 3}
                height="6"
                width="16"
                fill={i === 1 ? "var(--r-rust)" : "var(--r-ink)"}
              />
              <path
                d={`M30 ${y}H53C82 ${y} 83 31 112 31H145`}
                className={i === 1 ? "structure-rust" : "structure-rule"}
              />
            </g>
          ))}
          <circle cx="160" cy="31" r="13" className="pool-ring" />
          <circle cx="160" cy="31" r="5" fill="var(--r-rust)" />
        </g>
      )}
    </svg>
  );
}
export function MarketStructures() {
  return (
    <div className="market-structures">
      {systems.map((v, i) => (
        <article key={v.title} className={i === 2 ? "direct-model" : undefined}>
          <StructureDrawing kind={i} />
          {i === 2 && <span className="model-label">Rivalt’s approach</span>}
          <h3>{v.title}</h3>
          <p>{v.body}</p>
          {i < 2 && (
            <span className="model-arrow" aria-hidden="true">
              →
            </span>
          )}
        </article>
      ))}
    </div>
  );
}

import React from "react";

const systems = [
  {
    art: "book",
    title: "Orderbook",
    body: "Bids and asks meet under a market’s matching rules. Maker books and splines can add richer ways to quote.",
  },
  {
    art: "pool",
    title: "Shared-pool AMM",
    body: "Traders face a pool. Its inventory and pricing rules determine the terms of the trade.",
  },
  {
    art: "quotes",
    title: "Direct quoting",
    body: "Makers publish prices against their own capital. Rivalt compares those quotes on-chain and can split one order across makers.",
  },
];
export function MarketStructures() {
  return (
    <div className="market-structures">
      {systems.map((v, i) => (
        <article key={v.title} className={i === 2 ? "direct-model" : undefined}>
          <img
            className="market-art"
            src={`/art/${v.art}.webp`}
            alt=""
            width="620"
            height="620"
            loading="lazy"
          />
          <div className="model-copy">
            {i === 2 && <span className="model-label">Rivalt’s approach</span>}
            <h3>{v.title}</h3>
            <p>{v.body}</p>
          </div>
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

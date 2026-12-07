import React from "react";
import { ArrowRight } from "lucide-react";
import { BookDiagram, PoolDiagram, DirectDiagram } from "./MarketDiagrams.jsx";

const systems = [
  {
    Diagram: BookDiagram,
    title: "Orderbook",
    body: "Bids and asks meet under a market’s matching rules. Maker books and splines can add richer ways to quote.",
  },
  {
    Diagram: PoolDiagram,
    title: "Shared-pool AMM",
    body: "One pool takes the other side. In this example, buying base changes its reserves and moves the next price.",
  },
  {
    Diagram: DirectDiagram,
    title: "Direct quoting",
    body: "Firms and pools publish quotes against their own funded lanes. Rivalt can split a trade between them under one set of margin rules.",
  },
];
export function MarketStructures() {
  return (
    <div className="market-structures">
      {systems.map((v, i) => (
        <React.Fragment key={v.title}>
          {i > 0 && (
            <span className="model-arrow" aria-hidden="true">
              <ArrowRight size={22} strokeWidth={2.5} />
            </span>
          )}
          <article className={i === 2 ? "direct-model" : undefined}>
            <v.Diagram />
            <div className="model-copy">
              {i === 2 && <span className="model-label">Rivalt’s approach</span>}
              <h3>{v.title}</h3>
              <p>{v.body}</p>
            </div>
          </article>
        </React.Fragment>
      ))}
    </div>
  );
}

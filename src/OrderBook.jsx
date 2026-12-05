import React from "react";
import { Layers3 } from "lucide-react";
import { assets, usd, ladder } from "./market.js";

export function OrderBook({ book, symbol, mid }) {
  function rows(side) {
    const levels = ladder(book[side]),
      max = levels.at(-1).cumulative;
    if (side === "buy") levels.reverse();
    return levels.map((row) => (
      <div
        key={row.cents}
        className={"depth-row " + (side === "buy" ? "ask" : "bid")}
      >
        <i style={{ width: (row.cumulative / max) * 100 + "%" }} />
        <span>{usd(row.cents / 100)}</span>
        <span>
          {(row.lots * assets[symbol].step).toFixed(assets[symbol].decimals)}
        </span>
        <span>
          {(row.cumulative * assets[symbol].step).toFixed(
            assets[symbol].decimals,
          )}
        </span>
      </div>
    ));
  }
  return (
    <section className="book panel" aria-label="Aggregated maker depth">
      <div className="panel-title">
        <Layers3 size={16} />
        <h2>Maker depth</h2>
      </div>
      <div className="book-label">Aggregated simulated quotes</div>
      <div className="book-cols">
        <span>Price · USD</span>
        <span>Size · {symbol}</span>
        <span>Total</span>
      </div>
      {rows("buy")}
      <div className="book-mid">
        <b>{usd(mid)}</b>
        <small>Mid price</small>
      </div>
      {rows("sell")}
    </section>
  );
}

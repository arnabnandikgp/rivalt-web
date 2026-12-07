import React, { useState } from "react";
import { Layers3 } from "lucide-react";
import { assets, usd, ladder } from "./market.js";

export function OrderBook({ book, symbol, mid }) {
  const [cash, setCash] = useState(true);
  const spread = (book.buy[0].cents - book.sell[0].cents) / 100;
  function rows(side) {
    const levels = ladder(book[side]),
      max = levels.at(-1).cumulative;
    let total = 0;
    const display = levels.map((row) => {
      const amount =
        row.lots * assets[symbol].step * (cash ? row.cents / 100 : 1);
      total += amount;
      return { ...row, amount, total };
    });
    if (side === "buy") display.reverse();
    return display.map((row) => (
      <div
        key={row.cents}
        className={"depth-row " + (side === "buy" ? "ask" : "bid")}
      >
        <i style={{ width: (row.cumulative / max) * 100 + "%" }} />
        <span>{usd(row.cents / 100)}</span>
        <span>{usd(row.amount, cash ? 0 : assets[symbol].decimals)}</span>
        <span>{usd(row.total, cash ? 0 : assets[symbol].decimals)}</span>
      </div>
    ));
  }
  return (
    <section className="book panel" aria-label="Aggregated maker depth">
      <div className="panel-title">
        <Layers3 size={16} />
        <h2>Maker depth</h2>
        <button
          className="book-unit"
          aria-label="Change depth units"
          onClick={() => setCash(!cash)}
        >
          {cash ? "USD" : symbol} ⇄
        </button>
      </div>
      <div className="book-label">Aggregated simulated quotes</div>
      <div className="book-cols">
        <span>Price · USD</span>
        <span>Size</span>
        <span>Total</span>
      </div>
      {rows("buy")}
      <div className="book-mid">
        <b>{usd(spread)}</b>
        <small>Spread</small>
        <b>{((spread / mid) * 100).toFixed(3)}%</b>
      </div>
      {rows("sell")}
    </section>
  );
}

import React, { useState } from "react";
import { Layers3 } from "lucide-react";
import { assets, usd, ladder } from "./market.js";

export function OrderBook({ book, symbol, mid, orderSide, fills = [] }) {
  const [cash, setCash] = useState(true);
  const { step, decimals } = assets[symbol];
  const fillByPrice = new Map(fills.map(({ cents, lots }) => [cents, lots]));
  const spread = (book.buy[0].cents - book.sell[0].cents) / 100;
  function rows(side) {
    const levels = ladder(book[side]),
      max = levels.at(-1).cumulative;
    let total = 0;
    const display = levels.map((row) => {
      const unitsPerLot = step * (cash ? row.cents / 100 : 1);
      const amount = row.lots * unitsPerLot;
      const fillLots = side === orderSide ? fillByPrice.get(row.cents) ?? 0 : 0;
      total += amount;
      return {
        ...row,
        amount,
        total,
        fillLots,
        fillAmount: fillLots * unitsPerLot,
      };
    });
    if (side === "buy") display.reverse();
    return display.map((row) => (
      <div
        key={row.cents}
        className={"depth-row " + (side === "buy" ? "ask" : "bid")}
        data-filled={row.fillLots > 0 ? true : undefined}
      >
        <i style={{ width: (row.cumulative / max) * 100 + "%" }} />
        <span>{usd(row.cents / 100)}</span>
        <span>{usd(row.amount, cash ? 0 : decimals)}</span>
        <span
          className="depth-fill"
          title={
            row.fillLots
              ? `${usd(row.fillLots * step, decimals)} ${symbol} in your simulated fill`
              : undefined
          }
        >
          {row.fillLots ? usd(row.fillAmount, cash ? 0 : decimals) : "—"}
        </span>
        <span>{usd(row.total, cash ? 0 : decimals)}</span>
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
        <span>Price ($)</span>
        <span>Size</span>
        <span>Your fill</span>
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

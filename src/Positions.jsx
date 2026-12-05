import React, { useState } from "react";
import { usd, snapshot } from "./market.js";

export function Positions({ markets }) {
  const [tab, setTab] = useState("Open positions");
  const closed = tab === "Position history";
  return (
    <section className="positions panel">
      <div className="position-head">
        <div className="tabs">
          {["Open positions", "Position history"].map((t) => (
            <button
              key={t}
              className={tab === t ? "active" : ""}
              aria-pressed={tab === t}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <span className="sample-tag">Example account</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {[
                "Market",
                "Side",
                "Size",
                "Entry price",
                closed ? "Exit price" : "Oracle mark",
                closed ? "Realized P&L" : "Unrealized P&L",
              ].map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(closed
              ? [{ s: "ETH", long: true, q: 1.2, entry: 0.98, exit: 1.01 }]
              : [
                  { s: "BTC", long: true, q: 0.12, entry: 0.985 },
                  { s: "ETH", long: false, q: 1.5, entry: 1.015 },
                ]
            ).map(({ s, long, q, entry, exit }) => {
              const price = snapshot[s].value * entry,
                current = closed
                  ? snapshot[s].value * exit
                  : markets[s].point.value;
              const pnl = (current - price) * q * (long ? 1 : -1);
              return (
                <tr key={s}>
                  <td>
                    <b>{s}-PERP</b>
                  </td>
                  <td className={long ? "positive" : "negative"}>
                    {long ? "Long" : "Short"}
                  </td>
                  <td>
                    {q} {s}
                  </td>
                  <td>{usd(price)}</td>
                  <td>{usd(current)}</td>
                  <td className={pnl >= 0 ? "positive" : "negative"}>
                    {pnl >= 0 ? "+" : "−"}${usd(Math.abs(pnl))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

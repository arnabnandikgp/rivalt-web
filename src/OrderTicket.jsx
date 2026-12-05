import React, { useState } from "react";
import { ArrowUpRight, Check, Info, GitMerge } from "lucide-react";
import { assets, usd, preview } from "./market.js";
import { Modal } from "./shared.jsx";

export function OrderTicket({ symbol, book, mid }) {
  const [side, setSide] = useState("buy"),
    [size, setSize] = useState(symbol === "BTC" ? "0.1" : "1");
  const [review, setReview] = useState(null);
  const result = preview(symbol, side, size, book, mid);
  const ok = !result.error;
  return (
    <section className="ticket panel">
      <div className="panel-title">
        <GitMerge size={16} />
        <h2>Order intent</h2>
      </div>
      <div className="ticket-body">
        <div className="side-pick">
          {["buy", "sell"].map((s) => (
            <button
              key={s}
              aria-pressed={side === s}
              className={s + (side === s ? " active" : "")}
              onClick={() => setSide(s)}
            >
              {s === "buy" ? "Buy / Long" : "Sell / Short"}
            </button>
          ))}
        </div>
        <div className="order-type">
          Market <span>Fill or kill</span>
        </div>
        <label className="field-label" htmlFor="size">
          Order size
        </label>
        <div className="size-input">
          <input
            id="size"
            autoComplete="off"
            inputMode="decimal"
            value={size}
            aria-invalid={!ok}
            aria-describedby={ok ? undefined : "size-error"}
            onChange={(e) => setSize(e.target.value)}
          />
          <b>{symbol}</b>
        </div>
        <div className="presets">
          {(symbol === "BTC"
            ? ["0.1", "0.5", "1", "3"]
            : ["1", "5", "10", "30"]
          ).map((q) => (
            <button
              key={q}
              className={size === q ? "chosen" : ""}
              onClick={() => setSize(q)}
            >
              {q}
            </button>
          ))}
        </div>
        <dl className="summary">
          <div>
            <dt>Est. fill price</dt>
            <dd>{ok ? "$" + usd(result.average) : "—"}</dd>
          </div>
          <div>
            <dt>Price impact</dt>
            <dd>{ok ? result.impact.toFixed(3) + "%" : "—"}</dd>
          </div>
          <div>
            <dt>Taker fee · 2 bps</dt>
            <dd>{ok ? "$" + usd(result.fee) : "—"}</dd>
          </div>
          <div>
            <dt>Order value</dt>
            <dd>{ok ? "$" + usd(result.value) : "—"}</dd>
          </div>
        </dl>
        {ok ? (
          <div className="route">
            <div className="field-label">Maker allocation</div>
            <div className="route-bar">
              {result.legs.map((l, i) => (
                <i
                  key={l.maker}
                  className={"leg-" + i}
                  style={{ width: (l.quantity / result.quantity) * 100 + "%" }}
                />
              ))}
            </div>
            {result.legs.map((l, i) => (
              <div className="route-leg" key={l.maker}>
                <span>
                  <i className={"dot leg-" + i} />
                  {l.maker}
                </span>
                <b>{((l.quantity / result.quantity) * 100).toFixed(1)}%</b>
              </div>
            ))}
          </div>
        ) : (
          <p id="size-error" role="status" className="callout">
            {result.error}
          </p>
        )}
        <button
          className="action wide"
          disabled={!ok}
          onClick={() => setReview({ ...result, side })}
        >
          Preview order <ArrowUpRight size={16} />
        </button>
        <div className="ticket-note">
          <Info size={13} />
          Simulation only · No funds required
        </div>
      </div>
      {review && (
        <Modal title="Order preview" onClose={() => setReview(null)}>
          <p>
            {review.side === "buy" ? "Buy" : "Sell"} {review.quantity} {symbol}
            -PERP
          </p>
          <dl className="summary">
            <div>
              <dt>Average fill</dt>
              <dd>${usd(review.average)}</dd>
            </div>
            {review.legs.map((l) => (
              <div key={l.maker}>
                <dt>{l.maker}</dt>
                <dd>
                  {l.quantity.toFixed(assets[symbol].decimals)} {symbol}
                </dd>
              </div>
            ))}
            <div>
              <dt>Estimated fee</dt>
              <dd>${usd(review.fee)}</dd>
            </div>
          </dl>
          <p>Simulated quote. No order was submitted.</p>
          <button className="action wide" onClick={() => setReview(null)}>
            Done <Check size={16} />
          </button>
        </Modal>
      )}
    </section>
  );
}

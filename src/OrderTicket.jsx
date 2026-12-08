import React, { useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Info } from "lucide-react";
import { assets, usd } from "./market.js";
import { Modal } from "./shared.jsx";

const marginModes = {
  Cross: "Available margin is shared across positions in the cross-margin account.",
  Isolated: "Collateral assigned to this position is kept separate from other positions.",
};

export function OrderTicket({
  symbol,
  side,
  size,
  setSide,
  setSize,
  result,
  maxLots,
  marginMode,
  onMarginModeChange,
}) {
  const [review, setReview] = useState(null);
  const ok = !result.error;
  const { step, decimals } = assets[symbol];
  const lots = Math.round(Number(size) / step);
  const setLots = (amount) => setSize((amount * step).toFixed(decimals));
  return (
    <section className="ticket panel">
      <div className="panel-title">
        <h2>Order intent</h2>
      </div>
      <div className="ticket-body">
        <details
          className="margin-mode"
          onKeyDown={(event) => {
            const disclosure = event.currentTarget;
            if (event.key === "Escape" && disclosure.open) {
              disclosure.open = false;
              disclosure.querySelector("summary").focus();
            }
          }}
        >
          <summary>
            <span>Margin mode</span>
            <strong>
              {marginMode} <ChevronDown size={15} aria-hidden="true" />
            </strong>
          </summary>
          <fieldset className="margin-options">
            <legend className="sr">Margin mode</legend>
            {Object.entries(marginModes).map(([mode, description]) => (
              <label className="margin-option" key={mode}>
                <input
                  type="radio"
                  name="margin-mode"
                  checked={marginMode === mode}
                  onChange={() => onMarginModeChange(mode)}
                  aria-labelledby={`margin-mode-${mode}`}
                  aria-describedby={`margin-description-${mode}`}
                />
                <span>
                  <strong id={`margin-mode-${mode}`}>{mode}</strong>
                  <span id={`margin-description-${mode}`}>{description}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </details>
        <div className="order-type">
          <strong>Market</strong>
          <span>Fill or kill</span>
        </div>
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
        <div className="ticket-capacity">
          <span>Routable depth</span>
          <b>
            {(maxLots * step).toFixed(decimals)} {symbol}
          </b>
        </div>
        <div className="quantity-box">
          <label className="field-label" htmlFor="size">
            Order size
          </label>
          <div className="size-input">
            <b>{symbol}</b>
            <input
              id="size"
              autoComplete="off"
              inputMode="decimal"
              value={size}
              aria-invalid={!ok}
              aria-describedby={ok ? undefined : "size-error"}
              onChange={(e) => setSize(e.target.value)}
            />
          </div>
          <div className="size-value">{ok ? "$" + usd(result.value) : "—"}</div>
          <div className="size-controls">
            <input
              aria-label="Order size in lots"
              type="range"
              min="0"
              max={maxLots}
              value={
                Number.isFinite(lots) ? Math.max(0, Math.min(maxLots, lots)) : 0
              }
              aria-valuetext={size + " " + symbol}
              onChange={(e) => setLots(Number(e.target.value))}
            />
            <button onClick={() => setLots(maxLots)}>Max</button>
          </div>
        </div>
        {ok ? (
          <div className="route">
            <div className="field-label">Maker allocation</div>
            <div className="route-bar" aria-hidden="true">
              {result.legs.map((leg) => (
                <i
                  key={leg.maker}
                  className="maker-swatch"
                  data-maker={leg.maker}
                  style={{ width: (leg.quantity / result.quantity) * 100 + "%" }}
                />
              ))}
            </div>
            {result.legs.map((leg) => (
              <div className="route-leg" key={leg.maker}>
                <span>
                  <i
                    className="dot maker-swatch"
                    data-maker={leg.maker}
                    aria-hidden="true"
                  />
                  {leg.maker}
                </span>
                <b>
                  {leg.quantity.toFixed(decimals)} {symbol} ·{" "}
                  {((leg.quantity / result.quantity) * 100).toFixed(1)}%
                </b>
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
          onClick={() => setReview({ ...result, side, marginMode })}
        >
          Preview order <ArrowUpRight size={16} />
        </button>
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
        <div className="ticket-note">
          <Info size={13} />
          Simulation only · No funds required
        </div>
      </div>
      {review && (
        <Modal title="Order preview" onClose={() => setReview(null)}>
          <p>
            {review.side === "buy" ? "Buy" : "Sell"} {review.quantity} {symbol}
          </p>
          <dl className="summary">
            <div>
              <dt>Margin mode</dt>
              <dd>{review.marginMode}</dd>
            </div>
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

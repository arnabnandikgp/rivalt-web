import React, { useState } from "react";

const capitalSources = [
  {
    name: "Professional firm",
    label: "Private capital",
    detail:
      "A trading firm commits its own collateral and carries the inventory on its own balance sheet.",
  },
  {
    name: "Community pool",
    label: "Pooled capital",
    detail:
      "LPs fund a passive pool together. Its strategy quotes within its mandate, and shareholders share the trading result.",
  },
  {
    name: "Strategy vault",
    label: "Managed capital",
    detail:
      "An independent operator manages committed capital under a vault mandate. The venue checks the funded lane on every fill.",
  },
];
const methods = [
  {
    name: "Canonical curve",
    title: "Canonical curve",
    status: "Integrated",
    detail:
      "An anchor, spread, inventory adjustment and depth determine each lot’s price. The funded pool prototype used an oracle-linked anchor.",
  },
  {
    name: "Ladder",
    title: "Binding ladder",
    status: "Integrated",
    detail:
      "Publish a price and depth for each step. Once a level is consumed, the next lot takes the next level’s price.",
  },
  {
    name: "Spline",
    title: "Binding spline",
    status: "Integrated",
    detail:
      "Publish regions with a starting price and a slope per lot. Clearing sums the marginal prices over the exact quantity taken.",
  },
  {
    name: "Sparse menu",
    title: "Binding sparse menu",
    status: "Research prototype",
    detail:
      "Offer blocks at exact sizes and totals. Each point stands alone. A size between two blocks can have no quote.",
  },
  {
    name: "Maker program",
    title: "Proprietary quote program",
    status: "Research prototype",
    detail:
      "An approved program can compute a quote from current inputs through a bounded, read-only call. Code identity, upgrades and failure handling still need qualification.",
  },
];
const blocks = new Map([
  [20, 2020],
  [60, 6180],
  [100, 10600],
]);
const sampleLots = 60;
function marginal(method, lot) {
  if (method === "Canonical curve") return 100 + 3 * (lot - 1);
  if (method === "Ladder") return lot <= 30 ? 100 : lot <= 70 ? 104 : 108;
  return lot <= 50 ? 100 + (lot - 1) * 0.04 : 102 + (lot - 51) * 0.12;
}
const x = (q) => 48 + 3.66 * q;

function PricePlot({ method, size }) {
  if (method === "Maker program")
    return (
      <svg viewBox="0 0 450 200" aria-hidden="true" className="price-plot">
        <path d="M64 105H377" className="diagram-wire" />
        <g className="module-label">
          <text x="64" y="70">
            Request
          </text>
          <text x="64" y="136">
            {size} lots
          </text>
          <text x="374" y="70">
            Response
          </text>
          <text x="374" y="136">
            Firm gross
          </text>
        </g>
        <circle cx="64" cy="105" r="6" className="chart-point" />
        <circle cx="374" cy="105" r="6" className="chart-point" />
        <rect
          x="154"
          y="79"
          width="142"
          height="52"
          rx="3"
          className="module-box"
        />
        <text x="225" y="111" className="module-center">
          quote(size)
        </text>
      </svg>
    );
  const canonical = method === "Canonical curve";
  const y = (price) => 148 - (price - 100) * (canonical ? 0.32 : 12);
  const ticks = canonical ? [100, 250, 400] : [100, 104, 108];
  const sparse = method === "Sparse menu";
  const unitPrice = (q) => (sparse ? blocks.get(q) / q : marginal(method, q));
  const prices = Array.from({ length: 100 }, (_, i) => [
    x(i + 1),
    y(marginal(method, i + 1)),
  ]);
  const line =
    method === "Ladder"
      ? `M${x(0)} ${y(100)}H${x(30)}V${y(104)}H${x(70)}V${y(108)}H${x(100)}`
      : "M" + prices.map((pair) => pair.join(" ")).join(" L");
  return (
    <svg className="price-plot" viewBox="0 0 450 200" aria-hidden="true">
      {ticks.map((p) => (
        <g key={p}>
          <path d={`M48 ${y(p)}H414`} className="chart-guide" />
          <text x="35" y={y(p) + 4} textAnchor="end">
            {p}
          </text>
        </g>
      ))}
      <path d="M48 22V160H414" className="chart-guide" />
      {[0, 20, 40, 60, 80, 100].map((q) => (
        <text key={q} x={x(q)} y="181" textAnchor="middle">
          {q}
        </text>
      ))}
      {!sparse && (
        <>
          <path d={line + ` V159H${x(0)}Z`} className="chart-wash" />
          <path d={line} className="quote-line" />
        </>
      )}
      <path d={`M${x(size)} 25V160`} className="quantity-guide" />
      {sparse &&
        [...blocks.keys()].map((q) => (
          <circle
            key={q}
            cx={x(q)}
            cy={y(unitPrice(q))}
            r="5"
            className="chart-point"
          />
        ))}
      {(!sparse || blocks.has(size)) && (
        <circle
          cx={x(size)}
          cy={y(unitPrice(size))}
          r="7"
          className="selected-point"
        />
      )}
    </svg>
  );
}

export function MakerGallery() {
  const [method, setMethod] = useState(0);
  const [sourceIndex, setSourceIndex] = useState(0);
  const source = capitalSources[sourceIndex];
  const selected = methods[method];
  return (
    <div className="liquidity-showcase">
      <div className="capital-choice">
        <h3>Who supplies the capital?</h3>
        <div
          role="group"
          aria-label="Capital source"
          className="capital-options"
        >
          {capitalSources.map((item, i) => (
            <button
              key={item.name}
              aria-pressed={sourceIndex === i}
              onClick={() => setSourceIndex(i)}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p>{source.detail}</p>
      </div>
      <div className="maker-gallery">
        <div
          className="method-list"
          role="group"
          aria-label="Quotation interface"
        >
          <h3>How does it quote?</h3>
          {methods.map((item, i) => (
            <button
              key={item.name}
              aria-pressed={i === method}
              onClick={() => setMethod(i)}
            >
              {item.name}
              <span aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
        <div className="maker-workbench">
          <div className="bench-head">
            <h3>{selected.title}</h3>
            <span className="publication-status">{selected.status}</span>
          </div>
          <p>{selected.detail}</p>
          <figure className="quote-chart">
            <figcaption>
              {selected.name === "Sparse menu"
                ? "Block average per lot"
                : selected.name === "Maker program"
                  ? "Read-only quote request"
                  : "Marginal ask per lot"}
            </figcaption>
            <PricePlot method={selected.name} size={sampleLots} />
            {selected.name !== "Maker program" && (
              <div className="chart-axis">Quantity in lots</div>
            )}
          </figure>
        </div>
      </div>
      <figure
        className="liquidity-flow"
        aria-label="Selected funding and pricing flow into common clearing"
      >
        <div className="flow-inputs">
          <span>{source.label}</span>
          <span>{selected.name}</span>
        </div>
        <svg viewBox="0 0 60 66" aria-hidden="true" preserveAspectRatio="none">
          <path d="M0 14H8C25 14 22 33 44 33H60 M0 52H8C25 52 22 33 44 33" />
        </svg>
        <div className="flow-clearing">
          <strong>Rivalt clearing</strong>
          <span>Route · check margin · settle</span>
        </div>
        <figcaption>
          Every source competes on executable terms. The pool prototype used
          canonical quotes; other combinations illustrate the design space.
        </figcaption>
      </figure>
    </div>
  );
}

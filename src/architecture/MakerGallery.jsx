import React, { useState } from "react";

const methods = [
  {
    name: "Ladder",
    title: "Binding ladder",
    status: "Integrated locally",
    detail:
      "Publish a price and depth for each step. Once a level is consumed, the next lot takes the next level’s price.",
  },
  {
    name: "Spline",
    title: "Binding spline",
    status: "Integrated locally",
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
const sampleSizes = [20, 40, 60, 100];
function marginal(method, lot) {
  if (method === 0) return lot <= 30 ? 100 : lot <= 70 ? 104 : 108;
  return lot <= 50 ? 100 + (lot - 1) * 0.04 : 102 + (lot - 51) * 0.12;
}
function gross(method, size) {
  if (method === 2) return blocks.get(size);
  if (method === 3) return size * (size <= 40 ? 101 : 105);
  let cents = 0;
  for (let lot = 1; lot <= size; lot++)
    cents += Math.round(marginal(method, lot) * 100);
  return cents / 100;
}
const x = (q) => 48 + 3.66 * q;
const y = (p) => 148 - (p - 100) * 12;
function PricePlot({ method, size }) {
  if (method === 3)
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
  const sparse = method === 2;
  const unitPrice = (q) => (sparse ? blocks.get(q) / q : marginal(method, q));
  const prices = Array.from({ length: 100 }, (_, i) => [
    x(i + 1),
    y(marginal(method, i + 1)),
  ]);
  const line =
    method === 0
      ? `M${x(0)} ${y(100)}H${x(30)}V${y(104)}H${x(70)}V${y(108)}H${x(100)}`
      : "M" + prices.map((pair) => pair.join(" ")).join(" L");
  return (
    <svg className="price-plot" viewBox="0 0 450 200" aria-hidden="true">
      {[100, 104, 108].map((p) => (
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

function QuoteShape({ method }) {
  return (
    <svg viewBox="0 0 100 80" aria-hidden="true" className="quote-shape">
      {method === 0 && <path d="M5 67H30V44H54V21H92" />}
      {method === 1 && <path d="M4 69L31 51L56 22L96 5" />}
      {method === 2 && [[9,68],[48,39],[88,9]].map(([cx,cy]) => (
        <circle key={cx} cx={cx} cy={cy} r="6" />
      ))}
    </svg>
  );
}

export function MakerGallery() {
  const [method, setMethod] = useState(1);
  const [size, setSize] = useState(40);
  const selected = methods[method],
    total = gross(method, size);
  return (
    <div className="maker-gallery">
      <div className="maker-map" role="group" aria-label="Quotation interface">
        <div className="quote-inputs">
          {methods.slice(0, 3).map((item, i) => (
            <button type="button" key={item.name} aria-pressed={method === i}
              aria-controls="quote-detail" onClick={() => setMethod(i)}>
              <QuoteShape method={i} />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
        <svg className="quote-wires" viewBox="0 0 300 52" preserveAspectRatio="none" aria-hidden="true">
          {["M50 0V16L150 51", "M150 0V51", "M250 0V16L150 51"].map((path,i) => (
            <path key={path} d={path} className={method === i ? "selected-wire" : undefined} />
          ))}
        </svg>
        <div className="quote-router">Router</div>
        <button type="button" className="program-input" aria-label="Maker program"
          aria-pressed={method === 3} aria-controls="quote-detail" onClick={() => setMethod(3)}>
          Maker program <span>Read-only quote call</span>
        </button>
      </div>
      <div className="maker-workbench" id="quote-detail">
        <div className="bench-head">
          <h3>{selected.title}</h3>
          <span className="publication-status">{selected.status}</span>
        </div>
        <p>{selected.detail}</p>
        <figure className="quote-chart">
          <figcaption>
            {
              [
                "Marginal ask per lot",
                "Marginal ask per lot",
                "Block average per lot",
                "Read-only quote request",
              ][method]
            }{" "}
            <span>Illustrative</span>
          </figcaption>
          <PricePlot method={method} size={size} />
          {method !== 3 && <div className="chart-axis">Quantity in lots</div>}
        </figure>
        <div className="quote-controls">
          <div
            className="size-selector"
            role="group"
            aria-label="Sample quote size"
          >
            {sampleSizes.map((q) => (
              <button
                key={q}
                aria-pressed={size === q}
                onClick={() => setSize(q)}
              >
                {q} lots
              </button>
            ))}
          </div>
          <output aria-live="polite">
            {total === undefined
              ? "No quote at this size"
              : total.toLocaleString("en-US", { maximumFractionDigits: 2 }) +
                " gross units"}
          </output>
        </div>
      </div>
    </div>
  );
}

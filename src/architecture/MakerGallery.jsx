import React, { useState } from "react";
import "./maker-gallery.css";

const capital = [
  [
    "Professional market makers",
    "Private capital",
    "A firm backs its quotes with its own balance sheet.",
  ],
  [
    "Community liquidity pools",
    "Pooled capital",
    "LPs contribute funds and share the pool’s trading results.",
  ],
  [
    "Strategy vaults",
    "Managed capital",
    "An operator deploys capital under a vault mandate.",
  ],
];

function CapitalMark({ index }) {
  return (
    <svg viewBox="0 0 76 50" className="atlas-mark" aria-hidden="true">
      {index === 0 && (
        <>
          <path d="m9 29 29-13 29 13-29 13z M9 24l29 13 29-13 M9 19l29 13 29-13" />
          <path
            className="signal"
            d="m9 18 29-13 29 13-29 13z M27 18l11-5 11 5-11 5z"
          />
        </>
      )}
      {index === 1 && (
        <>
          <path d="M12 25c0 7 12 13 26 13s26-6 26-13 M12 25v6c0 7 12 13 26 13s26-6 26-13v-6 M15 20c4-4 13-7 23-7s19 3 23 7" />
          {[23, 38, 53].map((x, i) => (
            <g key={x} className="signal">
              <circle cx={x} cy={i === 1 ? 5 : 12} r="3" />
              <path d={`M${x} ${i === 1 ? 10 : 17}v9`} />
            </g>
          ))}
        </>
      )}
      {index === 2 && (
        <>
          <path d="m15 15 17-9 29 8v26l-17 7-29-9z M15 15l29 8 17-9 M44 23v24" />
          <g className="signal">
            <ellipse
              cx="30"
              cy="29"
              rx="6"
              ry="7"
              transform="rotate(-20 30 29)"
            />
            <path d="m30 29 4-3 M21 21l2 1 M36 36l2 1" />
          </g>
        </>
      )}
    </svg>
  );
}

const methods = [
  {
    name: "Canonical curve",
    detail: "An anchor, spread and inventory determine the price.",
    plot: <path d="M8 39 Q48 39 78 9" />,
  },
  {
    name: "Binding ladder",
    detail: "Each level offers a fixed price and quantity.",
    plot: <path d="M8 38h17v-7h17v-9h17v-11h19" />,
  },
  {
    name: "Binding spline",
    detail: "Joined segments set the marginal price per lot.",
    plot: (
      <>
        <path d="m8 38 20-6 20-14 30-7" />
        {[
          [28, 32],
          [48, 18],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="2.8" />
        ))}
      </>
    ),
  },
  {
    name: "Sparse quotations",
    detail: "Only the published block sizes carry a quote.",
    plot: (
      <>
        {[
          [14, 36],
          [34, 29],
          [58, 18],
          [76, 13],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3.3" />
        ))}
      </>
    ),
  },
  {
    name: "Proprietary maker program",
    detail: "A bounded program computes a quote at execution.",
    plot: (
      <>
        <path d="M6 14h13l10 10h5 M6 35h13l10-11 M56 24h22m-5-5 5 5-5 5" />
        <rect x="34" y="11" width="22" height="26" rx="3" />
        <path d="m43 19-4 5 4 5m4-10 4 5-4 5" />
      </>
    ),
  },
];

function Strand({ from, to, active, delay }) {
  const path = `M${from} 0 C${from} 42 ${to} 58 ${to} 100`;
  return (
    <g data-active={active}>
      <path d={path} className="atlas-wire" />
      <path
        d={path}
        pathLength="100"
        className="atlas-pulse"
        style={{ animationDelay: `-${delay}s` }}
      />
    </g>
  );
}

function Strands({ outgoing = false, active }) {
  const sources = capital.map((_, i) => ((i + 0.5) * 1000) / capital.length);
  const targets = methods.map((_, i) => ((i + 0.5) * 1000) / methods.length);
  return (
    <div
      className={`atlas-strands ${outgoing ? "outgoing" : "incoming"}`}
      aria-hidden="true"
    >
      <svg
        className="atlas-wide-wire"
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
      >
        {targets.map((x, i) =>
          outgoing ? (
            <Strand
              key={i}
              from={x}
              to={500}
              active={active === i}
              delay={i * 0.83}
            />
          ) : (
            sources.map((source, j) => (
              <Strand
                key={i + "-" + j}
                from={source}
                to={x}
                active={active === i}
                delay={i * 0.83 + j * 0.49}
              />
            ))
          ),
        )}
      </svg>
      <svg
        className="atlas-narrow-wire"
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
      >
        {outgoing ? (
          <Strand from={1000} to={500} delay={2} />
        ) : (
          sources.map((x, i) => (
            <Strand key={i} from={x} to={0} delay={i * 0.8} />
          ))
        )}
      </svg>
    </div>
  );
}

export function MakerGallery() {
  const [hover, setHover] = useState(null);
  const [pinned, setPinned] = useState(null);
  const active = hover ?? pinned;
  return (
    <figure
      className="liquidity-atlas"
      aria-label="Open Liquidity architecture"
      data-tracing={active !== null}
    >
      <h3 className="atlas-label">Sources of capital</h3>
      <ul className="atlas-sources">
        {capital.map(([name, kind, detail], i) => (
          <li key={name}>
            <CapitalMark index={i} />
            <small>{kind}</small>
            <strong>{name}</strong>
            <p>{detail}</p>
          </li>
        ))}
      </ul>
      <Strands active={active} />
      <h3 className="atlas-label pricing-label">Programmable pricing</h3>
      <ul className="atlas-methods">
        {methods.map(({ name, detail, plot }, i) => (
          <li key={name} data-active={active === i}>
            <button
              type="button"
              aria-label={name}
              aria-describedby={`quote-detail-${i}`}
              aria-pressed={pinned === i}
              onClick={() => setPinned(pinned === i ? null : i)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHover(i);
              }}
              onPointerLeave={() => setHover(null)}
            >
              <svg viewBox="0 0 86 48" aria-hidden="true">
                {i !== 4 && <path className="atlas-axis" d="M5 7v35h76" />}
                {plot}
              </svg>
              <strong>{name}</strong>
            </button>
            <p id={`quote-detail-${i}`}>{detail}</p>
          </li>
        ))}
      </ul>
      <Strands outgoing active={active} />
      <div className="atlas-clearing">
        <h3>
          <img src="/brand/mark-signal.svg" width="36" height="36" alt="" />
          Rivalt
        </h3>
        <ul>
          {[
            "On-chain JIT routing",
            "Financial admission",
            "Atomic clearing",
          ].map((op) => (
            <li key={op}>{op}</li>
          ))}
        </ul>
      </div>
      <figcaption>
        Funded pool prototypes use canonical quotes. Ladders and splines are
        integrated pricing interfaces. Sparse quotes and proprietary programs
        remain prototypes. Production pool integration is pending.
      </figcaption>
    </figure>
  );
}

import React from "react";

// Interleaved edges at the outlet keep both maker contributions visible in the fill.
function strand(index, upper) {
  const offset = index - 13;
  const start = (upper ? 119 : 292) + offset * 1.1;
  const bend = upper ? 40 + offset * 3.2 : 344 - offset * 2.8;
  const crest = upper ? 72 + offset * 3 : 250 + offset * 2.3;
  const end = 180 + offset * 1.95 + (upper ? 0 : 0.95);
  return `M 0 ${start} C 92 ${start}, 110 ${bend}, 184 ${crest}
    C 256 ${crest + (upper ? 20 : -38)}, 260 ${upper ? 298 - offset * 2.1 : 78 + offset * 2.4}, 351 ${upper ? 256 - offset * 2 : 119 + offset * 2}
    S 458 ${end}, 520 ${end} H 568`;
}
export function RouteFigure() {
  return (
    <figure className="route-figure">
      <svg
        viewBox="0 0 560 362"
        role="img"
        aria-labelledby="route-title route-desc"
      >
        <title id="route-title">Two makers, one fill</title>
        <desc id="route-desc">
          Two separate bands, one vermilion and one pale green, converge at the
          right into one market order.
        </desc>
        <defs>
          <pattern
            id="figure-grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="1" fill="currentColor" opacity=".25" />
          </pattern>
        </defs>
        <rect width="560" height="362" fill="url(#figure-grid)" />
        {[false, true].map((upper) => (
          <g
            key={String(upper)}
            fill="none"
            stroke={upper ? "var(--r-signal-light)" : "var(--r-sage)"}
            strokeWidth="1.6"
          >
            {Array.from({ length: 27 }, (_, i) => (
              <path key={i} d={strand(i, upper)} />
            ))}
          </g>
        ))}
        <g className="plot-label" fill="currentColor">
          <text x="18" y="88">
            MAKER A
          </text>
          <text x="18" y="330">
            MAKER B
          </text>
          <text x="535" y="134" textAnchor="end">
            ATOMIC FILL
          </text>
        </g>
      </svg>
    </figure>
  );
}

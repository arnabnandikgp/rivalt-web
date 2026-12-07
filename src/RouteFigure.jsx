import React from "react";

// Two engraved ribbons curl towards the same outlet. The third quote is read but unused.
function ribbonPath(line, upper) {
  const u = line / 17;
  const y = upper ? 59 + 30 * u : 229 + 30 * u;
  const end = upper ? 156 + 10 * u : 168 + 8 * u;
  return `M23 ${y} H70 C138 ${y},156 ${upper ? -8 + 70 * u : 310 - 55 * u},231 ${upper ? 87 + 44 * u : 205 - 45 * u}
    S314 ${upper ? 207 + 35 * u : 66 + 35 * u},376 ${upper ? 187 + 18 * u : 121 + 15 * u}
    S459 ${end},477 ${end} H523`;
}

export function RouteFigure() {
  return (
    <figure className="route-print">
      <figcaption>
        <span>Execution view</span>
        <span>Illustrative buy · 100 lots</span>
      </figcaption>
      <svg
        viewBox="0 0 550 290"
        role="img"
        aria-labelledby="route-title route-desc"
      >
        <title id="route-title">
          Two maker allocations converge into one fill
        </title>
        <desc id="route-desc">
          The router reads three signed candidates. Maker A supplies 40 lots and
          maker B supplies 60. Maker C remains available. The two selected legs
          commit together.
        </desc>
        <defs>
          <pattern
            id="plot-grid"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M22 0H0V22"
              fill="none"
              stroke="currentColor"
              strokeOpacity=".1"
              strokeWidth=".8"
            />
          </pattern>
        </defs>
        <rect width="550" height="290" fill="url(#plot-grid)" />
        <path
          d="M23 158H80C146 158 171 119 220 134S298 176 338 160"
          fill="none"
          stroke="var(--r-muted-dark)"
          strokeDasharray="3 5"
        />
        <circle
          cx="339"
          cy="160"
          r="3"
          stroke="var(--r-muted-dark)"
          fill="var(--r-base)"
        />
        {[false, true].map((upper) => (
          <g
            key={String(upper)}
            fill="none"
            stroke={upper ? "var(--r-signal-light)" : "var(--r-sage)"}
            strokeWidth="1.25"
          >
            {Array.from({ length: 18 }, (_, i) => (
              <path key={i} d={ribbonPath(i, upper)} />
            ))}
            <path
              className="route-trace"
              d={ribbonPath(9, upper)}
              strokeWidth="3"
              pathLength="100"
            />
          </g>
        ))}
        <g className="plot-type" fill="currentColor">
          <text x="23" y="45">
            A / 40 LOTS
          </text>
          <text x="23" y="148">
            C / UNUSED
          </text>
          <text x="23" y="215">
            B / 60 LOTS
          </text>
          <text x="523" y="137" textAnchor="end">
            ATOMIC FILL
          </text>
        </g>
        <path d="M530 153h5v26h-5" fill="none" stroke="var(--r-paper)" />
      </svg>
      <div className="route-caption">
        <span>Signed order</span>
        <i />
        <span>On-chain selection</span>
        <i />
        <span>One fill</span>
      </div>
    </figure>
  );
}

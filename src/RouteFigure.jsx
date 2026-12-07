import React from "react";

export function RouteFigure() {
  return (
    <figure className="route-slip">
      <figcaption>Illustrative fill</figcaption>
      <span>
        Maker A <b>40 lots</b>
      </span>
      <i aria-hidden="true">+</i>
      <span>
        Maker B <b>60 lots</b>
      </span>
      <svg viewBox="0 0 64 24" width="64" height="24" aria-hidden="true">
        <path d="M1 3H15Q23 3 28 8T40 12H62M1 21H15Q23 21 28 16T40 12" />
        <path
          className="route-trace"
          pathLength="100"
          d="M1 3H15Q23 3 28 8T40 12H62"
        />
      </svg>
      <span>
        Atomic fill <b>100 lots</b>
      </span>
    </figure>
  );
}

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

export function Brand({ tone = "paper" }) {
  return (
    <a href="/" className="brand" aria-label="Rivalt home">
      <img src={`/brand/lockup-${tone}.svg`} width="212" height="48" alt="" />
    </a>
  );
}
export function Coin({ symbol }) {
  return (
    <span aria-hidden="true" className={"coin " + symbol.toLowerCase()}>
      {symbol === "BTC" ? "₿" : "Ξ"}
    </span>
  );
}
export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            ref.current.close();
        }
      }}
    >
      <div className="dialog-head">
        <h2 id="dialog-title">{title}</h2>
        <button
          aria-label="Close dialog"
          className="icon-btn"
          onClick={() => ref.current.close()}
        >
          <X size={19} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

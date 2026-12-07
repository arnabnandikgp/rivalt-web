import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

export function Brand() {
  return (
    <a href="/" className="brand" aria-label="Rivalt home">
      <img className="identity-light" src="/brand/logos/lockup-light.svg" width="1223" height="275" alt="" />
      <img className="identity-dark" src="/brand/logos/lockup-dark.svg" width="1223" height="275" alt="" />
    </a>
  );
}
export function Coin({ symbol }) {
  return (
    <img className="coin" src={`/markets/${symbol.toLowerCase()}.svg`} width="38" height="38" alt="" />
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

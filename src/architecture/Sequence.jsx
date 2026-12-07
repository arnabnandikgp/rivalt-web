import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const motionPreference = "(prefers-reduced-motion: reduce)";

export function Sequence({ className, label, titles, children }) {
  const container = useRef(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [foreground, setForeground] = useState(() => !document.hidden);
  const [reduced, setReduced] = useState(
    () => matchMedia(motionPreference).matches,
  );

  useEffect(() => {
    const media = matchMedia(motionPreference);
    const onMotion = () => setReduced(media.matches);
    const onVisibility = () => setForeground(!document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(container.current);
    media.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  useEffect(() => {
    if (paused || reduced || !inView || !foreground) return;
    const timer = window.setInterval(
      () => setStep((current) => (current + 1) % titles.length),
      6500,
    );
    return () => window.clearInterval(timer);
  }, [paused, reduced, inView, foreground, titles.length]);

  return (
    <section className={className} aria-label={label} ref={container}>
      {(reduced ? titles.map((_, index) => index) : [step]).map((index) => (
        <div className="sequence-frame" key={reduced ? index : "playing"}>
          <header className="sequence-banner">
            <div className="sequence-event" key={index}>
              <small>
                {index + 1} / {titles.length}
              </small>
              <strong>{titles[index]}</strong>
            </div>
            {!reduced && (
              <button
                type="button"
                aria-label={(paused ? "Play " : "Pause ") + label}
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? <Play size={15} /> : <Pause size={15} />}
              </button>
            )}
          </header>
          {children(index)}
        </div>
      ))}
    </section>
  );
}

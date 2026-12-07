import React, { useEffect, useRef, useState } from "react";

const motionPreference = "(prefers-reduced-motion: reduce)";

export function Sequence({ className, label, titles, children }) {
  const container = useRef(null);
  const [step, setStep] = useState(0);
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
    if (reduced || !inView || !foreground) return;
    const timer = window.setInterval(
      () => setStep((current) => (current + 1) % titles.length),
      3000,
    );
    return () => window.clearInterval(timer);
  }, [reduced, inView, foreground, titles.length]);

  return (
    <section className={className} aria-label={label} ref={container}>
      {(reduced ? titles.map((_, index) => index) : [step]).map((index) => (
        <div className="sequence-frame" key={reduced ? index : "playing"}>
          <header className="sequence-banner">
            <div className="sequence-event" key={index}>
              <strong>{titles[index]}</strong>
            </div>
          </header>
          {children(index)}
        </div>
      ))}
    </section>
  );
}

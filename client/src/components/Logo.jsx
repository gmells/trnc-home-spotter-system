import { useState, useEffect } from "react";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const TARGET = "TRNCHS";

/** The "TRNCHS" wordmark: letters scramble into place, then repeat every few seconds. */
const Logo = () => {
  const [text, setText] = useState(TARGET);

  useEffect(() => {
    // Respect the system "reduce motion" setting: show the plain wordmark.
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let interval = null;
    let timeout = null;

    const run = () => {
      let iteration = 0;
      interval = setInterval(() => {
        setText(
          Array.from({ length: TARGET.length }, (_, index) =>
            index < iteration ? TARGET[index] : LETTERS[Math.floor(Math.random() * LETTERS.length)]
          ).join("")
        );
        if (iteration >= TARGET.length) {
          clearInterval(interval);
          timeout = setTimeout(run, 3000);
        }
        iteration += 1;
      }, 100);
    };
    run();

    // The timers live in this closure, so unmounting (e.g. closing the mobile menu) stops them.
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <p className="items-center cursor-pointer text-2xl font-bold tracking-wide" aria-label="TRNCHS">
      {text}
    </p>
  );
};

export default Logo;

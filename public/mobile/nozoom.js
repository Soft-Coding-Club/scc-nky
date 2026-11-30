"use strict";

// Lock page zoom on every mobile work.
// - Android Chrome and most browsers honour maximum-scale / user-scalable in the viewport tag.
// - iOS Safari ignores those (since iOS 10), so pinch is cancelled through its gesture events,
//   and double-tap zoom is turned off with touch-action: manipulation (taps stay instant).
(() => {
  const meta = document.querySelector('meta[name="viewport"]') || document.head.appendChild(
    Object.assign(document.createElement("meta"), { name: "viewport" }),
  );
  const keep = (meta.getAttribute("content") || "width=device-width, initial-scale=1")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s && !/^(maximum-scale|minimum-scale|user-scalable)\s*=/.test(s));
  meta.setAttribute("content", [...keep, "maximum-scale=1", "minimum-scale=1", "user-scalable=no"].join(", "));

  document.documentElement.style.touchAction = "manipulation";

  const block = (e) => e.preventDefault();
  for (const type of ["gesturestart", "gesturechange", "gestureend"]) {
    document.addEventListener(type, block, { passive: false });
  }
  document.addEventListener("touchmove", (e) => {
    if (e.touches.length > 1) e.preventDefault();   // two fingers = pinch
  }, { passive: false });
})();

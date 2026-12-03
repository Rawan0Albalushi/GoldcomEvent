import type { CSSProperties } from "react";

const FALLING_BARS = [
  { x: "4%", size: "2rem", duration: "18s", delay: "-4s", tilt: "-16deg", drift: "22px", opacity: "0.34" },
  { x: "12%", size: "1.45rem", duration: "15s", delay: "-11s", tilt: "12deg", drift: "-16px", opacity: "0.22" },
  { x: "21%", size: "1.7rem", duration: "21s", delay: "-7s", tilt: "-8deg", drift: "14px", opacity: "0.18" },
  { x: "33%", size: "1.4rem", duration: "16s", delay: "-5s", tilt: "14deg", drift: "-14px", opacity: "0.2" },
  { x: "47%", size: "1.25rem", duration: "23s", delay: "-16s", tilt: "-6deg", drift: "10px", opacity: "0.14" },
  { x: "58%", size: "1.85rem", duration: "20s", delay: "-14s", tilt: "-14deg", drift: "16px", opacity: "0.26" },
  { x: "66%", size: "1.3rem", duration: "13s", delay: "-3s", tilt: "6deg", drift: "-10px", opacity: "0.16" },
  { x: "71%", size: "1.55rem", duration: "17s", delay: "-13s", tilt: "18deg", drift: "-20px", opacity: "0.24" },
  { x: "82%", size: "2.15rem", duration: "19s", delay: "-2s", tilt: "-12deg", drift: "18px", opacity: "0.32" },
  { x: "91%", size: "1.35rem", duration: "14s", delay: "-9s", tilt: "8deg", drift: "-12px", opacity: "0.2" },
];

export function FallingBars() {
  return (
    <div className="bar-fall" aria-hidden="true">
      {FALLING_BARS.map((bar) => (
        <span
          key={bar.x}
          className="fall-bar"
          style={{
            "--x": bar.x,
            "--size": bar.size,
            "--duration": bar.duration,
            "--delay": bar.delay,
            "--tilt": bar.tilt,
            "--drift": bar.drift,
            "--opacity": bar.opacity,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}

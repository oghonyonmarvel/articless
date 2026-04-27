"use client";

/* ─────────────────────────────────────────────────────────
 * Icon primitives — Figma icon frames.
 *
 * Figma exports icons as raw path SVGs with tight viewBoxes and
 * preserveAspectRatio="none". The frame's own positioning — inset +
 * rotation — lives on Figma's wrapper, not the SVG, so we reproduce
 * it here per icon. A few icons (play) specify explicit pixel
 * dimensions centered in the frame.
 * ───────────────────────────────────────────────────────── */

export type IconName =
  | "grid"
  | "arrowDown"
  | "arrowLeft"
  | "chevronLeft"
  | "chevronRight"
  | "switch"
  | "sun"
  | "moonSubtract"
  | "moonUnion"
  | "play";

type IconSpec =
  | { src: string; inset: string; rotate?: number }
  | { src: string; fixed: { width: number; height: number }; rotate?: number };

type ImageIconName = Exclude<IconName, "chevronLeft" | "chevronRight">;

export const ICON_MAP: Record<ImageIconName, IconSpec> = {
  grid: { src: "/figma/grid.svg", inset: "14.58%" },
  arrowDown: {
    src: "/figma/arrow-down.svg",
    inset: "15.36% 26.43% 37.5% 26.43%",
    rotate: -135,
  },
  arrowLeft: {
    src: "/figma/arrow-down.svg",
    inset: "15.36% 26.43% 37.5% 26.43%",
    rotate: 45,
  },
  switch: { src: "/figma/switch.svg", inset: "12.5% 16.67% 16.67% 16.67%" },
  sun: { src: "/figma/sun.svg", inset: "12.5%" },
  moonSubtract: { src: "/figma/moon-subtract.svg", inset: "17.16% 16.67% 16.67% 17.16%" },
  moonUnion: { src: "/figma/moon-union.svg", inset: "12.57% 54.24% 54.34% 16.84%" },
  play: {
    src: "/figma/play.svg",
    fixed: { width: 12.024, height: 10.775 },
    rotate: -30,
  },
};

/** Inline SVG chevrons — cleaner than rotating the arrow-down asset, and
 *  matches the `< Back` / `Next >` buttons in Figma node 212:846135. */
function ChevronSvg({ size, direction }: { size: number; direction: "left" | "right" }) {
  const d = direction === "left" ? "M9 3.5L5.5 7L9 10.5" : "M5 3.5L8.5 7L5 10.5";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden
      focusable="false"
      style={{ display: "block" }}
    >
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  if (name === "chevronLeft" || name === "chevronRight") {
    return (
      <span
        style={{
          width: size,
          height: size,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <ChevronSvg
          size={size}
          direction={name === "chevronLeft" ? "left" : "right"}
        />
      </span>
    );
  }
  const spec = ICON_MAP[name];
  const inner =
    "fixed" in spec ? (
      <span
        style={{
          width: spec.fixed.width,
          height: spec.fixed.height,
          display: "block",
          transform: spec.rotate ? `rotate(${spec.rotate}deg)` : undefined,
          transformOrigin: "center",
        }}
      >
        <img
          src={spec.src}
          alt=""
          aria-hidden
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </span>
    ) : (
      <span
        style={{
          position: "absolute",
          inset: spec.inset,
          display: "block",
          transform: spec.rotate ? `rotate(${spec.rotate}deg)` : undefined,
          transformOrigin: "center",
        }}
      >
        <img
          src={spec.src}
          alt=""
          aria-hidden
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </span>
    );

  return (
    <span
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {inner}
    </span>
  );
}

/** Moon icon — composite (subtract + union) rather than single path. */
export function MoonIcon({ size = 16 }: { size?: number }) {
  const subtract = ICON_MAP.moonSubtract as { src: string; inset: string };
  const union = ICON_MAP.moonUnion as { src: string; inset: string };
  return (
    <span
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "inline-block",
        flexShrink: 0,
      }}
    >
      <span style={{ position: "absolute", inset: subtract.inset, display: "block" }}>
        <img
          src={subtract.src}
          alt=""
          aria-hidden
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </span>
      <span style={{ position: "absolute", inset: union.inset, display: "block" }}>
        <img
          src={union.src}
          alt=""
          aria-hidden
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </span>
    </span>
  );
}

export const iconBtn: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 4,
  background: "transparent",
  border: "none",
  cursor: "pointer",
  color: "inherit",
};

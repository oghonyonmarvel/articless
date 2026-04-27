"use client";

import { useMemo } from "react";

/* ─────────────────────────────────────────────────────────
 * Reader scroll ruler — vertical tick strip with:
 *   • 61 ticks, every 6th a major tick
 *   • Breathing extension on ticks near the reader position
 *   • Progress trail gradient running from the top down to the arrow
 *   • Radial glow circle pulsing behind the arrow
 *   • 5 seeded-random floating particles around the arrow
 *   • Triangle pointer with drop-shadow pulse animation
 *
 * Ported from a Figma design reference. Takes a plain progress
 * value 0…1 (usually a spring-smoothed window scrollYProgress) plus
 * an explicit height so the parent can respond to viewport changes.
 * ───────────────────────────────────────────────────────── */

interface ScrollRulerProps {
  progress: number; // 0 to 1
  height?: number;
}

function seededRandom(seed: number) {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

export function ScrollRuler({ progress, height = 840 }: ScrollRulerProps) {
  const totalLines = 61;
  const majorInterval = 6;
  const lineSpacing = height / (totalLines - 1);
  const indicatorY = progress * height;
  const svgWidth = 50;
  const lineRight = 48;

  const particles = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        offsetX: seededRandom(i * 3) * 10 - 5,
        offsetY: seededRandom(i * 7 + 1) * 30 - 15,
        size: 1 + seededRandom(i * 11 + 2) * 1.5,
        delay: i * 0.3,
        duration: 1.5 + seededRandom(i * 13) * 1,
      })),
    [],
  );

  return (
    <div className="relative" style={{ width: svgWidth, height }}>
      <style>{`
        @keyframes rulerParticleFloat {
          0% { opacity: 0; transform: translate(0, 0) scale(0.5); }
          30% { opacity: 0.7; }
          100% { opacity: 0; transform: translate(-8px, -14px) scale(0); }
        }
        @keyframes rulerPointerPulse {
          0%, 100% { filter: drop-shadow(0 0 2px rgba(124, 123, 119, 0.3)); }
          50% { filter: drop-shadow(0 0 6px rgba(176, 175, 168, 0.6)); }
        }
        @keyframes rulerGlowPulse {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 0.35; }
        }
        /* Two specular highlights drift slowly across the lens in opposite
           directions — same idea as liquidGL's two orbiting light positions
           (sin(t*0.2) and sin(t*-0.4)), translated to CSS keyframes. The
           drift is what sells the "liquid" feel; the lens itself is otherwise
           static once scrolled. */
        @keyframes rulerLensSpec1 {
          0%, 100% { transform: translate3d(-6px, 0, 0); }
          50%      { transform: translate3d(6px, 0, 0); }
        }
        @keyframes rulerLensSpec2 {
          0%, 100% { transform: translate3d(5px, 1px, 0); }
          50%      { transform: translate3d(-5px, -1px, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .ruler-particle,
          .ruler-pointer,
          .ruler-glow,
          .ruler-lens-spec-1,
          .ruler-lens-spec-2 { animation: none !important; }
        }
      `}</style>

      <svg
        width={svgWidth}
        height={height}
        viewBox={`0 0 ${svgWidth} ${height}`}
        fill="none"
        className="block"
      >
        {/* Progress trail */}
        <line
          x1={lineRight}
          y1="0"
          x2={lineRight}
          y2={indicatorY}
          stroke="url(#progressTrailGrad)"
          strokeWidth="0.5"
          opacity="0.4"
          style={{ transition: "y2 0.15s ease-out" }}
        />

        {/* Glow behind pointer */}
        <circle
          className="ruler-glow"
          cx={lineRight - 6}
          cy={indicatorY}
          r="18"
          fill="url(#pointerGlowGrad)"
          style={{
            transition: "cy 0.15s ease-out",
            animation: "rulerGlowPulse 3s ease-in-out infinite",
          }}
        />

        {/* Ruler lines — all right-aligned to lineRight */}
        {Array.from({ length: totalLines }, (_, i) => {
          const y = i * lineSpacing;
          const isMajor = i % majorInterval === 0;
          const distFromIndicator = Math.abs(y - indicatorY);
          const isMajorActive = isMajor && distFromIndicator < lineSpacing * 0.8;
          const isMinorActive = !isMajor && distFromIndicator < lineSpacing * 0.8;
          const isActive = isMajorActive || isMinorActive;

          const proximity = Math.max(0, 1 - distFromIndicator / (lineSpacing * 3));
          const breathExtend = proximity * 4;

          const majorLen = 14;
          const minorLen = 8;
          const baseX1 = isMajor ? lineRight - majorLen : lineRight - minorLen;

          const defaultStroke = isMajor ? "#3a3935" : "#23221F";
          const activeStroke = isMajor ? "#b0afa8" : "#7C7B77";

          return (
            <line
              key={i}
              x1={baseX1 - breathExtend}
              x2={lineRight}
              y1={y + 0.5}
              y2={y + 0.5}
              stroke={isActive ? activeStroke : defaultStroke}
              strokeWidth={isMajor ? 1 : 0.5}
              style={{ transition: "stroke 0.25s ease, x1 0.3s ease" }}
            />
          );
        })}

        <defs>
          <linearGradient id="progressTrailGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3a3935" stopOpacity="0" />
            <stop offset="70%" stopColor="#7C7B77" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#b0afa8" stopOpacity="1" />
          </linearGradient>
          <radialGradient id="pointerGlowGrad">
            <stop offset="0%" stopColor="#7C7B77" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#7C7B77" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {/*
       * Apple-glass lens (Figma 198:659522) — translucent capsule that rides
       * the active scroll position. Pure visual overlay: pointer-events:none
       * so it never intercepts a click or scroll, and it doesn't replace any
       * existing chrome. Built as a stack of layers to mimic Apple's liquid
       * glass material:
       *   1. wrapper — position + drop-shadows for elevation
       *   2. glass body — backdrop-filter blur/saturate (the actual refraction)
       *   3. bevel — vertical gradient + rim shadows + thin border (depth)
       *   4. specular — top catch-light highlight (curvature cue)
       * Lens sits above the SVG in DOM order so the ticks blur underneath;
       * the triangle pointer is rendered after this so it stays sharp on top
       * of the glass. Position-only transition matches the pointer's so the
       * lens, glow and pointer glide together.
       */}
      {/*
       * Lens visual signature mirrored from naughtyduk/liquidGL:
       *   - shadow:    "0 10px 30px rgba(0,0,0,0.1), 0 0 0 0.5px rgba(0,0,0,0.05)"
       *   - frost:     0 (no backdrop blur in the default config — refraction
       *                  carries the look in the original; CSS can't refract,
       *                  so a hairline of blur stands in)
       *   - specular:  two highlights, max intensities 0.1 and 0.08, slowly
       *                orbiting via sin(t*0.2) / sin(t*-0.4)
       *   - bevel:     bevelDepth 0.08, bevelWidth 0.15 — translated to a
       *                whisper-thin gradient ring instead of bright rim shadows
       * Pure overlay, never intercepts events.
       */}
      <div
        aria-hidden
        className="ruler-lens absolute pointer-events-none"
        style={{
          left: lineRight - 14,
          top: indicatorY - 11,
          width: 29,
          height: 22,
          borderRadius: 10,
          // liquidGL's exact shadow recipe: soft elevation + hairline outer
          // border. Both render outside the box and follow the border-radius.
          boxShadow:
            "0 10px 30px rgba(0, 0, 0, 0.1), 0 0 0 0.5px rgba(0, 0, 0, 0.05)",
          transition: "top 0.15s ease-out",
          isolation: "isolate",
          overflow: "hidden",
        }}
      >
        {/* Refraction body — minimal blur (liquidGL frost defaults to 0), with
            a small saturate lift to keep the ticks beneath readable. The fill
            is barely there so the lens never reads as a panel.
            Mask fades the blur from full strength on the right edge to nothing
            on the left, so the lens only refracts the trailing side — the
            leading edge stays transparent. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(255, 255, 255, 0.015)",
            backdropFilter: "blur(1px) saturate(130%)",
            WebkitBackdropFilter: "blur(1px) saturate(130%)",
            maskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)",
          }}
        />
        {/* Bevel ring — whisper-thin highlight on top, equally thin shadow on
            bottom, plus a single hairline border. No bright rim flashes. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.05) 100%)",
            boxShadow: "inset 0 0 0 0.5px rgba(255, 255, 255, 0.06)",
          }}
        />
        {/* Specular #1 — max 0.1 brightness per liquidGL. A small soft ellipse
            that drifts horizontally over ~9s. */}
        <div
          className="ruler-lens-spec-1"
          style={{
            position: "absolute",
            top: 3,
            left: "50%",
            width: 9,
            height: 5,
            marginLeft: -4.5,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.03) 55%, transparent 100%)",
            filter: "blur(1.5px)",
            animation: "rulerLensSpec1 9s ease-in-out infinite",
            willChange: "transform",
          }}
        />
        {/* Specular #2 — max 0.08, drifts opposite direction over ~7s so the
            two highlights never sync. */}
        <div
          className="ruler-lens-spec-2"
          style={{
            position: "absolute",
            top: 11,
            left: "50%",
            width: 7,
            height: 4,
            marginLeft: -3.5,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 55%, transparent 100%)",
            filter: "blur(1.5px)",
            animation: "rulerLensSpec2 7s ease-in-out infinite",
            willChange: "transform",
          }}
        />
      </div>

      {/* Floating particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          className="ruler-particle absolute rounded-full bg-[#7C7B77] pointer-events-none"
          style={{
            width: p.size,
            height: p.size,
            left: lineRight - 6 + p.offsetX,
            top: indicatorY + p.offsetY,
            animation: `rulerParticleFloat ${p.duration}s ease-out ${p.delay}s infinite`,
            transition: "top 0.15s ease-out",
          }}
        />
      ))}

      {/* Triangle indicator — tip (svg-local x=0) touches the tick line at
          x=lineRight, centred vertically on the active tick. */}
      <div
        className="ruler-pointer absolute"
        style={{
          left: lineRight,
          top: indicatorY - 10.3921 / 2,
          transition: "top 0.15s ease-out",
          animation: "rulerPointerPulse 2.5s ease-in-out infinite",
        }}
      >
        <svg width="9" height="10.4" viewBox="0 0 9.0347 10.3921" fill="none">
          <path
            d="M9.0347 0L8.96489 10.3921L0 5.13558L9.0347 0Z"
            fill="#7C7B77"
          />
        </svg>
      </div>
    </div>
  );
}

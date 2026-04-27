"use client";

import { motion } from "framer-motion";
import Image from "next/image";

/* ─────────────────────────────────────────────────────────
 * Articless Logo — pixel-perfect per Figma node 60:186
 *
 * Default state:   book clip top = 17px
 * Hover state:     book clip top = 5px  (papers peek up 12px)
 *
 * Native size: 197 × 194.029
 * Scale with `size` prop (ratio of native width, default 1).
 * ───────────────────────────────────────────────────────── */

const NATIVE_WIDTH = 197;
const NATIVE_HEIGHT = 194.029;

const HOVER_EASE = [0.22, 1, 0.36, 1] as const; // ease-out-quint
const HOVER_DURATION = 0.3;

const bookClipVariants = {
  rest: { top: 17 },
  hover: { top: 5 },
  tease: {
    top: [17, 7, 17],
    transition: {
      duration: 1.6,
      ease: "easeInOut",
      repeat: Infinity,
      repeatType: "loop" as const,
    },
  },
};

type Props = {
  size?: number; // multiplier of native size, 1 = 197×194
  interactive?: boolean; // enable hover peek
  teasing?: boolean; // subtle looping peek to suggest the logo is clickable
  className?: string;
};

export function ArticlessLogo({
  size = 1,
  interactive = false,
  teasing = false,
  className,
}: Props) {
  return (
    <motion.div
      className={className}
      initial="rest"
      animate={teasing ? "tease" : "rest"}
      whileHover={interactive ? "hover" : undefined}
      style={{
        width: NATIVE_WIDTH * size,
        height: NATIVE_HEIGHT * size,
        position: "relative",
      }}
    >
      <div
        style={{
          width: NATIVE_WIDTH,
          height: NATIVE_HEIGHT,
          position: "relative",
          transform: `scale(${size})`,
          transformOrigin: "top left",
        }}
      >
        {/* Front Pocket (background shell) */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 197,
            height: 192,
            borderRadius: 48,
            backgroundColor: "#f6e6c4",
            boxShadow: "inset 0px 40px 104px 0px #b79762",
            pointerEvents: "none",
          }}
        />

        {/* Book clip — animated top for hover peek */}
        <motion.div
          variants={bookClipVariants}
          transition={{ duration: HOVER_DURATION, ease: HOVER_EASE }}
          style={{
            position: "absolute",
            left: "calc(50% + 0.5px)",
            x: "-50%",
            width: 156,
            height: 150,
            overflow: "hidden",
          }}
        >
          {/* Book body vector (rotated -13.53deg, centered in 173.077×220.576 box) */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 173.077,
              height: 220.576,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ transform: "rotate(-13.53deg)" }}>
              <div style={{ width: 131, height: 195.344, position: "relative" }}>
                <div style={{ position: "absolute", inset: "0.25% 0 0 0" }}>
                  <Image
                    src="/logo/book-vector.svg"
                    alt=""
                    width={131}
                    height={195}
                    style={{ display: "block", width: "100%", height: "100%" }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Book page lines (rotated -13.53deg, centered in 140.287×166.455 box at 21.39,37.94) */}
          <div
            style={{
              position: "absolute",
              top: 37.94,
              left: 21.39,
              width: 140.287,
              height: 166.455,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ transform: "rotate(-13.53deg)" }}>
              <div
                style={{
                  width: 109.424,
                  height: 144.871,
                  borderRadius: 3.082,
                  display: "flex",
                  flexDirection: "column",
                  gap: 16.953,
                }}
              >
                {Array.from({ length: 7 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      height: 6.165,
                      borderRadius: 6.165,
                      flexShrink: 0,
                      background:
                        "linear-gradient(to left, #f1f1f1 28.849%, #efefef)",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Down Pocket (foreground overlay) */}
        <div
          style={{
            position: "absolute",
            top: 91,
            left: 0,
            width: 196.627,
            height: 103.029,
            pointerEvents: "none",
          }}
        >
          <Image
            src="/logo/down-pocket.svg"
            alt=""
            width={197}
            height={103}
            style={{ display: "block", width: "100%", height: "100%" }}
          />
        </div>
      </div>
    </motion.div>
  );
}

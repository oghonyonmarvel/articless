"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArticlessLogo } from "@/components/brand/ArticlessLogo";

/* ─────────────────────────────────────────────────────────
 * ANIMATION STORYBOARD
 *
 *    0ms   dark screen holds
 *  400ms   logo + text stack scale/fade in as one unit
 *  ~750ms  "Articless" letters reveal (left-to-right stagger)
 * ~1900ms  "Articless" exits (200ms), then
 *          "Hey, Click me!" reveals with same stagger pattern
 *          → once CTA settles, logo becomes clickable → onEnter()
 * ───────────────────────────────────────────────────────── */

const INITIAL_TEXT = "Articless";
const CTA_TEXT = "Hey, Click me!";
const CTA_GAP_MS = 200;

const STACK_ENTRANCE_DELAY = 400;
const STACK_DURATION = 0.5;
const STACK_EASE = [0.165, 0.84, 0.44, 1] as const;

const LETTER_DELAY_AFTER_STACK = 0.35;
const LETTER_STAGGER = 0.1;
const LETTER_DURATION = 0.42;
const LETTER_EXIT_DURATION = 1.2;
const LETTER_EASE = [0.22, 1, 0.36, 1] as const;

const rootVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: STACK_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.45, ease: STACK_EASE },
  },
};

const stackVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: STACK_DURATION, ease: STACK_EASE },
  },
  exit: {
    scale: 0,
    filter: "blur(16px)",
    transition: { duration: 0.7, ease: [0.32, 0, 0.67, 0] as const },
  },
};

const textContainerVariants = {
  hidden: {},
  visible: (delay: number = 0) => ({
    transition: {
      delayChildren: delay,
      staggerChildren: LETTER_STAGGER,
    },
  }),
  exit: {
    transition: { staggerChildren: 0 },
  },
};

const letterVariants = {
  hidden: { opacity: 0.2, y: 6, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: LETTER_DURATION, ease: LETTER_EASE },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: "blur(6px)",
    transition: { duration: LETTER_EXIT_DURATION, ease: LETTER_EASE },
  },
};

type Props = {
  onEnter?: () => void;
};

export function SplashScreen({ onEnter }: Props) {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [currentText, setCurrentText] = useState(INITIAL_TEXT);
  const [ctaReady, setCtaReady] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), STACK_ENTRANCE_DELAY);

    const lettersFinishMs =
      STACK_ENTRANCE_DELAY +
      LETTER_DELAY_AFTER_STACK * 1000 +
      (INITIAL_TEXT.length - 1) * LETTER_STAGGER * 1000 +
      LETTER_DURATION * 1000;

    const ctaSwapAt = lettersFinishMs + CTA_GAP_MS;
    const t2 = setTimeout(() => setCurrentText(CTA_TEXT), ctaSwapAt);

    // CTA becomes clickable once its letters have settled
    const ctaReadyAt =
      ctaSwapAt +
      (CTA_TEXT.length - 1) * LETTER_STAGGER * 1000 +
      LETTER_DURATION * 1000;
    const t3 = setTimeout(() => setCtaReady(true), ctaReadyAt);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  const textStyles: React.CSSProperties = {
    margin: 0,
    fontFamily: "var(--font-handwritten), cursive",
    fontSize: 42,
    fontWeight: 700,
    lineHeight: 0.8,
    color: "var(--color-text-white)",
    letterSpacing: "-0.01em",
    whiteSpace: "pre",
  };

  const isClickable = ctaReady && !!onEnter;

  const handleClick = () => {
    if (isClickable) onEnter?.();
  };

  return (
    <motion.div
      variants={rootVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "var(--color-bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <motion.div
        variants={stackVariants}
        initial={shouldReduceMotion ? false : "hidden"}
        animate={shouldReduceMotion || visible ? "visible" : "hidden"}
        exit={shouldReduceMotion ? undefined : "exit"}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          willChange: "transform, opacity, filter",
        }}
      >
        <button
          type="button"
          onClick={handleClick}
          disabled={!isClickable}
          aria-label={isClickable ? "Enter Articless" : "Articless logo"}
          style={{
            background: "transparent",
            border: "none",
            padding: 0,
            cursor: isClickable ? "pointer" : "default",
          }}
        >
          <ArticlessLogo interactive={isClickable} teasing={ctaReady} size={96 / 197} />
        </button>

        <AnimatePresence mode="wait">
          <motion.p
            key={currentText}
            variants={textContainerVariants}
            custom={
              currentText === INITIAL_TEXT ? LETTER_DELAY_AFTER_STACK : 0
            }
            initial={shouldReduceMotion ? false : "hidden"}
            animate={shouldReduceMotion || visible ? "visible" : "hidden"}
            exit={shouldReduceMotion ? undefined : "exit"}
            aria-label={currentText}
            style={textStyles}
          >
            {currentText.split("").map((char, i) => (
              <motion.span
                key={`${currentText}-${i}`}
                variants={shouldReduceMotion ? undefined : letterVariants}
                style={{ display: "inline-block" }}
                aria-hidden="true"
              >
                {char === " " ? "\u00A0" : char}
              </motion.span>
            ))}
          </motion.p>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

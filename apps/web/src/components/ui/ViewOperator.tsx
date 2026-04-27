"use client";

import { motion, useReducedMotion } from "framer-motion";
import { iconBtn } from "./Icon";

/* ─────────────────────────────────────────────────────────
 * ViewOperator — 3-way view-mode pill (round / edged / trim).
 *
 * Controlled component: the active mode is passed in via `value`
 * and changes propagate via `onChange`. This way both the HomePage
 * grid view and the ArticlePage sidebar preview can share the same
 * piece of state — switching modes in the sidebar updates the card
 * silhouette live, and the grid behind it once you navigate back.
 * ───────────────────────────────────────────────────────── */

export type ViewMode = "round" | "edged" | "trim";

export function ViewOperator({
  value,
  onChange,
  id = "default",
}: {
  value: ViewMode;
  onChange: (next: ViewMode) => void;
  /** Scopes the active-pill layoutId so two ViewOperators inside the same
   *  LayoutGroup (e.g. one on HomePage and one on ArticlePage during a page
   *  transition) don't share the morph — otherwise the pill animates across
   *  the page on Back. */
  id?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  const options: Array<{
    value: ViewMode;
    label: string;
    icon: React.ReactNode;
    hover: { scale?: number; rotate?: number; y?: number };
  }> = [
    {
      value: "round",
      label: "Round book cover",
      icon: (
        <img
          src="/figma/book-active.svg"
          alt=""
          aria-hidden
          style={{ width: 14.297, height: 14.993, display: "block" }}
        />
      ),
      hover: { scale: 1.1, rotate: -4 },
    },
    {
      value: "edged",
      label: "Edged book cover",
      icon: (
        <span
          aria-hidden
          style={{
            width: 11,
            height: 12,
            border: "0.8px solid var(--color-icon-secondary-1)",
            borderRadius: "0 2.165px 2.165px 0",
            display: "block",
          }}
        />
      ),
      hover: { scale: 1.12 },
    },
    {
      value: "trim",
      label: "Trimmed book cover",
      icon: (
        <img
          src="/figma/book-list.svg"
          alt=""
          aria-hidden
          style={{ width: 15, height: 16, display: "block" }}
        />
      ),
      hover: { scale: 1.08, y: -1 },
    },
  ];

  const pillTransition = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, visualDuration: 0.35, bounce: 0.18 };

  return (
    <div
      role="group"
      aria-label="View mode"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        border: "0.8px solid var(--color-border-primary)",
        borderRadius: 24,
        padding: 0,
        position: "relative",
      }}
    >
      {options.map(({ value: optValue, label, icon, hover }) => {
        const active = value === optValue;
        return (
          <button
            key={optValue}
            type="button"
            onClick={() => onChange(optValue)}
            aria-label={label}
            aria-pressed={active}
            style={{
              ...iconBtn,
              position: "relative",
              width: 24,
              height: 24,
              padding: 4,
            }}
          >
            {active && (
              <motion.span
                layoutId={`view-operator-pill-${id}`}
                aria-hidden
                transition={pillTransition}
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "var(--color-bg-secondary)",
                  border: "0.8px solid var(--color-border-secondary)",
                  borderRadius: 52,
                  zIndex: 0,
                }}
              />
            )}
            <motion.span
              animate={{ opacity: active ? 1 : 0.5 }}
              whileHover={shouldReduceMotion ? undefined : hover}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: "relative",
                zIndex: 1,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {icon}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}

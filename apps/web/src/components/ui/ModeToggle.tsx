"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Icon, MoonIcon, iconBtn } from "./Icon";
import { useTheme, type ThemeMode } from "@/hooks/useTheme";

/* ─────────────────────────────────────────────────────────
 * ModeToggle — theme pill (system / light / dark).
 *
 * Both HomePage and ArticlePage render their own ModeToggle. The
 * active pill uses a `layoutId` so it slides between system/light/
 * dark within a single instance — but that id must be scoped per
 * page (`id` prop) or framer-motion will morph the pill across the
 * page when the article mounts on top of the home header.
 * ───────────────────────────────────────────────────────── */

export function ModeToggle({ id = "default" }: { id?: string }) {
  const { mode, setMode } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  const options: Array<{
    value: ThemeMode;
    label: string;
    icon: React.ReactNode;
    hover: { scale: number; rotate: number };
  }> = [
    { value: "system", label: "System mode", icon: <Icon name="switch" />, hover: { scale: 1.08, rotate: 10 } },
    { value: "light", label: "Light mode", icon: <Icon name="sun" />, hover: { scale: 1.08, rotate: 35 } },
    { value: "dark", label: "Dark mode", icon: <MoonIcon />, hover: { scale: 1.08, rotate: -10 } },
  ];

  const pillTransition = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, visualDuration: 0.35, bounce: 0.18 };

  const iconHoverTransition = { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div
      role="group"
      aria-label="Theme toggle"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        border: "0.8px solid var(--color-border-primary)",
        borderRadius: 24,
        position: "relative",
      }}
    >
      {options.map(({ value, label, icon, hover }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setMode(value)}
            aria-label={label}
            aria-pressed={active}
            style={{ ...iconBtn, position: "relative" }}
          >
            {active && (
              <motion.span
                layoutId={`mode-toggle-pill-${id}`}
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
              transition={iconHoverTransition}
              style={{ position: "relative", zIndex: 1, display: "inline-flex" }}
            >
              {icon}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}

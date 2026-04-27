"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArticlessLogo } from "@/components/brand/ArticlessLogo";
import { Icon } from "@/components/ui/Icon";
import { ModeToggle } from "@/components/ui/ModeToggle";
import { ViewOperator, type ViewMode } from "@/components/ui/ViewOperator";
import { CARDS, Card, type CardDef, type CardVariant } from "@/components/cards/cardData";

/* ─────────────────────────────────────────────────────────
 * Home screen — Figma node 196:453670 (pixel-perfect)
 *
 *   Header   (y=54,  h=24)
 *   Frame 93 (y=199, w=647, h=666)
 *     ├─ Caption
 *     ├─ Card grid (3×2 with tilts & offsets)
 *     └─ View operator (pagination / layout toggle)
 * ───────────────────────────────────────────────────────── */

const EASE = [0.165, 0.84, 0.44, 1] as const;

const rootVariants = {
  hidden: { opacity: 0, scale: 1.02 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: EASE,
      when: "beforeChildren",
      delayChildren: 0.15,
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.45, ease: EASE },
  },
};

// ─── Header ──────────────────────────────────────────────────────────────────

function Header({ onReplay }: { onReplay?: () => void }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.header
      variants={itemVariants}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 24,
        padding: "54px 102px 0",
      }}
    >
      <div style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-lg)" }}>
        <ArticlessLogo size={32 / 197} interactive />
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-handwritten)",
            fontWeight: 700,
            fontSize: 32,
            lineHeight: 1,
            color: "var(--color-text-white)",
            whiteSpace: "nowrap",
          }}
        >
          Articless
        </p>
      </div>

      <div style={{ display: "inline-flex", alignItems: "center", gap: 24 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          {/* "Grid" dropdown is hidden for now — the menu it would open
              hasn't been built, so showing a non-functional control would
              confuse readers. Keep the markup commented out so the design
              reference stays close to the code when the menu lands. */}
          <ModeToggle id="home" />
        </div>

        <motion.button
          type="button"
          onClick={onReplay}
          whileHover={shouldReduceMotion ? undefined : "hover"}
          initial="rest"
          animate="rest"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "4px 8px",
            background: "transparent",
            border: "none",
            color: "var(--color-text-secondary-1, #7c7b77)",
            fontFamily: "var(--font-body)",
            fontStyle: "normal",
            fontWeight: 500,
            fontSize: 14,
            lineHeight: 1,
            letterSpacing: "-0.028px",
            cursor: "pointer",
          }}
        >
          <motion.span
            variants={{ rest: { scale: 1, x: 0 }, hover: { scale: 1.06, x: 0.5 } }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ display: "inline-flex" }}
          >
            <Icon name="play" />
          </motion.span>
          <span>onboarding</span>
        </motion.button>
      </div>
    </motion.header>
  );
}

// ─── Caption ─────────────────────────────────────────────────────────────────

function Caption() {
  const plain: React.CSSProperties = {
    fontFamily: "var(--font-body)",
    fontWeight: 500,
    fontSize: 15,
    lineHeight: 1.5,
    letterSpacing: "-0.015px",
    color: "var(--color-text-secondary-2)",
  };
  const link: React.CSSProperties = {
    fontFamily: "var(--font-body)",
    fontWeight: 600,
    fontSize: 14,
    lineHeight: 1.4,
    letterSpacing: "-0.07px",
    color: "var(--color-text-primary-2)",
    textDecoration: "underline",
    textUnderlineOffset: 3,
  };

  return (
    <motion.p
      variants={itemVariants}
      style={{ margin: 0, textAlign: "center", whiteSpace: "nowrap" }}
    >
      <span style={plain}>Have fun reading </span>
      <span style={link}>Articless</span>
      <span style={plain}> by </span>
      <span style={link}>Designguymarv.</span>
    </motion.p>
  );
}

// ─── Card grid geometry (Figma node 196:404959 — Frame 93, 647×545) ─────────

const GRID_W = 647;
const GRID_H = 545;
const GRID_CX = GRID_W / 2;
const GRID_CY = GRID_H / 2;

const DEAL_EASE = [0.22, 1, 0.36, 1] as const;
const DEAL_SPRING = { type: "spring" as const, visualDuration: 0.55, bounce: 0.14 };
const DEAL_BLUR_PX = 18;
const DEAL_SCALE_OUT = 0.86;
const DEAL_ENTER_DELAY = 0.03;
const DEAL_ENTER_STAGGER = 0.03;
const DEAL_EXIT_DELAY_PER_INDEX = 0.025;
const DEAL_TWEEN_ENTER = 0.5;
const DEAL_TWEEN_EXIT = 0.34;

// Deterministic per-card jitter so cards deal from slightly different angles.
function cardJitter(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  const ang = (((h & 0xffff) / 0xffff) - 0.5) * 0.7;
  const mag = 0.96 + ((h >>> 16) & 0xffff) / 0xffff * 0.16;
  return { ang, mag };
}

function DealCard({
  card,
  index,
  rounded,
  onSelect,
  articleOpen,
  isSelected,
}: {
  card: CardDef;
  index: number;
  rounded: CardVariant;
  onSelect?: (card: CardDef) => void;
  articleOpen: boolean;
  isSelected: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  // After mount, switch off the staggered deal-in transition so subsequent
  // animate-prop changes (selected/dimmed → idle, etc.) use a quick ease-out
  // instead of inheriting the entrance spring + per-card delay.
  const hasMountedRef = useRef(false);
  useEffect(() => {
    hasMountedRef.current = true;
  }, []);

  const cx = card.offsetX + (card.tilt !== 0 ? 176.8 : card.width) / 2;
  const cy = card.offsetY + (card.tilt !== 0 ? 223.565 : card.height) / 2;
  const baseDx = GRID_CX - cx;
  const baseDy = GRID_CY - cy;

  const { ang, mag } = cardJitter(card.id);
  const cosA = Math.cos(ang);
  const sinA = Math.sin(ang);
  const dx = (baseDx * cosA - baseDy * sinA) * mag;
  const dy = (baseDx * sinA + baseDy * cosA) * mag;

  const clickHandler = onSelect ? () => onSelect(card) : undefined;

  if (shouldReduceMotion) {
    return (
      <motion.div initial={false}>
        <Card card={card} rounded={rounded} onClick={clickHandler} />
      </motion.div>
    );
  }

  const offState = {
    x: dx,
    y: dy,
    scale: DEAL_SCALE_OUT,
    opacity: 0,
    filter: `blur(${DEAL_BLUR_PX}px)`,
  };

  // Article-aware targets. While the article is open the selected card
  // lifts and gains focus; the rest settle back (smaller, dimmer, slight
  // blur). Both transitions are visible only during the brief opacity
  // crossfade with the article overlay — long enough to read as a
  // deliberate response to the click, short enough not to compete with
  // the article's own entrance.
  const idleTarget = {
    x: 0,
    y: 0,
    scale: 1,
    opacity: 1,
    filter: "blur(0px)",
  };
  const selectedTarget = {
    x: 0,
    y: -6,
    scale: 1.04,
    opacity: 1,
    filter: "blur(0px)",
  };
  const dimmedTarget = {
    x: 0,
    y: 0,
    scale: 0.96,
    opacity: 0.4,
    filter: "blur(2px)",
  };

  const stateTarget = articleOpen
    ? isSelected
      ? selectedTarget
      : dimmedTarget
    : idleTarget;

  const entranceTransition = {
    delay: DEAL_ENTER_DELAY + index * DEAL_ENTER_STAGGER,
    default: DEAL_SPRING,
    opacity: { duration: DEAL_TWEEN_ENTER, ease: DEAL_EASE },
    filter: { duration: DEAL_TWEEN_ENTER, ease: DEAL_EASE },
  };
  // Quick ease-out for selected/dimmed/idle transitions — paired duration
  // across all six cards so they settle as a unit when the article opens
  // or closes.
  const stateTransition = {
    duration: 0.32,
    ease: DEAL_EASE,
  };

  return (
    <motion.div
      initial={offState}
      animate={{
        ...stateTarget,
        transition: hasMountedRef.current ? stateTransition : entranceTransition,
      }}
      exit={{
        ...offState,
        transition: {
          delay: (CARDS.length - 1 - index) * DEAL_EXIT_DELAY_PER_INDEX,
          default: DEAL_SPRING,
          opacity: { duration: DEAL_TWEEN_EXIT, ease: DEAL_EASE },
          filter: { duration: DEAL_TWEEN_EXIT, ease: DEAL_EASE },
        },
      }}
      style={{ willChange: "transform, opacity, filter" }}
    >
      <Card
        card={card}
        rounded={rounded}
        onClick={clickHandler}
      />
    </motion.div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export function HomePage({
  play = true,
  onReplay,
  onSelectCard,
  view,
  onChangeView,
  selectedCardId = null,
}: {
  play?: boolean;
  onReplay?: () => void;
  onSelectCard?: (card: CardDef) => void;
  view: ViewMode;
  onChangeView: (next: ViewMode) => void;
  /** Drives the article-open response on the grid: the selected card
   *  lifts and the others settle back while a card is being read. */
  selectedCardId?: string | null;
}) {
  const shouldReduceMotion = useReducedMotion();
  const articleOpen = selectedCardId !== null;

  return (
    <motion.main
      variants={rootVariants}
      initial={shouldReduceMotion ? false : "hidden"}
      animate={shouldReduceMotion || play ? "visible" : "hidden"}
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "var(--color-bg)",
        backgroundImage: "var(--home-pattern)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        color: "var(--color-text-white)",
        fontFamily: "var(--font-body)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Header onReplay={onReplay} />

      <motion.section
        variants={itemVariants}
        style={{
          margin: "98px auto 0",
          width: 647,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "var(--space-xl4)",
          paddingBottom: 80,
        }}
      >
        <Caption />

        <div
          style={{ position: "relative", width: GRID_W, height: GRID_H }}
          aria-label="Articles"
        >
          <AnimatePresence mode="sync">
            {view === "edged" &&
              CARDS.map((card, i) => (
                <DealCard
                  key={`edged-${card.id}`}
                  card={card}
                  index={i}
                  rounded="edged"
                  onSelect={onSelectCard}
                  articleOpen={articleOpen}
                  isSelected={selectedCardId === card.id}
                />
              ))}
            {view === "round" &&
              CARDS.map((card, i) => (
                <DealCard
                  key={`round-${card.id}`}
                  card={card}
                  index={i}
                  rounded="full"
                  onSelect={onSelectCard}
                  articleOpen={articleOpen}
                  isSelected={selectedCardId === card.id}
                />
              ))}
            {view === "trim" &&
              CARDS.map((card, i) => (
                <DealCard
                  key={`trim-${card.id}`}
                  card={card}
                  index={i}
                  rounded="trim"
                  onSelect={onSelectCard}
                  articleOpen={articleOpen}
                  isSelected={selectedCardId === card.id}
                />
              ))}
          </AnimatePresence>
        </div>

        <motion.div variants={itemVariants}>
          <ViewOperator id="home" value={view} onChange={onChangeView} />
        </motion.div>
      </motion.section>
    </motion.main>
  );
}

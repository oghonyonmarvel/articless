"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { ArticlessLogo } from "@/components/brand/ArticlessLogo";
import { Card, type CardDef, type CardVariant } from "@/components/cards/cardData";
import { Icon } from "@/components/ui/Icon";
import { ModeToggle } from "@/components/ui/ModeToggle";
import { ViewOperator, type ViewMode } from "@/components/ui/ViewOperator";
import { ARTICLES } from "./articleContent";
import { PlantAnimation } from "./PlantAnimation";
import { ScrollRuler } from "./ScrollRuler";

/** ViewMode → CardVariant. The view-operator uses "round" as the value while
 *  the Card renderer uses "full" for the same fully-rounded book silhouette. */
function viewToVariant(v: ViewMode): CardVariant {
  return v === "round" ? "full" : v;
}

/* ─────────────────────────────────────────────────────────
 * Article reading view — Figma node 212:846129 (pixel-perfect)
 *
 *   Header          top=53,   centered w=1236
 *   Sidebar         left=102, top=118, w=163 flex-col gap=64
 *     ├─ Back button
 *     ├─ Card preview (trim variant)  +  ViewOperator
 *     └─ Section TOC links
 *   Centre divider  left=281, top=118, h=863 (vertical hairline)
 *   Right gutter    right=134, top=118 (scroll ticks + arrow)
 *   Article         left=calc(16.67%+146px), top=118, w=800
 *   Bottom-left     scroll-progress dots + "next article" link
 *
 * The sidebar, header, dividers and bottom-left chrome are all
 * pinned via `position: fixed` so they stay in place while the
 * long article body scrolls through the main column.
 * ───────────────────────────────────────────────────────── */

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

// The article page's entrance is owned entirely by its wrapper in page.tsx
// (a single opacity fade). Internal elements (header, sidebar, gutter,
// content) no longer run their own staggered blur+y entrances — stacking
// two entrances on the same content read as "faulty" / janky. Soft and
// quiet is the goal: one fade, everything appears together.

// ─── Active section tracking ────────────────────────────────────────────────
//
// Tracks which `<section id="section-N">` the reader is currently on by
// comparing section tops against a trigger line ~30% down the viewport.
// `triggerKey` forces a re-measure when the article (card) changes, since
// section DOM nodes are swapped out on article switch.

function useActiveSection(
  sectionCount: number,
  triggerKey: string,
  containerRef: React.RefObject<HTMLElement>,
) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const update = () => {
      // Section position relative to the scroll container, computed via
      // bounding rects rather than `el.offsetTop`. `offsetTop` is measured
      // from the nearest positioned ancestor (`<article>`), not from the
      // scroller — using it here previously made the trigger logic skip
      // straight to the last section.
      const containerTop = container.getBoundingClientRect().top;
      const vh = container.clientHeight;
      const scrollTop = container.scrollTop;
      const maxScroll = container.scrollHeight - vh;

      // Ramped trigger line. At the top of the doc the trigger sits 30%
      // down the viewport (a section activates when its header reaches
      // the upper third). Near the bottom the trigger ramps toward 95%
      // so short final sections that never reach the 30% line still
      // become active — without the ramp, "A personal note" stays
      // un-highlighted no matter how far the reader scrolls.
      const ratio = maxScroll > 0 ? Math.min(1, scrollTop / maxScroll) : 0;
      const triggerOffset = vh * (0.3 + 0.65 * ratio);

      let next = 0;
      for (let i = 0; i < sectionCount; i++) {
        const el = container.querySelector(`#section-${i}`) as HTMLElement | null;
        if (!el) continue;
        const elRelTop = el.getBoundingClientRect().top - containerTop;
        if (elRelTop <= triggerOffset) next = i;
      }
      setActive(next);
    };
    update();
    container.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      container.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sectionCount, triggerKey, containerRef]);
  return active;
}

// ─── Right scroll gutter — hosts the ScrollRuler component ───────────────────
//
// The gutter height is measured against the viewport so the bottom of the
// ruler never escapes the visible area — avoids the "arrow floats in empty
// space" bug seen on short viewports. ScrollRuler itself handles the tick
// rendering, breathing ticks, progress trail, glow, particles, and pointer.

const GUTTER_TOP = 118;
const GUTTER_BOTTOM_GAP = 156; // leaves space for next-article link + dots
const GUTTER_MAX_HEIGHT = 840;

function useGutterHeight() {
  const [height, setHeight] = useState(GUTTER_MAX_HEIGHT);
  useEffect(() => {
    const measure = () => {
      const available = window.innerHeight - GUTTER_TOP - GUTTER_BOTTOM_GAP;
      setHeight(Math.max(300, Math.min(GUTTER_MAX_HEIGHT, available)));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  return height;
}

/** Subscribe to a MotionValue and mirror it as a React state number.
 *  Needed because ScrollRuler takes a plain progress number (0…1), not a
 *  MotionValue — the breathing-tick / particle maths is done imperatively
 *  in the ruler and isn't driven by Framer. */
function useMotionState(mv: MotionValue<number>) {
  const [value, setValue] = useState(0);
  useMotionValueEvent(mv, "change", (v) => setValue(v));
  return value;
}

/** Track scroll progress (0…1) of a container ref.
 *
 *  Replaces framer-motion's `useScroll({ container })`, which got stuck at 1
 *  when the article body unmounts/remounts (mode="wait" cross-fade): during
 *  the brief gap, scrollHeight collapses, the hook clamps progress to 1, and
 *  doesn't recompute when content remounts.
 *
 *  This version listens to scroll + ResizeObserver on the container, so a
 *  fresh measurement runs whenever the inner layout changes — article switch,
 *  font load, viewport resize. `triggerKey` forces a re-init when needed
 *  (e.g. card.id changes). */
function useContainerProgress(
  containerRef: React.RefObject<HTMLElement>,
  triggerKey: string,
) {
  const progress = useMotionValue(0);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollHeight - el.clientHeight;
      const v = max > 0 ? el.scrollTop / max : 0;
      progress.set(Math.max(0, Math.min(1, v)));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    // Watch first child too — its size, not the fixed container's, is what
    // changes when an article swaps in.
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro.disconnect();
    };
  }, [containerRef, triggerKey, progress]);
  return progress;
}

function ScrollGutter({ progress }: { progress: MotionValue<number> }) {
  const gutterHeight = useGutterHeight();
  const p = useMotionState(progress);
  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        right: 102,
        top: GUTTER_TOP,
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      <ScrollRuler progress={p} height={gutterHeight} />
    </div>
  );
}

// ─── Bottom-left plant + next-article link ──────────────────────────────────
//
// The plant grows from seed to bloom as the reader scrolls — acts as an
// ambient progress indicator. Lives above the "Next article" link, both
// pinned to the bottom-left inside the sidebar column.

function BottomLeftProgress({
  progress,
  nextLabel,
  onNext,
}: {
  progress: MotionValue<number>;
  nextLabel: string;
  onNext?: () => void;
}) {
  const p = useMotionState(progress);
  const shouldReduceMotion = useReducedMotion();
  return (
    <div
      style={{
        position: "fixed",
        left: 104,
        bottom: 40,
        width: 163,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        paddingLeft: 4,
        zIndex: 5,
      }}
    >
      <div style={{ marginBottom: 8, marginLeft: -6 }}>
        <PlantAnimation progress={p} />
      </div>
      <motion.button
        type="button"
        onClick={onNext}
        aria-label={`Next article: ${nextLabel}`}
        whileHover={shouldReduceMotion || !onNext ? undefined : "hover"}
        whileTap={shouldReduceMotion || !onNext ? undefined : "tap"}
        initial="rest"
        animate="rest"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          background: "transparent",
          border: "none",
          padding: "4px 0",
          color: "var(--color-text-secondary-1)",
          fontFamily: "var(--font-body)",
          fontWeight: 500,
          fontSize: 14,
          // Match design-system line-height for wrapped labels — single-line
          // labels still sit on their baseline; multi-line labels stack with
          // a comfortable 1.4 leading instead of colliding.
          lineHeight: 1.4,
          letterSpacing: "-0.028px",
          cursor: onNext ? "pointer" : "default",
          // Wrap labels longer than the 155px sidebar column instead of
          // truncating with an ellipsis.
          maxWidth: 155,
          overflowWrap: "break-word",
          textAlign: "left",
        }}
      >
        <span>{nextLabel}</span>
        {/* Chevron slides right on hover (variants propagate from the
            parent button's hover/tap state). 180ms ease-out matches the
            BackButton's micro-interaction so the two reads as a pair. */}
        <motion.span
          variants={{ rest: { x: 0 }, hover: { x: 2 }, tap: { x: 0 } }}
          transition={{ duration: 0.18, ease: EASE_QUINT }}
          style={{ display: "inline-flex", flexShrink: 0 }}
        >
          <Icon name="chevronRight" size={14} />
        </motion.span>
      </motion.button>
    </div>
  );
}

// ─── Header (same shape as home, but only logo + ModeToggle) ─────────────────

function Header() {
  return (
    <div
      style={{
        position: "fixed",
        top: 53,
        left: 102,
        right: 102,
        zIndex: 10,
        pointerEvents: "none",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pointerEvents: "auto",
        }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-lg)" }}>
          <ArticlessLogo size={32 / 197} interactive />
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-handwritten)",
              fontWeight: 700,
              fontSize: 24,
              lineHeight: 1,
              color: "var(--color-text-white)",
              whiteSpace: "nowrap",
            }}
          >
            Articless
          </p>
        </div>
        <ModeToggle id="article" />
      </header>
    </div>
  );
}

// ─── Back button ─────────────────────────────────────────────────────────────

function BackButton({ onClick }: { onClick?: () => void }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={shouldReduceMotion ? undefined : "hover"}
      initial="rest"
      animate="rest"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "4px 0",
        background: "transparent",
        border: "none",
        color: "var(--color-text-secondary-1)",
        fontFamily: "var(--font-body)",
        fontWeight: 500,
        fontSize: 13,
        lineHeight: 1,
        letterSpacing: "-0.026px",
        cursor: "pointer",
      }}
    >
      <motion.span
        variants={{ rest: { x: 0 }, hover: { x: -2 } }}
        transition={{ duration: 0.22, ease: EASE_QUINT }}
        style={{ display: "inline-flex" }}
      >
        <Icon name="chevronLeft" size={14} />
      </motion.span>
      <span>Back</span>
    </motion.button>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export function ArticlePage({
  card,
  view,
  onChangeView,
  onBack,
  onNext,
  scrollContainerRef,
}: {
  card: CardDef;
  view: ViewMode;
  onChangeView: (next: ViewMode) => void;
  onBack: () => void;
  /** Called with the next article's card id when the reader clicks the
   *  bottom-left "Next article" link. The page-level handler swaps the
   *  selected card; AnimatePresence cross-fades the article wrapper. */
  onNext?: (nextCardId: string) => void;
  /** The article's own scroll viewport (provided by the page wrapper).
   *  Scroll progress, active-section tracking, and TOC anchor scrolls all
   *  read/write this container instead of `window`, so opening the article
   *  never extends document.scrollHeight. */
  scrollContainerRef: React.RefObject<HTMLDivElement>;
}) {
  const article = ARTICLES[card.id] ?? ARTICLES.typography;

  // Sidebar preview always renders the card with the current view mode applied,
  // so flipping round/edged/trim on the ArticlePage live-updates the preview.
  const sidebarVariant = viewToVariant(view);

  // Container scroll progress — raw, not spring-smoothed. The ScrollRuler has
  // its own 0.15s CSS transitions on the indicator/trail/glow, so layering
  // a Framer spring on top just adds lag that reads as "out of sync with
  // the text."
  //
  // Custom hook (not framer's useScroll): the inner AnimatePresence
  // mode="wait" briefly unmounts the article body during cross-fade, which
  // collapses scrollHeight and made framer's useScroll lock progress at 1.
  // useContainerProgress re-measures on ResizeObserver, so the value
  // recovers cleanly when the new article paints.
  const scrollYProgress = useContainerProgress(scrollContainerRef, card.id);

  // Active section — drives the sidebar TOC highlight and re-runs when the
  // article changes (different card → different sections).
  const activeSection = useActiveSection(
    article.sections.length,
    card.id,
    scrollContainerRef,
  );

  return (
    <main
      style={{
        position: "relative",
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "var(--color-bg)",
        color: "var(--color-text-white)",
        fontFamily: "var(--font-body)",
      }}
    >
      <Header />

      {/* Centre divider — stable chrome, lives outside the article-swap
          AnimatePresence so it never flickers between articles. */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          left: 281,
          top: 118,
          width: 1,
          height: "calc(100vh - 160px)",
          maxHeight: 863,
          background: "var(--color-border-primary)",
          opacity: 0.8,
          zIndex: 4,
        }}
      />

      {/* Scroll gutter — also stable; the ScrollRuler reads progress from
          the wrapper container, which is the same element across article
          switches. */}
      <ScrollGutter progress={scrollYProgress} />

      {/*
       * Article-body cross-fade. Wrapper key in page.tsx is now stable, so
       * switching articles via the bottom-left "Next article" link does not
       * remount the chrome (header, divider, gutter). Only this inner
       * subtree swaps. mode="wait" prevents the old article's text from
       * bleeding through the new one's cross-fade — the old fully fades
       * out, scroll resets, then the new fades in. ~0.44s total, well
       * within the page-transition budget.
       */}
      <AnimatePresence
        mode="wait"
        initial={false}
        onExitComplete={() => {
          // Land at the top of the new article between the exit and the
          // enter. Doing it here (rather than in a useEffect on card.id)
          // means the new content paints already at scrollTop=0; no
          // visible jump.
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = 0;
          }
        }}
      >
        <motion.div
          key={card.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: EASE_QUINT }}
        >
      {/* Left sidebar */}
      <aside
        style={{
          position: "fixed",
          left: 102,
          top: 118,
          width: 163,
          display: "flex",
          flexDirection: "column",
          gap: 64,
          zIndex: 5,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 152 }}>
          <BackButton onClick={onBack} />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                paddingLeft: 4,
                width: "100%",
              }}
            >
              {/*
               * No `layoutId` here intentionally. We previously shared
               * `card-${id}` with the grid Card to morph between them, but
               * framer-motion's layout reconciliation left the grid card in
               * a stale projected state after the article exited — the card
               * stopped responding to clicks and hover until a full reload.
               * Sidebar renders independently; the page wrapper's opacity
               * fade is the only entrance/exit, which is plenty.
               */}
              <Card
                card={card}
                rounded={sidebarVariant}
                absolute={false}
                disableTilt
              />
            </div>
            <ViewOperator id="article" value={view} onChange={onChangeView} />
          </div>
        </div>

        {/* Section TOC */}
        <nav
          aria-label="Article sections"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            paddingLeft: 4,
            paddingRight: 4,
            width: "100%",
          }}
        >
          {article.sections.map((s, i) => (
            <a
              key={s.title}
              href={`#section-${i}`}
              onClick={(e) => {
                e.preventDefault();
                const container = scrollContainerRef.current;
                const el = container?.querySelector(
                  `#section-${i}`,
                ) as HTMLElement | null;
                if (el && container) {
                  // Use bounding rects: `el.offsetTop` is relative to the
                  // nearest positioned ancestor (`<article>`), not the
                  // scroll container, so it would land at the wrong
                  // absolute scroll position (clicking section 2 or 3
                  // skipped to the bottom).
                  const containerTop = container.getBoundingClientRect().top;
                  const elTop = el.getBoundingClientRect().top;
                  const target = container.scrollTop + (elTop - containerTop) - 80;
                  container.scrollTo({
                    top: Math.max(0, target),
                    behavior: "smooth",
                  });
                }
              }}
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 13,
                lineHeight: 1.4,
                letterSpacing: "-0.013px",
                color:
                  i === activeSection
                    ? "var(--color-text-secondary-1)"
                    : "var(--color-icon-tertiary)",
                textDecoration: "none",
                // Wrap any TOC item that would exceed the 155px sidebar
                // column instead of overflowing horizontally. line-height
                // 1.4 (design-system value) carries through wrapped lines.
                maxWidth: 155,
                overflowWrap: "break-word",
                transition: "color 220ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {s.title}
            </a>
          ))}
        </nav>
      </aside>

      {/* Bottom-left plant + next-article link */}
      <BottomLeftProgress
        progress={scrollYProgress}
        nextLabel={article.next.label}
        onNext={onNext ? () => onNext(article.next.id) : undefined}
      />

      {/* Main article content */}
      <article
        style={{
          marginLeft: "calc(16.67% + 146px)",
          paddingTop: 118,
          paddingBottom: 200,
          width: 800,
          maxWidth: "calc(100% - 16.67% - 146px - 180px)",
          display: "flex",
          flexDirection: "column",
          gap: 40,
          position: "relative",
          zIndex: 1,
        }}
      >
        {article.sections.map((section, idx) => (
          <section
            key={section.title}
            id={`section-${idx}`}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              width: "100%",
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: "var(--font-body)",
                fontWeight: 600,
                fontSize: 14,
                lineHeight: 1.4,
                letterSpacing: "-0.07px",
                color: "var(--color-text-secondary-2)",
              }}
            >
              {idx + 1}. {section.title}
            </h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 22,
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 15,
                lineHeight: 1.5,
                letterSpacing: "-0.015px",
                color: "var(--color-text-primary-2)",
              }}
            >
              {section.body.map((para, i) => (
                <p key={i} style={{ margin: 0 }}>
                  {para}
                </p>
              ))}
            </div>
          </section>
        ))}
      </article>
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

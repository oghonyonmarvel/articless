"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SplashScreen } from "@/components/layout/SplashScreen";
import { HomePage } from "@/components/home/HomePage";
import { ArticlePage } from "@/components/article/ArticlePage";
import { CARDS, type CardDef } from "@/components/cards/cardData";
import type { ViewMode } from "@/components/ui/ViewOperator";

type Stage = "splash" | "home";

export default function Page() {
  const shouldReduceMotion = useReducedMotion();
  const [stage, setStage] = useState<Stage>("splash");
  const [runCount, setRunCount] = useState(0);
  // Two view-modes — deliberately separate. The article toggle controls
  // only the sidebar preview; the home grid keeps its own. Sharing them
  // caused all 6 home DealCards (each with `layoutId="card-{id}"`) to
  // remount via HomePage's <AnimatePresence> whenever the user clicked
  // the article toggle, which competed with the sidebar Card's matching
  // layoutId — Framer's projection reconciliation made the sidebar card
  // visually disappear mid-toggle.
  const [view, setView] = useState<ViewMode>("edged");
  const [articleView, setArticleView] = useState<ViewMode>("edged");
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  // The article is rendered inside its own viewport-sized scroll container so
  // its long body doesn't extend document.scrollHeight. Otherwise, when the
  // user reads, scrolls, and clicks Back, the home page underneath ends up
  // scrolled past its content (body height shrinks, but the scroll position
  // stays clamped at the old maxScroll). With a self-contained scroller, the
  // body never grows and Back returns to a pristine home view.
  const articleScrollRef = useRef<HTMLDivElement>(null);

  const handleEnter = () => {
    setStage("home");
    setRunCount((c) => c + 1);
  };

  const handleReplay = () => {
    setStage("splash");
    setSelectedCardId(null);
  };

  const handleSelectCard = (card: CardDef) => {
    // Sidebar preview opens with the same variant the user had on the
    // grid (continuity), then the article toggle can change it locally
    // without touching the home grid behind.
    setArticleView(view);
    setSelectedCardId(card.id);
  };

  const handleBack = () => {
    setSelectedCardId(null);
  };

  // Next article — driven by the bottom-left link. Each article declares its
  // `next` in articleContent; ArticlePage forwards that id here. Setting
  // selectedCardId changes the AnimatePresence key, so the current article
  // exits while the next one enters as a clean cross-fade. The new wrapper
  // remounts with scrollTop=0, so the reader always lands at the top of the
  // new piece.
  const handleNextArticle = (nextCardId: string) => {
    const card = CARDS.find((c) => c.id === nextCardId);
    if (card) setSelectedCardId(card.id);
  };

  const selectedCard = selectedCardId
    ? CARDS.find((c) => c.id === selectedCardId) ?? null
    : null;

  return (
    <div
      style={{
        // Lock the page wrapper to viewport height with overflow:hidden so
        // the document never produces its own scrollbar. The home grid is
        // sized to fit one viewport, and the article overlay (fixed +
        // overflowY:auto below) is the only scroller in the app — that
        // prevents the "two scrollbars stacked" issue when the article
        // opens on top of the home page.
        height: "100vh",
        overflow: "hidden",
        backgroundColor: "var(--color-bg)",
        position: "relative",
      }}
    >
      {/*
       * HomePage is always mounted as the base layer. ArticlePage overlays
       * on top via AnimatePresence when a card is selected. This guarantees
       * the home page is clickable the instant the article starts to exit —
       * previously, both pages lived inside the same AnimatePresence with
       * position:absolute inset:0, so the exiting article could sit on top
       * of the home page (covering clicks) until Framer finished reconciling
       * shared layout state, which sometimes stalled the page.
       *
       * No `LayoutGroup` / `layoutId` between the grid card and the article
       * sidebar Card: framer-motion left the grid card in a stale projected
       * state after the sidebar unmounted, breaking click + hover until a
       * full reload. A clean cross-fade is reliable; the morph isn't worth
       * the bug.
       */}
      <HomePage
        key={runCount}
        play={runCount > 0}
        onReplay={handleReplay}
        onSelectCard={handleSelectCard}
        view={view}
        onChangeView={setView}
        selectedCardId={selectedCardId}
      />
      <AnimatePresence>
        {selectedCard && (
          <motion.div
            ref={articleScrollRef}
            // Stable key for the article overlay. Article-to-article swaps
            // (the bottom-left "Next article" link) used to remount the
            // entire wrapper, which made the chrome (header, sidebar,
            // scroll gutter) flicker and produced the "broken" feel of
            // text from two articles overlapping during the cross-fade.
            // With a stable key the wrapper persists; only the article
            // body content animates between articles, handled inside
            // ArticlePage's own AnimatePresence.
            key="article-overlay"
            // Suppresses the OS scrollbar gutter — the ScrollRuler on the
            // right is the design's progress affordance, an extra strip of
            // chrome would just compete with it.
            className="scroll-hidden"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            // pointerEvents:none lives in the exit object (not transitionEnd)
            // so it snaps off as soon as Back is clicked. Otherwise the
            // fading wrapper still swallows clicks for the full 0.3s exit,
            // and a user re-clicking the same card sees nothing happen.
            exit={
              shouldReduceMotion
                ? { opacity: 0, pointerEvents: "none" }
                : { opacity: 0, scale: 0.98, pointerEvents: "none" }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
                : {
                    default: { type: "spring", visualDuration: 0.4, bounce: 0.18 },
                    opacity: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                  }
            }
            style={{
              position: "fixed",
              inset: 0,
              overflowY: "auto",
              // `none` (not `contain`) suppresses the elastic rubber-band
              // entirely. Combined with the solid bg below, the home page
              // can no longer peek through at the scroll boundaries.
              overscrollBehavior: "none",
              // Solid bg so an in-progress rubber-band, momentum scroll, or
              // partial fade never reveals the home page through gaps in
              // the (transparent by default) fixed overlay.
              backgroundColor: "var(--color-bg)",
              zIndex: 10,
            }}
          >
            <ArticlePage
              card={selectedCard}
              view={articleView}
              onChangeView={setArticleView}
              onBack={handleBack}
              onNext={handleNextArticle}
              scrollContainerRef={articleScrollRef}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {stage === "splash" && (
          <SplashScreen key="splash" onEnter={handleEnter} />
        )}
      </AnimatePresence>
    </div>
  );
}

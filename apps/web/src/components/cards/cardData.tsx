"use client";

import { motion, useReducedMotion } from "framer-motion";

/* ─────────────────────────────────────────────────────────
 * Cards — shared data + renderer used by HomePage and ArticlePage.
 *
 * Three view variants:
 *   - "edged"  — book-spine style, right-rounded only (home default)
 *   - "full"   — fully rounded book cover (round-view)
 *   - "trim"   — torn-edge silhouette (trim-view, irregular path)
 *
 * All illustration components (AiStar, TypographyChevron, …) and the
 * trim path live here so the article-page sidebar preview renders
 * identically to the grid card.
 * ───────────────────────────────────────────────────────── */

const EASE = [0.165, 0.84, 0.44, 1] as const;

// ─── Card data ───────────────────────────────────────────────────────────────

export type CardVariant = "edged" | "full" | "trim";

export type CardDef = {
  id: string;
  title: string;
  subtitle: string;
  subtitleColor: string;
  titleColor: string;
  bg: string; // flat fill OR linear-gradient
  spineColor: string; // blurred left edge
  width: 148 | 158;
  height: 203.725 | 217.49;
  offsetX: number; // ml in Figma
  offsetY: number; // mt in Figma
  tilt: number; // rotation (deg)
  illustration: React.ReactNode;
  roundArt: React.ReactNode;
};

const cardFrameBg = "url('/figma/card-texture.png') center / cover";

const TRIM_FILL: Record<string, string> = {
  ai: "#156544",
  designing: "#295EC2",
  thinking: "#8E53DA",
  basics: "#B9B8B6",
  typography: "#897452",
  simple: "#161E37",
};

const TRIM_PATH_D =
  "M-2.51331 -2.51859L4.60565 3.48989L6.31998 -6.26709L9.47998 3.22314L12.64 -5.86154L15.8 2.61481L18.96 -2.83779L22.12 -4.15744L25.28 -2.01005L28.44 0.517955L31.6 -3.3329L34.76 -4.14848L37.92 -5.62677L41.08 3.38306L44.24 -2.89536L47.4 -0.905325L50.56 -3.34121L53.72 -3.81201L56.88 -3.63802L60.04 5.1345L63.2 -1.9883L66.36 -6.04832L69.52 -3.27085L72.68 6.31726L75.84 -1.16247L79 -3.30603L82.16 -0.0609527L85.32 -0.439001L88.48 -3.22991L91.64 -0.988483L94.8 -1.01983L97.96 -2.29598L101.12 -5.38242L104.28 -2.92094L107.44 -5.48477L110.6 -3.06551L113.76 -4.07108L116.92 0.00109625L120.08 -2.67019L123.24 0.465501L126.4 -1.18742L129.56 0.244173L132.72 -2.61326L135.88 1.53632L139.04 -3.70903L142.2 -1.1081L145.36 -0.981447L148.52 0.198756L151.68 -3.95722L154.15 1.66553L159.681 -1.66078L154.202 4.7718L160.308 6.39658L158.661 9.59496L162.089 12.7933L163.073 15.9917L163.682 19.1901L153.09 22.3885L159.913 25.5869L154.4 28.7852L159.44 31.9836L153.36 35.182L160.308 38.3804L154.496 41.5788L160.809 44.7771L163.099 47.9755L160.852 51.1739L159.913 54.3723L162.224 57.5707L155.894 60.769L159.158 63.9674L156.101 67.1658L160.886 70.3642L162.583 73.5626L160.818 76.7609L153.987 79.9593L161.232 83.1577L161.677 86.3561L160.306 89.5545L158.455 92.7528L159.155 95.9512L163.769 99.1496L158.113 102.348L154.896 105.546L162.962 108.745L162.693 111.943L163.118 115.142L161.466 118.34L162.329 121.538L152.761 124.737L161.209 127.935L158.801 131.133L162.876 134.332L156.099 137.53L160.539 140.729L155.933 143.927L160.441 147.125L152.723 150.324L161.69 153.522L160.221 156.72L160.534 159.919L160.585 163.117L163.157 166.316L156.19 169.514L162.837 172.712L163.757 175.911L158.555 179.109L156.222 182.307L158.613 185.506L156.877 188.704L161.395 191.903L158.056 195.101L162.206 198.299L154.198 201.498L158.614 204.696L156.563 207.895L158.845 211.093L155.219 213.14L158.136 217.624L157.282 223.386L151.68 222.994L148.52 222L145.36 220.966L142.2 212.876L139.04 220.45L135.88 214.271L132.72 218.339L129.56 220.92L126.4 221.004L123.24 215.424L120.08 220.773L116.92 212.163L113.76 218.814L110.6 219.346L107.44 220.777L104.28 218.37L101.12 220.634L97.96 220.926L94.8 218.761L91.64 211.377L88.48 219.888L85.32 216.439L82.16 219.63L79 215.729L75.84 221.724L72.68 212.789L69.52 219.025L66.36 220.597L63.2 220.128L60.04 221.668L56.88 217.634L53.72 213.987L50.56 219.521L47.4 216.188L44.24 221.058L41.08 216.931L37.92 218.437L34.76 222.741L31.6 219.296L28.44 215.474L25.28 222.159L22.12 211.715L18.96 221.541L15.8 213.189L12.64 220.69L9.47998 216.157L6.31998 219.354L3.26681 217.231L-4.3511 221.789L-2.94189 215.51L-4.64855 211.093L6.10249 207.895L-5.13662 204.696L6.10697 201.498L-3.45043 198.299L2.06038 195.101L-0.979363 191.903L2.2606 188.704L-1.52117 185.506L3.86235 182.307L-6.21191 179.109L-0.581484 175.911L-5.6554 172.712L2.08149 169.514L-4.92105 166.316L-3.05575 163.117L-0.431161 159.919L-1.79751 156.72L-2.50627 153.522L4.02099 150.324L-0.720294 147.125L-4.5865 143.927L-0.111962 140.729L2.4493 137.53L-5.18779 134.332L2.76786 131.133L-1.99837 127.935L-4.73106 124.737L-2.7954 121.538L-2.92206 118.34L-4.34534 115.142L5.43467 111.943L-0.88597 108.745L0.843074 105.546L-4.23084 102.348L4.72079 99.1496L-5.26711 95.9512L3.64294 92.7528L-1.40987 89.5545L4.63507 86.3561L-0.850149 83.1577L-4.58266 79.9593L-4.60569 76.7609L0.431762 73.5626L-2.13462 70.3642L-5.56456 67.1658L-1.83461 63.9674L-4.63255 60.769L-3.39862 57.5707L3.2457 54.3723L-4.16943 51.1739L-2.11159 47.9755L-2.48324 44.7771L-4.65814 41.5788L-3.76771 38.3804L3.47406 35.182L-2.45446 31.9836L-4.82254 28.7852L-1.3894 25.5869L-1.4975 22.3885L-3.13059 19.1901L-0.270602 15.9917L-0.309622 12.7933L-4.62296 9.59496L-2.90927 6.39658L4.51801 5.06989L-2.51331 -2.51859Z";

function scaleTrimPath(w: number, h: number): string {
  const sx = w / 158;
  const sy = h / 218;
  return TRIM_PATH_D.replace(
    /(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?) (-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
    (_m, x: string, y: string) =>
      `${(parseFloat(x) * sx).toFixed(4)} ${(parseFloat(y) * sy).toFixed(4)}`,
  );
}

function TrimShape({ fill }: { fill: string }) {
  return (
    <svg
      viewBox="0 0 158 218"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      focusable="false"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "visible",
        display: "block",
        pointerEvents: "none",
      }}
    >
      <path fillRule="evenodd" clipRule="evenodd" d={TRIM_PATH_D} fill={fill} />
    </svg>
  );
}

// ─── Edged-view illustrations (cover style) ───────────────────────────────────

function AiStar() {
  return (
    <img
      src="/figma/illus-ai-star.svg"
      alt=""
      aria-hidden
      style={{ position: "absolute", left: 13.18, top: 41.94, width: 32.114, height: 32.955 }}
    />
  );
}

function DesigningArrow() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: 104.27,
        top: 65.89,
        width: 92.206,
        height: 39.609,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 15.352,
          height: 91.474,
          background: "#ffffff",
          borderRadius: 15.352,
          transform: "rotate(74.25deg)",
          transformOrigin: "center",
        }}
      />
    </div>
  );
}

function ThinkingDots() {
  return (
    <img
      src="/figma/illus-thinking.svg"
      alt=""
      aria-hidden
      style={{ position: "absolute", left: 13.18, top: 41.94, width: 50.834, height: 30.537 }}
    />
  );
}

function BasicsBars() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: 13.18,
        top: 41.94,
        width: 7.789,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <div style={{ width: 1.198, height: 85.684, background: "#3d3b2c", borderRadius: 9.587 }} />
      <div style={{ width: 1.798, height: 85.684, background: "#3d3b2c", borderRadius: 9.587 }} />
      <div style={{ width: 2.397, height: 85.684, background: "#3d3b2c", borderRadius: 9.587 }} />
    </div>
  );
}

function TypographyChevron() {
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 89.78,
          top: 61.41,
          width: 92.215,
          height: 39.534,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 15.352,
            height: 91.474,
            background: "#ffffff",
            transform: "scaleY(-1) rotate(105.7deg)",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 89.56,
          top: 86.22,
          width: 91.441,
          height: 44.544,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 15.352,
            height: 91.474,
            background: "#ffffff",
            transform: "scaleY(-1) rotate(70.83deg)",
          }}
        />
      </div>
    </>
  );
}

function SimpleInterfacesMark() {
  return (
    <img
      src="/figma/illus-simple.svg"
      alt=""
      aria-hidden
      style={{ position: "absolute", left: 63.98, top: 74.27, width: 110.771, height: 11.585 }}
    />
  );
}

// ─── Round-view assets ────────────────────────────────────────────────────────

function ChapterMark({ id, color }: { id: string; color: string }) {
  const dot = (left: number, size: number, opacity = 1): React.CSSProperties => ({
    position: "absolute",
    left,
    top: 0,
    width: size,
    height: size,
    borderRadius: "50%",
    background: color,
    opacity,
  });
  const square = (left: number, size: number, radius = 0.6): React.CSSProperties => ({
    position: "absolute",
    left,
    top: 0,
    width: size,
    height: size,
    borderRadius: radius,
    background: color,
  });
  const tri = (left: number, w: number, h: number, opacity = 1): React.CSSProperties => ({
    position: "absolute",
    left,
    top: 0,
    width: 0,
    height: 0,
    borderLeft: `${w}px solid ${color}`,
    borderTop: `${h / 2}px solid transparent`,
    borderBottom: `${h / 2}px solid transparent`,
    opacity,
  });

  switch (id) {
    case "ai":
      return (
        <div aria-hidden style={{ position: "absolute", left: 12.385, top: 34.677, width: 10.963, height: 6.638 }}>
          <div style={dot(0, 5.867, 0.75)} />
          <div style={dot(5.154, 5.867)} />
        </div>
      );
    case "designing":
      return (
        <div aria-hidden style={{ position: "absolute", left: 16.292, top: 25.355, width: 25.945, height: 8.814 }}>
          <div style={dot(0, 8.814, 0.75)} />
          <div style={tri(13, 12, 8.814)} />
        </div>
      );
    case "thinking":
      return (
        <div aria-hidden style={{ position: "absolute", left: 12.385, top: 34.677, width: 12.254, height: 7.126 }}>
          <div style={dot(0, 6.212, 0.75)} />
          <div style={tri(6.99, 5.52, 5.824)} />
        </div>
      );
    case "simple":
      return (
        <div aria-hidden style={{ position: "absolute", left: 12.385, top: 34.677, width: 12.832, height: 7.213 }}>
          <div style={dot(0, 6.212, 0.75)} />
          <div style={dot(6.696, 6.212)} />
        </div>
      );
    case "typography":
      return (
        <div aria-hidden style={{ position: "absolute", left: 13.222, top: 37.021, width: 12.437, height: 5.826 }}>
          <div style={dot(0, 5.826, 0.75)} />
          <div style={square(7.148, 5.289, 0.6)} />
        </div>
      );
    case "basics":
      return (
        <div aria-hidden style={{ position: "absolute", left: 12.385, top: 34.677, width: 10.961, height: 6.637 }}>
          <div style={dot(0, 5.867, 0.7)} />
          <div style={square(5.154, 5.865, 1.2)} />
        </div>
      );
    default:
      return null;
  }
}

function AiStarBig() {
  return (
    <img
      src="/figma/illus-ai-star.svg"
      alt=""
      aria-hidden
      style={{ position: "absolute", left: -11.766, top: 59.447, width: 80.987, height: 82.546 }}
    />
  );
}

function DesigningPillBig() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: -5,
        top: 80,
        width: 100,
        height: 28,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 100,
          height: 5.5,
          background: "#ffffff",
          borderRadius: 2.75,
          transform: "rotate(-14deg)",
          transformOrigin: "center",
        }}
      />
    </div>
  );
}

function ThinkingDotsBig() {
  return (
    <>
      <div
        aria-hidden
        style={{ position: "absolute", left: 13.128, top: 98.699, width: 14.149, height: 14.149, borderRadius: "50%", background: "rgba(255,255,255,0.55)" }}
      />
      <div
        aria-hidden
        style={{ position: "absolute", left: 26.958, top: 84.836, width: 23.581, height: 23.581, borderRadius: "50%", background: "rgba(255,255,255,0.82)" }}
      />
      <div
        aria-hidden
        style={{ position: "absolute", left: 43.612, top: 69.266, width: 27.894, height: 27.894, borderRadius: "50%", background: "#ffffff" }}
      />
    </>
  );
}

function SimpleMarkBig() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: -5,
        top: 65,
        width: 110.771,
        height: 35,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src="/figma/illus-simple.svg"
        alt=""
        aria-hidden
        style={{
          width: 110.771,
          height: 11.585,
          transform: "rotate(-12deg)",
          transformOrigin: "center",
          display: "block",
        }}
      />
    </div>
  );
}

function TypographyChevronBig() {
  return (
    <div aria-hidden style={{ position: "absolute", left: -64.491, top: 64.272, width: 95.529, height: 71.67 }}>
      <div
        style={{
          position: "absolute",
          left: 38,
          top: -6,
          width: 18,
          height: 95,
          background: "#ffffff",
          transform: "rotate(-60deg)",
          transformOrigin: "center",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 38,
          top: 42,
          width: 18,
          height: 95,
          background: "#ffffff",
          transform: "rotate(60deg)",
          transformOrigin: "center",
        }}
      />
    </div>
  );
}

function BasicsBarsBig() {
  return (
    <div aria-hidden style={{ position: "absolute", left: 12.385, top: 55.732, width: 21.201, height: 88.76 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 2.4, height: 87.742, background: "#3d3b2c", borderRadius: 1.2, opacity: 0.7 }} />
      <div style={{ position: "absolute", left: 6.5, top: 0, width: 3.2, height: 87.834, background: "#3d3b2c", borderRadius: 1.6, opacity: 0.85 }} />
      <div style={{ position: "absolute", left: 14, top: 0, width: 4.2, height: 87.927, background: "#3d3b2c", borderRadius: 2.1 }} />
    </div>
  );
}

export const CARDS: CardDef[] = [
  {
    id: "ai",
    title: "AI & Design",
    subtitle: "A shift in how we design.",
    titleColor: "#ffffff",
    subtitleColor: "#b3c4bd",
    bg: "linear-gradient(-89.83deg, rgb(21,101,68) 0.28%, rgb(40,104,78) 103.66%)",
    spineColor: "#2d8661",
    width: 148,
    height: 203.725,
    offsetX: 5.76,
    offsetY: 16.87,
    tilt: -8.6,
    illustration: <AiStar />,
    roundArt: <AiStarBig />,
  },
  {
    id: "designing",
    title: "Designing Articless",
    subtitle: "A thought process on articless",
    titleColor: "#ffffff",
    subtitleColor: "#d3d6dc",
    bg: "linear-gradient(-89.83deg, rgb(41,94,194) 0.28%, rgb(50,99,191) 103.66%)",
    spineColor: "#4c79d1",
    width: 158,
    height: 217.49,
    offsetX: 246.99,
    offsetY: 0,
    tilt: 0,
    illustration: <DesigningArrow />,
    roundArt: <DesigningPillBig />,
  },
  {
    id: "thinking",
    title: "Design Thinking",
    subtitle: "Design better interfaces.",
    titleColor: "#ffffff",
    subtitleColor: "#cfb6ef",
    bg: "linear-gradient(-89.83deg, rgb(142,83,218) 0.28%, rgb(147,90,220) 103.66%)",
    spineColor: "#a77cdf",
    width: 148,
    height: 203.725,
    offsetX: 469.54,
    offsetY: 16,
    tilt: 8.6,
    illustration: <ThinkingDots />,
    roundArt: <ThinkingDotsBig />,
  },
  {
    id: "basics",
    title: "The Basics",
    subtitle: "Improving quality & taste.",
    titleColor: "#171510",
    subtitleColor: "#676661",
    bg: "#b9b8b6",
    spineColor: "#e2e2de",
    width: 148,
    height: 203.725,
    offsetX: 0,
    offsetY: 282.43,
    tilt: 8.6,
    illustration: <BasicsBars />,
    roundArt: <BasicsBarsBig />,
  },
  {
    id: "typography",
    title: "Typography",
    subtitle: "The beauty of design.",
    titleColor: "#ffffff",
    subtitleColor: "#f1e6d5",
    bg: "#846f4e",
    spineColor: "#b69d75",
    width: 158,
    height: 217.49,
    offsetX: 244.62,
    offsetY: 305.49,
    tilt: 0,
    illustration: <TypographyChevron />,
    roundArt: <TypographyChevronBig />,
  },
  {
    id: "simple",
    title: "Simple Interfaces",
    subtitle: "Hide complex thinking.",
    titleColor: "#ffffff",
    subtitleColor: "#b1b3b9",
    bg: "#161e37",
    spineColor: "#273560",
    width: 148,
    height: 203.725,
    offsetX: 469.26,
    offsetY: 281.56,
    tilt: -8.6,
    illustration: <SimpleInterfacesMark />,
    roundArt: <SimpleMarkBig />,
  },
];

// ─── Card renderer ───────────────────────────────────────────────────────────

/**
 * Renders a card in one of three variants.
 *
 * When `absolute` is true (default), the card is absolutely positioned using
 * card.offsetX / card.offsetY (the grid layout). When false, the card renders
 * at natural size at its origin — the article page uses this for the sidebar
 * preview. Tilted cards don't tilt in the sidebar preview (disableTilt=true).
 */
export function Card({
  card,
  rounded = "edged",
  absolute = true,
  disableTilt = false,
  onClick,
  layoutId,
  shadow = true,
}: {
  card: CardDef;
  rounded?: CardVariant;
  absolute?: boolean;
  disableTilt?: boolean;
  onClick?: () => void;
  layoutId?: string;
  shadow?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const cornerRadius = card.width === 158 ? 20.47 : 19.174;
  const spineWidth = card.width === 158 ? 5.757 : 5.393;
  const blur = card.width === 158 ? 2.239 : 2.097;

  const titleTop =
    rounded === "full"
      ? card.id === "typography"
        ? 171.88
        : card.id === "designing"
          ? 172.45
          : 161
      : card.width === 158
        ? card.id === "typography"
          ? 168.23
          : 165.04
        : 157.59;

  const titleLeft =
    rounded === "full"
      ? card.id === "typography"
        ? 13.22
        : card.id === "designing"
          ? 14.5
          : 12.385
      : card.width === 158
        ? 14.07
        : 13.18;

  const tilt = disableTilt ? 0 : card.tilt;
  const isTilted = tilt !== 0;
  const wrapperW = isTilted ? 176.8 : card.width;
  const wrapperH = isTilted ? 223.565 : card.height;

  const trimClip =
    rounded === "trim" ? `path('${scaleTrimPath(card.width, card.height)}')` : undefined;

  const titleBlock = (
    <div
      style={{
        position: "absolute",
        left: titleLeft,
        top: titleTop,
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: "var(--font-body)",
          fontWeight: 500,
          fontSize: 10,
          lineHeight: 1.4,
          letterSpacing: "-0.01px",
          color: card.titleColor,
          whiteSpace: "nowrap",
        }}
      >
        {card.title}
      </p>
      <p
        style={{
          margin: 0,
          fontFamily: "var(--font-body)",
          fontWeight: 400,
          fontSize: 9,
          lineHeight: 1.5,
          letterSpacing: "-0.045px",
          color: card.subtitleColor,
          whiteSpace: "nowrap",
        }}
      >
        {card.subtitle}
      </p>
    </div>
  );

  // All three variant bodies are rendered up-front and stacked. Switching
  // between them is a pure opacity transition on stable nodes — no mount,
  // no unmount, no AnimatePresence — which sidesteps every projection /
  // reconciliation conflict the layoutId wrapper had with the previous
  // approach. The inactive layers stay invisible (`opacity: 0`) and
  // pointer-events-disabled, so they don't interfere with hover or clicks.
  const trimBody = (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <TrimShape fill={TRIM_FILL[card.id] ?? "#888"} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: trimClip,
          WebkitClipPath: trimClip,
        }}
      >
        {card.illustration}
        {titleBlock}
      </div>
    </div>
  );

  const fullBody = (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: card.bg,
        borderRadius: cornerRadius,
        overflow: "hidden",
      }}
    >
      <img
        src={`/figma/round-card-${card.id}.svg`}
        alt=""
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: cardFrameBg,
          mixBlendMode: "soft-light",
          pointerEvents: "none",
        }}
      />
      <ChapterMark id={card.id} color={card.titleColor} />
      {card.roundArt}
      {titleBlock}
    </div>
  );

  const edgedBody = (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius: `0 ${cornerRadius}px ${cornerRadius}px 0`,
        overflow: "hidden",
        background: card.bg,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: spineWidth,
          height: "100%",
          background: card.spineColor,
          filter: `blur(${blur}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: cardFrameBg,
          mixBlendMode: "soft-light",
          pointerEvents: "none",
        }}
      />
      {card.illustration}
      {titleBlock}
    </div>
  );

  const variantBodies: Record<CardVariant, React.ReactNode> = {
    edged: edgedBody,
    full: fullBody,
    trim: trimBody,
  };
  const VARIANT_ORDER: readonly CardVariant[] = ["edged", "full", "trim"];

  const wrapperStyle: React.CSSProperties = absolute
    ? {
        position: "absolute",
        left: card.offsetX,
        top: card.offsetY,
        width: wrapperW,
        height: wrapperH,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }
    : {
        width: wrapperW,
        height: wrapperH,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      };

  const ENTER_EASE = [0.22, 1, 0.36, 1] as const; // ease-out quint
  const VARIANT_DURATION = 0.24;
  const variantTransition = reduceMotion
    ? { duration: 0 }
    : { duration: VARIANT_DURATION, ease: ENTER_EASE };

  const inner = (
    <motion.div
      layoutId={layoutId}
      whileHover={
        onClick && !reduceMotion
          ? { y: -8, transition: { duration: 0.3, ease: EASE } }
          : undefined
      }
      // Press feedback — scale composes with whileHover's lift, so the card
      // appears to settle under finger pressure. Spring gives the release a
      // tiny rebound, matching the article's spring entrance.
      whileTap={
        onClick && !reduceMotion
          ? {
              scale: 0.96,
              transition: { type: "spring", visualDuration: 0.18, bounce: 0.28 },
            }
          : undefined
      }
      style={{
        position: "relative",
        width: card.width,
        height: card.height,
        rotate: tilt,
        transformOrigin: "center",
        willChange: "transform, opacity, filter",
        filter: shadow ? "drop-shadow(0 2px 6px rgba(0, 0, 0, 0.06))" : undefined,
        cursor: onClick ? "pointer" : "default",
      }}
      onClick={onClick}
    >
      {VARIANT_ORDER.map((variant) => {
        const isActive = variant === rounded;
        return (
          <motion.div
            key={variant}
            initial={false}
            animate={{ opacity: isActive ? 1 : 0 }}
            transition={variantTransition}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: isActive ? "auto" : "none",
              willChange: "opacity",
            }}
          >
            {variantBodies[variant]}
          </motion.div>
        );
      })}
    </motion.div>
  );

  return <div style={wrapperStyle}>{inner}</div>;
}

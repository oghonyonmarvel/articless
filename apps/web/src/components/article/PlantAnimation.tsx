"use client";

import { useMemo } from "react";

/* ─────────────────────────────────────────────────────────
 * Plant growth animation keyed to reading progress.
 * Stages: seed (0–0.1) → sprout → stem → leaves → bloom (0.75–1).
 * Lives in the bottom-left of the sidebar above the next-article link.
 * ───────────────────────────────────────────────────────── */

interface PlantAnimationProps {
  progress: number;
}

export function PlantAnimation({ progress }: PlantAnimationProps) {
  const p = Math.max(0, Math.min(1, progress));

  const plant = useMemo(() => {
    const seedScale = p < 0.1 ? 1 : Math.max(0.3, 1 - (p - 0.1) * 2);
    const stemHeight = p < 0.1 ? 0 : Math.min(1, (p - 0.1) / 0.4);
    const leaf1 = p < 0.3 ? 0 : Math.min(1, (p - 0.3) / 0.2);
    const leaf2 = p < 0.4 ? 0 : Math.min(1, (p - 0.4) / 0.2);
    const leaf3 = p < 0.55 ? 0 : Math.min(1, (p - 0.55) / 0.2);
    const leaf4 = p < 0.65 ? 0 : Math.min(1, (p - 0.65) / 0.2);
    const flowerScale = p < 0.75 ? 0 : Math.min(1, (p - 0.75) / 0.25);
    const rootSpread = p < 0.15 ? 0 : Math.min(1, (p - 0.15) / 0.3);
    return { seedScale, stemHeight, leaf1, leaf2, leaf3, leaf4, flowerScale, rootSpread };
  }, [p]);

  const stemTop = 90 - plant.stemHeight * 52;
  const stemBottom = 90;

  return (
    <div className="w-[80px] h-[120px] relative">
      <svg viewBox="0 0 80 120" width="80" height="120" fill="none" className="block">
        {/* Roots */}
        <g opacity={plant.rootSpread}>
          <path
            d={`M40 ${stemBottom} Q35 ${stemBottom + 8} ${40 - 12 * plant.rootSpread} ${stemBottom + 14 * plant.rootSpread}`}
            stroke="#3d3a2e"
            strokeWidth="1"
            strokeLinecap="round"
            opacity={0.5}
          />
          <path
            d={`M40 ${stemBottom} Q45 ${stemBottom + 6} ${40 + 10 * plant.rootSpread} ${stemBottom + 12 * plant.rootSpread}`}
            stroke="#3d3a2e"
            strokeWidth="1"
            strokeLinecap="round"
            opacity={0.5}
          />
          <path
            d={`M40 ${stemBottom + 2} Q40 ${stemBottom + 10} ${40 - 3 * plant.rootSpread} ${stemBottom + 18 * plant.rootSpread}`}
            stroke="#3d3a2e"
            strokeWidth="0.8"
            strokeLinecap="round"
            opacity={0.35}
          />
        </g>

        {/* Soil/ground line */}
        <line
          x1={20}
          y1={stemBottom + 1}
          x2={60}
          y2={stemBottom + 1}
          stroke="#2a2820"
          strokeWidth="0.5"
          opacity={0.4}
        />

        {/* Seed */}
        <ellipse
          cx={40}
          cy={stemBottom - 2}
          rx={4 * plant.seedScale}
          ry={3 * plant.seedScale}
          fill="#5c5640"
          opacity={plant.seedScale > 0.5 ? 1 : 0.6}
        />
        <ellipse
          cx={40}
          cy={stemBottom - 2}
          rx={3.2 * plant.seedScale}
          ry={2.2 * plant.seedScale}
          fill="#6b6450"
          opacity={plant.seedScale > 0.5 ? 0.6 : 0.3}
        />

        {/* Stem */}
        {plant.stemHeight > 0 && (
          <path
            d={`M40 ${stemBottom} Q${39 + Math.sin(p * 2) * 2} ${(stemTop + stemBottom) / 2} 40 ${stemTop}`}
            stroke="#4a6e4a"
            strokeWidth={1.2 + plant.stemHeight * 0.6}
            strokeLinecap="round"
            style={{ transition: "d 0.3s ease" }}
          />
        )}

        {/* Leaf pair 1 */}
        {plant.leaf1 > 0 && (
          <g opacity={plant.leaf1}>
            <path
              d={`M40 ${stemBottom - plant.stemHeight * 18} Q${40 + 10 * plant.leaf1} ${stemBottom - plant.stemHeight * 18 - 6 * plant.leaf1} ${40 + 14 * plant.leaf1} ${stemBottom - plant.stemHeight * 18 - 2 * plant.leaf1}`}
              stroke="#3d6b3d"
              strokeWidth="0.6"
              fill="#3d6b3d"
              fillOpacity={0.35 * plant.leaf1}
            />
            <path
              d={`M40 ${stemBottom - plant.stemHeight * 18} Q${40 - 9 * plant.leaf1} ${stemBottom - plant.stemHeight * 18 - 5 * plant.leaf1} ${40 - 13 * plant.leaf1} ${stemBottom - plant.stemHeight * 18 - 1 * plant.leaf1}`}
              stroke="#3d6b3d"
              strokeWidth="0.6"
              fill="#3d6b3d"
              fillOpacity={0.3 * plant.leaf1}
            />
          </g>
        )}

        {/* Leaf pair 2 */}
        {plant.leaf2 > 0 && (
          <g opacity={plant.leaf2}>
            <path
              d={`M40 ${stemBottom - plant.stemHeight * 30} Q${40 + 13 * plant.leaf2} ${stemBottom - plant.stemHeight * 30 - 8 * plant.leaf2} ${40 + 18 * plant.leaf2} ${stemBottom - plant.stemHeight * 30 - 3 * plant.leaf2}`}
              stroke="#4a7a4a"
              strokeWidth="0.7"
              fill="#4a7a4a"
              fillOpacity={0.4 * plant.leaf2}
            />
            <path
              d={`M40 ${stemBottom - plant.stemHeight * 30} Q${40 - 12 * plant.leaf2} ${stemBottom - plant.stemHeight * 30 - 7 * plant.leaf2} ${40 - 17 * plant.leaf2} ${stemBottom - plant.stemHeight * 30 - 2 * plant.leaf2}`}
              stroke="#4a7a4a"
              strokeWidth="0.7"
              fill="#4a7a4a"
              fillOpacity={0.35 * plant.leaf2}
            />
            <line
              x1={40}
              y1={stemBottom - plant.stemHeight * 30}
              x2={40 + 14 * plant.leaf2}
              y2={stemBottom - plant.stemHeight * 30 - 5 * plant.leaf2}
              stroke="#5a8a5a"
              strokeWidth="0.3"
              opacity={0.5}
            />
          </g>
        )}

        {/* Leaf pair 3 */}
        {plant.leaf3 > 0 && (
          <g opacity={plant.leaf3}>
            <path
              d={`M40 ${stemBottom - plant.stemHeight * 40} Q${40 + 15 * plant.leaf3} ${stemBottom - plant.stemHeight * 40 - 10 * plant.leaf3} ${40 + 20 * plant.leaf3} ${stemBottom - plant.stemHeight * 40 - 4 * plant.leaf3}`}
              stroke="#5a8a5a"
              strokeWidth="0.7"
              fill="#5a8a5a"
              fillOpacity={0.4 * plant.leaf3}
            />
            <path
              d={`M40 ${stemBottom - plant.stemHeight * 40} Q${40 - 14 * plant.leaf3} ${stemBottom - plant.stemHeight * 40 - 9 * plant.leaf3} ${40 - 19 * plant.leaf3} ${stemBottom - plant.stemHeight * 40 - 3 * plant.leaf3}`}
              stroke="#5a8a5a"
              strokeWidth="0.7"
              fill="#5a8a5a"
              fillOpacity={0.35 * plant.leaf3}
            />
          </g>
        )}

        {/* Leaf pair 4 */}
        {plant.leaf4 > 0 && (
          <g opacity={plant.leaf4}>
            <path
              d={`M40 ${stemTop + 6} Q${40 + 16 * plant.leaf4} ${stemTop + 6 - 12 * plant.leaf4} ${40 + 22 * plant.leaf4} ${stemTop + 6 - 5 * plant.leaf4}`}
              stroke="#6a9a6a"
              strokeWidth="0.8"
              fill="#6a9a6a"
              fillOpacity={0.45 * plant.leaf4}
            />
            <path
              d={`M40 ${stemTop + 6} Q${40 - 15 * plant.leaf4} ${stemTop + 6 - 11 * plant.leaf4} ${40 - 21 * plant.leaf4} ${stemTop + 6 - 4 * plant.leaf4}`}
              stroke="#6a9a6a"
              strokeWidth="0.8"
              fill="#6a9a6a"
              fillOpacity={0.4 * plant.leaf4}
            />
          </g>
        )}

        {/* Flower */}
        {plant.flowerScale > 0 && (
          <g opacity={plant.flowerScale}>
            {[0, 60, 120, 180, 240, 300].map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const petalLen = 5 * plant.flowerScale;
              const cx = 40 + Math.cos(rad) * petalLen;
              const cy = stemTop - 2 + Math.sin(rad) * petalLen;
              return (
                <ellipse
                  key={i}
                  cx={cx}
                  cy={cy}
                  rx={3 * plant.flowerScale}
                  ry={2 * plant.flowerScale}
                  transform={`rotate(${angle} ${cx} ${cy})`}
                  fill="#c4956a"
                  fillOpacity={0.5 + plant.flowerScale * 0.3}
                />
              );
            })}
            <circle cx={40} cy={stemTop - 2} r={2.5 * plant.flowerScale} fill="#d4a574" opacity={0.8} />
            <circle cx={40} cy={stemTop - 2} r={1.5 * plant.flowerScale} fill="#e8c49a" opacity={0.6} />
          </g>
        )}

        {/* Full-bloom glow */}
        {p > 0.9 && (
          <circle cx={40} cy={stemTop - 2} r={12 * (p - 0.9) * 10} fill="#d4a574" opacity={0.06} />
        )}
      </svg>
    </div>
  );
}

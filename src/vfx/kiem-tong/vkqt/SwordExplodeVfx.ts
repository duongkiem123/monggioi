/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============ vfx/kiem-tong/vkqt/SwordExplodeVfx.ts ============
import { VfxDef } from "../../VfxFramework";
import { H } from "../../VfxHelpers";
import { TIER_COLORS } from "../VanKiemQuyTongTypes";

export function makeExplodeVfx(tier: 1 | 2 | 3 | 4): VfxDef {
  const c = TIER_COLORS[tier];
  const key = `vfx_vkqt_explode_t${tier}`;
  const W = 64;
  const Hh = 64;

  return {
    key,
    frameWidth: W,
    frameHeight: Hh,
    frameCount: 10,
    fps: 30,
    draw: ({ ctx, progress, rng }) => {
      const cx = W / 2;
      const cy = Hh / 2;

      // Central core burst flash (initial 20%)
      if (progress < 0.2) {
        const p = progress / 0.2;
        H.radialGlow(ctx, cx, cy, 30 * (1 - p * 0.5), [
          [0, `rgba(255,255,255,${1 - p})`],
          [0.5, c.glow],
          [1, "rgba(0,0,0,0)"],
        ]);
      }

      // Expanding shockwave rings
      const ringR = 10 + progress * 30;
      H.ripple(ctx, cx, cy, ringR, 3 * (1 - progress), c.main, 0.9 * (1 - progress));
      H.ripple(ctx, cx, cy, ringR * 0.7, 2 * (1 - progress), c.core, 0.7 * (1 - progress));

      // Dispersing energy sparks (12 particles)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + rng() * 0.3;
        const dist = progress * (25 + rng() * 15);
        const px = cx + Math.cos(a) * dist;
        const py = cy + Math.sin(a) * dist;
        const size = 2.5 * (1 - progress);
        ctx.fillStyle = c.core;
        ctx.globalAlpha = 1 - progress;
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    },
  };
}

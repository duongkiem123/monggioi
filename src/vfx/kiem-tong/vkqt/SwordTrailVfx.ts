/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============ vfx/kiem-tong/vkqt/SwordTrailVfx.ts ============
import { VfxDef } from "../../VfxFramework";
import { H } from "../../VfxHelpers";
import { TIER_COLORS } from "../VanKiemQuyTongTypes";

export function makeTrailVfx(tier: 1 | 2 | 3 | 4): VfxDef {
  const c = TIER_COLORS[tier];
  const key = `vfx_vkqt_trail_t${tier}`;
  const W = 64;
  const Hh = 16;

  return {
    key,
    frameWidth: W,
    frameHeight: Hh,
    frameCount: 6,
    fps: 30,
    draw: ({ ctx, progress }) => {
      // Long fading streak from left to right
      const grad = ctx.createLinearGradient(0, Hh / 2, W, Hh / 2);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(0.3, c.main);
      grad.addColorStop(0.6, c.core);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = (1 - progress) * 0.9;
      ctx.fillStyle = grad;
      ctx.fillRect(0, Hh / 2 - 4, W, 8);

      // Inner concentrated luminous core
      ctx.globalAlpha = (1 - progress) * 0.7;
      ctx.fillStyle = c.core;
      ctx.fillRect(W * 0.3, Hh / 2 - 1, W * 0.5, 2);

      // Tier 4: Red flame motes trailing behind
      if (tier >= 4) {
        ctx.globalAlpha = (1 - progress) * 0.6;
        ctx.fillStyle = "#FF6B35";
        for (let i = 0; i < 5; i++) {
          const px = W * (0.3 + i * 0.1);
          H.softCircle(ctx, px, Hh / 2 + Math.sin(i) * 2, 3, "#FF6B35", 0.6);
        }
      }
    },
  };
}

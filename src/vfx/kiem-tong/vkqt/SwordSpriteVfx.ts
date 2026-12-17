/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============ vfx/kiem-tong/vkqt/SwordSpriteVfx.ts ============
import { VfxDef } from "../../VfxFramework";
import { H } from "../../VfxHelpers";
import { TIER_COLORS } from "../VanKiemQuyTongTypes";

export function makeSwordVfx(tier: 1 | 2 | 3 | 4): VfxDef {
  const c = TIER_COLORS[tier];
  const key = `vfx_vkqt_sword_t${tier}`;
  const W = 32;
  const Hh = 64;

  return {
    key,
    frameWidth: W,
    frameHeight: Hh,
    frameCount: 4,
    fps: 8,
    loop: true,
    draw: ({ ctx, progress }) => {
      const cx = W / 2;
      const cy = Hh / 2;

      // Glow backdrop
      H.radialGlow(ctx, cx, cy, 18, [
        [0, c.glow],
        [1, "rgba(0,0,0,0)"],
      ]);

      // Sword blade (elongated diamond)
      ctx.fillStyle = c.main;
      ctx.beginPath();
      ctx.moveTo(cx, 4); // tip
      ctx.lineTo(cx + 3, 12);
      ctx.lineTo(cx + 3, 44);
      ctx.lineTo(cx, 48);
      ctx.lineTo(cx - 3, 44);
      ctx.lineTo(cx - 3, 12);
      ctx.closePath();
      ctx.fill();

      // Core luminous beam
      ctx.fillStyle = c.core;
      ctx.beginPath();
      ctx.moveTo(cx, 6);
      ctx.lineTo(cx + 1, 14);
      ctx.lineTo(cx + 1, 42);
      ctx.lineTo(cx, 46);
      ctx.lineTo(cx - 1, 42);
      ctx.lineTo(cx - 1, 14);
      ctx.closePath();
      ctx.fill();

      // Sword hilt
      ctx.fillStyle = c.edge;
      ctx.fillRect(cx - 2, 48, 4, 10);

      // Guard
      ctx.fillStyle = c.sub;
      ctx.fillRect(cx - 5, 46, 10, 3);

      // Travelling energy pulse along blade
      const t = progress;
      const y = 12 + t * 32;
      H.softCircle(ctx, cx, y, 3, c.core, 0.8);

      // Tier 3+: Hex pattern on blade
      if (tier >= 3) {
        ctx.strokeStyle = c.core;
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 0.8;
        for (let i = 0; i < 3; i++) {
          H.polygon(ctx, cx, 18 + i * 10, 6, 2.5, 0, "rgba(0,0,0,0)");
          ctx.beginPath();
          ctx.arc(cx, 18 + i * 10, 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    },
  };
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============ vfx/kiem-tong/vkqt/SwordDomainVfx.ts ============
import { VfxDef } from "../../VfxFramework";
import { H } from "../../VfxHelpers";
import { TIER_COLORS } from "../VanKiemQuyTongTypes";

export function makeDomainVfx(tier: 1 | 2 | 3 | 4): VfxDef {
  const c = TIER_COLORS[tier];
  const key = `vfx_vkqt_domain_t${tier}`;
  const size = 160;

  return {
    key,
    frameWidth: size,
    frameHeight: size,
    frameCount: 16,
    fps: 20,
    loop: true,
    draw: ({ ctx, progress }) => {
      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.4;

      // 2 concentric circles rotating in opposite directions
      ctx.strokeStyle = c.main;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.75, 0, Math.PI * 2);
      ctx.stroke();

      // 8 rotating outer runes
      const rot = progress * Math.PI * 2;
      for (let i = 0; i < 8; i++) {
        const a = rot + (i / 8) * Math.PI * 2;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a + Math.PI / 2);
        H.polygon(ctx, 0, 0, 4, 5, 0, c.main);
        H.polygon(ctx, 0, 0, 4, 3, 0, c.core);
        ctx.restore();
      }

      // 4 crossed swords in 4 directions
      for (let i = 0; i < 4; i++) {
        const a = -rot * 1.5 + (i / 4) * Math.PI * 2;
        const px = cx + Math.cos(a) * r * 0.55;
        const py = cy + Math.sin(a) * r * 0.55;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a);
        ctx.fillStyle = c.main;
        ctx.fillRect(-1, -8, 2, 16);
        ctx.fillStyle = c.core;
        ctx.fillRect(-0.5, -8, 1, 16);
        ctx.restore();
      }

      // Center glow pulse
      const pulse = 0.5 + 0.3 * Math.sin(progress * Math.PI * 4);
      H.radialGlow(ctx, cx, cy, r * 0.4 * pulse, [
        [0, c.glow],
        [1, "rgba(0,0,0,0)"],
      ]);

      // Outer light ripple
      H.ripple(ctx, cx, cy, r * (0.9 + 0.1 * pulse), 1.5, c.main, 0.5);

      ctx.globalAlpha = 1;
    },
  };
}

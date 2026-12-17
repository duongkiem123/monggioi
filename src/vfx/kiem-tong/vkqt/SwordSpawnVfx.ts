/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============ vfx/kiem-tong/vkqt/SwordSpawnVfx.ts ============
import { VfxDef } from "../../VfxFramework";
import { H } from "../../VfxHelpers";
import { TIER_COLORS } from "../VanKiemQuyTongTypes";

export function makeSpawnVfx(tier: 1 | 2 | 3 | 4): VfxDef {
  const c = TIER_COLORS[tier];
  const key = `vfx_vkqt_spawn_t${tier}`;
  const W = 48;
  const Hh = 96;

  return {
    key,
    frameWidth: W,
    frameHeight: Hh,
    frameCount: 12,
    fps: 24,
    draw: ({ ctx, progress, rng }) => {
      const cx = W / 2;
      const groundY = Hh - 16;

      // Ground fissures and cracking earth (Thổ hệ)
      if (progress < 0.5) {
        ctx.strokeStyle = "#3B2F2F";
        ctx.lineWidth = 2;
        const crackR = 10 + progress * 20;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + (rng() - 0.5) * 0.3;
          ctx.beginPath();
          ctx.moveTo(cx, groundY);
          ctx.lineTo(cx + Math.cos(a) * crackR, groundY + Math.sin(a) * crackR * 0.4);
          ctx.stroke();
        }
      }

      // Vertical spirit pillar rising from earth
      const lightH = groundY * Math.min(1, progress * 2);
      const grad = ctx.createLinearGradient(cx, groundY, cx, groundY - lightH);
      grad.addColorStop(0, c.main);
      grad.addColorStop(0.5, c.core);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.7;
      ctx.fillRect(cx - 6, groundY - lightH, 12, lightH);
      ctx.globalAlpha = 1;

      // Sword thrusting upwards out of the ground
      if (progress > 0.2) {
        const swordY = groundY - ((progress - 0.2) / 0.8) * (groundY - 20);
        ctx.save();
        ctx.translate(cx, swordY);
        // Draw mini sword rising
        ctx.fillStyle = c.main;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(2, -14);
        ctx.lineTo(2, 6);
        ctx.lineTo(-2, 6);
        ctx.lineTo(-2, -14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = c.core;
        ctx.fillRect(-0.5, -18, 1, 22);
        ctx.restore();
      }

      // Ground shockwave upon reaching peak
      if (progress > 0.85) {
        const p = (progress - 0.85) / 0.15;
        H.ripple(ctx, cx, groundY, 30 * p, 2 * (1 - p), c.main, 0.8 * (1 - p));
      }
    },
  };
}

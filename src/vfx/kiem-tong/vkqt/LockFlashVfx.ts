/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============ vfx/kiem-tong/vkqt/LockFlashVfx.ts ============
import { VfxDef } from "../../VfxFramework";
import { H } from "../../VfxHelpers";
import { TIER_COLORS } from "../VanKiemQuyTongTypes";

export function makeLockFlashVfx(tier: 1 | 2 | 3 | 4): VfxDef {
  const c = TIER_COLORS[tier];
  return {
    key: `vfx_vkqt_lockflash_t${tier}`,
    frameWidth: 64,
    frameHeight: 64,
    frameCount: 4,
    fps: 20,
    draw: ({ ctx, progress }) => {
      const cx = 32;
      const cy = 32;
      const r = 20 + progress * 20;
      H.radialGlow(ctx, cx, cy, r, [
        [0, c.glow],
        [1, "rgba(0,0,0,0)"],
      ]);
      H.ripple(ctx, cx, cy, r, 2, c.core, (1 - progress) * 0.9);
    },
  };
}

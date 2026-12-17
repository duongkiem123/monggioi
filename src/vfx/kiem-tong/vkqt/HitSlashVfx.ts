/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============ vfx/kiem-tong/vkqt/HitSlashVfx.ts ============
import { VfxDef } from "../../VfxFramework";

export const VFX_VKQT_SLASH: VfxDef = {
  key: "vfx_vkqt_slash",
  frameWidth: 48,
  frameHeight: 48,
  frameCount: 8,
  fps: 30,
  draw: ({ ctx, frame }) => {
    // Only display first 3 frames with quick slash flash
    if (frame > 2) return;

    const alpha = frame === 0 ? 1 : frame === 1 ? 0.8 : 0.4;
    const width = 2 + frame * 0.5;

    // Diagonal sword cut
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = width;
    ctx.shadowColor = "#FFFFFF";
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(38, 38);
    ctx.stroke();

    // Parallel subsidiary slash streak
    ctx.globalAlpha = alpha * 0.6;
    ctx.lineWidth = width * 0.5;
    ctx.beginPath();
    ctx.moveTo(14, 12);
    ctx.lineTo(40, 36);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  },
};

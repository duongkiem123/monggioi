/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class VfxHelpers {
  /**
   * Draws a regular polygon with specified number of sides, radius, and rotation.
   * If color is provided, fills with that color. If color is 'rgba(0,0,0,0)', path is opened without filling.
   */
  static polygon(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    sides: number,
    radius: number,
    rotation: number = 0,
    color?: string
  ): void {
    if (radius <= 0) return;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const angle = rotation + (i / sides) * Math.PI * 2;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    if (color && color !== "rgba(0,0,0,0)") {
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Draws a radial glow gradient circle from center
   */
  static radialGlow(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    colorStops: [number, string][]
  ): void {
    if (radius <= 0) return;
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    for (const [offset, color] of colorStops) {
      grad.addColorStop(Math.max(0, Math.min(1, offset)), color);
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draws an expanding ring/ripple with specified line width, color, and alpha
   */
  static ripple(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    lineWidth: number,
    color: string,
    alpha: number = 1
  ): void {
    if (radius <= 0 || alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(0.5, lineWidth);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draws a soft glowing circular point/particle
   */
  static softCircle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    color: string,
    alpha: number = 1
  ): void {
    if (radius <= 0 || alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export const H = VfxHelpers;

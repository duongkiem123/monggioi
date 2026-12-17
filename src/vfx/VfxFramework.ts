/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VfxDrawContext {
  ctx: CanvasRenderingContext2D;
  progress: number; // 0..1
  frame: number;
  rng: () => number;
}

export interface VfxDef {
  key: string;
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
  fps: number;
  loop?: boolean;
  draw: (context: VfxDrawContext) => void;
}

// Pseudo-random deterministic generator for repeatable procedural rendering
function createRng(seed: number = 1337): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export class VfxBaker {
  private static registeredDefs: Map<string, VfxDef> = new Map();
  private static bakedAtlases: Map<string, HTMLCanvasElement> = new Map();
  private static bakedFrameCanvases: Map<string, HTMLCanvasElement[]> = new Map();

  /**
   * Registers a procedural VFX definition into Phaser Scene textures & anims
   */
  static register(scene?: Phaser.Scene, def?: VfxDef): void {
    if (!def) return;
    this.registeredDefs.set(def.key, def);

    // Bake horizontal spritesheet canvas: total width = frameWidth * frameCount
    const atlasCanvas = this.bakeAtlasCanvas(def);
    this.bakedAtlases.set(def.key, atlasCanvas);

    // If Phaser scene is provided, register into Phaser texture manager
    if (scene && scene.textures) {
      const phaserTex = scene.textures.createCanvas(
        def.key,
        def.frameWidth * def.frameCount,
        def.frameHeight
      );
      if (phaserTex && phaserTex.context) {
        phaserTex.context.drawImage(atlasCanvas, 0, 0);
        phaserTex.refresh();
      }

      // Register animation if anims manager exists
      if (scene.anims && !scene.anims.exists(`${def.key}_anim`)) {
        scene.anims.create({
          key: `${def.key}_anim`,
          frameRate: def.fps,
          repeat: def.loop ? -1 : 0,
        });
      }
    }
  }

  /**
   * Bake a complete horizontal sprite sheet atlas canvas
   */
  static bakeAtlasCanvas(def: VfxDef): HTMLCanvasElement {
    if (this.bakedAtlases.has(def.key)) {
      return this.bakedAtlases.get(def.key)!;
    }

    const canvas = document.createElement("canvas");
    canvas.width = def.frameWidth * def.frameCount;
    canvas.height = def.frameHeight;
    const ctx = canvas.getContext("2d");

    if (!ctx) return canvas;

    const frameList: HTMLCanvasElement[] = [];

    for (let f = 0; f < def.frameCount; f++) {
      const progress = def.frameCount > 1 ? f / (def.frameCount - 1) : 0;
      const rng = createRng(1000 + f * 37);

      // Render individual frame
      const singleFrameCanvas = document.createElement("canvas");
      singleFrameCanvas.width = def.frameWidth;
      singleFrameCanvas.height = def.frameHeight;
      const frameCtx = singleFrameCanvas.getContext("2d");

      if (frameCtx) {
        frameCtx.save();
        def.draw({ ctx: frameCtx, progress, frame: f, rng });
        frameCtx.restore();

        // Draw onto atlas
        ctx.drawImage(singleFrameCanvas, f * def.frameWidth, 0);
        frameList.push(singleFrameCanvas);
      }
    }

    this.bakedFrameCanvases.set(def.key, frameList);
    this.bakedAtlases.set(def.key, canvas);
    return canvas;
  }

  /**
   * Gets individual frame canvases for a given VFX key (for UI or Canvas animation playback)
   */
  static getFrames(key: string): HTMLCanvasElement[] {
    if (this.bakedFrameCanvases.has(key)) {
      return this.bakedFrameCanvases.get(key)!;
    }
    const def = this.registeredDefs.get(key);
    if (def) {
      this.bakeAtlasCanvas(def);
      return this.bakedFrameCanvases.get(key) || [];
    }
    return [];
  }

  /**
   * Retrieves definition by key
   */
  static getDef(key: string): VfxDef | undefined {
    return this.registeredDefs.get(key);
  }

  /**
   * Returns all registered definitions
   */
  static getAllDefs(): Map<string, VfxDef> {
    return this.registeredDefs;
  }
}

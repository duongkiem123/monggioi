/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

declare namespace Phaser {
  namespace Textures {
    interface CanvasTexture {
      key: string;
      width: number;
      height: number;
      canvas: HTMLCanvasElement;
      context: CanvasRenderingContext2D;
      refresh(): this;
      drawFrame?(key: string, frame: string | number, x: number, y: number): this;
    }
  }

  namespace GameObjects {
    interface Sprite {
      x: number;
      y: number;
      width?: number;
      height?: number;
      visible?: boolean;
      active?: boolean;
      setOrigin(x?: number, y?: number): this;
      setDepth(depth: number): this;
      setScale(x: number, y?: number): this;
      setRotation(radians: number): this;
      play(key: string, ignoreIfPlaying?: boolean): this;
      once(event: string, fn: () => void): this;
      on(event: string, fn: (...args: any[]) => void): this;
      destroy(): void;
    }
  }

  interface Scene {
    add: {
      sprite(x: number, y: number, texture: string, frame?: string | number): GameObjects.Sprite;
      existing<T>(child: T): T;
    };
    textures: {
      createCanvas(key: string, width: number, height: number): Textures.CanvasTexture | null;
      get(key: string): any;
      exists(key: string): boolean;
    };
    anims: {
      create(config: any): any;
      generateFrameNames(key: string, config?: any): any[];
      exists(key: string): boolean;
    };
    sound?: {
      play(key: string, extra?: any): void;
    };
  }
}

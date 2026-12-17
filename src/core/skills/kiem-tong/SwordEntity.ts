/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tier } from "./VanKiemQuyTongTypes";

export type SwordState = "SPAWNING" | "ORBITING" | "LOCKING" | "LAUNCHING" | "DEAD";

export interface SwordEntity {
  id: number;
  ownerId: number;
  tier: Tier;
  state: SwordState;

  // World coordinates
  x: number;
  y: number;

  // Orbit parameters
  angle: number;        // in radians
  orbitRadius: number;  // distance from caster in pixels

  // Launch trajectory parameters
  targetId: number | null;
  targetX: number;
  targetY: number;
  launchSpeed: number;    // px/s
  launchProgress: number; // 0..1

  // Snapshot stats for damage calculation
  damage: number;

  // Visual handles
  sprite?: Phaser.GameObjects.Sprite;
  trailSprite?: Phaser.GameObjects.Sprite;
  spawnStartMs?: number;

  // Lifespan timestamps
  spawnedAtMs: number;
  deadAtMs?: number;
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============ vfx/kiem-tong/vkqt/VanKiemQuyTongVfx.ts ============
import { VfxBaker } from "../../VfxFramework";
import { makeDomainVfx } from "./SwordDomainVfx";
import { makeSwordVfx } from "./SwordSpriteVfx";
import { makeSpawnVfx } from "./SwordSpawnVfx";
import { makeTrailVfx } from "./SwordTrailVfx";
import { makeExplodeVfx } from "./SwordExplodeVfx";
import { makeLockFlashVfx } from "./LockFlashVfx";
import { VFX_VKQT_SLASH } from "./HitSlashVfx";

export const VKQT_VFX_KEYS = {
  domain: (t: number) => `vfx_vkqt_domain_t${t}`,
  sword: (t: number) => `vfx_vkqt_sword_t${t}`,
  spawn: (t: number) => `vfx_vkqt_spawn_t${t}`,
  trail: (t: number) => `vfx_vkqt_trail_t${t}`,
  explode: (t: number) => `vfx_vkqt_explode_t${t}`,
  lockflash: (t: number) => `vfx_vkqt_lockflash_t${t}`,
  slash: "vfx_vkqt_slash",
} as const;

export function registerVanKiemQuyTongVfx(scene?: Phaser.Scene): void {
  for (const tier of [1, 2, 3, 4] as const) {
    VfxBaker.register(scene, makeDomainVfx(tier));
    VfxBaker.register(scene, makeSwordVfx(tier));
    VfxBaker.register(scene, makeSpawnVfx(tier));
    VfxBaker.register(scene, makeTrailVfx(tier));
    VfxBaker.register(scene, makeExplodeVfx(tier));
    VfxBaker.register(scene, makeLockFlashVfx(tier));
  }
  VfxBaker.register(scene, VFX_VKQT_SLASH);
}

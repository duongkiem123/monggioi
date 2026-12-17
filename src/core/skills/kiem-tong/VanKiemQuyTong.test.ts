/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect } from "./testFramework";
import { MasteryData, addMasteryHit, masteryCost } from "./MasterySystem";
import { getSkillStats, getTier } from "./VanKiemQuyTongTypes";
import { VanKiemQuyTongSkill, SkillContext } from "./VanKiemQuyTongSkill";

// Lightweight mock scene for integration testing
function createMockContext(opts?: { masteryLevel?: number }): {
  ctx: SkillContext;
  appliedDamages: { targetId: number; dmg: number; skillId: number }[];
  sfxLogs: string[];
} {
  const appliedDamages: { targetId: number; dmg: number; skillId: number }[] = [];
  const sfxLogs: string[] = [];

  const dummySprite = {
    x: 400,
    y: 300,
    setOrigin: () => dummySprite,
    setDepth: () => dummySprite,
    setScale: () => dummySprite,
    setRotation: () => dummySprite,
    play: () => dummySprite,
    once: (_evt: string, cb: () => void) => {
      // Simulate eventual animation finish
      setTimeout(cb, 50);
      return dummySprite;
    },
    destroy: () => {},
  } as any;

  const scene = {
    add: {
      sprite: () => ({ ...dummySprite }),
      existing: <T>(c: T) => c,
    },
    textures: {
      createCanvas: () => null,
      get: () => ({}),
      exists: () => true,
    },
    anims: {
      create: () => {},
      generateFrameNames: () => [],
      exists: () => true,
    },
  } as any;

  const mastery: MasteryData = {
    level: opts?.masteryLevel ?? 1,
    points: 0,
    totalHits: 0,
  };

  const ctx: SkillContext = {
    scene,
    ownerId: 1,
    ownerSprite: dummySprite,
    getStats: () => getSkillStats(mastery.level),
    getMastery: () => mastery,
    getNearestEnemy: () => ({ id: 999, x: 600, y: 300 }),
    applyDamage: (targetId, dmg, sourceSkillId) => {
      appliedDamages.push({ targetId, dmg, skillId: sourceSkillId });
    },
    onSfx: (key) => sfxLogs.push(key),
    ownerAtk: 100,
  };

  return { ctx, appliedDamages, sfxLogs };
}

export function runVanKiemQuyTongTests(): { passed: number; failed: number; results: string[] } {
  let passed = 0;
  let failed = 0;
  const results: string[] = [];

  const logResult = (name: string, ok: boolean, reason?: string) => {
    if (ok) {
      passed++;
      results.push(`✅ [PASS] ${name}`);
    } else {
      failed++;
      results.push(`❌ [FAIL] ${name} ${reason ? `(${reason})` : ""}`);
    }
  };

  // ================= J.1: Mastery System Unit Tests =================
  try {
    let m: MasteryData = { level: 1, points: 0, totalHits: 0 };
    for (let i = 0; i < 20; i++) m = addMasteryHit(m, false);
    logResult("Mastery increases to level 2 after 20 hits", m.level === 2 && m.points === 0);
  } catch (e: any) {
    logResult("Mastery increases to level 2 after 20 hits", false, e.message);
  }

  try {
    let m: MasteryData = { level: 1, points: 0, totalHits: 0 };
    m = addMasteryHit(m, true); // hit from self VKQT
    logResult("Does NOT increase mastery when hit is from VKQT itself", m.points === 0 && m.level === 1);
  } catch (e: any) {
    logResult("Does NOT increase mastery when hit is from VKQT itself", false, e.message);
  }

  try {
    let m: MasteryData = { level: 20, points: 9999, totalHits: 0 };
    m = addMasteryHit(m, false);
    logResult("Mastery cap at level 20 enforced without crash", m.level === 20);
  } catch (e: any) {
    logResult("Mastery cap at level 20 enforced without crash", false, e.message);
  }

  // ================= J.2: Skill Stats Linear Interpolation Tests =================
  try {
    const s1 = getSkillStats(1);
    const ok = s1.swords === 1 && Math.abs(s1.dmgPerSword - 0.4) < 0.001 && s1.cooldown === 15.0 && s1.radius === 50;
    logResult("Level 1 stats exact: 1 sword, 40% dmg, 15s cd, 50 radius", ok);
  } catch (e: any) {
    logResult("Level 1 stats exact", false, e.message);
  }

  try {
    const s20 = getSkillStats(20);
    const ok = s20.swords === 20 && Math.abs(s20.dmgPerSword - 0.65) < 0.001 && s20.cooldown === 9.0 && s20.radius === 95;
    logResult("Level 20 stats exact: 20 swords, 65% dmg, 9s cd, 95 radius", ok);
  } catch (e: any) {
    logResult("Level 20 stats exact", false, e.message);
  }

  try {
    const s3 = getSkillStats(3);
    const ok = s3.swords === 3 && Math.abs(s3.dmgPerSword - 0.425) < 0.001 && Math.abs(s3.cooldown - 14.5) < 0.001;
    logResult("Level 3 interpolated: 3 swords, 42.5% dmg, 14.5s cd", ok);
  } catch (e: any) {
    logResult("Level 3 interpolated", false, e.message);
  }

  // ================= J.3: Integration Lifecycle State Machine Tests =================
  try {
    const { ctx } = createMockContext({ masteryLevel: 5 });
    const skill = new VanKiemQuyTongSkill(ctx);
    skill.cast(0);
    const isCasting = skill.state === "CASTING";

    // Advance 600ms to spawn all 5 swords
    for (let t = 100; t <= 600; t += 100) {
      skill.update(t, 0.1);
    }
    const isOrbiting = skill.state === "ORBITING" && skill.swords.length === 5;
    logResult("Cast -> Casting -> Orbiting with 5 swords for Tier 2", isCasting && isOrbiting);
  } catch (e: any) {
    logResult("Cast -> Casting -> Orbiting with 5 swords for Tier 2", false, e.message);
  }

  try {
    const { ctx } = createMockContext({ masteryLevel: 1 });
    const skill = new VanKiemQuyTongSkill(ctx);
    skill.cast(0);
    for (let t = 0; t < 200; t += 16) skill.update(t, 0.016);

    const orbitOk = skill.state === "ORBITING";
    skill.launch(200);

    // 200ms lock duration
    for (let t = 200; t < 410; t += 16) skill.update(t, 0.016);
    const launchingOk = skill.state === "LAUNCHING";

    // Swords fly and hit target
    for (let t = 410; t < 2000; t += 16) skill.update(t, 0.016);
    const completedOk = skill.state === "COOLDOWN" || skill.state === "IDLE";

    logResult("Orbit -> Launch -> Locking -> Launching -> Cooldown full lifecycle", orbitOk && launchingOk && completedOk);
  } catch (e: any) {
    logResult("Orbit -> Launch -> Locking -> Launching -> Cooldown full lifecycle", false, e.message);
  }

  try {
    const { ctx } = createMockContext({ masteryLevel: 1 });
    const skill = new VanKiemQuyTongSkill(ctx);
    skill.cast(0);
    for (let t = 0; t < 200; t += 16) skill.update(t, 0.016);
    for (let t = 200; t < 11000; t += 100) skill.update(t, 0.1);
    logResult("Auto-launch triggers when orbit timeout exceeds 10s", skill.state !== "ORBITING");
  } catch (e: any) {
    logResult("Auto-launch triggers when orbit timeout exceeds 10s", false, e.message);
  }

  try {
    const { ctx } = createMockContext({ masteryLevel: 20 });
    const skill = new VanKiemQuyTongSkill(ctx);
    skill.cast(0);
    skill.update(100, 0.1); // in middle of casting
    skill.cancel(150);
    logResult("Interrupt during CASTING cleanly cancels without sticking", skill.state === "IDLE");
  } catch (e: any) {
    logResult("Interrupt during CASTING cleanly cancels without sticking", false, e.message);
  }

  return { passed, failed, results };
}

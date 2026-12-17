/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============ core/skills/kiem-tong/VanKiemQuyTongSkill.ts ============
import { SkillStats, Tier, TIER_ROT_SPEED, TIER_SIZE_MULT, getTier, getSkillStats } from "./VanKiemQuyTongTypes";
import { SwordEntity } from "./SwordEntity";
import { MasteryData, addMasteryHit } from "./MasterySystem";
import { VKQT_VFX_KEYS } from "../../../vfx/kiem-tong/vkqt/VanKiemQuyTongVfx";

export type SkillState =
  | "IDLE"
  | "CASTING"
  | "ORBITING"
  | "LOCKING"
  | "LAUNCHING"
  | "COOLDOWN"
  | "CANCELED";

export interface SkillContext {
  scene: Phaser.Scene;
  ownerId: number;
  ownerSprite: Phaser.GameObjects.Sprite;
  getStats: () => SkillStats;
  getMastery: () => MasteryData;
  getNearestEnemy: (x: number, y: number) => { id: number; x: number; y: number } | null;
  applyDamage: (targetId: number, dmg: number, sourceSkillId: number) => void;
  onSfx: (key: string) => void;
  ownerAtk?: number;
}

export class VanKiemQuyTongSkill {
  readonly SKILL_ID = 1011;
  readonly CAST_SPAWN_INTERVAL_MS = 100;
  readonly ORBIT_TIMEOUT_MS = 10_000;
  readonly LOCK_DURATION_MS = 200;
  readonly LAUNCH_TIMEOUT_MS = 1_500;
  readonly LAUNCH_SPEED = 1_200; // px/s
  readonly NODE_REACH_RADIUS = 24; // px — considered as hit

  state: SkillState = "IDLE";
  swords: SwordEntity[] = [];

  private castStartMs = 0;
  private orbitStartMs = 0;
  private lockStartMs = 0;
  private launchStartMs = 0;
  private cooldownEndMs = 0;
  private spawnCursor = 0;
  private nextSwordId = 1;
  private domainSprite?: Phaser.GameObjects.Sprite;

  constructor(private ctx: SkillContext) {}

  // ============ API công khai ============

  canCast(nowMs: number): boolean {
    if (this.state !== "IDLE" && this.state !== "COOLDOWN") return false;
    if (nowMs < this.cooldownEndMs) return false;
    return true;
  }

  cast(nowMs: number): boolean {
    if (!this.canCast(nowMs)) return false;

    const stats = this.ctx.getStats();
    const tier = getTier(this.ctx.getMastery().level);

    this.state = "CASTING";
    this.castStartMs = nowMs;
    this.orbitStartMs = 0;
    this.spawnCursor = 0;
    this.swords = [];

    // Cooldown begins at the start of cast
    this.cooldownEndMs = nowMs + stats.cooldown * 1000;

    // Domain VFX
    this.spawnDomainVfx(tier);

    // SFX cast
    this.ctx.onSfx("sfx_vkqt_cast");

    return true;
  }

  /** Player commands launch */
  launch(nowMs: number): boolean {
    if (this.state !== "ORBITING") return false;
    if (this.swords.length === 0) return false;

    this.beginLock(nowMs);
    return true;
  }

  /** Player dies or action interrupted */
  cancel(nowMs: number): void {
    if (this.state === "IDLE" || this.state === "COOLDOWN") return;

    // If cast finished (>= ORBITING), cooldown remains enforced
    const wasOrbitOrLater = ["ORBITING", "LOCKING", "LAUNCHING"].includes(this.state);

    if (!wasOrbitOrLater) {
      this.state = "CANCELED";
    }
    this.cleanupSwords();
    if (!wasOrbitOrLater) {
      this.state = "IDLE";
    }
  }

  /** Called when a non-VKQT skill lands a hit */
  onOtherSkillHit(isSelfSkill: boolean = false): void {
    if (isSelfSkill) return;
    // External mastery system increments mastery hits
  }

  getCooldownRemaining(nowMs: number): number {
    return Math.max(0, (this.cooldownEndMs - nowMs) / 1000);
  }

  getOrbitElapsed(nowMs: number): number {
    return this.state === "ORBITING" ? Math.max(0, nowMs - this.orbitStartMs) : 0;
  }

  // ============ Tick Loop ============

  update(nowMs: number, dtSec: number): void {
    switch (this.state) {
      case "CASTING":
        this.tickCasting(nowMs);
        break;
      case "ORBITING":
        this.tickOrbiting(nowMs, dtSec);
        break;
      case "LOCKING":
        this.tickLocking(nowMs);
        break;
      case "LAUNCHING":
        this.tickLaunching(nowMs, dtSec);
        break;
      case "COOLDOWN":
        if (nowMs >= this.cooldownEndMs) {
          this.state = "IDLE";
        }
        break;
    }
  }

  // ============ Phase Ticks ============

  private tickCasting(nowMs: number): void {
    const stats = this.ctx.getStats();
    const tier = getTier(this.ctx.getMastery().level);
    const elapsed = nowMs - this.castStartMs;

    // Sequential sword spawning every CAST_SPAWN_INTERVAL_MS
    const targetCount = Math.min(
      stats.swords,
      Math.floor(elapsed / this.CAST_SPAWN_INTERVAL_MS) + 1
    );

    while (this.spawnCursor < targetCount) {
      this.spawnSword(tier, stats, nowMs);
      this.spawnCursor++;
    }

    // Transition to ORBITING once all swords spawned
    if (this.spawnCursor >= stats.swords) {
      this.state = "ORBITING";
      this.orbitStartMs = nowMs;
      this.ctx.onSfx("sfx_vkqt_orbit_ready");
    }
  }

  private tickOrbiting(nowMs: number, dtSec: number): void {
    const tier = getTier(this.ctx.getMastery().level);
    const rotSpeed = TIER_ROT_SPEED[tier] * (Math.PI / 180);

    // Update angle and position of each orbiting sword
    for (const s of this.swords) {
      s.angle += rotSpeed * dtSec;
      const owner = this.ctx.ownerSprite;
      s.x = owner.x + Math.cos(s.angle) * s.orbitRadius;
      s.y = owner.y + Math.sin(s.angle) * s.orbitRadius;
      this.updateSwordSprite(s);
    }

    // Auto-launch if timeout exceeded (10s)
    if (nowMs - this.orbitStartMs >= this.ORBIT_TIMEOUT_MS) {
      this.beginLock(nowMs);
    }
  }

  private tickLocking(nowMs: number): void {
    if (nowMs - this.lockStartMs < this.LOCK_DURATION_MS) return;

    // Aim locked -> launch swords
    this.beginLaunch(nowMs);
  }

  private tickLaunching(nowMs: number, dtSec: number): void {
    let anyAlive = false;

    for (const s of this.swords) {
      if (s.state === "DEAD") continue;
      anyAlive = true;

      const dx = s.targetX - s.x;
      const dy = s.targetY - s.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= this.NODE_REACH_RADIUS) {
        this.swordHitTarget(s, nowMs);
      } else {
        const step = this.LAUNCH_SPEED * dtSec;
        const k = Math.min(1, step / dist);
        s.x += dx * k;
        s.y += dy * k;
        this.updateSwordSprite(s);
      }
    }

    // When all swords hit or launch times out -> transition to COOLDOWN
    if (!anyAlive || nowMs - this.launchStartMs >= this.LAUNCH_TIMEOUT_MS) {
      this.cleanupSwords();
      this.state = "COOLDOWN";
    }
  }

  // ============ Sub-routines ============

  private spawnSword(tier: Tier, stats: SkillStats, nowMs: number): void {
    const owner = this.ctx.ownerSprite;
    const spawnAngle = (this.spawnCursor / stats.swords) * Math.PI * 2;
    const spawnX = owner.x + Math.cos(spawnAngle) * stats.radius;
    const spawnY = owner.y + Math.sin(spawnAngle) * stats.radius;

    const sword: SwordEntity = {
      id: this.nextSwordId++,
      ownerId: this.ctx.ownerId,
      tier,
      state: "SPAWNING",
      x: spawnX,
      y: spawnY,
      angle: spawnAngle,
      orbitRadius: stats.radius,
      targetId: null,
      targetX: 0,
      targetY: 0,
      launchSpeed: this.LAUNCH_SPEED,
      launchProgress: 0,
      damage: 0,
      spawnedAtMs: nowMs,
      spawnStartMs: nowMs,
    };

    // Spawn VFX at rising position
    if (this.ctx.scene?.add) {
      const spawn = this.ctx.scene.add.sprite(spawnX, spawnY, VKQT_VFX_KEYS.spawn(tier));
      spawn?.setOrigin(0.5, 0.9);
      spawn?.setDepth(spawnY + 1);
      spawn?.play(`${VKQT_VFX_KEYS.spawn(tier)}_anim`);
      spawn?.once("animationcomplete", () => spawn?.destroy());

      // Sword sprite
      const sprite = this.ctx.scene.add.sprite(spawnX, spawnY, VKQT_VFX_KEYS.sword(tier));
      sprite?.setOrigin(0.5, 0.5);
      sprite?.setScale(TIER_SIZE_MULT[tier]);
      sprite?.setDepth(spawnY + 2);
      sprite?.play(`${VKQT_VFX_KEYS.sword(tier)}_anim`);
      sword.sprite = sprite;
    }

    this.swords.push(sword);
    this.ctx.onSfx("sfx_vkqt_sword_spawn");
  }

  private beginLock(nowMs: number): void {
    this.state = "LOCKING";
    this.lockStartMs = nowMs;

    const tier = getTier(this.ctx.getMastery().level);
    const owner = this.ctx.ownerSprite;

    // Lock flash animation
    if (this.ctx.scene?.add) {
      const flash = this.ctx.scene.add.sprite(owner.x, owner.y, VKQT_VFX_KEYS.lockflash(tier));
      flash?.setOrigin(0.5);
      flash?.play(`${VKQT_VFX_KEYS.lockflash(tier)}_anim`);
      flash?.once("animationcomplete", () => flash?.destroy());
    }

    // Each sword locks onto nearest target or forward direction
    for (const s of this.swords) {
      const enemy = this.ctx.getNearestEnemy(s.x, s.y);
      if (enemy) {
        s.targetId = enemy.id;
        s.targetX = enemy.x;
        s.targetY = enemy.y;
      } else {
        s.targetX = owner.x + Math.cos(s.angle) * 300;
        s.targetY = owner.y + Math.sin(s.angle) * 300;
      }
      s.state = "LOCKING";

      if (s.sprite) {
        const ang = Math.atan2(s.targetY - s.y, s.targetX - s.x);
        s.sprite.setRotation(ang + Math.PI / 2);
      }
    }

    this.ctx.onSfx("sfx_vkqt_lock");
  }

  private beginLaunch(nowMs: number): void {
    this.state = "LAUNCHING";
    this.launchStartMs = nowMs;

    const stats = this.ctx.getStats();
    const tier = getTier(this.ctx.getMastery().level);

    for (const s of this.swords) {
      s.state = "LAUNCHING";
      s.damage = stats.dmgPerSword;

      if (this.ctx.scene?.add) {
        const trail = this.ctx.scene.add.sprite(s.x, s.y, VKQT_VFX_KEYS.trail(tier));
        trail?.setOrigin(1, 0.5);
        trail?.setDepth(s.y + 1);
        trail?.play(`${VKQT_VFX_KEYS.trail(tier)}_anim`);
        trail?.once("animationcomplete", () => trail?.destroy());
        s.trailSprite = trail;
      }
    }

    this.ctx.onSfx("sfx_vkqt_launch");
  }

  private swordHitTarget(s: SwordEntity, nowMs: number): void {
    s.state = "DEAD";
    s.deadAtMs = nowMs;

    const tier = s.tier;

    if (this.ctx.scene?.add) {
      // Explosion VFX
      const exp = this.ctx.scene.add.sprite(s.x, s.y, VKQT_VFX_KEYS.explode(tier));
      exp?.setOrigin(0.5);
      exp?.setDepth(s.y + 10);
      exp?.play(`${VKQT_VFX_KEYS.explode(tier)}_anim`);
      exp?.once("animationcomplete", () => exp?.destroy());

      // Slash mark
      const slash = this.ctx.scene.add.sprite(s.x, s.y, VKQT_VFX_KEYS.slash);
      slash?.setOrigin(0.5);
      slash?.setDepth(s.y + 11);
      slash?.setRotation(Math.random() * Math.PI);
      slash?.play(`${VKQT_VFX_KEYS.slash}_anim`);
      slash?.once("animationcomplete", () => slash?.destroy());
    }

    s.sprite?.destroy();
    s.sprite = undefined;
    s.trailSprite?.destroy();
    s.trailSprite = undefined;

    // Apply computed damage
    if (s.targetId != null) {
      const ownerAtk = this.ctx.ownerAtk ?? 100;
      const dmg = Math.round(ownerAtk * s.damage);
      this.ctx.applyDamage(s.targetId, dmg, this.SKILL_ID);
    }

    this.ctx.onSfx("sfx_vkqt_hit");
  }

  private updateSwordSprite(s: SwordEntity): void {
    if (!s.sprite) return;
    s.sprite.x = s.x;
    s.sprite.y = s.y;
    s.sprite.setDepth(s.y + 2);
  }

  private spawnDomainVfx(tier: Tier): void {
    const owner = this.ctx.ownerSprite;
    if (this.ctx.scene?.add) {
      const domain = this.ctx.scene.add.sprite(owner.x, owner.y, VKQT_VFX_KEYS.domain(tier));
      domain?.setOrigin(0.5);
      domain?.setDepth(owner.y - 1);
      domain?.play(`${VKQT_VFX_KEYS.domain(tier)}_anim`);
      this.domainSprite = domain;
    }
  }

  private cleanupSwords(): void {
    for (const s of this.swords) {
      s.sprite?.destroy();
      s.trailSprite?.destroy();
    }
    this.swords = [];
    this.domainSprite?.destroy();
    this.domainSprite = undefined;
  }
}

export { addMasteryHit, getSkillStats, getTier };

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Item, EquipmentSlotType, Rarity, ElementType, PlayerStats, BossDefeatLog } from "../types";

export const CURRENT_SAVE_SCHEMA_VERSION = 3;

export function emitStorageEvent(
  eventName: "tutien_storage_error" | "tutien_storage_corrupt",
  detail: { key: string; reason: string }
) {
  try {
    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
      window.dispatchEvent(new CustomEvent(eventName, { detail }));
    }
  } catch {}
}

/**
 * Normalizes an Item object to guarantee direct flat stats (atk, def, hp, crit, level)
 * with reliable numeric types and fallback protection for legacy structures.
 */
export function normalizeItem(
  raw: any,
  defaultSlot: EquipmentSlotType = EquipmentSlotType.VU_KHI,
  isLegacySchema: boolean = true
): Item {
  if (!raw || typeof raw !== "object") {
    return {
      id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: "Tàn Khuyết Chi Vật",
      slot: defaultSlot,
      rarity: Rarity.THUONG,
      element: ElementType.KIM,
      level: 0,
      atk: 5,
      def: 2,
      hp: 10,
      crit: 0,
      description: "Một mảnh trang bị rách nát.",
      iconName: "Sword",
      lines: []
    };
  }

  // Handle nested stats object from legacy versions
  const nestedStats = raw.stats || {};
  const rawAtk = raw.atk !== undefined ? raw.atk : (nestedStats.atk !== undefined ? nestedStats.atk : 0);
  const rawDef = raw.def !== undefined ? raw.def : (nestedStats.def !== undefined ? nestedStats.def : 0);
  const rawHp = raw.hp !== undefined ? raw.hp : (nestedStats.hp !== undefined ? nestedStats.hp : 0);
  const rawCrit = raw.crit !== undefined ? raw.crit : (nestedStats.crit !== undefined ? nestedStats.crit : 0);

  const atk = Number.isFinite(Number(rawAtk)) ? Math.max(0, Math.round(Number(rawAtk))) : 0;
  const def = Number.isFinite(Number(rawDef)) ? Math.max(0, Math.round(Number(rawDef))) : 0;
  const hp = Number.isFinite(Number(rawHp)) ? Math.max(0, Math.round(Number(rawHp))) : 0;
  const parsedCrit = Number.isFinite(Number(rawCrit)) ? Math.max(0, Number(rawCrit)) : 0;
  // Convert legacy integer percent (1..100) only for unversioned/v1 saves; clamp v2+ cleanly
  const crit = isLegacySchema && parsedCrit > 1 && parsedCrit <= 100
    ? Number((parsedCrit / 100).toFixed(4))
    : Math.min(1, parsedCrit);
  const level = Number.isFinite(Number(raw.level)) ? Math.max(0, Math.floor(Number(raw.level))) : 0;

  return {
    id: String(raw.id || `item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`),
    name: String(raw.name || "Vật Phẩm Tu Tiên"),
    slot: raw.slot || defaultSlot,
    rarity: raw.rarity || Rarity.THUONG,
    element: raw.element || ElementType.KIM,
    level,
    atk,
    def,
    hp,
    crit,
    description: String(raw.description || ""),
    iconName: String(raw.iconName || "Sword"),
    icon: raw.icon ? String(raw.icon) : undefined,
    thanThucCost: Number.isFinite(Number(raw.thanThucCost)) ? Number(raw.thanThucCost) : undefined,
    lines: Array.isArray(raw.lines)
      ? raw.lines.map((line: any, idx: number) => ({
          id: line.id !== undefined ? line.id : idx,
          label: String(line.label || ""),
          statName: String(line.statName || "atk"),
          statValue: Number.isFinite(Number(line.statValue)) ? Number(line.statValue) : 0,
          isHidden: Boolean(line.isHidden),
          isActivated: line.isActivated !== undefined ? Boolean(line.isActivated) : !Boolean(line.isHidden),
          tier: line.tier || "THUONG",
          specialTag: line.specialTag ? String(line.specialTag) : undefined
        }))
      : [],
    isLocked: Boolean(raw.isLocked),
    quantity: Number.isFinite(Number(raw.quantity)) ? Math.max(1, Math.floor(Number(raw.quantity))) : undefined,
    stackCount: Number.isFinite(Number(raw.stackCount)) ? Math.max(1, Math.floor(Number(raw.stackCount))) : undefined,
    elementalEssenceBonus:
      raw.elementalEssenceBonus && typeof raw.elementalEssenceBonus === "object"
        ? {
            element: raw.elementalEssenceBonus.element || ElementType.KIM,
            stat: String(raw.elementalEssenceBonus.stat || ""),
            bonusPercent: Number(raw.elementalEssenceBonus.bonusPercent) || 0
          }
        : undefined,
    imprint:
      raw.imprint && typeof raw.imprint === "object"
        ? {
            id: String(raw.imprint.id || ""),
            name: String(raw.imprint.name || "Linh Ấn"),
            element: raw.imprint.element || ElementType.KIM,
            statType: raw.imprint.statType || "PENETRATION",
            value: Number(raw.imprint.value) || 0,
            secondaryType: raw.imprint.secondaryType,
            secondaryValue: Number.isFinite(Number(raw.imprint.secondaryValue))
              ? Number(raw.imprint.secondaryValue)
              : undefined,
            icon: String(raw.imprint.icon || "🔮"),
            desc: String(raw.imprint.desc || "")
          }
        : undefined,
    socketedGem:
      raw.socketedGem && typeof raw.socketedGem === "object"
        ? {
            id: String(raw.socketedGem.id || "gem_kim_cuong_t1"),
            gemType: raw.socketedGem.gemType || "KIM_CUONG",
            name: String(raw.socketedGem.name || "Bảo Ngọc"),
            element: raw.socketedGem.element || ElementType.KIM,
            tier: Math.max(1, Math.min(5, Math.floor(Number(raw.socketedGem.tier) || 1))),
            icon: String(raw.socketedGem.icon || "💎"),
            atkBonus: Number(raw.socketedGem.atkBonus) || 0,
            defBonus: Number(raw.socketedGem.defBonus) || 0,
            hpBonus: Number(raw.socketedGem.hpBonus) || 0,
            critPctBonus: Number(raw.socketedGem.critPctBonus) || 0,
            specialStatLabel: String(raw.socketedGem.specialStatLabel || "Xuyên Giáp"),
            specialStatType: raw.socketedGem.specialStatType || "PENETRATION",
            specialStatValue: Number(raw.socketedGem.specialStatValue) || 0,
          }
        : undefined,
    inLoiLinhPouch: raw.inLoiLinhPouch !== undefined ? Boolean(raw.inLoiLinhPouch) : undefined,
    isLoiLinhItem: raw.isLoiLinhItem !== undefined ? Boolean(raw.isLoiLinhItem) : undefined,
    setId: raw.setId ? String(raw.setId) : undefined,
    setName: raw.setName ? String(raw.setName) : undefined
  };
}

/**
 * Normalizes an array of items with data sanitation and guarantees unique IDs.
 */
export function normalizeItemArray(items: any[] | undefined | null, isLegacySchema: boolean = true): Item[] {
  if (!Array.isArray(items)) return [];
  const seenIds = new Set<string>();
  return items
    .map((it, idx) => {
      const normalized = normalizeItem(it, EquipmentSlotType.VU_KHI, isLegacySchema);
      if (!normalized) return null;
      if (seenIds.has(normalized.id)) {
        normalized.id = `${normalized.id}_${idx}_${Math.random().toString(36).substring(2, 6)}`;
      }
      seenIds.add(normalized.id);
      return normalized;
    })
    .filter((it): it is Item => it !== null);
}

/**
 * Normalizes and trims PlayerStats logs to prevent unbounded growth.
 */
export function sanitizePlayerStats(rawStats: any): PlayerStats {
  if (!rawStats || typeof rawStats !== "object") {
    throw new Error("Invalid player stats object");
  }

  const maxHp = Math.max(10, Math.round(Number(rawStats.maxHp) || 120));
  const maxMp = Math.max(5, Math.round(Number(rawStats.maxMp) || 50));

  const sanitized: PlayerStats = {
    name: String(rawStats.name || "Vô Danh Tu Sĩ"),
    element: rawStats.element || ElementType.KIM,
    title: String(rawStats.title || "Tu Tiến Giả"),
    level: Math.max(1, Math.floor(Number(rawStats.level) || 1)),
    exp: Math.max(0, Math.round(Number(rawStats.exp) || 0)),
    maxExp: Math.max(10, Math.round(Number(rawStats.maxExp) || 100)),
    hp: Math.max(0, Math.min(maxHp, Math.round(Number(rawStats.hp) ?? maxHp))),
    maxHp,
    mp: Math.max(0, Math.min(maxMp, Math.round(Number(rawStats.mp) ?? maxMp))),
    maxMp,
    gold: Math.max(0, Math.round(Number(rawStats.gold) || 0)),
    stones: Math.max(0, Math.round(Number(rawStats.stones) || 0)),
    herbs: Math.max(0, Math.round(Number(rawStats.herbs) || 0)),
    elementPoints:
      rawStats.elementPoints && typeof rawStats.elementPoints === "object"
        ? {
            [ElementType.KIM]: Math.max(0, Number(rawStats.elementPoints.KIM) || 0),
            [ElementType.MOC]: Math.max(0, Number(rawStats.elementPoints.MOC) || 0),
            [ElementType.THUY]: Math.max(0, Number(rawStats.elementPoints.THUY) || 0),
            [ElementType.HOA]: Math.max(0, Number(rawStats.elementPoints.HOA) || 0),
            [ElementType.THO]: Math.max(0, Number(rawStats.elementPoints.THO) || 0),
          }
        : {
            [ElementType.KIM]: 10,
            [ElementType.MOC]: 10,
            [ElementType.THUY]: 10,
            [ElementType.HOA]: 10,
            [ElementType.THO]: 10
          },
    baseAtk: Math.max(1, Number(rawStats.baseAtk) || 15),
    baseDef: Math.max(0, Number(rawStats.baseDef) || 5),
    baseCrit: Math.max(0, Math.min(1, Number(rawStats.baseCrit) || 0.05)),
    unassignedPoints: Math.max(0, Math.floor(Number(rawStats.unassignedPoints) || 0)),
    congPhapLevels: {
      atk: Math.max(0, Math.floor(Number(rawStats.congPhapLevels?.atk) || 0)),
      hp: Math.max(0, Math.floor(Number(rawStats.congPhapLevels?.hp) || 0)),
      def: Math.max(0, Math.floor(Number(rawStats.congPhapLevels?.def) || 0)),
      crit: Math.max(0, Math.floor(Number(rawStats.congPhapLevels?.crit) || 0))
    },
    equippedPetId: rawStats.equippedPetId,
    thanThucCapacity: Math.max(10, Math.round(Number(rawStats.thanThucCapacity) || 100)),
    unlockedActiveSkills: Array.isArray(rawStats.unlockedActiveSkills) ? rawStats.unlockedActiveSkills : [],
    equippedActiveSkillId: rawStats.equippedActiveSkillId,
    defeatedBossIds: Array.isArray(rawStats.defeatedBossIds) ? rawStats.defeatedBossIds : [],
    bossKillsCount: typeof rawStats.bossKillsCount === "object" && rawStats.bossKillsCount !== null ? rawStats.bossKillsCount : {},
    bossDefeatLogs: Array.isArray(rawStats.bossDefeatLogs)
      ? (rawStats.bossDefeatLogs as BossDefeatLog[]).slice(0, 30).map((log) => ({
          id: String(log.id || `log_${Date.now()}`),
          bossId: String(log.bossId || ""),
          bossName: String(log.bossName || ""),
          timestamp: Number(log.timestamp) || Date.now(),
          exp: Number(log.exp) || 0,
          gold: Number(log.gold) || 0,
          stones: Number(log.stones) || 0,
          herbs: Number(log.herbs) || 0,
          itemsDropped: Array.isArray(log.itemsDropped)
            ? log.itemsDropped.map((d) => ({ name: String(d.name || ""), rarity: d.rarity || Rarity.THUONG }))
            : []
        }))
      : [],
    claimedMilestoneIds: Array.isArray(rawStats.claimedMilestoneIds) ? rawStats.claimedMilestoneIds : [],
    skillMastery: typeof rawStats.skillMastery === "object" && rawStats.skillMastery !== null ? rawStats.skillMastery : {},
    selectedTalents: typeof rawStats.selectedTalents === "object" && rawStats.selectedTalents !== null ? rawStats.selectedTalents : {}
  };

  return sanitized;
}

/**
 * Versioned migration pipeline for the primary save payload (`tutien_arpg_save`).
 * Upgrades legacy unversioned / v1 payloads cleanly to `CURRENT_SAVE_SCHEMA_VERSION`.
 */
export function migrateSavePayload(raw: any): any {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid save payload");
  }
  const sourceVersion = Number(raw.schemaVersion) || 1;
  const isLegacySchema = sourceVersion < 2;

  const migratedPlayerStats = raw.playerStats ? sanitizePlayerStats(raw.playerStats) : undefined;
  const migratedInventory = Array.isArray(raw.inventory)
    ? normalizeItemArray(raw.inventory, isLegacySchema).slice(0, 36)
    : undefined;
  const migratedEquipped = Array.isArray(raw.equippedItems)
    ? normalizeItemArray(raw.equippedItems, isLegacySchema)
    : undefined;

  return {
    ...raw,
    schemaVersion: CURRENT_SAVE_SCHEMA_VERSION,
    savedAt: Number(raw.savedAt) || Date.now(),
    playerStats: migratedPlayerStats,
    inventory: migratedInventory,
    equippedItems: migratedEquipped,
    quests: Array.isArray(raw.quests) ? raw.quests : undefined,
    hpPillCount: Math.max(0, Math.floor(Number(raw.hpPillCount) || 0)),
    mpPillCount: Math.max(0, Math.floor(Number(raw.mpPillCount) || 0)),
    breakthroughPillCount: Math.max(0, Math.floor(Number(raw.breakthroughPillCount) || 0)),
    demoVictory: Boolean(raw.demoVictory),
    lastDailyClaim: Math.max(0, Number(raw.lastDailyClaim) || 0),
    dailyStreak: Math.max(1, Math.min(7, Math.floor(Number(raw.dailyStreak) || 1))),
    storyState: raw.storyState && typeof raw.storyState === "object" ? raw.storyState : undefined,
  };
}

/**
 * Compact oversized log arrays inside a save object without deleting player progression or presets.
 */
function compactSaveValueForQuota(value: any): any {
  if (!value || typeof value !== "object") return value;
  const cloned = { ...value };
  if (cloned.playerStats && typeof cloned.playerStats === "object") {
    cloned.playerStats = {
      ...cloned.playerStats,
      bossDefeatLogs: Array.isArray(cloned.playerStats.bossDefeatLogs)
        ? cloned.playerStats.bossDefeatLogs.slice(0, 10)
        : [],
    };
  }
  return cloned;
}

/**
 * Storage safe wrapper with corrupt-save quarantine, dual-slot fallback, and explicit failure notification.
 */
export const SafeStorage = {
  getItem<T>(key: string, fallback: T): T {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch (e) {
      console.warn(`[SafeStorage] Failed to read key: ${key}`, e);
      // Preserve corrupted raw string for recovery instead of silently wiping
      if (raw !== null) {
        try {
          localStorage.setItem(`${key}_corrupt_backup`, raw);
        } catch {}
      }
      // Attempt dual-slot mirror recovery for primary save
      if (key === "tutien_arpg_save") {
        try {
          const mirrorRaw = localStorage.getItem("tutien_arpg_save_mirror");
          if (mirrorRaw) {
            const parsedMirror = JSON.parse(mirrorRaw) as T;
            emitStorageEvent("tutien_storage_corrupt", { key, reason: "RECOVERED_FROM_MIRROR" });
            return parsedMirror;
          }
        } catch {}
      }
      emitStorageEvent("tutien_storage_corrupt", { key, reason: "CORRUPT_JSON" });
      return fallback;
    }
  },

  setItem(key: string, value: any): boolean {
    try {
      const str = JSON.stringify(value);
      localStorage.setItem(key, str);
      if (key === "tutien_arpg_save") {
        try {
          localStorage.setItem("tutien_arpg_save_mirror", str);
        } catch {
          // Best-effort mirror; do not fail primary write if mirror hits quota
        }
      }
      return true;
    } catch (e) {
      console.error(`[SafeStorage] Storage Quota Exceeded or error writing key: ${key}. Compressing logs safely...`, e);
      try {
        // Non-destructive compaction: remove mirror/corrupt scratch first & trim transient logs
        localStorage.removeItem("tutien_arpg_save_mirror");
        localStorage.removeItem(`${key}_corrupt_backup`);
        const compacted = compactSaveValueForQuota(value);
        const compactedStr = JSON.stringify(compacted);
        localStorage.setItem(key, compactedStr);
        return true;
      } catch (retryError) {
        console.error(`[SafeStorage] Save failed for key: ${key}`, retryError);
        emitStorageEvent("tutien_storage_error", { key, reason: "QUOTA_EXCEEDED" });
        return false;
      }
    }
  },

  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
      if (key === "tutien_arpg_save") {
        localStorage.removeItem("tutien_arpg_save_mirror");
      }
    } catch (e) {
      console.warn(`[SafeStorage] Failed to remove key: ${key}`, e);
    }
  }
};

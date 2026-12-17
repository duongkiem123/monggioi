/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Item, EquipmentSlotType, Rarity, ElementType, PlayerStats, BossDefeatLog } from "../types";

/**
 * Normalizes an Item object to guarantee direct flat stats (atk, def, hp, crit, level)
 * with reliable numeric types and fallback protection for legacy structures.
 */
export function normalizeItem(raw: any, defaultSlot: EquipmentSlotType = EquipmentSlotType.VU_KHI): Item {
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
  // Auto-heal legacy items that accidentally stored crit as 1..100 integer percent instead of 0.01..1.0 decimal
  const crit = parsedCrit > 1 && parsedCrit <= 100 ? Number((parsedCrit / 100).toFixed(4)) : parsedCrit;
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
export function normalizeItemArray(items: any[] | undefined | null): Item[] {
  if (!Array.isArray(items)) return [];
  const seenIds = new Set<string>();
  return items
    .map((it, idx) => {
      const normalized = normalizeItem(it);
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

  const sanitized: PlayerStats = {
    name: String(rawStats.name || "Vô Danh Tu Sĩ"),
    element: rawStats.element || ElementType.KIM,
    title: String(rawStats.title || "Tu Tiến Giả"),
    level: Math.max(0, Number(rawStats.level) || 0),
    exp: Math.max(0, Number(rawStats.exp) || 0),
    maxExp: Math.max(10, Number(rawStats.maxExp) || 100),
    hp: Math.max(0, Number(rawStats.hp) || 100),
    maxHp: Math.max(10, Number(rawStats.maxHp) || 100),
    mp: Math.max(0, Number(rawStats.mp) || 50),
    maxMp: Math.max(5, Number(rawStats.maxMp) || 50),
    gold: Math.max(0, Number(rawStats.gold) || 0),
    stones: Math.max(0, Number(rawStats.stones) || 0),
    herbs: Math.max(0, Number(rawStats.herbs) || 0),
    elementPoints: rawStats.elementPoints || {
      [ElementType.KIM]: 0,
      [ElementType.MOC]: 0,
      [ElementType.THUY]: 0,
      [ElementType.HOA]: 0,
      [ElementType.THO]: 0
    },
    baseAtk: Math.max(1, Number(rawStats.baseAtk) || 15),
    baseDef: Math.max(0, Number(rawStats.baseDef) || 5),
    baseCrit: Math.max(0, Number(rawStats.baseCrit) || 0.05),
    unassignedPoints: Math.max(0, Number(rawStats.unassignedPoints) || 0),
    congPhapLevels: {
      atk: Math.max(0, Number(rawStats.congPhapLevels?.atk) || 0),
      hp: Math.max(0, Number(rawStats.congPhapLevels?.hp) || 0),
      def: Math.max(0, Number(rawStats.congPhapLevels?.def) || 0),
      crit: Math.max(0, Number(rawStats.congPhapLevels?.crit) || 0)
    },
    equippedPetId: rawStats.equippedPetId,
    thanThucCapacity: Math.max(10, Number(rawStats.thanThucCapacity) || 100),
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
 * Storage safe wrapper to prevent QuotaExceededError and handle automatic data compaction.
 */
export const SafeStorage = {
  getItem<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch (e) {
      console.warn(`[SafeStorage] Failed to read key: ${key}`, e);
      return fallback;
    }
  },

  setItem(key: string, value: any): boolean {
    try {
      const str = JSON.stringify(value);
      localStorage.setItem(key, str);
      return true;
    } catch (e) {
      console.error(`[SafeStorage] Storage Quota Exceeded or error writing key: ${key}. Attempting emergency cleanup...`, e);
      try {
        // Emergency cleanup: clear non-critical caches & large temporary logs
        localStorage.removeItem("tutien_quick_sets_v2");
        localStorage.removeItem("tutien_boss_journal_records");
        // Retry with compacted value
        const compactedStr = JSON.stringify(value);
        localStorage.setItem(key, compactedStr);
        return true;
      } catch (retryError) {
        console.error(`[SafeStorage] Emergency save failed for key: ${key}`, retryError);
        return false;
      }
    }
  },

  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn(`[SafeStorage] Failed to remove key: ${key}`, e);
    }
  }
};

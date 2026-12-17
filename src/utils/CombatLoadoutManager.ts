/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Item, EquipmentSlotType, PlayerStats, ElementType, Rarity } from "../types";
import { soundEffects } from "./SoundEffects";
import { playerProfileManager } from "./playerProfile";
import { calculateElementalResonance } from "./ElementalResonance";

export interface CombatLoadout {
  id: string;
  name: string;
  tag: "POWER" | "SURVIVAL" | "CUSTOM";
  icon: string;
  description: string;
  items: Item[];
  savedAt: number;
}

export interface LoadoutSummaryStats {
  totalAtk: number;
  totalHp: number;
  totalDef: number;
  totalCrit: number;
  speed: number;
  resonanceTierName?: string;
  combatPower: number;
  itemCount: number;
}

const STORAGE_KEY = "tutien_combat_loadouts_v1";
const ACTIVE_INDEX_KEY = "tutien_active_loadout_index";

const DEFAULT_LOADOUTS: CombatLoadout[] = [
  {
    id: "set_power",
    name: "Sức Mạnh (Power)",
    tag: "POWER",
    icon: "⚔️",
    description: "Bộ trang bị công phá: Tối đa hóa Sát Thương, Chí Mạng & Tốc Đánh",
    items: [],
    savedAt: 0,
  },
  {
    id: "set_survival",
    name: "Sinh Tồn (Survival)",
    tag: "SURVIVAL",
    icon: "🛡️",
    description: "Bộ trang bị hộ thể: Tối đa hóa HP, Phòng Ngự, Kháng Ngũ Hành & Hút Máu",
    items: [],
    savedAt: 0,
  },
];

export class CombatLoadoutManager {
  static getLoadouts(): CombatLoadout[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length === 2) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Error reading combat loadouts from localStorage:", e);
    }
    return DEFAULT_LOADOUTS;
  }

  static getActiveLoadoutIndex(): number {
    try {
      const idx = localStorage.getItem(ACTIVE_INDEX_KEY);
      if (idx !== null) {
        const parsed = parseInt(idx, 10);
        if (parsed === 0 || parsed === 1) return parsed;
      }
    } catch (e) {
      // ignore
    }
    return 0;
  }

  static setActiveLoadoutIndex(index: number) {
    try {
      localStorage.setItem(ACTIVE_INDEX_KEY, index.toString());
    } catch (e) {
      // ignore
    }
  }

  static saveLoadout(
    slotIndex: 0 | 1,
    currentEquipped: Item[],
    customName?: string,
    customDesc?: string
  ): { success: boolean; loadout: CombatLoadout; message: string } {
    const loadouts = this.getLoadouts();
    const target = loadouts[slotIndex] || DEFAULT_LOADOUTS[slotIndex];

    const updatedLoadout: CombatLoadout = {
      ...target,
      name: customName || target.name,
      description: customDesc || target.description,
      items: JSON.parse(JSON.stringify(currentEquipped)),
      savedAt: Date.now(),
    };

    loadouts[slotIndex] = updatedLoadout;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(loadouts));
      this.setActiveLoadoutIndex(slotIndex);
    } catch (e) {
      console.error("Error saving combat loadout:", e);
    }

    return {
      success: true,
      loadout: updatedLoadout,
      message: `Đã lưu thành công ${updatedLoadout.items.length} món vào [${updatedLoadout.name}]!`,
    };
  }

  static swapLoadout(
    slotIndex: 0 | 1,
    currentEquipped: Item[],
    currentInventory: Item[]
  ): {
    success: boolean;
    nextEquipped: Item[];
    nextInventory: Item[];
    equippedCount: number;
    targetCount: number;
    missingCount: number;
    message: string;
    loadout: CombatLoadout;
  } {
    const loadouts = this.getLoadouts();
    const loadout = loadouts[slotIndex];

    if (!loadout || loadout.items.length === 0) {
      return {
        success: false,
        nextEquipped: currentEquipped,
        nextInventory: currentInventory,
        equippedCount: currentEquipped.length,
        targetCount: 0,
        missingCount: 0,
        message: `Bộ trang bị [${loadout?.name || "Chưa Lưu"}] hiện đang trống! Hãy trang bị đồ và bấm 'Lưu Bộ' trước.`,
        loadout: loadout || DEFAULT_LOADOUTS[slotIndex],
      };
    }

    // Pool of all player items
    const allItems: Item[] = [...currentEquipped, ...currentInventory];
    const availablePool = [...allItems];

    const nextEquipped: Item[] = [];
    const usedIds = new Set<string>();

    // For each item configured in loadout, find the matching item in pool
    for (const savedItem of loadout.items) {
      // Match by exact ID first
      let matchedIdx = availablePool.findIndex((item) => item.id === savedItem.id && !usedIds.has(item.id));
      
      // If exact ID not found, match by slot + name + rarity
      if (matchedIdx === -1) {
        matchedIdx = availablePool.findIndex(
          (item) => item.slot === savedItem.slot && item.name === savedItem.name && !usedIds.has(item.id)
        );
      }

      // If still not found, fallback to any item for this slot with same element
      if (matchedIdx === -1) {
        matchedIdx = availablePool.findIndex(
          (item) => item.slot === savedItem.slot && item.element === savedItem.element && !usedIds.has(item.id)
        );
      }

      if (matchedIdx !== -1) {
        const found = availablePool[matchedIdx];
        usedIds.add(found.id);
        nextEquipped.push(found);
      }
    }

    // Build next inventory: everything from allItems that is not in nextEquipped
    const equippedIds = new Set(nextEquipped.map((i) => i.id));
    const nextInventory = allItems.filter((i) => !equippedIds.has(i.id));

    const missingCount = loadout.items.length - nextEquipped.length;

    // Sync with playerProfileManager
    try {
      const data = playerProfileManager.getData();
      data.equippedItems = {} as any;
      nextEquipped.forEach((item) => {
        data.equippedItems[item.slot] = item;
      });
      data.inventory = nextInventory;
      this.setActiveLoadoutIndex(slotIndex);
    } catch (e) {
      // ignore
    }

    soundEffects.playBreakthrough();

    const msg =
      missingCount > 0
        ? `Đã kích hoạt [${loadout.name}]! Đã trang bị ${nextEquipped.length}/${loadout.items.length} món (thiếu ${missingCount} món đã bán hoặc phân giải).`
        : `⚡ Đã chuyển đổi sang [${loadout.name}] thành công (${nextEquipped.length} món)!`;

    return {
      success: true,
      nextEquipped,
      nextInventory,
      equippedCount: nextEquipped.length,
      targetCount: loadout.items.length,
      missingCount,
      message: msg,
      loadout,
    };
  }

  static calculateStats(items: Item[], baseStats?: PlayerStats): LoadoutSummaryStats {
    let totalAtk = baseStats?.baseAtk || 20;
    let totalHp = baseStats?.maxHp || baseStats?.hp || 200;
    let totalDef = baseStats?.baseDef || 10;
    let totalCrit = baseStats?.baseCrit || 0.05;
    let speed = 1.0;

    items.forEach((item) => {
      // Direct item attributes
      if (item.atk) totalAtk += item.atk;
      if (item.hp) totalHp += item.hp;
      if (item.def) totalDef += item.def;
      if (item.crit) totalCrit += item.crit;

      // Lines attributes
      if (item.lines) {
        item.lines.forEach((line) => {
          if (!line.isHidden || line.isActivated) {
            const labelLower = (line.statName || line.label || "").toLowerCase();
            const val = line.statValue || 0;
            if (labelLower.includes("công") || labelLower.includes("sát thương") || labelLower.includes("atk")) {
              totalAtk += val;
            } else if (labelLower.includes("hp") || labelLower.includes("máu") || labelLower.includes("sinh lực")) {
              totalHp += val;
            } else if (labelLower.includes("thủ") || labelLower.includes("giáp") || labelLower.includes("def")) {
              totalDef += val;
            } else if (labelLower.includes("chí mạng") || labelLower.includes("crit")) {
              totalCrit += val > 1 ? val / 100 : val;
            } else if (labelLower.includes("tốc") || labelLower.includes("speed")) {
              speed += val > 1 ? val / 100 : val;
            }
          }
        });
      }
    });

    // Resonance multiplier
    const resonance = calculateElementalResonance(items);
    totalAtk *= resonance.totalAtkMultiplier;
    totalDef *= resonance.totalDefMultiplier;
    totalHp *= resonance.totalHpMultiplier;
    totalCrit += resonance.totalCritBonus;

    // Approximate combat power
    const combatPower = Math.round(
      totalAtk * 3.5 + totalDef * 2.5 + totalHp * 0.4 + totalCrit * 1200 + speed * 150
    );

    return {
      totalAtk: Math.round(totalAtk),
      totalHp: Math.round(totalHp),
      totalDef: Math.round(totalDef),
      totalCrit: Math.round(totalCrit * 100) / 100,
      speed: Math.round(speed * 100) / 100,
      resonanceTierName: resonance.dominantResonance?.activeTier?.auraName,
      combatPower,
      itemCount: items.length,
    };
  }
}

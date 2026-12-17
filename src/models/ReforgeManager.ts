/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Item, ItemLine, Rarity } from "../types";
import { getRarityVietnameseTag } from "../utils/EquipmentCatalog";

export interface ReforgePoolOption {
  statName: string;
  minVal: number;
  maxVal: number;
  unit: string;
}

export const REFORGE_STAT_POOL: ReforgePoolOption[] = [
  { statName: "Sát Thương Ngoại Công", minVal: 18, maxVal: 120, unit: "" },
  { statName: "Sát Thương Nội Công", minVal: 18, maxVal: 120, unit: "" },
  { statName: "Tăng Sát Thương (%)", minVal: 4, maxVal: 16, unit: "%" },
  { statName: "Tăng Máu Sinh Lực", minVal: 150, maxVal: 1000, unit: "HP" },
  { statName: "Tăng MP Nội Lực", minVal: 100, maxVal: 600, unit: "MP" },
  { statName: "Tỷ Lệ Chí Mạng", minVal: 2, maxVal: 9, unit: "%" },
  { statName: "Xuyên Giáp Hộ Thể", minVal: 4, maxVal: 18, unit: "%" },
  { statName: "Kháng Tất Cả Ngũ Hành", minVal: 5, maxVal: 25, unit: "%" },
  { statName: "Né Tránh Thần Tốc", minVal: 2, maxVal: 12, unit: "%" },
  { statName: "Sức Mạnh Thuần Khiết", minVal: 10, maxVal: 45, unit: "điểm" },
  { statName: "Thân Pháp Uyển Chuyển", minVal: 10, maxVal: 45, unit: "điểm" },
  { statName: "Nội Công Thâm Hậu", minVal: 10, maxVal: 45, unit: "điểm" },
  { statName: "Sinh Lực Bền Bỉ", minVal: 10, maxVal: 45, unit: "điểm" },
  { statName: "Hút Máu Ngoại Công", minVal: 1, maxVal: 6, unit: "%" },
  { statName: "Hút Nội Lực Tinh Hoa", minVal: 1, maxVal: 6, unit: "%" },
  { statName: "Giảm Thời Gian Hồi Chiêu", minVal: 2, maxVal: 10, unit: "%" },
];

const RARITY_ORDER: Rarity[] = [
  Rarity.THUONG,
  Rarity.TOT,
  Rarity.HIEM,
  Rarity.HUYEN_THOAI,
  Rarity.THAN_THOAI,
];

export class ReforgeManager {
  private static instance: ReforgeManager;

  private constructor() {}

  public static getInstance(): ReforgeManager {
    if (!ReforgeManager.instance) {
      ReforgeManager.instance = new ReforgeManager();
    }
    return ReforgeManager.instance;
  }

  public getReforgeCost(lockedLineCount: number): { stones: number; gold: number; lockStones: number } {
    return {
      stones: 2,
      gold: 50 + lockedLineCount * 25,
      lockStones: lockedLineCount * 1,
    };
  }

  public getNextRarity(rarity: Rarity): Rarity | null {
    const idx = RARITY_ORDER.indexOf(rarity);
    if (idx === -1 || idx >= RARITY_ORDER.length - 1) return null;
    return RARITY_ORDER[idx + 1];
  }

  public getAscensionCost(rarity: Rarity): { stones: number; gold: number; nextRarity: Rarity | null } {
    const next = this.getNextRarity(rarity);
    if (!next) {
      return { stones: 0, gold: 0, nextRarity: null };
    }
    switch (rarity) {
      case Rarity.THUONG:
        return { stones: 3, gold: 180, nextRarity: next };
      case Rarity.TOT:
        return { stones: 6, gold: 450, nextRarity: next };
      case Rarity.HIEM:
        return { stones: 12, gold: 1100, nextRarity: next };
      case Rarity.HUYEN_THOAI:
        return { stones: 24, gold: 2800, nextRarity: next };
      default:
        return { stones: 0, gold: 0, nextRarity: null };
    }
  }

  public ascendItemRarity(
    item: Item,
    availableStones: number,
    availableGold: number
  ): {
    success: boolean;
    item: Item;
    stonesUsed: number;
    goldUsed: number;
    message: string;
  } {
    const cost = this.getAscensionCost(item.rarity);
    if (!cost.nextRarity) {
      return {
        success: false,
        item,
        stonesUsed: 0,
        goldUsed: 0,
        message: "✨ Trang bị đã đạt phẩm chất tối thượng [Thần Thoại]!",
      };
    }

    if (availableStones < cost.stones) {
      return {
        success: false,
        item,
        stonesUsed: 0,
        goldUsed: 0,
        message: `❌ Không đủ Đá Ngũ Hành! Cần ${cost.stones} Đá để Thăng Phẩm.`,
      };
    }

    if (availableGold < cost.gold) {
      return {
        success: false,
        item,
        stonesUsed: 0,
        goldUsed: 0,
        message: `❌ Không đủ Vàng! Cần ${cost.gold.toLocaleString()} Vàng để Thăng Phẩm.`,
      };
    }

    const nextRarity = cost.nextRarity;
    const scaleFactor =
      nextRarity === Rarity.THAN_THOAI
        ? 1.28
        : nextRarity === Rarity.HUYEN_THOAI
        ? 1.24
        : 1.2;

    const newAtk = item.atk > 0 ? Math.max(item.atk + 3, Math.round(item.atk * scaleFactor)) : 0;
    const newDef = item.def > 0 ? Math.max(item.def + 2, Math.round(item.def * scaleFactor)) : 0;
    const newHp = item.hp > 0 ? Math.max(item.hp + 15, Math.round(item.hp * scaleFactor)) : 0;
    const newCrit = Number(Math.min(0.45, (item.crit || 0) + (nextRarity === Rarity.THAN_THOAI ? 0.025 : 0.015)).toFixed(3));

    const existingLines = item.lines ? item.lines.map((l) => ({ ...l })) : [];
    const maxLinesForTier =
      nextRarity === Rarity.THAN_THOAI
        ? 6
        : nextRarity === Rarity.HUYEN_THOAI
        ? 5
        : nextRarity === Rarity.HIEM
        ? 4
        : 3;

    const updatedLines = [...existingLines];
    if (updatedLines.length < maxLinesForTier) {
      const nextId = updatedLines.length > 0 ? Math.max(...updatedLines.map((l) => l.id)) + 1 : 1;
      const poolOpt = REFORGE_STAT_POOL[Math.floor(Math.random() * REFORGE_STAT_POOL.length)];
      const tierMult =
        nextRarity === Rarity.THAN_THOAI
          ? 1.35
          : nextRarity === Rarity.HUYEN_THOAI
          ? 1.2
          : 1.0;
      const rawVal = Math.round(
        (poolOpt.minVal + Math.random() * (poolOpt.maxVal - poolOpt.minVal + 1)) * tierMult
      );
      const lineTier: "THUONG" | "TOT" | "XUAT_SAC" =
        nextRarity === Rarity.THAN_THOAI || nextRarity === Rarity.HUYEN_THOAI ? "XUAT_SAC" : "TOT";

      updatedLines.push({
        id: nextId,
        label: `Dòng ${nextId}: ${poolOpt.statName}: +${rawVal}${poolOpt.unit}`,
        statName: poolOpt.statName,
        statValue: rawVal,
        isHidden: false,
        isActivated: true,
        tier: lineTier,
      });
    }

    const ascendedItem: Item = {
      ...item,
      rarity: nextRarity,
      atk: newAtk,
      def: newDef,
      hp: newHp,
      crit: newCrit,
      lines: updatedLines,
    };

    const nextTag = getRarityVietnameseTag(nextRarity);
    return {
      success: true,
      item: ascendedItem,
      stonesUsed: cost.stones,
      goldUsed: cost.gold,
      message: `🌟 THĂNG PHẨM THÀNH CÔNG! [${item.name}] đã tiến giai lên phẩm chất [${nextTag}]!`,
    };
  }

  public reforgeItem(
    item: Item,
    lockedLineIds: number[],
    availableStones: number,
    availableGold: number,
    availableLockStones: number
  ): {
    success: boolean;
    item: Item;
    stonesUsed: number;
    goldUsed: number;
    lockStonesUsed: number;
    message: string;
  } {
    if (!item.lines || item.lines.length <= 1) {
      return {
        success: false,
        item,
        stonesUsed: 0,
        goldUsed: 0,
        lockStonesUsed: 0,
        message: "❌ Trang bị không có dòng thuộc tính phụ để tẩy luyện!",
      };
    }

    const cost = this.getReforgeCost(lockedLineIds.length);

    if (availableStones < cost.stones) {
      return {
        success: false,
        item,
        stonesUsed: 0,
        goldUsed: 0,
        lockStonesUsed: 0,
        message: `❌ Không đủ Đá Tẩy Luyện! Cần ${cost.stones} Đá.`,
      };
    }

    if (availableGold < cost.gold) {
      return {
        success: false,
        item,
        stonesUsed: 0,
        goldUsed: 0,
        lockStonesUsed: 0,
        message: `❌ Không đủ Vàng! Cần ${cost.gold} Vàng.`,
      };
    }

    if (availableLockStones < cost.lockStones) {
      return {
        success: false,
        item,
        stonesUsed: 0,
        goldUsed: 0,
        lockStonesUsed: 0,
        message: `❌ Không đủ Đá Khóa Dòng! Cần ${cost.lockStones} Đá Khóa để giữ ${lockedLineIds.length} dòng.`,
      };
    }

    // Reroll non-locked lines (excluding line index 0 / id 1 if line 1 is base stat)
    const updatedLines: ItemLine[] = item.lines.map((line, idx) => {
      // Line 1 (idx 0) is base line, or line is locked -> keep unchanged
      if (idx === 0 || lockedLineIds.includes(line.id)) {
        return { ...line };
      }

      // Pick random stat from pool
      const poolOpt = REFORGE_STAT_POOL[Math.floor(Math.random() * REFORGE_STAT_POOL.length)];
      const rawVal = Math.floor(poolOpt.minVal + Math.random() * (poolOpt.maxVal - poolOpt.minVal + 1));

      // Tier roll
      const tierRoll = Math.random();
      let tier: "THUONG" | "TOT" | "XUAT_SAC" = "THUONG";
      if (tierRoll > 0.85) tier = "XUAT_SAC";
      else if (tierRoll > 0.5) tier = "TOT";

      const valMult = tier === "XUAT_SAC" ? 1.3 : tier === "TOT" ? 1.1 : 1.0;
      const finalVal = Math.round(rawVal * valMult);

      return {
        id: line.id,
        label: `Dòng ${line.id}: ${poolOpt.statName}: +${finalVal}${poolOpt.unit}`,
        statName: poolOpt.statName,
        statValue: finalVal,
        isHidden: false,
        isActivated: true,
        tier,
      };
    });

    const updatedItem = {
      ...item,
      lines: updatedLines,
    };

    return {
      success: true,
      item: updatedItem,
      stonesUsed: cost.stones,
      goldUsed: cost.gold,
      lockStonesUsed: cost.lockStones,
      message: `✨ Tẩy luyện trang bị thành công! Đã thay đổi các dòng thuộc tính tự do.`,
    };
  }
}

export const reforgeManager = ReforgeManager.getInstance();

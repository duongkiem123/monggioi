/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Item } from "../types";
import { normalizeItem } from "../utils/DataNormalization";

export interface EnhanceResult {
  success: boolean;
  newLevel: number;
  stonesUsed: number;
  goldUsed: number;
  message: string;
  item: Item;
}

export class EnhanceManager {
  private static instance: EnhanceManager;

  // Success rates indexed by target level (index 1 = +1 rate, etc.)
  public readonly SUCCESS_RATES: number[] = [
    100, // +0 (unused)
    100, // +1
    90,  // +2
    80,  // +3
    70,  // +4
    60,  // +5
    50,  // +6
    40,  // +7
    30,  // +8
    20,  // +9
    15,  // +10
    10,  // +11
    5,   // +12
  ];

  // Safety Milestones (VL1 mechanism)
  public readonly SAFETY_MILESTONES: number[] = [4, 8, 12];

  private constructor() {}

  public static getInstance(): EnhanceManager {
    if (!EnhanceManager.instance) {
      EnhanceManager.instance = new EnhanceManager();
    }
    return EnhanceManager.instance;
  }

  public getReqStones(targetLevel: number): number {
    return Math.max(1, Math.floor(targetLevel * 1.5));
  }

  public getReqGold(targetLevel: number): number {
    return targetLevel * 100;
  }

  public getSuccessChance(targetLevel: number): number {
    if (targetLevel <= 0 || targetLevel > 12) return 0;
    return this.SUCCESS_RATES[targetLevel] || 5;
  }

  public getSafeFloorLevel(currentLevel: number): number {
    if (currentLevel >= 12) return 12;
    if (currentLevel >= 8) return 8;
    if (currentLevel >= 4) return 4;
    return 0;
  }

  public enhanceItem(
    rawItem: Item,
    availableStones: number,
    availableGold: number
  ): EnhanceResult {
    const item = normalizeItem(rawItem);
    const targetLvl = item.level + 1;

    if (item.level >= 12) {
      return {
        success: false,
        newLevel: 12,
        stonesUsed: 0,
        goldUsed: 0,
        message: "✨ Trang bị này đã đạt cấp cường hóa tối đa (+12 Hào Quang Thần Binh)!",
        item,
      };
    }

    const reqStones = this.getReqStones(targetLvl);
    const reqGold = this.getReqGold(targetLvl);

    if (availableStones < reqStones) {
      return {
        success: false,
        newLevel: item.level,
        stonesUsed: 0,
        goldUsed: 0,
        message: `❌ Không đủ Đá Ngũ Hành! Cần ${reqStones} Đá (Hiện có: ${availableStones}).`,
        item,
      };
    }

    if (availableGold < reqGold) {
      return {
        success: false,
        newLevel: item.level,
        stonesUsed: 0,
        goldUsed: 0,
        message: `❌ Không đủ Vàng! Cần ${reqGold} Vàng (Hiện có: ${availableGold}).`,
        item,
      };
    }

    const chance = this.getSuccessChance(targetLvl);
    const roll = Math.random() * 100;

    const updatedItem = { ...item };

    if (roll <= chance) {
      // SUCCESS
      updatedItem.level += 1;
      // Boost base line 1 stats (+5% per level, ensuring integers and non-NaN)
      updatedItem.atk = Math.max(0, Math.round(Number(updatedItem.atk || 0) * 1.05));
      updatedItem.def = Math.max(0, Math.round(Number(updatedItem.def || 0) * 1.05));
      updatedItem.hp = Math.max(0, Math.round(Number(updatedItem.hp || 0) * 1.05));

      return {
        success: true,
        newLevel: updatedItem.level,
        stonesUsed: reqStones,
        goldUsed: reqGold,
        message: `🎉 CƯỜNG HÓA THÀNH CÔNG lên +${updatedItem.level}!`,
        item: updatedItem,
      };
    } else {
      // FAILURE with VL1 Safety Milestone protection
      const safeFloor = this.getSafeFloorLevel(updatedItem.level);
      const prevLevel = updatedItem.level;
      let newLvl = Math.max(safeFloor, updatedItem.level - 1);
      updatedItem.level = newLvl;

      let msg = "";
      if (prevLevel === safeFloor) {
        msg = `💥 Cường hóa thất bại! Bảo hộ mốc an toàn VL1 (+${safeFloor}) giúp trang bị không bị tụt cấp.`;
      } else {
        msg = `💥 Cường hóa thất bại! Trang bị giảm xuống +${newLvl} (Mốc bảo hộ gần nhất: +${safeFloor}).`;
      }

      return {
        success: false,
        newLevel: newLvl,
        stonesUsed: reqStones,
        goldUsed: reqGold,
        message: msg,
        item: updatedItem,
      };
    }
  }

  public autoEnhance(
    item: Item,
    targetGoalLevel: number,
    availableStones: number,
    availableGold: number
  ): {
    results: EnhanceResult[];
    finalItem: Item;
    totalStonesUsed: number;
    totalGoldUsed: number;
    summaryMessage: string;
  } {
    let currentItem = { ...item };
    let curStones = availableStones;
    let curGold = availableGold;
    let totalStonesUsed = 0;
    let totalGoldUsed = 0;
    const results: EnhanceResult[] = [];

    const goal = Math.min(12, Math.max(1, targetGoalLevel));

    while (currentItem.level < goal) {
      const res = this.enhanceItem(currentItem, curStones, curGold);
      if (res.stonesUsed === 0 && res.goldUsed === 0) {
        // Stopped due to missing materials
        break;
      }

      curStones -= res.stonesUsed;
      curGold -= res.goldUsed;
      totalStonesUsed += res.stonesUsed;
      totalGoldUsed += res.goldUsed;
      currentItem = res.item;
      results.push(res);

      if (!res.success) {
        // Pause auto-enhance on failure so player can decide
        break;
      }
    }

    return {
      results,
      finalItem: currentItem,
      totalStonesUsed,
      totalGoldUsed,
      summaryMessage: `Cường hóa hoàn tất! Đạt cấp +${currentItem.level}. Tiêu hao ${totalStonesUsed} Đá & ${totalGoldUsed} Vàng.`,
    };
  }
}

export const enhanceManager = EnhanceManager.getInstance();

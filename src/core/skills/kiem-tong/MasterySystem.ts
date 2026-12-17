/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MasteryData {
  level: number;     // 1..20
  points: number;    // Điểm tích lũy hiện tại
  totalHits: number; // Tổng hit đã tích (thống kê)
}

export function masteryCost(level: number): number {
  return 20 + (level - 1) * 10;
}

/**
 * Calculates total hits needed from level 1 to reach a target level
 */
export function totalCumulativeCost(targetLevel: number): number {
  let total = 0;
  for (let lvl = 1; lvl < targetLevel && lvl < 20; lvl++) {
    total += masteryCost(lvl);
  }
  return total;
}

export function addMasteryHit(m: MasteryData, isSelfSkill: boolean, hitCount: number = 1): MasteryData {
  if (isSelfSkill) return m; // VKQT không tự tích
  if (m.level >= 20) return m; // Đã đạt cấp tối đa (20)

  const hitsToAdd = Math.max(0, hitCount);
  const next = {
    ...m,
    points: m.points + hitsToAdd,
    totalHits: m.totalHits + hitsToAdd,
  };

  while (next.level < 20 && next.points >= masteryCost(next.level)) {
    next.points -= masteryCost(next.level);
    next.level++;
  }

  if (next.level >= 20) {
    next.level = 20;
    next.points = 0;
  }

  return next;
}

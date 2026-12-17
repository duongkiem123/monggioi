/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, SectName } from "../types";

export type SkillCategory =
  | "TAN_CONG_AOE"
  | "TAN_CONG_DON"
  | "TAN_CONG_DUONG_THANG"
  | "HO_TRO"
  | "HO_TRO_TU_BUFF"
  | "HO_TRO_KHONG_CHE"
  | "HO_TRO_CO_DONG"
  | "HO_TRO_GIAI_HIEU_UNG"
  | "TAN_CONG_BAY"
  | "TAN_CONG_COMBO"
  | "BI_DONG";

export interface SkillPassiveEffect {
  statName: string;
  statValue: number;
  isPercent: boolean;
  condition?: string;
}

export class Skill {
  id: string;
  name: string;
  sect: SectName;
  category: SkillCategory;
  description: string;
  mpCost: number;
  cooldown: number; // in seconds
  element: ElementType;
  specialEffect: string;
  damageMultiplier: number;
  rangeMeters: number;
  isPassive: boolean;
  passiveEffect?: SkillPassiveEffect;

  // Runtime State
  currentCooldown: number = 0;
  level: number = 1;

  constructor(data: {
    id: string;
    name: string;
    sect: SectName;
    category: SkillCategory;
    description: string;
    mpCost: number;
    cooldown: number;
    element: ElementType;
    specialEffect: string;
    damageMultiplier?: number;
    rangeMeters?: number;
    isPassive?: boolean;
    passiveEffect?: SkillPassiveEffect;
  }) {
    this.id = data.id;
    this.name = data.name;
    this.sect = data.sect;
    this.category = data.category;
    this.description = data.description;
    this.mpCost = data.mpCost;
    this.cooldown = data.cooldown;
    this.element = data.element;
    this.specialEffect = data.specialEffect;
    this.damageMultiplier = data.damageMultiplier ?? 1.0;
    this.rangeMeters = data.rangeMeters ?? 2.0;
    this.isPassive = data.isPassive ?? false;
    this.passiveEffect = data.passiveEffect;
  }

  /**
   * Calculates actual damage considering character stats and element advantage
   */
  calculateDamage(
    baseAtk: number,
    targetElement?: ElementType,
    elementBonusPct: number = 0
  ): { damage: number; isCounter: boolean; counterMult: number } {
    let counterMult = 1.0;
    let isCounter = false;

    if (targetElement) {
      // Elemental counters: Kim > Mộc > Thổ > Thủy > Hỏa > Kim
      if (
        (this.element === ElementType.KIM && targetElement === ElementType.MOC) ||
        (this.element === ElementType.MOC && targetElement === ElementType.THO) ||
        (this.element === ElementType.THO && targetElement === ElementType.THUY) ||
        (this.element === ElementType.THUY && targetElement === ElementType.HOA) ||
        (this.element === ElementType.HOA && targetElement === ElementType.KIM)
      ) {
        counterMult = 1.3; // 30% elemental counter bonus
        isCounter = true;
      }
    }

    const levelMult = 1 + (this.level - 1) * 0.1;
    const finalDamage = Math.round(
      baseAtk * this.damageMultiplier * levelMult * counterMult * (1 + elementBonusPct / 100)
    );

    return { damage: finalDamage, isCounter, counterMult };
  }
}

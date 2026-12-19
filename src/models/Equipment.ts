/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, EquipmentSlotType, Rarity } from "../types";

export type AttributeType =
  // Dòng 1 chính & Dòng 3, 5 thường
  | "SAT_THUONG"
  | "HP_MAX"
  | "PHONG_THU"
  | "THE_LUC"
  | "TOC_DANH"
  | "TOC_CHAY"
  | "CHI_MANG"
  | "NE_TRANH"
  | "HUT_MAU"
  | "KHANG_TAT_CA"
  | "KHANG_HIEU_UNG"
  | "EXP_PERCENT"
  | "SUC_MANH"
  | "THAN_PHAP"
  | "NOI_LUC"
  | "MP_MAX"
  | "KHANG_KIM"
  | "KHANG_MOC"
  | "KHANG_THUY"
  | "KHANG_HOA"
  | "KHANG_THO"
  // Dòng ẩn 2, 4, 6 đặc biệt
  | "PERCENT_SAT_THUONG"
  | "PERCENT_GIAM_CD"
  | "PERCENT_HUT_MAU"
  | "PERCENT_PHAN_ST"
  | "PERCENT_EXP"
  | "PERCENT_VANG_ROI"
  | "CONG_CAP_KY_NANH"
  | "PERCENT_XUYEN_GIAP"
  | "PERCENT_MIEN_ST"
  // VLTK Options đặc biệt
  | "SAT_THUONG_BANG"
  | "SAT_THUONG_DOC"
  | "SAT_THUONG_HOA"
  | "SAT_THUONG_LOI"
  | "HUT_NOI_LUC"
  | "LAM_CHAM"
  | "LAM_CHOANG"
  | "BAT_LUI"
  | "DINH_THAN"
  | "PHAN_DON_CAN_CHIEN"
  | "PHAN_DON_TAM_XA"
  | "THOI_GIAN_PHUC_HOI"
  | "GIAM_CHOANG"
  | "MAY_MAN"
  // Build-defining affixes
  | "THIRD_HIT_ELEMENTAL"
  | "PARRY_COUNTER_SURGE"
  | "LOW_HP_BERSERK";

export type AttributeTier = "THUONG" | "TOT" | "XUAT_SAC";

export class EquipAttribute {
  id: number; // 1 to 6
  statType: AttributeType;
  statName: string;
  statValue: number;
  label: string;
  isHidden: boolean; // True for line 2, 4, 6
  isActivated: boolean; // True when condition met
  tier: AttributeTier;
  isPercent: boolean;
  specialTag?: string;

  constructor(data: {
    id: number;
    statType: AttributeType;
    statName: string;
    statValue: number;
    label?: string;
    isHidden?: boolean;
    isActivated?: boolean;
    tier?: AttributeTier;
    isPercent?: boolean;
    specialTag?: string;
  }) {
    this.id = data.id;
    this.statType = data.statType;
    this.statName = data.statName;
    this.statValue = data.statValue;
    this.isHidden = data.isHidden ?? false;
    this.isActivated = data.isActivated ?? !this.isHidden;
    this.tier = data.tier ?? "THUONG";
    this.isPercent = data.isPercent ?? false;
    this.specialTag = data.specialTag;
    this.label =
      data.label ||
      `${data.statName}: +${data.statValue}${this.isPercent ? "%" : ""}`;
  }
}

export class Equipment {
  id: string;
  name: string;
  slot: EquipmentSlotType;
  rarity: Rarity;
  element: ElementType;
  level: number; // Enhancement level (+0 .. +12)
  itemLevel: number; // Required level
  lines: EquipAttribute[];
  atk: number;
  def: number;
  hp: number;
  crit: number;
  description: string;
  iconName: string;
  isLocked?: boolean;

  constructor(data: {
    id: string;
    name: string;
    slot: EquipmentSlotType;
    rarity: Rarity;
    element: ElementType;
    level?: number;
    itemLevel?: number;
    lines?: EquipAttribute[];
    atk?: number;
    def?: number;
    hp?: number;
    crit?: number;
    description?: string;
    iconName?: string;
    isLocked?: boolean;
  }) {
    this.id = data.id;
    this.name = data.name;
    this.slot = data.slot;
    this.rarity = data.rarity;
    this.element = data.element;
    this.level = data.level ?? 0;
    this.itemLevel = data.itemLevel ?? 1;
    this.lines = data.lines || [];
    this.atk = data.atk ?? 0;
    this.def = data.def ?? 0;
    this.hp = data.hp ?? 0;
    this.crit = data.crit ?? 0;
    this.description = data.description || "";
    this.iconName = data.iconName || "Shield";
    this.isLocked = data.isLocked ?? false;
  }

  /**
   * Calculates Line 1 value scaled by enhancement level (+1..+12 => +5% per level)
   */
  getEnhancedLine1Value(): number {
    if (!this.lines || this.lines.length === 0) return 0;
    const line1 = this.lines[0];
    const multiplier = 1 + this.level * 0.05;
    return Math.round(line1.statValue * multiplier);
  }

  /**
   * Returns element contribution points from this equipment (+10 base, +2 per enhance level)
   */
  getElementPoints(): number {
    return 10 + this.level * 2;
  }
}

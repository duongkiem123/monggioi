/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, EquipmentSlotType, Rarity } from "../types";
import {
  EquipAttribute,
  Equipment,
  AttributeType,
  AttributeTier,
} from "../models/Equipment";

export interface SlotMainStatConfig {
  statType: AttributeType;
  statName: string;
  baseVal: number;
  isPercent: boolean;
  iconName: string;
}

export const SLOT_MAIN_STAT_MAP: Record<EquipmentSlotType, SlotMainStatConfig> =
  {
    [EquipmentSlotType.VU_KHI]: {
      statType: "SAT_THUONG",
      statName: "Sát Thương Công",
      baseVal: 35,
      isPercent: false,
      iconName: "Sword",
    },
    [EquipmentSlotType.MU]: {
      statType: "HP_MAX",
      statName: "HP Tối Đa",
      baseVal: 120,
      isPercent: false,
      iconName: "Shield",
    },
    [EquipmentSlotType.AO]: {
      statType: "PHONG_THU",
      statName: "Phòng Thủ Giáp",
      baseVal: 30,
      isPercent: false,
      iconName: "ShieldCheck",
    },
    [EquipmentSlotType.DAI_LUNG]: {
      statType: "THE_LUC",
      statName: "Thể Lực & HP",
      baseVal: 80,
      isPercent: false,
      iconName: "Maximize2",
    },
    [EquipmentSlotType.BAO_TAY]: {
      statType: "TOC_DANH",
      statName: "Tốc Độ Đánh",
      baseVal: 8,
      isPercent: true,
      iconName: "Hand",
    },
    [EquipmentSlotType.GIAY]: {
      statType: "TOC_CHAY",
      statName: "Tốc Độ Di Chuyển",
      baseVal: 10,
      isPercent: true,
      iconName: "Footprints",
    },
    [EquipmentSlotType.DAY_CHUYEN]: {
      statType: "CHI_MANG",
      statName: "Tỷ Lệ Chí Mạng",
      baseVal: 5,
      isPercent: true,
      iconName: "Zap",
    },
    [EquipmentSlotType.NHAN]: {
      statType: "NE_TRANH",
      statName: "Tỷ Lệ Né Tránh",
      baseVal: 5,
      isPercent: true,
      iconName: "Circle",
    },
    [EquipmentSlotType.NHAN_2]: {
      statType: "HUT_MAU",
      statName: "Tỷ Lệ Hút Máu",
      baseVal: 4,
      isPercent: true,
      iconName: "HeartHandshake",
    },
    [EquipmentSlotType.NGOC_BOI]: {
      statType: "KHANG_TAT_CA",
      statName: "Kháng Ngũ Hành (Tất Cả)",
      baseVal: 15,
      isPercent: false,
      iconName: "Gem",
    },
    [EquipmentSlotType.PHI_PHONG]: {
      statType: "KHANG_HIEU_UNG",
      statName: "Kháng Hiệu Ứng Xấu",
      baseVal: 12,
      isPercent: true,
      iconName: "Feather",
    },
    [EquipmentSlotType.QUAN_AN]: {
      statType: "EXP_PERCENT",
      statName: "Kinh Nghiệm Nhận (%)",
      baseVal: 10,
      isPercent: true,
      iconName: "Award",
    },
    [EquipmentSlotType.THU_CUOI]: {
      statType: "TOC_CHAY",
      statName: "Tốc Độ Cưỡi & Linh Lực",
      baseVal: 25,
      isPercent: true,
      iconName: "Compass",
    },
    [EquipmentSlotType.PHAP_BAO_1]: {
      statType: "SAT_THUONG",
      statName: "Uy Lực Pháp Bảo",
      baseVal: 40,
      isPercent: false,
      iconName: "Sparkles",
    },
    [EquipmentSlotType.PHAP_BAO_2]: {
      statType: "KHANG_TAT_CA",
      statName: "Hộ Thể Pháp Bảo",
      baseVal: 20,
      isPercent: false,
      iconName: "Shield",
    },
  };

// Pool dòng 3, 5 (thường)
const NORMAL_ATTRIBUTE_POOL: {
  type: AttributeType;
  name: string;
  min: number;
  max: number;
  isPercent: boolean;
}[] = [
  { type: "SUC_MANH", name: "Sức Mạnh", min: 5, max: 25, isPercent: false },
  { type: "THAN_PHAP", name: "Thân Pháp", min: 5, max: 25, isPercent: false },
  { type: "NOI_LUC", name: "Nội Lực", min: 5, max: 25, isPercent: false },
  { type: "HP_MAX", name: "Sinh Lực Tối Đa", min: 30, max: 150, isPercent: false },
  { type: "MP_MAX", name: "Chân Khí Tối Đa", min: 20, max: 100, isPercent: false },
  { type: "KHANG_KIM", name: "Kháng Kim", min: 8, max: 35, isPercent: false },
  { type: "KHANG_MOC", name: "Kháng Mộc", min: 8, max: 35, isPercent: false },
  { type: "KHANG_THUY", name: "Kháng Thủy", min: 8, max: 35, isPercent: false },
  { type: "KHANG_HOA", name: "Kháng Hỏa", min: 8, max: 35, isPercent: false },
  { type: "KHANG_THO", name: "Kháng Thổ", min: 8, max: 35, isPercent: false },
  { type: "CHI_MANG", name: "Tỷ Lệ Chí Mạng", min: 2, max: 8, isPercent: true },
  { type: "NE_TRANH", name: "Tỷ Lệ Né Tránh", min: 2, max: 8, isPercent: true },
  { type: "TOC_DANH", name: "Tốc Độ Đánh", min: 3, max: 10, isPercent: true },
  { type: "TOC_CHAY", name: "Tốc Độ Chạy", min: 3, max: 10, isPercent: true },
];

// Pool dòng 2, 4, 6 (ẩn / đặc biệt)
const SPECIAL_ATTRIBUTE_POOL: {
  type: AttributeType;
  name: string;
  min: number;
  max: number;
  isPercent: boolean;
}[] = [
  { type: "PERCENT_SAT_THUONG", name: "Tăng Sát Thương (%)", min: 3, max: 15, isPercent: true },
  { type: "PERCENT_GIAM_CD", name: "Giảm Hồi Chiêu (%)", min: 3, max: 12, isPercent: true },
  { type: "PERCENT_HUT_MAU", name: "Hút Máu (%)", min: 2, max: 8, isPercent: true },
  { type: "PERCENT_PHAN_ST", name: "Phản Sát Thương (%)", min: 3, max: 12, isPercent: true },
  { type: "PERCENT_EXP", name: "Tăng Kinh Nghiệm (%)", min: 5, max: 20, isPercent: true },
  { type: "PERCENT_VANG_ROI", name: "Tăng Vàng Rơi (%)", min: 8, max: 25, isPercent: true },
  { type: "PERCENT_XUYEN_GIAP", name: "Xuyên Giáp (%)", min: 4, max: 18, isPercent: true },
  { type: "PERCENT_MIEN_ST", name: "Miễn Sát Thương (%)", min: 3, max: 10, isPercent: true },
  { type: "SAT_THUONG_BANG", name: "Băng Sát (Làm Chậm)", min: 15, max: 80, isPercent: false },
  { type: "SAT_THUONG_DOC", name: "Độc Sát (Rút Máu)", min: 20, max: 100, isPercent: false },
  { type: "SAT_THUONG_HOA", name: "Hỏa Sát (Thiêu Đốt)", min: 25, max: 110, isPercent: false },
  { type: "SAT_THUONG_LOI", name: "Lôi Sát (Gây Choáng)", min: 20, max: 95, isPercent: false },
  { type: "HUT_NOI_LUC", name: "Hút Nội Lực (%)", min: 2, max: 8, isPercent: true },
  { type: "LAM_CHAM", name: "Làm Chậm Mục Tiêu (%)", min: 5, max: 25, isPercent: true },
  { type: "LAM_CHOANG", name: "Làm Choáng (%)", min: 3, max: 15, isPercent: true },
  { type: "BAT_LUI", name: "Tỷ Lệ Bật Lui (%)", min: 5, max: 20, isPercent: true },
  { type: "PHAN_DON_CAN_CHIEN", name: "Phản Đòn Cận Chiến (%)", min: 5, max: 18, isPercent: true },
  { type: "PHAN_DON_TAM_XA", name: "Phản Đòn Tầm Xa (%)", min: 4, max: 15, isPercent: true },
  { type: "THOI_GIAN_PHUC_HOI", name: "Thời Gian Phục Hồi (-%)", min: 5, max: 25, isPercent: true },
  { type: "GIAM_CHOANG", name: "Giảm Thời Gian Choáng (-%)", min: 10, max: 35, isPercent: true },
  { type: "MAY_MAN", name: "May Mắn Rơi Đồ", min: 5, max: 30, isPercent: false },
  {
    type: "THIRD_HIT_ELEMENTAL",
    name: "Đòn Thứ 3 Ngũ Hành (+% ST)",
    min: 45,
    max: 75,
    isPercent: true,
  },
  {
    type: "PARRY_COUNTER_SURGE",
    name: "Sau Phản Đòn (+% Bạo Kích 4s)",
    min: 25,
    max: 45,
    isPercent: true,
  },
  {
    type: "LOW_HP_BERSERK",
    name: "Huyết Chiến Dưới 40% HP (+% Công)",
    min: 20,
    max: 35,
    isPercent: true,
  },
];

export class EquipmentSystem {
  /**
   * Ngũ hành tương sinh: Kim -> Thủy -> Mộc -> Hỏa -> Thổ -> Kim
   */
  static getTuongSinhElement(element: ElementType): ElementType {
    switch (element) {
      case ElementType.KIM:
        return ElementType.THUY;
      case ElementType.MOC:
        return ElementType.HOA;
      case ElementType.THUY:
        return ElementType.MOC;
      case ElementType.HOA:
        return ElementType.THO;
      case ElementType.THO:
        return ElementType.KIM;
    }
  }

  /**
   * Ngũ hành tương khắc: Kim -> Mộc -> Thổ -> Thủy -> Hỏa -> Kim
   */
  static getTuongKhacElement(element: ElementType): ElementType {
    switch (element) {
      case ElementType.KIM:
        return ElementType.MOC;
      case ElementType.MOC:
        return ElementType.THO;
      case ElementType.THO:
        return ElementType.THUY;
      case ElementType.THUY:
        return ElementType.HOA;
      case ElementType.HOA:
        return ElementType.KIM;
    }
  }

  /**
   * Calculate random value based on tier ratios:
   * Thường (60%): Min -> Min + 50%*(Max-Min)
   * Tốt (30%): Min + 50%*(Max-Min) -> Min + 80%*(Max-Min)
   * Xuất sắc (10%): Exponential roll towards Max
   */
  static rollAttributeValue(
    min: number,
    max: number,
    xuatSacBonusRate: number = 0.1
  ): { value: number; tier: AttributeTier } {
    const rand = Math.random();
    const range = max - min;

    let tier: AttributeTier = "THUONG";
    let ratio = 0;

    if (rand < 0.6) {
      // Thường (60%)
      tier = "THUONG";
      ratio = Math.random() * 0.5; // 0% -> 50%
    } else if (rand < 0.6 + (0.4 - xuatSacBonusRate)) {
      // Tốt (30%)
      tier = "TOT";
      ratio = 0.5 + Math.random() * 0.3; // 50% -> 80%
    } else {
      // Xuất sắc (10% or higher)
      tier = "XUAT_SAC";
      // Exponential distribution in top 20%
      const expRoll = Math.pow(Math.random(), 2);
      ratio = 0.8 + expRoll * 0.2; // 80% -> 100%
    }

    const value = Math.max(1, Math.round(min + ratio * range));
    return { value, tier };
  }

  /**
   * Generate a random attribute for Line N
   */
  static generateRandomAttribute(
    lineId: number,
    isSpecialPool: boolean,
    xuatSacRate: number = 0.1
  ): EquipAttribute {
    const pool = isSpecialPool ? SPECIAL_ATTRIBUTE_POOL : NORMAL_ATTRIBUTE_POOL;
    const template = pool[Math.floor(Math.random() * pool.length)];

    const { value, tier } = this.rollAttributeValue(
      template.min,
      template.max,
      xuatSacRate
    );

    const isHidden = lineId === 2 || lineId === 4 || lineId === 6;

    return new EquipAttribute({
      id: lineId,
      statType: template.type,
      statName: template.name,
      statValue: value,
      label: `Dòng ${lineId}${isHidden ? " (Ẩn)" : ""}: ${template.name} +${value}${
        template.isPercent ? "%" : ""
      }`,
      isHidden,
      isActivated: !isHidden,
      tier,
      isPercent: template.isPercent,
    });
  }

  /**
   * Generates a full Equipment item with 6 lines according to spec
   */
  static generateEquipmentItem(
    name: string,
    slot: EquipmentSlotType,
    rarity: Rarity,
    element: ElementType,
    itemLevel: number = 1
  ): Equipment {
    const mainConfig = SLOT_MAIN_STAT_MAP[slot];

    // Determine Xuất sắc bonus rate based on Rarity
    let xuatSacRate = 0.02; // White (2%)
    if (rarity === Rarity.PHU_TRAM) xuatSacRate = 0.01;
    else if (rarity === Rarity.TOT) xuatSacRate = 0.05; // Green (5%)
    else if (rarity === Rarity.HIEM) xuatSacRate = 0.1; // Purple (10%)
    else if (rarity === Rarity.HUYEN_THOAI) xuatSacRate = 0.18; // Orange (18%)
    else if (rarity === Rarity.THAN_THOAI) xuatSacRate = 0.28; // Mythic Red/Gold (28%)

    // Scale main line 1 by item level & rarity multiplier
    let rarityMult = 1.0;
    if (rarity === Rarity.PHU_TRAM) rarityMult = 0.85;
    else if (rarity === Rarity.TOT) rarityMult = 1.25;
    else if (rarity === Rarity.HIEM) rarityMult = 1.6;
    else if (rarity === Rarity.HUYEN_THOAI) rarityMult = 2.2;
    else if (rarity === Rarity.THAN_THOAI) rarityMult = 3.1;

    const line1Value = Math.round(
      mainConfig.baseVal * (1 + itemLevel * 0.1) * rarityMult
    );

    const line1 = new EquipAttribute({
      id: 1,
      statType: mainConfig.statType,
      statName: mainConfig.statName,
      statValue: line1Value,
      label: `Dòng 1: ${mainConfig.statName} +${line1Value}${
        mainConfig.isPercent ? "%" : ""
      }`,
      isHidden: false,
      isActivated: true,
      tier:
        rarity === Rarity.HUYEN_THOAI || rarity === Rarity.THAN_THOAI
          ? "XUAT_SAC"
          : rarity === Rarity.PHU_TRAM
          ? "THUONG"
          : "TOT",
      isPercent: mainConfig.isPercent,
    });

    const lines: EquipAttribute[] = [line1];

    // Special case: Slot 13 (Thú cưỡi) has only 3 lines (1,3,5), no hidden lines
    if (slot === EquipmentSlotType.THU_CUOI) {
      lines.push(
        this.generateRandomAttribute(3, false, xuatSacRate),
        this.generateRandomAttribute(5, false, xuatSacRate)
      );
    } else {
      // Standard 6-line structure based on rarity
      // Trắng / Phù Trầm: Line 1, 2 (2 ẩn)
      // Xanh: Line 1, 2, 3, 4 (2, 4 ẩn)
      // Tím: Line 1..5 (2, 4 ẩn)
      // Cam / Thần Thoại: Line 1..6 (2, 4, 6 ẩn)

      // Line 2 (Hidden Special)
      lines.push(this.generateRandomAttribute(2, true, xuatSacRate));

      if (
        rarity === Rarity.TOT ||
        rarity === Rarity.HIEM ||
        rarity === Rarity.HUYEN_THOAI ||
        rarity === Rarity.THAN_THOAI
      ) {
        lines.push(
          this.generateRandomAttribute(3, false, xuatSacRate), // Line 3 (Visible)
          this.generateRandomAttribute(4, true, xuatSacRate) // Line 4 (Hidden)
        );
      }

      if (
        rarity === Rarity.HIEM ||
        rarity === Rarity.HUYEN_THOAI ||
        rarity === Rarity.THAN_THOAI
      ) {
        lines.push(this.generateRandomAttribute(5, false, xuatSacRate)); // Line 5 (Visible)
      }

      if (rarity === Rarity.HUYEN_THOAI || rarity === Rarity.THAN_THOAI) {
        // Line 6 (Hidden Powerful Special)
        const line6 = this.generateRandomAttribute(
          6,
          true,
          rarity === Rarity.THAN_THOAI ? 0.55 : 0.3
        );
        if (rarity === Rarity.THAN_THOAI) {
          line6.tier = "XUAT_SAC";
          line6.statValue = Math.round(line6.statValue * 1.25);
          line6.label = `Dòng 6 (Ẩn): ${line6.statName} +${line6.statValue}${
            line6.isPercent ? "%" : ""
          }`;
          line6.specialTag = "Thần Thoại Tuyệt Thế";
        } else {
          line6.specialTag = "Linh Lực Chí Tôn";
        }
        lines.push(line6);
      }
    }

    return new Equipment({
      id: `eq_${slot}_${Date.now()}_${Math.floor(Math.random() * 100000)}_${Math.random().toString(36).substring(2, 7)}`,
      name,
      slot,
      rarity,
      element,
      level: 0,
      itemLevel,
      lines,
      atk: mainConfig.statType === "SAT_THUONG" ? line1Value : 0,
      def: mainConfig.statType === "PHONG_THU" ? line1Value : 0,
      hp: mainConfig.statType === "HP_MAX" ? line1Value : 0,
      crit: mainConfig.statType === "CHI_MANG" ? line1Value / 100 : 0,
      description: `Trang bị hệ ${element} chứa linh khí tự nhiên. Khi khoác lên người sẽ tích tụ điểm Ngũ Hành.`,
      iconName: mainConfig.iconName,
    });
  }

  /**
   * Recalculates activation of hidden lines 2, 4, 6 based on total element scores
   */
  static checkElementalActivation(
    item: Equipment,
    totalElementPoints: Record<ElementType, number>
  ): { line2Activated: boolean; line4Activated: boolean; line6Activated: boolean } {
    const mainEl = item.element;
    const mainPoints = totalElementPoints[mainEl] || 0;

    const synEl = this.getTuongSinhElement(mainEl);
    const synPoints = totalElementPoints[synEl] || 0;

    const counterEl = this.getTuongKhacElement(mainEl);
    const counterPoints = totalElementPoints[counterEl] || 0;

    // Dòng 2: Chính hành >= 20
    const line2Activated = mainPoints >= 20;

    // Dòng 4: Hành tương sinh >= 30
    const line4Activated = synPoints >= 30;

    // Dòng 6: Hành tương khắc >= 40 OR (Chính >= 35 AND Tương Sinh >= 35)
    const line6Activated =
      counterPoints >= 40 || (mainPoints >= 35 && synPoints >= 35);

    // Apply activation state to lines array
    item.lines.forEach((line) => {
      if (line.id === 2) line.isActivated = line2Activated;
      if (line.id === 4) line.isActivated = line4Activated;
      if (line.id === 6) line.isActivated = line6Activated;
    });

    return { line2Activated, line4Activated, line6Activated };
  }

  /**
   * Calculate total elemental points from all equipped items (+10 base per item, plus lines/enhancements)
   */
  static calculateTotalElementPoints(
    equippedItemsMap: Partial<Record<EquipmentSlotType, Equipment | null>>
  ): Record<ElementType, number> {
    const totals: Record<ElementType, number> = {
      [ElementType.KIM]: 0,
      [ElementType.MOC]: 0,
      [ElementType.THUY]: 0,
      [ElementType.HOA]: 0,
      [ElementType.THO]: 0,
    };

    Object.values(equippedItemsMap).forEach((item) => {
      if (item) {
        // Base item element points (+10 base + 2 per enhance level)
        const pts = item.getElementPoints();
        totals[item.element] = (totals[item.element] || 0) + pts;
      }
    });

    return totals;
  }

  /**
   * Checks multi-item set bonus (3/5/7 items of same element)
   */
  static checkSetBonus(
    equippedItemsMap: Partial<Record<EquipmentSlotType, Equipment | null>>
  ): { countByElement: Record<ElementType, number>; setDescriptions: string[] } {
    const countByElement: Record<ElementType, number> = {
      [ElementType.KIM]: 0,
      [ElementType.MOC]: 0,
      [ElementType.THUY]: 0,
      [ElementType.HOA]: 0,
      [ElementType.THO]: 0,
    };

    Object.values(equippedItemsMap).forEach((item) => {
      if (item) {
        countByElement[item.element] = (countByElement[item.element] || 0) + 1;
      }
    });

    const setDescriptions: string[] = [];

    (Object.keys(countByElement) as ElementType[]).forEach((el) => {
      const count = countByElement[el];
      if (count >= 3) {
        setDescriptions.push(`Set 3 món Hệ ${el}: +10% Chí Mạng & +15 Điểm Hành ${el}`);
      }
      if (count >= 5) {
        setDescriptions.push(`Set 5 món Hệ ${el}: +15% Sát Thương & Kháng Hiệu Ứng`);
      }
      if (count >= 7) {
        setDescriptions.push(`Set 7 món Chí Tôn Hệ ${el}: +25% Công / Thủ & Hồi 3% HP/s`);
      }
    });

    return { countByElement, setDescriptions };
  }

  /**
   * Aggregates active build-defining affixes from equipped items
   */
  static getBuildAffixBonuses(
    equippedItems: { lines?: { statType?: string; statValue?: number; isHidden?: boolean; isActivated?: boolean }[] }[]
  ): {
    thirdHitElementalPct: number;
    parryCounterCritPct: number;
    lowHpBerserkAtkPct: number;
  } {
    let thirdHitElementalPct = 0;
    let parryCounterCritPct = 0;
    let lowHpBerserkAtkPct = 0;

    for (const item of equippedItems) {
      if (!item?.lines) continue;
      for (const line of item.lines) {
        if (line.isHidden && !line.isActivated) continue;
        const val = Number(line.statValue) || 0;
        if (line.statType === "THIRD_HIT_ELEMENTAL") thirdHitElementalPct += val;
        if (line.statType === "PARRY_COUNTER_SURGE") parryCounterCritPct += val;
        if (line.statType === "LOW_HP_BERSERK") lowHpBerserkAtkPct += val;
      }
    }

    return {
      thirdHitElementalPct,
      parryCounterCritPct,
      lowHpBerserkAtkPct,
    };
  }
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, Item } from "../types";

export interface ElementalTierBonus {
  pieceCount: number;
  tierName: string;
  statMultiplier: number; // e.g. 1.08 (+8%), 1.18 (+18%), 1.30 (+30%), 1.50 (+50%)
  atkBonusPct: number;
  defBonusPct: number;
  hpBonusPct: number;
  critBonusPct: number;
  auraName: string;
  auraDesc: string;
  auraColor: string;
  glowClass: string;
  borderClass: string;
  badgeBg: string;
  particleColor: string;
}

export interface ElementalResonanceInfo {
  element: ElementType;
  elementName: string;
  symbol: string;
  color: string;
  equippedCount: number;
  activeTier: ElementalTierBonus | null;
  nextTier: ElementalTierBonus | null;
  allTiers: ElementalTierBonus[];
}

export const ELEMENT_RESONANCE_CONFIG: Record<
  ElementType,
  {
    name: string;
    symbol: string;
    color: string;
    themeText: string;
    themeBg: string;
    themeBorder: string;
    particleColor: string;
    auraTitle: string;
    tiers: {
      count: number;
      tierName: string;
      multiplier: number;
      atkBonus: number;
      defBonus: number;
      hpBonus: number;
      critBonus: number;
      auraName: string;
      auraDesc: string;
    }[];
  }
> = {
  [ElementType.KIM]: {
    name: "Kim Linh Tinh Phách",
    symbol: "⚔️",
    color: "#f59e0b",
    themeText: "text-amber-400",
    themeBg: "bg-amber-950/40",
    themeBorder: "border-amber-500/40",
    particleColor: "rgba(245, 158, 11, 0.7)",
    auraTitle: "Bạch Hổ Kiếm Khí Quang",
    tiers: [
      {
        count: 2,
        tierName: "Kim Khí Sơ Phát",
        multiplier: 1.08,
        atkBonus: 0.08,
        defBonus: 0.04,
        hpBonus: 0.02,
        critBonus: 0.03,
        auraName: "Kim Mang Hộ Thể",
        auraDesc: "Toát ra tia kiếm khí hoàng kim nhạt, tăng 8% Sát thương và 3% Chí mạng.",
      },
      {
        count: 4,
        tierName: "Bạch Hổ Quy Nhất",
        multiplier: 1.18,
        atkBonus: 0.18,
        defBonus: 0.10,
        hpBonus: 0.06,
        critBonus: 0.07,
        auraName: "Kiếm Cương Bạch Hổ",
        auraDesc: "Tạo vòng kiếm cương xoay quanh thân thể, tăng 18% Sát thương và 7% Chí mạng.",
      },
      {
        count: 6,
        tierName: "Thiên Kiếm Xuất Thế",
        multiplier: 1.30,
        atkBonus: 0.30,
        defBonus: 0.18,
        hpBonus: 0.12,
        critBonus: 0.12,
        auraName: "Vạn Kiếm Triều Tông",
        auraDesc: "Kiếm trận lơ lửng sau lưng, tăng 30% Sát thương toàn phần và 12% Chí mạng.",
      },
      {
        count: 8,
        tierName: "Thái Hư Kim Thần",
        multiplier: 1.50,
        atkBonus: 0.50,
        defBonus: 0.30,
        hpBonus: 0.25,
        critBonus: 0.20,
        auraName: "Vô Thượng Thần Kiếm Thể",
        auraDesc: "Hào quang hoàng kim chói lọi, tăng 50% Sát thương và 20% Chí mạng tuyệt đối.",
      },
    ],
  },
  [ElementType.MOC]: {
    name: "Mộc Linh Sinh Mệnh",
    symbol: "🌿",
    color: "#10b981",
    themeText: "text-emerald-400",
    themeBg: "bg-emerald-950/40",
    themeBorder: "border-emerald-500/40",
    particleColor: "rgba(16, 185, 129, 0.7)",
    auraTitle: "Thanh Long Sinh Tức",
    tiers: [
      {
        count: 2,
        tierName: "Linh Mầm Hồi Sinh",
        multiplier: 1.08,
        atkBonus: 0.03,
        defBonus: 0.05,
        hpBonus: 0.12,
        critBonus: 0.02,
        auraName: "Mộc Linh Tức Hộ Thể",
        auraDesc: "Sinh cơ dồi dào chảy khắp kinh mạch, tăng 12% Khí Huyết và hồi phục tự nhiên.",
      },
      {
        count: 4,
        tierName: "Thanh Mộc Thần Thụ",
        multiplier: 1.18,
        atkBonus: 0.08,
        defBonus: 0.12,
        hpBonus: 0.24,
        critBonus: 0.04,
        auraName: "Thanh Long Mộc Tráo",
        auraDesc: "Lớp mộc thuẫn xanh ngọc bích bảo vệ ngũ tạng, tăng 24% HP và 12% Phòng ngự.",
      },
      {
        count: 6,
        tierName: "Cổ Thụ Bất Tử",
        multiplier: 1.30,
        atkBonus: 0.15,
        defBonus: 0.22,
        hpBonus: 0.40,
        critBonus: 0.06,
        auraName: "Bất Diệt Tiên Mộc",
        auraDesc: "Dây leo tiên mộc bao quanh hộ thể, tăng 40% HP tối đa và 22% Phòng ngự.",
      },
      {
        count: 8,
        tierName: "Thái Cổ Sinh Linh Thần",
        multiplier: 1.50,
        atkBonus: 0.25,
        defBonus: 0.35,
        hpBonus: 0.65,
        critBonus: 0.10,
        auraName: "Vĩnh Hằng Mộc Thần Linh",
        auraDesc: "Thần mộc thanh quang bao phủ vạn trượng, tăng 65% HP và 35% Phòng ngự.",
      },
    ],
  },
  [ElementType.THUY]: {
    name: "Thủy Linh Hạo Hãn",
    symbol: "💧",
    color: "#06b6d4",
    themeText: "text-cyan-400",
    themeBg: "bg-cyan-950/40",
    themeBorder: "border-cyan-500/40",
    particleColor: "rgba(6, 182, 212, 0.7)",
    auraTitle: "Huyền Vũ Hàn Băng Quang",
    tiers: [
      {
        count: 2,
        tierName: "Lãnh Thủy Triều Dương",
        multiplier: 1.08,
        atkBonus: 0.05,
        defBonus: 0.06,
        hpBonus: 0.06,
        critBonus: 0.04,
        auraName: "Băng Tinh Tán Khí",
        auraDesc: "Sương mù băng tuyết tỏa ra nhẹ nhàng, tăng 8% Sát thương và 6% HP/DEF.",
      },
      {
        count: 4,
        tierName: "Huyền Băng Bách Kiếp",
        multiplier: 1.18,
        atkBonus: 0.12,
        defBonus: 0.15,
        hpBonus: 0.14,
        critBonus: 0.08,
        auraName: "Huyền Vũ Băng Thuẫn",
        auraDesc: "Lớp băng lam ngọc bích che chắn kinh mạch, tăng 18% chỉ số tổng thể.",
      },
      {
        count: 6,
        tierName: "Cửu U Băng Phách",
        multiplier: 1.30,
        atkBonus: 0.22,
        defBonus: 0.25,
        hpBonus: 0.22,
        critBonus: 0.14,
        auraName: "Cực Hàn Băng Ngục",
        auraDesc: "Băng hoa bay lượn quanh chân nhân, tăng 30% sát thương và kháng giảm sát thương.",
      },
      {
        count: 8,
        tierName: "Thái Hư U Thủy Đế",
        multiplier: 1.50,
        atkBonus: 0.38,
        defBonus: 0.42,
        hpBonus: 0.35,
        critBonus: 0.22,
        auraName: "Hải Thần U Lam Băng Thể",
        auraDesc: "Vòng xoáy biển hàn băng vĩnh cửu, tăng 50% chỉ số công thủ toàn diện.",
      },
    ],
  },
  [ElementType.HOA]: {
    name: "Hỏa Linh Phần Thiên",
    symbol: "🔥",
    color: "#f43f5e",
    themeText: "text-rose-400",
    themeBg: "bg-rose-950/40",
    themeBorder: "border-rose-500/40",
    particleColor: "rgba(244, 63, 94, 0.7)",
    auraTitle: "Chu Tước Viêm Hỏa Quang",
    tiers: [
      {
        count: 2,
        tierName: "Hỏa Diễm Sơ Khởi",
        multiplier: 1.08,
        atkBonus: 0.10,
        defBonus: 0.02,
        hpBonus: 0.02,
        critBonus: 0.05,
        auraName: "Viêm Hỏa Hộ Vệ",
        auraDesc: "Đốm lửa đỏ rực bốc cháy quanh vũ khí, tăng 10% Sát thương và 5% Chí mạng.",
      },
      {
        count: 4,
        tierName: "Chu Tước Niết Bàn",
        multiplier: 1.18,
        atkBonus: 0.22,
        defBonus: 0.06,
        hpBonus: 0.05,
        critBonus: 0.10,
        auraName: "Chu Tước Liệt Diễm",
        auraDesc: "Cánh lửa Chu Tước tung bay sau lưng, tăng 22% Sát thương và 10% Chí mạng.",
      },
      {
        count: 6,
        tierName: "Tam Muội Chân Hỏa",
        multiplier: 1.30,
        atkBonus: 0.36,
        defBonus: 0.12,
        hpBonus: 0.10,
        critBonus: 0.18,
        auraName: "Bát Quái Luyện Lôi Hỏa",
        auraDesc: "Lửa thần Tam Muội thiêu rụi hư không, tăng 36% Sát thương và 18% Chí mạng.",
      },
      {
        count: 8,
        tierName: "Thần Hỏa Phần Thiên Đế",
        multiplier: 1.50,
        atkBonus: 0.60,
        defBonus: 0.20,
        hpBonus: 0.18,
        critBonus: 0.28,
        auraName: "Phần Thiên Viêm Đế Thể",
        auraDesc: "Biển lửa hồng liên rực cháy thiêu rụi tà ma, tăng 60% Sát thương và 28% Chí mạng.",
      },
    ],
  },
  [ElementType.THO]: {
    name: "Thổ Linh Bất Động",
    symbol: "⛰️",
    color: "#f97316",
    themeText: "text-orange-400",
    themeBg: "bg-orange-950/40",
    themeBorder: "border-orange-500/40",
    particleColor: "rgba(249, 115, 22, 0.7)",
    auraTitle: "Kỳ Lân Thạch Bích Quang",
    tiers: [
      {
        count: 2,
        tierName: "Thạch Bích Kiên Cố",
        multiplier: 1.08,
        atkBonus: 0.04,
        defBonus: 0.12,
        hpBonus: 0.08,
        critBonus: 0.01,
        auraName: "Hoàng Thổ Hộ Khôi",
        auraDesc: "Lớp nham thạch bảo vệ toàn thân, tăng 12% Giáp phòng ngự và 8% Khí Huyết.",
      },
      {
        count: 4,
        tierName: "Kỳ Lân Trấn Địa",
        multiplier: 1.18,
        atkBonus: 0.08,
        defBonus: 0.26,
        hpBonus: 0.16,
        critBonus: 0.03,
        auraName: "Kỳ Lân Địa Thuẫn",
        auraDesc: "Bức tường đất vững chắc như bàn thạch, tăng 26% Giáp và 16% HP.",
      },
      {
        count: 6,
        tierName: "Thái Sơn Bất Động",
        multiplier: 1.30,
        atkBonus: 0.16,
        defBonus: 0.42,
        hpBonus: 0.26,
        critBonus: 0.05,
        auraName: "Địa Mạch Kim Thân",
        auraDesc: "Hấp thụ lực lượng địa mạch ngàn dặm, tăng 42% Giáp và 26% HP.",
      },
      {
        count: 8,
        tierName: "Thái Cổ Hoàng Thổ Tôn",
        multiplier: 1.50,
        atkBonus: 0.28,
        defBonus: 0.65,
        hpBonus: 0.45,
        critBonus: 0.08,
        auraName: "Bất Hoại Hoàng Kim Nham Thể",
        auraDesc: "Kim thân bất toái trấn áp cửu châu, tăng 65% Giáp và 45% HP.",
      },
    ],
  },
};

/**
 * Calculate Elemental Resonance from equipped items
 * Can optionally accept playerElement for element-specific resonance query
 */
export function calculateElementalResonance(
  equippedItems: Item[],
  playerElement?: ElementType
): {
  resList: ElementalResonanceInfo[];
  dominantResonance: ElementalResonanceInfo | null;
  totalResonanceMultiplier: number;
  totalAtkMultiplier: number;
  totalDefMultiplier: number;
  totalHpMultiplier: number;
  totalCritBonus: number;
  // Compatibility fields for legacy screens
  matchingCount: number;
  bonusTitle: string;
  bonusDesc: string;
  atkBonusPct: number;
  defBonusPct: number;
  hpBonusPct: number;
  critBonusPct: number;
  mpBonusPct: number;
  critDmgBonusPct: number;
  damageRedPct: number;
} {
  // Count items per element
  const countMap: Record<ElementType, number> = {
    [ElementType.KIM]: 0,
    [ElementType.MOC]: 0,
    [ElementType.THUY]: 0,
    [ElementType.HOA]: 0,
    [ElementType.THO]: 0,
  };

  equippedItems.forEach((item) => {
    if (item && item.element && countMap[item.element] !== undefined) {
      countMap[item.element]++;
    }
  });

  const allElements: ElementType[] = [
    ElementType.KIM,
    ElementType.MOC,
    ElementType.THUY,
    ElementType.HOA,
    ElementType.THO,
  ];

  let totalResonanceMultiplier = 1.0;
  let totalAtkMultiplier = 1.0;
  let totalDefMultiplier = 1.0;
  let totalHpMultiplier = 1.0;
  let totalCritBonus = 0;

  const resList: ElementalResonanceInfo[] = allElements.map((el) => {
    const count = countMap[el];
    const cfg = ELEMENT_RESONANCE_CONFIG[el];

    // Build all tiers
    const tiers: ElementalTierBonus[] = cfg.tiers.map((t) => {
      let glowClass = "shadow-amber-500/20";
      let borderClass = "border-amber-500/30";
      let badgeBg = "bg-amber-950/50 text-amber-300";

      if (el === ElementType.MOC) {
        glowClass = "shadow-emerald-500/20";
        borderClass = "border-emerald-500/30";
        badgeBg = "bg-emerald-950/50 text-emerald-300";
      } else if (el === ElementType.THUY) {
        glowClass = "shadow-cyan-500/20";
        borderClass = "border-cyan-500/30";
        badgeBg = "bg-cyan-950/50 text-cyan-300";
      } else if (el === ElementType.HOA) {
        glowClass = "shadow-rose-500/20";
        borderClass = "border-rose-500/30";
        badgeBg = "bg-rose-950/50 text-rose-300";
      } else if (el === ElementType.THO) {
        glowClass = "shadow-orange-500/20";
        borderClass = "border-orange-500/30";
        badgeBg = "bg-orange-950/50 text-orange-300";
      }

      return {
        pieceCount: t.count,
        tierName: t.tierName,
        statMultiplier: t.multiplier,
        atkBonusPct: t.atkBonus,
        defBonusPct: t.defBonus,
        hpBonusPct: t.hpBonus,
        critBonusPct: t.critBonus,
        auraName: t.auraName,
        auraDesc: t.auraDesc,
        auraColor: cfg.color,
        glowClass,
        borderClass,
        badgeBg,
        particleColor: cfg.particleColor,
      };
    });

    // Find highest active tier
    let activeTier: ElementalTierBonus | null = null;
    let nextTier: ElementalTierBonus | null = tiers[0];

    for (let i = 0; i < tiers.length; i++) {
      if (count >= tiers[i].pieceCount) {
        activeTier = tiers[i];
        nextTier = tiers[i + 1] || null;
      } else {
        if (!nextTier || nextTier.pieceCount <= (activeTier?.pieceCount || 0)) {
          nextTier = tiers[i];
        }
        break;
      }
    }

    if (activeTier) {
      totalResonanceMultiplier += activeTier.statMultiplier - 1;
      totalAtkMultiplier += activeTier.atkBonusPct;
      totalDefMultiplier += activeTier.defBonusPct;
      totalHpMultiplier += activeTier.hpBonusPct;
      totalCritBonus += activeTier.critBonusPct;
    }

    return {
      element: el,
      elementName: cfg.name,
      symbol: cfg.symbol,
      color: cfg.color,
      equippedCount: count,
      activeTier,
      nextTier,
      allTiers: tiers,
    };
  });

  // Find dominant resonance (highest active tier pieces or highest count)
  let dominantResonance: ElementalResonanceInfo | null = null;
  let maxCount = 0;

  for (const r of resList) {
    if (r.equippedCount > maxCount) {
      maxCount = r.equippedCount;
      dominantResonance = r;
    }
  }

  if (dominantResonance && dominantResonance.equippedCount === 0) {
    dominantResonance = null;
  }

  // Calculate target element compatibility stats for HeaderStatusPanel & CharacterStatsScreen
  const targetElement = playerElement || dominantResonance?.element || ElementType.KIM;
  const targetRes = resList.find((r) => r.element === targetElement) || resList[0];
  const matchingCount = targetRes.equippedCount;
  const activeTier = targetRes.activeTier;

  const bonusTitle = activeTier
    ? `Cộng Hưởng Ngũ Hành: ${activeTier.auraName}`
    : "Chưa Kích Hoạt Cộng Hưởng Ngũ Hành";
  const bonusDesc = activeTier
    ? activeTier.auraDesc
    : `Mặc đồng bộ 2 món trở lên hệ ${targetRes.elementName} để kích hoạt Hào Quang và bội số thuộc tính!`;

  const atkBonusPct = totalAtkMultiplier - 1;
  const defBonusPct = totalDefMultiplier - 1;
  const hpBonusPct = totalHpMultiplier - 1;
  const critBonusPct = totalCritBonus;
  const mpBonusPct = Math.round(hpBonusPct * 0.5 * 100) / 100;
  const critDmgBonusPct = Math.round(critBonusPct * 1.5 * 100) / 100;
  const damageRedPct = Math.round(defBonusPct * 0.5 * 100) / 100;

  return {
    resList,
    dominantResonance,
    totalResonanceMultiplier: Math.round(totalResonanceMultiplier * 100) / 100,
    totalAtkMultiplier: Math.round(totalAtkMultiplier * 100) / 100,
    totalDefMultiplier: Math.round(totalDefMultiplier * 100) / 100,
    totalHpMultiplier: Math.round(totalHpMultiplier * 100) / 100,
    totalCritBonus: Math.round(totalCritBonus * 100) / 100,
    matchingCount,
    bonusTitle,
    bonusDesc,
    atkBonusPct,
    defBonusPct,
    hpBonusPct,
    critBonusPct,
    mpBonusPct,
    critDmgBonusPct,
    damageRedPct,
  };
}

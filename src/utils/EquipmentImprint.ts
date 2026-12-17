/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, Item, ItemImprint } from "../types";

export interface ImprintCatalogEntry extends ItemImprint {
  stoneCost: number;
  goldCost: number;
  badgeColor: string;
}

export const IMPRINT_CATALOG: ImprintCatalogEntry[] = [
  {
    id: "imp_phan_thien",
    name: "Ấn Phần Thiên",
    element: ElementType.HOA,
    statType: "PENETRATION",
    value: 12,
    secondaryType: "FIRE_DMG",
    secondaryValue: 35,
    icon: "🔥",
    desc: "+12% Xuyên Giáp & +35 Hỏa Sát Thiêu Đốt",
    stoneCost: 8,
    goldCost: 450,
    badgeColor: "text-rose-300 border-rose-500/40 bg-rose-950/50",
  },
  {
    id: "imp_huyet_sat",
    name: "Ấn Huyết Sát",
    element: ElementType.MOC,
    statType: "LIFESTEAL",
    value: 6,
    secondaryType: "MP_STEAL",
    secondaryValue: 4,
    icon: "🩸",
    desc: "+6% Hút Sinh Lực & +4% Hút Nội Lực mỗi đòn",
    stoneCost: 8,
    goldCost: 450,
    badgeColor: "text-emerald-300 border-emerald-500/40 bg-emerald-950/50",
  },
  {
    id: "imp_loi_dinh",
    name: "Ấn Lôi Đình",
    element: ElementType.KIM,
    statType: "CRIT_DMG",
    value: 25,
    secondaryType: "CD_REDUCE",
    secondaryValue: 7,
    icon: "⚡",
    desc: "+25% Sát Thương Bạo Kích & -7% Thời Gian Hồi Chiêu",
    stoneCost: 10,
    goldCost: 600,
    badgeColor: "text-amber-300 border-amber-500/40 bg-amber-950/50",
  },
  {
    id: "imp_tram_vuong",
    name: "Ấn Trảm Vương",
    element: ElementType.THUY,
    statType: "BOSS_SLAYER",
    value: 16,
    secondaryType: "CD_REDUCE",
    secondaryValue: 5,
    icon: "🗡️",
    desc: "+16% Sát Thương lên Boss & Quái Tinh Anh, -5% Hồi Chiêu",
    stoneCost: 12,
    goldCost: 750,
    badgeColor: "text-cyan-300 border-cyan-500/40 bg-cyan-950/50",
  },
  {
    id: "imp_kim_cang",
    name: "Ấn Kim Cang",
    element: ElementType.THO,
    statType: "IRON_WALL",
    value: 10,
    secondaryType: "DAMAGE_REDUCE",
    secondaryValue: 8,
    icon: "🛡️",
    desc: "+10% Kháng Tất Cả & +8% Miễn Giảm Sát Thương",
    stoneCost: 8,
    goldCost: 450,
    badgeColor: "text-orange-300 border-orange-500/40 bg-orange-950/50",
  },
];

export interface AggregatedImprintStats {
  penetrationPct: number;
  lifestealPct: number;
  mpStealPct: number;
  critDmgPct: number;
  cdReducePct: number;
  bossSlayerPct: number;
  allResistPct: number;
  damageReducePct: number;
  fireDmg: number;
  imprintCount: number;
}

export function aggregateEquipmentImprints(items: Item[]): AggregatedImprintStats {
  const result: AggregatedImprintStats = {
    penetrationPct: 0,
    lifestealPct: 0,
    mpStealPct: 0,
    critDmgPct: 0,
    cdReducePct: 0,
    bossSlayerPct: 0,
    allResistPct: 0,
    damageReducePct: 0,
    fireDmg: 0,
    imprintCount: 0,
  };

  for (const item of items) {
    if (!item || !item.imprint) continue;
    const imp = item.imprint;
    result.imprintCount += 1;

    switch (imp.statType) {
      case "PENETRATION":
        result.penetrationPct += Number(imp.value) || 0;
        break;
      case "LIFESTEAL":
        result.lifestealPct += Number(imp.value) || 0;
        break;
      case "CRIT_DMG":
        result.critDmgPct += Number(imp.value) || 0;
        break;
      case "BOSS_SLAYER":
        result.bossSlayerPct += Number(imp.value) || 0;
        break;
      case "IRON_WALL":
        result.allResistPct += Number(imp.value) || 0;
        break;
    }

    if (imp.secondaryType && imp.secondaryValue) {
      const secVal = Number(imp.secondaryValue) || 0;
      if (imp.secondaryType === "FIRE_DMG") result.fireDmg += secVal;
      else if (imp.secondaryType === "MP_STEAL") result.mpStealPct += secVal;
      else if (imp.secondaryType === "CD_REDUCE") result.cdReducePct += secVal;
      else if (imp.secondaryType === "DAMAGE_REDUCE") result.damageReducePct += secVal;
    }
  }

  return result;
}

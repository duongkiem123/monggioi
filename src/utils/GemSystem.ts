/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, Item } from "../types";

export interface SocketedGem {
  id: string;
  gemType: "KIM_CUONG" | "THANH_MOC" | "BANG_TAM" | "XICH_DIEM" | "HAU_THO";
  name: string;
  element: ElementType;
  tier: number; // 1 to 5
  icon: string;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  critPctBonus: number;
  specialStatLabel: string;
  specialStatType: "PENETRATION" | "LIFESTEAL" | "CD_REDUCE" | "CRIT_DMG" | "DAMAGE_REDUCE";
  specialStatValue: number;
}

export interface GemCatalogEntry {
  gemType: SocketedGem["gemType"];
  baseName: string;
  element: ElementType;
  icon: string;
  badgeColor: string;
  specialStatType: SocketedGem["specialStatType"];
  specialLabel: string;
  summary: string;
  // Base values at Tier 1 (multiplied by tier scaling)
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  baseCritPct: number;
  baseSpecialValue: number;
}

export const GEM_CATALOG: GemCatalogEntry[] = [
  {
    gemType: "KIM_CUONG",
    baseName: "Kim Cương Kiếm Ngọc",
    element: ElementType.KIM,
    icon: "💠",
    badgeColor: "text-amber-300 border-amber-500/40 bg-amber-950/50",
    specialStatType: "PENETRATION",
    specialLabel: "Xuyên Giáp",
    summary: "Tăng mạnh Công Kích & Xuyên Giáp, khắc chế Boss giáp dày.",
    baseAtk: 35,
    baseDef: 5,
    baseHp: 60,
    baseCritPct: 1.5,
    baseSpecialValue: 4,
  },
  {
    gemType: "THANH_MOC",
    baseName: "Thanh Mộc Trường Sinh Ngọc",
    element: ElementType.MOC,
    icon: "💚",
    badgeColor: "text-emerald-300 border-emerald-500/40 bg-emerald-950/50",
    specialStatType: "LIFESTEAL",
    specialLabel: "Hút Sinh Lực",
    summary: "Tăng Sinh Lực tối đa & Hút Máu bền bỉ khi giao tranh.",
    baseAtk: 10,
    baseDef: 12,
    baseHp: 220,
    baseCritPct: 0.5,
    baseSpecialValue: 2,
  },
  {
    gemType: "BANG_TAM",
    baseName: "Băng Tâm Linh Ngọc",
    element: ElementType.THUY,
    icon: "💎",
    badgeColor: "text-cyan-300 border-cyan-500/40 bg-cyan-950/50",
    specialStatType: "CD_REDUCE",
    specialLabel: "Giảm Hồi Chiêu",
    summary: "Tăng tỷ lệ Bạo Kích & Giảm thời gian hồi chiêu kỹ năng.",
    baseAtk: 22,
    baseDef: 8,
    baseHp: 100,
    baseCritPct: 3.0,
    baseSpecialValue: 3,
  },
  {
    gemType: "XICH_DIEM",
    baseName: "Xích Diễm Cuồng Ngọc",
    element: ElementType.HOA,
    icon: "♦️",
    badgeColor: "text-rose-300 border-rose-500/40 bg-rose-950/50",
    specialStatType: "CRIT_DMG",
    specialLabel: "Sát Thương Bạo Kích",
    summary: "Bùng nổ Công Kích & Sát Thương Bạo Kích chí mạng.",
    baseAtk: 42,
    baseDef: 4,
    baseHp: 70,
    baseCritPct: 2.0,
    baseSpecialValue: 10,
  },
  {
    gemType: "HAU_THO",
    baseName: "Hậu Thổ Bàn Thạch Ngọc",
    element: ElementType.THO,
    icon: "🔶",
    badgeColor: "text-orange-300 border-orange-500/40 bg-orange-950/50",
    specialStatType: "DAMAGE_REDUCE",
    specialLabel: "Miễn Sát Thương",
    summary: "Gia cố Phòng Thủ vững chắc & Miễn Sát Thương gánh chịu.",
    baseAtk: 12,
    baseDef: 32,
    baseHp: 180,
    baseCritPct: 0.5,
    baseSpecialValue: 3,
  },
];

export const MAX_GEM_TIER = 5;

const TIER_NAMES: Record<number, string> = {
  1: "Phẩm I",
  2: "Phẩm II",
  3: "Phẩm III",
  4: "Phẩm IV",
  5: "Cực Phẩm V",
};

export function getGemSocketCost(targetTier: number): { stones: number; gold: number } {
  const safeTier = Math.max(1, Math.min(MAX_GEM_TIER, targetTier));
  return {
    stones: safeTier * 6,
    gold: safeTier * 450,
  };
}

export function buildSocketedGem(
  gemType: SocketedGem["gemType"],
  tier: number = 1
): SocketedGem {
  const safeTier = Math.max(1, Math.min(MAX_GEM_TIER, Math.floor(tier)));
  const entry = GEM_CATALOG.find((g) => g.gemType === gemType) || GEM_CATALOG[0];
  const scale = 1 + (safeTier - 1) * 0.65;

  return {
    id: `gem_${gemType.toLowerCase()}_t${safeTier}`,
    gemType: entry.gemType,
    name: `${entry.baseName} (${TIER_NAMES[safeTier] || `Phẩm ${safeTier}`})`,
    element: entry.element,
    tier: safeTier,
    icon: entry.icon,
    atkBonus: Math.round(entry.baseAtk * scale),
    defBonus: Math.round(entry.baseDef * scale),
    hpBonus: Math.round(entry.baseHp * scale),
    critPctBonus: Number((entry.baseCritPct * (1 + (safeTier - 1) * 0.45)).toFixed(1)),
    specialStatLabel: entry.specialLabel,
    specialStatType: entry.specialStatType,
    specialStatValue: Math.round(entry.baseSpecialValue * (1 + (safeTier - 1) * 0.5)),
  };
}

export interface AggregatedGemStats {
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  critPctBonus: number;
  penetrationPct: number;
  lifestealPct: number;
  cdReducePct: number;
  critDmgPct: number;
  damageReducePct: number;
  socketedCount: number;
}

export function aggregateEquipmentGems(items: Item[]): AggregatedGemStats {
  const res: AggregatedGemStats = {
    atkBonus: 0,
    defBonus: 0,
    hpBonus: 0,
    critPctBonus: 0,
    penetrationPct: 0,
    lifestealPct: 0,
    cdReducePct: 0,
    critDmgPct: 0,
    damageReducePct: 0,
    socketedCount: 0,
  };

  for (const item of items) {
    const gem = item?.socketedGem;
    if (!gem) continue;
    res.socketedCount += 1;
    res.atkBonus += Number(gem.atkBonus || 0);
    res.defBonus += Number(gem.defBonus || 0);
    res.hpBonus += Number(gem.hpBonus || 0);
    res.critPctBonus += Number(gem.critPctBonus || 0);

    switch (gem.specialStatType) {
      case "PENETRATION":
        res.penetrationPct += Number(gem.specialStatValue || 0);
        break;
      case "LIFESTEAL":
        res.lifestealPct += Number(gem.specialStatValue || 0);
        break;
      case "CD_REDUCE":
        res.cdReducePct += Number(gem.specialStatValue || 0);
        break;
      case "CRIT_DMG":
        res.critDmgPct += Number(gem.specialStatValue || 0);
        break;
      case "DAMAGE_REDUCE":
        res.damageReducePct += Number(gem.specialStatValue || 0);
        break;
    }
  }

  return res;
}

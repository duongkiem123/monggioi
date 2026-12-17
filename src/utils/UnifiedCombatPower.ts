/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Item, PlayerStats, ElementType } from "../types";
import { playerProfileManager } from "./playerProfile";
import { playerLevelManager } from "../models/PlayerLevelManager";
import { meridianSystem } from "../models/MeridianSystem";
import { danDienSystem } from "../models/DanDienSystem";
import { evaluateNamedSetBonuses } from "./EquipmentCatalog";
import { achievementManager } from "../models/AchievementSystem";
import { setBonusManager } from "../models/SetBonusManager";
import { aggregateEquipmentImprints } from "./EquipmentImprint";
import { aggregateEquipmentGems } from "./GemSystem";
import { companionManager } from "../models/CompanionSystem";
import { bossJournalManager } from "./BossJournalManager";

export interface ComputedPlayerPower {
  totalAtk: number;
  totalDef: number;
  totalHp: number;
  totalMp: number;
  totalCrit: number;
  combatPower: number;
}

/**
 * Unified calculation formula for Player Stats and Combat Power (Lực Chiến).
 * Guarantees 100% consistency across HeaderStatusPanel, CharacterEquipmentSystem,
 * and LeaderboardScreen.
 */
export function calculateUnifiedCombatPower(
  playerStats: PlayerStats,
  equippedItems?: Item[],
  playerElement?: ElementType
): ComputedPlayerPower {
  let eqList: Item[] = [];
  if (Array.isArray(equippedItems)) {
    eqList = equippedItems;
  } else {
    try {
      const pData = playerProfileManager.getData();
      if (pData && pData.equippedItems) {
        eqList = Object.values(pData.equippedItems).filter(Boolean) as Item[];
      }
    } catch {
      eqList = [];
    }
  }

  const baseAtk = Number(playerStats.baseAtk || 20);
  const baseDef = Number(playerStats.baseDef || 10);
  const baseHp = Number(playerStats.maxHp || playerStats.hp || 100);
  const baseMp = Number(playerStats.maxMp || playerStats.mp || 50);
  const baseCritPct = Number(playerStats.baseCrit || 0.05) * 100;

  // Cong Phap / Skill mastery bonus
  const congPhapAtk = (Number(playerStats.congPhapLevels?.atk) || 0) * 10;
  const congPhapDef = (Number(playerStats.congPhapLevels?.def) || 0) * 8;
  const congPhapHp = (Number(playerStats.congPhapLevels?.hp) || 0) * 50;

  // Equipment Bonuses
  let eqAtk = 0;
  let eqDef = 0;
  let eqHp = 0;
  let eqCritPct = 0;

  eqList.forEach((item) => {
    if (!item) return;
    const lvl = Number(item.level || 0);
    const iAtk = Number(item.atk || 0);
    const iDef = Number(item.def || 0);
    const iHp = Number(item.hp || 0);
    const iCrit = Number(item.crit || 0);

    eqAtk += iAtk + Math.round(lvl * iAtk * 0.15) + lvl * 5;
    eqDef += iDef + Math.round(lvl * iDef * 0.15) + lvl * 3;
    eqHp += iHp + Math.round(lvl * iHp * 0.15) + lvl * 20;
    eqCritPct += iCrit * 100 + lvl * 1.0;
  });

  // Potential Stats bonus from PlayerLevelManager (Sức Mạnh, Thân Pháp, Sinh Khí, Nội Lực)
  let potentialAtk = 0;
  let potentialDef = 0;
  let potentialHp = 0;
  let potentialMp = 0;
  try {
    const attrs = playerLevelManager.attributes;
    if (attrs) {
      potentialAtk = Math.round((attrs.sucManh || 10) * 2.8 + (attrs.noiLuc || 10) * 1.5);
      potentialDef = Math.round((attrs.sinhKhi || 10) * 1.2 + (attrs.thanPhap || 10) * 0.8);
      potentialHp = Math.round((attrs.sinhKhi || 10) * 25);
      potentialMp = Math.round((attrs.noiLuc || 10) * 18);
    }
  } catch {
    // fallback if uninitialized
  }

  // Meridian & Dan Dien Bonuses
  let merAtk = 0;
  let merDef = 0;
  let merHp = 0;
  let merCrit = 0;
  try {
    const mer = meridianSystem.getTotalMeridianStats();
    merAtk = (mer?.totalAtk || 0) + (mer?.bonusStr || 0) * 2.5 + (mer?.bonusInt || 0) * 1.5;
    merDef = (mer?.totalDef || 0) + (mer?.bonusAgi || 0) * 1.2;
    merHp = (mer?.totalHp || 0) + (mer?.bonusVit || 0) * 20;
    merCrit = (mer?.totalCrit || 0);
  } catch {
    // fallback
  }

  let ddMp = 0;
  try {
    ddMp = danDienSystem.getCurrentLevelInfo()?.maxMpBonus || 0;
  } catch {
    // fallback
  }

  const namedSets = evaluateNamedSetBonuses(eqList);
  const sectSetBonuses = setBonusManager.calculateActiveSetBonuses(eqList);
  const imprintStats = aggregateEquipmentImprints(eqList);
  const gemStats = aggregateEquipmentGems(eqList);
  const companionSynergy = companionManager.getPartySynergyBonuses();
  const bossMastery = bossJournalManager.getMasteryBonuses();
  const achMultipliers = achievementManager.getActiveBuffMultipliers();

  const rawAtk = baseAtk + congPhapAtk + eqAtk + potentialAtk + merAtk + gemStats.atkBonus + companionSynergy.atkBonus;
  const rawDef = baseDef + congPhapDef + eqDef + potentialDef + merDef + gemStats.defBonus + companionSynergy.defBonus;
  const rawHp = baseHp + congPhapHp + eqHp + potentialHp + merHp + namedSets.flatHp + gemStats.hpBonus + companionSynergy.hpBonus;
  const rawMp = baseMp + potentialMp + ddMp;

  const bossStatMult = 1 + bossMastery.allStatBonusPct / 100;
  const atkMult = (1 + namedSets.atkBonusPct + sectSetBonuses.totalAtkPercent / 100) * achMultipliers.atkMultiplier * bossStatMult;
  const defMult = (1 + namedSets.defBonusPct + sectSetBonuses.totalDefPercent / 100) * achMultipliers.defMultiplier * bossStatMult;
  const hpMult = (1 + namedSets.hpBonusPct + sectSetBonuses.totalHpPercent / 100) * achMultipliers.hpMultiplier * bossStatMult;

  const totalAtk = Math.max(1, Math.round(rawAtk * atkMult));
  const totalDef = Math.max(0, Math.round(rawDef * defMult));
  const totalHp = Math.max(10, Math.round(rawHp * hpMult));
  const totalMp = Math.max(5, Math.round(rawMp * (1 + namedSets.mpBonusPct)));
  const totalCrit = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        (baseCritPct +
          eqCritPct +
          merCrit +
          gemStats.critPctBonus +
          companionSynergy.critBonusPct +
          namedSets.critBonusPct +
          sectSetBonuses.totalCritPercent +
          achMultipliers.critBonusPct) *
          10
      ) / 10
    )
  );

  // Unified Combat Power (Lực Chiến)
  const lvlWeight = Number(playerStats.level || 0) * 150;
  const setBonusWeight = Math.round(
    (namedSets.khangTatCa + imprintStats.allResistPct) * 12 +
      (namedSets.hutMauPct + imprintStats.lifestealPct + gemStats.lifestealPct) * 40 +
      (namedSets.xuyenGiapPct + sectSetBonuses.totalPenetrationPercent + imprintStats.penetrationPct + gemStats.penetrationPct) * 35 +
      (namedSets.mienSatThuongPct + imprintStats.damageReducePct + gemStats.damageReducePct) * 50 +
      (namedSets.cdReducePct + sectSetBonuses.totalCdReducePercent + imprintStats.cdReducePct + gemStats.cdReducePct) * 25 +
      (namedSets.critDmgPct + imprintStats.critDmgPct + gemStats.critDmgPct) * 12 +
      (namedSets.bossDmgPct + imprintStats.bossSlayerPct + bossMastery.bossDmgBonusPct) * 20 +
      (namedSets.fireDmg + namedSets.iceDmg + namedSets.poisonDmg + namedSets.thunderDmg) * 2 +
      namedSets.activeKeystones.length * 450
  );
  const combatPower = Math.round(totalAtk * 3.5 + totalDef * 2.8 + totalHp * 0.5 + totalCrit * 15 + lvlWeight + setBonusWeight);

  return {
    totalAtk,
    totalDef,
    totalHp,
    totalMp,
    totalCrit,
    combatPower
  };
}

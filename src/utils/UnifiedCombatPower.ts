/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Item, PlayerStats, ElementType, SectName } from "../types";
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
import { calculateTalentBonuses } from "./freeTalentsSystem";
import { SectSkillSystem } from "./SectSkillSystem";
import {
  playerStoryState,
  getDaoTamAlignment,
  DaoTamAlignmentInfo,
} from "./playerStoryState";

export interface PowerSourceBreakdownItem {
  label: string;
  flatAtk: number;
  flatDef: number;
  flatHp: number;
  note?: string;
}

export interface ComputedPlayerPowerBreakdown {
  ruleText: string;
  sources: PowerSourceBreakdownItem[];
  rawAtk: number;
  rawDef: number;
  rawHp: number;
  atkMult: number;
  defMult: number;
  hpMult: number;
  daoTamScore: number;
  daoTamAlignment: DaoTamAlignmentInfo;
}

export interface ComputedPlayerPower {
  totalAtk: number;
  totalDef: number;
  totalHp: number;
  totalMp: number;
  totalCrit: number;
  combatPower: number;
  breakdown: ComputedPlayerPowerBreakdown;
}

/**
 * Unified calculation formula for Player Stats and Combat Power (Lực Chiến).
 * Guarantees 100% consistency across HeaderStatusPanel, CharacterStatsScreen,
 * CharacterEquipmentSystem, and LeaderboardScreen.
 */
export function calculateUnifiedCombatPower(
  playerStats: PlayerStats,
  equippedItems?: Item[],
  _playerElement?: ElementType
): ComputedPlayerPower {
  let eqList: Item[] = [];
  let sectName: SectName | undefined;
  try {
    const pData = playerProfileManager.getData();
    sectName = pData?.monPhai;
    if (Array.isArray(equippedItems)) {
      eqList = equippedItems;
    } else if (pData && pData.equippedItems) {
      eqList = Object.values(pData.equippedItems).filter(Boolean) as Item[];
    }
  } catch {
    eqList = Array.isArray(equippedItems) ? equippedItems : [];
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
    merAtk = Math.round((mer?.totalAtk || 0) + (mer?.bonusStr || 0) * 2.5 + (mer?.bonusInt || 0) * 1.5);
    merDef = Math.round((mer?.totalDef || 0) + (mer?.bonusAgi || 0) * 1.2);
    merHp = Math.round((mer?.totalHp || 0) + (mer?.bonusVit || 0) * 20);
    merCrit = mer?.totalCrit || 0;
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
  const talentBonuses = calculateTalentBonuses(playerStats.selectedTalents);
  const sectTreeBonuses = SectSkillSystem.getActiveTreeBonuses(sectName);
  const storySnapshot = playerStoryState.getState();
  const daoTamScore = storySnapshot.daoTam;
  const daoTamAlignment = getDaoTamAlignment(daoTamScore);

  const rawAtk =
    baseAtk +
    congPhapAtk +
    eqAtk +
    potentialAtk +
    merAtk +
    gemStats.atkBonus +
    companionSynergy.atkBonus;
  const rawDef =
    baseDef +
    congPhapDef +
    eqDef +
    potentialDef +
    merDef +
    gemStats.defBonus +
    companionSynergy.defBonus +
    talentBonuses.defBonus;
  const rawHp =
    baseHp +
    congPhapHp +
    eqHp +
    potentialHp +
    merHp +
    namedSets.flatHp +
    gemStats.hpBonus +
    companionSynergy.hpBonus;
  const rawMp = baseMp + potentialMp + ddMp;

  const bossStatMult = 1 + bossMastery.allStatBonusPct / 100;
  const atkMult =
    (1 +
      namedSets.atkBonusPct +
      sectSetBonuses.totalAtkPercent / 100 +
      talentBonuses.totalAtkBonusPercent / 100 +
      sectTreeBonuses.atkPct / 100 +
      daoTamAlignment.atkBonusPct / 100) *
    achMultipliers.atkMultiplier *
    bossStatMult;

  const defMult =
    (1 +
      namedSets.defBonusPct +
      sectSetBonuses.totalDefPercent / 100 +
      sectTreeBonuses.defPct / 100 +
      daoTamAlignment.defBonusPct / 100) *
    achMultipliers.defMultiplier *
    bossStatMult;

  const hpMult =
    (1 +
      namedSets.hpBonusPct +
      sectSetBonuses.totalHpPercent / 100 +
      talentBonuses.maxHpBonusPercent / 100 +
      sectTreeBonuses.hpPct / 100) *
    achMultipliers.hpMultiplier *
    bossStatMult;

  const totalAtk = Math.max(1, Math.round(rawAtk * Math.max(0.5, atkMult)));
  const totalDef = Math.max(0, Math.round(rawDef * Math.max(0.5, defMult)));
  const totalHp = Math.max(10, Math.round(rawHp * Math.max(0.5, hpMult)));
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
          achMultipliers.critBonusPct +
          talentBonuses.critRateBonus +
          sectTreeBonuses.critPct +
          daoTamAlignment.critBonusPct) *
          10
      ) / 10
    )
  );

  // Unified Combat Power (Lực Chiến)
  const lvlWeight = Number(playerStats.level || 0) * 150;
  const setBonusWeight = Math.round(
    (namedSets.khangTatCa + imprintStats.allResistPct) * 12 +
      (namedSets.hutMauPct +
        imprintStats.lifestealPct +
        gemStats.lifestealPct +
        talentBonuses.lifestealPercent +
        sectTreeBonuses.lifestealPct) *
        40 +
      (namedSets.xuyenGiapPct +
        sectSetBonuses.totalPenetrationPercent +
        imprintStats.penetrationPct +
        gemStats.penetrationPct) *
        35 +
      (namedSets.mienSatThuongPct + imprintStats.damageReducePct + gemStats.damageReducePct) * 50 +
      (namedSets.cdReducePct +
        sectSetBonuses.totalCdReducePercent +
        imprintStats.cdReducePct +
        gemStats.cdReducePct +
        talentBonuses.cooldownReductionPercent +
        sectTreeBonuses.cdReducePct) *
        25 +
      (namedSets.critDmgPct +
        imprintStats.critDmgPct +
        gemStats.critDmgPct +
        talentBonuses.critDmgBonus +
        sectTreeBonuses.critDmgPct) *
        12 +
      (namedSets.bossDmgPct + imprintStats.bossSlayerPct + bossMastery.bossDmgBonusPct) * 20 +
      (namedSets.fireDmg + namedSets.iceDmg + namedSets.poisonDmg + namedSets.thunderDmg) * 2 +
      namedSets.activeKeystones.length * 450
  );
  const combatPower = Math.round(
    totalAtk * 3.5 + totalDef * 2.8 + totalHp * 0.5 + totalCrit * 15 + lvlWeight + setBonusWeight
  );

  const sources: PowerSourceBreakdownItem[] = [
    { label: "Căn Cơ & Công Pháp", flatAtk: baseAtk + congPhapAtk, flatDef: baseDef + congPhapDef, flatHp: baseHp + congPhapHp },
    { label: "Trang Bị & Cường Hóa", flatAtk: eqAtk, flatDef: eqDef, flatHp: eqHp + namedSets.flatHp },
    { label: "Điểm Tiềm Năng", flatAtk: potentialAtk, flatDef: potentialDef, flatHp: potentialHp },
    { label: "Kinh Mạch & Đan Điền", flatAtk: merAtk, flatDef: merDef, flatHp: merHp },
    { label: "Bảo Ngọc & Đồng Hành", flatAtk: gemStats.atkBonus + companionSynergy.atkBonus, flatDef: gemStats.defBonus + companionSynergy.defBonus, flatHp: gemStats.hpBonus + companionSynergy.hpBonus },
    {
      label: "Thiên Phú, Nhánh Môn Phái & Đạo Tâm",
      flatAtk: 0,
      flatDef: talentBonuses.defBonus,
      flatHp: 0,
      note: `+${talentBonuses.totalAtkBonusPercent + sectTreeBonuses.atkPct + daoTamAlignment.atkBonusPct}% ATK · +${talentBonuses.maxHpBonusPercent + sectTreeBonuses.hpPct}% HP · ${daoTamAlignment.label}`,
    },
  ];

  return {
    totalAtk,
    totalDef,
    totalHp,
    totalMp,
    totalCrit,
    combatPower,
    breakdown: {
      ruleText:
        "Chỉ Số Thực = (Tổng Chỉ Số Cộng Gốc) × (1 + Tổng % Hệ Số Nhân từ Bộ Trang Bị, Thiên Phú, Nhánh Môn Phái & Đạo Tâm)",
      sources,
      rawAtk,
      rawDef,
      rawHp,
      atkMult: Number(atkMult.toFixed(2)),
      defMult: Number(defMult.toFixed(2)),
      hpMult: Number(hpMult.toFixed(2)),
      daoTamScore,
      daoTamAlignment,
    },
  };
}

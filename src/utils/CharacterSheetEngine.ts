/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, Item, PlayerStats } from "../types";
import { playerProfileManager } from "./playerProfile";
import { playerLevelManager } from "../models/PlayerLevelManager";
import { meridianSystem } from "../models/MeridianSystem";
import { danDienSystem } from "../models/DanDienSystem";
import { getSectBuff } from "./SectBuffs";
import { calculateElementalResonance } from "./ElementalResonance";
import { evaluateNamedSetBonuses, ActiveNamedSetSummary, ActiveNamedSetKeystone } from "./EquipmentCatalog";
import { EquipmentSystem } from "./EquipmentSystem";
import { achievementManager } from "../models/AchievementSystem";
import { setBonusManager } from "../models/SetBonusManager";
import { aggregateEquipmentImprints } from "./EquipmentImprint";
import { aggregateEquipmentGems } from "./GemSystem";
import { companionManager } from "../models/CompanionSystem";
import { bossJournalManager } from "./BossJournalManager";

export interface PotentialStats {
  sucManh: number;
  thanPhap: number;
  sinhKhi: number;
  noiLuc: number;
  baseSucManh: number;
  baseThanPhap: number;
  baseSinhKhi: number;
  baseNoiLuc: number;
  bonusSucManh: number;
  bonusThanPhap: number;
  bonusSinhKhi: number;
  bonusNoiLuc: number;
  unassignedPoints: number;
  totalAllocated: number;
}

export interface GeneralStats {
  hp: { current: number; max: number };
  mp: { current: number; max: number };
  stamina: { current: number; max: number };
  ngoaiCong: { min: number; max: number; base: number };
  noiCong: { min: number; max: number; base: number };
  doChinhXac: number; // Attack Rating / Accuracy
  accuracyPct: number; // Tỷ lệ đánh trúng ước tính (~85-95%)
  neTranh: number; // Defense Rating / Evasion
  dodgePct: number; // Tỷ lệ né tránh %
  tocDoDanh: number; // Attack speed %
  tocDoXuatChieu: number; // Cast speed %
  tocDoDiChuyen: number; // Move speed %
  thoiGianPhucHoi: number; // FHR %
  fhrMs: number; // FHR in milliseconds
}

export interface ElementalResists {
  khangKim: number;
  khangMoc: number;
  khangThuy: number;
  khangHoa: number;
  khangTho: number;
  khangTatCa: number;
  maxResistCap: number; // 75% standard, up to 85% with high tier gear
}

export interface SpecialEquipmentOptions {
  satThuongVatLyFlat: number;
  satThuongVatLyPct: number;
  satThuongBang: { damage: number; durationSec: number };
  satThuongDoc: { damage: number; durationSec: number };
  satThuongHoa: { damage: number; durationSec: number };
  satThuongLoi: { damage: number; durationSec: number };
  hutSinhLucPct: number;
  hutNoiLucPct: number;
  lamChamPct: number;
  lamChoang: { percent: number; durationSec: number };
  batLuiPct: number;
  dinhThanPct: number;
  phanDonCanChienPct: number;
  phanDonTamXaPct: number;
  giamThoiGianPhucHoiPct: number;
  giamThoiGianChoangPct: number;
  mayMan: number;
  xuyenGiapPct: number;
  mienSatThuongPct: number;
  satThuongBaoKichPct?: number;
  satThuongBossPct?: number;
}

export interface CompleteCharacterSheet {
  potential: PotentialStats;
  general: GeneralStats;
  resists: ElementalResists;
  specialOptions: SpecialEquipmentOptions;
  activeSets: ActiveNamedSetSummary[];
  activeKeystones: ActiveNamedSetKeystone[];
  sectSetDescriptions: string[];
  achievementBonuses: {
    claimedCount: number;
    totalCount: number;
    equippedTitle: string | null;
    atkBonusPct: number;
    defBonusPct: number;
    hpBonusPct: number;
    critBonusPct: number;
    goldBonusPct: number;
  };
  combatPower: number;
  equippedItemCount: number;
  sectBuffDesc: string;
  companionSynergy: {
    partyCount: number;
    atkBonus: number;
    defBonus: number;
    hpBonus: number;
    critBonusPct: number;
    activeNames: string[];
  };
  bossMastery: {
    defeatedUniqueBosses: number;
    totalBossKills: number;
    bossDmgBonusPct: number;
    allStatBonusPct: number;
    goldDropBonusPct: number;
  };
  socketedGemCount: number;
}

/**
 * Calculates complete 4-group Character Attributes (Bảng C) with full equipment,
 * potential distribution, sect buffs, and elemental resonance.
 */
export function calculateCharacterSheet(
  playerStats: PlayerStats,
  customEquippedItems?: Item[]
): CompleteCharacterSheet {
  const attrs = playerLevelManager.attributes;
  const level = Math.max(1, playerStats.level || playerLevelManager.level || 1);

  // 1. Gather all equipped items
  let eqList: Item[] = [];
  if (Array.isArray(customEquippedItems)) {
    eqList = customEquippedItems;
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

  // 2. Fetch Sect Buff, Resonance, Named Sets, Sect Set Bonuses & Achievement Bonuses
  const sectBuff = getSectBuff(playerProfileManager.getData().monPhai);
  const resonance = calculateElementalResonance(eqList, playerStats.element);
  const namedSets = evaluateNamedSetBonuses(eqList);
  const sectSets = setBonusManager.calculateActiveSetBonuses(eqList);
  const imprintStats = aggregateEquipmentImprints(eqList);
  const gemStats = aggregateEquipmentGems(eqList);
  const companionSynergy = companionManager.getPartySynergyBonuses();
  const bossMastery = bossJournalManager.getMasteryBonuses();
  const achMultipliers = achievementManager.getActiveBuffMultipliers();
  const achPermanent = achievementManager.getPermanentMilestoneSummary();

  // Compute total Ngũ Hành points (base playerStats.elementPoints + equipped item contributions)
  const totalElementPoints: Record<ElementType, number> = {
    [ElementType.KIM]: Number(playerStats.elementPoints?.[ElementType.KIM] || 0),
    [ElementType.MOC]: Number(playerStats.elementPoints?.[ElementType.MOC] || 0),
    [ElementType.THUY]: Number(playerStats.elementPoints?.[ElementType.THUY] || 0),
    [ElementType.HOA]: Number(playerStats.elementPoints?.[ElementType.HOA] || 0),
    [ElementType.THO]: Number(playerStats.elementPoints?.[ElementType.THO] || 0),
  };
  eqList.forEach((item) => {
    if (item && item.element) {
      totalElementPoints[item.element] =
        (totalElementPoints[item.element] || 0) + 10 + (Number(item.level || 0) * 2);
    }
  });

  // 3. Accumulate equipment raw stats & lines
  let eqAtk = gemStats.atkBonus + companionSynergy.atkBonus;
  let eqDef = gemStats.defBonus + companionSynergy.defBonus;
  let eqHp = (namedSets.flatHp || 0) + gemStats.hpBonus + companionSynergy.hpBonus;
  let eqMp = 0;
  let eqStamina = 0;
  let eqCrit = (namedSets.critBonusPct || 0) + sectSets.totalCritPercent + achMultipliers.critBonusPct + gemStats.critPctBonus + companionSynergy.critBonusPct;
  let eqAccuracy = 0;
  let eqEvasion = (namedSets.dodgePct || 0) + sectSets.totalDodgePercent;
  let eqAtkSpeed = 0;
  let eqCastSpeed = namedSets.castSpeedPct || 0;
  let eqMoveSpeed = 0;
  let eqFhr = 0;

  // Potential bonus from gear
  let bonusStr = 0;
  let bonusDex = 0;
  let bonusVit = 0;
  let bonusSpi = 0;

  // Resists from gear
  let eqKhangAll = (namedSets.khangTatCa || 0) + imprintStats.allResistPct;
  let eqKhangKim = 0;
  let eqKhangMoc = 0;
  let eqKhangThuy = 0;
  let eqKhangHoa = 0;
  let eqKhangTho = 0;

  // Special options from gear
  let satThuongVatLyFlat = 0;
  let satThuongVatLyPct = 0;
  let satThuongBangDmg = namedSets.iceDmg || 0;
  let satThuongDocDmg = namedSets.poisonDmg || 0;
  let satThuongHoaDmg = (namedSets.fireDmg || 0) + imprintStats.fireDmg;
  let satThuongLoiDmg = namedSets.thunderDmg || 0;
  let hutSinhLucPct = (namedSets.hutMauPct || 0) + imprintStats.lifestealPct + gemStats.lifestealPct;
  let hutNoiLucPct = imprintStats.mpStealPct;
  let lamChamPct = 0;
  let lamChoangPct = 0;
  let batLuiPct = 0;
  let dinhThanPct = 0;
  let phanDonCanChienPct = namedSets.phanDonPct || 0;
  let phanDonTamXaPct = 0;
  let giamThoiGianPhucHoiPct = (namedSets.cdReducePct || 0) + (sectSets.totalCdReducePercent || 0) + imprintStats.cdReducePct + gemStats.cdReducePct;
  let giamThoiGianChoangPct = 0;
  let mayMan = 0;
  let xuyenGiapPct = (namedSets.xuyenGiapPct || 0) + sectSets.totalPenetrationPercent + imprintStats.penetrationPct + gemStats.penetrationPct;
  let mienSatThuongPct = (namedSets.mienSatThuongPct || 0) + imprintStats.damageReducePct + gemStats.damageReducePct;

  eqList.forEach((item) => {
    if (!item) return;
    const itLvl = Number(item.level || 0);
    const iAtk = Number(item.atk || 0);
    const iDef = Number(item.def || 0);
    const iHp = Number(item.hp || 0);
    const iCrit = Number(item.crit || 0);

    // Enhancement scaling (heal integer crit if somehow > 1)
    const normalizedItemCrit = iCrit > 1 && iCrit <= 100 ? iCrit / 100 : iCrit;
    eqAtk += iAtk + Math.round(itLvl * iAtk * 0.15) + itLvl * 5;
    eqDef += iDef + Math.round(itLvl * iDef * 0.15) + itLvl * 3;
    eqHp += iHp + Math.round(itLvl * iHp * 0.15) + itLvl * 20;
    eqCrit += normalizedItemCrit * 100 + itLvl * 1.0;

    // Elemental thresholds for hidden lines of this item
    const mainEl = item.element || ElementType.KIM;
    const synEl = EquipmentSystem.getTuongSinhElement(mainEl);
    const counterEl = EquipmentSystem.getTuongKhacElement(mainEl);
    const mainPts = totalElementPoints[mainEl] || 0;
    const synPts = totalElementPoints[synEl] || 0;
    const counterPts = totalElementPoints[counterEl] || 0;

    // Scan lines for options
    if (Array.isArray(item.lines)) {
      item.lines.forEach((line, idx) => {
        let isActive = !line.isHidden || line.isActivated === true;
        if (line.isHidden) {
          if (line.id === 2 && mainPts >= 20) isActive = true;
          else if (line.id === 4 && synPts >= 30) isActive = true;
          else if (line.id === 6 && (counterPts >= 40 || (mainPts >= 35 && synPts >= 35))) isActive = true;
        }
        if (!isActive) return;

        const val = Number(line.statValue) || 0;
        const nameUpper = String(line.statName || "").toUpperCase();
        const labelUpper = String(line.label || "").toUpperCase();

        // Distinguish Reforge flat HP/MP/ATK lines BEFORE potential stats matching!
        if (
          nameUpper.includes("PERCENT_SAT_THUONG") ||
          nameUpper.includes("TĂNG SÁT THƯƠNG (%)") ||
          labelUpper.includes("TĂNG SÁT THƯƠNG (%)")
        ) {
          satThuongVatLyPct += val;
        } else if (
          nameUpper.includes("SÁT THƯƠNG NGOẠI") ||
          nameUpper.includes("SÁT THƯƠNG NỘI") ||
          (idx > 0 && (nameUpper.includes("SÁT THƯƠNG CÔNG") || nameUpper.includes("UY LỰC")))
        ) {
          satThuongVatLyFlat += val;
        } else if (
          nameUpper.includes("TĂNG MÁU") ||
          nameUpper.includes("HP_MAX") ||
          nameUpper.includes("HP TỐI ĐA") ||
          nameUpper.includes("SINH LỰC TỐI ĐA") ||
          (labelUpper.includes("HP") && idx > 0)
        ) {
          eqHp += val;
        } else if (
          nameUpper.includes("TĂNG MP") ||
          nameUpper.includes("MP_MAX") ||
          nameUpper.includes("CHÂN KHÍ TỐI ĐA") ||
          labelUpper.includes("MP")
        ) {
          eqMp += val;
        } else if (nameUpper.includes("GIẢM THỜI GIAN HỒI CHIÊU") || nameUpper.includes("GIẢM HỒI CHIÊU")) {
          giamThoiGianPhucHoiPct += val;
        } else if (nameUpper.includes("CHI_MANG") || nameUpper.includes("CHÍ MẠNG") || labelUpper.includes("CHÍ MẠNG")) {
          if (idx > 0) eqCrit += val;
        } else if (nameUpper.includes("SUC_MANH") || labelUpper.includes("SỨC MẠNH")) {
          bonusStr += val;
        } else if (nameUpper.includes("THAN_PHAP") || labelUpper.includes("THÂN PHÁP")) {
          bonusDex += val;
        } else if (nameUpper.includes("SINH_LUC") || nameUpper.includes("SINH_KHI") || labelUpper.includes("SINH KHÍ") || labelUpper.includes("SINH LỰC BỀN BỈ")) {
          bonusVit += val;
        } else if (nameUpper.includes("NOI_LUC") || nameUpper.includes("NOI_CONG") || labelUpper.includes("NỘI CÔNG THÂM HẬU") || nameUpper.includes("NỘI LỰC")) {
          if (!labelUpper.includes("HÚT") && !labelUpper.includes("TĂNG MP")) {
            bonusSpi += val;
          }
        } else if (nameUpper.includes("THE_LUC") || labelUpper.includes("THỂ LỰC")) {
          eqStamina += val;
        } else if (nameUpper.includes("TOC_DANH") || labelUpper.includes("TỐC ĐỘ ĐÁNH")) {
          eqAtkSpeed += val;
        } else if (nameUpper.includes("TOC_CHAY") || labelUpper.includes("TỐC ĐỘ CHẠY") || labelUpper.includes("TỐC ĐỘ DI CHUYỂN") || labelUpper.includes("TỐC ĐỘ CƯỠI")) {
          eqMoveSpeed += val;
        } else if (nameUpper.includes("NE_TRANH") || labelUpper.includes("NÉ TRÁNH")) {
          eqEvasion += val;
        } else if (nameUpper.includes("KHANG_TAT_CA") || labelUpper.includes("KHÁNG TẤT CẢ") || labelUpper.includes("KHÁNG NGŨ HÀNH")) {
          eqKhangAll += val;
        } else if (nameUpper.includes("KHANG_KIM") || labelUpper.includes("KHÁNG KIM")) {
          eqKhangKim += val;
        } else if (nameUpper.includes("KHANG_MOC") || labelUpper.includes("KHÁNG MỘC")) {
          eqKhangMoc += val;
        } else if (nameUpper.includes("KHANG_THUY") || labelUpper.includes("KHÁNG THỦY")) {
          eqKhangThuy += val;
        } else if (nameUpper.includes("KHANG_HOA") || labelUpper.includes("KHÁNG HỎA")) {
          eqKhangHoa += val;
        } else if (nameUpper.includes("KHANG_THO") || labelUpper.includes("KHÁNG THỔ")) {
          eqKhangTho += val;
        } else if (nameUpper.includes("HUT_MAU") || labelUpper.includes("HÚT MÁU") || labelUpper.includes("HÚT SINH LỰC")) {
          hutSinhLucPct += val;
        } else if (nameUpper.includes("HUT_NOI_LUC") || labelUpper.includes("HÚT NỘI LỰC") || labelUpper.includes("HÚT MANA")) {
          hutNoiLucPct += val;
        } else if (nameUpper.includes("BANG") || labelUpper.includes("BĂNG SÁT")) {
          satThuongBangDmg += val;
        } else if (nameUpper.includes("DOC") || labelUpper.includes("ĐỘC SÁT")) {
          satThuongDocDmg += val;
        } else if (nameUpper.includes("HOA") || labelUpper.includes("HỎA SÁT")) {
          satThuongHoaDmg += val;
        } else if (nameUpper.includes("LOI") || labelUpper.includes("LÔI SÁT")) {
          satThuongLoiDmg += val;
        } else if (nameUpper.includes("LAM_CHAM") || labelUpper.includes("LÀM CHẬM")) {
          lamChamPct += val;
        } else if (nameUpper.includes("CHOANG") || labelUpper.includes("CHOÁNG") || labelUpper.includes("LÀM CHOÁNG")) {
          lamChoangPct += val;
        } else if (nameUpper.includes("BAT_LUI") || labelUpper.includes("BẬT LUI")) {
          batLuiPct += val;
        } else if (nameUpper.includes("DINH_THAN") || labelUpper.includes("ĐỊNH THÂN")) {
          dinhThanPct += val;
        } else if (nameUpper.includes("PHAN_DON_CAN") || labelUpper.includes("PHẢN ĐÒN CẬN")) {
          phanDonCanChienPct += val;
        } else if (nameUpper.includes("PHAN_DON_XA") || labelUpper.includes("PHẢN ĐÒN TẦM XA")) {
          phanDonTamXaPct += val;
        } else if (nameUpper.includes("PHAN_ST") || labelUpper.includes("PHẢN SÁT THƯƠNG")) {
          phanDonCanChienPct += val;
          phanDonTamXaPct += Math.round(val * 0.7);
        } else if (nameUpper.includes("THOI_GIAN_PHUC_HOI") || labelUpper.includes("PHỤC HỒI")) {
          giamThoiGianPhucHoiPct += val;
          eqFhr += val;
        } else if (nameUpper.includes("GIAM_CHOANG") || labelUpper.includes("GIẢM CHOÁNG")) {
          giamThoiGianChoangPct += val;
        } else if (nameUpper.includes("MAY_MAN") || labelUpper.includes("MAY MẮN")) {
          mayMan += val;
        } else if (nameUpper.includes("XUYEN_GIAP") || labelUpper.includes("XUYÊN GIÁP")) {
          xuyenGiapPct += val;
        } else if (nameUpper.includes("MIEN_ST") || labelUpper.includes("MIỄN SÁT THƯƠNG")) {
          mienSatThuongPct += val;
        }
      });
    }
  });

  // Meridian & Dan Dien progression bonuses
  let meridianStats = { totalAtk: 0, totalHp: 0, totalDef: 0, totalCrit: 0, bonusStr: 0, bonusAgi: 0, bonusInt: 0, bonusVit: 0 };
  try {
    meridianStats = meridianSystem.getTotalMeridianStats();
  } catch (e) {
    console.error(e);
  }

  let danDienMpBonus = 0;
  try {
    danDienMpBonus = danDienSystem.getCurrentLevelInfo()?.maxMpBonus || 0;
  } catch (e) {
    console.error(e);
  }

  // Base Allocated Potential + Gear + Meridian Jades
  const baseSucManh = attrs.sucManh || 10;
  const baseThanPhap = attrs.thanPhap || 10;
  const baseSinhKhi = attrs.sinhLuc || 10;
  const baseNoiLuc = attrs.noiCong || 10;

  const totalBonusStr = bonusStr + (meridianStats.bonusStr || 0);
  const totalBonusDex = bonusDex + (meridianStats.bonusAgi || 0);
  const totalBonusVit = bonusVit + (meridianStats.bonusVit || 0);
  const totalBonusSpi = bonusSpi + (meridianStats.bonusInt || 0);

  const totalSucManh = baseSucManh + totalBonusStr;
  const totalThanPhap = baseThanPhap + totalBonusDex;
  const totalSinhKhi = baseSinhKhi + totalBonusVit;
  const totalNoiLuc = baseNoiLuc + totalBonusSpi;

  // Potential group object
  const potential: PotentialStats = {
    sucManh: totalSucManh,
    thanPhap: totalThanPhap,
    sinhKhi: totalSinhKhi,
    noiLuc: totalNoiLuc,
    baseSucManh,
    baseThanPhap,
    baseSinhKhi,
    baseNoiLuc,
    bonusSucManh: totalBonusStr,
    bonusThanPhap: totalBonusDex,
    bonusSinhKhi: totalBonusVit,
    bonusNoiLuc: totalBonusSpi,
    unassignedPoints: attrs.unassignedPoints,
    totalAllocated: (level - 1) * 5 + (playerLevelManager.rebirthCount * 40),
  };

  // Cong Phap levels
  const congPhapAtk = (Number(playerStats.congPhapLevels?.atk) || 0) * 12;
  const congPhapDef = (Number(playerStats.congPhapLevels?.def) || 0) * 8;
  const congPhapHp = (Number(playerStats.congPhapLevels?.hp) || 0) * 60;

  // 2. Group 2: Chỉ số Nhân vật tổng quan (Bảng C)
  // HP & MP calculations
  const totalMaxHp = Math.max(
    100,
    Math.round(
      ((playerStats.maxHp || 150) +
        totalSinhKhi * 20 +
        congPhapHp +
        eqHp +
        (meridianStats.totalHp || 0) +
        (playerStats.maxHp || 150) * (sectBuff.hpBonusPct || 0) +
        (playerStats.maxHp || 150) * (resonance.hpBonusPct || 0)) *
        (1 + (namedSets.hpBonusPct || 0) + sectSets.totalHpPercent / 100 + bossMastery.allStatBonusPct / 100) *
        achMultipliers.hpMultiplier
    )
  );
  const currentHp = Math.min(totalMaxHp, Math.max(0, playerStats.hp || totalMaxHp));

  const totalMaxMp = Math.max(
    50,
    Math.round(
      ((playerStats.maxMp || 60) +
        totalNoiLuc * 15 +
        eqMp +
        danDienMpBonus +
        (playerStats.maxMp || 60) * (resonance.mpBonusPct || 0)) *
        (1 + (namedSets.mpBonusPct || 0))
    )
  );
  const currentMp = Math.min(totalMaxMp, Math.max(0, playerStats.mp || totalMaxMp));

  // Stamina (Thể lực dùng khinh công, chạy nhanh, đòn thế lực)
  const totalMaxStamina = Math.round(
    300 + totalSinhKhi * 6 + totalThanPhap * 3 + eqStamina + level * 5
  );
  const currentStamina = totalMaxStamina;

  // Attack Damage: Ngoại Công vs Nội Công
  const basePlayerAtk = Number(playerStats.baseAtk || 25);
  const satThuongNgoaiCongBase = Math.round(
    totalSucManh * 2.5 + basePlayerAtk * 0.85 + eqAtk * 0.95 + congPhapAtk + (meridianStats.totalAtk || 0) + satThuongVatLyFlat
  );
  const satThuongNoiCongBase = Math.round(
    totalNoiLuc * 2.5 + basePlayerAtk * 0.75 + eqAtk * 0.85 + congPhapAtk * 1.1 + (meridianStats.totalAtk || 0) + satThuongVatLyFlat
  );

  const atkSectMult =
    (1 +
      (sectBuff.atkBonusPct || 0) +
      (resonance.atkBonusPct || 0) +
      (namedSets.atkBonusPct || 0) +
      sectSets.totalAtkPercent / 100 +
      bossMastery.allStatBonusPct / 100 +
      satThuongVatLyPct * 0.01) *
    achMultipliers.atkMultiplier;
  const ngoaiCongMin = Math.round(satThuongNgoaiCongBase * 0.9 * atkSectMult);
  const ngoaiCongMax = Math.round(satThuongNgoaiCongBase * 1.15 * atkSectMult);

  const noiCongMin = Math.round(satThuongNoiCongBase * 0.88 * atkSectMult);
  const noiCongMax = Math.round(satThuongNoiCongBase * 1.18 * atkSectMult);

  // Accuracy (Độ chính xác) & Evasion (Né tránh)
  const doChinhXac = Math.round(totalThanPhap * 4 + level * 12 + eqAccuracy + 200);
  const accuracyPct = Math.min(95, Math.max(50, Math.round(80 + (totalThanPhap / (level * 8 + 50)) * 15)));

  const neTranh = Math.round(
    (totalThanPhap * 2.2 + (playerStats.baseDef || 10) * 1.5 + congPhapDef + eqDef * 0.5 + (meridianStats.totalDef || 0) + eqEvasion + 100) *
      (1 + (namedSets.defBonusPct || 0) + sectSets.totalDefPercent / 100 + bossMastery.allStatBonusPct / 100) *
      achMultipliers.defMultiplier
  );
  const dodgePct = Math.min(50, Number((totalThanPhap * 0.18 + eqEvasion * 0.35).toFixed(1)));

  // Speed & FHR
  const tocDoDanh = 100 + Math.round(totalThanPhap * 0.15 + eqAtkSpeed);
  const tocDoXuatChieu = 100 + Math.round(totalNoiLuc * 0.12 + eqCastSpeed);
  const tocDoDiChuyen = 100 + Math.round(15 + totalThanPhap * 0.08 + eqMoveSpeed);

  const thoiGianPhucHoi = Math.min(75, Math.round(15 + totalThanPhap * 0.1 + eqFhr + giamThoiGianPhucHoiPct));
  const fhrMs = Math.max(80, Math.round(350 * (1 - thoiGianPhucHoi / 100)));

  const general: GeneralStats = {
    hp: { current: currentHp, max: totalMaxHp },
    mp: { current: currentMp, max: totalMaxMp },
    stamina: { current: currentStamina, max: totalMaxStamina },
    ngoaiCong: { min: ngoaiCongMin, max: ngoaiCongMax, base: Math.round(satThuongNgoaiCongBase * atkSectMult) },
    noiCong: { min: noiCongMin, max: noiCongMax, base: Math.round(satThuongNoiCongBase * atkSectMult) },
    doChinhXac,
    accuracyPct,
    neTranh,
    dodgePct,
    tocDoDanh,
    tocDoXuatChieu,
    tocDoDiChuyen,
    thoiGianPhucHoi,
    fhrMs,
  };

  // 3. Group 3: Kháng Tính Ngũ Hành (Phòng thủ)
  const baseResist = Math.min(25, Math.round(level * 0.25));
  const maxResistCap = 75 + (level >= 90 ? 5 : 0) + (eqKhangAll > 30 ? 5 : 0); // Max cap 75% -> 85%

  const khangTatCa = Math.min(maxResistCap, baseResist + eqKhangAll);
  const isKim = playerStats.element === ElementType.KIM;
  const isMoc = playerStats.element === ElementType.MOC;
  const isThuy = playerStats.element === ElementType.THUY;
  const isHoa = playerStats.element === ElementType.HOA;
  const isTho = playerStats.element === ElementType.THO;

  const khangKim = Math.min(maxResistCap, khangTatCa + eqKhangKim + (isKim ? 15 : 0));
  const khangMoc = Math.min(maxResistCap, khangTatCa + eqKhangMoc + (isMoc ? 15 : 0));
  const khangThuy = Math.min(maxResistCap, khangTatCa + eqKhangThuy + (isThuy ? 15 : 0));
  const khangHoa = Math.min(maxResistCap, khangTatCa + eqKhangHoa + (isHoa ? 15 : 0));
  const khangTho = Math.min(maxResistCap, khangTatCa + eqKhangTho + (isTho ? 15 : 0));

  const resists: ElementalResists = {
    khangKim,
    khangMoc,
    khangThuy,
    khangHoa,
    khangTho,
    khangTatCa,
    maxResistCap,
  };

  // 4. Group 4: Các thuộc tính đặc biệt trên trang bị (Option dòng ẩn/hiện)
  const specialOptions: SpecialEquipmentOptions = {
    satThuongVatLyFlat,
    satThuongVatLyPct,
    satThuongBang: { damage: satThuongBangDmg, durationSec: satThuongBangDmg > 0 ? 1.5 : 0 },
    satThuongDoc: { damage: satThuongDocDmg, durationSec: satThuongDocDmg > 0 ? 3.0 : 0 },
    satThuongHoa: { damage: satThuongHoaDmg, durationSec: satThuongHoaDmg > 0 ? 2.0 : 0 },
    satThuongLoi: { damage: satThuongLoiDmg, durationSec: satThuongLoiDmg > 0 ? 1.0 : 0 },
    hutSinhLucPct,
    hutNoiLucPct,
    lamChamPct,
    lamChoang: { percent: lamChoangPct, durationSec: lamChoangPct > 0 ? 1.0 : 0 },
    batLuiPct,
    dinhThanPct,
    phanDonCanChienPct,
    phanDonTamXaPct,
    giamThoiGianPhucHoiPct,
    giamThoiGianChoangPct,
    mayMan,
    xuyenGiapPct,
    mienSatThuongPct,
    satThuongBaoKichPct: (namedSets.critDmgPct || 0) + imprintStats.critDmgPct + gemStats.critDmgPct,
    satThuongBossPct: (namedSets.bossDmgPct || 0) + imprintStats.bossSlayerPct + bossMastery.bossDmgBonusPct,
  };

  // 5. Unified Combat Power (Lực Chiến)
  const combatPower = Math.round(
    general.ngoaiCong.base * 2.2 +
      general.noiCong.base * 2.0 +
      general.hp.max * 0.45 +
      general.mp.max * 0.25 +
      general.doChinhXac * 0.6 +
      general.neTranh * 0.8 +
      eqCrit * 35 +
      (resists.khangKim + resists.khangMoc + resists.khangThuy + resists.khangHoa + resists.khangTho) * 8 +
      (specialOptions.satThuongBang.damage + specialOptions.satThuongDoc.damage + specialOptions.satThuongHoa.damage + specialOptions.satThuongLoi.damage) * 2.5 +
      specialOptions.mayMan * 15 +
      (((namedSets.critDmgPct || 0) + imprintStats.critDmgPct + gemStats.critDmgPct) * 12 +
        ((namedSets.bossDmgPct || 0) + imprintStats.bossSlayerPct + bossMastery.bossDmgBonusPct) * 18 +
        (imprintStats.penetrationPct + gemStats.penetrationPct) * 25 +
        (imprintStats.lifestealPct + gemStats.lifestealPct) * 35) +
      namedSets.activeSets.reduce((s, st) => s + st.activeBonuses.length * 450 + (st.keystone ? 500 : 0), 0) +
      level * 180
  );

  return {
    potential,
    general,
    resists,
    specialOptions,
    activeSets: namedSets.activeSets,
    activeKeystones: namedSets.activeKeystones,
    sectSetDescriptions: sectSets.activeDescriptions,
    achievementBonuses: {
      claimedCount: achPermanent.claimedCount,
      totalCount: achPermanent.totalCount,
      equippedTitle: achPermanent.equippedTitle,
      atkBonusPct: Number(((achMultipliers.atkMultiplier - 1) * 100).toFixed(1)),
      defBonusPct: Number(((achMultipliers.defMultiplier - 1) * 100).toFixed(1)),
      hpBonusPct: Number(((achMultipliers.hpMultiplier - 1) * 100).toFixed(1)),
      critBonusPct: Number(achMultipliers.critBonusPct.toFixed(1)),
      goldBonusPct: Number(((achMultipliers.goldMultiplier - 1) * 100).toFixed(1)),
    },
    combatPower,
    equippedItemCount: eqList.length,
    sectBuffDesc: sectBuff.title ? `${sectBuff.title} (${sectBuff.scalingDesc})` : "Chưa nhập môn",
    companionSynergy,
    bossMastery,
    socketedGemCount: gemStats.socketedCount,
  };
}

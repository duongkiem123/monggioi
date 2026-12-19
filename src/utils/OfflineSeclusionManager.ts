/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Item, PlayerStats, Rarity, ElementType } from "../types";
import { meridianSystem } from "../models/MeridianSystem";
import { danDienSystem } from "../models/DanDienSystem";
import { createRandomItem } from "./gameData";
import { getRealmInfo } from "./gameData";
import { spiritGatheringManager } from "./SpiritGatheringManager";
import { martialEnlightenmentManager } from "./MartialEnlightenmentManager";

export type SeclusionFocus = "THIEN_DINH" | "LICH_LUYEN" | "DUOC_DIEN";

export interface SeclusionFocusInfo {
  id: SeclusionFocus;
  name: string;
  icon: string;
  description: string;
  bonuses: string[];
}

export const SECLUSION_FOCUSES: SeclusionFocusInfo[] = [
  {
    id: "THIEN_DINH",
    name: "Thiền Định Tụ Khí",
    icon: "🧘",
    description: "Nhắm mắt đả tọa hấp thu tinh hoa trời đất, củng cố kinh mạch và đan điền.",
    bonuses: ["+80% Tu Vi (EXP)", "+100% Chân Khí Kinh Mạch", "Cơ hội đốn ngộ tâm pháp"]
  },
  {
    id: "LICH_LUYEN",
    name: "Thám Hiểm Cổ Động",
    icon: "🗺️",
    description: "Du ngoạn tiên sơn, thám hiểm di tích cổ tích lũy linh thạch bảo bối.",
    bonuses: ["+80% Vàng (Linh Thạch)", "+100% Đá Cường Hóa", "Tỷ lệ đoạt Trang Bị Cổ"]
  },
  {
    id: "DUOC_DIEN",
    name: "Dược Điền Thần Nông",
    icon: "🌿",
    description: "Trồng trọt và chăm sóc dược điền tiên gia, thu hoạch dược liệu quý hiếm.",
    bonuses: ["+100% Linh Thảo", "+Đan Dược Trị Thương & Hồi Khí", "Tỷ lệ nhận Đan Phá Cảnh"]
  }
];

export interface OfflineRewards {
  secondsElapsed: number;
  timeFormatted: string;
  focus: SeclusionFocus;
  exp: number;
  gold: number;
  zhenQi: number;
  stones: number;
  herbs: number;
  hpPills: number;
  mpPills: number;
  breakthroughPills: number;
  droppedItems: Item[];
  meridianBonusPct: number;
  danDienBonusPct: number;
  spiritArrayBonusPct: number;
  spiritArrayTierName: string;
}

const STORAGE_KEY_TIMESTAMP = "tutien_offline_last_timestamp";
const STORAGE_KEY_FOCUS = "tutien_offline_seclusion_focus";
const MIN_OFFLINE_SECONDS = 60; // 1 minute minimum
const MAX_OFFLINE_SECONDS = 24 * 3600; // 24 hours maximum

export class OfflineSeclusionManager {
  private static instance: OfflineSeclusionManager;

  private constructor() {}

  public static getInstance(): OfflineSeclusionManager {
    if (!OfflineSeclusionManager.instance) {
      OfflineSeclusionManager.instance = new OfflineSeclusionManager();
    }
    return OfflineSeclusionManager.instance;
  }

  public getFocus(): SeclusionFocus {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_FOCUS);
      if (raw === "THIEN_DINH" || raw === "LICH_LUYEN" || raw === "DUOC_DIEN") {
        return raw;
      }
    } catch {}
    return "THIEN_DINH";
  }

  public setFocus(focus: SeclusionFocus) {
    try {
      localStorage.setItem(STORAGE_KEY_FOCUS, focus);
    } catch {}
  }

  public updateHeartbeat() {
    try {
      localStorage.setItem(STORAGE_KEY_TIMESTAMP, Date.now().toString());
    } catch {}
  }

  public getLastActiveTimestamp(): number {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_TIMESTAMP);
      return Number(raw) || 0;
    } catch {
      return 0;
    }
  }

  public formatSeconds(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const parts: string[] = [];
    if (hours > 0) parts.push(`${hours} giờ`);
    if (minutes > 0 || hours > 0) parts.push(`${minutes} phút`);
    parts.push(`${secs} giây`);
    return parts.join(" ");
  }

  /**
   * Evaluates offline progress and generates yields.
   * Returns null if player was away for less than 60 seconds.
   */
  public checkOfflineRewards(playerLevel: number): OfflineRewards | null {
    const lastTime = this.getLastActiveTimestamp();
    if (!Number.isFinite(lastTime) || lastTime <= 0) {
      this.updateHeartbeat();
      return null;
    }

    const now = Date.now();
    // Guard against backward system clock manipulation
    if (now < lastTime) {
      this.updateHeartbeat();
      return null;
    }

    const rawElapsed = Math.floor((now - lastTime) / 1000);

    if (rawElapsed < MIN_OFFLINE_SECONDS) {
      return null;
    }

    const cappedSeconds = Math.min(rawElapsed, MAX_OFFLINE_SECONDS);
    const focus = this.getFocus();
    const minutes = cappedSeconds / 60;
    // Diminishing returns after 8 hours (480 minutes): 35% rate beyond 8h
    const effectiveMinutes = Math.min(minutes, 480) + Math.max(0, minutes - 480) * 0.35;

    // Sublinear progression scaling factors so active play stays clearly ahead of AFK
    const lvl = Math.max(1, playerLevel);
    let unlockedMeridians = 0;
    try {
      const mer = meridianSystem.meridians;
      unlockedMeridians = mer ? mer.filter((m) => m.isUnlocked).length : 0;
    } catch {}

    let danDienLvl = 1;
    try {
      danDienLvl = danDienSystem.level || 1;
    } catch {}

    const meridianBonusPct = unlockedMeridians * 4; // +4% per node
    const danDienBonusPct = (danDienLvl - 1) * 8; // +8% per level

    // Spirit Gathering Array (Động Phủ Tụ Linh Trận) bonus
    const currentArrayTier = spiritGatheringManager.getCurrentTier();
    const spiritArrayBonusPct = currentArrayTier.offlineRateBonusPct;
    const arrayMultiplier = spiritGatheringManager.getOfflineMultiplier();
    const enlightenmentBonus = martialEnlightenmentManager.getActiveBuffs().offlineYieldBonusPct;
    const realmMultiplier =
      (1 + meridianBonusPct / 100 + danDienBonusPct / 100 + enlightenmentBonus / 100 + Math.sqrt(lvl) * 0.12) *
      arrayMultiplier;

    // Base yields per minute (linear/sublinear base)
    let baseExpPerMin = 12 + lvl * 5;
    let baseGoldPerMin = 10 + lvl * 4.5;
    let baseZhenQiPerMin = 4 + lvl * 1.4;
    let baseStonesPerMin = 0.14;
    let baseHerbsPerMin = 0.24;

    // Apply Focus bonuses
    if (focus === "THIEN_DINH") {
      baseExpPerMin *= 1.65;
      baseZhenQiPerMin *= 1.85;
    } else if (focus === "LICH_LUYEN") {
      baseGoldPerMin *= 1.65;
      baseStonesPerMin *= 1.85;
    } else if (focus === "DUOC_DIEN") {
      baseHerbsPerMin *= 2.0;
    }

    const rawExp = Math.round(baseExpPerMin * effectiveMinutes * realmMultiplier);
    const levelExpCap = Math.round((100 + lvl * lvl * 28) * 2.5);
    const totalExp = Math.min(rawExp, levelExpCap);
    const totalGold = Math.round(baseGoldPerMin * effectiveMinutes * realmMultiplier);
    const totalZhenQi = Math.round(baseZhenQiPerMin * effectiveMinutes * realmMultiplier);
    const totalStones = Math.round(baseStonesPerMin * effectiveMinutes * (focus === "LICH_LUYEN" ? 1.5 : 1.0));
    const totalHerbs = Math.round(baseHerbsPerMin * effectiveMinutes * (focus === "DUOC_DIEN" ? 1.5 : 1.0));

    // Special items and pills calculation
    let hpPills = 0;
    let mpPills = 0;
    let breakthroughPills = 0;

    if (minutes >= 10) {
      const pillRolls = Math.floor(minutes / 20);
      if (focus === "DUOC_DIEN") {
        hpPills = Math.floor(pillRolls * 1.5);
        mpPills = Math.floor(pillRolls * 1.5);
        if (Math.random() < Math.min(0.85, minutes / 60)) {
          breakthroughPills = Math.max(1, Math.floor(minutes / 120));
        }
      } else {
        hpPills = Math.floor(pillRolls * 0.8);
        mpPills = Math.floor(pillRolls * 0.8);
        if (minutes >= 60 && Math.random() < 0.4) {
          breakthroughPills = 1;
        }
      }
    }

    // Equipment exploration drops
    const droppedItems: Item[] = [];
    if (focus === "LICH_LUYEN" && minutes >= 15) {
      const dropCount = Math.min(3, Math.floor(minutes / 30));
      for (let i = 0; i < dropCount; i++) {
        if (Math.random() < 0.7) {
          const rollRarity = Math.random() < 0.2 ? Rarity.HUYEN_THOAI : (Math.random() < 0.5 ? Rarity.HIEM : Rarity.TOT);
          const item = createRandomItem(rollRarity, undefined, undefined, Math.max(1, lvl));
          item.level = Math.max(1, Math.min(10, Math.floor(lvl / 10)));
          droppedItems.push(item);
        }
      }
    }

    return {
      secondsElapsed: rawElapsed,
      timeFormatted: this.formatSeconds(cappedSeconds),
      focus,
      exp: totalExp,
      gold: totalGold,
      zhenQi: totalZhenQi,
      stones: totalStones,
      herbs: totalHerbs,
      hpPills,
      mpPills,
      breakthroughPills,
      droppedItems,
      meridianBonusPct,
      danDienBonusPct,
      spiritArrayBonusPct,
      spiritArrayTierName: currentArrayTier.name,
    };
  }
}

export const offlineSeclusionManager = OfflineSeclusionManager.getInstance();

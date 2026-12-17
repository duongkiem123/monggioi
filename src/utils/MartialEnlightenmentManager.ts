/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ALL_MARTIAL_SECRETS, MartialArtSecret } from "../models/MartialLibrary";
import { Rarity } from "../types";

export interface EnlightenmentInsight {
  id: string;
  name: string;
  costPoints: number;
  icon: string;
  bonusDescription: string;
  dmgBonusPct: number;
  critBonusPct: number;
  regenBonusPct: number;
  offlineYieldBonusPct: number;
}

export const ENLIGHTENMENT_INSIGHTS: EnlightenmentInsight[] = [
  {
    id: "insight_1",
    name: "Sơ Ngộ Thiên Cơ",
    costPoints: 60,
    icon: "📜",
    bonusDescription: "+5% Sát Thương Kỹ Năng & Công Kích Toàn Diện",
    dmgBonusPct: 5,
    critBonusPct: 0,
    regenBonusPct: 0,
    offlineYieldBonusPct: 0,
  },
  {
    id: "insight_2",
    name: "Tâm Minh Nhãn Lượng",
    costPoints: 180,
    icon: "👁️",
    bonusDescription: "+8% Tỉ Lệ Bạo Kích Chí Mạng & Chuẩn Xác",
    dmgBonusPct: 0,
    critBonusPct: 8,
    regenBonusPct: 0,
    offlineYieldBonusPct: 0,
  },
  {
    id: "insight_3",
    name: "Đạo Pháp Tự Nhiên",
    costPoints: 360,
    icon: "🌿",
    bonusDescription: "+15% Tốc Độ Hồi Phục Sinh Mệnh HP & Nội Lực MP",
    dmgBonusPct: 0,
    critBonusPct: 0,
    regenBonusPct: 15,
    offlineYieldBonusPct: 0,
  },
  {
    id: "insight_4",
    name: "Thiên Nhân Hợp Nhất",
    costPoints: 720,
    icon: "🌌",
    bonusDescription: "+25% Sản Lượng Tu Vi & Vàng Khi Bế Quan Ngoại Tuyến",
    dmgBonusPct: 0,
    critBonusPct: 0,
    regenBonusPct: 0,
    offlineYieldBonusPct: 25,
  },
];

export interface DaisState {
  activeSecretId: string | null;
  placedAt: number | null;
  lastClaimAt: number;
  enlightenmentPoints: number;
  unlockedInsightIds: string[];
}

const STORAGE_KEY = "tutien_martial_enlightenment_v1";
const MAX_STORED_POINTS = 1440; // Max 24 hours of accumulated comprehension

export class MartialEnlightenmentManager {
  private static instance: MartialEnlightenmentManager;
  private state: DaisState;

  private constructor() {
    this.state = this.loadState();
    this.reconcileOfflineTime();
  }

  public static getInstance(): MartialEnlightenmentManager {
    if (!MartialEnlightenmentManager.instance) {
      MartialEnlightenmentManager.instance = new MartialEnlightenmentManager();
    }
    return MartialEnlightenmentManager.instance;
  }

  private loadState(): DaisState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          activeSecretId: parsed.activeSecretId ?? null,
          placedAt: parsed.placedAt ?? null,
          lastClaimAt: parsed.lastClaimAt ?? Date.now(),
          enlightenmentPoints: parsed.enlightenmentPoints ?? 0,
          unlockedInsightIds: Array.isArray(parsed.unlockedInsightIds) ? parsed.unlockedInsightIds : [],
        };
      }
    } catch (e) {
      console.warn("Failed to load enlightenment dais state:", e);
    }

    return {
      activeSecretId: null,
      placedAt: null,
      lastClaimAt: Date.now(),
      enlightenmentPoints: 0,
      unlockedInsightIds: [],
    };
  }

  private saveState(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn("Failed to save enlightenment dais state:", e);
    }
  }

  private getRarityMultiplier(rarity: Rarity): number {
    switch (rarity) {
      case Rarity.THAN_THOAI:
        return 2.0;
      case Rarity.HUYEN_THOAI:
        return 1.5;
      case Rarity.HIEM:
        return 1.25;
      case Rarity.THUONG:
      default:
        return 1.0;
    }
  }

  public reconcileOfflineTime(): void {
    if (!this.state.activeSecretId) {
      this.state.lastClaimAt = Date.now();
      this.saveState();
      return;
    }

    const now = Date.now();
    const elapsedMinutes = Math.floor((now - this.state.lastClaimAt) / 60000);
    if (elapsedMinutes <= 0) return;

    const secret = ALL_MARTIAL_SECRETS.find((s) => s.id === this.state.activeSecretId);
    const multiplier = secret ? this.getRarityMultiplier(secret.rarity) : 1.0;

    const gainedPoints = Math.round(elapsedMinutes * multiplier);
    this.state.enlightenmentPoints = Math.min(
      MAX_STORED_POINTS,
      this.state.enlightenmentPoints + gainedPoints
    );
    this.state.lastClaimAt = now;
    this.saveState();
  }

  public getState(): DaisState {
    this.reconcileOfflineTime();
    return { ...this.state };
  }

  public getPendingPoints(): number {
    if (!this.state.activeSecretId) return 0;
    const now = Date.now();
    const elapsedMinutes = Math.floor((now - this.state.lastClaimAt) / 60000);
    if (elapsedMinutes <= 0) return 0;

    const secret = ALL_MARTIAL_SECRETS.find((s) => s.id === this.state.activeSecretId);
    const multiplier = secret ? this.getRarityMultiplier(secret.rarity) : 1.0;
    return Math.round(elapsedMinutes * multiplier);
  }

  public placeScripture(secretId: string): { success: boolean; message: string } {
    this.reconcileOfflineTime();
    const secret = ALL_MARTIAL_SECRETS.find((s) => s.id === secretId);
    if (!secret) return { success: false, message: "Không tìm thấy bộ bí kíp võ học này!" };

    this.state.activeSecretId = secretId;
    this.state.placedAt = Date.now();
    this.state.lastClaimAt = Date.now();
    this.saveState();

    return {
      success: true,
      message: `Đã thỉnh ${secret.name} lên Bồ Đoàn Ngộ Đạo! Linh khí tàng kinh bắt đầu dung hợp.`,
    };
  }

  public removeScripture(): { success: boolean; message: string } {
    this.reconcileOfflineTime();
    this.state.activeSecretId = null;
    this.state.placedAt = null;
    this.saveState();

    return {
      success: true,
      message: "Đã thu hồi bí tịch khỏi Bồ Đoàn Ngộ Đạo.",
    };
  }

  public unlockInsight(insightId: string): { success: boolean; message: string } {
    this.reconcileOfflineTime();
    if (this.state.unlockedInsightIds.includes(insightId)) {
      return { success: false, message: "Đã ngộ nhập tầng tâm pháp này từ trước!" };
    }

    const insight = ENLIGHTENMENT_INSIGHTS.find((i) => i.id === insightId);
    if (!insight) return { success: false, message: "Tâm pháp không tồn tại!" };

    if (this.state.enlightenmentPoints < insight.costPoints) {
      return {
        success: false,
        message: `Chưa đủ Điểm Ngộ Đạo! Cần ${insight.costPoints} Điểm (Hiện có: ${this.state.enlightenmentPoints}).`,
      };
    }

    this.state.enlightenmentPoints -= insight.costPoints;
    this.state.unlockedInsightIds.push(insightId);
    this.saveState();

    return {
      success: true,
      message: `🎉 Đột phá thành công tầng tâm pháp ${insight.name}! Nhận vĩnh viễn: ${insight.bonusDescription}.`,
    };
  }

  public getActiveBuffs(): {
    dmgBonusPct: number;
    critBonusPct: number;
    regenBonusPct: number;
    offlineYieldBonusPct: number;
  } {
    let dmgBonusPct = 0;
    let critBonusPct = 0;
    let regenBonusPct = 0;
    let offlineYieldBonusPct = 0;

    for (const id of this.state.unlockedInsightIds) {
      const insight = ENLIGHTENMENT_INSIGHTS.find((i) => i.id === id);
      if (insight) {
        dmgBonusPct += insight.dmgBonusPct;
        critBonusPct += insight.critBonusPct;
        regenBonusPct += insight.regenBonusPct;
        offlineYieldBonusPct += insight.offlineYieldBonusPct;
      }
    }

    return { dmgBonusPct, critBonusPct, regenBonusPct, offlineYieldBonusPct };
  }
}

export const martialEnlightenmentManager = MartialEnlightenmentManager.getInstance();

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType } from "../types";
import { BOSSES_LIST, BossData } from "./gameData";

export interface BossRecord {
  bossId: string;
  bossName: string;
  element: ElementType;
  icon: string;
  description: string;
  weakness: ElementType;
  totalEncountered: number;
  totalKills: number;
  fastestKillSeconds: number | null; // in seconds, null if not killed yet
  highestDamageSingleHit: number;
  highestDifficultyCleared: "NORMAL" | "HARD" | "NIGHTMARE" | "HELL" | "CHALLENGE" | null;
  firstKilledAt?: string;
  lastEncounteredAt?: string;
  loreUnlocked: boolean; // unlocked after 1st kill
  favoriteBadge?: boolean;
}

const STORAGE_KEY = "tutien_boss_journal_records";

const DEFAULT_BOSS_RECORDS: BossRecord[] = [
  {
    bossId: "boss_id_99",
    bossName: "Vạn Niên Yêu Vương",
    element: ElementType.HOA,
    icon: "👹",
    description: "Một vị yêu vương tích lũy vạn năm tu vi ngự trị linh sơn lửa, ngọn lửa của hắn có thể thiêu rụi cả bầu trời.",
    weakness: ElementType.THUY,
    totalEncountered: 5,
    totalKills: 3,
    fastestKillSeconds: 42,
    highestDamageSingleHit: 1850,
    highestDifficultyCleared: "HARD",
    firstKilledAt: "Hôm qua 14:30",
    lastEncounteredAt: "Hôm nay 09:15",
    loreUnlocked: true,
  },
  {
    bossId: "boss_id_100",
    bossName: "Cửu Thiên Lôi Bằng",
    element: ElementType.KIM,
    icon: "🦅",
    description: "Thần điểu sinh ra từ lôi điện chín tầng trời, di chuyển nhanh như chớp giật, móng vuốt mang sức mạnh Kim tàn phá cực đại.",
    weakness: ElementType.HOA,
    totalEncountered: 3,
    totalKills: 2,
    fastestKillSeconds: 58,
    highestDamageSingleHit: 1420,
    highestDifficultyCleared: "NORMAL",
    firstKilledAt: "Hôm qua 18:20",
    lastEncounteredAt: "Hôm nay 10:45",
    loreUnlocked: true,
  },
  {
    bossId: "boss_id_101",
    bossName: "Thiên Địa Thụ Yêu",
    element: ElementType.MOC,
    icon: "🌲",
    description: "Cổ mộc vạn năm hút trọn linh khí thiên địa hóa hình, cơ thể dẻo dai bách độc bất xâm và khả năng tự chữa lành thương tổn đáng sợ.",
    weakness: ElementType.KIM,
    totalEncountered: 2,
    totalKills: 1,
    fastestKillSeconds: 74,
    highestDamageSingleHit: 1200,
    highestDifficultyCleared: "NORMAL",
    firstKilledAt: "2 ngày trước",
    lastEncounteredAt: "Hôm qua 21:10",
    loreUnlocked: true,
  },
  {
    bossId: "boss_id_102",
    bossName: "Hắc Hải Thủy Quái",
    element: ElementType.THUY,
    icon: "🐙",
    description: "Cự thú thống trị vùng biển đen sâu thẳm ẩn chứa vạn trượng hàn băng, hơi thở của nó có thể đóng băng kinh mạch của tu sĩ.",
    weakness: ElementType.THO,
    totalEncountered: 2,
    totalKills: 1,
    fastestKillSeconds: 85,
    highestDamageSingleHit: 1650,
    highestDifficultyCleared: "NORMAL",
    firstKilledAt: "Hôm qua 16:00",
    lastEncounteredAt: "Hôm nay 08:30",
    loreUnlocked: true,
  },
  {
    bossId: "boss_id_103",
    bossName: "Thạch Sơn Cự Nhân",
    element: ElementType.THO,
    icon: "🗿",
    description: "Hộ vệ đất đá cổ xưa thức tỉnh từ khe nứt địa long, toàn thân bọc giáp đá dầy đặc, phòng ngự vững như bàn thạch không thể xuyên phá.",
    weakness: ElementType.MOC,
    totalEncountered: 4,
    totalKills: 2,
    fastestKillSeconds: 65,
    highestDamageSingleHit: 2100,
    highestDifficultyCleared: "HARD",
    firstKilledAt: "Hôm qua 20:00",
    lastEncounteredAt: "Hôm nay 11:20",
    loreUnlocked: true,
  },
  {
    bossId: "boss_id_104",
    bossName: "Thiên Kiếp Chi Linh",
    element: ElementType.KIM,
    icon: "⚡",
    description: "Lôi kiếp hóa hình xuất hiện khi tu sĩ đạt Luyện Khí Tầng 10. Chưởng quản Cửu Thiên Thần Lôi, phóng lôi điện diện rộng hủy diệt kinh mạch.",
    weakness: ElementType.HOA,
    totalEncountered: 1,
    totalKills: 1,
    fastestKillSeconds: 98,
    highestDamageSingleHit: 3400,
    highestDifficultyCleared: "NORMAL",
    firstKilledAt: "Hôm nay 15:40",
    lastEncounteredAt: "Hôm nay 15:40",
    loreUnlocked: true,
  },
];

class BossJournalManagerImpl {
  private records: Map<string, BossRecord> = new Map();
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.load();
  }

  private load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: BossRecord[] = JSON.parse(saved);
        parsed.forEach((r) => this.records.set(r.bossId, r));
      } else {
        DEFAULT_BOSS_RECORDS.forEach((r) => this.records.set(r.bossId, r));
        this.save();
      }
    } catch (e) {
      DEFAULT_BOSS_RECORDS.forEach((r) => this.records.set(r.bossId, r));
    }

    // Ensure all bosses in BOSSES_LIST are registered
    BOSSES_LIST.forEach((boss) => {
      if (!this.records.has(boss.id)) {
        this.records.set(boss.id, {
          bossId: boss.id,
          bossName: boss.name.replace(" (BOSS)", ""),
          element: boss.element,
          icon: boss.icon,
          description: boss.description,
          weakness: boss.weakness,
          totalEncountered: 0,
          totalKills: 0,
          fastestKillSeconds: null,
          highestDamageSingleHit: 0,
          highestDifficultyCleared: null,
          loreUnlocked: false,
        });
      }
    });
  }

  private save() {
    try {
      const arr = Array.from(this.records.values());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch (e) {}
    this.notify();
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getAllRecords(): BossRecord[] {
    return Array.from(this.records.values());
  }

  getRecord(bossId: string): BossRecord | undefined {
    return this.records.get(bossId);
  }

  recordEncounter(bossId: string) {
    const rec = this.records.get(bossId);
    if (rec) {
      rec.totalEncountered += 1;
      rec.lastEncounteredAt = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
      this.save();
    }
  }

  recordKill(
    bossId: string,
    killDurationSeconds: number,
    highestHit: number = 0,
    difficulty: "NORMAL" | "HARD" | "NIGHTMARE" | "HELL" | "CHALLENGE" = "NORMAL"
  ) {
    let rec = this.records.get(bossId);
    if (!rec) {
      const boss = BOSSES_LIST.find((b) => b.id === bossId);
      if (boss) {
        rec = {
          bossId: boss.id,
          bossName: boss.name.replace(" (BOSS)", ""),
          element: boss.element,
          icon: boss.icon,
          description: boss.description,
          weakness: boss.weakness,
          totalEncountered: 1,
          totalKills: 0,
          fastestKillSeconds: null,
          highestDamageSingleHit: 0,
          highestDifficultyCleared: null,
          loreUnlocked: false,
        };
        this.records.set(bossId, rec);
      } else {
        return;
      }
    }

    rec.totalKills += 1;
    rec.loreUnlocked = true;

    if (!rec.firstKilledAt) {
      rec.firstKilledAt = new Date().toLocaleDateString("vi-VN") + " " + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    }

    if (rec.fastestKillSeconds === null || killDurationSeconds < rec.fastestKillSeconds) {
      rec.fastestKillSeconds = killDurationSeconds;
    }

    if (highestHit > rec.highestDamageSingleHit) {
      rec.highestDamageSingleHit = highestHit;
    }

    const diffRank: Record<string, number> = {
      NORMAL: 1,
      HARD: 2,
      NIGHTMARE: 3,
      HELL: 4,
      CHALLENGE: 5,
    };

    if (!rec.highestDifficultyCleared || (diffRank[difficulty] || 0) > (diffRank[rec.highestDifficultyCleared] || 0)) {
      rec.highestDifficultyCleared = difficulty;
    }

    this.save();
  }

  getTotalKills(): number {
    return Array.from(this.records.values()).reduce((sum, r) => sum + r.totalKills, 0);
  }

  getTotalEncountered(): number {
    return Array.from(this.records.values()).reduce((sum, r) => sum + r.totalEncountered, 0);
  }

  getMasteryBonuses(): {
    defeatedUniqueBosses: number;
    totalBossKills: number;
    bossDmgBonusPct: number;
    allStatBonusPct: number;
    goldDropBonusPct: number;
  } {
    const all = Array.from(this.records.values());
    const defeatedUniqueBosses = all.filter((r) => r.totalKills > 0).length;
    const totalBossKills = all.reduce((sum, r) => sum + (r.totalKills || 0), 0);
    const bossDmgBonusPct = Math.min(60, defeatedUniqueBosses * 3 + Math.floor(totalBossKills * 0.5));
    const allStatBonusPct = Math.min(20, defeatedUniqueBosses * 1 + Math.floor(totalBossKills / 10));
    const goldDropBonusPct = Math.min(40, defeatedUniqueBosses * 2 + Math.floor(totalBossKills / 5));

    return {
      defeatedUniqueBosses,
      totalBossKills,
      bossDmgBonusPct,
      allStatBonusPct,
      goldDropBonusPct,
    };
  }

  formatTime(seconds: number | null): string {
    if (seconds === null) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
}

export const bossJournalManager = new BossJournalManagerImpl();

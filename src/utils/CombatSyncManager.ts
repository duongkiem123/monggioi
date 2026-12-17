/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { achievementManager } from "../models/AchievementSystem";

export type DungeonDifficulty = "NORMAL" | "HARD" | "HELL";

export interface DifficultyConfig {
  key: DungeonDifficulty;
  name: string;
  badgeColor: string;
  borderColor: string;
  hpMult: number;
  damageMult: number;
  expMult: number;
  goldMult: number;
  dropRarityBoost: number; // 0 = standard, 1 = legendary boost, 2 = mythic guaranteed
  stoneBonus: number;
  desc: string;
}

export const DIFFICULTY_CONFIGS: Record<DungeonDifficulty, DifficultyConfig> = {
  NORMAL: {
    key: "NORMAL",
    name: "Thường",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    borderColor: "border-emerald-500/50",
    hpMult: 1.0,
    damageMult: 1.0,
    expMult: 1.0,
    goldMult: 1.0,
    dropRarityBoost: 0,
    stoneBonus: 0,
    desc: "Thích hợp cho tân thủ. Tỉ lệ rơi bảo vật tiêu chuẩn.",
  },
  HARD: {
    key: "HARD",
    name: "Khó",
    badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    borderColor: "border-amber-500/60",
    hpMult: 2.5,
    damageMult: 2.0,
    expMult: 2.5,
    goldMult: 2.5,
    dropRarityBoost: 1,
    stoneBonus: 5,
    desc: "Boss cuồng bạo x2.5 HP & x2.5 Vàng/EXP! Tăng tỉ lệ rơi Trang Bị Huyền Thoại.",
  },
  HELL: {
    key: "HELL",
    name: "Địa Ngục",
    badgeColor: "bg-rose-500/20 text-rose-300 border-rose-500/50 animate-pulse",
    borderColor: "border-rose-500/80 shadow-rose-500/30",
    hpMult: 5.0,
    damageMult: 3.5,
    expMult: 5.0,
    goldMult: 5.0,
    dropRarityBoost: 2,
    stoneBonus: 15,
    desc: "CỰC KỲ NGUY HIỂM! Boss x5.0 HP, x3.5 Sát Thương! Chắc chắn rơi Bảo Vật Thần Thoại & Thú Cưỡi Hiếm!",
  },
};

export interface CombatLogItem {
  id: string;
  timestamp: number;
  source: string;
  text: string;
  type: "DAMAGE" | "KILL" | "CLEAR" | "INFO";
}

export interface CombatStats {
  totalKills: number;
  bossKills: number;
  dungeonsCleared: number;
  totalDamageDealt: number;
  combatStreak: number;
  lastDefeatedBoss: string | null;
  activeCombatLocation: string;
  selectedDifficulty: DungeonDifficulty;
  recentLogs: CombatLogItem[];
}

const STORAGE_KEY = "tu_tien_combat_sync_v1";

const INITIAL_COMBAT_STATS: CombatStats = {
  totalKills: 0,
  bossKills: 0,
  dungeonsCleared: 0,
  totalDamageDealt: 0,
  combatStreak: 0,
  lastDefeatedBoss: null,
  activeCombatLocation: "Đấu Trường Linh Giới",
  selectedDifficulty: "NORMAL",
  recentLogs: [],
};

export interface BossDamageEvent {
  damage: number;
  source: string;
  targetName: string;
  isBoss: boolean;
  timestamp: number;
}

type Listener = (stats: CombatStats) => void;
type BossDamageListener = (event: BossDamageEvent) => void;

class CombatSyncManagerImpl {
  private stats: CombatStats = INITIAL_COMBAT_STATS;
  private listeners: Set<Listener> = new Set();
  private bossDamageListeners: Set<BossDamageListener> = new Set();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.stats = {
          ...INITIAL_COMBAT_STATS,
          ...parsed,
          recentLogs: Array.isArray(parsed.recentLogs) ? parsed.recentLogs.slice(0, 15) : [],
        };
      }
    } catch (e) {
      console.error("Failed to load combat sync stats", e);
      this.stats = { ...INITIAL_COMBAT_STATS };
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.stats));
    } catch (e) {
      console.error("Failed to save combat sync stats", e);
    }
  }

  private notify() {
    this.listeners.forEach((listener) => {
      try {
        listener({ ...this.stats });
      } catch (e) {
        console.error("Error in combat listener", e);
      }
    });
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({ ...this.stats });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getStats(): CombatStats {
    return { ...this.stats };
  }

  public setDifficulty(difficulty: DungeonDifficulty) {
    this.stats.selectedDifficulty = difficulty;
    this.addLog("INFO", "Hệ Thống", `Đã đổi độ khó chiến đấu Bí Cảnh sang: ${DIFFICULTY_CONFIGS[difficulty].name}`);
    this.saveToStorage();
    this.notify();
  }

  public setLocation(location: string) {
    this.stats.activeCombatLocation = location;
    this.saveToStorage();
    this.notify();
  }

  public onBossDamage(listener: BossDamageListener): () => void {
    this.bossDamageListeners.add(listener);
    return () => {
      this.bossDamageListeners.delete(listener);
    };
  }

  private notifyBossDamage(event: BossDamageEvent) {
    this.bossDamageListeners.forEach((listener) => {
      try {
        listener(event);
      } catch (err) {
        console.error("Error in boss damage listener:", err);
      }
    });
  }

  public recordDamage(damage: number, source: string, targetName: string, isBoss?: boolean) {
    this.stats.totalDamageDealt += damage;
    this.addLog("DAMAGE", source, `Tung chưởng gây ${damage} sát thương lên ${targetName}!`);
    this.saveToStorage();
    this.notify();

    // Determine if this target is an elite-tier Boss
    const isTargetEliteBoss = Boolean(
      isBoss ||
      targetName.toUpperCase().includes("BOSS") ||
      targetName.includes("Yêu Vương") ||
      targetName.includes("Lôi Bằng") ||
      targetName.includes("Thụ Yêu") ||
      targetName.includes("Thủy Quái") ||
      targetName.includes("Thạch Sơn") ||
      targetName.includes("Cự Nhân") ||
      targetName.includes("Chi Linh") ||
      targetName.includes("Lôi Đế") ||
      targetName.includes("Ma Thần") ||
      targetName.includes("Thần Ma") ||
      targetName.includes("Cổ Ma") ||
      targetName.includes("Ma Đế")
    );

    if (isTargetEliteBoss) {
      this.notifyBossDamage({
        damage,
        source,
        targetName,
        isBoss: true,
        timestamp: Date.now(),
      });
    }
  }

  public recordKill(
    enemyName: string,
    isBoss: boolean = false,
    source: string = "Chiến Đấu",
    difficulty: DungeonDifficulty = "NORMAL"
  ) {
    this.stats.totalKills += 1;
    if (isBoss) {
      this.stats.bossKills += 1;
      this.stats.lastDefeatedBoss = enemyName;
    }
    this.stats.combatStreak += 1;

    // Sync directly to global achievements manager
    achievementManager.incrementKills(1, isBoss);

    const diffName = DIFFICULTY_CONFIGS[difficulty]?.name || "Thường";
    const logText = isBoss
      ? `🏆 ĐÃ TRẢM SÁT BOSS ${enemyName} (${diffName})! Streak x${this.stats.combatStreak}!`
      : `⚔️ Tiêu diệt Yêu Thú ${enemyName}! Total Kills: ${this.stats.totalKills}`;

    this.addLog("KILL", source, logText);
    this.saveToStorage();
    this.notify();
  }

  public recordDungeonClear(
    dungeonName: string,
    difficulty: DungeonDifficulty,
    rewardGold: number,
    rewardExp: number
  ) {
    this.stats.dungeonsCleared += 1;
    const diffName = DIFFICULTY_CONFIGS[difficulty]?.name || "Thường";
    this.addLog(
      "CLEAR",
      "Bí Cảnh",
      `✨ Mở rương hoàn thành Bí Cảnh ${dungeonName} [${diffName}]! Nhận +${rewardGold} Vàng, +${rewardExp} EXP!`
    );
    this.saveToStorage();
    this.notify();
  }

  public resetStreak() {
    this.stats.combatStreak = 0;
    this.saveToStorage();
    this.notify();
  }

  public addLog(type: "DAMAGE" | "KILL" | "CLEAR" | "INFO", source: string, text: string) {
    const newItem: CombatLogItem = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      source,
      text,
      type,
    };
    this.stats.recentLogs = [newItem, ...this.stats.recentLogs].slice(0, 20);
  }
}

export const combatSyncManager = new CombatSyncManagerImpl();

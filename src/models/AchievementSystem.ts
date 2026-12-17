/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AchievementCategory = "COMBAT" | "FORGING" | "CULTIVATION" | "PROFESSION";

export interface AchievementBuff {
  id: string;
  name: string;
  statBonusText: string;
  durationMinutes: number;
  atkPct?: number; // e.g. 15 for +15%
  defPct?: number;
  critPct?: number;
  hpPct?: number;
  goldPct?: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  iconName: string; // Lucide icon identifier or emoji
  targetCount: number;
  getCurrentCount: (stats: AchievementProgressStats) => number;
  reward: {
    gold?: number;
    stones?: number;
    titleAwarded?: string;
    buffAwarded?: AchievementBuff;
  };
}

export interface ActiveTempBuff {
  id: string;
  name: string;
  statBonusText: string;
  expiresAt: number; // timestamp in ms
  atkPct?: number;
  defPct?: number;
  critPct?: number;
  hpPct?: number;
  goldPct?: number;
}

export interface AchievementProgressStats {
  totalKills: number;
  bossKills: number;
  totalEnhances: number;
  totalReforges: number;
  totalPillsCrafted: number;
  totalFishCaught: number;
  totalChessWins: number;
  maxLevel: number;
  danDienLevel: number;
  meridiansUnlockedCount: number;
  claimedAchievementIds: string[];
  equippedTitle: string | null;
  activeBuffs: ActiveTempBuff[];
}

export const ACHIEVEMENTS_LIST: AchievementItem[] = [
  // COMBAT
  {
    id: "kill_10_monsters",
    title: "Tiểu Hiệp Xuất Sơn",
    description: "Trảm sát tổng cộng 10 yêu thú ma quái trên đại lục.",
    category: "COMBAT",
    iconName: "⚔️",
    targetCount: 10,
    getCurrentCount: (s) => s.totalKills,
    reward: {
      gold: 500,
      stones: 5,
      titleAwarded: "Tân Thủ Trảm Yêu",
    },
  },
  {
    id: "kill_50_monsters",
    title: "Yêu Ma Khiếp Đản",
    description: "Trảm sát 50 yêu thú để tích lũy sát khí tu tiên.",
    category: "COMBAT",
    iconName: "🗡️",
    targetCount: 50,
    getCurrentCount: (s) => s.totalKills,
    reward: {
      gold: 2000,
      stones: 15,
      buffAwarded: {
        id: "buff_sat_khi",
        name: "Tụ Khí Sát Khí",
        statBonusText: "+10% Tấn Công trong 30 phút",
        durationMinutes: 30,
        atkPct: 10,
      },
    },
  },
  {
    id: "kill_200_monsters",
    title: "Sát Vực Tôn Giả",
    description: "Trảm sát 200 yêu thú, lưu danh khắp giang hồ.",
    category: "COMBAT",
    iconName: "🔥",
    targetCount: 200,
    getCurrentCount: (s) => s.totalKills,
    reward: {
      gold: 10000,
      stones: 40,
      titleAwarded: "Sát Vực Tôn Giả",
      buffAwarded: {
        id: "buff_khai_son",
        name: "Khai Sơn Sát Khí",
        statBonusText: "+15% Tấn Công, +5% Bạo Kích trong 30 phút",
        durationMinutes: 30,
        atkPct: 15,
        critPct: 5,
      },
    },
  },
  {
    id: "kill_1000_monsters",
    title: "Vạn Sát Bất Bại",
    description: "Trảm sát 1000 yêu thú, đạt danh hiệu ma tôn vô song.",
    category: "COMBAT",
    iconName: "💀",
    targetCount: 1000,
    getCurrentCount: (s) => s.totalKills,
    reward: {
      gold: 50000,
      stones: 100,
      titleAwarded: "Vạn Sát Ma Tôn",
      buffAwarded: {
        id: "buff_ba_khi",
        name: "Bá Khí Khôi Phục",
        statBonusText: "+25% Tấn Công, +15% Bạo Kích trong 60 phút",
        durationMinutes: 60,
        atkPct: 25,
        critPct: 15,
      },
    },
  },
  {
    id: "boss_kill_1",
    title: "Trảm Boss Đầu Tiên",
    description: "Đánh bại 1 Yêu Vương Thượng Cổ hùng mạnh.",
    category: "COMBAT",
    iconName: "👑",
    targetCount: 1,
    getCurrentCount: (s) => s.bossKills,
    reward: {
      gold: 3000,
      stones: 20,
      titleAwarded: "Yêu Vương Trảm Sư",
    },
  },
  {
    id: "boss_kill_5",
    title: "Thượng Cổ Diệt Ma",
    description: "Đánh bại tổng cộng 5 lượt Yêu Vương.",
    category: "COMBAT",
    iconName: "🐲",
    targetCount: 5,
    getCurrentCount: (s) => s.bossKills,
    reward: {
      gold: 15000,
      stones: 50,
      titleAwarded: "Thượng Cổ Trảm Ma",
      buffAwarded: {
        id: "buff_vuong_bao",
        name: "Vương Báo Uy Lực",
        statBonusText: "+20% Sát Thương Bạo Kích trong 45 phút",
        durationMinutes: 45,
        critPct: 20,
      },
    },
  },

  // FORGING
  {
    id: "enhance_5",
    title: "Đúc Lò Khai Sơ",
    description: "Thực hiện cường hóa trang bị 5 lần.",
    category: "FORGING",
    iconName: "🔨",
    targetCount: 5,
    getCurrentCount: (s) => s.totalEnhances,
    reward: {
      gold: 1000,
      stones: 10,
    },
  },
  {
    id: "enhance_20",
    title: "Lò Rèn Thần Binh",
    description: "Thực hiện cường hóa trang bị 20 lần.",
    category: "FORGING",
    iconName: "⚒️",
    targetCount: 20,
    getCurrentCount: (s) => s.totalEnhances,
    reward: {
      gold: 8000,
      stones: 30,
      titleAwarded: "Đúc Thần Cơ",
      buffAwarded: {
        id: "buff_ren_giap",
        name: "Rèn Giáp Khí",
        statBonusText: "+15% Phòng Thủ trong 30 phút",
        durationMinutes: 30,
        defPct: 15,
      },
    },
  },
  {
    id: "reforge_10",
    title: "Bậc Thầy Tẩy Luyện",
    description: "Thực hiện tẩy luyện dòng thuộc tính trang bị 10 lần.",
    category: "FORGING",
    iconName: "💎",
    targetCount: 10,
    getCurrentCount: (s) => s.totalReforges,
    reward: {
      gold: 12000,
      stones: 25,
      titleAwarded: "Bậc Thầy Tẩy Luyện",
      buffAwarded: {
        id: "buff_ngu_hanh_tu",
        name: "Ngũ Hành Tụ Linh",
        statBonusText: "+20% Nhận Vàng trong 30 phút",
        durationMinutes: 30,
        goldPct: 20,
      },
    },
  },

  // CULTIVATION
  {
    id: "dan_dien_level_5",
    title: "Đan Điền Tụ Khí",
    description: "Cường hóa Khí Hải Đan Điền đạt Cấp 5.",
    category: "CULTIVATION",
    iconName: "☯️",
    targetCount: 5,
    getCurrentCount: (s) => s.danDienLevel,
    reward: {
      gold: 5000,
      stones: 20,
      titleAwarded: "Đan Điền Đại Thành",
    },
  },
  {
    id: "meridians_6",
    title: "Khai Mở Mạch Khí",
    description: "Đả thông 6 Kinh Mạch trong cơ thể.",
    category: "CULTIVATION",
    iconName: "⚡",
    targetCount: 6,
    getCurrentCount: (s) => s.meridiansUnlockedCount,
    reward: {
      gold: 10000,
      stones: 30,
      titleAwarded: "Kinh Mạch Thông Suốt",
      buffAwarded: {
        id: "buff_huyet_mach",
        name: "Huyết Mạch Tụ Khí",
        statBonusText: "+20% Sinh Mệnh Tối Đa trong 30 phút",
        durationMinutes: 30,
        hpPct: 20,
      },
    },
  },
  {
    id: "reach_level_10",
    title: "Trúc Cơ Thành Công",
    description: "Đạt đến Cấp Độ 10 (Trúc Cơ Cảnh).",
    category: "CULTIVATION",
    iconName: "🌟",
    targetCount: 10,
    getCurrentCount: (s) => s.maxLevel,
    reward: {
      gold: 8000,
      stones: 25,
      titleAwarded: "Trúc Cơ Tu Sĩ",
    },
  },
  {
    id: "reach_level_25",
    title: "Kim Đan Tôn Giả",
    description: "Đạt đến Cấp Độ 25 (Kim Đan Cảnh).",
    category: "CULTIVATION",
    iconName: "👑",
    targetCount: 25,
    getCurrentCount: (s) => s.maxLevel,
    reward: {
      gold: 30000,
      stones: 80,
      titleAwarded: "Kim Đan Lão Tổ",
      buffAwarded: {
        id: "buff_kim_dan",
        name: "Kim Đan Bất Hoại",
        statBonusText: "+20% Phòng Thủ & +15% Tấn Công trong 60 phút",
        durationMinutes: 60,
        defPct: 20,
        atkPct: 15,
      },
    },
  },

  // PROFESSION
  {
    id: "craft_10_pills",
    title: "Thần Đan Tông Sư",
    description: "Luyện chế thành công 10 viên đan dược tại Lò Luyện Đan.",
    category: "PROFESSION",
    iconName: "🧪",
    targetCount: 10,
    getCurrentCount: (s) => s.totalPillsCrafted,
    reward: {
      gold: 6000,
      stones: 20,
      titleAwarded: "Thần Đan Tông Sư",
    },
  },
  {
    id: "fish_15",
    title: "Bắc Hải Ngư Sĩ",
    description: "Câu cá thư giãn 15 lần tại các sông suối tiên cảnh.",
    category: "PROFESSION",
    iconName: "🎣",
    targetCount: 15,
    getCurrentCount: (s) => s.totalFishCaught,
    reward: {
      gold: 5000,
      stones: 15,
      titleAwarded: "Bắc Hải Ngư Sĩ",
      buffAwarded: {
        id: "buff_linh_ngu",
        name: "Cát Tường Linh Ngư",
        statBonusText: "+25% Nhận Vàng trong 45 phút",
        durationMinutes: 45,
        goldPct: 25,
      },
    },
  },
  {
    id: "chess_5",
    title: "Thiền Kỳ Vương",
    description: "Giành chiến thắng 5 ván Cờ Tướng thiền định.",
    category: "PROFESSION",
    iconName: "🏆",
    targetCount: 5,
    getCurrentCount: (s) => s.totalChessWins,
    reward: {
      gold: 10000,
      stones: 30,
      titleAwarded: "Đại Mệnh Kỳ Vương",
    },
  },
];

export const INITIAL_ACHIEVEMENT_STATS: AchievementProgressStats = {
  totalKills: 0,
  bossKills: 0,
  totalEnhances: 0,
  totalReforges: 0,
  totalPillsCrafted: 0,
  totalFishCaught: 0,
  totalChessWins: 0,
  maxLevel: 1,
  danDienLevel: 0,
  meridiansUnlockedCount: 0,
  claimedAchievementIds: [],
  equippedTitle: null,
  activeBuffs: [],
};

class AchievementManager {
  private STORAGE_KEY = "tu_tien_achievements_v1";

  public getStats(): AchievementProgressStats {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Clean up expired buffs
        const now = Date.now();
        const activeBuffs = (parsed.activeBuffs || []).filter((b: ActiveTempBuff) => b.expiresAt > now);
        return {
          ...INITIAL_ACHIEVEMENT_STATS,
          ...parsed,
          activeBuffs,
        };
      }
    } catch (e) {
      console.error("Failed to load achievement stats", e);
    }
    return INITIAL_ACHIEVEMENT_STATS;
  }

  public saveStats(stats: AchievementProgressStats) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {
      console.error("Failed to save achievement stats", e);
    }
  }

  public updateStats(updater: (prev: AchievementProgressStats) => AchievementProgressStats): AchievementProgressStats {
    const current = this.getStats();
    const updated = updater(current);
    this.saveStats(updated);
    return updated;
  }

  public incrementKills(amount: number = 1, isBoss: boolean = false) {
    return this.updateStats((prev) => ({
      ...prev,
      totalKills: prev.totalKills + amount,
      bossKills: isBoss ? prev.bossKills + 1 : prev.bossKills,
    }));
  }

  public incrementEnhance() {
    return this.updateStats((prev) => ({
      ...prev,
      totalEnhances: prev.totalEnhances + 1,
    }));
  }

  public incrementReforge() {
    return this.updateStats((prev) => ({
      ...prev,
      totalReforges: prev.totalReforges + 1,
    }));
  }

  public incrementPillsCrafted(amount: number = 1) {
    return this.updateStats((prev) => ({
      ...prev,
      totalPillsCrafted: prev.totalPillsCrafted + amount,
    }));
  }

  public incrementFishCaught(amount: number = 1) {
    return this.updateStats((prev) => ({
      ...prev,
      totalFishCaught: prev.totalFishCaught + amount,
    }));
  }

  public incrementChessWin() {
    return this.updateStats((prev) => ({
      ...prev,
      totalChessWins: prev.totalChessWins + 1,
    }));
  }

  public syncCultivationStats(level: number, danDienLevel: number, meridiansCount: number) {
    return this.updateStats((prev) => ({
      ...prev,
      maxLevel: Math.max(prev.maxLevel, level),
      danDienLevel: Math.max(prev.danDienLevel, danDienLevel),
      meridiansUnlockedCount: Math.max(prev.meridiansUnlockedCount, meridiansCount),
    }));
  }

  public equipTitle(title: string | null) {
    return this.updateStats((prev) => ({
      ...prev,
      equippedTitle: title,
    }));
  }

  /**
   * Calculates permanent passive bonuses unlocked from claimed achievements.
   * Each claimed achievement grants +1.5% ATK, +1.5% DEF, +1.5% HP, and +0.5% Crit permanently.
   */
  public getPermanentMilestoneSummary(): {
    claimedCount: number;
    totalCount: number;
    atkPct: number;
    defPct: number;
    hpPct: number;
    critPct: number;
    titleAtkPct: number;
    titleCritPct: number;
    equippedTitle: string | null;
  } {
    const stats = this.getStats();
    const claimedCount = Array.isArray(stats.claimedAchievementIds) ? stats.claimedAchievementIds.length : 0;
    const titleAtkPct = stats.equippedTitle ? 5 : 0;
    const titleCritPct = stats.equippedTitle ? 3 : 0;
    return {
      claimedCount,
      totalCount: ACHIEVEMENTS_LIST.length,
      atkPct: Number((claimedCount * 1.5).toFixed(1)),
      defPct: Number((claimedCount * 1.5).toFixed(1)),
      hpPct: Number((claimedCount * 1.5).toFixed(1)),
      critPct: Number((claimedCount * 0.5).toFixed(1)),
      titleAtkPct,
      titleCritPct,
      equippedTitle: stats.equippedTitle,
    };
  }

  /**
   * Calculates total stat multiplier adjustments from permanent milestones, equipped title & active temporary buffs
   */
  public getActiveBuffMultipliers(): {
    atkMultiplier: number;
    defMultiplier: number;
    critBonusPct: number;
    hpMultiplier: number;
    goldMultiplier: number;
  } {
    const stats = this.getStats();
    const permanent = this.getPermanentMilestoneSummary();
    const now = Date.now();
    let atkAdd = permanent.atkPct + permanent.titleAtkPct;
    let defAdd = permanent.defPct;
    let critAdd = permanent.critPct + permanent.titleCritPct;
    let hpAdd = permanent.hpPct;
    let goldAdd = 0;

    stats.activeBuffs.forEach((buff) => {
      if (buff.expiresAt > now) {
        if (buff.atkPct) atkAdd += buff.atkPct;
        if (buff.defPct) defAdd += buff.defPct;
        if (buff.critPct) critAdd += buff.critPct;
        if (buff.hpPct) hpAdd += buff.hpPct;
        if (buff.goldPct) goldAdd += buff.goldPct;
      }
    });

    return {
      atkMultiplier: 1 + atkAdd / 100,
      defMultiplier: 1 + defAdd / 100,
      critBonusPct: critAdd,
      hpMultiplier: 1 + hpAdd / 100,
      goldMultiplier: 1 + goldAdd / 100,
    };
  }
}

export const achievementManager = new AchievementManager();

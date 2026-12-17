/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface HerbSeedConfig {
  id: string;
  name: string;
  icon: string;
  durationMs: number;
  durationLabel: string;
  minLevel: number;
  yieldHerbs: number;
  yieldStones: number;
  yieldBreakthroughPills: number;
  yieldExp: number;
  yieldZhenQi: number;
  description: string;
}

export const HERB_SEEDS: HerbSeedConfig[] = [
  {
    id: "HUYET_SAM",
    name: "Huyết Sâm Linh Căn",
    icon: "🪵",
    durationMs: 3 * 60 * 1000, // 3 mins
    durationLabel: "3 Phút",
    minLevel: 1,
    yieldHerbs: 4,
    yieldStones: 0,
    yieldBreakthroughPills: 0,
    yieldExp: 35,
    yieldZhenQi: 20,
    description: "Linh sâm đỏ thẫm hấp thụ linh khí thổ nhưỡng, dược liệu chưng cất Đan Dược Trị Thương."
  },
  {
    id: "U_LINH_THAO",
    name: "U Linh Dạ Thảo",
    icon: "🌿",
    durationMs: 8 * 60 * 1000, // 8 mins
    durationLabel: "8 Phút",
    minLevel: 5,
    yieldHerbs: 8,
    yieldStones: 1,
    yieldBreakthroughPills: 0,
    yieldExp: 80,
    yieldZhenQi: 50,
    description: "Linh thảo phát sáng trong đêm, dùng chế tạo Thái Ất Hồi Pháp Linh Đan bổ sung MP."
  },
  {
    id: "BACH_NIEN_LINH_CHI",
    name: "Bách Niên Tử Chi",
    icon: "🍄",
    durationMs: 15 * 60 * 1000, // 15 mins
    durationLabel: "15 Phút",
    minLevel: 10,
    yieldHerbs: 16,
    yieldStones: 3,
    yieldBreakthroughPills: 0,
    yieldExp: 180,
    yieldZhenQi: 150,
    description: "Linh chi trăm năm tích tụ tinh hoa trời đất, đại bổ nguyên khí và đả thông kinh mạch."
  },
  {
    id: "THAT_DIEP_NHAT_CHI",
    name: "Thất Diệp Nhất Chi Hoa",
    icon: "🌸",
    durationMs: 30 * 60 * 1000, // 30 mins
    durationLabel: "30 Phút",
    minLevel: 20,
    yieldHerbs: 28,
    yieldStones: 6,
    yieldBreakthroughPills: 1,
    yieldExp: 450,
    yieldZhenQi: 400,
    description: "Bông hoa thần diệu 7 lá, dùng luyện chế các loại thần đan cao giai và phá cảnh."
  },
  {
    id: "CUU_CHUYEN_KIM_LIEN",
    name: "Cửu Chuyển Kim Liên",
    icon: "🪷",
    durationMs: 60 * 60 * 1000, // 60 mins
    durationLabel: "60 Phút",
    minLevel: 30,
    yieldHerbs: 50,
    yieldStones: 12,
    yieldBreakthroughPills: 1,
    yieldExp: 1000,
    yieldZhenQi: 900,
    description: "Bảo liên hoàng kim 9 cánh sinh trưởng nơi linh tuyền, dược lực kinh người giúp đột phá."
  },
  {
    id: "THIEN_NIEN_HA_THU_O",
    name: "Thiên Niên Hà Thủ Ô",
    icon: "🌱",
    durationMs: 120 * 60 * 1000, // 120 mins
    durationLabel: "2 Giờ",
    minLevel: 40,
    yieldHerbs: 85,
    yieldStones: 25,
    yieldBreakthroughPills: 2,
    yieldExp: 2500,
    yieldZhenQi: 2000,
    description: "Hà thủ ô nghìn năm hóa hình, đệ nhất thánh dược thiên địa giúp tăng tiến tu vi thần tốc."
  }
];

export interface GardenPlot {
  plotIndex: number;
  isUnlocked: boolean;
  unlockLevel: number;
  unlockCostGold: number;
  seedId: string | null;
  plantedAt: number;
  targetFinishAt: number;
  waterCount: number; // Max 3 times, each speeds up by 20%
}

export interface GardenHarvestResult {
  herbs: number;
  stones: number;
  breakthroughPills: number;
  exp: number;
  zhenQi: number;
  harvestedNames: string[];
}

const STORAGE_KEY = "tutien_spirit_garden_v1";

const DEFAULT_PLOTS: GardenPlot[] = [
  { plotIndex: 0, isUnlocked: true, unlockLevel: 1, unlockCostGold: 0, seedId: null, plantedAt: 0, targetFinishAt: 0, waterCount: 0 },
  { plotIndex: 1, isUnlocked: true, unlockLevel: 1, unlockCostGold: 0, seedId: null, plantedAt: 0, targetFinishAt: 0, waterCount: 0 },
  { plotIndex: 2, isUnlocked: false, unlockLevel: 10, unlockCostGold: 200, seedId: null, plantedAt: 0, targetFinishAt: 0, waterCount: 0 },
  { plotIndex: 3, isUnlocked: false, unlockLevel: 20, unlockCostGold: 500, seedId: null, plantedAt: 0, targetFinishAt: 0, waterCount: 0 },
  { plotIndex: 4, isUnlocked: false, unlockLevel: 30, unlockCostGold: 1000, seedId: null, plantedAt: 0, targetFinishAt: 0, waterCount: 0 },
  { plotIndex: 5, isUnlocked: false, unlockLevel: 40, unlockCostGold: 2000, seedId: null, plantedAt: 0, targetFinishAt: 0, waterCount: 0 },
];

export class SpiritGardenManager {
  private static instance: SpiritGardenManager;
  private plots: GardenPlot[];
  private listeners: Array<() => void> = [];

  private constructor() {
    this.plots = this.loadPlots();
  }

  public static getInstance(): SpiritGardenManager {
    if (!SpiritGardenManager.instance) {
      SpiritGardenManager.instance = new SpiritGardenManager();
    }
    return SpiritGardenManager.instance;
  }

  private loadPlots(): GardenPlot[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: GardenPlot[] = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === 6) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Failed to load spirit garden:", e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_PLOTS));
  }

  public savePlots(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.plots));
      this.notifyListeners();
    } catch (e) {
      console.warn("Failed to save spirit garden:", e);
    }
  }

  public getPlots(playerLevel: number = 1): GardenPlot[] {
    // Auto unlock plots if player level meets threshold
    let changed = false;
    this.plots.forEach((p) => {
      if (!p.isUnlocked && playerLevel >= p.unlockLevel) {
        p.isUnlocked = true;
        changed = true;
      }
    });
    if (changed) {
      this.savePlots();
    }
    return this.plots.map((p) => ({ ...p }));
  }

  public unlockPlotWithGold(plotIndex: number, currentGold: number): { success: boolean; cost: number; message: string } {
    const plot = this.plots[plotIndex];
    if (!plot) return { success: false, cost: 0, message: "Ô đất không tồn tại!" };
    if (plot.isUnlocked) return { success: false, cost: 0, message: "Ô đất này đã mở khóa!" };

    if (currentGold < plot.unlockCostGold) {
      return { success: false, cost: 0, message: `Không đủ Vàng! Cần ${plot.unlockCostGold} Vàng để khai hoang ô đất này.` };
    }

    plot.isUnlocked = true;
    this.savePlots();
    return {
      success: true,
      cost: plot.unlockCostGold,
      message: `Đã khai hoang thành công Dược Điền số ${plotIndex + 1}!`
    };
  }

  public plantSeed(plotIndex: number, seedId: string, playerLevel: number): { success: boolean; message: string } {
    const plot = this.plots[plotIndex];
    if (!plot || !plot.isUnlocked) {
      return { success: false, message: "Ô đất chưa được mở khóa!" };
    }
    if (plot.seedId) {
      return { success: false, message: "Ô đất này đang trồng linh thảo khác!" };
    }

    const seed = HERB_SEEDS.find((s) => s.id === seedId);
    if (!seed) return { success: false, message: "Linh chủng không tồn tại!" };
    if (playerLevel < seed.minLevel) {
      return { success: false, message: `Cần đạt Cấp ${seed.minLevel} để gieo trồng [${seed.name}]!` };
    }

    const now = Date.now();
    plot.seedId = seedId;
    plot.plantedAt = now;
    plot.targetFinishAt = now + seed.durationMs;
    plot.waterCount = 0;

    this.savePlots();
    return { success: true, message: `Đã gieo trồng [${seed.name}], dự kiến thu hoạch sau ${seed.durationLabel}!` };
  }

  public autoPlantAll(playerLevel: number): { plantedCount: number; message: string } {
    // Find best available seed for this player level
    const availableSeeds = HERB_SEEDS.filter((s) => playerLevel >= s.minLevel);
    if (availableSeeds.length === 0) return { plantedCount: 0, message: "Không có hạt giống phù hợp!" };
    
    // Choose highest tier available seed
    const bestSeed = availableSeeds[availableSeeds.length - 1];

    let count = 0;
    const now = Date.now();
    this.plots.forEach((plot) => {
      if (plot.isUnlocked && !plot.seedId) {
        plot.seedId = bestSeed.id;
        plot.plantedAt = now;
        plot.targetFinishAt = now + bestSeed.durationMs;
        plot.waterCount = 0;
        count++;
      }
    });

    if (count > 0) {
      this.savePlots();
      return {
        plantedCount: count,
        message: `Đã tự động gieo trồng [${bestSeed.name}] vào ${count} ô dược điền còn trống!`
      };
    }
    return { plantedCount: 0, message: "Không còn ô dược điền nào trống!" };
  }

  public waterPlot(plotIndex: number): { success: boolean; message: string } {
    const plot = this.plots[plotIndex];
    if (!plot || !plot.isUnlocked || !plot.seedId) {
      return { success: false, message: "Ô đất trống, không thể tưới nước!" };
    }

    const now = Date.now();
    if (now >= plot.targetFinishAt) {
      return { success: false, message: "Linh thảo đã chín mùi, hãy thu hoạch ngay!" };
    }

    if (plot.waterCount >= 3) {
      return { success: false, message: "Linh thảo đã được tưới tối đa 3 lần linh tuyền!" };
    }

    const remaining = plot.targetFinishAt - now;
    const speedReduction = Math.round(remaining * 0.25); // reduce 25% of remaining time
    plot.targetFinishAt -= speedReduction;
    plot.waterCount++;

    this.savePlots();
    return {
      success: true,
      message: `Tưới Linh Tuyền thành công! Thời gian sinh trưởng rút ngắn thêm ${Math.round(speedReduction / 1000)} giây!`
    };
  }

  public waterAll(): { successCount: number; message: string } {
    let count = 0;
    const now = Date.now();
    this.plots.forEach((plot) => {
      if (plot.isUnlocked && plot.seedId && now < plot.targetFinishAt && plot.waterCount < 3) {
        const remaining = plot.targetFinishAt - now;
        const reduction = Math.round(remaining * 0.25);
        plot.targetFinishAt -= reduction;
        plot.waterCount++;
        count++;
      }
    });

    if (count > 0) {
      this.savePlots();
      return { successCount: count, message: `Đã tưới Linh Tuyền cho ${count} ô dược thảo!` };
    }
    return { successCount: 0, message: "Các linh thảo đã đạt tối đa lượt tưới hoặc đã chín!" };
  }

  public harvestPlot(plotIndex: number): { success: boolean; result?: GardenHarvestResult; message: string } {
    const plot = this.plots[plotIndex];
    if (!plot || !plot.isUnlocked || !plot.seedId) {
      return { success: false, message: "Ô đất trống!" };
    }

    const now = Date.now();
    if (now < plot.targetFinishAt) {
      const waitSec = Math.ceil((plot.targetFinishAt - now) / 1000);
      return { success: false, message: `Linh thảo chưa chín! Cần thêm ${waitSec} giây.` };
    }

    const seed = HERB_SEEDS.find((s) => s.id === plot.seedId);
    if (!seed) {
      plot.seedId = null;
      this.savePlots();
      return { success: false, message: "Linh thảo bị lỗi!" };
    }

    const result: GardenHarvestResult = {
      herbs: seed.yieldHerbs,
      stones: seed.yieldStones,
      breakthroughPills: seed.yieldBreakthroughPills,
      exp: seed.yieldExp,
      zhenQi: seed.yieldZhenQi,
      harvestedNames: [seed.name]
    };

    // Reset plot
    plot.seedId = null;
    plot.plantedAt = 0;
    plot.targetFinishAt = 0;
    plot.waterCount = 0;

    this.savePlots();
    return {
      success: true,
      result,
      message: `Thu hoạch thành công [${seed.name}]! Nhận +${result.herbs} Thảo Dược, +${result.stones} Đá Cường Hóa, +${result.exp} EXP!`
    };
  }

  public harvestAll(): { success: boolean; result?: GardenHarvestResult; count: number; message: string } {
    const now = Date.now();
    let totalHerbs = 0;
    let totalStones = 0;
    let totalPills = 0;
    let totalExp = 0;
    let totalZhenQi = 0;
    const harvestedNames: string[] = [];
    let count = 0;

    this.plots.forEach((plot) => {
      if (plot.isUnlocked && plot.seedId && now >= plot.targetFinishAt) {
        const seed = HERB_SEEDS.find((s) => s.id === plot.seedId);
        if (seed) {
          totalHerbs += seed.yieldHerbs;
          totalStones += seed.yieldStones;
          totalPills += seed.yieldBreakthroughPills;
          totalExp += seed.yieldExp;
          totalZhenQi += seed.yieldZhenQi;
          harvestedNames.push(seed.name);
          count++;
        }
        plot.seedId = null;
        plot.plantedAt = 0;
        plot.targetFinishAt = 0;
        plot.waterCount = 0;
      }
    });

    if (count > 0) {
      this.savePlots();
      const result: GardenHarvestResult = {
        herbs: totalHerbs,
        stones: totalStones,
        breakthroughPills: totalPills,
        exp: totalExp,
        zhenQi: totalZhenQi,
        harvestedNames
      };
      return {
        success: true,
        result,
        count,
        message: `Đã thu hoạch ${count} linh thảo! Nhận +${totalHerbs} Thảo Dược, +${totalStones} Đá, +${totalExp} EXP, +${totalZhenQi} Chân Khí!`
      };
    }
    return { success: false, count: 0, message: "Chưa có linh thảo nào chín mùi để thu hoạch!" };
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach((l) => {
      try {
        l();
      } catch (e) {
        console.error("Garden listener error:", e);
      }
    });
  }
}

export const spiritGardenManager = SpiritGardenManager.getInstance();

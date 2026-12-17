/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CauldronRecipe {
  id: string;
  name: string;
  icon: string;
  outputName: string;
  outputCount: number;
  outputType: "HP_PILL" | "MP_PILL" | "BREAKTHROUGH_PILL" | "PET_PILL" | "ZHENQI" | "GRAND_PILL";
  durationMinutes: number;
  costHerbs: number;
  costStones: number;
  costGold: number;
  levelReq: number;
  description: string;
  color: string;
  bgGlow: string;
  rewardHpPills?: number;
  rewardMpPills?: number;
  rewardBreakthroughPills?: number;
  rewardPetExp?: number;
  rewardZhenQi?: number;
  rewardExp?: number;
  rewardGold?: number;
}

export const CAULDRON_RECIPES: CauldronRecipe[] = [
  {
    id: "rec_hp",
    name: "Bồi Nguyên Hoạt Huyết Đan",
    icon: "💊",
    outputName: "Bồi Nguyên Đan (HP)",
    outputCount: 5,
    outputType: "HP_PILL",
    durationMinutes: 5,
    costHerbs: 5,
    costStones: 2,
    costGold: 100,
    levelReq: 1,
    description: "Đan dược bồi bổ khí huyết sơ cấp, chưng cất 5 phút sinh ra x5 viên Bồi Nguyên Đan hồi phục sinh mệnh.",
    color: "text-rose-300",
    bgGlow: "from-rose-950/40 to-slate-950",
    rewardHpPills: 5,
  },
  {
    id: "rec_mp",
    name: "Thái Ất Hồi Khí Linh Đan",
    icon: "🧪",
    outputName: "Linh Lực Đan (MP)",
    outputCount: 5,
    outputType: "MP_PILL",
    durationMinutes: 5,
    costHerbs: 5,
    costStones: 2,
    costGold: 100,
    levelReq: 1,
    description: "Ngưng tụ linh khí thanh sạch vào đan hoàn, sau 5 phút sinh ra x5 viên Linh Lực Đan hồi phục pháp lực.",
    color: "text-cyan-300",
    bgGlow: "from-cyan-950/40 to-slate-950",
    rewardMpPills: 5,
  },
  {
    id: "rec_breakthrough",
    name: "Cửu Chuyển Phá Cảnh Đan",
    icon: "🔮",
    outputName: "Phá Cảnh Đan (+25% Đột Phá)",
    outputCount: 2,
    outputType: "BREAKTHROUGH_PILL",
    durationMinutes: 15,
    costHerbs: 10,
    costStones: 5,
    costGold: 350,
    levelReq: 10,
    description: "Đan dược cực phẩm trợ lực phá vỡ bình cảnh tu vi, chưng cất 15 phút sinh ra x2 viên Phá Cảnh Đan.",
    color: "text-amber-300",
    bgGlow: "from-amber-950/40 to-slate-950",
    rewardBreakthroughPills: 2,
  },
  {
    id: "rec_linh_phach",
    name: "Linh Phách Tụ Hồn Đan",
    icon: "🐾",
    outputName: "Tụ Hồn Đan (+400 Pet EXP & +160 Chân Khí)",
    outputCount: 2,
    outputType: "PET_PILL",
    durationMinutes: 12,
    costHerbs: 9,
    costStones: 4,
    costGold: 320,
    levelReq: 12,
    description: "Dưỡng hồn linh thú kết hợp dẫn khí nhập thể, sau 12 phút nhận +400 Pet EXP và +160 Chân Khí.",
    color: "text-lime-300",
    bgGlow: "from-lime-950/40 to-slate-950",
    rewardPetExp: 400,
    rewardZhenQi: 160,
    rewardExp: 540,
    rewardGold: 300,
  },
  {
    id: "rec_thanh_tam_bang",
    name: "Thanh Tâm Băng Phách Đan",
    icon: "❄️",
    outputName: "Băng Phách Đan (x4 Thuốc MP & +120 Chân Khí)",
    outputCount: 4,
    outputType: "MP_PILL",
    durationMinutes: 15,
    costHerbs: 11,
    costStones: 5,
    costGold: 420,
    levelReq: 16,
    description: "Chưng cất từ tuyết liên hàn sơn, thu về x4 Thuốc MP, +120 Chân Khí và +680 EXP.",
    color: "text-sky-300",
    bgGlow: "from-sky-950/40 to-slate-950",
    rewardMpPills: 4,
    rewardZhenQi: 120,
    rewardExp: 680,
    rewardGold: 380,
  },
  {
    id: "rec_pet",
    name: "Thú Linh Bồi Nguyên Đan",
    icon: "🍖",
    outputName: "Thú Linh Đan (+900 Pet EXP)",
    outputCount: 3,
    outputType: "PET_PILL",
    durationMinutes: 20,
    costHerbs: 12,
    costStones: 6,
    costGold: 500,
    levelReq: 18,
    description: "Luyện hóa tinh huyết dã thú và dược liệu quý báu tẩm bổ linh thú, tăng mạnh kinh nghiệm và độ thân thiết.",
    color: "text-emerald-300",
    bgGlow: "from-emerald-950/40 to-slate-950",
    rewardPetExp: 900,
  },
  {
    id: "rec_zhenqi",
    name: "Tẩy Tủy Tụ Khí Hoàn",
    icon: "🌀",
    outputName: "Chân Khí Hoàn (+700 Chân Khí)",
    outputCount: 2,
    outputType: "ZHENQI",
    durationMinutes: 30,
    costHerbs: 16,
    costStones: 8,
    costGold: 800,
    levelReq: 25,
    description: "Dược hoàn tẩy trừ tạp chất kinh mạch, trực tiếp hóa thành 700 điểm Chân Khí đả thông kinh lạc.",
    color: "text-teal-300",
    bgGlow: "from-teal-950/40 to-slate-950",
    rewardZhenQi: 700,
  },
  {
    id: "rec_luyen_thien",
    name: "Cửu Dương Luyện Thể Đan",
    icon: "❤️‍🔥",
    outputName: "Luyện Thể Đan (+240 Chân Khí & x2 HP/MP)",
    outputCount: 2,
    outputType: "ZHENQI",
    durationMinutes: 40,
    costHerbs: 22,
    costStones: 11,
    costGold: 1300,
    levelReq: 28,
    description: "Kết hợp hỏa hầu dương khí rèn giũa gân cốt, sau 40 phút thu về +240 Chân Khí, +1,800 EXP cùng x2 Thuốc HP & x2 Thuốc MP.",
    color: "text-orange-300",
    bgGlow: "from-orange-950/50 to-slate-950",
    rewardZhenQi: 240,
    rewardExp: 1800,
    rewardGold: 1000,
    rewardHpPills: 2,
    rewardMpPills: 2,
  },
  {
    id: "rec_van_phap",
    name: "Vạn Pháp Quy Tông Đan",
    icon: "☯️",
    outputName: "Vạn Pháp Đan (+360 Chân Khí & +2 Phá Cảnh)",
    outputCount: 2,
    outputType: "ZHENQI",
    durationMinutes: 45,
    costHerbs: 25,
    costStones: 13,
    costGold: 1650,
    levelReq: 32,
    description: "Đan phương bí truyền Ngũ Hành Đạo Tông, 45 phút tinh luyện ban thưởng +360 Chân Khí, +2,400 EXP & +2 Phá Cảnh Đan.",
    color: "text-indigo-300",
    bgGlow: "from-indigo-950/50 to-slate-950",
    rewardZhenQi: 360,
    rewardExp: 2400,
    rewardGold: 1500,
    rewardBreakthroughPills: 2,
  },
  {
    id: "rec_grand",
    name: "Hỗn Độn Thái Sơ Thần Đan",
    icon: "👑",
    outputName: "Thần Đan (EXP + Vàng + Phá Cảnh)",
    outputCount: 1,
    outputType: "GRAND_PILL",
    durationMinutes: 60,
    costHerbs: 30,
    costStones: 15,
    costGold: 2000,
    levelReq: 35,
    description: "Chí bảo đan đạo! Hòa quyện ngũ hành linh khí, ban thưởng +3,000 Tu Vi EXP, +2,500 Vàng và +2 Phá Cảnh Đan.",
    color: "text-yellow-200",
    bgGlow: "from-yellow-950/50 to-amber-950/40",
    rewardExp: 3000,
    rewardGold: 2500,
    rewardBreakthroughPills: 2,
    rewardHpPills: 3,
    rewardMpPills: 3,
  },
  {
    id: "rec_thai_co",
    name: "Thái Cổ Long Hồn Kim Đan",
    icon: "🌟",
    outputName: "Kim Đan Chí Tôn (+3 Phá Cảnh & +5,500 EXP)",
    outputCount: 1,
    outputType: "GRAND_PILL",
    durationMinutes: 90,
    costHerbs: 42,
    costStones: 20,
    costGold: 3200,
    levelReq: 45,
    description: "Đỉnh cao của Đan Đạo! 90 phút tinh luyện long hồn chi khí, ban thưởng +5,500 EXP, +4,000 Vàng, +3 Phá Cảnh Đan & +800 Pet EXP.",
    color: "text-rose-200",
    bgGlow: "from-rose-950/60 to-amber-950/50",
    rewardExp: 5500,
    rewardGold: 4000,
    rewardBreakthroughPills: 3,
    rewardHpPills: 5,
    rewardMpPills: 5,
    rewardPetExp: 800,
    rewardZhenQi: 400,
  },
  {
    id: "rec_cuu_tieu_do_kiep",
    name: "Cửu Tiêu Độ Kiếp Kim Đan",
    icon: "🌠",
    outputName: "Độ Kiếp Kim Đan (+4 Phá Cảnh & +8,500 EXP)",
    outputCount: 1,
    outputType: "GRAND_PILL",
    durationMinutes: 120,
    costHerbs: 55,
    costStones: 28,
    costGold: 4800,
    levelReq: 50,
    description: "Thần phẩm Cửu Chuyển Kim Đan vượt Lôi Kiếp! Sau 120 phút thu hoạch +8,500 EXP, +6,000 Vàng, +4 Phá Cảnh Đan, +600 Chân Khí & +1,200 Pet EXP.",
    color: "text-amber-200",
    bgGlow: "from-amber-950/70 to-rose-950/60",
    rewardExp: 8500,
    rewardGold: 6000,
    rewardBreakthroughPills: 4,
    rewardHpPills: 6,
    rewardMpPills: 6,
    rewardPetExp: 1200,
    rewardZhenQi: 600,
  },
  {
    id: "rec_loikiep_toithe",
    name: "Lôi Kiếp Tôi Thể Hoàn",
    icon: "⚡",
    outputName: "Tôi Thể Hoàn (+220 Chân Khí & +2 Phá Cảnh)",
    outputCount: 2,
    outputType: "ZHENQI",
    durationMinutes: 25,
    costHerbs: 15,
    costStones: 7,
    costGold: 680,
    levelReq: 22,
    description: "Dùng thảo dược nhiễm lôi khí rèn đúc thể phách trong 25 phút, thu hoạch +900 EXP, +550 Vàng, +220 Chân Khí & +2 Phá Cảnh Đan.",
    color: "text-violet-300",
    bgGlow: "from-violet-950/50 to-slate-950",
    rewardExp: 900,
    rewardGold: 550,
    rewardZhenQi: 220,
    rewardBreakthroughPills: 2,
  },
  {
    id: "rec_hongmong_taohoa",
    name: "Hồng Mông Tạo Hóa Tiên Đan",
    icon: "🌌",
    outputName: "Hồng Mông Đan (+12,000 EXP & +5 Phá Cảnh)",
    outputCount: 1,
    outputType: "GRAND_PILL",
    durationMinutes: 150,
    costHerbs: 68,
    costStones: 35,
    costGold: 6500,
    levelReq: 55,
    description: "Đỉnh phong đan đạo Hồng Mông! Ủ luyện 150 phút thu về +12,000 EXP, +8,500 Vàng, +5 Phá Cảnh Đan, +900 Chân Khí, +1,600 Pet EXP & x7 HP/MP.",
    color: "text-fuchsia-200",
    bgGlow: "from-fuchsia-950/70 to-amber-950/50",
    rewardExp: 12000,
    rewardGold: 8500,
    rewardBreakthroughPills: 5,
    rewardHpPills: 7,
    rewardMpPills: 7,
    rewardPetExp: 1600,
    rewardZhenQi: 900,
  },
];

export interface CauldronSlot {
  slotIndex: number;
  name: string;
  isUnlocked: boolean;
  unlockLevelReq: number;
  unlockGoldCost: number;
  activeRecipeId: string | null;
  startedAt: number | null;
  targetFinishAt: number | null;
  durationMinutes: number;
  speedBoostCount: number; // max 2 times (-25% time per stone boost)
}

const STORAGE_KEY = "tutien_offline_cauldron_v1";

export interface CauldronHarvestResult {
  recipeName: string;
  outputName: string;
  outputType: CauldronRecipe["outputType"];
  outputCount: number;
  expGained: number;
  goldGained: number;
  hpPills: number;
  mpPills: number;
  breakthroughPills: number;
  petExpGained: number;
  zhenQiGained: number;
}

export class OfflineCauldronManager {
  private static instance: OfflineCauldronManager;
  private slots: CauldronSlot[] = [];

  private constructor() {
    this.loadState();
  }

  public static getInstance(): OfflineCauldronManager {
    if (!OfflineCauldronManager.instance) {
      OfflineCauldronManager.instance = new OfflineCauldronManager();
    }
    return OfflineCauldronManager.instance;
  }

  private getDefaultSlots(): CauldronSlot[] {
    return [
      {
        slotIndex: 0,
        name: "Lô Đan Sơ Giai (Đan Lô 1)",
        isUnlocked: true,
        unlockLevelReq: 1,
        unlockGoldCost: 0,
        activeRecipeId: null,
        startedAt: null,
        targetFinishAt: null,
        durationMinutes: 0,
        speedBoostCount: 0,
      },
      {
        slotIndex: 1,
        name: "Lô Đan Huyền Hỏa (Đan Lô 2)",
        isUnlocked: false,
        unlockLevelReq: 20,
        unlockGoldCost: 1000,
        activeRecipeId: null,
        startedAt: null,
        targetFinishAt: null,
        durationMinutes: 0,
        speedBoostCount: 0,
      },
      {
        slotIndex: 2,
        name: "Lô Đan Thái Sơ (Đan Lô 3)",
        isUnlocked: false,
        unlockLevelReq: 40,
        unlockGoldCost: 3000,
        activeRecipeId: null,
        startedAt: null,
        targetFinishAt: null,
        durationMinutes: 0,
        speedBoostCount: 0,
      },
    ];
  }

  private loadState(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === 3) {
          this.slots = parsed;
          return;
        }
      }
    } catch (e) {
      console.warn("Failed to load cauldron slots:", e);
    }
    this.slots = this.getDefaultSlots();
  }

  private saveState(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.slots));
    } catch (e) {
      console.warn("Failed to save cauldron slots:", e);
    }
  }

  public getSlots(): CauldronSlot[] {
    return this.slots;
  }

  public unlockSlot(slotIndex: number, playerLevel: number, playerGold: number): { success: boolean; message: string; cost: number } {
    const slot = this.slots[slotIndex];
    if (!slot) return { success: false, message: "Lò luyện không tồn tại!", cost: 0 };
    if (slot.isUnlocked) return { success: false, message: "Lò luyện đã mở khóa từ trước!", cost: 0 };

    const unlockedByLevel = playerLevel >= slot.unlockLevelReq;
    if (!unlockedByLevel && playerGold < slot.unlockGoldCost) {
      return {
        success: false,
        message: `Chưa đủ điều kiện! Cần đạt Cấp ${slot.unlockLevelReq} hoặc tiêu hao ${slot.unlockGoldCost.toLocaleString()} Vàng để mở khóa.`,
        cost: 0,
      };
    }

    const actualCost = unlockedByLevel ? 0 : slot.unlockGoldCost;
    slot.isUnlocked = true;
    this.saveState();
    return {
      success: true,
      message: unlockedByLevel
        ? `Đạt cảnh giới Cấp ${slot.unlockLevelReq}+, khai mở miễn phí ${slot.name}!`
        : `Mở khóa thành công ${slot.name} (-${actualCost.toLocaleString()} Vàng)!`,
      cost: actualCost,
    };
  }

  public startBrew(slotIndex: number, recipeId: string): { success: boolean; message: string } {
    const slot = this.slots[slotIndex];
    if (!slot) return { success: false, message: "Lò luyện không tồn tại!" };
    if (!slot.isUnlocked) return { success: false, message: "Lò luyện chưa mở khóa!" };
    if (slot.activeRecipeId) return { success: false, message: "Lò luyện đang bận chưng cất đan dược!" };

    const recipe = CAULDRON_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return { success: false, message: "Công thức không hợp lệ!" };

    const now = Date.now();
    const durationMs = recipe.durationMinutes * 60 * 1000;

    slot.activeRecipeId = recipe.id;
    slot.startedAt = now;
    slot.durationMinutes = recipe.durationMinutes;
    slot.targetFinishAt = now + durationMs;
    slot.speedBoostCount = 0;

    this.saveState();
    return {
      success: true,
      message: `Đã đưa nguyên liệu vào ${slot.name}, bắt đầu đốt lửa luyện ${recipe.name}!`,
    };
  }

  public boostFire(slotIndex: number, stonesAvailable: number): { success: boolean; message: string; stonesUsed: number } {
    const slot = this.slots[slotIndex];
    if (!slot || !slot.activeRecipeId || !slot.targetFinishAt) {
      return { success: false, message: "Không có đan dược đang nấu để thúc hỏa!", stonesUsed: 0 };
    }

    if (slot.speedBoostCount >= 2) {
      return { success: false, message: "Lò này đã được gia cố hỏa lực tối đa!", stonesUsed: 0 };
    }

    if (stonesAvailable < 2) {
      return { success: false, message: "Cần x2 Đá Cường Hóa để gia tăng linh hỏa!", stonesUsed: 0 };
    }

    const remainingMs = Math.max(0, slot.targetFinishAt - Date.now());
    const reducedMs = Math.round(remainingMs * 0.35); // reduce remaining by 35%
    slot.targetFinishAt = slot.targetFinishAt - reducedMs;
    slot.speedBoostCount += 1;

    this.saveState();
    return {
      success: true,
      message: `Đốt linh hỏa thành công! Giảm bớt ${Math.round(reducedMs / 60000)} phút thời gian chờ.`,
      stonesUsed: 2,
    };
  }

  public isSlotFinished(slotIndex: number): boolean {
    const slot = this.slots[slotIndex];
    if (!slot || !slot.activeRecipeId || !slot.targetFinishAt) return false;
    return Date.now() >= slot.targetFinishAt;
  }

  public harvestSlot(slotIndex: number): CauldronHarvestResult | null {
    const slot = this.slots[slotIndex];
    if (!slot || !slot.activeRecipeId || !slot.targetFinishAt) return null;
    if (Date.now() < slot.targetFinishAt) return null;

    const recipe = CAULDRON_RECIPES.find((r) => r.id === slot.activeRecipeId);
    if (!recipe) return null;

    let hpPills = recipe.rewardHpPills ?? 0;
    let mpPills = recipe.rewardMpPills ?? 0;
    let breakthroughPills = recipe.rewardBreakthroughPills ?? 0;
    let petExpGained = recipe.rewardPetExp ?? 0;
    let zhenQiGained = recipe.rewardZhenQi ?? 0;
    let expGained = recipe.rewardExp ?? Math.round(recipe.durationMinutes * 45);
    let goldGained = recipe.rewardGold ?? Math.round(recipe.durationMinutes * 25);

    const hasExplicitRewards =
      recipe.rewardHpPills !== undefined ||
      recipe.rewardMpPills !== undefined ||
      recipe.rewardBreakthroughPills !== undefined ||
      recipe.rewardPetExp !== undefined ||
      recipe.rewardZhenQi !== undefined;

    if (!hasExplicitRewards) {
      if (recipe.outputType === "HP_PILL") {
        hpPills = recipe.outputCount;
      } else if (recipe.outputType === "MP_PILL") {
        mpPills = recipe.outputCount;
      } else if (recipe.outputType === "BREAKTHROUGH_PILL") {
        breakthroughPills = recipe.outputCount;
      } else if (recipe.outputType === "PET_PILL") {
        petExpGained = recipe.outputCount * 300;
      } else if (recipe.outputType === "ZHENQI") {
        zhenQiGained = recipe.outputCount * 350;
      } else if (recipe.outputType === "GRAND_PILL") {
        expGained = 3000;
        goldGained = 2500;
        breakthroughPills = 2;
        hpPills = 3;
        mpPills = 3;
      }
    }

    const result: CauldronHarvestResult = {
      recipeName: recipe.name,
      outputName: recipe.outputName,
      outputType: recipe.outputType,
      outputCount: recipe.outputCount,
      expGained,
      goldGained,
      hpPills,
      mpPills,
      breakthroughPills,
      petExpGained,
      zhenQiGained,
    };

    // Reset slot
    slot.activeRecipeId = null;
    slot.startedAt = null;
    slot.targetFinishAt = null;
    slot.durationMinutes = 0;
    slot.speedBoostCount = 0;

    this.saveState();
    return result;
  }
}

export const offlineCauldronManager = OfflineCauldronManager.getInstance();

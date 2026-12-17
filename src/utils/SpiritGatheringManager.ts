/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SpiritArrayTier {
  tier: number;
  name: string;
  icon: string;
  title: string;
  description: string;
  offlineRateBonusPct: number; // e.g. 15 = +15%
  inGameHpPerSec: number;
  inGameMpPerSec: number;
  passiveBonusDesc: string;
  costGold: number;
  costStones: number;
  costHerbs: number;
  minPlayerLevel: number;
  color: string;
  border: string;
  bgGlow: string;
}

export const SPIRIT_ARRAY_TIERS: SpiritArrayTier[] = [
  {
    tier: 1,
    name: "Tụ Khí Tiểu Trận",
    icon: "🌀",
    title: "Phàm Trận Nhập Đạo",
    description: "Trận pháp dẫn dắt thiên địa linh khí sơ khai quanh động phủ, ngưng tụ thanh khí giúp tâm cảnh an bình.",
    offlineRateBonusPct: 15,
    inGameHpPerSec: 8,
    inGameMpPerSec: 4,
    passiveBonusDesc: "+15% Tốc độ tu vi & Chân khí bế quan ngoại tuyến",
    costGold: 500,
    costStones: 5,
    costHerbs: 10,
    minPlayerLevel: 5,
    color: "text-emerald-300",
    border: "border-emerald-500/40",
    bgGlow: "from-emerald-950/40 to-slate-950",
  },
  {
    tier: 2,
    name: "Tam Tài Hóa Khí Trận",
    icon: "☯️",
    title: "Thiên Địa Nhân Hợp",
    description: "Hợp nhất ba luồng linh mạch Thiên Địa Nhân quy về đan điền, gia tăng tốc độ tích lũy chân nguyên.",
    offlineRateBonusPct: 30,
    inGameHpPerSec: 18,
    inGameMpPerSec: 9,
    passiveBonusDesc: "+30% Thu hoạch bế quan, giảm 5% tiêu hao MP khi dùng chiêu",
    costGold: 1500,
    costStones: 12,
    costHerbs: 25,
    minPlayerLevel: 10,
    color: "text-teal-300",
    border: "border-teal-500/40",
    bgGlow: "from-teal-950/40 to-slate-950",
  },
  {
    tier: 3,
    name: "Tứ Tượng Thần Vận Trận",
    icon: "🐉",
    title: "Tứ Linh Hộ Đạo",
    description: "Triệu hoán linh uy Thanh Long, Bạch Hổ, Chu Tước, Huyền Vũ trấn thủ 4 hướng động phủ.",
    offlineRateBonusPct: 45,
    inGameHpPerSec: 32,
    inGameMpPerSec: 16,
    passiveBonusDesc: "+45% Thu hoạch bế quan, tự động ngưng kết +1 Đá Cường Hóa mỗi giờ",
    costGold: 3500,
    costStones: 22,
    costHerbs: 55,
    minPlayerLevel: 16,
    color: "text-cyan-300",
    border: "border-cyan-500/40",
    bgGlow: "from-cyan-950/40 to-slate-950",
  },
  {
    tier: 4,
    name: "Ngũ Hành Hồi Hoàn Trận",
    icon: "⭐",
    title: "Ngũ Khí Triều Nguyên",
    description: "Ngũ hành Kim Mộc Thủy Hỏa Thổ tương sinh bất diệt, linh khí cuồn cuộn không dứt.",
    offlineRateBonusPct: 60,
    inGameHpPerSec: 50,
    inGameMpPerSec: 25,
    passiveBonusDesc: "+60% Thu hoạch bế quan, +6% Sát thương toàn hệ ngũ hành",
    costGold: 7000,
    costStones: 40,
    costHerbs: 100,
    minPlayerLevel: 24,
    color: "text-blue-300",
    border: "border-blue-500/40",
    bgGlow: "from-blue-950/40 to-slate-950",
  },
  {
    tier: 5,
    name: "Lục Hợp Càn Khôn Trận",
    icon: "🪐",
    title: "Lục Hợp Thông Thiên",
    description: "Trận nhãn mở rộng không gian thứ nguyên, thông linh địa mạch vạn trượng dưới lòng núi.",
    offlineRateBonusPct: 80,
    inGameHpPerSec: 75,
    inGameMpPerSec: 38,
    passiveBonusDesc: "+80% Thu hoạch bế quan, tự động ngưng kết +2 Đá Cường Hóa mỗi giờ",
    costGold: 13000,
    costStones: 70,
    costHerbs: 180,
    minPlayerLevel: 32,
    color: "text-indigo-300",
    border: "border-indigo-500/50",
    bgGlow: "from-indigo-950/40 to-slate-950",
  },
  {
    tier: 6,
    name: "Thất Tinh Bắc Đẩu Trận",
    icon: "✨",
    title: "Tinh Hà Quang Diệu",
    description: "Dẫn ánh sáng thất tinh bắc đẩu rọi chiếu vào động phủ, tẩy tủy phạt mao, gia tăng hộ thể.",
    offlineRateBonusPct: 100,
    inGameHpPerSec: 105,
    inGameMpPerSec: 55,
    passiveBonusDesc: "+100% Thu hoạch bế quan (Gấp đôi), +8% Kháng tất cả hiệu ứng khống chế",
    costGold: 22000,
    costStones: 110,
    costHerbs: 280,
    minPlayerLevel: 40,
    color: "text-purple-300",
    border: "border-purple-500/50",
    bgGlow: "from-purple-950/40 to-slate-950",
  },
  {
    tier: 7,
    name: "Bát Quái Cực Linh Trận",
    icon: "🔮",
    title: "Động Phủ Phúc Địa",
    description: "Càn Khôn Chấn Tốn Khảm Ly Cấn Đoài tương hợp tuyệt luân, biến sơn cốc phàm thành phúc địa cửu châu.",
    offlineRateBonusPct: 125,
    inGameHpPerSec: 140,
    inGameMpPerSec: 72,
    passiveBonusDesc: "+125% Thu hoạch bế quan, ngưng tụ 1 Đan Dược Thần Hiệu mỗi 2 giờ",
    costGold: 35000,
    costStones: 160,
    costHerbs: 420,
    minPlayerLevel: 48,
    color: "text-fuchsia-300",
    border: "border-fuchsia-500/50",
    bgGlow: "from-fuchsia-950/40 to-slate-950",
  },
  {
    tier: 8,
    name: "Cửu Cung Thần Diệu Trận",
    icon: "🏛️",
    title: "Vạn Cổ Đạo Vận",
    description: "Đạo văn thời viễn cổ hiển lộ, ngưng kết hư không thành linh dịch tinh hoa rót vào nguyên anh.",
    offlineRateBonusPct: 155,
    inGameHpPerSec: 185,
    inGameMpPerSec: 95,
    passiveBonusDesc: "+155% Thu hoạch bế quan, tự động ngưng kết +3 Đá Cường Hóa mỗi giờ",
    costGold: 55000,
    costStones: 240,
    costHerbs: 620,
    minPlayerLevel: 56,
    color: "text-amber-300",
    border: "border-amber-500/60",
    bgGlow: "from-amber-950/40 to-slate-950",
  },
  {
    tier: 9,
    name: "Thập Phương Quy Nhất Trận",
    icon: "⚡",
    title: "Cửu Trọng Thiên Nhãn",
    description: "Xé toạc giới bích, dẫn cửu thiên linh tuyền đổ xuống đỉnh đầu, khai mở linh đài đệ thập trọng.",
    offlineRateBonusPct: 190,
    inGameHpPerSec: 240,
    inGameMpPerSec: 125,
    passiveBonusDesc: "+190% Thu hoạch bế quan, +12% Công kích & Phòng ngự toàn diện",
    costGold: 85000,
    costStones: 350,
    costHerbs: 900,
    minPlayerLevel: 65,
    color: "text-rose-300",
    border: "border-rose-500/70",
    bgGlow: "from-rose-950/50 to-slate-950",
  },
  {
    tier: 10,
    name: "Hỗn Độn Thái Sơ Đại Trận",
    icon: "👑",
    title: "Chí Tôn Tạo Hóa",
    description: "Trận pháp cực hạn thế gian! Động phủ thăng hoa thành Thần Giới Thu Nhỏ, sinh ra hỗn độn linh khí bất tận.",
    offlineRateBonusPct: 250,
    inGameHpPerSec: 320,
    inGameMpPerSec: 170,
    passiveBonusDesc: "+250% Thu hoạch bế quan (+3.5 lần), sinh ra Phá Cảnh Đan & Chân Tinh Thạch!",
    costGold: 140000,
    costStones: 500,
    costHerbs: 1400,
    minPlayerLevel: 75,
    color: "text-yellow-200",
    border: "border-yellow-400/80",
    bgGlow: "from-yellow-950/60 via-amber-950/40 to-slate-950",
  },
];

const STORAGE_KEY_SPIRIT_ARRAY = "tutien_spirit_array_v1";
const STORAGE_KEY_BASIN_LAST_CLAIM = "tutien_spirit_basin_last_claim_v1";
const MAX_BASIN_HOURS = 12; // Capped at 12 hours of ambient condensation

export interface SpiritBasinReward {
  hoursCondensed: number;
  zhenQi: number;
  exp: number;
  stones: number;
  herbs: number;
}

export class SpiritGatheringManager {
  private static instance: SpiritGatheringManager;

  private constructor() {}

  public static getInstance(): SpiritGatheringManager {
    if (!SpiritGatheringManager.instance) {
      SpiritGatheringManager.instance = new SpiritGatheringManager();
    }
    return SpiritGatheringManager.instance;
  }

  public getArrayTierLevel(): number {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SPIRIT_ARRAY);
      if (raw) {
        const val = parseInt(raw, 10);
        if (!isNaN(val) && val >= 1 && val <= SPIRIT_ARRAY_TIERS.length) {
          return val;
        }
      }
    } catch {}
    return 1; // Default to Tier 1
  }

  public setArrayTierLevel(tier: number): void {
    const clamped = Math.max(1, Math.min(SPIRIT_ARRAY_TIERS.length, tier));
    try {
      localStorage.setItem(STORAGE_KEY_SPIRIT_ARRAY, clamped.toString());
    } catch {}
  }

  public getCurrentTier(): SpiritArrayTier {
    const tierLvl = this.getArrayTierLevel();
    return SPIRIT_ARRAY_TIERS[tierLvl - 1] || SPIRIT_ARRAY_TIERS[0];
  }

  public getNextTier(): SpiritArrayTier | null {
    const tierLvl = this.getArrayTierLevel();
    if (tierLvl >= SPIRIT_ARRAY_TIERS.length) return null;
    return SPIRIT_ARRAY_TIERS[tierLvl];
  }

  /**
   * Returns offline bonus multiplier: e.g. Tier 1 = 1.15 (+15%), Tier 2 = 1.30 (+30%), Tier 10 = 3.50 (+250%)
   */
  public getOfflineMultiplier(): number {
    const tier = this.getCurrentTier();
    return 1 + (tier.offlineRateBonusPct / 100);
  }

  public getLastBasinClaimTimestamp(): number {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_BASIN_LAST_CLAIM);
      if (raw) {
        const ts = Number(raw);
        if (!isNaN(ts) && ts > 0) return ts;
      }
    } catch {}
    const now = Date.now();
    this.setLastBasinClaimTimestamp(now);
    return now;
  }

  public setLastBasinClaimTimestamp(ts: number): void {
    try {
      localStorage.setItem(STORAGE_KEY_BASIN_LAST_CLAIM, ts.toString());
    } catch {}
  }

  /**
   * Calculate pending condensation in the Spirit Basin
   */
  public getPendingBasinReward(): SpiritBasinReward {
    const lastClaim = this.getLastBasinClaimTimestamp();
    const now = Date.now();
    const diffHours = Math.max(0, (now - lastClaim) / (1000 * 3600));
    const cappedHours = Math.min(MAX_BASIN_HOURS, diffHours);

    const currentTier = this.getCurrentTier();
    const tierLvl = currentTier.tier;

    // Base rates per hour
    const zhenQiPerHour = 150 + tierLvl * 80;
    const expPerHour = 300 + tierLvl * 150;
    const stonesPerHour = tierLvl >= 3 ? Math.floor(tierLvl / 2) : 0;
    const herbsPerHour = tierLvl >= 2 ? Math.floor(tierLvl * 1.5) : 0;

    return {
      hoursCondensed: parseFloat(cappedHours.toFixed(1)),
      zhenQi: Math.round(zhenQiPerHour * cappedHours),
      exp: Math.round(expPerHour * cappedHours),
      stones: Math.round(stonesPerHour * cappedHours),
      herbs: Math.round(herbsPerHour * cappedHours),
    };
  }

  public claimBasin(): SpiritBasinReward {
    const reward = this.getPendingBasinReward();
    this.setLastBasinClaimTimestamp(Date.now());
    return reward;
  }
}

export const spiritGatheringManager = SpiritGatheringManager.getInstance();

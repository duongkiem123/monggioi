/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Rarity, Item } from "../types";
import { createRandomItem } from "./gameData";
import { companionManager } from "../models/CompanionSystem";

export interface ExpeditionDestination {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  bannerGradient: string;
  borderColor: string;
  minLevel: number;
  durationMinutes: number;
  durationLabel: string;
  goldMin: number;
  goldMax: number;
  stonesMin: number;
  stonesMax: number;
  herbsMin: number;
  herbsMax: number;
  exp: number;
  zhenQi: number;
  breakthroughPills: number;
  dropEquipmentRarity?: Rarity;
  description: string;
  flavorEvents: string[];
}

export const EXPEDITION_DESTINATIONS: ExpeditionDestination[] = [
  {
    id: "THAI_SON",
    name: "Thái Sơn Kiếm Quật",
    subtitle: "Quật đá chôn giấu tàn kiếm cổ",
    icon: "🏔️",
    bannerGradient: "from-amber-950/60 via-slate-900 to-yellow-950/40",
    borderColor: "border-amber-500/40",
    minLevel: 10,
    durationMinutes: 30,
    durationLabel: "30 Phút",
    goldMin: 600,
    goldMax: 1000,
    stonesMin: 4,
    stonesMax: 8,
    herbsMin: 5,
    herbsMax: 10,
    exp: 1200,
    zhenQi: 500,
    breakthroughPills: 0,
    dropEquipmentRarity: Rarity.TOT,
    description: "Hang động vách đá Thái Sơn nơi các bậc tiền bối đời trước để lại kiếm ý và bảo thạch.",
    flavorEvents: [
      "Tại canh hai: Phát hiện tàn trận phòng thủ thời cổ, phá giải trận nhãn thu được linh thạch.",
      "Tại canh ba: Gặp đàn dơi hút máu khổng lồ, xuất kiếm trảm diệt thu thập yêu hạch.",
      "Tại canh tư: Đả tọa trước bia đá khắc kiếm phổ cổ xưa, lĩnh ngộ được tinh túy chiêu thức."
    ]
  },
  {
    id: "VO_LUONG_COC",
    name: "Đại Lý Vô Lượng Cốc",
    subtitle: "Bí cảnh bích thạch linh tuyền",
    icon: "🏞️",
    bannerGradient: "from-emerald-950/60 via-slate-900 to-teal-950/40",
    borderColor: "border-emerald-500/40",
    minLevel: 20,
    durationMinutes: 60,
    durationLabel: "1 Giờ",
    goldMin: 1500,
    goldMax: 2400,
    stonesMin: 8,
    stonesMax: 15,
    herbsMin: 15,
    herbsMax: 25,
    exp: 3000,
    zhenQi: 1200,
    breakthroughPills: 1,
    dropEquipmentRarity: Rarity.HIEM,
    description: "Thung lũng u tịch ẩn sâu trong núi non Tây Nam, cỏ thơm ngào ngạt, linh tuyền chảy róc rách.",
    flavorEvents: [
      "Vừa bước vào cốc: Hái được khóm Bách Niên Linh Chi mọc hoang bên vách thác nước.",
      "Nửa chặng đường: Gặp một vị dị nhân vân du chỉ điểm kinh mạch, chân khí đại tăng.",
      "Gần lúc kết thúc: Đào được rương đá chứa ngọc bội cổ thời Đại Lý để lại."
    ]
  },
  {
    id: "CON_LON_BANG_HUYET",
    name: "Côn Lôn Băng Tuyết Huyệt",
    subtitle: "Vực sâu vạn năm băng phong",
    icon: "❄️",
    bannerGradient: "from-cyan-950/60 via-slate-900 to-sky-950/40",
    borderColor: "border-cyan-500/40",
    minLevel: 30,
    durationMinutes: 120,
    durationLabel: "2 Giờ",
    goldMin: 3500,
    goldMax: 5000,
    stonesMin: 18,
    stonesMax: 28,
    herbsMin: 25,
    herbsMax: 40,
    exp: 7500,
    zhenQi: 3000,
    breakthroughPills: 1,
    dropEquipmentRarity: Rarity.HIEM,
    description: "Băng động hiểm trở nghìn năm phủ tuyết, nơi ẩn chứa Băng Tinh Thạch và thần đan phá cảnh.",
    flavorEvents: [
      "Băng giá thấu xương: Hấp thụ hàn khí Côn Lôn, rèn luyện tiên thể bất hoại.",
      "Trong sâu huyệt động: Giao chiến với Băng Phách Cự Hùng, đoạt được linh cốt ngàn năm.",
      "Khai mở thạch thất: Tìm thấy một bình Ngũ Hành Phá Cảnh Đan nguyên vẹn."
    ]
  },
  {
    id: "THUC_SON_KIEM_TRUNG",
    name: "Thục Sơn Kiếm Trủng",
    subtitle: "Nghĩa địa vạn thanh cổ kiếm",
    icon: "⚔️",
    bannerGradient: "from-purple-950/60 via-slate-900 to-indigo-950/40",
    borderColor: "border-purple-500/40",
    minLevel: 40,
    durationMinutes: 240,
    durationLabel: "4 Giờ",
    goldMin: 8000,
    goldMax: 12000,
    stonesMin: 35,
    stonesMax: 55,
    herbsMin: 45,
    herbsMax: 70,
    exp: 18000,
    zhenQi: 7500,
    breakthroughPills: 2,
    dropEquipmentRarity: Rarity.HUYEN_THOAI,
    description: "Vùng đất thiêng Thục Sơn nơi hàng vạn danh kiếm phi thăng hội tụ, sát khí cuồn cuộn.",
    flavorEvents: [
      "Kiếm khí rền vang: Trải qua vạn đạo kiếm ý tẩy lễ, tâm ma hoàn toàn tiêu biến.",
      "Khai phong cổ kiếm: Vô tình đánh thức kiếm linh thượng cổ, được truyền thụ chân truyền bí kíp.",
      "Tâm kiếm tương thông: Phát hiện một thanh thần binh tuyệt thế cắm sâu giữa lòng nham thạch."
    ]
  },
  {
    id: "CUU_TRONG_THIEN_KHUYET",
    name: "Cửu Trọng Thiên Khuyết",
    subtitle: "Tàn tích Tiên Giới Thượng Cổ",
    icon: "✨",
    bannerGradient: "from-amber-950/80 via-purple-950/70 to-rose-950/60",
    borderColor: "border-amber-400/60",
    minLevel: 50,
    durationMinutes: 480,
    durationLabel: "8 Giờ",
    goldMin: 20000,
    goldMax: 32000,
    stonesMin: 70,
    stonesMax: 110,
    herbsMin: 90,
    herbsMax: 140,
    exp: 45000,
    zhenQi: 20000,
    breakthroughPills: 4,
    dropEquipmentRarity: Rarity.HUYEN_THOAI,
    description: "Cung điện đổ nát trên chín tầng mây của Tiên Đế thượng cổ, chứa đựng cơ duyên nghịch thiên.",
    flavorEvents: [
      "Vượt qua Cửu Trọng Lôi Kiếp: Đạp mây bước vào Thiên Môn, linh khí tràn ngập lục phủ ngũ tạng.",
      "Vào Tàng Kinh Các Tiên Đế: Thu thập được vô vàn đan dược cực phẩm và chân khí tinh thuần.",
      "Chạm tay vào Thái Sơ Trận Pháp: Nhận lấy chúc phúc của Thượng Cổ Thần Linh, tu vi bùng nổ!"
    ]
  }
];

export interface ActiveExpedition {
  destinationId: string;
  companionId?: string;
  companionName?: string;
  companionPortrait?: string;
  departedAt: number;
  finishAt: number;
  isClaimed: boolean;
}

export interface ExpeditionClaimResult {
  destinationName: string;
  gold: number;
  stones: number;
  herbs: number;
  exp: number;
  zhenQi: number;
  breakthroughPills: number;
  equipment?: Item;
  companionBonus: boolean;
  logEntries: string[];
}

const STORAGE_KEY = "tutien_offline_expeditions_v1";

export class OfflineExpeditionManager {
  private static instance: OfflineExpeditionManager;
  private activeExpedition: ActiveExpedition | null = null;
  private listeners: Array<() => void> = [];

  private constructor() {
    this.activeExpedition = this.loadExpedition();
  }

  public static getInstance(): OfflineExpeditionManager {
    if (!OfflineExpeditionManager.instance) {
      OfflineExpeditionManager.instance = new OfflineExpeditionManager();
    }
    return OfflineExpeditionManager.instance;
  }

  private loadExpedition(): ActiveExpedition | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn("Failed to load active expedition:", e);
    }
    return null;
  }

  private saveExpedition(): void {
    try {
      if (this.activeExpedition) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.activeExpedition));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
      this.notifyListeners();
    } catch (e) {
      console.warn("Failed to save active expedition:", e);
    }
  }

  public getActiveExpedition(): ActiveExpedition | null {
    return this.activeExpedition ? { ...this.activeExpedition } : null;
  }

  public startExpedition(
    destinationId: string,
    playerLevel: number,
    companionId?: string
  ): { success: boolean; message: string } {
    if (this.activeExpedition && !this.activeExpedition.isClaimed) {
      return { success: false, message: "Đang có đội thám hiểm xuất phát, vui lòng chờ hoàn thành!" };
    }

    const destination = EXPEDITION_DESTINATIONS.find((d) => d.id === destinationId);
    if (!destination) {
      return { success: false, message: "Khu vực thám hiểm không tồn tại!" };
    }

    if (playerLevel < destination.minLevel) {
      return {
        success: false,
        message: `Cảnh giới chưa đủ! Cần đạt Cấp ${destination.minLevel} để tiến vào [${destination.name}].`
      };
    }

    let companionName: string | undefined;
    let companionPortrait: string | undefined;

    if (companionId) {
      const companions = companionManager.getCompanions();
      const comp = companions.find((c) => c.id === companionId && c.unlocked);
      if (comp) {
        companionName = comp.name;
        companionPortrait = comp.portrait;
      }
    }

    const now = Date.now();
    const finishAt = now + destination.durationMinutes * 60 * 1000;

    this.activeExpedition = {
      destinationId,
      companionId,
      companionName,
      companionPortrait,
      departedAt: now,
      finishAt,
      isClaimed: false
    };

    this.saveExpedition();
    return {
      success: true,
      message: `Đội thám hiểm đã xuất phát đến [${destination.name}]! Dự kiến trở về sau ${destination.durationLabel}.`
    };
  }

  public recallExpedition(): { success: boolean; message: string } {
    if (!this.activeExpedition) {
      return { success: false, message: "Không có chuyến thám hiểm nào đang diễn ra!" };
    }

    this.activeExpedition = null;
    this.saveExpedition();
    return {
      success: true,
      message: "Đã hủy và triệu hồi đội ngũ thám hiểm trở về an toàn!"
    };
  }

  public claimRewards(): { success: boolean; result?: ExpeditionClaimResult; message: string } {
    if (!this.activeExpedition) {
      return { success: false, message: "Không có chuyến thám hiểm nào cần nhận thưởng!" };
    }

    const now = Date.now();
    if (now < this.activeExpedition.finishAt) {
      const remainingSec = Math.ceil((this.activeExpedition.finishAt - now) / 1000);
      const m = Math.floor(remainingSec / 60);
      const s = remainingSec % 60;
      return {
        success: false,
        message: `Đội thám hiểm chưa trở về! Vui lòng chờ thêm ${m > 0 ? `${m} phút ` : ""}${s} giây.`
      };
    }

    const destination = EXPEDITION_DESTINATIONS.find((d) => d.id === this.activeExpedition?.destinationId);
    if (!destination) {
      this.activeExpedition = null;
      this.saveExpedition();
      return { success: false, message: "Dữ liệu khu vực thám hiểm không hợp lệ!" };
    }

    const hasCompanion = Boolean(this.activeExpedition.companionId);
    const bonusMult = hasCompanion ? 1.25 : 1.0; // +25% bonus when a companion travels along

    const rawGold = Math.round(destination.goldMin + Math.random() * (destination.goldMax - destination.goldMin));
    const rawStones = Math.round(destination.stonesMin + Math.random() * (destination.stonesMax - destination.stonesMin));
    const rawHerbs = Math.round(destination.herbsMin + Math.random() * (destination.herbsMax - destination.herbsMin));

    const gold = Math.round(rawGold * bonusMult);
    const stones = Math.round(rawStones * bonusMult);
    const herbs = Math.round(rawHerbs * bonusMult);
    const exp = Math.round(destination.exp * bonusMult);
    const zhenQi = Math.round(destination.zhenQi * bonusMult);
    const breakthroughPills = destination.breakthroughPills;

    // Roll equipment reward based on map rarity & expedition level
    let equipment: Item | undefined;
    if (destination.dropEquipmentRarity && Math.random() < 0.85) {
      const rolledRarity =
        destination.id === "CUU_TRONG_THIEN_KHUYET" && Math.random() < 0.4
          ? Rarity.THAN_THOAI
          : destination.dropEquipmentRarity;
      equipment = createRandomItem(rolledRarity, undefined, undefined, destination.minLevel);
    }

    // Build adventure log entries
    const logEntries: string[] = [
      `Khởi hành tại ${new Date(this.activeExpedition.departedAt).toLocaleTimeString("vi-VN")}: Đội ngũ tiến vào bí cảnh [${destination.name}].`,
      ...destination.flavorEvents
    ];
    if (hasCompanion && this.activeExpedition.companionName) {
      logEntries.push(
        `Đồng đội đồng hành [${this.activeExpedition.companionName}] phát huy sở trường, gia tăng +25% toàn bộ sản vật thu hoạch!`
      );
    }
    if (equipment) {
      logEntries.push(`Khai mở cổ trận thành công: Phát hiện trang bị quý hiếm [${equipment.name}]!`);
    }

    const result: ExpeditionClaimResult = {
      destinationName: destination.name,
      gold,
      stones,
      herbs,
      exp,
      zhenQi,
      breakthroughPills,
      equipment,
      companionBonus: hasCompanion,
      logEntries
    };

    // Clear active expedition after claiming
    this.activeExpedition = null;
    this.saveExpedition();

    return {
      success: true,
      result,
      message: `Thám hiểm [${destination.name}] thành công viên mãn! Nhận vô số bảo vật!`
    };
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
        console.error("Expedition listener error:", e);
      }
    });
  }
}

export const offlineExpeditionManager = OfflineExpeditionManager.getInstance();

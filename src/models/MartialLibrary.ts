/**
 * Martial Arts Library (Thư Viện Võ Học)
 */

import { ElementType, Rarity, SectName } from "../types";

export interface MartialArtSecret {
  id: string;
  name: string;
  sect: SectName | "Thượng Cổ" | "Cửu Thiên";
  element: ElementType;
  rarity: Rarity;
  type: "CHƯỞNG PHÁP" | "KIẾM PHÁP" | "ĐAO PHÁP" | "THẦN THÔNG" | "TÂM PHÁP" | "KHÍ CÔNG";
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export const ALL_MARTIAL_SECRETS: MartialArtSecret[] = [
  // Kim
  { id: "sec_1", name: "Đại La Kim Cang Chưởng", sect: "Thiếu Lâm", element: ElementType.KIM, rarity: Rarity.THUONG, type: "CHƯỞNG PHÁP", description: "Chưởng pháp dũng mãnh đập nát đá tảng.", unlocked: true },
  { id: "sec_2", name: "La Hán Trận Kiếm", sect: "Thiếu Lâm", element: ElementType.KIM, rarity: Rarity.THUONG, type: "KIẾM PHÁP", description: "Vận kiếm trận 18 vị La Hán kiên cố.", unlocked: true },
  { id: "sec_3", name: "Dịch Cân Kinh Thần Thức", sect: "Thiếu Lâm", element: ElementType.KIM, rarity: Rarity.HIEM, type: "TÂM PHÁP", description: "Tăng cường gân cốt linh lực tràn trề.", unlocked: true },
  { id: "sec_4", name: "Kim Cang Bất Hoại Thần Công", sect: "Thiếu Lâm", element: ElementType.KIM, rarity: Rarity.HUYEN_THOAI, type: "KHÍ CÔNG", description: "Thân thể như kim cương, đao thương bất nhập.", unlocked: false },

  // Mộc
  { id: "sec_5", name: "Đả Cẩu Bổng Trận", sect: "Cái Bang", element: ElementType.MOC, rarity: Rarity.THUONG, type: "ĐAO PHÁP", description: "Gậy đả cẩu biến hóa khôn lường.", unlocked: true },
  { id: "sec_6", name: "Vạn Mộc Hồi Xuân Thuật", sect: "Tự Do" as any, element: ElementType.MOC, rarity: Rarity.HIEM, type: "TÂM PHÁP", description: "Hồi sinh linh khí từ hoa cỏ thiên nhiên.", unlocked: true },
  { id: "sec_7", name: "Mộc Linh Tiên Trận", sect: "Nga My", element: ElementType.MOC, rarity: Rarity.HIEM, type: "THẦN THÔNG", description: "Trói buộc quái vật trong rễ cây linh mộc.", unlocked: false },

  // Thủy
  { id: "sec_8", name: "Nga My Thanh Tuyết Kiếm", sect: "Nga My", element: ElementType.THUY, rarity: Rarity.THUONG, type: "KIẾM PHÁP", description: "Kiếm khí nhẹ nhàng như sương sớm.", unlocked: true },
  { id: "sec_9", name: "Băng Bào Cửu Phong Trận", sect: "Nga My", element: ElementType.THUY, rarity: Rarity.HIEM, type: "THẦN THÔNG", description: "Triệu hoán mưa đá đóng băng phạm vi rộng.", unlocked: false },
  { id: "sec_10", name: "Hàn Băng Thần Chưởng", sect: "Thượng Cổ", element: ElementType.THUY, rarity: Rarity.HUYEN_THOAI, type: "CHƯỞNG PHÁP", description: "Chưởng lực đông cứng huyết mạch kẻ thù.", unlocked: false },

  // Hỏa
  { id: "sec_11", name: "Hàng Long Cập Nguyệt Chưởng", sect: "Cái Bang", element: ElementType.HOA, rarity: Rarity.THUONG, type: "CHƯỞNG PHÁP", description: "Hàng Long Thập Bát Chưởng hỏa táng toàn diện.", unlocked: true },
  { id: "sec_12", name: "Cửu Dương Tiên Khí Thần Công", sect: "Cửu Thiên", element: ElementType.HOA, rarity: Rarity.HUYEN_THOAI, type: "KHÍ CÔNG", description: "Hỏa linh nội công rực cháy như mặt trời.", unlocked: false },

  // Thổ
  { id: "sec_13", name: "Đường Môn Bão Sương Ám Khí", sect: "Đường Môn", element: ElementType.THO, rarity: Rarity.THUONG, type: "THẦN THÔNG", description: "Ám khí phi đao ngập trời.", unlocked: true },
  { id: "sec_14", name: "Thập Phương Đại Địa Trận", sect: "Thượng Cổ", element: ElementType.THO, rarity: Rarity.HIEM, type: "TÂM PHÁP", description: "Tường đá trồi lên ngăn chặn viễn trình sát thương.", unlocked: false },
  {
    id: "sec_vkqt_1011",
    name: "Bí Tịch: Vạn Kiếm Quy Tông",
    sect: "Hoa Sơn",
    element: ElementType.THO,
    rarity: Rarity.THAN_THOAI,
    type: "KIẾM PHÁP",
    description: "Tuyệt kỹ trấn phái tối thượng của phái Hoa Sơn cấp độ 100. Kiếm khí mọc từ lòng đất thành Kiếm Trận, tích trữ uy lực và bộc phát vạn kiếm diệt địch.",
    unlocked: true,
    unlockedAt: "Level 100 Bí Tịch Quest",
  },

  // Expansion Entries to reach 50 entries
  ...Array.from({ length: 36 }).map((_, i) => {
    const idx = i + 15;
    const sects: (SectName | "Thượng Cổ" | "Cửu Thiên")[] = ["Thiếu Lâm", "Cái Bang", "Đường Môn", "Nga My", "Hoa Sơn", "Thượng Cổ", "Cửu Thiên"];
    const elements = [ElementType.KIM, ElementType.MOC, ElementType.THUY, ElementType.HOA, ElementType.THO];
    const types: ("CHƯỞNG PHÁP" | "KIẾM PHÁP" | "ĐAO PHÁP" | "THẦN THÔNG" | "TÂM PHÁP" | "KHÍ CÔNG")[] = ["CHƯỞNG PHÁP", "KIẾM PHÁP", "ĐAO PHÁP", "THẦN THÔNG", "TÂM PHÁP", "KHÍ CÔNG"];
    const rarities = [Rarity.THUONG, Rarity.HIEM, Rarity.HUYEN_THOAI];

    const s = sects[i % sects.length];
    const e = elements[i % elements.length];
    const t = types[i % types.length];
    const r = rarities[i % rarities.length];

    return {
      id: `sec_${idx}`,
      name: `${s} ${t} - Quyển ${i + 1}`,
      sect: s,
      element: e,
      rarity: r,
      type: t,
      description: `Bí kíp võ học truyền thừa của ${s}, tu luyện đến đỉnh cao biến hóa vô cùng.`,
      unlocked: i < 6, // Unlocked first few entries for good progress feel
    };
  }),
];

export interface LibraryMilestone {
  reqPct: number; // Percentage required e.g., 10, 25, 50, 75, 100
  title: string;
  bonusAtk: number;
  bonusHp: number;
  bonusCrit: number;
  description: string;
}

export const LIBRARY_MILESTONES: LibraryMilestone[] = [
  { reqPct: 10, title: "Sơ Nhập Võ Học", bonusAtk: 15, bonusHp: 100, bonusCrit: 0.02, description: "Tăng +15 Tấn Công, +100 HP, +2% Bạo Kích" },
  { reqPct: 25, title: "Sưu Tầm Tập Sự", bonusAtk: 40, bonusHp: 300, bonusCrit: 0.04, description: "Tăng +40 Tấn Công, +300 HP, +4% Bạo Kích" },
  { reqPct: 50, title: "Người Sưu Tầm Bí Kiếp", bonusAtk: 90, bonusHp: 600, bonusCrit: 0.06, description: "Tăng +90 Tấn Công, +600 HP, +6% Bạo Kích" },
  { reqPct: 75, title: "Võ Học Đại Sư", bonusAtk: 180, bonusHp: 1200, bonusCrit: 0.08, description: "Tăng +180 Tấn Công, +1200 HP, +8% Bạo Kích" },
  { reqPct: 100, title: "Bậc Thầy Võ Học Tụ Bảo", bonusAtk: 350, bonusHp: 2500, bonusCrit: 0.12, description: "Tăng +350 Tấn Công, +2500 HP, +12% Bạo Kích" },
];

export class MartialLibraryManager {
  private static instance: MartialLibraryManager;
  private secrets: MartialArtSecret[] = ALL_MARTIAL_SECRETS;

  private constructor() {
    this.loadFromStorage();
  }

  public static getInstance(): MartialLibraryManager {
    if (!MartialLibraryManager.instance) {
      MartialLibraryManager.instance = new MartialLibraryManager();
    }
    return MartialLibraryManager.instance;
  }

  public getSecrets(): MartialArtSecret[] {
    return this.secrets;
  }

  public unlockSecret(secretId: string): { success: boolean; message: string } {
    const sec = this.secrets.find((s) => s.id === secretId);
    if (!sec) return { success: false, message: "Không tìm thấy bí kíp!" };
    if (sec.unlocked) return { success: false, message: "Bí kíp đã thu thập trước đó." };

    sec.unlocked = true;
    sec.unlockedAt = new Date().toLocaleDateString("vi-VN");
    this.saveToStorage();
    return { success: true, message: `🎉 Mở khóa thành công bí kíp võ học: ${sec.name}!` };
  }

  public getCollectionStats(): { total: number; unlockedCount: number; percentage: number } {
    const total = this.secrets.length;
    const unlockedCount = this.secrets.filter((s) => s.unlocked).length;
    const percentage = Math.round((unlockedCount / total) * 100);
    return { total, unlockedCount, percentage };
  }

  public getActiveMilestoneBonus(): { title: string; bonusAtk: number; bonusHp: number; bonusCrit: number } {
    const { percentage } = this.getCollectionStats();
    let title = "Tân Thủ Võ Lâm";
    let bonusAtk = 0;
    let bonusHp = 0;
    let bonusCrit = 0;

    for (const ms of LIBRARY_MILESTONES) {
      if (percentage >= ms.reqPct) {
        title = ms.title;
        bonusAtk = ms.bonusAtk;
        bonusHp = ms.bonusHp;
        bonusCrit = ms.bonusCrit;
      }
    }

    return { title, bonusAtk, bonusHp, bonusCrit };
  }

  private saveToStorage() {
    try {
      localStorage.setItem("tutien_library_data", JSON.stringify(this.secrets));
    } catch (e) {
      console.error("Failed to save library data", e);
    }
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem("tutien_library_data");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.secrets = parsed;
        }
      }
    } catch (e) {
      console.error("Failed to load library data", e);
    }
  }
}

export const martialLibraryManager = MartialLibraryManager.getInstance();

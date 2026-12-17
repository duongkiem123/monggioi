/**
 * Companion System (Tuyển Mộ Đồng Đội)
 */

import { ElementType, SectName } from "../types";

export interface CompanionSkill {
  id: string;
  name: string;
  description: string;
  damageMultiplier: number;
  mpCost: number;
  icon: string;
  cooldownSeconds: number;
}

export type CompanionStatus = "IN_PARTY" | "MEDITATING" | "IDLE";

export interface Companion {
  id: string;
  name: string;
  title: string;
  sect: SectName | "Tự Do";
  element: ElementType;
  story: string;
  portrait: string; // Emoji or sprite character
  level: number;
  exp: number;
  maxExp: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  atk: number;
  def: number;
  crit: number;
  status: CompanionStatus; // IN_PARTY (max 2), MEDITATING (passive exp), IDLE
  specialSkill: CompanionSkill;
  unlocked: boolean;
  recruitRequirement?: string;
  bondLevel?: number; // Độ Ăn Ý (1..10)
  bondExp?: number;
}

export const INITIAL_COMPANIONS: Companion[] = [
  {
    id: "comp_luc_mon_yen",
    name: "Lục Môn Yến",
    title: "Thanh Lăng Tiên Tử",
    sect: "Nga My",
    element: ElementType.THUY,
    story: "Nữ tu Nga My Phái tài hoa xuất chúng, sở hữu kiếm pháp như sương mai thanh khiết.",
    portrait: "🧝‍♀️",
    level: 1,
    exp: 0,
    maxExp: 100,
    hp: 220,
    maxHp: 220,
    mp: 120,
    maxMp: 120,
    atk: 28,
    def: 12,
    crit: 0.08,
    status: "IN_PARTY",
    unlocked: true,
    specialSkill: {
      id: "comp_skill_1",
      name: "Nga My Trận Tuyết Kiếm",
      description: "Tung kiếm khí đóng băng kẻ địch và hồi phục 15% HP cho đồng đội.",
      damageMultiplier: 2.2,
      mpCost: 20,
      icon: "❄️",
      cooldownSeconds: 6,
    },
  },
  {
    id: "comp_trieu_lang_phong",
    name: "Triệu Lăng Phong",
    title: "Cuồng Bão Đao Thần",
    sect: "Cái Bang",
    element: ElementType.HOA,
    story: "Nghĩa sĩ Cái Bang dũng cảm phóng khoáng, dùng Đáng Cẩu Bổng và Hàng Long Chưởng lừng lẫy.",
    portrait: "🧙‍♂️",
    level: 1,
    exp: 0,
    maxExp: 100,
    hp: 280,
    maxHp: 280,
    mp: 80,
    maxMp: 80,
    atk: 36,
    def: 16,
    crit: 0.12,
    status: "IN_PARTY",
    unlocked: true,
    specialSkill: {
      id: "comp_skill_2",
      name: "Hàng Long Liệt Sương Chưởng",
      description: "Chưởng ra rồng lửa thiêu đốt diện rộng gây sát thương bạo kích.",
      damageMultiplier: 2.8,
      mpCost: 30,
      icon: "🐉",
      cooldownSeconds: 8,
    },
  },
  {
    id: "comp_lam_thien_kiem",
    name: "Lâm Thiên Kiếm",
    title: "Hoa Sơn Kiếm Khách",
    sect: "Hoa Sơn",
    element: ElementType.KIM,
    story: "Đệ tử Hoa Sơn xuất thần nhập hóa, kiếm khí xé gió nhanh như chớp.",
    portrait: "🧑‍🌾",
    level: 1,
    exp: 0,
    maxExp: 100,
    hp: 200,
    maxHp: 200,
    mp: 100,
    maxMp: 100,
    atk: 42,
    def: 10,
    crit: 0.15,
    status: "MEDITATING",
    unlocked: true,
    specialSkill: {
      id: "comp_skill_3",
      name: "Độc Cô Cửu Kiếm Quét Sạch",
      description: "Tấn công điểm yếu kẻ địch, xuyên 50% giáp.",
      damageMultiplier: 3.2,
      mpCost: 25,
      icon: "⚔️",
      cooldownSeconds: 7,
    },
  },
  {
    id: "comp_thanh_song",
    name: "Mộc Thanh Song",
    title: "Dược Vương Độc Cô",
    sect: "Tự Do",
    element: ElementType.MOC,
    story: "Truyền nhân Dược Vương Cốc am hiểu thảo dược và trùng độc y thuật kỳ diệu.",
    portrait: "👩‍⚕️",
    level: 1,
    exp: 0,
    maxExp: 100,
    hp: 250,
    maxHp: 250,
    mp: 150,
    maxMp: 150,
    atk: 22,
    def: 14,
    crit: 0.05,
    status: "MEDITATING",
    unlocked: true,
    specialSkill: {
      id: "comp_skill_4",
      name: "Vạn Độc Linh Sương Trận",
      description: "Hồi HP liên tục cho cả đội và làm độc kẻ địch xung quanh.",
      damageMultiplier: 1.8,
      mpCost: 35,
      icon: "🌿",
      cooldownSeconds: 10,
    },
  },
  {
    id: "comp_cuu_loi",
    name: "Cửu Lôi Đạo Nhân",
    title: "Lôi Đình Chân Nhân",
    sect: "Tự Do",
    element: ElementType.THO,
    story: "Đạo sĩ ẩn tu đỉnh núi Cửu Lôi, thao túng thiên lôi giáng xuống diệt trừ ma quỷ.",
    portrait: "🧙",
    level: 1,
    exp: 0,
    maxExp: 100,
    hp: 230,
    maxHp: 230,
    mp: 140,
    maxMp: 140,
    atk: 38,
    def: 15,
    crit: 0.1,
    status: "IDLE",
    unlocked: true,
    specialSkill: {
      id: "comp_skill_5",
      name: "Cửu Thiên Lôi Chấn Trận",
      description: "Sấm sét giáng xuống làm choáng quái vật trong 3 giây.",
      damageMultiplier: 2.6,
      mpCost: 30,
      icon: "⚡",
      cooldownSeconds: 9,
    },
  },
  {
    id: "comp_duong_thieu_anh",
    name: "Đường Thiểu Anh",
    title: "Đường Môn Ám Khí Vương",
    sect: "Đường Môn",
    element: ElementType.MOC,
    story: "Cao thủ Đường Môn tinh thông cơ quan ám khí và bẫy độc chết người.",
    portrait: "🥷",
    level: 1,
    exp: 0,
    maxExp: 100,
    hp: 190,
    maxHp: 190,
    mp: 110,
    maxMp: 110,
    atk: 45,
    def: 8,
    crit: 0.2,
    status: "IDLE",
    unlocked: false,
    recruitRequirement: "Gia nhập Đường Môn hoặc Đạt Cấp 15",
    specialSkill: {
      id: "comp_skill_6",
      name: "Bao Vũ Lê Hoa Châm",
      description: "Bắn ra vạn kim châm độc gây sát thương liên tục.",
      damageMultiplier: 2.2,
      mpCost: 25,
      icon: "🎯",
      cooldownSeconds: 8,
    },
  },
  {
    id: "comp_ha_hau_kiet",
    name: "Hạ Hầu Kiệt",
    title: "Kim Cang Kim La Hán",
    sect: "Thiếu Lâm",
    element: ElementType.KIM,
    story: "Võ tăng Thiếu Lâm luyện thành Kim Cang Bất Hoại Thân, phòng thủ kiên cố như vách đá.",
    portrait: "👲",
    level: 1,
    exp: 0,
    maxExp: 100,
    hp: 400,
    maxHp: 400,
    mp: 70,
    maxMp: 70,
    atk: 25,
    def: 30,
    crit: 0.05,
    status: "IDLE",
    unlocked: false,
    recruitRequirement: "Đạt Thành Tựu Trảm 5 Yêu Vương",
    specialSkill: {
      id: "comp_skill_7",
      name: "Kim Cang Phục Ma Khí",
      description: "Phát ra khí kình làm choáng quái vật xung quanh.",
      damageMultiplier: 1.8,
      mpCost: 20,
      icon: "🛡️",
      cooldownSeconds: 10,
    },
  },
  {
    id: "comp_phuong_tuyet_bang",
    name: "Phượng Tuyết Băng",
    title: "Băng Sương Vu Nữ",
    sect: "Tự Do",
    element: ElementType.THUY,
    story: "Kỳ nhân Cực Bắc Tuyết Sơn sở hữu tiên pháp triệu hoán Băng Long.",
    portrait: "👸",
    level: 1,
    exp: 0,
    maxExp: 100,
    hp: 260,
    maxHp: 260,
    mp: 160,
    maxMp: 160,
    atk: 40,
    def: 12,
    crit: 0.14,
    status: "IDLE",
    unlocked: false,
    recruitRequirement: "Cần Hoàn Thành Nhiệm Vụ Kỳ Ngộ Tuyết Sơn",
    specialSkill: {
      id: "comp_skill_8",
      name: "Băng Bào Băng Long Thuật",
      description: "Đóng băng toàn bộ mục tiêu trong 4 giây.",
      damageMultiplier: 2.8,
      mpCost: 35,
      icon: "❄️",
      cooldownSeconds: 12,
    },
  },
];

export interface CompanionPartySynergy {
  partyCount: number;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  critBonusPct: number;
  activeNames: string[];
}

export class CompanionManager {
  private static instance: CompanionManager;
  private companions: Companion[] = INITIAL_COMPANIONS;
  private listeners: Set<() => void> = new Set();

  private constructor() {
    this.loadFromStorage();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public static getInstance(): CompanionManager {
    if (!CompanionManager.instance) {
      CompanionManager.instance = new CompanionManager();
    }
    return CompanionManager.instance;
  }

  public getCompanions(): Companion[] {
    return this.companions;
  }

  public getPartyCompanions(): Companion[] {
    return this.companions.filter((c) => c.unlocked && c.status === "IN_PARTY");
  }

  public togglePartyStatus(companionId: string): { success: boolean; message: string } {
    const comp = this.companions.find((c) => c.id === companionId);
    if (!comp) return { success: false, message: "Không tìm thấy đồng đội!" };
    if (!comp.unlocked) return { success: false, message: "Chưa chiêu mộ đồng đội này!" };

    if (comp.status === "IN_PARTY") {
      comp.status = "IDLE";
      this.saveToStorage();
      return { success: true, message: `Đã đưa ${comp.name} ra khỏi đội hình!` };
    } else {
      const partyCount = this.companions.filter((c) => c.status === "IN_PARTY").length;
      if (partyCount >= 2) {
        return { success: false, message: "Đội hình đã tối đa 2 đồng đội xuất chiến!" };
      }
      comp.status = "IN_PARTY";
      this.saveToStorage();
      return { success: true, message: `Đã chọn ${comp.name} xuất chiến cùng bạn!` };
    }
  }

  public toggleMeditatingStatus(companionId: string): { success: boolean; message: string } {
    const comp = this.companions.find((c) => c.id === companionId);
    if (!comp) return { success: false, message: "Không tìm thấy đồng đội!" };
    if (!comp.unlocked) return { success: false, message: "Chưa chiêu mộ đồng đội này!" };

    if (comp.status === "IN_PARTY") {
      return { success: false, message: "Đang xuất chiến, không thể Luyện Công!" };
    }

    if (comp.status === "MEDITATING") {
      comp.status = "IDLE";
      this.saveToStorage();
      return { success: true, message: `${comp.name} đã dừng Bế Quan Luyện Công.` };
    } else {
      comp.status = "MEDITATING";
      this.saveToStorage();
      return { success: true, message: `${comp.name} đã bắt đầu Bế Quan Luyện Công (Nhận EXP thụ động)!` };
    }
  }

  public recruitCompanion(companionId: string): { success: boolean; message: string } {
    const comp = this.companions.find((c) => c.id === companionId);
    if (!comp) return { success: false, message: "Không tìm thấy đồng đội!" };
    if (comp.unlocked) return { success: false, message: "Đã chiêu mộ rồi!" };

    comp.unlocked = true;
    this.saveToStorage();
    return { success: true, message: `Chúc mừng! Bạn đã chiêu mộ thành công ${comp.name} (${comp.title})!` };
  }

  public addExpToActiveParty(expAmount: number) {
    const party = this.getPartyCompanions();
    party.forEach((comp) => {
      this.giveExpToCompanion(comp, expAmount);
    });
    this.saveToStorage();
  }

  public processPassiveTraining(secondsElapsed: number) {
    const passiveExp = Math.max(1, Math.floor(secondsElapsed * 0.5));
    let levelUpNames: string[] = [];

    this.companions.forEach((comp) => {
      if (comp.unlocked && comp.status === "MEDITATING") {
        const leveledUp = this.giveExpToCompanion(comp, passiveExp);
        if (leveledUp) levelUpNames.push(comp.name);
      }
    });

    if (levelUpNames.length > 0) {
      this.saveToStorage();
    }
  }

  public getPartySynergyBonuses(): CompanionPartySynergy {
    const party = this.getPartyCompanions();
    let atkBonus = 0;
    let defBonus = 0;
    let hpBonus = 0;
    let critBonusPct = 0;

    party.forEach((comp) => {
      const bond = Math.max(1, Number(comp.bondLevel || 1));
      const bondMult = 1 + (bond - 1) * 0.12;
      atkBonus += Math.round(comp.atk * 0.75 * bondMult);
      defBonus += Math.round(comp.def * 0.7 * bondMult);
      hpBonus += Math.round(comp.maxHp * 0.65 * bondMult);
      critBonusPct += Number((comp.crit * 100 * 0.25 * bondMult).toFixed(1));
    });

    return {
      partyCount: party.length,
      atkBonus,
      defBonus,
      hpBonus,
      critBonusPct: Number(critBonusPct.toFixed(1)),
      activeNames: party.map((c) => c.name),
    };
  }

  public trainCompanion(
    companionId: string,
    mode: "GOLD" | "HERB"
  ): { success: boolean; message: string; leveledUp: boolean } {
    const comp = this.companions.find((c) => c.id === companionId);
    if (!comp) return { success: false, message: "Không tìm thấy đồng đội!", leveledUp: false };
    if (!comp.unlocked) return { success: false, message: "Hãy chiêu mộ đồng đội trước khi bồi dưỡng!", leveledUp: false };

    const expGain = mode === "HERB" ? 120 : 65;
    const bondGain = mode === "HERB" ? 25 : 12;
    const leveledUp = this.giveExpToCompanion(comp, expGain);

    const curBond = Math.max(1, Number(comp.bondLevel || 1));
    const nextBondExp = Number(comp.bondExp || 0) + bondGain;
    const reqBondExp = curBond * 40;
    let bondUp = false;
    if (curBond < 10 && nextBondExp >= reqBondExp) {
      comp.bondLevel = curBond + 1;
      comp.bondExp = nextBondExp - reqBondExp;
      comp.atk += 4;
      comp.def += 2;
      comp.maxHp += 25;
      comp.hp = comp.maxHp;
      bondUp = true;
    } else {
      comp.bondExp = curBond >= 10 ? 0 : nextBondExp;
      comp.bondLevel = curBond;
    }

    this.saveToStorage();
    const parts = [`+${expGain} EXP`];
    if (leveledUp) parts.push(`Thăng Cấp Lv.${comp.level}`);
    if (bondUp) parts.push(`Độ Ăn Ý đạt Tầng ${comp.bondLevel}!`);
    return {
      success: true,
      message: `🤝 Bồi dưỡng ${comp.name} thành công (${parts.join(" · ")})!`,
      leveledUp,
    };
  }

  private giveExpToCompanion(comp: Companion, exp: number): boolean {
    let leveledUp = false;
    comp.exp += exp;
    while (comp.exp >= comp.maxExp) {
      comp.exp -= comp.maxExp;
      comp.level += 1;
      comp.maxExp = Math.round(comp.maxExp * 1.25);
      comp.maxHp += 30;
      comp.hp = comp.maxHp;
      comp.maxMp += 15;
      comp.mp = comp.maxMp;
      comp.atk += 6;
      comp.def += 3;
      leveledUp = true;
    }
    return leveledUp;
  }

  private saveToStorage() {
    try {
      localStorage.setItem("tutien_companions_data", JSON.stringify(this.companions));
    } catch (e) {
      console.error("Failed to save companion data", e);
    }
    this.notify();
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem("tutien_companions_data");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.companions = parsed.map((c: Companion) => ({
            ...c,
            bondLevel: Math.max(1, Number(c.bondLevel || 1)),
            bondExp: Math.max(0, Number(c.bondExp || 0)),
          }));
        }
      }
    } catch (e) {
      console.error("Failed to load companion data", e);
    }
  }
}

export const companionManager = CompanionManager.getInstance();

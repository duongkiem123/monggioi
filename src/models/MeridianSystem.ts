/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface JadeItem {
  id: string;
  name: string;
  icon: string;
  type: "STR" | "AGI" | "INT" | "VIT" | "RESIST" | "ATK_SPEED";
  level: number; // 1 to 10
  bonusValue: number;
  description: string;
}

export interface MeridianNode {
  id: string;
  name: string;
  chineseName: string;
  elementTag: string;
  description: string;
  isUnlocked: boolean;
  level: number; // 0 to 10
  reqZhenQi: number; // Chân khí required for next level
  bonusAtk: number;
  bonusHp: number;
  bonusDef: number;
  bonusCrit: number;
  equippedJade: JadeItem | null;
}

export const INITIAL_12_MERIDIANS: MeridianNode[] = [
  {
    id: "nham_mach",
    name: "Nhâm Mạch",
    chineseName: "任脉",
    elementTag: "Âm Mạch",
    description: "Khởi đầu của âm kinh, quản lý toàn bộ huyết khí và sinh lực cơ thể.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 100,
    bonusAtk: 15,
    bonusHp: 250,
    bonusDef: 10,
    bonusCrit: 1,
    equippedJade: null,
  },
  {
    id: "doc_mach",
    name: "Đốc Mạch",
    chineseName: "督脉",
    elementTag: "Dương Mạch",
    description: "Cột sống thần kinh chi phối dương khí, tăng sức tàn phá và uy lực.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 150,
    bonusAtk: 30,
    bonusHp: 150,
    bonusDef: 15,
    bonusCrit: 2,
    equippedJade: null,
  },
  {
    id: "xung_mach",
    name: "Xung Mạch",
    chineseName: "冲脉",
    elementTag: "Huyết Hải",
    description: "Thập nhị kinh chi hải, điều hòa mạch máu và tốc độ vận hành nội lực.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 200,
    bonusAtk: 25,
    bonusHp: 200,
    bonusDef: 20,
    bonusCrit: 2,
    equippedJade: null,
  },
  {
    id: "doi_mach",
    name: "Đới Mạch",
    chineseName: "带脉",
    elementTag: "Kinh Lạc",
    description: "Thắt lưng thu nạp chấn động, gia tăng khả năng kháng đòn và né tránh.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 250,
    bonusAtk: 20,
    bonusHp: 300,
    bonusDef: 25,
    bonusCrit: 1,
    equippedJade: null,
  },
  {
    id: "am_duy_mach",
    name: "Âm Duy Mạch",
    chineseName: "阴维脉",
    elementTag: "Thuần Âm",
    description: "Duy trì khí huyết các âm kinh, hồi phục tinh thần nhanh chóng.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 300,
    bonusAtk: 35,
    bonusHp: 350,
    bonusDef: 15,
    bonusCrit: 2,
    equippedJade: null,
  },
  {
    id: "duong_duy_mach",
    name: "Dương Duy Mạch",
    chineseName: "阳维脉",
    elementTag: "Thuần Dương",
    description: "Kết nối các dương kinh, phát huy kình lực mãnh liệt khi tấn công.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 350,
    bonusAtk: 45,
    bonusHp: 200,
    bonusDef: 20,
    bonusCrit: 3,
    equippedJade: null,
  },
  {
    id: "am_kieu_mach",
    name: "Âm Kiều Mạch",
    chineseName: "阴跷脉",
    elementTag: "Tự Tại",
    description: "Điều khiển cử động chân trái và sự nhẹ nhàng uyển chuyển.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 400,
    bonusAtk: 25,
    bonusHp: 400,
    bonusDef: 30,
    bonusCrit: 2,
    equippedJade: null,
  },
  {
    id: "duong_kieu_mach",
    name: "Dương Kiều Mạch",
    chineseName: "阳跷脉",
    elementTag: "Sấm Sét",
    description: "Tăng cường độ linh hoạt chân phải, làm đòn đánh chí mạng sắc bén.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 450,
    bonusAtk: 50,
    bonusHp: 250,
    bonusDef: 25,
    bonusCrit: 4,
    equippedJade: null,
  },
  {
    id: "thu_thai_am_phe",
    name: "Thủ Thái Âm Phế Mạch",
    chineseName: "手太阴肺经",
    elementTag: "Phế Khí",
    description: "Vận hành hô hấp thiên địa, cường hóa uy lực sát thương ngoại gia.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 500,
    bonusAtk: 60,
    bonusHp: 300,
    bonusDef: 30,
    bonusCrit: 3,
    equippedJade: null,
  },
  {
    id: "thu_thieu_am_tam",
    name: "Thủ Thiếu Âm Tâm Mạch",
    chineseName: "手少阴心经",
    elementTag: "Tâm Hỏa",
    description: "Chủ trị linh thần tâm trí, gia tăng sinh lực khổng lồ.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 600,
    bonusAtk: 40,
    bonusHp: 600,
    bonusDef: 35,
    bonusCrit: 3,
    equippedJade: null,
  },
  {
    id: "tuc_quyet_am_can",
    name: "Túc Quyết Âm Can Mạch",
    chineseName: "足厥阴肝经",
    elementTag: "Gan Mật",
    description: "Dũng cảm cuồng hãn, nâng cao sát thương chí mạng.",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 700,
    bonusAtk: 75,
    bonusHp: 400,
    bonusDef: 40,
    bonusCrit: 5,
    equippedJade: null,
  },
  {
    id: "tuc_thieu_duong_dom",
    name: "Túc Thiếu Dương Đởm Mạch",
    chineseName: "足少阳胆经",
    elementTag: "Thái Sơn",
    description: "Mạch kinh tối cao, vĩ đại đả thông hoàn toàn 12 đại kinh mạch!",
    isUnlocked: false,
    level: 0,
    reqZhenQi: 850,
    bonusAtk: 100,
    bonusHp: 800,
    bonusDef: 50,
    bonusCrit: 5,
    equippedJade: null,
  },
];

export const SAMPLE_JADES: JadeItem[] = [
  {
    id: "jade_str_1",
    name: "Bạch Ngọc Sức Mạnh",
    icon: "⚪",
    type: "STR",
    level: 1,
    bonusValue: 15,
    description: "Gia tăng +15 Sức Mạnh trực tiếp cho nhân vật.",
  },
  {
    id: "jade_agi_1",
    name: "Phỉ Thúy Thân Pháp",
    icon: "🟢",
    type: "AGI",
    level: 1,
    bonusValue: 15,
    description: "Gia tăng +15 Thân Pháp, nâng cao né tránh.",
  },
  {
    id: "jade_int_1",
    name: "Lam Ngọc Nội Công",
    icon: "🔵",
    type: "INT",
    level: 1,
    bonusValue: 15,
    description: "Gia tăng +15 Nội Công & MP Tối Đa.",
  },
  {
    id: "jade_vit_1",
    name: "Huyết Ngọc Sinh Lực",
    icon: "🔴",
    type: "VIT",
    level: 1,
    bonusValue: 15,
    description: "Gia tăng +15 Sinh Lực (+300 Máu).",
  },
  {
    id: "jade_resist_1",
    name: "Thái Cực Ngũ Hành Ngọc",
    icon: "☯️",
    type: "RESIST",
    level: 2,
    bonusValue: 25,
    description: "Gia tăng +25% Kháng Ngũ Hành & Hiệu Ứng Khống Chế.",
  },
];

export class MeridianSystem {
  private static instance: MeridianSystem;

  meridians: MeridianNode[] = INITIAL_12_MERIDIANS;
  zhenQi: number = 250; // Chân khí
  jadeInventory: JadeItem[] = [...SAMPLE_JADES];

  private listeners: (() => void)[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  public static getInstance(): MeridianSystem {
    if (!MeridianSystem.instance) {
      MeridianSystem.instance = new MeridianSystem();
    }
    return MeridianSystem.instance;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.saveToStorage();
    this.listeners.forEach((l) => l());
  }

  public addZhenQi(amount: number) {
    this.zhenQi += amount;
    this.notify();
  }

  public unlockOrUpgradeMeridian(meridianId: string): { success: boolean; message: string } {
    const node = this.meridians.find((m) => m.id === meridianId);
    if (!node) return { success: false, message: "Kinh mạch không tồn tại!" };

    if (this.zhenQi < node.reqZhenQi) {
      return {
        success: false,
        message: `❌ Không đủ Chân Khí! Cần ${node.reqZhenQi} Chân Khí (Hiện có: ${this.zhenQi}).`,
      };
    }

    this.zhenQi -= node.reqZhenQi;
    if (!node.isUnlocked) {
      node.isUnlocked = true;
      node.level = 1;
    } else {
      node.level += 1;
    }
    node.reqZhenQi = Math.floor(node.reqZhenQi * 1.5);
    node.bonusAtk += 10;
    node.bonusHp += 100;
    node.bonusDef += 5;

    this.notify();
    return {
      success: true,
      message: `✨ Đả thông thành công kinh mạch ${node.name} (Cấp ${node.level})! Đã mở ô Ngọc Bội.`,
    };
  }

  public equipJade(meridianId: string, jadeId: string): { success: boolean; message: string } {
    const node = this.meridians.find((m) => m.id === meridianId);
    if (!node || !node.isUnlocked) {
      return { success: false, message: "Kinh mạch này chưa được đả thông!" };
    }

    const jadeIdx = this.jadeInventory.findIndex((j) => j.id === jadeId);
    if (jadeIdx === -1) return { success: false, message: "Ngọc Bội không tồn tại trong túi!" };

    const targetJade = this.jadeInventory[jadeIdx];

    // Unequip current jade if present
    if (node.equippedJade) {
      this.jadeInventory.push(node.equippedJade);
    }

    // Equip target
    node.equippedJade = targetJade;
    this.jadeInventory.splice(jadeIdx, 1);

    this.notify();
    return { success: true, message: `💎 Đã khảm ${targetJade.name} vào ô kinh mạch ${node.name}!` };
  }

  public unequipJade(meridianId: string): boolean {
    const node = this.meridians.find((m) => m.id === meridianId);
    if (!node || !node.equippedJade) return false;

    this.jadeInventory.push(node.equippedJade);
    node.equippedJade = null;
    this.notify();
    return true;
  }

  public getTotalMeridianStats() {
    return this.getTotatMeridianStats();
  }

  public getTotatMeridianStats() {
    let totalAtk = 0;
    let totalHp = 0;
    let totalDef = 0;
    let totalCrit = 0;
    let bonusStr = 0;
    let bonusAgi = 0;
    let bonusInt = 0;
    let bonusVit = 0;

    this.meridians.forEach((m) => {
      if (m.isUnlocked) {
        totalAtk += m.bonusAtk;
        totalHp += m.bonusHp;
        totalDef += m.bonusDef;
        totalCrit += m.bonusCrit;

        if (m.equippedJade) {
          const j = m.equippedJade;
          if (j.type === "STR") bonusStr += j.bonusValue;
          if (j.type === "AGI") bonusAgi += j.bonusValue;
          if (j.type === "INT") bonusInt += j.bonusValue;
          if (j.type === "VIT") bonusVit += j.bonusValue;
        }
      }
    });

    return { totalAtk, totalHp, totalDef, totalCrit, bonusStr, bonusAgi, bonusInt, bonusVit };
  }

  private saveToStorage() {
    try {
      const payload = {
        zhenQi: this.zhenQi,
        meridians: this.meridians,
        jadeInventory: this.jadeInventory,
      };
      localStorage.setItem("vlkt_meridian_system", JSON.stringify(payload));
    } catch (e) {
      console.error(e);
    }
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem("vlkt_meridian_system");
      if (raw) {
        const parsed = JSON.parse(raw);
        this.zhenQi = parsed.zhenQi ?? 250;
        if (parsed.meridians) this.meridians = parsed.meridians;
        if (parsed.jadeInventory) this.jadeInventory = parsed.jadeInventory;
      }
    } catch (e) {
      console.error(e);
    }
  }
}

export const meridianSystem = MeridianSystem.getInstance();

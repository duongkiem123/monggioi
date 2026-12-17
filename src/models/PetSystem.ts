/**
 * Mount & Pet System (Thú Cưỡi & Linh Thú)
 */

import { ElementType } from "../types";

export interface Mount {
  id: string;
  name: string;
  icon: string;
  speedMultiplier: number; // e.g. 1.5x (50% speed boost)
  description: string;
  isFlying: boolean;
  level: number;
  unlocked: boolean;
}

export type PetType = "ATTACK" | "DEFENSE" | "HEAL" | "BALANCED";

export interface PetSkill {
  name: string;
  description: string;
  effectType: "DAMAGE" | "HEAL" | "BUFF_DEF" | "BUFF_ATK";
  power: number;
  cooldownSeconds: number;
  icon: string;
}

export interface Pet {
  id: string;
  name: string;
  type: PetType;
  element: ElementType;
  icon: string;
  level: number;
  exp: number;
  maxExp: number;
  affection: number; // 0 - 100 (Độ thân thiết)
  evolutionStage: number; // 1, 2, 3
  description: string;
  atk: number;
  def: number;
  healPower: number;
  skills: PetSkill[];
  unlocked: boolean;
}

export const INITIAL_MOUNTS: Mount[] = [
  {
    id: "mount_xich_tho",
    name: "Xích Thố Tuấn Mã",
    icon: "🐎",
    speedMultiplier: 1.5,
    description: "Thần mã phi nhanh như gió, tăng 50% Tốc Độ Di Chuyển trên bản đồ.",
    isFlying: false,
    level: 1,
    unlocked: true,
  },
  {
    id: "mount_tien_hac",
    name: "Tiên Hạc Cửu Tiêu",
    icon: "🦩",
    speedMultiplier: 1.8,
    description: "Linh hạc thanh cao có khả năng cưỡi mây bay qua địa hình hiểm trở, tăng 80% Tốc Độ.",
    isFlying: true,
    level: 1,
    unlocked: true,
  },
  {
    id: "mount_loi_bao",
    name: "Thượng Cổ Lôi Báo",
    icon: "🐆",
    speedMultiplier: 2.2,
    description: "Thú cưỡi cấp thần thoại rực cháy sấm sét, tăng 120% Tốc Độ Di Chuyển.",
    isFlying: false,
    level: 1,
    unlocked: false,
  },
];

export const INITIAL_PETS: Pet[] = [
  {
    id: "pet_bach_ho",
    name: "Thượng Cổ Bạch Hổ",
    type: "ATTACK",
    element: ElementType.KIM,
    icon: "🐅",
    level: 1,
    exp: 0,
    maxExp: 100,
    affection: 60,
    evolutionStage: 1,
    description: "Linh thú Bạch Hổ dũng mãnh, chuyên tấn công cuồng bạo xé rách vương giáp kẻ địch.",
    atk: 35,
    def: 10,
    healPower: 0,
    unlocked: true,
    skills: [
      {
        name: "Bạch Hổ Tầm Ma Chưởng",
        description: "Lao tới vỗ móng vuốt gây 250% sát thương lên kẻ địch.",
        effectType: "DAMAGE",
        power: 2.5,
        cooldownSeconds: 5,
        icon: "🐾",
      },
    ],
  },
  {
    id: "pet_huyen_vu",
    name: "Huyền Vũ Thần Rùa",
    type: "DEFENSE",
    element: ElementType.THO,
    icon: "🐢",
    level: 1,
    exp: 0,
    maxExp: 100,
    affection: 80,
    evolutionStage: 1,
    description: "Linh thú Huyền Vũ ngàn năm có mai kim cang, buff khiên hộ thể giảm sát thương.",
    atk: 10,
    def: 40,
    healPower: 0,
    unlocked: true,
    skills: [
      {
        name: "Huyền Vũ Kim Cang Giáp",
        description: "Tăng 30% Phòng Thủ cho chủ nhân trong 10 giây.",
        effectType: "BUFF_DEF",
        power: 30,
        cooldownSeconds: 12,
        icon: "🛡️",
      },
    ],
  },
  {
    id: "pet_linh_ho",
    name: "Cửu Vĩ Linh Hồ",
    type: "HEAL",
    element: ElementType.THUY,
    icon: "🦊",
    level: 1,
    exp: 0,
    maxExp: 100,
    affection: 50,
    evolutionStage: 1,
    description: "Cáo tuyết thông linh trí tuệ cao, liên tục trị thương và ban phúc linh khí.",
    atk: 15,
    def: 15,
    healPower: 30,
    unlocked: true,
    skills: [
      {
        name: "Linh Hồ Trị Thương Ân",
        description: "Trị thương hồi phục 20% HP tối đa cho chủ nhân.",
        effectType: "HEAL",
        power: 20,
        cooldownSeconds: 8,
        icon: "💖",
      },
    ],
  },
  {
    id: "pet_chu_tuoc",
    name: "Chu Tước Phượng Hoàng",
    type: "BALANCED",
    element: ElementType.HOA,
    icon: "🦅",
    level: 1,
    exp: 0,
    maxExp: 150,
    affection: 30,
    evolutionStage: 1,
    description: "Thần thú Chu Tước toàn năng tái sinh từ ngọn lửa bất diệt.",
    atk: 45,
    def: 20,
    healPower: 25,
    unlocked: false,
    skills: [
      {
        name: "Chu Tước Liệt Diễm Trận",
        description: "Phun lửa thiêu đốt quái vật và hồi 10% HP cho chủ nhân.",
        effectType: "DAMAGE",
        power: 3.0,
        cooldownSeconds: 7,
        icon: "🔥",
      },
    ],
  },
];

export class PetManager {
  private static instance: PetManager;
  private mounts: Mount[] = INITIAL_MOUNTS;
  private pets: Pet[] = INITIAL_PETS;
  private activeMountId: string | null = "mount_xich_tho";
  private activePetId: string | null = "pet_bach_ho";
  private isMounted: boolean = false;

  private constructor() {
    this.loadFromStorage();
  }

  public static getInstance(): PetManager {
    if (!PetManager.instance) {
      PetManager.instance = new PetManager();
    }
    return PetManager.instance;
  }

  public getMounts(): Mount[] {
    return this.mounts;
  }

  public getPets(): Pet[] {
    return this.pets;
  }

  public getPetById(id: string): Pet | undefined {
    return this.pets.find((p) => p.id === id);
  }

  public saveState(): void {
    this.saveToStorage();
  }

  public getActiveMount(): Mount | null {
    if (!this.activeMountId) return null;
    return this.mounts.find((m) => m.id === this.activeMountId && m.unlocked) || null;
  }

  public getActivePet(): Pet | null {
    if (!this.activePetId) return null;
    return this.pets.find((p) => p.id === this.activePetId && p.unlocked) || null;
  }

  public getIsMounted(): boolean {
    return this.isMounted && this.getActiveMount() !== null;
  }

  public toggleRideMount(): { success: boolean; isMountedNow: boolean; message: string } {
    const mount = this.getActiveMount();
    if (!mount) {
      this.isMounted = false;
      return { success: false, isMountedNow: false, message: "Chưa chọn Thú Cưỡi!" };
    }

    this.isMounted = !this.isMounted;
    this.saveToStorage();
    if (this.isMounted) {
      return {
        success: true,
        isMountedNow: true,
        message: `Đã cưỡi ${mount.name}! Tốc độ di chuyển tăng x${mount.speedMultiplier}!`,
      };
    } else {
      return {
        success: true,
        isMountedNow: false,
        message: `Đã xuống khỏi ${mount.name}.`,
      };
    }
  }

  public setActiveMount(mountId: string): { success: boolean; message: string } {
    const m = this.mounts.find((item) => item.id === mountId);
    if (!m) return { success: false, message: "Thú cưỡi không tồn tại!" };
    if (!m.unlocked) return { success: false, message: "Chưa mở khóa thú cưỡi này!" };

    this.activeMountId = mountId;
    this.saveToStorage();
    return { success: true, message: `Đã chọn ${m.name} làm Thú Cưỡi chính!` };
  }

  public setActivePet(petId: string): { success: boolean; message: string } {
    const p = this.pets.find((item) => item.id === petId);
    if (!p) return { success: false, message: "Linh thú không tồn tại!" };
    if (!p.unlocked) return { success: false, message: "Chưa mở khóa Linh thú này!" };

    this.activePetId = petId;
    this.saveToStorage();
    return { success: true, message: `Đã chọn Linh Thú ${p.name} theo sau hỗ trợ!` };
  }

  public feedPet(petId: string, foodType: "NORMAL" | "RARE" | "EPIC"): { success: boolean; message: string } {
    const pet = this.pets.find((p) => p.id === petId);
    if (!pet) return { success: false, message: "Không tìm thấy Linh Thú!" };

    let expGain = 20;
    let affectionGain = 5;
    let foodName = "Thức Ăn Thường";

    if (foodType === "RARE") {
      expGain = 50;
      affectionGain = 12;
      foodName = "Cỏ Linh Dược";
    } else if (foodType === "EPIC") {
      expGain = 120;
      affectionGain = 25;
      foodName = "Linh Thịt Yêu Vương";
    }

    pet.affection = Math.min(100, pet.affection + affectionGain);
    pet.exp += expGain;

    let evolved = false;
    let levelUpMsg = "";

    while (pet.exp >= pet.maxExp) {
      pet.exp -= pet.maxExp;
      pet.level += 1;
      pet.maxExp = Math.round(pet.maxExp * 1.3);
      pet.atk += 8;
      pet.def += 4;
      pet.healPower += 5;

      // Check Evolution Stage
      if (pet.level >= 10 && pet.evolutionStage === 1) {
        pet.evolutionStage = 2;
        pet.name = `Thánh " + ${pet.name}`;
        evolved = true;
      } else if (pet.level >= 25 && pet.evolutionStage === 2) {
        pet.evolutionStage = 3;
        pet.name = `Thượng Cổ Imperial ${pet.name}`;
        evolved = true;
      }

      levelUpMsg = ` ${pet.name} đã thăng cấp lên Cấp ${pet.level}!`;
    }

    this.saveToStorage();

    return {
      success: true,
      message: `Đã cho ${pet.name} ăn ${foodName}. (+${expGain} EXP, +${affectionGain} Độ Thân Thiết).${levelUpMsg}${
        evolved ? " 🎉 LINH THÚ ĐÃ TIẾN HÓA LÊN GIAI ĐOẠN MỚI!" : ""
      }`,
    };
  }

  public addPetExp(petId: string, expGain: number, affectionGain: number = 10): { success: boolean; message: string } {
    const pet = this.pets.find((p) => p.id === petId);
    if (!pet) return { success: false, message: "Không tìm thấy Linh Thú!" };

    pet.affection = Math.min(100, pet.affection + affectionGain);
    pet.exp += expGain;

    let evolved = false;
    let levelUpMsg = "";

    while (pet.exp >= pet.maxExp) {
      pet.exp -= pet.maxExp;
      pet.level += 1;
      pet.maxExp = Math.round(pet.maxExp * 1.3);
      pet.atk += 8;
      pet.def += 4;
      pet.healPower += 5;

      if (pet.level >= 10 && pet.evolutionStage === 1) {
        pet.evolutionStage = 2;
        pet.name = `Thánh ${pet.name}`;
        evolved = true;
      } else if (pet.level >= 25 && pet.evolutionStage === 2) {
        pet.evolutionStage = 3;
        pet.name = `Thượng Cổ Imperial ${pet.name}`;
        evolved = true;
      }

      levelUpMsg = ` ${pet.name} đã thăng cấp lên Cấp ${pet.level}!`;
    }

    this.saveToStorage();
    return {
      success: true,
      message: `Đã dùng Thú Linh Đan cho ${pet.name}! (+${expGain} EXP, +${affectionGain} Thân Thiết).${levelUpMsg}${
        evolved ? " 🎉 LINH THÚ ĐÃ TIẾN HÓA!" : ""
      }`,
    };
  }

  private saveToStorage() {
    try {
      const data = {
        mounts: this.mounts,
        pets: this.pets,
        activeMountId: this.activeMountId,
        activePetId: this.activePetId,
        isMounted: this.isMounted,
      };
      localStorage.setItem("tutien_pets_data", JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save pet data", e);
    }
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem("tutien_pets_data");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.mounts) this.mounts = parsed.mounts;
        if (parsed.pets) this.pets = parsed.pets;
        if (parsed.activeMountId) this.activeMountId = parsed.activeMountId;
        if (parsed.activePetId) this.activePetId = parsed.activePetId;
        if (parsed.isMounted !== undefined) this.isMounted = parsed.isMounted;
      }
    } catch (e) {
      console.error("Failed to load pet data", e);
    }
  }
}

export const petManager = PetManager.getInstance();

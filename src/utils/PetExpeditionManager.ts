/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, Item, Rarity, EquipmentSlotType } from "../types";
import { petManager, Pet } from "../models/PetSystem";
import { createCatalogEquipment } from "./EquipmentCatalog";

export interface PetExpeditionDestination {
  id: string;
  name: string;
  icon: string;
  realmName: string;
  durationMinutes: number;
  levelReq: number;
  favoredElement: ElementType;
  description: string;
  potentialRewards: string[];
  color: string;
  border: string;
  bgGlow: string;
}

export const PET_EXPEDITION_DESTINATIONS: PetExpeditionDestination[] = [
  {
    id: "van_duoc_coc",
    name: "Vạn Dược Cốc",
    icon: "🌿",
    realmName: "Cốc Dược Ngàn Năm",
    durationMinutes: 15,
    levelReq: 5,
    favoredElement: ElementType.MOC,
    description: "Thung lũng u tịch ngập tràn dược thảo linh khí. Linh thú có khứu giác nhạy bén dễ dàng đánh hơi tìm thấy thảo dược quý.",
    potentialRewards: [
      "12-25 Tiên Linh Thảo",
      "300 Tu Vi (EXP)",
      "+5 Độ Thân Thiết (Affection)",
      "Hạt Giống Huyết Sâm & U Linh Thảo"
    ],
    color: "text-emerald-300",
    border: "border-emerald-500/40",
    bgGlow: "from-emerald-950/40 to-slate-950",
  },
  {
    id: "thien_khoang_linh",
    name: "Thiên Khoáng Linh Lĩnh",
    icon: "⛏️",
    realmName: "Dãy Núi Kim Thạch",
    durationMinutes: 30,
    levelReq: 15,
    favoredElement: ElementType.KIM,
    description: "Đỉnh núi kim khoáng cổ xưa ẩn chứa khoáng thạch hấp thụ lôi kiếp vạn năm. Thích hợp cho linh thú hệ Kim đào bới.",
    potentialRewards: [
      "8-18 Đá Cường Hóa",
      "1,000 Vàng (Linh Thạch)",
      "800 Tu Vi (EXP)",
      "+10 Độ Thân Thiết",
      "Cổ Khoáng Thái Ất & Huyền Thiết"
    ],
    color: "text-amber-300",
    border: "border-amber-500/40",
    bgGlow: "from-amber-950/40 to-slate-950",
  },
  {
    id: "co_yeu_uyen",
    name: "Cổ Yêu Thâm Uyên",
    icon: "🌋",
    realmName: "Vực Sâu Ma Thú",
    durationMinutes: 60,
    levelReq: 25,
    favoredElement: ElementType.HOA,
    description: "Hẻm vực nham thạch ma giới nơi yêu thú cổ đại tụ tập. Linh thú tiến vào ma luyện thực chiến, thu nhặt tinh hoa yêu đan.",
    potentialRewards: [
      "3-8 Thú Linh Đan (Nâng Cấp Pet)",
      "2,500 Vàng & 2,200 EXP",
      "+18 Độ Thân Thiết",
      "Trang Bị Cổ Linh Thú Hiếm",
      "Bồi Nguyên Đan Cực Phẩm"
    ],
    color: "text-rose-300",
    border: "border-rose-500/50",
    bgGlow: "from-rose-950/40 to-slate-950",
  },
  {
    id: "bong_lai_tien_dao",
    name: "Bồng Lai Tiên Đảo",
    icon: "🏝️",
    realmName: "Hải Ngoại Tiên Cảnh",
    durationMinutes: 120,
    levelReq: 40,
    favoredElement: ElementType.THUY,
    description: "Hòn đảo tiên trôi dạt giữa biển mây cửu tiêu, chỉ có linh thú có tiên duyên mới định vị được lối vào cấm địa.",
    potentialRewards: [
      "1-2 Đan Dược Tiến Hóa Linh Thú",
      "6,000 Vàng & 5,000 EXP",
      "+28 Độ Thân Thiết",
      "Pháp Bảo Huyền Thoại Đỉnh Phong",
      "Phá Cảnh Đan Vô Thượng"
    ],
    color: "text-cyan-300",
    border: "border-cyan-500/60",
    bgGlow: "from-cyan-950/50 to-slate-950",
  },
];

export interface ActivePetExpedition {
  destinationId: string;
  petId: string;
  petName: string;
  petIcon: string;
  petElement: ElementType;
  startedAt: number;
  durationMinutes: number;
  targetFinishAt: number;
  elementMatchBonus: boolean;
}

export interface PetExpeditionClaimResult {
  destinationName: string;
  petName: string;
  gold: number;
  exp: number;
  stones: number;
  herbs: number;
  affectionGained: number;
  petExpGained: number;
  elementMatchBonus: boolean;
  specialItemName?: string;
  droppedItem?: Item;
}

const STORAGE_KEY = "tutien_pet_expeditions_v1";

export class PetExpeditionManager {
  private static instance: PetExpeditionManager;
  private activeExpeditions: Map<string, ActivePetExpedition> = new Map();

  private constructor() {
    this.loadState();
  }

  public static getInstance(): PetExpeditionManager {
    if (!PetExpeditionManager.instance) {
      PetExpeditionManager.instance = new PetExpeditionManager();
    }
    return PetExpeditionManager.instance;
  }

  private loadState(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: ActivePetExpedition[] = JSON.parse(raw);
        this.activeExpeditions.clear();
        parsed.forEach((exp) => {
          this.activeExpeditions.set(exp.destinationId, exp);
        });
      }
    } catch (e) {
      console.warn("Failed to load pet expeditions:", e);
    }
  }

  private saveState(): void {
    try {
      const arr = Array.from(this.activeExpeditions.values());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch (e) {
      console.warn("Failed to save pet expeditions:", e);
    }
  }

  public getActiveExpedition(destId: string): ActivePetExpedition | undefined {
    return this.activeExpeditions.get(destId);
  }

  public getAllActiveExpeditions(): ActivePetExpedition[] {
    return Array.from(this.activeExpeditions.values());
  }

  public isPetBusy(petId: string): boolean {
    for (const exp of this.activeExpeditions.values()) {
      if (exp.petId === petId) return true;
    }
    return false;
  }

  public startExpedition(destId: string, pet: Pet): { success: boolean; message: string } {
    const dest = PET_EXPEDITION_DESTINATIONS.find((d) => d.id === destId);
    if (!dest) return { success: false, message: "Khu vực không tồn tại!" };

    if (this.activeExpeditions.has(destId)) {
      return { success: false, message: "Khu vực này hiện đang có linh thú tầm bảo!" };
    }

    if (this.isPetBusy(pet.id)) {
      return { success: false, message: `Linh thú [${pet.name}] đang bận thám hiểm khu vực khác!` };
    }

    const now = Date.now();
    const durationMs = dest.durationMinutes * 60 * 1000;
    const elementMatch = pet.element === dest.favoredElement;

    const exp: ActivePetExpedition = {
      destinationId: dest.id,
      petId: pet.id,
      petName: pet.name,
      petIcon: pet.icon,
      petElement: pet.element,
      startedAt: now,
      durationMinutes: dest.durationMinutes,
      targetFinishAt: now + durationMs,
      elementMatchBonus: elementMatch,
    };

    this.activeExpeditions.set(destId, exp);
    this.saveState();

    return {
      success: true,
      message: `Phái linh thú [${pet.name}] tiến vào [${dest.name}] thành công! ${elementMatch ? "⚡ Tương hợp ngũ hành: Nhận thêm 30% sản lượng!" : ""}`,
    };
  }

  public cancelExpedition(destId: string): boolean {
    if (this.activeExpeditions.has(destId)) {
      this.activeExpeditions.delete(destId);
      this.saveState();
      return true;
    }
    return false;
  }

  public isFinished(destId: string): boolean {
    const exp = this.activeExpeditions.get(destId);
    if (!exp) return false;
    return Date.now() >= exp.targetFinishAt;
  }

  public getRemainingSeconds(destId: string): number {
    const exp = this.activeExpeditions.get(destId);
    if (!exp) return 0;
    const diff = Math.ceil((exp.targetFinishAt - Date.now()) / 1000);
    return Math.max(0, diff);
  }

  public claimExpedition(destId: string): PetExpeditionClaimResult | null {
    const exp = this.activeExpeditions.get(destId);
    if (!exp) return null;

    const dest = PET_EXPEDITION_DESTINATIONS.find((d) => d.id === destId);
    if (!dest) return null;

    const bonusMult = exp.elementMatchBonus ? 1.3 : 1.0;

    let gold = 0;
    let expReward = 0;
    let stones = 0;
    let herbs = 0;
    let affectionGained = 5;
    let petExpGained = 40;
    let specialItemName: string | undefined = undefined;
    let droppedItem: Item | undefined = undefined;

    if (destId === "van_duoc_coc") {
      herbs = Math.round((15 + Math.floor(Math.random() * 10)) * bonusMult);
      expReward = Math.round(300 * bonusMult);
      gold = Math.round(400 * bonusMult);
      affectionGained = 6;
      petExpGained = 45;
      if (Math.random() < 0.6) specialItemName = "Hạt Giống Tiên Dược Thảo";
    } else if (destId === "thien_khoang_linh") {
      stones = Math.round((10 + Math.floor(Math.random() * 8)) * bonusMult);
      expReward = Math.round(800 * bonusMult);
      gold = Math.round(1100 * bonusMult);
      affectionGained = 10;
      petExpGained = 90;
      if (Math.random() < 0.5) specialItemName = "Huyền Thiết Tinh Sa";
    } else if (destId === "co_yeu_uyen") {
      stones = Math.round((14 + Math.floor(Math.random() * 8)) * bonusMult);
      herbs = Math.round((12 + Math.floor(Math.random() * 8)) * bonusMult);
      expReward = Math.round(2200 * bonusMult);
      gold = Math.round(2600 * bonusMult);
      affectionGained = 18;
      petExpGained = 200;
      specialItemName = "Thú Linh Bồi Nguyên Đan";
    } else {
      // bong_lai_tien_dao
      stones = Math.round(25 * bonusMult);
      herbs = Math.round(30 * bonusMult);
      expReward = Math.round(5000 * bonusMult);
      gold = Math.round(6500 * bonusMult);
      affectionGained = 28;
      petExpGained = 450;
      specialItemName = "Linh Thú Hóa Long Đan";

      const baseRing = createCatalogEquipment(
        EquipmentSlotType.NGOC_BOI,
        Rarity.HUYEN_THOAI,
        exp.petElement,
        15,
        "Bồng Lai Tiên Lục Bội"
      );
      droppedItem = {
        ...baseRing,
        id: `pet_ring_${Date.now()}`,
        name: "Bồng Lai Tiên Lục Bội",
        level: 4,
        atk: 65,
        def: 45,
        hp: 380,
        crit: 0.08,
        description: `Bảo ngọc viễn cổ thu thập bởi linh thú [${exp.petName}] từ Tiên Đảo hải ngoại.`,
        iconName: "Sparkles",
        icon: "🔮",
      };
    }

    // Apply pet level & affection growth directly
    try {
      const pet = petManager.getPetById(exp.petId);
      if (pet) {
        pet.affection = Math.min(100, (pet.affection || 50) + affectionGained);
        pet.exp = (pet.exp || 0) + petExpGained;
        if (pet.exp >= pet.maxExp && pet.level < 50) {
          pet.level += 1;
          pet.exp -= pet.maxExp;
          pet.maxExp = Math.round(pet.maxExp * 1.35);
          pet.atk += 6;
          pet.def += 4;
        }
        petManager.saveState();
      }
    } catch (e) {
      console.warn("Could not apply pet level up:", e);
    }

    // Remove from active
    this.activeExpeditions.delete(destId);
    this.saveState();

    return {
      destinationName: dest.name,
      petName: exp.petName,
      gold,
      exp: expReward,
      stones,
      herbs,
      affectionGained,
      petExpGained,
      elementMatchBonus: exp.elementMatchBonus,
      specialItemName,
      droppedItem,
    };
  }
}

export const petExpeditionManager = PetExpeditionManager.getInstance();

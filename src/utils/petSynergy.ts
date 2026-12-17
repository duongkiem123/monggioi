import { ElementType } from "../types";
import { SpiritPet, SPIRIT_PETS } from "./gameData";

export interface PetSynergyResult {
  pet: SpiritPet | undefined;
  synergyType: "SAME_ELEMENT" | "GENERATING_ELEMENT" | "NEUTRAL" | "NONE";
  synergyMultiplier: number;
  synergyName: string;
  synergyColor: string;
  bonusAtkPct: number;
  bonusCritPct: number;
  bonusDefPct: number;
  bonusHpPct: number;
  description: string;
}

// Mutual Generation in Ngũ Hành (Wood -> Fire -> Earth -> Metal -> Water -> Wood)
const GENERATION_MAP: Record<ElementType, ElementType> = {
  [ElementType.MOC]: ElementType.HOA, // Mộc sinh Hỏa
  [ElementType.HOA]: ElementType.THO, // Hỏa sinh Thổ
  [ElementType.THO]: ElementType.KIM, // Thổ sinh Kim
  [ElementType.KIM]: ElementType.THUY, // Kim sinh Thủy
  [ElementType.THUY]: ElementType.MOC, // Thủy sinh Mộc
};

/**
 * Calculates passive pet stat bonuses scaled by player's active Linh Căn element.
 */
export function getPetSynergy(
  equippedPetId: string | undefined,
  currentLinhCanElement: ElementType
): PetSynergyResult {
  const pet = SPIRIT_PETS.find((p) => p.id === equippedPetId);
  if (!pet) {
    return {
      pet: undefined,
      synergyType: "NONE",
      synergyMultiplier: 0,
      synergyName: "Chưa Trợ Chiến",
      synergyColor: "#94a3b8",
      bonusAtkPct: 0,
      bonusCritPct: 0,
      bonusDefPct: 0,
      bonusHpPct: 0,
      description: "Chưa triệu hồi linh thú trợ chiến.",
    };
  }

  let synergyType: "SAME_ELEMENT" | "GENERATING_ELEMENT" | "NEUTRAL" = "NEUTRAL";
  let synergyMultiplier = 1.0;
  let synergyName = "Cơ Bản (100%)";
  let synergyColor = "#38bdf8";

  // Check Same Element (Đồng Hệ Cộng Hưởng +50%)
  if (pet.element === currentLinhCanElement) {
    synergyType = "SAME_ELEMENT";
    synergyMultiplier = 1.50;
    synergyName = "Đồng Hệ Cộng Hưởng (+50%)";
    synergyColor = "#f59e0b"; // Gold
  } else if (
    GENERATION_MAP[pet.element] === currentLinhCanElement ||
    GENERATION_MAP[currentLinhCanElement] === pet.element
  ) {
    // Tương Sinh (Mutual Generation +25%)
    synergyType = "GENERATING_ELEMENT";
    synergyMultiplier = 1.25;
    synergyName = "Tương Sinh Cộng Hưởng (+25%)";
    synergyColor = "#10b981"; // Emerald
  } else {
    synergyType = "NEUTRAL";
    synergyMultiplier = 1.0;
    synergyName = "Trung Hòa (100%)";
    synergyColor = "#38bdf8";
  }

  const bonusAtkPct = pet.atkMultiplier * synergyMultiplier;
  const bonusCritPct = pet.critMultiplier * synergyMultiplier;
  const bonusDefPct = pet.defMultiplier * synergyMultiplier;
  const bonusHpPct = pet.hpMultiplier * synergyMultiplier;

  let description = "";
  if (synergyType === "SAME_ELEMENT") {
    description = `Linh thú [${pet.name}] cùng Ngũ Hành [${pet.element}] với Linh Căn active! Bùng nổ 150% chỉ số trợ chiến & tạo Hộ Thể Quang Nhực.`;
  } else if (synergyType === "GENERATING_ELEMENT") {
    description = `Ngũ Hành [${pet.element}] của Linh Thú và [${currentLinhCanElement}] của Linh Căn Tương Sinh lẫn nhau! Tăng 125% chỉ số trợ chiến.`;
  } else {
    description = `Linh Thú trợ chiến tiêu chuẩn (100% chỉ số). Chuyển Linh Căn sang Hệ ${pet.element} để kích hoạt Đồng Hệ Cộng Hưởng!`;
  }

  return {
    pet,
    synergyType,
    synergyMultiplier,
    synergyName,
    synergyColor,
    bonusAtkPct,
    bonusCritPct,
    bonusDefPct,
    bonusHpPct,
    description,
  };
}

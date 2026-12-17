/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, EquipmentSlotType, Item, Rarity, SectName } from "../types";
import { EquipmentSystem } from "./EquipmentSystem";
import {
  createCatalogEquipment,
  createSetEquipment,
  createUniqueEquipment,
  getBlueprintForEquipment,
  getUniqueEquipmentPool,
  NAMED_SET_DEFINITIONS,
} from "./EquipmentCatalog";

export const SECT_ELEMENT_MAP: Record<SectName, ElementType> = {
  "Thiếu Lâm": ElementType.KIM,
  "Cái Bang": ElementType.HOA,
  "Đường Môn": ElementType.MOC,
  "Nga My": ElementType.THUY,
  "Hoa Sơn": ElementType.THO,
};

export function getSynergisticCreatorElement(targetElement: ElementType): ElementType {
  return EquipmentSystem.getTuongSinhElement(targetElement);
}

export function getRandomElement(): ElementType {
  const elements = [
    ElementType.KIM,
    ElementType.MOC,
    ElementType.THUY,
    ElementType.HOA,
    ElementType.THO,
  ];
  return elements[Math.floor(Math.random() * elements.length)];
}

export const ALL_15_SLOTS: EquipmentSlotType[] = [
  EquipmentSlotType.VU_KHI,
  EquipmentSlotType.MU,
  EquipmentSlotType.AO,
  EquipmentSlotType.DAI_LUNG,
  EquipmentSlotType.BAO_TAY,
  EquipmentSlotType.GIAY,
  EquipmentSlotType.DAY_CHUYEN,
  EquipmentSlotType.NHAN,
  EquipmentSlotType.NHAN_2,
  EquipmentSlotType.NGOC_BOI,
  EquipmentSlotType.PHI_PHONG,
  EquipmentSlotType.QUAN_AN,
  EquipmentSlotType.PHAP_BAO_1,
  EquipmentSlotType.PHAP_BAO_2,
  EquipmentSlotType.THU_CUOI,
];

export class EquipmentGenerator {
  /**
   * Generates starter equipment set (6 starter items)
   */
  static generateStarterEquipment(monPhai: SectName): Item[] {
    const mainEl = SECT_ELEMENT_MAP[monPhai] || ElementType.KIM;

    return [
      createCatalogEquipment(EquipmentSlotType.VU_KHI, Rarity.THUONG, mainEl, 1, `Cổ Kiếm ${monPhai} Tân Thủ`),
      createCatalogEquipment(EquipmentSlotType.MU, Rarity.THUONG, getRandomElement(), 1, "Mũ Vải Tân Thủ"),
      createCatalogEquipment(EquipmentSlotType.AO, Rarity.THUONG, getRandomElement(), 1, "Áo Thô Tân Thủ"),
      createCatalogEquipment(EquipmentSlotType.DAI_LUNG, Rarity.THUONG, getRandomElement(), 1, "Đai Da Thô Tân Thủ"),
      createCatalogEquipment(EquipmentSlotType.BAO_TAY, Rarity.THUONG, getRandomElement(), 1, "Bao Tay Vải Tân Thủ"),
      createCatalogEquipment(EquipmentSlotType.GIAY, Rarity.THUONG, getRandomElement(), 1, "Giày Rơm Tân Thủ"),
    ];
  }

  /**
   * Generate full 15-slot legendary/mythic equipment set for testing & showcasing
   */
  static generateFull15SlotSet(
    element: ElementType = ElementType.KIM,
    rarity: Rarity = Rarity.HUYEN_THOAI
  ): Item[] {
    return ALL_15_SLOTS.map((slot) => {
      const item = createCatalogEquipment(slot, rarity, element, 10);
      item.level = rarity === Rarity.THAN_THOAI ? 6 : 4;
      return item;
    });
  }

  /**
   * Backward-compatible alias that now covers all 15 Paperdoll slots
   */
  static generateFull13SlotLegendarySet(
    element: ElementType = ElementType.KIM,
    rarity: Rarity = Rarity.HUYEN_THOAI
  ): Item[] {
    return this.generateFull15SlotSet(element, rarity);
  }

  /**
   * Generates crafted equipment from CraftingScreen across Weapons, Armor, Jewelry, and Mounts
   */
  static generateCraftedEquipment(
    slot: EquipmentSlotType,
    requestedRarity: Rarity = Rarity.HIEM,
    level: number = 2,
    forcedElement?: ElementType,
    customName?: string
  ): Item {
    const el = forcedElement || getRandomElement();
    const bp = getBlueprintForEquipment(slot, el, requestedRarity);
    const name =
      customName ||
      (slot === EquipmentSlotType.BAO_TAY && requestedRarity === Rarity.HIEM
        ? `Bao Tay Da Tinh Luyện (${bp.name})`
        : bp.name);
    return createCatalogEquipment(slot, requestedRarity, el, level, name);
  }

  /**
   * Generates a random drop item for dungeons / bosses / quests across all equipment slots
   */
  static generateRandomDropItem(
    playerLevel: number = 1,
    forcedRarity?: Rarity,
    forcedElement?: ElementType,
    forcedSlot?: EquipmentSlotType
  ): Item {
    const wearablePool = ALL_15_SLOTS.filter((s) => s !== EquipmentSlotType.THU_CUOI);
    const slot =
      forcedSlot || wearablePool[Math.floor(Math.random() * wearablePool.length)];

    let rarity = forcedRarity;
    if (!rarity) {
      const roll = Math.random();
      if (playerLevel >= 25 && roll >= 0.97) {
        rarity = Rarity.THAN_THOAI;
      } else if (roll < 0.45) {
        rarity = Rarity.THUONG;
      } else if (roll < 0.78) {
        rarity = Rarity.TOT;
      } else if (roll < 0.94) {
        rarity = Rarity.HIEM;
      } else {
        rarity = Rarity.HUYEN_THOAI;
      }
    }

    const el = forcedElement || getRandomElement();
    const safeLevel = Math.max(1, playerLevel);

    // High-tier drops (HIEM / HUYEN_THOAI / THAN_THOAI) have a chance to belong to an Immortal Set or Unique Iconic Catalog!
    if (
      rarity === Rarity.HIEM ||
      rarity === Rarity.HUYEN_THOAI ||
      rarity === Rarity.THAN_THOAI
    ) {
      const matchingSets = NAMED_SET_DEFINITIONS.filter(
        (s) => s.element === el && s.pieces.some((p) => p.slot === slot)
      );
      if (matchingSets.length > 0 && Math.random() < 0.42) {
        const endgamePool = matchingSets.filter((s) => s.bonuses.some((b) => Boolean(b.keystoneId)));
        const poolToPick =
          safeLevel >= 18 && endgamePool.length > 0 && Math.random() < 0.55 ? endgamePool : matchingSets;
        const picked = poolToPick[Math.floor(Math.random() * poolToPick.length)];
        return createSetEquipment(picked.id, slot, rarity, safeLevel);
      }

      const uniquePool = getUniqueEquipmentPool({ slot, rarity });
      if (uniquePool.length > 0 && Math.random() < 0.28) {
        const pickedUnique = uniquePool[Math.floor(Math.random() * uniquePool.length)];
        return createUniqueEquipment(pickedUnique.id, Math.max(safeLevel, pickedUnique.recommendedLevel));
      }
    }

    return createCatalogEquipment(slot, rarity, el, safeLevel);
  }

  /**
   * Synergistic ring for Quest 3
   */
  static generateSynergisticRing(glovesElement: ElementType): Item {
    const ringElement = EquipmentSystem.getTuongSinhElement(glovesElement);
    return createCatalogEquipment(
      EquipmentSlotType.NHAN,
      Rarity.TOT,
      ringElement,
      1,
      `Nhẫn Gỗ Tương Sinh (${ringElement})`
    );
  }

  /**
   * Generates a Rare/Legendary/Mythic High-Level Boss Mount Item
   */
  static generateRareBossMount(bossLevel: number = 20): Item {
    const el = getRandomElement();
    const roll = Math.random();
    const rarity =
      bossLevel >= 30 && roll < 0.2
        ? Rarity.THAN_THOAI
        : roll < 0.55
        ? Rarity.HUYEN_THOAI
        : Rarity.HIEM;

    const uniqueMounts = getUniqueEquipmentPool({ category: "MOUNT", rarity });
    if (uniqueMounts.length > 0 && Math.random() < 0.7) {
      const picked = uniqueMounts[Math.floor(Math.random() * uniqueMounts.length)];
      const uniqueMount = createUniqueEquipment(picked.id, Math.max(10, bossLevel));
      uniqueMount.description = `[Thú Cưỡi Hiếm Boss] ${uniqueMount.description}`;
      return uniqueMount;
    }

    const mountItem = createCatalogEquipment(
      EquipmentSlotType.THU_CUOI,
      rarity,
      el,
      Math.max(10, bossLevel)
    );
    mountItem.name = `🔥 ${mountItem.name}`;
    mountItem.description = `[Thú Cưỡi Hiếm Boss] ${mountItem.description} Tăng mạnh tốc độ di chuyển và thần lực chiến đấu.`;
    return mountItem;
  }
}

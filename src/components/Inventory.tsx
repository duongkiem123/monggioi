/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import CharacterEquipmentSystem, {
  CharacterEquipmentSystemProps,
  getEnhanceCost as getEquipmentEnhanceCost,
  XIANXIA_EQUIPMENT_SLOTS,
} from "./CharacterEquipmentSystem";
import { Item, PlayerStats, EquipmentSlotType, Rarity } from "../types";

export interface InventoryProps {
  playerStats: PlayerStats;
  inventory: Item[];
  equippedItems: Item[];
  onEquipItem: (item: Item) => void;
  onUnequipItem: (item: Item) => void;
  onEnhanceItem: (item: Item, costGold: number, costStones: number) => void;
  onSellItem: (item: Item, goldReward: number) => void;
  onSellMultipleItems?: (itemsToSell: { item: Item; sellVal: number }[]) => void;
  onBatchSalvageItems?: (itemsToSalvage: Item[], stonesGained: number, goldGained: number) => void;
  onQuickSwapSets?: (nextEquipped: Item[], nextInventory: Item[]) => void;
  onOpenAlchemy?: () => void;
  onNavigateToForge?: (target: "CRAFTING" | "ENHANCE" | "REFORGE") => void;
  onCraftQuickPill?: (recipe: "HOI_HUYET" | "TU_KHI" | "TAY_TUY", costGold: number, costStones: number) => boolean;
  onReceiveCraftedItem?: (item: Item) => boolean;
  onAddMessage?: (msg: string) => void;
  onClose?: () => void;
}

export const getEnhanceCost = getEquipmentEnhanceCost;
export const EQUIPMENT_SLOTS_CONFIG = XIANXIA_EQUIPMENT_SLOTS;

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

export const ALL_13_SLOTS: EquipmentSlotType[] = ALL_15_SLOTS;

export default function Inventory(props: InventoryProps) {
  return <CharacterEquipmentSystem {...props} />;
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, EquipmentSlotType, Item, Rarity, SectName } from "../types";
import { EquipmentSystem } from "./EquipmentSystem";
import { Equipment } from "../models/Equipment";

export interface PlayerProfileData {
  monPhai: SectName | null;
  level: number;
  exp: number;
  maxExp: number;
  gold: number;
  equippedItems: Partial<Record<EquipmentSlotType, Item | null>>;
  inventory: Item[];
  materials: {
    daThu: number;
    xuongThu: number;
    [key: string]: number;
  };
  elementPoints: Record<ElementType, number>;
  isNguHanhLuanChuyenActive: boolean;
  activeBuffMessage: string | null;
  setBonusDescriptions: string[];
  daLoiKiep: number;
  linhHachLoi: number;
  loiLinhInventory: Item[];
}

const ALL_SLOTS: EquipmentSlotType[] = [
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
  EquipmentSlotType.THU_CUOI,
];

class PlayerProfileManager {
  private data: PlayerProfileData = {
    monPhai: null,
    level: 0,
    exp: 0,
    maxExp: 100,
    gold: 50,
    equippedItems: ALL_SLOTS.reduce((acc, slot) => {
      acc[slot] = null;
      return acc;
    }, {} as Record<EquipmentSlotType, Item | null>),
    inventory: [],
    materials: {
      daThu: 0,
      xuongThu: 0,
    },
    elementPoints: {
      [ElementType.KIM]: 0,
      [ElementType.MOC]: 0,
      [ElementType.THUY]: 0,
      [ElementType.HOA]: 0,
      [ElementType.THO]: 0,
    },
    isNguHanhLuanChuyenActive: false,
    activeBuffMessage: null,
    setBonusDescriptions: [],
    daLoiKiep: 0,
    linhHachLoi: 0,
    loiLinhInventory: [],
  };

  private listeners: (() => void)[] = [];

  getData(): PlayerProfileData {
    return this.data;
  }

  addDaLoiKiep(amount: number) {
    this.data.daLoiKiep = (this.data.daLoiKiep || 0) + amount;
    this.notify();
  }

  addLinhHachLoi(amount: number) {
    this.data.linhHachLoi = (this.data.linhHachLoi || 0) + amount;
    this.notify();
  }

  useLinhHachLoi(): boolean {
    if ((this.data.linhHachLoi || 0) >= 1) {
      this.data.linhHachLoi -= 1;
      this.notify();
      return true;
    }
    return false;
  }

  addToLoiLinhInventory(item: Item) {
    if (!this.data.loiLinhInventory) {
      this.data.loiLinhInventory = [];
    }
    const preparedItem: Item = { ...item, inLoiLinhPouch: true, isLoiLinhItem: true };
    this.data.loiLinhInventory.push(preparedItem);
    
    // Also mirror to main inventory marked with inLoiLinhPouch: true for consistency
    const existingIndex = this.data.inventory.findIndex(i => i.id === item.id);
    if (existingIndex >= 0) {
      this.data.inventory[existingIndex] = preparedItem;
    } else {
      this.data.inventory.push(preparedItem);
    }
    this.notify();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  syncFromAppState(params: {
    level?: number;
    exp?: number;
    maxExp?: number;
    gold?: number;
    monPhai?: SectName | null;
    equippedItemsList?: Item[];
    inventoryList?: Item[];
  }) {
    if (params.level !== undefined) this.data.level = params.level;
    if (params.exp !== undefined) this.data.exp = params.exp;
    if (params.maxExp !== undefined) this.data.maxExp = params.maxExp;
    if (params.gold !== undefined) this.data.gold = Math.max(0, params.gold);
    if (params.monPhai !== undefined && params.monPhai !== null) {
      this.data.monPhai = params.monPhai;
    }
    if (params.inventoryList !== undefined) {
      this.data.inventory = [...params.inventoryList];
    }
    if (params.equippedItemsList !== undefined) {
      const nextMap = ALL_SLOTS.reduce((acc, slot) => {
        acc[slot] = null;
        return acc;
      }, {} as Record<EquipmentSlotType, Item | null>);
      params.equippedItemsList.forEach((item) => {
        if (item?.slot) {
          nextMap[item.slot] = item;
        }
      });
      this.data.equippedItems = nextMap;
    }
    this.recalculateNgũHanh();
    this.notify();
  }

  setSect(sect: SectName) {
    this.data.monPhai = sect;
    this.notify();
  }

  setLevel(lvl: number) {
    this.data.level = lvl;
    this.notify();
  }

  addGold(amount: number) {
    this.data.gold = Math.max(0, this.data.gold + amount);
    this.notify();
  }

  addStones(_amount: number) {
    this.notify();
  }

  addExp(amount: number): boolean {
    this.data.exp += amount;
    let leveledUp = false;
    if (this.data.exp >= this.data.maxExp) {
      this.data.level += 1;
      this.data.exp -= this.data.maxExp;
      this.data.maxExp = Math.round(this.data.maxExp * 1.5);
      leveledUp = true;
    }
    this.recalculateNgũHanh();
    this.notify();
    return leveledUp;
  }

  addMaterials(daThu: number, xuongThu: number) {
    this.data.materials.daThu += daThu;
    this.data.materials.xuongThu += xuongThu;
    this.notify();
  }

  equipItem(item: Item) {
    const slot = item.slot;
    const previousEquipped = this.data.equippedItems[slot];

    // Remove from inventory
    this.data.inventory = this.data.inventory.filter((i) => i.id !== item.id);

    // If previous item existed, place back to inventory
    if (previousEquipped) {
      this.data.inventory.push(previousEquipped);
    }

    // Equip
    this.data.equippedItems[slot] = item;

    // Recalculate elemental stats and check synergies
    this.recalculateNgũHanh();
    this.notify();
  }

  unequipItem(slot: EquipmentSlotType) {
    const item = this.data.equippedItems[slot];
    if (item) {
      this.data.equippedItems[slot] = null;
      this.data.inventory.push(item);
      this.recalculateNgũHanh();
      this.notify();
    }
  }

  addToInventory(item: Item) {
    this.data.inventory.push(item);
    this.notify();
  }

  toggleItemLock(itemId: string) {
    // Tủy Đồ: Khóa dòng
    const item = this.data.inventory.find((i) => i.id === itemId);
    if (item) {
      item.isLocked = !item.isLocked;
      this.notify();
      return;
    }

    // Check equipped items
    for (const slot of ALL_SLOTS) {
      const eq = this.data.equippedItems[slot];
      if (eq && eq.id === itemId) {
        eq.isLocked = !eq.isLocked;
        this.notify();
        return;
      }
    }
  }

  /**
   * Recalculates total element points and checks elemental set synergy & hidden line activations
   */
  recalculateNgũHanh(): { hiddenLineActivated: boolean; setActivated: boolean } {
    // 1. Calculate base elemental points across all 13 slots
    const totals: Record<ElementType, number> = {
      [ElementType.KIM]: 0,
      [ElementType.MOC]: 0,
      [ElementType.THUY]: 0,
      [ElementType.HOA]: 0,
      [ElementType.THO]: 0,
    };

    ALL_SLOTS.forEach((slot) => {
      const item = this.data.equippedItems[slot];
      if (item) {
        const itemPts = 10 + (item.level || 0) * 2;
        totals[item.element] = (totals[item.element] || 0) + itemPts;

        if (item.lines) {
          item.lines.forEach((line) => {
            if (!line.isHidden || line.isActivated) {
              if (line.statName.includes("Điểm")) {
                totals[item.element] += line.statValue;
              }
            }
          });
        }
      }
    });

    this.data.elementPoints = totals;

    // 2. Check activation of hidden lines 2, 4, 6 for all equipped items
    let hiddenLineActivated = false;
    ALL_SLOTS.forEach((slot) => {
      const item = this.data.equippedItems[slot];
      if (item && item.lines) {
        const mainEl = item.element;
        const mainPoints = totals[mainEl] || 0;
        const synEl = EquipmentSystem.getTuongSinhElement(mainEl);
        const synPoints = totals[synEl] || 0;
        const counterEl = EquipmentSystem.getTuongKhacElement(mainEl);
        const counterPoints = totals[counterEl] || 0;

        const line2Active = mainPoints >= 20;
        const line4Active = synPoints >= 30;
        const line6Active = counterPoints >= 40 || (mainPoints >= 35 && synPoints >= 35);

        item.lines.forEach((line) => {
          if (line.id === 2) {
            if (!line.isActivated && line2Active) hiddenLineActivated = true;
            line.isActivated = line2Active;
          }
          if (line.id === 4) {
            if (!line.isActivated && line4Active) hiddenLineActivated = true;
            line.isActivated = line4Active;
          }
          if (line.id === 6) {
            if (!line.isActivated && line6Active) hiddenLineActivated = true;
            line.isActivated = line6Active;
          }
        });
      }
    });

    // 3. Check 3/5/7 piece elemental sets
    const setBonus = EquipmentSystem.checkSetBonus(this.data.equippedItems as any);
    this.data.setBonusDescriptions = setBonus.setDescriptions;

    // 4. Check Set Ngũ Hành Luân Chuyển: 5 armor slots having 5 distinct elements
    const setSlots: EquipmentSlotType[] = [
      EquipmentSlotType.AO,
      EquipmentSlotType.MU,
      EquipmentSlotType.BAO_TAY,
      EquipmentSlotType.GIAY,
      EquipmentSlotType.DAI_LUNG,
    ];

    const equippedElements = new Set<ElementType>();
    let fullSetEquipped = true;

    setSlots.forEach((slot) => {
      const item = this.data.equippedItems[slot];
      if (item) {
        equippedElements.add(item.element);
      } else {
        fullSetEquipped = false;
      }
    });

    const isSetActivated = fullSetEquipped && equippedElements.size === 5;
    this.data.isNguHanhLuanChuyenActive = isSetActivated;

    if (isSetActivated) {
      this.data.activeBuffMessage = "Ngũ Hành Luân Chuyển: +10% Sát Thương, Hồi 5% HP, +20% Tốc Độ";
    } else {
      this.data.activeBuffMessage = null;
    }

    return { hiddenLineActivated, setActivated: isSetActivated };
  }
}

export const playerProfile = new PlayerProfileManager();
export const playerProfileManager = playerProfile;

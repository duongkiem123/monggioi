/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import {
  Item,
  PlayerStats,
  Rarity,
  EquipmentSlotType,
  ElementType,
  SectName,
} from "../types";
import { soundEffects } from "../utils/SoundEffects";
import {
  playerLevelManager,
  ATTRIBUTE_DEFS,
  AttributeKey,
} from "../models/PlayerLevelManager";
import { playerProfileManager } from "../utils/playerProfile";
import { calculateElementalResonance } from "../utils/ElementalResonance";
import { SECT_ELEMENT_MAP, EquipmentGenerator } from "../utils/EquipmentGenerator";
import { getSectBuff } from "../utils/SectBuffs";
import { calculateUnifiedCombatPower } from "../utils/UnifiedCombatPower";
import { Modal } from "./ui/Modal";
import { evaluateNamedSetBonuses, NAMED_SET_DEFINITIONS } from "../utils/EquipmentCatalog";
import EquipmentCompendiumModal from "./EquipmentCompendiumModal";
import {
  BOSS_TOKEN_EXCHANGE_COST,
  compareItems,
  exchangeBossTokenForSetItem,
} from "../utils/lootSystem";
import { getRarityDisplayName, RARITY_ORDER } from "../utils/gameData";
import { playerStoryState } from "../utils/playerStoryState";
import {
  Shield,
  Sparkles,
  Plus,
  Trash2,
  Check,
  Coins,
  Award,
  Zap,
  Sword,
  Heart,
  Eye,
  RefreshCw,
  Lock,
  Unlock,
  Layers,
  Flame,
  Droplets,
  Wind,
  Skull,
  User,
  ArrowUpDown,
  X,
  Crown,
  Gem,
  Package,
  ArrowRightLeft,
  Wand2,
  Hammer,
  Filter,
  FlaskConical,
  HelpCircle,
  Move,
  BookOpen,
} from "lucide-react";

export interface CharacterEquipmentSystemProps {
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

// 12-14 Symmetrical Xianxia Equipment Slots Configuration
export interface XianxiaSlotConfig {
  slot: EquipmentSlotType;
  label: string;
  xianxiaName: string;
  icon: string;
  side: "left" | "right";
  order: number;
  category: "WEAPON" | "ARMOR" | "ACCESSORY" | "SPECIAL";
}

export const XIANXIA_EQUIPMENT_SLOTS: XianxiaSlotConfig[] = [
  // CỘT TRÁI (Phòng Ngự / Vũ Khí / Thú Cưỡi)
  {
    slot: EquipmentSlotType.MU,
    label: "Mũ / Mão",
    xianxiaName: "Tiên Quan",
    icon: "👑",
    side: "left",
    order: 1,
    category: "ARMOR",
  },
  {
    slot: EquipmentSlotType.DAY_CHUYEN,
    label: "Dây Chuyền",
    xianxiaName: "Bội Ngọc",
    icon: "📿",
    side: "left",
    order: 2,
    category: "ACCESSORY",
  },
  {
    slot: EquipmentSlotType.VU_KHI,
    label: "Vũ Khí",
    xianxiaName: "Linh Kiếm",
    icon: "⚔️",
    side: "left",
    order: 3,
    category: "WEAPON",
  },
  {
    slot: EquipmentSlotType.BAO_TAY,
    label: "Bao Tay",
    xianxiaName: "Hộ Uyển",
    icon: "🥊",
    side: "left",
    order: 4,
    category: "ARMOR",
  },
  {
    slot: EquipmentSlotType.NHAN,
    label: "Nhẫn Trái",
    xianxiaName: "Linh Phù",
    icon: "💍",
    side: "left",
    order: 5,
    category: "ACCESSORY",
  },
  {
    slot: EquipmentSlotType.PHI_PHONG,
    label: "Phi Phong",
    xianxiaName: "Tiên Bào",
    icon: "🧣",
    side: "left",
    order: 6,
    category: "ARMOR",
  },
  {
    slot: EquipmentSlotType.PHAP_BAO_1,
    label: "Pháp Bảo Công",
    xianxiaName: "Thần Bảo Công",
    icon: "🪞",
    side: "left",
    order: 7,
    category: "SPECIAL",
  },
  {
    slot: EquipmentSlotType.THU_CUOI,
    label: "Thú Cưỡi",
    xianxiaName: "Linh Thú",
    icon: "🦅",
    side: "left",
    order: 8,
    category: "SPECIAL",
  },

  // CỘT PHẢI (Áo Giáp / Đai Lưng / Nhẫn / Ngọc Bội / Giày / Quan Ấn / Pháp Bảo Thủ)
  {
    slot: EquipmentSlotType.AO,
    label: "Áo Giáp",
    xianxiaName: "Đạo Y",
    icon: "🥋",
    side: "right",
    order: 9,
    category: "ARMOR",
  },
  {
    slot: EquipmentSlotType.DAI_LUNG,
    label: "Đai Lưng",
    xianxiaName: "Trữ Vật Đai",
    icon: "🎗️",
    side: "right",
    order: 10,
    category: "ARMOR",
  },
  {
    slot: EquipmentSlotType.NHAN_2,
    label: "Nhẫn Phải",
    xianxiaName: "Giới Chỉ",
    icon: "💍",
    side: "right",
    order: 11,
    category: "ACCESSORY",
  },
  {
    slot: EquipmentSlotType.NGOC_BOI,
    label: "Ngọc Bội",
    xianxiaName: "Mệnh Phù",
    icon: "🧿",
    side: "right",
    order: 12,
    category: "ACCESSORY",
  },
  {
    slot: EquipmentSlotType.GIAY,
    label: "Giày",
    xianxiaName: "Phi Vân Ngoa",
    icon: "👢",
    side: "right",
    order: 13,
    category: "ARMOR",
  },
  {
    slot: EquipmentSlotType.QUAN_AN,
    label: "Quan Ấn",
    xianxiaName: "Tông Môn Lệnh",
    icon: "📜",
    side: "right",
    order: 14,
    category: "SPECIAL",
  },
  {
    slot: EquipmentSlotType.PHAP_BAO_2,
    label: "Pháp Bảo Thủ",
    xianxiaName: "Hộ Pháp Bảo",
    icon: "🔔",
    side: "right",
    order: 15,
    category: "SPECIAL",
  },
];

export const getEnhanceCost = (item: Item) => {
  const baseGold = 100;
  const baseStones = 1;
  const factor = (item.level || 0) + 1;
  let multiplier = 1;
  if (item.rarity === Rarity.PHU_TRAM) multiplier = 0.8;
  else if (item.rarity === Rarity.TOT) multiplier = 1.5;
  else if (item.rarity === Rarity.HIEM) multiplier = 2;
  else if (item.rarity === Rarity.HUYEN_THOAI) multiplier = 3.5;
  else if (item.rarity === Rarity.THAN_THOAI) multiplier = 5.0;

  return {
    gold: Math.round(baseGold * factor * multiplier),
    stones: Math.round(baseStones * factor),
  };
};

const getEffectiveItemStats = (item: Item) => {
  const lvl = item.level || 0;
  const iAtk = item.atk || 0;
  const iDef = item.def || 0;
  const iHp = item.hp || 0;
  const iCrit = item.crit || 0;
  const gem = item.socketedGem;

  const atk = iAtk + Math.round(lvl * iAtk * 0.15) + lvl * 5 + (gem?.atkBonus || 0);
  const def = iDef + Math.round(lvl * iDef * 0.15) + lvl * 3 + (gem?.defBonus || 0);
  const hp = iHp + Math.round(lvl * iHp * 0.15) + lvl * 20 + (gem?.hpBonus || 0);
  const critPct = iCrit * 100 + lvl + (gem?.critPctBonus || 0);
  const power = Math.round(
    atk * 3.5 +
      def * 2.8 +
      hp * 0.5 +
      critPct * 15 +
      (item.lines?.length || 0) * 20 +
      (gem ? gem.tier * 120 : 0)
  );

  return { atk, def, hp, critPct, power };
};

const isItemEquipable = (item: Item): boolean => {
  const itemType = (item as { type?: string }).type;
  if (itemType === "PILL" || itemType === "MATERIAL") return false;
  return Object.values(EquipmentSlotType).includes(item.slot);
};

const findEquippedComparisonTarget = (candidate: Item, equippedList: Item[]): Item | null => {
  if (!isItemEquipable(candidate)) return null;
  if (equippedList.some((e) => e.id === candidate.id)) return null;

  if (candidate.slot === EquipmentSlotType.NHAN || candidate.slot === EquipmentSlotType.NHAN_2) {
    const r1 = equippedList.find((e) => e.slot === EquipmentSlotType.NHAN);
    const r2 = equippedList.find((e) => e.slot === EquipmentSlotType.NHAN_2);
    if (r1 && r2) {
      return getEffectiveItemStats(r1).power <= getEffectiveItemStats(r2).power ? r1 : r2;
    }
    return candidate.slot === EquipmentSlotType.NHAN ? r1 || r2 || null : r2 || r1 || null;
  }

  if (candidate.slot === EquipmentSlotType.PHAP_BAO_1 || candidate.slot === EquipmentSlotType.PHAP_BAO_2) {
    const p1 = equippedList.find((e) => e.slot === EquipmentSlotType.PHAP_BAO_1);
    const p2 = equippedList.find((e) => e.slot === EquipmentSlotType.PHAP_BAO_2);
    if (p1 && p2) {
      return getEffectiveItemStats(p1).power <= getEffectiveItemStats(p2).power ? p1 : p2;
    }
    return candidate.slot === EquipmentSlotType.PHAP_BAO_1 ? p1 || p2 || null : p2 || p1 || null;
  }

  return equippedList.find((e) => e.slot === candidate.slot) || null;
};

export const CharacterEquipmentSystem: React.FC<CharacterEquipmentSystemProps> = ({
  playerStats,
  inventory,
  equippedItems,
  onEquipItem,
  onUnequipItem,
  onEnhanceItem,
  onSellItem,
  onSellMultipleItems,
  onBatchSalvageItems,
  onQuickSwapSets,
  onOpenAlchemy,
  onNavigateToForge,
  onCraftQuickPill,
  onReceiveCraftedItem,
  onAddMessage,
  onClose,
}) => {
  const [tick, setTick] = useState<number>(0);
  const [storyState, setStoryState] = useState(() => playerStoryState.getState());
  const [showTokenModal, setShowTokenModal] = useState<boolean>(false);
  const [selectedExchangeSetId, setSelectedExchangeSetId] = useState<string>(
    NAMED_SET_DEFINITIONS[0]?.id || "set_bach_ho"
  );
  const [selectedExchangeSlot, setSelectedExchangeSlot] = useState<EquipmentSlotType>(
    NAMED_SET_DEFINITIONS[0]?.pieces[0]?.slot || EquipmentSlotType.VU_KHI
  );

  // Responsive mobile view tab ("STATS_EQUIP" | "BAG")
  const [mobileTab, setMobileTab] = useState<"STATS_EQUIP" | "BAG">("STATS_EQUIP");

  // Selected item for inspection / enhancement
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  // Hover quick-compare tooltip state (desktop)
  const [hoveredInvItem, setHoveredInvItem] = useState<{ item: Item; x: number; y: number } | null>(null);

  // Bag Filter Tab ("ALL" | "PILLS" | "MATERIALS" | "EQUIPMENT" | "LOI_LINH")
  const [bagFilter, setBagFilter] = useState<"ALL" | "PILLS" | "MATERIALS" | "EQUIPMENT" | "LOI_LINH">("ALL");

  // Drag & Drop State
  const [draggedItem, setDraggedItem] = useState<Item | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<EquipmentSlotType | null>(null);
  const [isDragOverBag, setIsDragOverBag] = useState<boolean>(false);

  // Glowing slot feedback on equip/upgrade
  const [glowSlot, setGlowSlot] = useState<EquipmentSlotType | null>(null);
  const [glowingItemId, setGlowingItemId] = useState<string | null>(null);

  // Notification toast message
  const [notification, setNotification] = useState<string | null>(null);

  // Locked item IDs to protect against accidental selling or salvage
  const [lockedItemIds, setLockedItemIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem("tutien_locked_items");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Local Sort Mode State: "GROUP_TYPE" (Đan dược -> Nguyên liệu -> Trang bị) | "RARITY_DESC" | "LEVEL_DESC" | "ELEMENT"
  const [sortOrder, setSortOrder] = useState<"GROUP_TYPE" | "RARITY_DESC" | "LEVEL_DESC" | "ELEMENT">("GROUP_TYPE");

  // Direct Batch Salvage Modal State
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [salvageRarities, setSalvageRarities] = useState<Record<Rarity, boolean>>({
    [Rarity.PHU_TRAM]: true,
    [Rarity.THUONG]: true,
    [Rarity.TOT]: false,
    [Rarity.HIEM]: false,
    [Rarity.HUYEN_THOAI]: false,
    [Rarity.THAN_THOAI]: false,
  });

  // Quick Alchemy / Luyện Đan Modal State
  const [showAlchemyModal, setShowAlchemyModal] = useState<boolean>(false);
  const [alchemyRecipe, setAlchemyRecipe] = useState<"HOI_HUYET" | "TU_KHI" | "TAY_TUY">("HOI_HUYET");

  // Compendium (Đồ Giám) Modal State
  const [showCompendiumModal, setShowCompendiumModal] = useState<boolean>(false);

  // Re-render subscription for player level manager & story state
  useEffect(() => {
    playerLevelManager.ensurePointsMatchLevel();
    const unsub = playerLevelManager.subscribe(() => setTick((t) => t + 1));
    const unsubStory = playerStoryState.subscribe(() =>
      setStoryState({ ...playerStoryState.getState() })
    );
    return () => {
      unsub();
      unsubStory();
    };
  }, []);

  const attrs = playerLevelManager.attributes;
  const level = playerLevelManager.level;
  const rebirth = playerLevelManager.rebirthCount;
  const exp = playerLevelManager.exp;
  const reqExp = playerLevelManager.getReqExp();
  const expPercent = Math.min(100, Math.round((exp / reqExp) * 100));

  // Current Sect Profile & Element
  const profile = playerProfileManager.getData();
  const playerSect: SectName = (profile.monPhai as SectName) || "Thiếu Lâm";
  const playerElem = (playerSect ? SECT_ELEMENT_MAP[playerSect] : ElementType.KIM) || ElementType.KIM;
  const sectBuff = getSectBuff(playerSect);
  const resonance = calculateElementalResonance(equippedItems, playerElem);

  const namedSetSummary = useMemo(() => evaluateNamedSetBonuses(equippedItems), [equippedItems]);

  // Dynamic Total Stats Calculation based on Equipped Items + Attribute Points + Named Set Bonuses
  const totalStats = useMemo(() => {
    let eqAtk = 0;
    let eqDef = 0;
    let eqHp = 0;
    let eqMp = 0;
    let eqCrit = 0;
    let eqDodge = 0;

    equippedItems.forEach((item) => {
      const lvl = item.level || 0;
      const iAtk = item.atk || 0;
      const iDef = item.def || 0;
      const iHp = item.hp || 0;
      const iCrit = item.crit || 0;

      eqAtk += iAtk + Math.round(lvl * iAtk * 0.15) + lvl * 5;
      eqDef += iDef + Math.round(lvl * iDef * 0.15) + lvl * 3;
      eqHp += iHp + Math.round(lvl * iHp * 0.15) + lvl * 20;
      eqCrit += iCrit + lvl * 0.01;
    });

    const baseTotalAtk = playerStats.baseAtk + attrs.getBonusAtk() + eqAtk;
    const baseTotalDef = playerStats.baseDef + Math.floor(attrs.sinhLuc * 0.8) + eqDef;
    const baseTotalMaxHp = playerStats.maxHp + attrs.getBonusHp() + eqHp + namedSetSummary.flatHp;
    const baseTotalMaxMp = playerStats.maxMp + attrs.getBonusMp() + eqMp;

    const totalAtk = Math.round(baseTotalAtk * (1 + namedSetSummary.atkBonusPct));
    const totalDef = Math.round(baseTotalDef * (1 + namedSetSummary.defBonusPct));
    const totalMaxHp = Math.round(baseTotalMaxHp * (1 + namedSetSummary.hpBonusPct));
    const totalMaxMp = Math.round(baseTotalMaxMp * (1 + namedSetSummary.mpBonusPct));
    const totalCrit = (playerStats.baseCrit + eqCrit) * 100 + namedSetSummary.critBonusPct;
    const totalDodge = attrs.getBonusDodge() + eqDodge * 100 + namedSetSummary.dodgePct;
    const totalAtkSpeed = attrs.getBonusAtkSpeed() + namedSetSummary.castSpeedPct;
    const totalShieldIp = attrs.sinhLuc * 10 + totalDef * 5;

    return {
      atk: totalAtk,
      def: totalDef,
      maxHp: totalMaxHp,
      maxMp: totalMaxMp,
      crit: Math.min(100, Math.round(totalCrit)),
      dodge: Math.min(75, Math.round(totalDodge)),
      atkSpeed: totalAtkSpeed,
      shieldIp: totalShieldIp,
    };
  }, [playerStats, attrs, equippedItems, namedSetSummary]);

  // Calculate Xianxia Resistances
  const resistances = useMemo(() => {
    const baseResist = Math.min(75, Math.floor(attrs.sinhLuc * 0.5 + level * 0.3));
    const bonusLoiKiep = playerElem === ElementType.KIM ? 15 : 5;
    const bonusTamMa = Math.min(80, 10 + Math.floor(attrs.noiCong * 0.4));
    const bonusDoc = playerElem === ElementType.MOC ? 20 : 5;
    const bonusHoa = playerElem === ElementType.HOA ? 20 : 5;
    const bonusHan = playerElem === ElementType.THUY ? 20 : 5;

    return {
      tamMa: Math.min(85, baseResist + bonusTamMa),
      loiKiep: Math.min(85, baseResist + bonusLoiKiep),
      doc: Math.min(85, baseResist + bonusDoc),
      hoa: Math.min(85, baseResist + bonusHoa),
      han: Math.min(85, baseResist + bonusHan),
      allRes: baseResist,
    };
  }, [attrs.sinhLuc, attrs.noiCong, level, playerElem]);

  // Handle Point Allocation
  const handleAllocate = (key: AttributeKey, amount: number = 1) => {
    if (attrs.unassignedPoints < amount) return;
    playerLevelManager.allocatePoints(key, amount);
    soundEffects.playLevelUp();
    if (onAddMessage) {
      onAddMessage(`➕ Đã cộng +${amount} điểm vào ${ATTRIBUTE_DEFS[key].name}!`);
    }
  };

  const handleAllocateAll = (key: AttributeKey) => {
    const pts = attrs.unassignedPoints;
    if (pts <= 0) return;
    playerLevelManager.allocatePoints(key, pts);
    soundEffects.playBreakthrough();
    if (onAddMessage) {
      onAddMessage(`⚡ Đã phân phối tất cả ${pts} điểm vào ${ATTRIBUTE_DEFS[key].name}!`);
    }
  };

  // Reset Attributes
  const handleResetPoints = () => {
    const res = playerLevelManager.resetAttributes(true);
    soundEffects.playShield();
    setNotification(res.message);
    if (onAddMessage) onAddMessage(res.message);
  };

  // Toggle Item Lock
  const handleToggleLock = (itemId: string) => {
    setLockedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
        soundEffects.playClick();
        setNotification("🔓 Đã mở khóa bảo vệ trang bị.");
      } else {
        next.add(itemId);
        soundEffects.playShield();
        setNotification("🔒 Đã khóa bảo vệ trang bị (Tránh bán/phân giải nhầm).");
      }
      try {
        localStorage.setItem("tutien_locked_items", JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  };

  // Check if item slot is compatible with target slot
  const isSlotCompatible = (itemSlot: EquipmentSlotType, targetSlot: EquipmentSlotType) => {
    if (itemSlot === targetSlot) return true;
    // Both Ring 1 & Ring 2 accept NHAN
    if (
      (itemSlot === EquipmentSlotType.NHAN || itemSlot === EquipmentSlotType.NHAN_2) &&
      (targetSlot === EquipmentSlotType.NHAN || targetSlot === EquipmentSlotType.NHAN_2)
    ) {
      return true;
    }
    return false;
  };

  // Equip with sound and glowing animation (respecting Ring 1 / Ring 2 target drop slot)
  const handleEquip = (item: Item, targetSlot?: EquipmentSlotType) => {
    const slotToGlow = targetSlot || item.slot;
    const itemToEquip =
      targetSlot && targetSlot !== item.slot ? { ...item, slot: targetSlot } : item;
    onEquipItem(itemToEquip);
    soundEffects.playClick();
    setGlowSlot(slotToGlow);
    setGlowingItemId(item.id);
    setTimeout(() => {
      setGlowSlot(null);
      setGlowingItemId(null);
    }, 1200);
    setNotification(`✨ Đã mặc trang bị ${item.name} (${slotToGlow})!`);
  };

  // Unequip
  const handleUnequip = (item: Item) => {
    if (inventory.length >= 36) {
      soundEffects.playShield();
      setNotification("⚠️ Túi Trữ Vật đã đầy (36/36 ô)! Hãy bán, tách hoặc cất bớt đồ trước khi tháo.");
      return;
    }
    onUnequipItem(item);
    soundEffects.playClick();
    setNotification(`Đã tháo ${item.name} về Túi Trữ Vật.`);
  };

  // Enhance Item
  const handleEnhance = (item: Item) => {
    const { gold, stones } = getEnhanceCost(item);
    if (playerStats.gold < gold || playerStats.stones < stones) {
      soundEffects.playShield();
      setNotification(`❌ Không đủ tài nguyên! Cần ${gold} Vàng & ${stones} Đá Cường Hóa.`);
      return;
    }

    onEnhanceItem(item, gold, stones);
    const nextLevel = (item.level || 0) + 1;
    setSelectedItem((prev) => (prev && prev.id === item.id ? { ...prev, level: nextLevel } : prev));
    soundEffects.playBreakthrough();
    setNotification(`🔨 Cường hóa thành công! ${item.name} đạt cấp +${nextLevel}.`);
  };

  // Single Item Direct Salvage
  const handleDirectSalvageSingle = (item: Item) => {
    if (lockedItemIds.has(item.id)) {
      soundEffects.playShield();
      setNotification("❌ Trang bị đang bị khóa! Vui lòng mở khóa trước khi tách đồ.");
      return;
    }

    let stonesGained = 1;
    if (item.rarity === Rarity.TOT) stonesGained = 2;
    if (item.rarity === Rarity.HIEM) stonesGained = 3;
    if (item.rarity === Rarity.HUYEN_THOAI) stonesGained = 5;
    if (item.rarity === Rarity.THAN_THOAI) stonesGained = 10;
    stonesGained += item.level || 0;

    const goldGained = Math.round(getEnhanceCost(item).gold * 0.4);

    if (onBatchSalvageItems) {
      onBatchSalvageItems([item], stonesGained, goldGained);
    } else if (onSellMultipleItems) {
      onSellMultipleItems([{ item, sellVal: goldGained }]);
    } else {
      onSellItem(item, goldGained);
    }

    soundEffects.playBreakthrough();
    setNotification(`🔮 Đã tách [${item.name}], thu được +${stonesGained} Đá Cường Hóa & +${goldGained} Vàng!`);
    setSelectedItem(null);
  };

  // Batch Salvage Calculation
  const batchSalvageItemsList = useMemo(() => {
    return inventory.filter(
      (item) => salvageRarities[item.rarity] && !lockedItemIds.has(item.id)
    );
  }, [inventory, salvageRarities, lockedItemIds]);

  const totalBatchStones = useMemo(() => {
    return batchSalvageItemsList.reduce((acc, item) => {
      let base = 1;
      if (item.rarity === Rarity.TOT) base = 2;
      if (item.rarity === Rarity.HIEM) base = 3;
      if (item.rarity === Rarity.HUYEN_THOAI) base = 5;
      if (item.rarity === Rarity.THAN_THOAI) base = 10;
      return acc + base + (item.level || 0);
    }, 0);
  }, [batchSalvageItemsList]);

  const totalBatchGold = useMemo(() => {
    return batchSalvageItemsList.reduce((acc, item) => {
      return acc + Math.round(getEnhanceCost(item).gold * 0.35);
    }, 0);
  }, [batchSalvageItemsList]);

  const handleExecuteBatchSalvage = () => {
    if (batchSalvageItemsList.length === 0) return;
    if (onBatchSalvageItems) {
      onBatchSalvageItems(batchSalvageItemsList, totalBatchStones, totalBatchGold);
    } else if (onSellMultipleItems) {
      const itemsToSell = batchSalvageItemsList.map((item) => ({
        item,
        sellVal: Math.round(getEnhanceCost(item).gold * 0.35),
      }));
      onSellMultipleItems(itemsToSell);
    } else {
      batchSalvageItemsList.forEach((it) =>
        onSellItem(it, Math.round(getEnhanceCost(it).gold * 0.35))
      );
    }
    soundEffects.playBreakthrough();
    setNotification(
      `⚡ Đã phân giải ${batchSalvageItemsList.length} món, thu hoạch +${totalBatchStones} Đá Cường Hóa & +${totalBatchGold} Vàng!`
    );
    setShowBatchModal(false);
  };

  // Gom nhóm vật phẩm (Stack Items) để tiết kiệm không gian túi đồ
  const handleStackItems = () => {
    if (!inventory || inventory.length <= 1) {
      setNotification("ℹ️ Túi đồ không có đủ vật phẩm để gom nhóm!");
      return;
    }

    const initialCount = inventory.length;
    const groupedMap = new Map<string, Item>();
    const nonStackable: Item[] = [];

    for (const item of inventory) {
      const isUpgraded = (item.level || 0) > 0;
      const isConsumableOrMaterial =
        (item.slot as string) === "PILL" ||
        (item.slot as string) === "MATERIAL" ||
        (item as { type?: string }).type === "PILL" ||
        (item as { type?: string }).type === "MATERIAL" ||
        item.name.includes("Đan") ||
        item.name.includes("Thạch") ||
        item.name.includes("Tinh Hoa") ||
        item.name.includes("Thảo") ||
        item.name.includes("Dược") ||
        !isUpgraded;

      if (!isConsumableOrMaterial || isUpgraded) {
        nonStackable.push(item);
        continue;
      }

      // Group key by name, rarity, element, and slot
      const groupKey = `${item.name}__${item.rarity}__${item.element || "NONE"}__${item.slot}`;
      if (groupedMap.has(groupKey)) {
        const existing = groupedMap.get(groupKey)!;
        const currentQty = existing.quantity || existing.stackCount || 1;
        const addQty = item.quantity || item.stackCount || 1;
        const total = currentQty + addQty;
        existing.quantity = total;
        existing.stackCount = total;
      } else {
        const itemCopy = { ...item };
        const currentQty = itemCopy.quantity || itemCopy.stackCount || 1;
        itemCopy.quantity = currentQty;
        itemCopy.stackCount = currentQty;
        groupedMap.set(groupKey, itemCopy);
      }
    }

    const stackedList = [...Array.from(groupedMap.values()), ...nonStackable];
    const freedSlots = initialCount - stackedList.length;

    if (freedSlots > 0) {
      if (onQuickSwapSets) {
        onQuickSwapSets(equippedItems, stackedList);
      }
      soundEffects.playLevelUp();
      setNotification(
        `📦 Gom nhóm thành công! Đã gộp các vật phẩm trùng lặp, giải phóng ${freedSlots} ô trống trong túi đồ!`
      );
    } else {
      soundEffects.playClick();
      setNotification("ℹ️ Túi đồ đã gọn gàng, không có vật phẩm trùng lặp nào cần gom nhóm thêm.");
    }
  };

  // Quick Alchemy Craft Handler
  const handleCraftPill = () => {
    const costGold = alchemyRecipe === "HOI_HUYET" ? 50 : alchemyRecipe === "TU_KHI" ? 80 : 0;
    const costStones = alchemyRecipe === "TAY_TUY" ? 5 : 1;

    if (playerStats.gold < costGold || playerStats.stones < costStones) {
      soundEffects.playShield();
      setNotification(`❌ Không đủ nguyên liệu! Cần ${costGold} Vàng & ${costStones} Đá Cường Hóa.`);
      return;
    }

    if (onCraftQuickPill) {
      const ok = onCraftQuickPill(alchemyRecipe, costGold, costStones);
      if (!ok) {
        soundEffects.playShield();
        setNotification(`❌ Luyện đan thất bại do thiếu nguyên liệu!`);
        return;
      }
    } else if (alchemyRecipe === "TAY_TUY") {
      playerLevelManager.resetAttributes(true);
    }

    soundEffects.playBreakthrough();
    const label =
      alchemyRecipe === "HOI_HUYET"
        ? "Hồi Huyết Đan (+1 Thuốc HP)"
        : alchemyRecipe === "TU_KHI"
        ? "Tụ Khí Đan (+1 Thuốc MP)"
        : "Tẩy Tủy Đan (Hoàn trả điểm Tiềm Năng)";
    setNotification(`🔥 Luyện đan thành công: ${label}!`);
    setShowAlchemyModal(false);
  };

  // Mock Full 15-Slot Legendary Set for testing & showcasing
  const handleGenerateMockSet = () => {
    soundEffects.playLevelUp();
    const mockSet = EquipmentGenerator.generateFull15SlotSet(playerElem);
    mockSet.forEach((item) => onEquipItem(item));
    setNotification(`⚡ Đã trang bị trọn bộ 15 món Chí Tôn Cam (+4) Hệ ${playerElem}!`);
    setTimeout(() => setNotification(null), 4000);
  };

  // Helper to categorize item
  const getItemCategory = (item: Item): "PILLS" | "MATERIALS" | "EQUIPMENT" => {
    const itemType = (item as { type?: string }).type;
    if (itemType === "PILL") return "PILLS";
    if (itemType === "MATERIAL") return "MATERIALS";
    const nameLower = item.name.toLowerCase();
    const isEquipSlot = Object.values(EquipmentSlotType).includes(item.slot);
    if (!isEquipSlot && (nameLower.includes("đan") || nameLower.includes("dược") || nameLower.includes("linh dịch"))) {
      return "PILLS";
    }
    if (!isEquipSlot && (nameLower.includes("quặng") || nameLower.includes("đá") || nameLower.includes("thạch") || nameLower.includes("gỗ") || nameLower.includes("tinh hoa"))) {
      return "MATERIALS";
    }
    return "EQUIPMENT";
  };

  // Merged available inventory including items stored in Túi Đựng Lôi Linh
  const allAvailableInventory = useMemo(() => {
    const profLoiLinh = playerProfileManager.getData().loiLinhInventory || [];
    const invMap = new Map<string, Item>();
    inventory.forEach((item) => invMap.set(item.id, item));
    profLoiLinh.forEach((item) => {
      if (!invMap.has(item.id)) {
        invMap.set(item.id, { ...item, inLoiLinhPouch: true, isLoiLinhItem: true });
      }
    });
    return Array.from(invMap.values());
  }, [inventory, tick]);

  // Auto-Sort Functionality
  const sortedInventory = useMemo(() => {
    const list = [...allAvailableInventory];

    const rarityRank = (r: Rarity) => {
      switch (r) {
        case Rarity.THAN_THOAI: return 5;
        case Rarity.HUYEN_THOAI: return 4;
        case Rarity.HIEM: return 3;
        case Rarity.TOT: return 2;
        case Rarity.THUONG: return 1;
        case Rarity.PHU_TRAM: return 0;
        default: return 0;
      }
    };

    if (sortOrder === "GROUP_TYPE") {
      // 1. Đan dược -> 2. Nguyên liệu -> 3. Trang bị (Theo phẩm cấp)
      list.sort((a, b) => {
        const catA = getItemCategory(a);
        const catB = getItemCategory(b);
        const catWeight = { PILLS: 1, MATERIALS: 2, EQUIPMENT: 3 };
        if (catWeight[catA] !== catWeight[catB]) {
          return catWeight[catA] - catWeight[catB];
        }
        return rarityRank(b.rarity) - rarityRank(a.rarity);
      });
    } else if (sortOrder === "RARITY_DESC") {
      list.sort((a, b) => {
        const diffRarity = rarityRank(b.rarity) - rarityRank(a.rarity);
        if (diffRarity !== 0) return diffRarity;
        return (b.level || 0) - (a.level || 0);
      });
    } else if (sortOrder === "LEVEL_DESC") {
      list.sort((a, b) => (b.level || 0) - (a.level || 0));
    } else if (sortOrder === "ELEMENT") {
      list.sort((a, b) => a.element.localeCompare(b.element));
    }

    return list;
  }, [allAvailableInventory, sortOrder]);

  // Dedicated Túi Đựng Lôi Linh items list
  const loiLinhItems = useMemo(() => {
    return sortedInventory.filter((item) => item.inLoiLinhPouch || item.isLoiLinhItem);
  }, [sortedInventory]);

  // Main Bag items (Excludes items stored inside Túi Đựng Lôi Linh to prevent bag clutter)
  const mainBagItems = useMemo(() => {
    return sortedInventory.filter((item) => !item.inLoiLinhPouch);
  }, [sortedInventory]);

  // Transfer handlers between Main Bag and Túi Đựng Lôi Linh
  const handleMoveToLoiLinh = (item: Item) => {
    const updated = allAvailableInventory.map((i) =>
      i.id === item.id ? { ...i, inLoiLinhPouch: true, isLoiLinhItem: true } : i
    );
    if (onQuickSwapSets) {
      onQuickSwapSets(equippedItems, updated);
    }
    playerProfileManager.addToLoiLinhInventory({ ...item, inLoiLinhPouch: true, isLoiLinhItem: true });
    soundEffects.playShield();
    setNotification(`⚡ Đã cất [${item.name}] vào Túi Đựng Lôi Linh để giải phóng ô túi chính!`);
    setSelectedItem({ ...item, inLoiLinhPouch: true, isLoiLinhItem: true });
  };

  const handleMoveToMainBag = (item: Item) => {
    if (mainBagItems.length >= 36) {
      soundEffects.playShield();
      setNotification(`⚠️ Hòm đồ chính đã đầy (36/36)! Vui lòng dọn túi trước khi chuyển.`);
      return;
    }
    const updated = allAvailableInventory.map((i) =>
      i.id === item.id ? { ...i, inLoiLinhPouch: false } : i
    );
    if (onQuickSwapSets) {
      onQuickSwapSets(equippedItems, updated);
    }
    soundEffects.playClick();
    setNotification(`📦 Đã chuyển [${item.name}] ra Hòm Đồ Chính!`);
    setSelectedItem({ ...item, inLoiLinhPouch: false });
  };

  // Filtered Bag Items for display
  const filteredBagItems = useMemo(() => {
    if (bagFilter === "LOI_LINH") {
      return loiLinhItems;
    }
    return mainBagItems.filter((item) => {
      if (bagFilter === "PILLS") return getItemCategory(item) === "PILLS";
      if (bagFilter === "MATERIALS") return getItemCategory(item) === "MATERIALS";
      if (bagFilter === "EQUIPMENT") return getItemCategory(item) === "EQUIPMENT";
      return true;
    });
  }, [mainBagItems, loiLinhItems, bagFilter]);

  // Dynamic grid matrix representation (36 for main bag, 18 for Lôi Linh sub-bag)
  const TOTAL_GRID_SLOTS = bagFilter === "LOI_LINH" ? 18 : 36;
  const gridCells = Array.from({ length: TOTAL_GRID_SLOTS }, (_, index) => {
    return filteredBagItems[index] || null;
  });

  const getEquippedBySlot = (slot: EquipmentSlotType) => {
    return equippedItems.find((item) => item.slot === slot);
  };

  // Color / Border / Glow styles by Rarity (Xám, Xanh, Tím, Vàng)
  const getRarityVisuals = (rarity: Rarity) => {
    switch (rarity) {
      case Rarity.PHU_TRAM:
        return {
          border: "border-slate-700/90 hover:border-slate-400",
          bg: "bg-gradient-to-br from-slate-900/90 to-slate-950/90",
          text: "text-slate-300",
          badgeBg: "bg-slate-800 text-slate-300 border-slate-700",
          glow: "hover:shadow-[0_0_10px_rgba(148,163,184,0.2)]",
          label: "Phàm Phẩm (Sơ Cấp)",
          starColor: "text-slate-400",
        };
      case Rarity.THUONG:
        return {
          border: "border-slate-600/90 hover:border-slate-300",
          bg: "bg-gradient-to-br from-slate-900/90 to-slate-950/90",
          text: "text-slate-200",
          badgeBg: "bg-slate-800 text-slate-200 border-slate-600",
          glow: "hover:shadow-[0_0_10px_rgba(203,213,225,0.25)]",
          label: "Thường (Trắng)",
          starColor: "text-slate-300",
        };
      case Rarity.TOT:
        return {
          border: "border-emerald-500/80 hover:border-emerald-300",
          bg: "bg-gradient-to-br from-emerald-950/60 via-slate-950/90 to-slate-900",
          text: "text-emerald-300 font-bold",
          badgeBg: "bg-emerald-950/80 text-emerald-300 border-emerald-500/40",
          glow: "shadow-[0_0_12px_rgba(16,185,129,0.3)] hover:shadow-[0_0_18px_rgba(16,185,129,0.5)]",
          label: "Ưu Tú (Lục)",
          starColor: "text-emerald-400",
        };
      case Rarity.HIEM:
        return {
          border: "border-cyan-400/90 hover:border-cyan-200",
          bg: "bg-gradient-to-br from-cyan-950/70 via-slate-950/90 to-blue-950/70",
          text: "text-cyan-300 font-bold",
          badgeBg: "bg-cyan-950/80 text-cyan-300 border-cyan-500/40",
          glow: "shadow-[0_0_16px_rgba(6,182,212,0.4)] ring-1 ring-cyan-400/30 hover:shadow-[0_0_22px_rgba(6,182,212,0.6)]",
          label: "Trân Phẩm (Lam/Tím)",
          starColor: "text-cyan-400",
        };
      case Rarity.HUYEN_THOAI:
        return {
          border: "border-amber-400/90 hover:border-yellow-300",
          bg: "bg-gradient-to-br from-amber-950/80 via-slate-950/90 to-yellow-950/70",
          text: "text-amber-300 font-black",
          badgeBg: "bg-amber-950/90 text-amber-300 border-amber-400/60 shadow-amber-500/30",
          glow: "shadow-[0_0_20px_rgba(245,158,11,0.4)] ring-1 ring-amber-400/60 hover:shadow-[0_0_28px_rgba(245,158,11,0.7)]",
          label: "Chí Tôn (Vàng/Cam)",
          starColor: "text-amber-400",
        };
      case Rarity.THAN_THOAI:
        return {
          border: "border-rose-400/95 hover:border-pink-300",
          bg: "bg-gradient-to-br from-rose-950/90 via-purple-950/80 to-amber-950/70",
          text: "text-rose-300 font-black",
          badgeBg: "bg-rose-950/95 text-rose-200 border-rose-400/80 shadow-rose-500/40",
          glow: "shadow-[0_0_24px_rgba(244,63,94,0.55)] ring-1 ring-rose-400/80 hover:shadow-[0_0_32px_rgba(244,63,94,0.8)]",
          label: "Thần Thoại (Đỏ Hồng)",
          starColor: "text-rose-400",
        };
      default:
        return {
          border: "border-slate-700/90 hover:border-slate-400",
          bg: "bg-gradient-to-br from-slate-900/90 to-slate-950/90",
          text: "text-slate-300",
          badgeBg: "bg-slate-800 text-slate-300 border-slate-700",
          glow: "hover:shadow-[0_0_10px_rgba(148,163,184,0.2)]",
          label: "Thường",
          starColor: "text-slate-400",
        };
    }
  };

  const getElementColor = (el: ElementType) => {
    switch (el) {
      case ElementType.KIM:
        return { bg: "bg-amber-500/20 text-amber-300 border-amber-500/40", name: "Kim" };
      case ElementType.MOC:
        return { bg: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40", name: "Mộc" };
      case ElementType.THUY:
        return { bg: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40", name: "Thủy" };
      case ElementType.HOA:
        return { bg: "bg-rose-500/20 text-rose-300 border-rose-500/40", name: "Hỏa" };
      case ElementType.THO:
        return { bg: "bg-orange-500/20 text-orange-300 border-orange-500/40", name: "Thổ" };
    }
  };

  // Drag & Drop Handlers
  const handleDragStart = (e: React.DragEvent, item: Item, fromEquipped: boolean) => {
    setDraggedItem(item);
    e.dataTransfer.setData("text/plain", JSON.stringify({ item, fromEquipped }));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOverSlot = (e: React.DragEvent, slot: EquipmentSlotType) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverSlot !== slot) {
      setDragOverSlot(slot);
    }
  };

  const handleDragLeaveSlot = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverSlot(null);
  };

  const handleDropOnSlot = (e: React.DragEvent, targetSlot: EquipmentSlotType) => {
    e.preventDefault();
    setDragOverSlot(null);

    if (!draggedItem) return;

    if (isSlotCompatible(draggedItem.slot, targetSlot)) {
      handleEquip(draggedItem, targetSlot);
      soundEffects.playLevelUp();
    } else {
      soundEffects.playShield();
      setNotification(`❌ Vật phẩm [${draggedItem.name}] thuộc ô [${draggedItem.slot}], không thể đặt vào [${targetSlot}]!`);
    }
    setDraggedItem(null);
  };

  const handleDropOnBag = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOverBag(false);
    if (!draggedItem) return;

    const isCurrentlyEquipped = equippedItems.some((eq) => eq.id === draggedItem.id);
    if (isCurrentlyEquipped) {
      handleUnequip(draggedItem);
    }
    setDraggedItem(null);
  };

  // Helper to render an equipment slot cell in Paperdoll
  const renderEquipmentSlotCell = (cfg: XianxiaSlotConfig) => {
    const item = getEquippedBySlot(cfg.slot);
    const isGlowing = glowSlot === cfg.slot;
    const isSelected = selectedItem?.id === item?.id;
    const isDragTarget = dragOverSlot === cfg.slot;

    if (item) {
      const rStyle = getRarityVisuals(item.rarity);
      const elStyle = getElementColor(item.element);

      return (
        <div
          key={cfg.slot}
          draggable
          onDragStart={(e) => handleDragStart(e, item, true)}
          onDragOver={(e) => handleDragOverSlot(e, cfg.slot)}
          onDragLeave={handleDragLeaveSlot}
          onDrop={(e) => handleDropOnSlot(e, cfg.slot)}
          onClick={() => {
            setSelectedItem(item);
            soundEffects.playClick();
          }}
          className={`relative group rounded-xl border p-2 flex flex-col justify-between cursor-pointer transition-all duration-200 select-none ${
            rStyle.border
          } ${rStyle.bg} ${rStyle.glow} ${
            isSelected
              ? "ring-2 ring-amber-300 scale-102 bg-slate-900 shadow-[0_0_18px_rgba(245,158,11,0.6)]"
              : "hover:scale-101"
          } ${
            isDragTarget
              ? "ring-4 ring-emerald-400 bg-emerald-950/60 scale-105 shadow-[0_0_25px_rgba(52,211,153,0.8)]"
              : ""
          } ${isGlowing ? "animate-bounce ring-4 ring-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.8)]" : ""}`}
        >
          {/* Top Line: Slot label & Upgrade Level */}
          <div className="flex items-center justify-between gap-1 leading-none mb-1">
            <span className="text-caption font-serif font-bold text-amber-200/90 truncate flex items-center gap-1">
              <span>{cfg.icon}</span> <span>{cfg.xianxiaName}</span>
            </span>
            <span className="text-caption font-mono font-black text-amber-300 bg-black/50 px-1 rounded border border-amber-500/30">
              +{item.level}
            </span>
          </div>

          {/* Middle: Item Name */}
          <p className={`text-xs font-serif font-bold truncate ${rStyle.text}`}>
            {item.name}
          </p>

          {/* Bottom: Element badge & Quick Unequip button */}
          <div className="flex items-center justify-between mt-1 pt-0.5 border-t border-slate-800/80">
            <span className={`text-caption font-mono px-1 py-0.2 rounded border ${elStyle.bg}`}>
              {item.element}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleUnequip(item);
              }}
              className="text-caption font-mono text-rose-400 hover:text-rose-300 uppercase underline"
              title="Tháo trang bị ra túi đồ"
            >
              Tháo
            </button>
          </div>
        </div>
      );
    }

    // Empty Slot Placeholder
    return (
      <div
        key={cfg.slot}
        onDragOver={(e) => handleDragOverSlot(e, cfg.slot)}
        onDragLeave={handleDragLeaveSlot}
        onDrop={(e) => handleDropOnSlot(e, cfg.slot)}
        onClick={() => {
          setBagFilter("EQUIPMENT");
          soundEffects.playClick();
        }}
        className={`rounded-xl border border-dashed p-2 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 group min-h-[58px] select-none ${
          isDragTarget
            ? "border-emerald-400 bg-emerald-950/80 ring-2 ring-emerald-400 scale-105 shadow-[0_0_20px_rgba(52,211,153,0.7)]"
            : "border-amber-500/30 hover:border-amber-400/80 bg-slate-950/50 hover:bg-slate-900/70"
        }`}
        title={`Kéo thả trang bị vào ô này hoặc Click để lọc trong túi`}
      >
        <span className="text-base opacity-75 group-hover:scale-115 transition">{cfg.icon}</span>
        <span className="text-caption font-serif text-slate-400 group-hover:text-amber-300 font-bold mt-0.5">
          {cfg.xianxiaName}
        </span>
        <span className="text-caption text-slate-600 font-mono italic">
          {isDragTarget ? "Thả vào đây" : "(Trống)"}
        </span>
      </div>
    );
  };

  return (
    <div
      id="character-equipment-system-root"
      className="bg-gradient-to-b from-[#0f141c] via-[#090d13] to-[#06080c] text-slate-100 rounded-3xl border-2 border-amber-500/40 p-3 sm:p-5 shadow-[0_0_35px_rgba(0,0,0,0.8)] max-w-7xl w-full mx-auto flex flex-col gap-4 font-sans select-none relative animate-fade-in backdrop-blur-2xl overflow-hidden ring-1 ring-emerald-500/20 tabular-nums"
    >
      {/* Ancient Oriental Corner Embellishments */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-400 pointer-events-none rounded-tl-xl" />
      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-amber-400 pointer-events-none rounded-tr-xl" />
      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-amber-400 pointer-events-none rounded-bl-xl" />
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-400 pointer-events-none rounded-br-xl" />

      {/* Top Banner Header with Jade & Gold Styling */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-amber-500/30 pb-3 bg-gradient-to-r from-amber-950/40 via-slate-950/90 to-emerald-950/30 -mx-3 -mt-3 sm:-mx-5 sm:-mt-5 p-4 rounded-t-3xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-[0_0_20px_rgba(245,158,11,0.5)] text-2xl border-2 border-yellow-200">
            ⚔️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 uppercase tracking-wider filter drop-shadow">
                HỆ THỐNG TRANG BỊ & TÚI TRỮ VẬT TIÊN HIỆP
              </h2>
              {rebirth > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-black font-mono text-caption shadow-sm">
                  Chuyển Sinh [{rebirth}]
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 font-serif flex items-center gap-2 mt-0.5">
              <span>Môn Phái: <strong className="text-amber-300">{playerSect}</strong> ({playerElem})</span>
              <span>•</span>
              <span>Đẳng Cấp: <strong className="text-emerald-300">Cấp {level} / {playerLevelManager.maxLevel}</strong></span>
              <span>•</span>
              <span className="text-amber-200/90 flex items-center gap-1">
                <Move className="w-3 h-3 text-amber-400" /> Hỗ trợ kéo thả (Drag & Drop)
              </span>
            </p>
          </div>
        </div>

        {/* Top Header Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              setShowCompendiumModal(true);
              soundEffects.playClick();
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/50 text-emerald-300 font-serif font-bold text-xs uppercase transition flex items-center gap-1.5 cursor-pointer"
            title="Xem toàn bộ Kho Trang Bị, Thần Bộ Danh Môn, Kỳ Bảo & Đan Dược"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" /> Đồ Giám
          </button>

          {/* Quick Mock Full Set */}
          <button
            onClick={handleGenerateMockSet}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-serif font-black text-xs uppercase shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-all duration-200 flex items-center gap-1.5 cursor-pointer border border-yellow-200"
            title="Trang bị trọn bộ 15 món Chí Tôn Cam (+4)"
          >
            <Sparkles className="w-3.5 h-3.5" /> MOCK FULL SET
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
              title="Đóng giao diện"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Tab Switcher (Visible on small screens) */}
      <div className="grid lg:hidden grid-cols-2 gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-amber-500/30">
        <button
          onClick={() => setMobileTab("STATS_EQUIP")}
          className={`py-2 px-2 rounded-lg font-serif font-bold text-xs uppercase transition flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === "STATS_EQUIP"
              ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md font-black"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <User className="w-3.5 h-3.5 shrink-0" /> 1. Trang Bị
        </button>
        <button
          onClick={() => setMobileTab("BAG")}
          className={`py-2 px-2 rounded-lg font-serif font-bold text-xs uppercase transition flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === "BAG"
              ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md font-black"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Package className="w-3.5 h-3.5 shrink-0" /> 2. Túi Đồ ({mainBagItems.length}/36)
        </button>
      </div>

      {/* Toast Notification Alert */}
      {notification && (
        <div className="bg-amber-950/90 border border-amber-500/60 text-amber-200 px-4 py-2.5 rounded-xl text-xs font-mono flex items-center justify-between shadow-lg animate-fade-in">
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" /> {notification}
          </span>
          <button
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-white ml-2 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* MAIN DUAL-PANEL PARALLEL LAYOUT (Grid 2 Equal Columns: Left Equipment/Stats, Right 6x6 Bag) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* ========================================================================= */}
        {/* 1. BẢNG TRANG BỊ & THUỘC TÍNH (BÊN TRÁI - COL 1)                          */}
        {/* ========================================================================= */}
        <div
          className={`bg-slate-950/70 border border-emerald-500/40 rounded-2xl p-4 shadow-[0_0_20px_rgba(16,185,129,0.1)] ring-1 ring-emerald-500/20 backdrop-blur-xl flex flex-col gap-4 relative overflow-hidden ${
            mobileTab === "STATS_EQUIP" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Top Jade Accents */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent pointer-events-none" />
          {/* Panel Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-400" />
              <h3 className="font-serif font-black text-amber-300 text-sm uppercase tracking-wider">
                BẢNG TRANG BỊ & TỔNG QUAN TU VI
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-caption font-mono text-slate-400">Điểm Tiềm Năng:</span>
              <span className={`px-2.5 py-0.5 rounded-lg font-mono font-black text-xs border ${attrs.unassignedPoints > 0 ? "bg-amber-500/20 text-amber-300 border-amber-400/50" : "bg-slate-900 text-slate-400 border-slate-700"}`}>
                +{attrs.unassignedPoints} Điểm
              </span>
            </div>
          </div>

          {/* 3-Column Sub-Layout inside Left Panel */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            {/* Cột 1: Thông tin cá nhân & 3 Thanh Sinh Tồn & Chỉ số chiến đấu (md:col-span-4) */}
            <div className="md:col-span-4 bg-slate-950/80 border border-amber-500/20 rounded-xl p-3 flex flex-col justify-between gap-3 shadow-inner">
              {/* Avatar 2D & Title */}
              <div className="flex items-center gap-3 border-b border-slate-800/80 pb-2.5">
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 via-slate-900 to-purple-900/40 border-2 border-amber-400/80 flex items-center justify-center text-2xl shadow-lg relative overflow-hidden">
                    <span className="text-3xl filter drop-shadow">🧘</span>
                    <div className="absolute inset-0 bg-radial from-amber-400/15 to-transparent pointer-events-none" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-md bg-amber-500 text-slate-950 font-black text-caption font-mono shadow">
                    Cấp {level}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="font-serif font-black text-amber-300 text-xs truncate">
                    {playerStats.name || "Tu Tiên Giả"}
                  </h4>
                  <p className="text-caption text-slate-400 truncate">
                    {playerStats.title || "Tán Tu Sơ Nhập"}
                  </p>
                  <span className="inline-block mt-0.5 text-caption font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    Linh Căn: {playerElem}
                  </span>
                </div>
              </div>

              {/* 3 Vital Survival Bars (Huyết Khí, Linh Lực, Thể Chất) */}
              <div className="space-y-2">
                {/* 1. Huyết Khí (HP - Red) */}
                <div>
                  <div className="flex justify-between items-center text-caption font-mono mb-0.5">
                    <span className="text-rose-400 font-bold flex items-center gap-1">
                      <Heart className="w-3 h-3" /> Huyết Khí (HP)
                    </span>
                    <span className="text-slate-300 font-bold">
                      {playerStats.hp} / {totalStats.maxHp}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-rose-500/40">
                    <div
                      className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-red-400 transition-all duration-300 shadow-[0_0_8px_rgba(244,63,94,0.6)]"
                      style={{
                        width: `${Math.min(100, (playerStats.hp / totalStats.maxHp) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* 2. Linh Lực (MP - Blue) */}
                <div>
                  <div className="flex justify-between items-center text-caption font-mono mb-0.5">
                    <span className="text-sky-400 font-bold flex items-center gap-1">
                      <Zap className="w-3 h-3" /> Linh Lực (MP)
                    </span>
                    <span className="text-slate-300 font-bold">
                      {playerStats.mp} / {totalStats.maxMp}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-sky-500/40">
                    <div
                      className="h-full bg-gradient-to-r from-sky-600 via-cyan-400 to-blue-400 transition-all duration-300 shadow-[0_0_8px_rgba(14,165,233,0.6)]"
                      style={{
                        width: `${Math.min(100, (playerStats.mp / totalStats.maxMp) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* 3. Thể Chất / Chân Khí (IP / Giáp - Yellow) */}
                <div>
                  <div className="flex justify-between items-center text-caption font-mono mb-0.5">
                    <span className="text-amber-300 font-bold flex items-center gap-1">
                      <Shield className="w-3 h-3" /> Thể Chất (IP)
                    </span>
                    <span className="text-amber-300 font-bold">
                      {totalStats.shieldIp} Giáp
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-amber-500/40">
                    <div
                      className="h-full bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-300 transition-all duration-300 shadow-[0_0_8px_rgba(245,158,11,0.6)]"
                      style={{ width: `85%` }}
                    />
                  </div>
                </div>

                {/* EXP Bar */}
                <div className="pt-1">
                  <div className="flex justify-between items-center text-caption font-mono mb-0.5">
                    <span className="text-slate-400">Tu Vi (EXP):</span>
                    <span className="text-emerald-400 font-bold">
                      {exp}/{reqExp} ({expPercent}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_6px_rgba(16,185,129,0.5)]"
                      style={{ width: `${expPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Realtime Combat Stats Summary Breakdown */}
              <div className="bg-slate-900/90 rounded-lg p-2 border border-amber-500/20 text-caption font-mono space-y-1">
                <div className="flex justify-between text-slate-300 pb-1 border-b border-slate-800">
                  <span className="text-amber-400 font-bold">🔥 Tổng Lực Chiến:</span>
                  <strong className="text-amber-400 font-black text-xs">
                    {calculateUnifiedCombatPower(playerStats, equippedItems, playerElem).combatPower.toLocaleString()}
                  </strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>⚔️ Công Kích:</span>
                  <strong className="text-amber-300">{totalStats.atk}</strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>🛡️ Phòng Ngự:</span>
                  <strong className="text-cyan-300">{totalStats.def}</strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>⚡ Bạo Kích:</span>
                  <strong className="text-purple-300">{totalStats.crit}%</strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>💨 Né Tránh:</span>
                  <strong className="text-rose-300">+{totalStats.dodge}%</strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>👟 Tốc Đánh:</span>
                  <strong className="text-emerald-300">+{totalStats.atkSpeed}%</strong>
                </div>
              </div>

              {namedSetSummary.activeSets.length > 0 && (
                <div className="bg-amber-950/30 rounded-lg p-2 border border-amber-500/40 text-caption font-mono space-y-1">
                  <div className="text-amber-300 font-bold flex items-center gap-1">
                    <Crown className="w-3 h-3" /> Thần Bộ Đang Mặc:
                  </div>
                  {namedSetSummary.activeSets.map((s) => (
                    <div key={s.setId} className="space-y-0.5">
                      <div className="text-amber-200 font-bold tabular-nums">
                        {s.icon} {s.setName} ({s.equippedCount}/{s.totalPieces})
                      </div>
                      {s.activeBonuses.map((b) => (
                        <div key={b.requiredPieces} className="text-caption text-emerald-300 pl-2">
                          ✓ {b.summary}
                        </div>
                      ))}
                      {s.keystone && (
                        <div className="text-caption text-amber-300 pl-2 font-bold">
                          ★ [{s.keystone.name}]: {s.keystone.desc}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cột 2: Mô hình Paperdoll & 15 Ô Trang Bị Đối Xứng (md:col-span-8) */}
            <div className="md:col-span-8 bg-slate-950/80 border border-amber-500/20 rounded-xl p-3 flex flex-col justify-between gap-2 shadow-inner">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                <span className="text-xs font-serif font-bold text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> 15 Ô TRANG BỊ ĐỐI XỨNG
                </span>
                <span className="text-caption font-mono text-slate-400">
                  Đang mặc: {equippedItems.length}/15 món
                </span>
              </div>

              {/* Symmetrical Paperdoll Layout with 2 Columns of Slots & Center Cultivator Model */}
              <div className="grid grid-cols-12 gap-2 items-center my-1">
                {/* Left Slots Column (4 cols) */}
                <div className="col-span-4 flex flex-col gap-1.5">
                  {XIANXIA_EQUIPMENT_SLOTS.filter((c) => c.side === "left").map((c) =>
                    renderEquipmentSlotCell(c)
                  )}
                </div>

                {/* Center Cultivator Paperdoll Model & Divine Aura (4 cols) */}
                <div className="col-span-4 flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900/40 border border-amber-500/20 relative min-h-[300px] overflow-hidden group">
                  {/* Rotating Divine Magic Array in background */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.15)_0%,transparent_75%)] animate-pulse pointer-events-none" />

                  {/* Cultivator Visual Silhouette */}
                  <div className="relative z-10 flex flex-col items-center text-center">
                    <div className="w-20 h-28 rounded-2xl bg-gradient-to-b from-amber-500/20 via-slate-900/90 to-purple-950/60 border-2 border-amber-400/50 flex items-center justify-center shadow-2xl relative">
                      <span className="text-5xl filter drop-shadow-[0_0_15px_rgba(251,191,36,0.6)]">
                        🧙‍♂️
                      </span>
                      <div className="absolute bottom-1 px-1.5 py-0.2 rounded bg-slate-950/90 text-amber-300 font-mono text-caption border border-amber-500/30">
                        {playerElem} Thể
                      </div>
                    </div>
                    <span className="text-caption font-serif font-black text-amber-200 mt-2">
                      Đạo Thể Tu Vi
                    </span>
                    <span className="text-caption font-mono text-slate-400">
                      {resonance.matchingCount} Món Đồng Hệ
                    </span>
                  </div>

                  {/* Quick Strip / Unequip all button at feet */}
                  <button
                    onClick={() => {
                      equippedItems.forEach((eq) => onUnequipItem(eq));
                      soundEffects.playClick();
                      setNotification("Đã tháo toàn bộ trang bị về túi.");
                    }}
                    className="absolute bottom-2 px-2 py-0.5 rounded bg-slate-950/90 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-rose-300 text-caption font-mono uppercase transition z-20 cursor-pointer"
                    title="Tháo nhanh toàn bộ trang bị"
                  >
                    Tháo Hết
                  </button>
                </div>

                {/* Right Slots Column (4 cols) */}
                <div className="col-span-4 flex flex-col gap-1.5">
                  {XIANXIA_EQUIPMENT_SLOTS.filter((c) => c.side === "right").map((c) =>
                    renderEquipmentSlotCell(c)
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Sub-Section of Left Panel: Nút Cộng Điểm Thuộc Tính & Kháng Tính Ngũ Hành */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-1">
            {/* Cộng Điểm Tiềm Năng (7 cols) */}
            <div className="md:col-span-7 bg-slate-950/80 border border-amber-500/20 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                <span className="text-xs font-serif font-bold text-amber-300 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-400" /> CỘNG ĐIỂM THUỘC TÍNH
                </span>
                <button
                  onClick={handleResetPoints}
                  className="text-caption font-mono text-slate-400 hover:text-amber-300 flex items-center gap-1 underline cursor-pointer"
                  title="Sử dụng Đá Tẩy Tủy hoàn trả lại toàn bộ điểm"
                >
                  <RefreshCw className="w-2.5 h-2.5 text-rose-400" /> Tẩy Điểm
                </button>
              </div>

              {/* 4 Attributes Allocation Grid */}
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(ATTRIBUTE_DEFS) as AttributeKey[]).map((key) => {
                  const def = ATTRIBUTE_DEFS[key];
                  let val = attrs.sucManh;
                  if (key === "THAN_PHAP") val = attrs.thanPhap;
                  if (key === "NOI_CONG") val = attrs.noiCong;
                  if (key === "SINH_LUC") val = attrs.sinhLuc;

                  return (
                    <div
                      key={key}
                      className="bg-slate-900/90 border border-slate-800 rounded-lg p-2 flex flex-col justify-between gap-1.5 hover:border-amber-500/40 transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-serif font-bold text-amber-200 flex items-center gap-1">
                          <span>{def.icon}</span> {def.name}
                        </span>
                        <span className="font-mono font-black text-xs text-white">{val}</span>
                      </div>

                      <div className="flex items-center gap-1 pt-0.5">
                        <button
                          onClick={() => handleAllocate(key, 1)}
                          disabled={attrs.unassignedPoints < 1}
                          className="flex-1 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-30 border border-amber-500/40 text-amber-300 font-mono font-bold text-caption transition cursor-pointer"
                        >
                          +1
                        </button>
                        <button
                          onClick={() => handleAllocate(key, 5)}
                          disabled={attrs.unassignedPoints < 5}
                          className="px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 disabled:opacity-30 border border-amber-500/30 text-amber-400 font-mono font-bold text-caption transition cursor-pointer"
                        >
                          +5
                        </button>
                        <button
                          onClick={() => handleAllocateAll(key)}
                          disabled={attrs.unassignedPoints < 1}
                          className="px-1.5 py-1 rounded bg-slate-950 hover:bg-slate-800 disabled:opacity-30 border border-slate-700 text-slate-300 font-mono text-caption transition cursor-pointer"
                        >
                          Max
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Hệ Thống Kháng Tính Ngũ Hành & Thiên Kiếp (5 cols) */}
            <div className="md:col-span-5 bg-slate-950/80 border border-amber-500/20 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                <span className="text-xs font-serif font-bold text-amber-300 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-cyan-400" /> KHÁNG TÍNH THIÊN KIẾP
                </span>
                <span className="text-caption font-mono text-slate-400">Max 85%</span>
              </div>

              <div className="space-y-1.5 text-caption font-mono">
                <div className="flex justify-between items-center bg-slate-900/60 p-1.5 rounded border border-slate-800">
                  <span className="text-purple-300 flex items-center gap-1">
                    <Skull className="w-3 h-3" /> Kháng Tâm Ma:
                  </span>
                  <strong className="text-purple-300">{resistances.tamMa}%</strong>
                </div>

                <div className="flex justify-between items-center bg-slate-900/60 p-1.5 rounded border border-slate-800">
                  <span className="text-amber-300 flex items-center gap-1">
                    <Zap className="w-3 h-3" /> Kháng Lôi Kiếp:
                  </span>
                  <strong className="text-amber-300">{resistances.loiKiep}%</strong>
                </div>

                <div className="flex justify-between items-center bg-slate-900/60 p-1.5 rounded border border-slate-800">
                  <span className="text-emerald-300 flex items-center gap-1">
                    <Droplets className="w-3 h-3" /> Kháng Độc Chướng:
                  </span>
                  <strong className="text-emerald-300">{resistances.doc}%</strong>
                </div>

                <div className="flex justify-between items-center bg-slate-900/60 p-1.5 rounded border border-slate-800">
                  <span className="text-rose-300 flex items-center gap-1">
                    <Flame className="w-3 h-3" /> Kháng Hỏa Diễm:
                  </span>
                  <strong className="text-rose-300">{resistances.hoa}%</strong>
                </div>

                <div className="flex justify-between items-center bg-slate-900/60 p-1.5 rounded border border-slate-800">
                  <span className="text-cyan-300 flex items-center gap-1">
                    <Wind className="w-3 h-3" /> Kháng Băng Hàn:
                  </span>
                  <strong className="text-cyan-300">{resistances.han}%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. BẢNG HÀNH TRANG / TÚI TRỮ VẬT 6x6 (BÊN PHẢI - COL 2)                   */}
        {/* ========================================================================= */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOverBag(true);
          }}
          onDragLeave={() => setIsDragOverBag(false)}
          onDrop={handleDropOnBag}
          className={`bg-slate-950/70 border border-emerald-500/40 rounded-2xl p-4 shadow-[0_0_20px_rgba(16,185,129,0.1)] ring-1 ring-emerald-500/20 backdrop-blur-xl flex flex-col justify-between gap-3 relative overflow-hidden ${
            mobileTab === "BAG" ? "flex" : "hidden lg:flex"
          } ${isDragOverBag ? "ring-2 ring-emerald-400 bg-slate-900/90 shadow-[0_0_25px_rgba(52,211,153,0.3)]" : ""}`}
        >
          {/* Top Jade Accents */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent pointer-events-none" />
          {/* Bag Header & Filter & Sort Tabs */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5 mb-2.5">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="font-serif font-black text-amber-300 text-sm uppercase tracking-wider">
                  {bagFilter === "LOI_LINH"
                    ? `⚡ TÚI ĐỰNG LÔI LINH (${loiLinhItems.length}/18)`
                    : `LƯỚI TÚI ĐỒ 6x6 (${mainBagItems.length}/36)`}
                </h3>
              </div>

              {/* Sắp Xếp Nhanh & Lọc Dropdown */}
              <div className="flex flex-wrap items-center gap-1.5">
                {/* Lôi Linh Sub-Inventory Switch Button */}
                <button
                  onClick={() => {
                    setBagFilter(bagFilter === "LOI_LINH" ? "ALL" : "LOI_LINH");
                    soundEffects.playThunder();
                  }}
                  className={`px-2 py-1 rounded-lg border font-mono text-caption flex items-center gap-1 shadow transition cursor-pointer ${
                    bagFilter === "LOI_LINH"
                      ? "bg-purple-600 text-white border-purple-300 ring-2 ring-purple-400/50 shadow-purple-500/30 font-black"
                      : "bg-purple-950/80 hover:bg-purple-900 border-purple-500/50 text-purple-200"
                  }`}
                  title="Mở Túi Đựng Lôi Linh (Bảo vật Boss Lôi Kiếp không chiếm hòm đồ chính)"
                >
                  <Zap className="w-3 h-3 text-yellow-400" />
                  <span>Túi Lôi Linh ({loiLinhItems.length})</span>
                </button>

                {/* Auto Sort Button */}
                <button
                  onClick={() => {
                    const nextSort =
                      sortOrder === "GROUP_TYPE"
                        ? "RARITY_DESC"
                        : sortOrder === "RARITY_DESC"
                        ? "LEVEL_DESC"
                        : sortOrder === "LEVEL_DESC"
                        ? "ELEMENT"
                        : "GROUP_TYPE";
                    setSortOrder(nextSort);
                    soundEffects.playClick();
                    setNotification(
                      `🪄 Sắp xếp nhanh theo: ${
                        nextSort === "GROUP_TYPE"
                          ? "Phân Loại (Đan Dược -> Nguyên Liệu -> Trang Bị)"
                          : nextSort === "RARITY_DESC"
                          ? "Phẩm Cấp Cao -> Thấp"
                          : nextSort === "LEVEL_DESC"
                          ? "Cấp Cường Hóa"
                          : "Hệ Ngũ Hành"
                      }`
                    );
                  }}
                  className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 font-mono text-caption flex items-center gap-1 shadow transition cursor-pointer"
                  title="Sắp xếp tự động vật phẩm trong túi"
                >
                  <ArrowUpDown className="w-3 h-3 text-amber-400" /> Sắp Xếp
                </button>

                {/* Gom Nhóm / Stack Items Button */}
                <button
                  onClick={handleStackItems}
                  className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 font-mono text-caption flex items-center gap-1 shadow transition cursor-pointer"
                  title="Gom nhóm các vật phẩm cùng loại để tiết kiệm không gian túi đồ"
                >
                  <Layers className="w-3 h-3 text-emerald-400" /> Gom Nhóm
                </button>

                {/* Direct Batch Salvage Button */}
                <button
                  onClick={() => setShowBatchModal(true)}
                  className="px-2 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-purple-300 font-mono text-caption flex items-center gap-1 shadow transition cursor-pointer"
                  title="Tách đồ / Phân giải hàng loạt nhận Đá Cường Hóa"
                >
                  <Wand2 className="w-3 h-3 text-purple-300" /> Tách Đồ
                </button>

                {/* Boss Token Exchange Button */}
                <button
                  onClick={() => {
                    soundEffects.playClick();
                    setShowTokenModal(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-mono text-caption font-bold flex items-center gap-1 shadow transition cursor-pointer"
                  title="Đổi Ấn Ký Yêu Vương lấy trang bị Thần Bộ chỉ định"
                >
                  <Crown className="w-3 h-3 text-amber-400" /> Ấn Ký ({storyState.bossTokens})
                </button>
              </div>
            </div>

            {/* Auto-Loot Filter Bar */}
            <div className="mb-2 px-2.5 py-2 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-caption font-mono">
              <label className="flex items-center gap-1.5 text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={storyState.autoLootFilter.enabled}
                  onChange={(e) =>
                    playerStoryState.setAutoLootFilter({
                      ...storyState.autoLootFilter,
                      enabled: e.target.checked,
                    })
                  }
                  className="accent-amber-400 w-4 h-4"
                />
                <Filter className="w-3.5 h-3.5 text-amber-400" />
                <span>Lọc Tự Động Nhặt</span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Phẩm chất tối thiểu"
                  value={storyState.autoLootFilter.minRarity}
                  onChange={(e) =>
                    playerStoryState.setAutoLootFilter({
                      ...storyState.autoLootFilter,
                      minRarity: e.target.value as Rarity,
                    })
                  }
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-caption text-amber-200"
                >
                  {(Object.keys(RARITY_ORDER) as Rarity[])
                    .sort((a, b) => RARITY_ORDER[a] - RARITY_ORDER[b])
                    .map((r) => (
                    <option key={r} value={r}>
                      Từ {getRarityDisplayName(r)}
                    </option>
                  ))}
                </select>

                <label className="flex items-center gap-1 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={storyState.autoLootFilter.autoSalvageBelowMin}
                    onChange={(e) =>
                      playerStoryState.setAutoLootFilter({
                        ...storyState.autoLootFilter,
                        autoSalvageBelowMin: e.target.checked,
                      })
                    }
                    className="accent-emerald-400 w-4 h-4"
                  />
                  <span>Tự Phân Giải dưới ngưỡng</span>
                </label>
              </div>
            </div>

            {/* Bag Category Filters */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-caption font-serif font-bold mb-2">
              <button
                onClick={() => setBagFilter("ALL")}
                className={`flex-1 py-1.5 px-2 whitespace-nowrap rounded-lg transition cursor-pointer ${
                  bagFilter === "ALL"
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Tất Cả
              </button>
              <button
                onClick={() => setBagFilter("PILLS")}
                className={`flex-1 py-1.5 px-2 whitespace-nowrap rounded-lg transition cursor-pointer ${
                  bagFilter === "PILLS"
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Đan Dược
              </button>
              <button
                onClick={() => setBagFilter("MATERIALS")}
                className={`flex-1 py-1.5 px-2 whitespace-nowrap rounded-lg transition cursor-pointer ${
                  bagFilter === "MATERIALS"
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Nguyên Liệu
              </button>
              <button
                onClick={() => setBagFilter("EQUIPMENT")}
                className={`flex-1 py-1.5 px-2 whitespace-nowrap rounded-lg transition cursor-pointer ${
                  bagFilter === "EQUIPMENT"
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Trang Bị
              </button>
              <button
                onClick={() => {
                  setBagFilter("LOI_LINH");
                  soundEffects.playThunder();
                }}
                className={`flex-1 py-1.5 px-2 whitespace-nowrap rounded-lg transition cursor-pointer flex items-center justify-center gap-1 ${
                  bagFilter === "LOI_LINH"
                    ? "bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-500 text-white font-black shadow-lg shadow-purple-500/30"
                    : "text-purple-300 hover:text-purple-100 bg-purple-950/40"
                }`}
              >
                <Zap className="w-2.5 h-2.5 text-yellow-400 shrink-0" />
                <span>Túi Lôi Linh ({loiLinhItems.length})</span>
              </button>
            </div>

            {/* Dedicated Túi Đựng Lôi Linh Sub-Inventory Header Banner */}
            {bagFilter === "LOI_LINH" && (
              <div className="mb-2 p-2.5 rounded-xl bg-gradient-to-r from-purple-950/90 via-indigo-950/90 to-purple-950/90 border border-purple-500/40 flex items-center justify-between text-xs font-mono shadow-md">
                <div className="flex items-center gap-2">
                  <span className="text-xl">⚡</span>
                  <div>
                    <div className="font-serif font-black text-amber-300 text-caption flex items-center gap-1.5">
                      <span>TÚI ĐỰNG LÔI LINH (LÔI KIẾP BẢO TÚI)</span>
                      <span className="px-1.5 py-0.2 rounded bg-yellow-400/20 text-yellow-300 text-caption border border-yellow-400/30">
                        Độc Lập 18 Ô
                      </span>
                    </div>
                    <div className="text-caption text-purple-200/80">
                      Chuyên chứa vật phẩm rơi từ Boss Lôi Kiếp • Không làm đầy hòm đồ chính
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-amber-300 font-bold text-caption">{loiLinhItems.length} / 18</span>
                  <div className="text-caption text-slate-400">Vật Phẩm</div>
                </div>
              </div>
            )}

            {/* 6x6 Grid Inventory Matrix (36 Square Cells) with Drag & Drop */}
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-[380px] overflow-y-auto p-1.5 bg-slate-950/80 rounded-xl border border-amber-500/20 shadow-inner">
              {gridCells.map((item, index) => {
                if (!item) {
                  return (
                    <div
                      key={`empty_${index}`}
                      className="aspect-square rounded-xl border border-dashed border-slate-800/80 bg-slate-900/30 flex items-center justify-center opacity-40 hover:opacity-70 transition select-none"
                    >
                      <span className="text-caption font-mono text-slate-700">{index + 1}</span>
                    </div>
                  );
                }

                const rStyle = getRarityVisuals(item.rarity);
                const isSelected = selectedItem?.id === item.id;
                const isLocked = lockedItemIds.has(item.id);
                const isGlowing = glowingItemId === item.id;
                const comparison = compareItems(item, equippedItems);

                return (
                  <div
                    key={`inv_cell_${item.id}_${index}`}
                    draggable
                    onDragStart={(e) => {
                      setHoveredInvItem(null);
                      handleDragStart(e, item, false);
                    }}
                    onMouseEnter={(e) => setHoveredInvItem({ item, x: e.clientX, y: e.clientY })}
                    onMouseMove={(e) => setHoveredInvItem({ item, x: e.clientX, y: e.clientY })}
                    onMouseLeave={() => setHoveredInvItem(null)}
                    onClick={() => {
                      setHoveredInvItem(null);
                      setSelectedItem(item);
                      soundEffects.playClick();
                    }}
                    className={`aspect-square rounded-xl border p-1 flex flex-col justify-between cursor-pointer transition-all duration-200 relative select-none ${
                      rStyle.border
                    } ${rStyle.bg} ${rStyle.glow} ${
                      isSelected
                        ? "ring-2 ring-amber-300 scale-105 bg-slate-800 shadow-[0_0_15px_rgba(245,158,11,0.5)] z-10"
                        : "hover:scale-103"
                    } ${isGlowing ? "animate-pulse ring-2 ring-yellow-300" : ""}`}
                  >
                    {/* Top indicator: Level + Set Star + ▲/▼ Comparison + Lock */}
                    <div className="flex items-center justify-between text-caption font-mono leading-none">
                      <span className="text-amber-300 font-bold">
                        +{item.level}
                        {(item.setName || item.setId) && <span className="text-yellow-300 ml-0.5">✦</span>}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {comparison.verdict === "BETTER" && (
                          <span className="text-emerald-400 font-black" title="Mạnh hơn đồ đang mặc">
                            ▲
                          </span>
                        )}
                        {comparison.verdict === "WORSE" && (
                          <span className="text-rose-400 font-black" title="Yếu hơn đồ đang mặc">
                            ▼
                          </span>
                        )}
                        {isLocked && <Lock className="w-2.5 h-2.5 text-amber-400" />}
                      </div>
                    </div>

                    {/* Middle: Icon & Concise Name */}
                    <div className="flex flex-col items-center justify-center leading-tight px-0.5">
                      <span className="text-sm leading-none">
                        {item.icon || XIANXIA_EQUIPMENT_SLOTS.find((s) => s.slot === item.slot)?.icon || "🎁"}
                      </span>
                      <span className="w-full text-center font-serif text-caption font-bold truncate text-slate-100 mt-0.5">
                        {item.name}
                      </span>
                    </div>

                    {/* Bottom: Element badge & Stack Count badge */}
                    <div className="flex items-center justify-between text-caption font-mono text-slate-400 leading-none">
                      <span>{item.element}</span>
                      {(item.quantity || item.stackCount || 1) > 1 && (
                        <span className="px-1 py-0.2 rounded bg-amber-400 text-slate-950 font-black text-caption leading-none shadow">
                          x{item.quantity || item.stackCount}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Area: Hiển Thị Linh Thạch & Các Nút Chức Năng Nhanh (Luyện Đan, Tách Đồ, Đóng) */}
          <div className="space-y-2 pt-1 border-t border-slate-800">
            {/* Hiển Thị Linh Thạch & Vàng & Đá Cường Hóa */}
            <div className="flex items-center justify-between bg-slate-950 p-2 rounded-xl border border-amber-500/20 text-xs font-mono">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                <Coins className="w-4 h-4 text-amber-400" />
                <span>{playerStats.gold.toLocaleString()} Lượng</span>
              </div>
              <div className="flex items-center gap-1.5 text-cyan-300 font-bold">
                <Gem className="w-4 h-4 text-cyan-400" />
                <span>{playerStats.stones} Linh Thạch / Đá</span>
              </div>
            </div>

            {/* Quick Action Buttons Row: [Luyện Đan], [Tách Đồ], [Đóng] */}
            <div className="grid grid-cols-3 gap-2">
              {/* 1. Luyện Đan (Alchemy) */}
              <button
                onClick={() => {
                  if (onOpenAlchemy) {
                    onOpenAlchemy();
                  } else {
                    setShowAlchemyModal(true);
                    soundEffects.playClick();
                  }
                }}
                className="py-2 rounded-xl bg-gradient-to-r from-emerald-950/80 to-teal-950/80 hover:from-emerald-900 hover:to-teal-900 border border-emerald-500/40 text-emerald-300 hover:text-emerald-200 font-serif font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1 shadow-[0_0_12px_rgba(16,185,129,0.2)]"
                title="Mở Lò Bát Quái Luyện Đan Dược"
              >
                <FlaskConical className="w-3.5 h-3.5 text-emerald-400" /> Luyện Đan
              </button>

              {/* 2. Tách Đồ (Salvage) */}
              <button
                onClick={() => setShowBatchModal(true)}
                className="py-2 rounded-xl bg-gradient-to-r from-purple-950/80 to-indigo-950/80 hover:from-purple-900 hover:to-indigo-900 border border-purple-500/40 text-purple-300 hover:text-purple-200 font-serif font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1 shadow-[0_0_12px_rgba(168,85,247,0.2)]"
                title="Phân giải hàng loạt trang bị thành Đá Cường Hóa & Linh Thạch"
              >
                <Wand2 className="w-3.5 h-3.5 text-purple-400" /> Tách Đồ
              </button>

              {/* 3. Đóng (Close) */}
              {onClose ? (
                <button
                  onClick={onClose}
                  className="py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 hover:text-amber-200 font-serif font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1 shadow"
                >
                  <Check className="w-3.5 h-3.5" /> Đóng
                </button>
              ) : (
                <button
                  onClick={() => {
                    const junkItems = inventory.filter(
                      (i) =>
                        (i.rarity === Rarity.THUONG || i.rarity === Rarity.PHU_TRAM) &&
                        !lockedItemIds.has(i.id)
                    );
                    if (junkItems.length === 0) {
                      setNotification("Túi không có trang bị Thường chưa khóa nào.");
                      return;
                    }
                    const itemsToSell = junkItems.map((item) => ({
                      item,
                      sellVal: Math.round(getEnhanceCost(item).gold * 0.4),
                    }));
                    if (onSellMultipleItems) onSellMultipleItems(itemsToSell);
                    else itemsToSell.forEach((it) => onSellItem(it.item, it.sellVal));
                    soundEffects.playQuestComplete();
                    setNotification(`🧹 Đã thanh lý ${junkItems.length} món Thường.`);
                  }}
                  className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-serif font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1"
                  title="Thanh lý nhanh vật phẩm rác"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" /> Thanh Lý
                </button>
              )}
            </div>

            {/* Quick Forge Navigation Row */}
            {onNavigateToForge && (
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => {
                    soundEffects.playClick();
                    onNavigateToForge("CRAFTING");
                  }}
                  className="py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-amber-500/30 text-amber-300 font-serif font-bold text-caption flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Hammer className="w-3 h-3" /> Xưởng Rèn
                </button>
                <button
                  onClick={() => {
                    soundEffects.playClick();
                    onNavigateToForge("ENHANCE");
                  }}
                  className="py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-cyan-300 font-serif font-bold text-caption flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Flame className="w-3 h-3" /> Cường Hóa +12
                </button>
                <button
                  onClick={() => {
                    soundEffects.playClick();
                    onNavigateToForge("REFORGE");
                  }}
                  className="py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-purple-500/30 text-purple-300 font-serif font-bold text-caption flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Tẩy Luyện
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. ITEM INSPECTOR POPUP / DRAWER (WHEN AN ITEM IS CLICKED)               */}
      {/* ========================================================================= */}
      <Modal
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        size="md"
        panelClassName="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-amber-500/60 rounded-2xl shadow-[0_0_35px_rgba(245,158,11,0.3)]"
        title={selectedItem ? `${selectedItem.name}${selectedItem.level > 0 ? ` +${selectedItem.level}` : ""}` : undefined}
      >
        {selectedItem && (
          <div className="p-4 flex flex-col gap-3 font-sans">
            {/* Header of Item */}
            <div className="flex items-start gap-3 border-b border-slate-800 pb-3">
              <div
                className={`w-14 h-14 rounded-2xl border-2 p-2 flex items-center justify-center text-2xl shrink-0 ${
                  getRarityVisuals(selectedItem.rarity).border
                } ${getRarityVisuals(selectedItem.rarity).bg}`}
              >
                <span>
                  {XIANXIA_EQUIPMENT_SLOTS.find((s) => s.slot === selectedItem.slot)?.icon || "🔮"}
                </span>
              </div>

              <div className="min-w-0">
                <h4
                  className={`text-base font-serif font-black ${
                    getRarityVisuals(selectedItem.rarity).text
                  }`}
                >
                  {selectedItem.name} {selectedItem.level > 0 && `+${selectedItem.level}`}
                </h4>
                <div className="flex items-center flex-wrap gap-1.5 mt-1">
                  <span
                    className={`text-caption font-mono px-2 py-0.5 rounded border ${
                      getRarityVisuals(selectedItem.rarity).badgeBg
                    }`}
                  >
                    {getRarityVisuals(selectedItem.rarity).label}
                  </span>
                  <span
                    className={`text-caption font-mono px-2 py-0.5 rounded border ${
                      getElementColor(selectedItem.element).bg
                    }`}
                  >
                    Hệ {selectedItem.element}
                  </span>
                  {(selectedItem.quantity || selectedItem.stackCount || 1) > 1 && (
                    <span className="text-caption font-mono px-2 py-0.5 rounded border border-amber-500/50 bg-amber-500/20 text-amber-300 font-bold">
                      Số lượng: x{selectedItem.quantity || selectedItem.stackCount}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Stats Lines */}
            <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800 space-y-1.5 text-xs font-mono max-h-[250px] overflow-y-auto">
              <div className="flex justify-between text-slate-300">
                <span>Vị Trí:</span>
                <strong className="text-amber-200">
                  {XIANXIA_EQUIPMENT_SLOTS.find((s) => s.slot === selectedItem.slot)?.xianxiaName || selectedItem.slot}
                </strong>
              </div>
              {selectedItem.setName && (
                <div className="flex justify-between text-amber-300 bg-amber-950/30 px-2 py-1 rounded border border-amber-500/30">
                  <span>✦ Thần Bộ:</span>
                  <strong>{selectedItem.setName}</strong>
                </div>
              )}
              {selectedItem.atk !== undefined && selectedItem.atk > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>⚔️ Công Kích:</span>
                  <strong className="text-amber-300">
                    +{selectedItem.atk}
                    {(selectedItem.level || 0) > 0 && (
                      <span className="text-cyan-300 ml-1">
                        (+{Math.round((selectedItem.level || 0) * selectedItem.atk * 0.15) + (selectedItem.level || 0) * 5})
                      </span>
                    )}
                  </strong>
                </div>
              )}
              {selectedItem.def !== undefined && selectedItem.def > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>🛡️ Phòng Ngự:</span>
                  <strong className="text-cyan-300">
                    +{selectedItem.def}
                    {(selectedItem.level || 0) > 0 && (
                      <span className="text-emerald-300 ml-1">
                        (+{Math.round((selectedItem.level || 0) * selectedItem.def * 0.15) + (selectedItem.level || 0) * 3})
                      </span>
                    )}
                  </strong>
                </div>
              )}
              {selectedItem.hp !== undefined && selectedItem.hp > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>❤️ Sinh Mệnh:</span>
                  <strong className="text-rose-300">
                    +{selectedItem.hp}
                    {(selectedItem.level || 0) > 0 && (
                      <span className="text-cyan-300 ml-1">
                        (+{Math.round((selectedItem.level || 0) * selectedItem.hp * 0.15) + (selectedItem.level || 0) * 20})
                      </span>
                    )}
                  </strong>
                </div>
              )}
              {selectedItem.crit !== undefined && selectedItem.crit > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>⚡ Bạo Kích:</span>
                  <strong className="text-yellow-300">
                    +{(selectedItem.crit * 100 + (selectedItem.level || 0)).toFixed(1)}%
                  </strong>
                </div>
              )}
              {selectedItem.lines && selectedItem.lines.length > 0 && (
                <div className="pt-2 mt-1.5 border-t border-slate-800 space-y-1">
                  <div className="text-caption text-slate-400 uppercase font-bold">
                    6 Dòng Thuộc Tính & Dòng Ẩn:
                  </div>
                  {selectedItem.lines.map((line) => {
                    const elemPts = playerStats.elementPoints?.[selectedItem.element] || 0;
                    const isHiddenActive = !line.isHidden || Boolean(line.isActivated) || elemPts >= 10;
                    return (
                      <div
                        key={line.id}
                        className={`text-caption flex items-center justify-between gap-2 ${
                          !isHiddenActive
                            ? "text-slate-500"
                            : line.tier === "XUAT_SAC"
                            ? "text-amber-300 font-bold"
                            : line.tier === "TOT"
                            ? "text-cyan-300"
                            : "text-slate-200"
                        }`}
                      >
                        <span className="truncate">{line.label}</span>
                        {line.isHidden && (
                          <span
                            className={`text-caption px-1.5 py-0.2 rounded border shrink-0 ${
                              isHiddenActive
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                                : "bg-slate-900 text-slate-500 border-slate-700"
                            }`}
                          >
                            {isHiddenActive ? "Kích Hoạt" : "Ẩn"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {selectedItem.imprint && (
                <div className="pt-2 mt-1.5 border-t border-slate-800">
                  <div className="text-caption text-purple-300 uppercase font-bold mb-1">
                    Linh Ấn Đã Khắc:
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-purple-950/50 border border-purple-500/40 text-caption text-purple-200 flex items-center justify-between gap-2">
                    <span className="font-bold">
                      {selectedItem.imprint.icon} {selectedItem.imprint.name}
                    </span>
                    <span className="text-amber-300 text-right">{selectedItem.imprint.desc}</span>
                  </div>
                </div>
              )}
              {selectedItem.socketedGem && (
                <div className="pt-2 mt-1.5 border-t border-slate-800">
                  <div className="text-caption text-cyan-300 uppercase font-bold mb-1">
                    Bảo Ngọc Đã Khảm:
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-cyan-950/50 border border-cyan-500/40 text-caption text-cyan-100 flex items-center justify-between gap-2">
                    <span className="font-bold">
                      {selectedItem.socketedGem.icon} {selectedItem.socketedGem.name}
                    </span>
                    <span className="text-amber-300 text-right font-mono">
                      +{selectedItem.socketedGem.atkBonus} Công · +{selectedItem.socketedGem.hpBonus} HP · +{selectedItem.socketedGem.specialStatValue}% {selectedItem.socketedGem.specialStatLabel}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Side-by-Side Stat Comparison Panel (when inspecting unequipped gear) */}
            {isItemEquipable(selectedItem) &&
              !equippedItems.some((e) => e.id === selectedItem.id) &&
              (() => {
                const target = findEquippedComparisonTarget(selectedItem, equippedItems);
                const candStats = getEffectiveItemStats(selectedItem);
                const eqStats = target
                  ? getEffectiveItemStats(target)
                  : { atk: 0, def: 0, hp: 0, critPct: 0, power: 0 };
                const deltas = [
                  { label: "Công Kích", diff: candStats.atk - eqStats.atk, isFloat: false },
                  { label: "Phòng Ngự", diff: candStats.def - eqStats.def, isFloat: false },
                  { label: "Sinh Mệnh", diff: candStats.hp - eqStats.hp, isFloat: false },
                  { label: "Bạo Kích", diff: Number((candStats.critPct - eqStats.critPct).toFixed(1)), isFloat: true, suffix: "%" },
                  { label: "Lực Chiến", diff: candStats.power - eqStats.power, isFloat: false },
                ];
                const setCount =
                  selectedItem.setName || selectedItem.setId
                    ? equippedItems.filter(
                        (e) =>
                          (selectedItem.setId && e.setId === selectedItem.setId) ||
                          (selectedItem.setName && e.setName === selectedItem.setName)
                      ).length
                    : 0;
                return (
                  <div className="bg-slate-950/85 rounded-xl p-2.5 border border-cyan-500/25 space-y-1.5 text-caption font-mono tabular-nums">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1">
                      <span className="text-cyan-300 font-bold flex items-center gap-1">
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        So Sánh Trang Bị
                      </span>
                      <span className="text-slate-400 truncate max-w-[175px]">
                        {target
                          ? `Đang mặc: ${target.name}${target.level > 0 ? ` +${target.level}` : ""}`
                          : "Ô trang bị đang trống"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                      {deltas.map((d) => {
                        const positive = d.diff > 0;
                        const negative = d.diff < 0;
                        const formatted = d.isFloat ? d.diff.toFixed(1) : `${d.diff}`;
                        return (
                          <div key={d.label} className="flex items-center justify-between">
                            <span className="text-slate-400">{d.label}</span>
                            <span
                              className={
                                positive
                                  ? "text-emerald-400 font-bold"
                                  : negative
                                  ? "text-rose-400 font-bold"
                                  : "text-slate-500"
                              }
                            >
                              {positive ? `▲ +${formatted}` : negative ? `▼ ${formatted}` : "• 0"}
                              {d.suffix || ""}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {(selectedItem.setName || selectedItem.setId) && (
                      <div className="pt-1 border-t border-slate-800/80 text-caption text-amber-300 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span>Bộ: {selectedItem.setName || selectedItem.setId}</span>
                          <span className="font-bold tabular-nums">Đang mặc {setCount}/6 món</span>
                        </div>
                        {(() => {
                          const sDef = evaluateNamedSetBonuses(equippedItems).activeSets.find(
                            (st) => st.setId === selectedItem.setId || st.setName === selectedItem.setName
                          );
                          return sDef?.keystone ? (
                            <div className="text-caption text-emerald-300">
                              ★ {sDef.keystone.name}: {sDef.keystone.desc}
                            </div>
                          ) : null;
                        })()}
                      </div>
                    )}
                  </div>
                );
              })()}

            {/* Enhance Cost Information */}
            <div className="bg-slate-950/60 rounded-xl p-2.5 border border-slate-800 text-caption font-mono flex items-center justify-between">
              <span className="text-slate-400">Phí Cường Hóa (+{(selectedItem.level || 0) + 1}):</span>
              <div className="flex items-center gap-3">
                <span className="text-amber-300 font-bold flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                  {getEnhanceCost(selectedItem).gold}
                </span>
                <span className="text-cyan-300 font-bold flex items-center gap-1">
                  <Gem className="w-3.5 h-3.5 text-cyan-400" />
                  {getEnhanceCost(selectedItem).stones}
                </span>
              </div>
            </div>

            {/* Action Buttons inside Item Detail */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {/* Equip or Unequip button */}
              {equippedItems.some((e) => e.id === selectedItem.id) ? (
                <button
                  onClick={() => {
                    handleUnequip(selectedItem);
                    setSelectedItem(null);
                  }}
                  className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 font-serif font-bold text-xs uppercase transition border border-rose-500/30 cursor-pointer"
                >
                  Tháo Trang Bị
                </button>
              ) : (
                <button
                  onClick={() => {
                    handleEquip(selectedItem);
                    setSelectedItem(null);
                  }}
                  className="py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-serif font-black text-xs uppercase shadow transition border border-yellow-200 cursor-pointer"
                >
                  Mặc Lên Người
                </button>
              )}

              {/* Enhance Button */}
              <button
                onClick={() => handleEnhance(selectedItem)}
                className="py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-serif font-bold text-xs uppercase shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Hammer className="w-3.5 h-3.5" /> Cường Hóa
              </button>

              {/* Direct Single Salvage Button */}
              <button
                onClick={() => handleDirectSalvageSingle(selectedItem)}
                className="py-2 rounded-xl bg-purple-950 hover:bg-purple-900 text-purple-300 font-serif font-bold text-xs uppercase transition border border-purple-500/40 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5 text-purple-400" /> Tách Đồ Này
              </button>

              {/* Lock / Unlock Protection */}
              <button
                onClick={() => handleToggleLock(selectedItem.id)}
                className={`py-2 rounded-xl font-serif font-bold text-xs uppercase transition flex items-center justify-center gap-1.5 border cursor-pointer ${
                  lockedItemIds.has(selectedItem.id)
                    ? "bg-amber-500/20 border-amber-400/50 text-amber-300"
                    : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                }`}
              >
                {lockedItemIds.has(selectedItem.id) ? (
                  <>
                    <Lock className="w-3.5 h-3.5 text-amber-400" /> Đã Khóa
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5" /> Khóa Đồ
                  </>
                )}
              </button>

              {/* Túi Đựng Lôi Linh Transfer Action Button */}
              {selectedItem.inLoiLinhPouch ? (
                <button
                  onClick={() => handleMoveToMainBag(selectedItem)}
                  className="col-span-2 py-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 border border-slate-700 text-amber-300 font-serif font-bold text-xs uppercase transition flex items-center justify-center gap-1.5 cursor-pointer shadow"
                >
                  <Package className="w-3.5 h-3.5 text-amber-400" /> Chuyển Sang Hòm Đồ Chính
                </button>
              ) : (
                <button
                  onClick={() => handleMoveToLoiLinh(selectedItem)}
                  className="col-span-2 py-2 rounded-xl bg-gradient-to-r from-purple-950 via-indigo-950 to-purple-950 hover:brightness-110 border border-purple-500/60 text-purple-200 font-serif font-bold text-xs uppercase transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-purple-950/50"
                >
                  <Zap className="w-3.5 h-3.5 text-yellow-400" /> Cất Vào Túi Đựng Lôi Linh
                </button>
              )}

              {onNavigateToForge && (
                <>
                  <button
                    onClick={() => {
                      setSelectedItem(null);
                      onNavigateToForge("ENHANCE");
                    }}
                    className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-serif font-bold text-xs transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5" /> Lò Cường Hóa +12
                  </button>
                  <button
                    onClick={() => {
                      setSelectedItem(null);
                      onNavigateToForge("REFORGE");
                    }}
                    className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 font-serif font-bold text-xs transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Tẩy Luyện Dòng
                  </button>
                </>
              )}
            </div>

            {/* If item is Đá Lôi Kiếp, display special craft guidance note */}
            {selectedItem.name.includes("Đá Lôi Kiếp") && (
              <div className="bg-purple-950/70 border border-purple-500/50 rounded-xl p-2.5 text-center mt-1">
                <div className="text-caption font-serif font-bold text-yellow-300 flex items-center justify-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-yellow-400 animate-pulse" /> NGUYÊN LIỆU THẦN THÔNG LÔI PHẠT
                </div>
                <p className="text-caption text-purple-200 font-mono mt-1">
                  Đá Lôi Kiếp ngưng tụ từ sấm sét Boss Bí Cảnh. Thu thập đủ 3 viên để mở khóa kỹ năng chủ động 'Lôi Phạt' (Tỉ lệ 85% choáng mục tiêu 1.5s) trong màn hình Thiền Định (Meditation)!
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ========================================================================= */}
      {/* 4. BATCH SALVAGE / TÁCH ĐỒ MODAL                                         */}
      {/* ========================================================================= */}
      <Modal
        isOpen={showBatchModal}
        onClose={() => setShowBatchModal(false)}
        size="md"
        panelClassName="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-purple-500/60 rounded-2xl shadow-[0_0_35px_rgba(168,85,247,0.3)]"
        title={
          <span className="flex items-center gap-2 font-serif font-black text-purple-300 text-title uppercase">
            <Wand2 className="w-5 h-5 text-purple-400 shrink-0" />
            Tách Đồ Hàng Loạt
          </span>
        }
      >
        <div className="p-4 flex flex-col gap-3 font-sans">

            <p className="text-xs text-slate-300 font-serif">
              Chọn các phẩm cấp muốn phân giải để thu hồi <strong className="text-cyan-300">Đá Cường Hóa</strong> & <strong className="text-amber-300">Lượng Vàng</strong> (Trang bị đã khóa sẽ được bảo vệ an toàn):
            </p>

            <div className="space-y-2 bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-xs font-mono">
              {Object.values(Rarity).map((rarity) => (
                <label
                  key={rarity}
                  className="flex items-center justify-between cursor-pointer hover:bg-slate-900/60 p-1.5 rounded transition"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={salvageRarities[rarity]}
                      onChange={(e) =>
                        setSalvageRarities((prev) => ({
                          ...prev,
                          [rarity]: e.target.checked,
                        }))
                      }
                      className="rounded border-slate-700 text-purple-500 focus:ring-purple-400"
                    />
                    <span className={getRarityVisuals(rarity).text}>
                      {getRarityVisuals(rarity).label}
                    </span>
                  </span>
                  <span className="text-slate-400 text-caption">
                    {inventory.filter((i) => i.rarity === rarity && !lockedItemIds.has(i.id)).length} món
                  </span>
                </label>
              ))}
            </div>

            {/* Estimated Gains */}
            <div className="bg-purple-950/40 rounded-xl p-3 border border-purple-500/30 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">Thu hoạch dự kiến ({batchSalvageItemsList.length} món):</span>
              <div className="flex items-center gap-3">
                <span className="text-cyan-300 font-bold flex items-center gap-1">
                  <Gem className="w-3.5 h-3.5 text-cyan-400" /> +{totalBatchStones} Đá
                </span>
                <span className="text-amber-300 font-bold flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-400" /> +{totalBatchGold} Vàng
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => setShowBatchModal(false)}
                className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-serif font-bold text-xs uppercase cursor-pointer"
              >
                Hủy Bỏ
              </button>
              <button
                onClick={handleExecuteBatchSalvage}
                disabled={batchSalvageItemsList.length === 0}
                className="py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-30 text-white font-serif font-black text-xs uppercase shadow transition cursor-pointer"
              >
                Tiến Hành Tách
              </button>
            </div>
          </div>
      </Modal>

      {/* ========================================================================= */}
      {/* 5. QUICK ALCHEMY / LUYỆN ĐAN MODAL                                       */}
      {/* ========================================================================= */}
      <Modal
        isOpen={showAlchemyModal}
        onClose={() => setShowAlchemyModal(false)}
        size="md"
        panelClassName="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-emerald-500/60 rounded-2xl shadow-[0_0_35px_rgba(16,185,129,0.3)]"
        title={
          <span className="flex items-center gap-2 font-serif font-black text-emerald-300 text-title uppercase">
            <FlaskConical className="w-5 h-5 text-emerald-400 shrink-0" />
            Lò Bát Quái Luyện Đan
          </span>
        }
      >
        <div className="p-4 flex flex-col gap-3 font-sans">

            <p className="text-xs text-slate-300 font-serif">
              Chọn đan phương để ngưng tụ linh khí, phối hợp dược thảo và linh thạch để luyện chế đan dược tiên gia:
            </p>

            <div className="space-y-2">
              <div
                onClick={() => setAlchemyRecipe("HOI_HUYET")}
                className={`p-2.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                  alchemyRecipe === "HOI_HUYET"
                    ? "bg-emerald-950/70 border-emerald-400 text-emerald-200 ring-1 ring-emerald-400"
                    : "bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div>
                  <h5 className="font-serif font-black text-xs text-rose-300 flex items-center gap-1.5">
                    <span>🧪</span> Hồi Huyết Đan
                  </h5>
                  <p className="text-caption text-slate-400">Phục hồi 500 điểm Huyết Khí lập tức</p>
                </div>
                <span className="text-caption font-mono text-amber-300 font-bold">50 Vàng</span>
              </div>

              <div
                onClick={() => setAlchemyRecipe("TU_KHI")}
                className={`p-2.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                  alchemyRecipe === "TU_KHI"
                    ? "bg-emerald-950/70 border-emerald-400 text-emerald-200 ring-1 ring-emerald-400"
                    : "bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div>
                  <h5 className="font-serif font-black text-xs text-sky-300 flex items-center gap-1.5">
                    <span>⚡</span> Tụ Khí Đan
                  </h5>
                  <p className="text-caption text-slate-400">Tăng tốc độ hấp thu linh khí tu vi +25%</p>
                </div>
                <span className="text-caption font-mono text-amber-300 font-bold">80 Vàng</span>
              </div>

              <div
                onClick={() => setAlchemyRecipe("TAY_TUY")}
                className={`p-2.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                  alchemyRecipe === "TAY_TUY"
                    ? "bg-emerald-950/70 border-emerald-400 text-emerald-200 ring-1 ring-emerald-400"
                    : "bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div>
                  <h5 className="font-serif font-black text-xs text-amber-300 flex items-center gap-1.5">
                    <span>✨</span> Tẩy Tủy Đan
                  </h5>
                  <p className="text-caption text-slate-400">Tẩy điểm tiềm năng hoàn trả lại điểm tự do</p>
                </div>
                <span className="text-caption font-mono text-cyan-300 font-bold">5 Linh Thạch</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => setShowAlchemyModal(false)}
                className="py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-serif font-bold text-xs uppercase cursor-pointer"
              >
                Đóng
              </button>
              <button
                onClick={handleCraftPill}
                className="py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-serif font-black text-xs uppercase shadow transition cursor-pointer"
              >
                Khai Hỏa Luyện Đan
              </button>
            </div>
          </div>
      </Modal>

      {/* ========================================================================= */}
      {/* 6. EQUIPMENT & ELIXIR COMPENDIUM MODAL (ĐỒ GIÁM VẠN BẢO)                 */}
      {/* ========================================================================= */}
      <EquipmentCompendiumModal
        isOpen={showCompendiumModal}
        onClose={() => setShowCompendiumModal(false)}
        equippedItems={equippedItems}
        inventory={inventory}
        playerElement={playerElem}
      />

      {/* ========================================================================= */}
      {/* 6b. BOSS TOKEN EXCHANGE MODAL (ĐỔI ẤN KÝ YÊU VƯƠNG)                      */}
      {/* ========================================================================= */}
      <Modal
        isOpen={showTokenModal}
        onClose={() => setShowTokenModal(false)}
        size="md"
        panelClassName="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-amber-500/60 rounded-2xl"
        title={
          <span className="flex items-center gap-2 font-serif font-black text-amber-300 text-title uppercase">
            <Crown className="w-5 h-5 text-amber-400 shrink-0" />
            Đổi Ấn Ký Yêu Vương
          </span>
        }
        headerRight={
          <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-caption font-mono font-bold text-amber-200">
            Hiện có: {storyState.bossTokens} Ấn Ký
          </span>
        }
      >
        {(() => {
          const activeSetDef =
            NAMED_SET_DEFINITIONS.find((s) => s.id === selectedExchangeSetId) ||
            NAMED_SET_DEFINITIONS[0];
          const canRedeem =
            storyState.bossTokens >= BOSS_TOKEN_EXCHANGE_COST && mainBagItems.length < 36;
          return (
            <div className="p-4 space-y-3 text-xs">
              <p className="text-slate-300 font-serif">
                Tiêu hao <strong className="text-amber-300">{BOSS_TOKEN_EXCHANGE_COST} Ấn Ký Yêu Vương</strong>{" "}
                (nhận khi hạ Boss) để đổi trực tiếp 1 món Thần Bộ Huyền Thoại chỉ định — giúp hoàn thiện bộ trang bị dù vận xui.
              </p>

              <div className="space-y-1.5">
                <label className="text-caption font-mono text-slate-400 block">
                  1. Chọn Thần Bộ Danh Môn:
                </label>
                <select
                  value={activeSetDef.id}
                  onChange={(e) => {
                    const nextSet = NAMED_SET_DEFINITIONS.find((s) => s.id === e.target.value);
                    setSelectedExchangeSetId(e.target.value);
                    if (nextSet?.pieces[0]) {
                      setSelectedExchangeSlot(nextSet.pieces[0].slot);
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-amber-200 font-serif"
                >
                  {NAMED_SET_DEFINITIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.icon} {s.name} ({s.element})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-caption font-mono text-slate-400 block">
                  2. Chọn Vị Trí Trang Bị:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {activeSetDef.pieces.map((p) => (
                    <button
                      key={p.slot}
                      type="button"
                      onClick={() => setSelectedExchangeSlot(p.slot)}
                      className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                        selectedExchangeSlot === p.slot
                          ? "bg-amber-500/20 border-amber-400 text-amber-200 font-bold"
                          : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <div className="truncate">{p.name}</div>
                      <div className="text-caption text-slate-400">{p.slot}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTokenModal(false)}
                  className="py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-serif font-bold text-xs cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  disabled={!canRedeem}
                  onClick={() => {
                    if (!canRedeem) return;
                    const crafted = exchangeBossTokenForSetItem(
                      activeSetDef.id,
                      selectedExchangeSlot,
                      level
                    );
                    if (onReceiveCraftedItem) {
                      const ok = onReceiveCraftedItem(crafted);
                      if (!ok) {
                        setNotification("⚠️ Túi đồ đã đầy (36/36)!");
                        return;
                      }
                    } else if (onQuickSwapSets) {
                      onQuickSwapSets(equippedItems, [...inventory, crafted]);
                    }
                    playerStoryState.spendBossTokens(BOSS_TOKEN_EXCHANGE_COST);
                    soundEffects.playBreakthrough();
                    setNotification(`✨ Đã đổi thành công [${crafted.name}] từ Ấn Ký Yêu Vương!`);
                    setShowTokenModal(false);
                  }}
                  className="py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 disabled:opacity-40 text-slate-950 font-serif font-black text-xs cursor-pointer"
                >
                  Đổi ({BOSS_TOKEN_EXCHANGE_COST} Ấn Ký)
                </button>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* ========================================================================= */}
      {/* 7. FLOATING QUICK-COMPARE HOVER TOOLTIP (DESKTOP)                        */}
      {/* ========================================================================= */}
      {hoveredInvItem && !selectedItem && (() => {
        const { item, x, y } = hoveredInvItem;
        const rStyle = getRarityVisuals(item.rarity);
        const eff = getEffectiveItemStats(item);
        const equipable = isItemEquipable(item);
        const target = equipable ? findEquippedComparisonTarget(item, equippedItems) : null;
        const eqEff = target
          ? getEffectiveItemStats(target)
          : { atk: 0, def: 0, hp: 0, critPct: 0, power: 0 };
        const powerDiff = eff.power - eqEff.power;
        const atkDiff = eff.atk - eqEff.atk;
        const defDiff = eff.def - eqEff.def;
        const hpDiff = eff.hp - eqEff.hp;
        const winW = typeof window !== "undefined" ? window.innerWidth : 1280;
        const winH = typeof window !== "undefined" ? window.innerHeight : 800;
        const left = Math.min(Math.max(12, x + 16), winW - 310);
        const top = Math.min(Math.max(12, y - 10), winH - 255);

        return (
          <div
            style={{ left: `${left}px`, top: `${top}px` }}
            className="hidden md:block fixed w-[290px] pointer-events-none z-[70] bg-slate-950/95 border border-amber-500/40 rounded-xl p-3 shadow-2xl text-xs space-y-2"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-1.5">
              <div className="min-w-0">
                <div className={`font-serif font-bold truncate ${rStyle.text}`}>
                  {item.name} {item.level > 0 ? `+${item.level}` : ""}
                </div>
                <div className="text-caption font-mono text-slate-400">
                  {rStyle.label} · Hệ {item.element}
                </div>
              </div>
              {equipable && (
                <span
                  className={`text-caption font-mono font-bold tabular-nums shrink-0 ${
                    powerDiff > 0
                      ? "text-emerald-400"
                      : powerDiff < 0
                      ? "text-rose-400"
                      : "text-slate-400"
                  }`}
                >
                  {powerDiff > 0 ? `▲ +${powerDiff}` : powerDiff < 0 ? `▼ ${powerDiff}` : "• ="} LC
                </span>
              )}
            </div>

            {equipable ? (
              <div className="space-y-1 font-mono text-caption tabular-nums">
                <div className="flex justify-between text-slate-300">
                  <span>Công Kích</span>
                  <span>
                    +{eff.atk}{" "}
                    <span className={atkDiff > 0 ? "text-emerald-400" : atkDiff < 0 ? "text-rose-400" : "text-slate-500"}>
                      ({atkDiff >= 0 ? `+${atkDiff}` : atkDiff})
                    </span>
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Phòng Ngự</span>
                  <span>
                    +{eff.def}{" "}
                    <span className={defDiff > 0 ? "text-emerald-400" : defDiff < 0 ? "text-rose-400" : "text-slate-500"}>
                      ({defDiff >= 0 ? `+${defDiff}` : defDiff})
                    </span>
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Sinh Mệnh</span>
                  <span>
                    +{eff.hp}{" "}
                    <span className={hpDiff > 0 ? "text-emerald-400" : hpDiff < 0 ? "text-rose-400" : "text-slate-500"}>
                      ({hpDiff >= 0 ? `+${hpDiff}` : hpDiff})
                    </span>
                  </span>
                </div>
                {eff.critPct > 0 && (
                  <div className="flex justify-between text-amber-300">
                    <span>Bạo Kích</span>
                    <span>+{eff.critPct.toFixed(1)}%</span>
                  </div>
                )}
                <div className="pt-1 border-t border-slate-800/80 text-caption text-slate-400 truncate">
                  {target
                    ? `So với: ${target.name}${target.level > 0 ? ` +${target.level}` : ""}`
                    : "So với: Ô trang bị trống"}
                </div>
              </div>
            ) : (
              <p className="text-caption text-slate-300 leading-snug line-clamp-3">
                {item.description || "Vật phẩm tu tiên."}
              </p>
            )}

            <div className="text-caption text-cyan-300/80 font-mono">
              Nhấn để mở bảng chi tiết &amp; thao tác
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default CharacterEquipmentSystem;

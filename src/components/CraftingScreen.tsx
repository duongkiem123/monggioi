/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { EquipmentSlotType, Item, Rarity, ElementType } from "../types";
import { EquipmentGenerator } from "../utils/EquipmentGenerator";
import {
  createSetEquipment,
  createUniqueEquipment,
  getBlueprintForEquipment,
  getRarityVietnameseTag,
  getUniqueEquipmentPool,
  NAMED_SET_DEFINITIONS,
} from "../utils/EquipmentCatalog";
import { playerProfile } from "../utils/playerProfile";
import { soundEffects } from "../utils/SoundEffects";
import { Hammer, Sparkles, ArrowLeft, Gem, Shield, Sword, Crown, Coins, Compass } from "lucide-react";

interface CraftingScreenProps {
  playerLevel?: number;
  playerGold?: number;
  playerStones?: number;
  inventoryCount?: number;
  onReturnToSect: () => void;
  onOpenInventory?: () => void;
  onNavigateForge?: (target: "ENHANCE" | "REFORGE") => void;
  onGlovesCrafted?: (item: Item) => void;
  onItemCrafted?: (item: Item, costGold: number, costStones: number) => void;
  onEquipCraftedItem?: (item: Item) => void;
}

type CraftCategory = "WEAPON" | "ARMOR" | "JEWELRY" | "MOUNT";

interface CraftRecipe {
  id: string;
  slot: EquipmentSlotType;
  category: CraftCategory;
  title: string;
  subtitle: string;
  icon: string;
  isQuest2?: boolean;
  customTitlePrefix?: string;
}

const CRAFT_RECIPES: CraftRecipe[] = [
  // ARMOR / CLOTHING (Includes Quest 2 Default)
  {
    id: "rec_baotay",
    slot: EquipmentSlotType.BAO_TAY,
    category: "ARMOR",
    title: "Bao Tay Da (Hộ Uyển)",
    subtitle: "Nhiệm Vụ 2 • Tăng Tốc Đánh & Công Kích",
    icon: "🥊",
    isQuest2: true,
  },
  {
    id: "rec_ao",
    slot: EquipmentSlotType.AO,
    category: "ARMOR",
    title: "Đạo Bào / Chiến Giáp",
    subtitle: "Tăng Phòng Thủ & Sinh Lực Tối Đa",
    icon: "🥋",
  },
  {
    id: "rec_mu",
    slot: EquipmentSlotType.MU,
    category: "ARMOR",
    title: "Tiên Quan / Chiến Khôi",
    subtitle: "Hộ vệ nguyên thần, tăng Sinh Lực",
    icon: "👑",
  },
  {
    id: "rec_dailung",
    slot: EquipmentSlotType.DAI_LUNG,
    category: "ARMOR",
    title: "Trữ Vật Yêu Đới",
    subtitle: "Củng cố thể lực & nội khí",
    icon: "🎗️",
  },
  {
    id: "rec_giay",
    slot: EquipmentSlotType.GIAY,
    category: "ARMOR",
    title: "Phi Vân Chiến Ngoa",
    subtitle: "Tăng Tốc Độ Di Chuyển vượt trội",
    icon: "👢",
  },
  {
    id: "rec_phiphong",
    slot: EquipmentSlotType.PHI_PHONG,
    category: "ARMOR",
    title: "Phi Phong Tiên Bào",
    subtitle: "Kháng hiệu ứng khống chế & choáng",
    icon: "🧣",
  },
  // WEAPONS & TREASURES
  {
    id: "rec_vukhi",
    slot: EquipmentSlotType.VU_KHI,
    category: "WEAPON",
    title: "Thần Binh Vũ Khí",
    subtitle: "Kiếm / Đao / Trượng chủ lực gây sát thương",
    icon: "⚔️",
  },
  {
    id: "rec_phapbao1",
    slot: EquipmentSlotType.PHAP_BAO_1,
    category: "WEAPON",
    title: "Pháp Bảo Công Kích",
    subtitle: "Ngọc bình / Bảo kính sát thương lớn",
    icon: "🪞",
  },
  {
    id: "rec_phapbao2",
    slot: EquipmentSlotType.PHAP_BAO_2,
    category: "WEAPON",
    title: "Pháp Bảo Hộ Thể",
    subtitle: "Bảo tháp / Phù lục kháng ngũ hành",
    icon: "🔔",
  },
  // JEWELRY & SEALS
  {
    id: "rec_daychuyen",
    slot: EquipmentSlotType.DAY_CHUYEN,
    category: "JEWELRY",
    title: "Dây Chuyền Bội Ngọc",
    subtitle: "Khuếch đại Tỷ Lệ Chí Mạng",
    icon: "📿",
  },
  {
    id: "rec_nhan1",
    slot: EquipmentSlotType.NHAN,
    category: "JEWELRY",
    title: "Linh Giới (Nhẫn Trái)",
    subtitle: "Tăng Né Tránh & Công Kích",
    icon: "💍",
  },
  {
    id: "rec_nhan2",
    slot: EquipmentSlotType.NHAN_2,
    category: "JEWELRY",
    title: "Huyết Giới (Nhẫn Phải)",
    subtitle: "Kích hoạt Hút Máu & Bạo Kích",
    icon: "🩸",
  },
  {
    id: "rec_ngocboi",
    slot: EquipmentSlotType.NGOC_BOI,
    category: "JEWELRY",
    title: "Ngọc Bội Ngũ Hành",
    subtitle: "Kháng toàn bộ sát thương Ngũ Hành",
    icon: "🧿",
  },
  {
    id: "rec_quanan",
    slot: EquipmentSlotType.QUAN_AN,
    category: "JEWELRY",
    title: "Quan Ấn Tông Môn",
    subtitle: "Tăng EXP nhận được khi tu luyện",
    icon: "📜",
  },
  // MOUNTS & SPIRIT BEASTS
  {
    id: "rec_mount_tuanma",
    slot: EquipmentSlotType.THU_CUOI,
    category: "MOUNT",
    title: "Thuần Hóa Chiến Mã Ngũ Hành",
    subtitle: "Tuấn mã tăng tốc chạy & hộ thể chiến đấu",
    icon: "🐎",
  },
  {
    id: "rec_mount_linhhac",
    slot: EquipmentSlotType.THU_CUOI,
    category: "MOUNT",
    title: "Triệu Hoán Phi Hành Linh Thú",
    subtitle: "Tiên hạc / Kỳ lân tăng tốc & linh lực",
    icon: "🦅",
    customTitlePrefix: "Ngự Phong",
  },
  {
    id: "rec_mount_thanthu",
    slot: EquipmentSlotType.THU_CUOI,
    category: "MOUNT",
    title: "Khế Ước Thái Cổ Thần Thú",
    subtitle: "Có cơ hội xuất hiện Tọa Kỵ Độc Tôn / Thần Bộ",
    icon: "🐉",
    customTitlePrefix: "Thái Cổ",
  },
];

const RARITY_CRAFT_COSTS: Record<Rarity, { gold: number; stones: number; label: string; color: string }> = {
  [Rarity.PHU_TRAM]: { gold: 40, stones: 1, label: "Phù Trầm", color: "text-slate-300 border-slate-600" },
  [Rarity.THUONG]: { gold: 60, stones: 1, label: "Thường", color: "text-slate-200 border-slate-500" },
  [Rarity.TOT]: { gold: 150, stones: 2, label: "Ưu Tú (Lục)", color: "text-emerald-300 border-emerald-500" },
  [Rarity.HIEM]: { gold: 320, stones: 4, label: "Trân Phẩm (Lam)", color: "text-cyan-300 border-cyan-500" },
  [Rarity.HUYEN_THOAI]: { gold: 800, stones: 8, label: "Huyền Thoại (Vàng)", color: "text-amber-300 border-amber-500" },
  [Rarity.THAN_THOAI]: { gold: 1800, stones: 15, label: "Thần Thoại (Đỏ)", color: "text-rose-300 border-rose-500" },
};

const ELEMENT_ESSENCE_CONFIG: Record<
  ElementType,
  { name: string; stat: string; bonus: string; icon: string; color: string; border: string; bg: string }
> = {
  [ElementType.KIM]: {
    name: "Kim Tinh Thạch",
    stat: "atk",
    bonus: "+5% Công Kích",
    icon: "⚔️",
    color: "text-amber-300",
    border: "border-amber-400/60",
    bg: "bg-amber-950/40 hover:bg-amber-900/50",
  },
  [ElementType.MOC]: {
    name: "Mộc Tinh Thảo",
    stat: "hp",
    bonus: "+5% Sinh Lực (HP)",
    icon: "🌿",
    color: "text-emerald-300",
    border: "border-emerald-400/60",
    bg: "bg-emerald-950/40 hover:bg-emerald-900/50",
  },
  [ElementType.THUY]: {
    name: "Thủy Tinh Châu",
    stat: "def",
    bonus: "+5% Phòng Ngự",
    icon: "💧",
    color: "text-cyan-300",
    border: "border-cyan-400/60",
    bg: "bg-cyan-950/40 hover:bg-cyan-900/50",
  },
  [ElementType.HOA]: {
    name: "Hỏa Tinh Diễm",
    stat: "crit",
    bonus: "+5% Bạo Kích",
    icon: "🔥",
    color: "text-rose-300",
    border: "border-rose-400/60",
    bg: "bg-rose-950/40 hover:bg-rose-900/50",
  },
  [ElementType.THO]: {
    name: "Thổ Tinh Nham",
    stat: "def",
    bonus: "+5% Thể Chất/Giáp",
    icon: "🏔️",
    color: "text-yellow-400",
    border: "border-yellow-400/60",
    bg: "bg-yellow-950/40 hover:bg-yellow-900/50",
  },
};

export const CraftingScreen: React.FC<CraftingScreenProps> = ({
  playerLevel = 1,
  playerGold,
  playerStones,
  inventoryCount = 0,
  onReturnToSect,
  onOpenInventory,
  onNavigateForge,
  onGlovesCrafted,
  onItemCrafted,
  onEquipCraftedItem,
}) => {
  const profileData = playerProfile.getData();
  const [activeCategory, setActiveCategory] = useState<CraftCategory>("ARMOR");
  const [selectedRecipe, setSelectedRecipe] = useState<CraftRecipe>(CRAFT_RECIPES[0]);
  const [selectedRarity, setSelectedRarity] = useState<Rarity>(Rarity.HIEM);
  const [selectedEssence, setSelectedEssence] = useState<ElementType>(ElementType.KIM);
  const [forgeMode, setForgeMode] = useState<"STANDARD" | "MASTERWORK">("STANDARD");
  const [targetFilter, setTargetFilter] = useState<"ALL" | "SET" | "UNIQUE">("ALL");
  const [selectedTargetKey, setSelectedTargetKey] = useState<string>("");
  const [craftedItem, setCraftedItem] = useState<Item | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentGold = playerGold ?? profileData.gold;
  const currentStones = playerStones ?? 99;
  const isBagFull = inventoryCount >= 36;
  const isQuest2Gloves = selectedRecipe.slot === EquipmentSlotType.BAO_TAY && selectedRarity === Rarity.HIEM;
  const hasMonsterMaterials = profileData.materials.daThu >= 3 && profileData.materials.xuongThu >= 1;

  // Available Named Sets & Uniques for the selected slot
  const availableTargets = React.useMemo(() => {
    const targets: { key: string; kind: "SET" | "UNIQUE"; id: string; label: string; element: ElementType; rarityHint?: Rarity }[] = [];
    NAMED_SET_DEFINITIONS.forEach((s) => {
      const piece = s.pieces.find((p) => p.slot === selectedRecipe.slot);
      if (piece) {
        targets.push({
          key: `SET:${s.id}`,
          kind: "SET",
          id: s.id,
          label: `${s.icon} ${piece.name} (${s.name})`,
          element: s.element,
        });
      }
    });
    getUniqueEquipmentPool({ slot: selectedRecipe.slot }).forEach((u) => {
      targets.push({
        key: `UQ:${u.id}`,
        kind: "UNIQUE",
        id: u.id,
        label: `${u.icon} ${u.name} (${getRarityVietnameseTag(u.rarity)})`,
        element: u.element,
        rarityHint: u.rarity,
      });
    });
    return targets;
  }, [selectedRecipe.slot]);

  const filteredTargets = React.useMemo(() => {
    if (targetFilter === "ALL") return availableTargets;
    return availableTargets.filter((t) => t.kind === targetFilter);
  }, [availableTargets, targetFilter]);

  const ownedSetCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    const eqList = Object.values(profileData.equippedItems || {}).filter(Boolean) as Item[];
    const bagList = (profileData.inventory || []).filter(Boolean);
    const seenBySet: Record<string, Set<string>> = {};
    [...eqList, ...bagList].forEach((it) => {
      const sId =
        it.setId ||
        NAMED_SET_DEFINITIONS.find((def) => def.pieces.some((p) => p.name === it.name))?.id;
      if (sId) {
        if (!seenBySet[sId]) seenBySet[sId] = new Set();
        seenBySet[sId].add(it.slot);
      }
    });
    Object.entries(seenBySet).forEach(([k, v]) => {
      counts[k] = v.size;
    });
    return counts;
  }, [profileData.equippedItems, profileData.inventory]);

  const effectiveTarget =
    forgeMode === "MASTERWORK" && filteredTargets.length > 0
      ? filteredTargets.find((t) => t.key === selectedTargetKey) || filteredTargets[0]
      : null;
  const selectedSetPreview =
    effectiveTarget?.kind === "SET"
      ? NAMED_SET_DEFINITIONS.find((s) => s.id === effectiveTarget.id) || null
      : null;

  const baseCostCfg = RARITY_CRAFT_COSTS[selectedRarity];
  const isMasterworkActive = forgeMode === "MASTERWORK" && Boolean(effectiveTarget) && !isQuest2Gloves;
  const costCfg = {
    ...baseCostCfg,
    gold: isMasterworkActive ? Math.round(baseCostCfg.gold * 1.6) : baseCostCfg.gold,
    stones: isMasterworkActive ? Math.round(baseCostCfg.stones * 1.6) : baseCostCfg.stones,
  };

  // Quest 2 Leather Gloves can be forged with Da Thú + Xương Thú for free, OR with Gold + Đá Cường Hóa
  const canCraftWithQuestMats = isQuest2Gloves && hasMonsterMaterials && !isMasterworkActive;
  const canCraftWithResources = currentGold >= costCfg.gold && currentStones >= costCfg.stones;
  const canCraft = !isBagFull && (canCraftWithQuestMats || canCraftWithResources);

  const previewBlueprint = getBlueprintForEquipment(selectedRecipe.slot, selectedEssence, selectedRarity);

  const handleSwitchCategory = (cat: CraftCategory) => {
    setActiveCategory(cat);
    setCraftedItem(null);
    setErrorMsg(null);
    const firstRecipe = CRAFT_RECIPES.find((r) => r.category === cat);
    if (firstRecipe) {
      setSelectedRecipe(firstRecipe);
      setSelectedTargetKey("");
    }
    soundEffects.playClick();
  };

  const handleCraft = () => {
    setErrorMsg(null);
    if (isBagFull) {
      soundEffects.playShield();
      setErrorMsg("Túi Trữ Vật đã đầy (36/36)! Hãy bán hoặc tách bớt trang bị trước khi rèn.");
      return;
    }
    if (!canCraft) {
      soundEffects.playShield();
      setErrorMsg(`Không đủ tài nguyên! Cần ${costCfg.gold} Vàng & ${costCfg.stones} Đá Cường Hóa.`);
      return;
    }

    soundEffects.playLevelUp();

    let spentGold = 0;
    let spentStones = 0;
    if (canCraftWithQuestMats) {
      playerProfile.addMaterials(-3, -1);
    } else {
      spentGold = costCfg.gold;
      spentStones = costCfg.stones;
    }

    const forgeLevel = Math.max(2, playerLevel);
    const isHighTier =
      selectedRarity === Rarity.HIEM ||
      selectedRarity === Rarity.HUYEN_THOAI ||
      selectedRarity === Rarity.THAN_THOAI;

    let forged: Item | null = null;

    if (isMasterworkActive && effectiveTarget) {
      if (effectiveTarget.kind === "SET") {
        forged = createSetEquipment(effectiveTarget.id, selectedRecipe.slot, selectedRarity, forgeLevel);
      } else {
        forged = createUniqueEquipment(effectiveTarget.id, forgeLevel);
      }
    } else if (isHighTier && !isQuest2Gloves) {
      // Lucky Set / Unique Proc when crafting HIEM / HUYEN_THOAI / THAN_THOAI (preserving Quest 2 Bao Tay Da naming!)
      const matchingSets = NAMED_SET_DEFINITIONS.filter(
        (s) => s.element === selectedEssence && s.pieces.some((p) => p.slot === selectedRecipe.slot)
      );
      if (matchingSets.length > 0 && Math.random() < 0.25) {
        const pickedSet = matchingSets[Math.floor(Math.random() * matchingSets.length)];
        forged = createSetEquipment(pickedSet.id, selectedRecipe.slot, selectedRarity, forgeLevel);
      } else {
        const uniqueMatches = getUniqueEquipmentPool({
          slot: selectedRecipe.slot,
          rarity: selectedRarity,
        });
        const preferredMatches = uniqueMatches.filter((u) => u.element === selectedEssence);
        const poolToPick = preferredMatches.length > 0 ? preferredMatches : uniqueMatches;
        if (poolToPick.length > 0 && Math.random() < (selectedRecipe.id === "rec_mount_thanthu" ? 0.55 : 0.22)) {
          const pickedUnique = poolToPick[Math.floor(Math.random() * poolToPick.length)];
          forged = createUniqueEquipment(pickedUnique.id, Math.max(forgeLevel, pickedUnique.recommendedLevel));
        }
      }
    }

    if (!forged) {
      const prefix = selectedRecipe.customTitlePrefix;
      const customName =
        prefix && !previewBlueprint.name.startsWith(prefix)
          ? `${prefix} ${previewBlueprint.name}`
          : undefined;
      forged = EquipmentGenerator.generateCraftedEquipment(
        selectedRecipe.slot,
        selectedRarity,
        forgeLevel,
        selectedEssence,
        customName
      );
    }

    // Apply 5% Elemental Essence Bonus
    const essenceCfg = ELEMENT_ESSENCE_CONFIG[selectedEssence];
    if (selectedEssence === ElementType.KIM) {
      forged.atk = Math.round((forged.atk || 20) * 1.05);
    } else if (selectedEssence === ElementType.MOC) {
      forged.hp = Math.round((forged.hp || 100) * 1.05);
    } else if (selectedEssence === ElementType.THUY) {
      forged.def = Math.round((forged.def || 10) * 1.05);
    } else if (selectedEssence === ElementType.HOA) {
      forged.crit = Number(((forged.crit || 0.05) * 1.05).toFixed(3));
    } else if (selectedEssence === ElementType.THO) {
      forged.def = Math.round((forged.def || 15) * 1.05);
    }

    forged.elementalEssenceBonus = {
      element: selectedEssence,
      stat: essenceCfg.stat,
      bonusPercent: 5,
    };

    if (!forged.lines) forged.lines = [];
    forged.lines.unshift({
      id: 999,
      label: `✨ Tinh Hoa ${selectedEssence}: ${essenceCfg.bonus}`,
      statName: essenceCfg.stat,
      statValue: 5,
      isHidden: false,
      isActivated: true,
      specialTag: `Tinh Hoa ${selectedEssence} (+5%)`,
    });

    if (onItemCrafted) {
      onItemCrafted(forged, spentGold, spentStones);
    } else {
      if (spentGold > 0) playerProfile.addGold(-spentGold);
      playerProfile.addToInventory(forged);
    }

    if (selectedRecipe.slot === EquipmentSlotType.BAO_TAY) {
      onGlovesCrafted?.(forged);
    }

    setCraftedItem(forged);
  };

  const handleEquip = () => {
    if (!craftedItem) return;
    soundEffects.playClick();
    if (onEquipCraftedItem) {
      onEquipCraftedItem(craftedItem);
    } else {
      playerProfile.equipItem(craftedItem);
    }
    onReturnToSect();
  };

  const filteredRecipes = CRAFT_RECIPES.filter((r) => r.category === activeCategory);

  return (
    <div className="relative w-full flex-1 bg-slate-950 text-slate-100 flex flex-col items-center justify-between p-3 sm:p-5 select-none tabular-nums">
      <div className="absolute inset-0 bg-gradient-to-b from-amber-950/20 via-slate-950 to-slate-950 pointer-events-none" />

      {/* Top Header */}
      <div className="relative z-10 w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onReturnToSect}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-serif font-bold text-amber-300 border border-slate-700 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> MÔN PHÁI
          </button>
          {onOpenInventory && (
            <button
              onClick={onOpenInventory}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-serif font-bold text-emerald-300 border border-emerald-500/30 transition cursor-pointer"
            >
              Túi Đồ ({inventoryCount ?? 0}/36)
            </button>
          )}
          {onNavigateForge && (
            <button
              onClick={() => onNavigateForge("ENHANCE")}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-serif font-bold text-cyan-300 border border-cyan-500/30 transition cursor-pointer"
            >
              Cường Hóa
            </button>
          )}
        </div>
        <div className="text-center">
          <h2 className="text-lg font-serif font-black text-amber-300 uppercase tracking-wide flex items-center gap-2 justify-center">
            <Hammer className="w-5 h-5 text-amber-400" />
            XƯỞNG RÈN THẦN BINH & THUẦN THÚ CÁC
          </h2>
          <p className="text-xs text-slate-400 font-serif">
            Chế tạo Vũ Khí, Quần Áo, Trang Sức, Pháp Bảo & Thú Cưỡi — Hỗ trợ Nhiệm Vụ 2 (Bao Tay Da)
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
          <span className="text-amber-300 font-bold flex items-center gap-1">
            <Coins className="w-3.5 h-3.5" /> {currentGold.toLocaleString()}
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-cyan-300 font-bold flex items-center gap-1">
            <Gem className="w-3.5 h-3.5" /> {currentStones} Đá
          </span>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="relative z-10 w-full max-w-5xl my-auto py-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Category Tabs & Recipe List */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3 shadow-2xl">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => handleSwitchCategory("ARMOR")}
              className={`py-2 rounded-lg text-caption font-serif font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                activeCategory === "ARMOR" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:text-white"
              }`}
            >
              <Shield className="w-3.5 h-3.5" /> Quần Áo
            </button>
            <button
              onClick={() => handleSwitchCategory("WEAPON")}
              className={`py-2 rounded-lg text-caption font-serif font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                activeCategory === "WEAPON" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:text-white"
              }`}
            >
              <Sword className="w-3.5 h-3.5" /> Vũ Khí
            </button>
            <button
              onClick={() => handleSwitchCategory("JEWELRY")}
              className={`py-2 rounded-lg text-caption font-serif font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                activeCategory === "JEWELRY" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:text-white"
              }`}
            >
              <Crown className="w-3.5 h-3.5" /> Trang Sức
            </button>
            <button
              onClick={() => handleSwitchCategory("MOUNT")}
              className={`py-2 rounded-lg text-caption font-serif font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                activeCategory === "MOUNT" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:text-white"
              }`}
            >
              <Compass className="w-3.5 h-3.5" /> Thú Cưỡi
            </button>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {filteredRecipes.map((rec) => {
              const isSelected = selectedRecipe.id === rec.id;
              return (
                <button
                  key={rec.id}
                  onClick={() => {
                    setSelectedRecipe(rec);
                    setCraftedItem(null);
                    setErrorMsg(null);
                    soundEffects.playClick();
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? "bg-amber-500/15 border-amber-400 text-amber-200 ring-1 ring-amber-400/50"
                      : "bg-slate-950/80 border-slate-800 hover:border-slate-700 text-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl bg-slate-900 p-2 rounded-lg border border-slate-800">{rec.icon}</span>
                    <div>
                      <div className="text-xs font-serif font-bold flex items-center gap-1.5">
                        <span>{rec.title}</span>
                        {rec.isQuest2 && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-caption font-mono border border-emerald-500/40">
                            NV 2
                          </span>
                        )}
                      </div>
                      <div className="text-caption text-slate-400 font-mono mt-0.5">{rec.subtitle}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Crafting Anvil & Essence Selection */}
        <div className="lg:col-span-7 bg-slate-900/90 border-2 border-amber-500/40 rounded-2xl p-5 shadow-2xl flex flex-col justify-between gap-4">
          {!craftedItem ? (
            <>
              {/* Blueprint Preview */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{previewBlueprint.icon}</span>
                    <div>
                      <h3 className="text-sm font-serif font-black text-amber-300">{previewBlueprint.name}</h3>
                      <p className="text-caption text-slate-400 font-mono">{previewBlueprint.description}</p>
                    </div>
                  </div>
                  <span className="text-caption font-mono px-2 py-0.5 rounded border border-amber-500/40 bg-amber-500/10 text-amber-300">
                    {getRarityVietnameseTag(selectedRarity)}
                  </span>
                </div>

                {/* Quest 2 Materials Status or Gold/Stones Cost */}
                {isQuest2Gloves && (
                  <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-slate-800/80 text-xs font-serif">
                    <div
                      className={`px-3 py-1.5 rounded-lg border ${
                        profileData.materials.daThu >= 3
                          ? "bg-emerald-950/50 border-emerald-500/50 text-emerald-300"
                          : "bg-slate-900 border-slate-700 text-slate-400"
                      }`}
                    >
                      📦 Da Thú: {profileData.materials.daThu}/3
                    </div>
                    <div
                      className={`px-3 py-1.5 rounded-lg border ${
                        profileData.materials.xuongThu >= 1
                          ? "bg-emerald-950/50 border-emerald-500/50 text-emerald-300"
                          : "bg-slate-900 border-slate-700 text-slate-400"
                      }`}
                    >
                      🦴 Xương Thú: {profileData.materials.xuongThu}/1
                    </div>
                  </div>
                )}
              </div>

              {/* Rarity Tier Selector */}
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-3">
                <div>
                  <div className="text-xs font-serif font-bold text-slate-300 mb-2">
                    CHỌN PHẨM CHẤT RÈN ĐÚC:
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[Rarity.TOT, Rarity.HIEM, Rarity.HUYEN_THOAI, Rarity.THAN_THOAI].map((r) => {
                      const cfg = RARITY_CRAFT_COSTS[r];
                      const active = selectedRarity === r;
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            setSelectedRarity(r);
                            soundEffects.playClick();
                          }}
                          className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                            active
                              ? `${cfg.color} bg-slate-800 ring-2 ring-amber-400 shadow-lg`
                              : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          <div className="text-caption font-serif font-bold">{cfg.label}</div>
                          <div className="text-caption font-mono mt-0.5 text-slate-300">
                            {cfg.gold}V • {cfg.stones} Đá
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Standard vs Masterwork Set/Unique Targeted Forge */}
                {!isQuest2Gloves && availableTargets.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-caption font-serif font-bold text-amber-300">
                        PHƯƠNG THỨC RÈN ĐÚC:
                      </span>
                      <div className="flex gap-1.5 text-caption font-mono">
                        <button
                          type="button"
                          onClick={() => setForgeMode("STANDARD")}
                          className={`px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                            forgeMode === "STANDARD"
                              ? "bg-amber-500 text-slate-950 border-amber-300 font-bold"
                              : "bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200"
                          }`}
                        >
                          Rèn Ngẫu Nhiên (1x)
                        </button>
                        <button
                          type="button"
                          onClick={() => setForgeMode("MASTERWORK")}
                          className={`px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                            forgeMode === "MASTERWORK"
                              ? "bg-rose-500 text-white border-rose-300 font-bold"
                              : "bg-slate-900 text-slate-300 border-slate-700 hover:text-white"
                          }`}
                        >
                          Đúc Đích Danh Thần Bộ / Kỳ Bảo (1.6x)
                        </button>
                      </div>
                    </div>

                    {forgeMode === "MASTERWORK" && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5 text-caption font-mono tabular-nums">
                            {(
                              [
                                { id: "ALL", label: `Tất Cả (${availableTargets.length})` },
                                { id: "SET", label: `Thần Bộ (${availableTargets.filter((t) => t.kind === "SET").length})` },
                                { id: "UNIQUE", label: `Kỳ Bảo (${availableTargets.filter((t) => t.kind === "UNIQUE").length})` },
                              ] as const
                            ).map((tab) => (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setTargetFilter(tab.id)}
                                className={`px-2 py-1 rounded-md border transition cursor-pointer whitespace-nowrap shrink-0 ${
                                  targetFilter === tab.id
                                    ? "bg-amber-500/25 border-amber-400 text-amber-200 font-bold"
                                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                                }`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>
                          {selectedSetPreview && (
                            <span className="text-caption font-mono text-emerald-300 tabular-nums">
                              Đã có {ownedSetCounts[selectedSetPreview.id] || 0}/6 mảnh
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-32 overflow-y-auto pr-1">
                          {filteredTargets.map((tgt) => {
                            const isTargetSelected = effectiveTarget?.key === tgt.key;
                            const ownedCount = tgt.kind === "SET" ? ownedSetCounts[tgt.id] || 0 : 0;
                            return (
                              <button
                                key={tgt.key}
                                type="button"
                                onClick={() => {
                                  setSelectedTargetKey(tgt.key);
                                  soundEffects.playClick();
                                }}
                                className={`text-left px-2.5 py-1.5 rounded-lg border text-caption font-mono transition cursor-pointer flex items-center justify-between gap-1.5 ${
                                  isTargetSelected
                                    ? "bg-rose-950/60 border-rose-400 text-rose-200 font-bold"
                                    : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200"
                                }`}
                                title={tgt.label}
                              >
                                <span className="truncate">{tgt.label} · {tgt.element}</span>
                                {tgt.kind === "SET" && ownedCount > 0 && (
                                  <span className="text-caption text-emerald-300 shrink-0 tabular-nums">
                                    {ownedCount}/6
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {selectedSetPreview && (
                          <div className="p-2.5 rounded-lg bg-slate-900/90 border border-amber-500/30 space-y-1 text-caption font-mono">
                            <div className="flex items-center justify-between gap-2 text-amber-300 font-bold">
                              <span>{selectedSetPreview.icon} {selectedSetPreview.name}</span>
                              <span className="text-slate-400">Hệ {selectedSetPreview.element}</span>
                            </div>
                            {selectedSetPreview.bonuses.map((b) => (
                              <div key={b.requiredPieces} className="text-slate-300 leading-snug">
                                <span className="text-amber-200 font-bold">{b.requiredPieces}/6:</span> {b.summary}
                                {b.keystoneDesc ? ` — ${b.keystoneDesc}` : ""}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Elemental Essence Infusion Selector */}
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-indigo-500/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-indigo-300">
                    <Gem className="w-4 h-4 text-indigo-400" />
                    <span>HÒA NHẬP TINH HOA LINH CĂN (+5% CHỈ SỐ)</span>
                  </div>
                  <span className="text-caption font-mono text-emerald-400 font-bold">Miễn Phí Dung Hợp</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-1.5">
                  {(Object.keys(ELEMENT_ESSENCE_CONFIG) as ElementType[]).map((elem) => {
                    const cfg = ELEMENT_ESSENCE_CONFIG[elem];
                    const isSelected = selectedEssence === elem;
                    return (
                      <button
                        key={elem}
                        type="button"
                        onClick={() => {
                          setSelectedEssence(elem);
                          soundEffects.playClick();
                        }}
                        className={`p-2 rounded-xl border flex flex-col items-center justify-between text-center transition cursor-pointer ${
                          isSelected
                            ? `${cfg.border} bg-slate-800 ring-2 ring-amber-300 scale-102 shadow-lg`
                            : "border-slate-800 bg-slate-900/60 opacity-70 hover:opacity-100"
                        }`}
                      >
                        <span className="text-lg">{cfg.icon}</span>
                        <span className={`text-caption font-serif font-black ${cfg.color} mt-0.5`}>{elem}</span>
                        <span className="text-caption font-mono text-emerald-300 font-bold leading-tight mt-1">
                          {cfg.bonus}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/50 text-xs text-rose-300 font-mono text-center">
                  {errorMsg}
                </div>
              )}

              <button
                onClick={handleCraft}
                disabled={!canCraft}
                className={`w-full py-3.5 rounded-xl font-serif font-black text-sm uppercase tracking-wider transition shadow-xl flex items-center justify-center gap-2 ${
                  canCraft
                    ? "bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-amber-500/20 cursor-pointer"
                    : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                }`}
              >
                <Hammer className="w-5 h-5" />
                {canCraftWithQuestMats
                  ? `RÈN ${selectedRecipe.title.toUpperCase()} (DÙNG DA & XƯƠNG THÚ)`
                  : `RÈN ${selectedRecipe.title.toUpperCase()} (${costCfg.gold} VÀNG + ${costCfg.stones} ĐÁ)`}
              </button>
            </>
          ) : (
            <div className="w-full bg-slate-950 border-2 border-cyan-400 p-5 rounded-xl text-center animate-scale-up my-auto">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-caption font-mono border border-cyan-400/40 mb-2 font-bold">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> CHẾ TẠO THÀNH CÔNG!
              </div>

              <div className="text-3xl mb-1">{craftedItem.icon || "🎁"}</div>
              <h3 className="text-base font-serif font-bold text-cyan-300">{craftedItem.name}</h3>
              <p className="text-xs text-slate-400 mt-1">{craftedItem.description}</p>

              {craftedItem.elementalEssenceBonus && (
                <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/50 text-amber-300 text-xs font-mono font-bold flex items-center justify-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    Tinh Hoa {craftedItem.elementalEssenceBonus.element}: +{craftedItem.elementalEssenceBonus.bonusPercent}% {craftedItem.elementalEssenceBonus.stat.toUpperCase()}!
                  </span>
                </div>
              )}

              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 my-3 text-left flex flex-col gap-1 text-xs font-serif">
                {craftedItem.lines?.map((line) => (
                  <div key={line.id} className="flex items-center justify-between">
                    <span className={line.isHidden ? "text-slate-500 italic" : "text-amber-300 font-bold"}>
                      {line.isHidden ? `Dòng ${line.id}: [Ẩn - Cần Ngũ Hành kích hoạt]` : line.label}
                    </span>
                    {!line.isHidden && <span className="text-caption text-emerald-400 font-mono">Đã Kích Hoạt</span>}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setCraftedItem(null)}
                  className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-serif font-bold rounded-lg uppercase tracking-wider transition cursor-pointer"
                >
                  Rèn Thêm Món Khác
                </button>
                <button
                  onClick={handleEquip}
                  className="py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950 text-xs font-serif font-black rounded-lg uppercase tracking-wider hover:from-cyan-400 transition cursor-pointer"
                >
                  MẶC TRANG BỊ & TIẾP TỤC
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="h-4" />
    </div>
  );
};

export default CraftingScreen;

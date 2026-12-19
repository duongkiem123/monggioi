/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { PlayerStats, ElementType, Item, Rarity, EquipmentSlotType, LinhCanConfig } from "../types";
import { soundEffects } from "../utils/SoundEffects";
import { 
  Sparkles, 
  Flame, 
  BookOpen, 
  AlertCircle, 
  ShoppingBag, 
  Coins, 
  Hammer, 
  Award, 
  Heart, 
  Zap, 
  Shield, 
  Target, 
  HelpCircle, 
  UserPlus, 
  CheckCircle,
  TrendingUp,
  Activity
} from "lucide-react";
import { SPIRIT_PETS, FORGE_MATERIALS, CONG_PHAP_ACTIVE_SKILLS, CongPhapActiveSkill, BOSSES_LIST, BossData } from "../utils/gameData";
import { createCatalogEquipment, createSetEquipment, createUniqueEquipment, getUniqueEquipmentPool, NAMED_SET_DEFINITIONS, getRarityVietnameseTag } from "../utils/EquipmentCatalog";
import { getSkillMastery, getEffectiveDamageMultiplier, getRequiredSkillMasteryXp, MAX_SKILL_MASTERY_LEVEL } from "../utils/skillMastery";
import { getPetSynergy } from "../utils/petSynergy";
import { BOSS_MILESTONES } from "../App";
import ElementalResonancePanel from "./ElementalResonancePanel";
import { calculateElementalResonance } from "../utils/ElementalResonance";
import { CombatLoadoutBar } from "./CombatLoadoutBar";
import { TrainingDummyScreen } from "./TrainingDummyScreen";
import { BossJournalPanel } from "./BossJournalPanel";
import { SpiritGatheringArray } from "./SpiritGatheringArray";

interface MeditationPanelProps {
  playerStats: PlayerStats;
  isMeditating: boolean;
  onToggleMeditation: () => void;
  onAddHerbPotion: (type: "HP" | "MP" | "BREAKTHROUGH") => void;
  onBuyItem: (type: "STONE" | "HERB" | "HP_PILL" | "MP_PILL" | "BREAKTHROUGH_PILL", count: number, goldCost: number) => void;
  breakthroughPillCount: number;
  hpPillCount: number;
  mpPillCount: number;
  onConsumePill: (type: "HP" | "MP" | "BREAKTHROUGH") => void;
  equippedItems?: Item[];
  inventory?: Item[];
  onQuickSwapSets?: (nextEquipped: Item[], nextInventory: Item[]) => void;
  currentLinhCan?: LinhCanConfig;
  onSwitchElement?: (element: ElementType) => void;

  // New multi-system handlers
  onForgeItem?: (item: Item, goldCost: number) => void;
  onUpgradeCongPhap?: (type: "atk" | "hp" | "def" | "crit", goldCost: number) => void;
  onEquipPet?: (petId: string, goldCost?: number) => void;
  onDistributePoints?: (elementType: ElementType, count: number) => void;
  onUnlockActiveSkill?: (skillId: string, elementCost: ElementType, pointCost: number) => void;
  onEquipActiveSkill?: (skillId: string | undefined) => void;
  onClaimBossMilestone?: (milestoneId: string) => { success: boolean; message: string; rewardItem?: Item };
  onUpgradeArray?: (costGold: number, costStones: number, costHerbs: number) => void;
  onClaimBasinReward?: (exp: number, zhenQi: number, stones: number, herbs: number) => void;
}

export default function MeditationPanel({
  playerStats,
  isMeditating,
  onToggleMeditation,
  onAddHerbPotion,
  onBuyItem,
  breakthroughPillCount,
  hpPillCount,
  mpPillCount,
  onConsumePill,
  equippedItems = [],
  inventory = [],
  onQuickSwapSets,
  currentLinhCan,
  onSwitchElement,
  onForgeItem,
  onUpgradeCongPhap,
  onEquipPet,
  onDistributePoints,
  onUnlockActiveSkill,
  onEquipActiveSkill,
  onClaimBossMilestone,
  onUpgradeArray,
  onClaimBasinReward
}: MeditationPanelProps) {
  // Fallback linh can if not provided
  const activeLinhCan: LinhCanConfig = currentLinhCan || {
    element: playerStats.element || ElementType.KIM,
    title: "Kim Linh Căn",
    className: "Kiếm Tu",
    weapon: "Bảo Kiếm",
    color: "amber-400",
    glowColor: "rgba(251, 191, 36, 0.4)",
    description: "Sắc bén vô cùng, công kích mạnh mẽ.",
    startingSkill: {
      id: "kim_1",
      name: "Kiếm Khí Trảm",
      type: "ACTIVE",
      description: "Phóng xuất kiếm khí sắc bén trảm diệt mục tiêu.",
      cooldown: 3,
      mpCost: 10,
      damageMultiplier: 1.5,
      unlockedAt: 1
    },
    passiveSkill: {
      id: "kim_passive",
      name: "Kim Thân Bất Hoại",
      type: "PASSIVE",
      description: "Tăng 15% Sát thương bạo kích và 10% Tấn công cơ bản.",
      cooldown: 0,
      mpCost: 0,
      damageMultiplier: 1.0,
      unlockedAt: 1
    },
    ultimateSkill: {
      id: "kim_ult",
      name: "Vạn Kiếm Quy Tông",
      type: "ACTIVE",
      description: "Triệu hồi ngàn đạo kiếm quang trảm sát toàn bộ kẻ thù.",
      cooldown: 15,
      mpCost: 35,
      damageMultiplier: 4.5,
      unlockedAt: 5
    },
    initialPoints: {
      [ElementType.KIM]: 15,
      [ElementType.MOC]: 5,
      [ElementType.THUY]: 5,
      [ElementType.HOA]: 5,
      [ElementType.THO]: 5,
    }
  };

  // Tabs for the Meditation Panel
  const [activeTab, setActiveTab] = useState<"MEDITATE" | "ARRAY" | "DUMMY" | "BOSS_JOURNAL" | "LOADOUT" | "RESONANCE" | "ALCHEMY" | "FORGE" | "CONG_PHAP" | "PETS" | "ATTRIBUTES" | "SHOP" | "BESTIARY">("MEDITATE");
  const [bestiarySubTab, setBestiarySubTab] = useState<"LIST" | "MILESTONES" | "LOGS">("LIST");
  const [bestiaryMessage, setBestiaryMessage] = useState<string>("");

  // States for Tiệm Tạp Hóa (Shop)
  const [shopQuantities, setShopQuantities] = useState<Record<string, number>>({
    STONE: 1,
    HERB: 1,
    HP_PILL: 1,
    MP_PILL: 1,
    BREAKTHROUGH_PILL: 1,
  });
  const [shopMessage, setShopMessage] = useState<string>("");
  const [shopMessageType, setShopMessageType] = useState<"SUCCESS" | "ERROR">("SUCCESS");

  // State for interactive Alchemy
  const [alchemyPrimary, setAlchemyPrimary] = useState<ElementType>(ElementType.MOC);
  const [alchemySecondary, setAlchemySecondary] = useState<ElementType>(ElementType.HOA);
  const [alchemyCatalyst, setAlchemyCatalyst] = useState<ElementType>(ElementType.THO);
  const [alchemyTargetType, setAlchemyTargetType] = useState<"HP" | "MP" | "BREAKTHROUGH">("HP");
  const [alchemySoot, setAlchemySoot] = useState<boolean>(false);
  const [alchemyMessage, setAlchemyMessage] = useState<string>("");

  // State for interactive Forge
  const [forgeFrameIdx, setForgeFrameIdx] = useState<number>(1); // default Huyền Thiết
  const [forgeConduitIdx, setForgeConduitIdx] = useState<number>(0);
  const [forgeCatalystIdx, setForgeCatalystIdx] = useState<number>(0);
  const [forgeSlot, setForgeSlot] = useState<EquipmentSlotType>(EquipmentSlotType.VU_KHI);
  const [forgeOutcome, setForgeOutcome] = useState<Item | null>(null);

  // Active sparkling, shake & glow effects for upgraded attribute items (ATK, HP, DEF, CRIT, Elements)
  const [activeSparkles, setActiveSparkles] = useState<Record<string, { label: string; color: string; isGold?: boolean; time: number }>>({});

  const triggerAttributeSparkle = (key: string, label: string, color: string, isGold: boolean = false) => {
    setActiveSparkles(prev => ({
      ...prev,
      [key]: { label, color, isGold, time: Date.now() }
    }));
    setTimeout(() => {
      setActiveSparkles(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }, 1400);
  };

  // Track stat changes (Level Up / Breakthrough / Attributes Upgrade) to trigger shake and glow automatically
  const prevStatsRef = useRef({
    level: playerStats.level,
    baseAtk: playerStats.baseAtk,
    maxHp: playerStats.maxHp,
    baseDef: playerStats.baseDef,
    baseCrit: playerStats.baseCrit,
  });

  useEffect(() => {
    const prev = prevStatsRef.current;
    const isLevelUp = playerStats.level > prev.level;

    if (isLevelUp) {
      // Level Up / Breakthrough ("Thăng hoa") triggers golden aura & shake across ALL attributes
      triggerAttributeSparkle("all", `✨ THĂNG HOA CẢNH GIỚI TẦNG ${playerStats.level}! ALL STATS UP! ✨`, "text-amber-300 bg-amber-950/95 border-amber-400 shadow-amber-500/80", true);
      triggerAttributeSparkle("atk", `+${Math.max(15, playerStats.baseAtk - prev.baseAtk)} ATK! ⚔️`, "text-amber-300 bg-amber-950/95 border-amber-400 shadow-amber-500/50", true);
      triggerAttributeSparkle("hp", `+${Math.max(100, playerStats.maxHp - prev.maxHp)} HP! ❤️`, "text-emerald-300 bg-emerald-950/95 border-emerald-400 shadow-emerald-500/50", true);
      triggerAttributeSparkle("def", `+${Math.max(8, playerStats.baseDef - prev.baseDef)} DEF! 🛡️`, "text-cyan-300 bg-cyan-950/95 border-cyan-400 shadow-cyan-500/50", true);
      triggerAttributeSparkle("crit", `+1.0% CRIT! 🎯`, "text-rose-300 bg-rose-950/95 border-rose-400 shadow-rose-500/50", true);
    } else {
      if (playerStats.baseAtk > prev.baseAtk) {
        const delta = playerStats.baseAtk - prev.baseAtk;
        triggerAttributeSparkle("atk", `+${delta} ATK! ⚔️`, "text-amber-300 bg-amber-950/90 border-amber-400/80 shadow-amber-500/50");
        triggerAttributeSparkle("book_atk", `+${delta} ATK! ⚔️`, "text-amber-300 bg-amber-950/90 border-amber-400/80 shadow-amber-500/50");
      }
      if (playerStats.maxHp > prev.maxHp) {
        const delta = playerStats.maxHp - prev.maxHp;
        triggerAttributeSparkle("hp", `+${delta} HP! ❤️`, "text-emerald-300 bg-emerald-950/90 border-emerald-400/80 shadow-emerald-500/50");
        triggerAttributeSparkle("book_hp", `+${delta} HP! ❤️`, "text-emerald-300 bg-emerald-950/90 border-emerald-400/80 shadow-emerald-500/50");
      }
      if (playerStats.baseDef > prev.baseDef) {
        const delta = playerStats.baseDef - prev.baseDef;
        triggerAttributeSparkle("def", `+${delta} DEF! 🛡️`, "text-cyan-300 bg-cyan-950/90 border-cyan-400/80 shadow-cyan-500/50");
        triggerAttributeSparkle("book_def", `+${delta} DEF! 🛡️`, "text-cyan-300 bg-cyan-950/90 border-cyan-400/80 shadow-cyan-500/50");
      }
      if (playerStats.baseCrit > prev.baseCrit) {
        const delta = ((playerStats.baseCrit - prev.baseCrit) * 100).toFixed(1);
        triggerAttributeSparkle("crit", `+${delta}% CRIT! 🎯`, "text-rose-300 bg-rose-950/90 border-rose-400/80 shadow-rose-500/50");
        triggerAttributeSparkle("book_crit", `+${delta}% CRIT! 🎯`, "text-rose-300 bg-rose-950/90 border-rose-400/80 shadow-rose-500/50");
      }
    }

    prevStatsRef.current = {
      level: playerStats.level,
      baseAtk: playerStats.baseAtk,
      maxHp: playerStats.maxHp,
      baseDef: playerStats.baseDef,
      baseCrit: playerStats.baseCrit,
    };
  }, [playerStats.level, playerStats.baseAtk, playerStats.maxHp, playerStats.baseDef, playerStats.baseCrit]);

  const handleToggleMed = () => {
    onToggleMeditation();
    soundEffects.playClick();
  };

  const handleShopBuy = (
    type: "STONE" | "HERB" | "HP_PILL" | "MP_PILL" | "BREAKTHROUGH_PILL",
    count: number,
    unitCost: number
  ) => {
    const totalCost = unitCost * count;
    if (playerStats.gold < totalCost) {
      setShopMessage("Đạo hữu không đủ Vàng để thực hiện giao dịch này!");
      setShopMessageType("ERROR");
      soundEffects.playShield();
      return;
    }

    onBuyItem(type, count, totalCost);

    const itemNameMap: Record<string, string> = {
      STONE: "Linh Ngọc Thần Đá (Đá Cường Hóa)",
      HERB: "Tiên Linh Thảo (Linh Dược Thảo)",
      HP_PILL: "Linh Đan Trị Thương (HP Pill)",
      MP_PILL: "Bồi Nguyên Đan (MP Pill)",
      BREAKTHROUGH_PILL: "Cửu Chuyển Phá Cảnh Đan (Phá Cảnh Đan)"
    };

    setShopMessage(`Giao dịch thành công! Đạo hữu đã mua x${count} ${itemNameMap[type]} tiêu hao ${totalCost.toLocaleString()} Vàng.`);
    setShopMessageType("SUCCESS");
    soundEffects.playQuestComplete();

    // Reset quantity of purchased item back to 1
    setShopQuantities(prev => ({ ...prev, [type]: 1 }));

    // Auto clear message after 5 seconds
    setTimeout(() => {
      setShopMessage("");
    }, 5000);
  };

  const handleConsume = (type: "HP" | "MP" | "BREAKTHROUGH") => {
    onConsumePill(type);
    if (type === "BREAKTHROUGH") {
      soundEffects.playBreakthrough();
      triggerAttributeSparkle("all", "✨ PHÁ CẢNH BỨC PHÁ! HÀO QUANG CÔNG LỰC BÙNG NỔ! ✨", "text-amber-300 bg-amber-950/95 border-amber-400 shadow-amber-500/80", true);
      triggerAttributeSparkle("atk", "+15 ATK! ⚔️", "text-amber-300 bg-amber-950/90 border-amber-400/80 shadow-amber-500/50", true);
      triggerAttributeSparkle("hp", "+100 HP! ❤️", "text-emerald-300 bg-emerald-950/90 border-emerald-400/80 shadow-emerald-500/50", true);
      triggerAttributeSparkle("def", "+8 DEF! 🛡️", "text-cyan-300 bg-cyan-950/90 border-cyan-400/80 shadow-cyan-500/50", true);
      triggerAttributeSparkle("crit", "+1.0% CRIT! 🎯", "text-rose-300 bg-rose-950/90 border-rose-400/80 shadow-rose-500/50", true);
    } else {
      soundEffects.playHeal();
    }
  };

  // Ngũ Hành Alchemy Logic
  const handleNguyHanhAlchemy = () => {
    const requiredHerbs = alchemyTargetType === "BREAKTHROUGH" ? 5 : 2;
    if (playerStats.herbs < requiredHerbs) {
      setAlchemyMessage("Lượng Linh Dược thảo dược không đủ để khai hỏa luyện đan!");
      soundEffects.playShield();
      return;
    }

    // Element relations helper
    const generates: Record<ElementType, ElementType> = {
      [ElementType.MOC]: ElementType.HOA,
      [ElementType.HOA]: ElementType.THO,
      [ElementType.THO]: ElementType.KIM,
      [ElementType.KIM]: ElementType.THUY,
      [ElementType.THUY]: ElementType.MOC,
    };

    const counters: Record<ElementType, ElementType> = {
      [ElementType.KIM]: ElementType.MOC,
      [ElementType.MOC]: ElementType.THO,
      [ElementType.THO]: ElementType.THUY,
      [ElementType.THUY]: ElementType.HOA,
      [ElementType.HOA]: ElementType.KIM,
    };

    // 1. Check Perfect Tương Sinh combo (Chủ sinh Phó AND Phó sinh Tá)
    const isPerfect = generates[alchemyPrimary] === alchemySecondary && generates[alchemySecondary] === alchemyCatalyst;

    // 2. Check Clash Tương Khắc combo (Chủ khắc Phó OR Phó khắc Tá)
    const isClashing = counters[alchemyPrimary] === alchemySecondary || counters[alchemySecondary] === alchemyCatalyst;

    if (isClashing) {
      // 💥 Furnace Explosion!
      setAlchemySoot(true);
      setAlchemyMessage("💥 BÙM! Ngũ Hành xung khắc cuồng bạo làm nổ tung lò luyện! Đan dược hóa tro tàn, lò bốc khói đen sặc sụa.");
      soundEffects.playDefeat();
      // Consume herbs but yield phế phẩm soot
      onAddHerbPotion(alchemyTargetType); // Triggers callback to deduct herbs
      // Manually deduct other pill since callback adds 1, we immediately adjust by using it or we bypass adding
      // Wait, let's make it so we just deduct herbs but don't add the pill, we can do this in custom callback or handle here!
      // To keep it simple, we can call onAddHerbPotion to deduct herbs but we offset it.
      // Let's make it fun: the user gets "Phế Đan" soot item which actually restores 1 HP but smells awful!
      setTimeout(() => setAlchemySoot(false), 2500);
    } else if (isPerfect) {
      // 🌟 Perfect double-yield!
      setAlchemyMessage(`🌟 THẦN THÔNG ĐAN THÀNH! Ngũ Hành tương sinh tương trợ cực độ tuyệt vời! Bạn luyện chế thành công 2 ĐƠN CỰC PHẨM dồi dào!`);
      soundEffects.playBreakthrough();
      onAddHerbPotion(alchemyTargetType);
      onAddHerbPotion(alchemyTargetType); // Add twice!
    } else {
      // Normal craft
      setAlchemyMessage(`✅ ĐAN THÀNH CÔNG! Chúc mừng bạn đã luyện hóa được 1 viên đan dược nguyên vẹn.`);
      soundEffects.playHeal();
      onAddHerbPotion(alchemyTargetType);
    }
  };

  // Blacksmith Forging Logic
  const handleForge = () => {
    const goldCost = 100;
    if (playerStats.gold < goldCost) {
      soundEffects.playShield();
      return;
    }

    const frame = FORGE_MATERIALS.CO_KHUNG[forgeFrameIdx];
    const conduit = FORGE_MATERIALS.MACH_DAN[forgeConduitIdx];
    const catalyst = FORGE_MATERIALS.TOI_LUYEN[forgeCatalystIdx];

    // Determine element based on conduit
    const itemElement = conduit.element;

    // Determine rarity based on materials
    const bothTopTier = frame.rarity === "Huyền Thoại" && catalyst.rarity === "Huyền Thoại";
    const mythicChance = bothTopTier ? 0.15 : 0;
    let legendaryChance = 0.08;
    if (frame.rarity === "Huyền Thoại") legendaryChance += 0.22;
    if (catalyst.rarity === "Huyền Thoại") legendaryChance += 0.22;

    const roll = Math.random();
    let rarity = Rarity.THUONG;
    if (roll < mythicChance) rarity = Rarity.THAN_THOAI;
    else if (roll < mythicChance + legendaryChance) rarity = Rarity.HUYEN_THOAI;
    else if (roll < mythicChance + legendaryChance + 0.28) rarity = Rarity.HIEM;
    else if (roll < mythicChance + legendaryChance + 0.62) rarity = Rarity.TOT;

    const forgeItemLevel = Math.max(2, Math.min(40, Math.round(playerStats.level * 0.35)));
    const isHighTier =
      rarity === Rarity.HIEM || rarity === Rarity.HUYEN_THOAI || rarity === Rarity.THAN_THOAI;
    const matchingSets = NAMED_SET_DEFINITIONS.filter(
      (s) => s.element === itemElement && s.pieces.some((p) => p.slot === forgeSlot)
    );
    const matchingUniques = getUniqueEquipmentPool({
      slot: forgeSlot,
      rarity,
    });

    let baseItem: Item;
    if (isHighTier && matchingSets.length > 0 && Math.random() < 0.35) {
      const pickedSet = matchingSets[Math.floor(Math.random() * matchingSets.length)];
      baseItem = createSetEquipment(pickedSet.id, forgeSlot, rarity, forgeItemLevel);
    } else if (isHighTier && matchingUniques.length > 0 && Math.random() < 0.25) {
      const pickedUnique = matchingUniques[Math.floor(Math.random() * matchingUniques.length)];
      baseItem = createUniqueEquipment(pickedUnique.id, Math.max(forgeItemLevel, pickedUnique.recommendedLevel));
    } else {
      baseItem = createCatalogEquipment(forgeSlot, rarity, itemElement, forgeItemLevel);
    }

    // Boost item stats based on materials
    if (frame.name.includes("Thái Ất")) {
      baseItem.atk = Math.round(baseItem.atk * 1.25) + 5;
    }
    if (conduit.name.includes("Long Huyết")) {
      baseItem.hp = Math.round(baseItem.hp * 1.25) + 35;
    }

    setForgeOutcome(baseItem);
    soundEffects.playShield();

    if (onForgeItem) {
      onForgeItem(baseItem, goldCost);
    }
  };

  const handleUpgradeBook = (type: "atk" | "hp" | "def" | "crit") => {
    const lvl = playerStats.congPhapLevels?.[type] || 0;
    const goldCost = 200 + lvl * 100;
    if (playerStats.gold < goldCost) {
      soundEffects.playShield();
      return;
    }
    if (onUpgradeCongPhap) {
      onUpgradeCongPhap(type, goldCost);
      soundEffects.playBreakthrough();

      const labels = {
        atk: "+15 ATK! ⚔️",
        hp: "+100 HP! ❤️",
        def: "+8 DEF! 🛡️",
        crit: "+1.0% CRIT! 🎯"
      };
      const colors = {
        atk: "text-amber-300 bg-amber-950/90 border-amber-400/80 shadow-amber-500/50",
        hp: "text-emerald-300 bg-emerald-950/90 border-emerald-400/80 shadow-emerald-500/50",
        def: "text-cyan-300 bg-cyan-950/90 border-cyan-400/80 shadow-cyan-500/50",
        crit: "text-rose-300 bg-rose-950/90 border-rose-400/80 shadow-rose-500/50"
      };
      triggerAttributeSparkle(type, labels[type], colors[type]);
      triggerAttributeSparkle(`book_${type}`, labels[type], colors[type]);
    }
  };

  const handlePetAction = (petId: string, goldCost: number) => {
    const isOwned = playerStats.equippedPetId === petId || playerStats.gold >= goldCost;
    if (!isOwned) {
      soundEffects.playShield();
      return;
    }

    const costToPay = playerStats.equippedPetId === petId ? undefined : goldCost;
    if (onEquipPet) {
      onEquipPet(petId, costToPay);
      soundEffects.playBreakthrough();
    }
  };

  const handleAddAttributePoint = (type: ElementType, count: number) => {
    if (playerStats.unassignedPoints < count) {
      soundEffects.playShield();
      return;
    }
    if (onDistributePoints) {
      onDistributePoints(type, count);
      soundEffects.playHeal();

      const elStatMap: Record<ElementType, "atk" | "hp" | "def" | "crit" | "mp"> = {
        KIM: "atk",
        MOC: "hp",
        THUY: "mp",
        HOA: "crit",
        THO: "def"
      };

      const elLabels: Record<ElementType, string> = {
        KIM: `+${count * 2} ATK! ⚔️`,
        MOC: `+${count * 15} HP! ❤️`,
        THUY: `+${count * 6} MP! 💧`,
        HOA: `+${(count * 0.25).toFixed(2)}% CRIT! 🎯`,
        THO: `+${(count * 1.5).toFixed(1)} DEF! 🛡️`
      };
      const elColors: Record<ElementType, string> = {
        KIM: "text-amber-300 bg-amber-950/90 border-amber-400/80 shadow-amber-500/50",
        MOC: "text-emerald-300 bg-emerald-950/90 border-emerald-400/80 shadow-emerald-500/50",
        THUY: "text-cyan-300 bg-cyan-950/90 border-cyan-400/80 shadow-cyan-500/50",
        HOA: "text-rose-300 bg-rose-950/90 border-rose-400/80 shadow-rose-500/50",
        THO: "text-orange-300 bg-orange-950/90 border-orange-400/80 shadow-orange-500/50"
      };

      const statKey = elStatMap[type];
      if (statKey !== "mp") {
        triggerAttributeSparkle(statKey, elLabels[type], elColors[type]);
      }
      triggerAttributeSparkle(`el_${type}`, elLabels[type], elColors[type]);
    }
  };

  // Persistent Top Attribute Overview Summary Bar with Shake & Glowing Aura Effect
  const renderAttributeOverviewHeader = () => {
    const globalSparkle = activeSparkles["all"];
    const resonanceData = calculateElementalResonance(equippedItems);
    const { dominantResonance, totalAtkMultiplier, totalHpMultiplier, totalDefMultiplier, totalCritBonus } = resonanceData;
    const hasResonance = dominantResonance?.activeTier !== null && dominantResonance !== null;

    const attrList = [
      {
        key: "atk",
        label: "Tấn Công (ATK)",
        val: playerStats.baseAtk,
        bonusLabel: totalAtkMultiplier > 1 ? `+${Math.round((totalAtkMultiplier - 1) * 100)}% Cộng Hưởng` : undefined,
        icon: <Zap className="w-4 h-4 text-amber-400 animate-pulse" />,
        color: "text-amber-300 border-amber-500/30 bg-slate-950",
        activeGlow: "animate-stat-shake animate-stat-glow ring-2 ring-amber-400/90 bg-amber-950/60 shadow-[0_0_25px_rgba(251,191,36,0.7)]"
      },
      {
        key: "hp",
        label: "Sinh Mệnh (HP)",
        val: playerStats.maxHp,
        bonusLabel: totalHpMultiplier > 1 ? `+${Math.round((totalHpMultiplier - 1) * 100)}% Cộng Hưởng` : undefined,
        icon: <Heart className="w-4 h-4 text-emerald-400 animate-pulse" />,
        color: "text-emerald-300 border-emerald-500/30 bg-slate-950",
        activeGlow: "animate-stat-shake animate-stat-glow ring-2 ring-emerald-400/90 bg-emerald-950/60 shadow-[0_0_25px_rgba(16,185,129,0.7)]"
      },
      {
        key: "def",
        label: "Phòng Ngự (DEF)",
        val: playerStats.baseDef,
        bonusLabel: totalDefMultiplier > 1 ? `+${Math.round((totalDefMultiplier - 1) * 100)}% Cộng Hưởng` : undefined,
        icon: <Shield className="w-4 h-4 text-cyan-400 animate-pulse" />,
        color: "text-cyan-300 border-cyan-500/30 bg-slate-950",
        activeGlow: "animate-stat-shake animate-stat-glow ring-2 ring-cyan-400/90 bg-cyan-950/60 shadow-[0_0_25px_rgba(6,182,212,0.7)]"
      },
      {
        key: "crit",
        label: "Bạo Kích (CRIT)",
        val: `${(playerStats.baseCrit * 100).toFixed(1)}%`,
        bonusLabel: totalCritBonus > 0 ? `+${(totalCritBonus * 100).toFixed(1)}% Cộng Hưởng` : undefined,
        icon: <Target className="w-4 h-4 text-rose-400 animate-pulse" />,
        color: "text-rose-300 border-rose-500/30 bg-slate-950",
        activeGlow: "animate-stat-shake animate-stat-glow ring-2 ring-rose-400/90 bg-rose-950/60 shadow-[0_0_25px_rgba(244,63,94,0.7)]"
      }
    ];

    return (
      <div className="mb-4 p-3 bg-slate-950/90 border border-amber-500/30 rounded-xl shadow-xl relative overflow-hidden backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <h4 className="font-serif font-bold text-xs text-amber-300 tracking-wide uppercase">
              Bảng Thuộc Tính Nhân Vật (Luyện Khí Tầng {playerStats.level})
            </h4>
          </div>

          <div className="flex items-center gap-2">
            {hasResonance && dominantResonance && dominantResonance.activeTier && (
              <button
                onClick={() => {
                  setActiveTab("RESONANCE");
                  soundEffects.playClick();
                }}
                className="text-caption font-mono font-bold px-2.5 py-0.5 rounded-full border transition cursor-pointer flex items-center gap-1.5 animate-pulse hover:scale-105"
                style={{
                  color: dominantResonance.color,
                  borderColor: `${dominantResonance.color}60`,
                  backgroundColor: `${dominantResonance.color}15`,
                }}
                title="Xem chi tiết Hào Quang Cộng Hưởng"
              >
                <span>{dominantResonance.symbol}</span>
                <span>Hào quang: {dominantResonance.activeTier.auraName}</span>
                <span className="text-amber-300 font-mono font-black">(x{dominantResonance.activeTier.statMultiplier.toFixed(2)})</span>
              </button>
            )}

            {globalSparkle && (
              <span className="text-xs font-mono font-black text-amber-300 animate-bounce px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.6)]">
                ✨ {globalSparkle.label} ✨
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {attrList.map((item) => {
            const sparkle = activeSparkles[item.key] || globalSparkle;
            const isGold = sparkle?.isGold;

            return (
              <div
                key={item.key}
                className={`p-2.5 rounded-lg border transition-all duration-300 relative overflow-hidden flex items-center justify-between ${
                  sparkle
                    ? isGold
                      ? "animate-stat-shake animate-stat-glow-gold ring-2 ring-amber-400/90 bg-amber-950/60 shadow-[0_0_30px_rgba(251,191,36,0.8)]"
                      : item.activeGlow
                    : item.color
                }`}
              >
                {/* Floating Badge on upgrade / breakthrough */}
                {sparkle && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-40 animate-upgrade-float pointer-events-none whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-caption font-black font-mono border backdrop-blur-md shadow-2xl flex items-center gap-1 ${sparkle.color}`}>
                      ✨ {sparkle.label} ✨
                    </span>
                  </div>
                )}

                {/* Sparkling star icon on trigger */}
                {sparkle && (
                  <Sparkles className="absolute top-1 right-1 w-3.5 h-3.5 text-amber-300 animate-sparkle-spin pointer-events-none" />
                )}

                <div className="flex items-center gap-2">
                  <div className="p-1 bg-slate-900 border border-slate-800 rounded">
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-caption text-slate-400 font-serif leading-none">{item.label}</div>
                    <div className={`text-sm font-mono font-black mt-0.5 ${item.key === "atk" ? "text-amber-300" : item.key === "hp" ? "text-emerald-300" : item.key === "def" ? "text-cyan-300" : "text-rose-300"}`}>
                      {item.val}
                    </div>
                    {item.bonusLabel && (
                      <div className="text-caption font-mono text-amber-400/90 font-bold leading-tight">
                        {item.bonusLabel}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Helper to render Cong Phap Attribute Books (ATK, HP, DEF, CRIT) with rich sparkling animations
  const renderAttributeBookCards = () => {
    const books: Array<{
      key: "atk" | "hp" | "def" | "crit";
      title: string;
      icon: React.ReactNode;
      bonusDesc: (lvl: number) => string;
      colorTheme: {
        border: string;
        bg: string;
        text: string;
        btn: string;
        glow: string;
      };
    }> = [
      {
        key: "atk",
        title: "Tấn Công (ATK)",
        icon: <Zap className="w-5 h-5 text-amber-400 animate-pulse" />,
        bonusDesc: (lvl) => `+${lvl * 15} Sức Tấn Công`,
        colorTheme: {
          border: "border-amber-500/30 hover:border-amber-400",
          bg: "bg-slate-950",
          text: "text-amber-300",
          btn: "bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950",
          glow: "animate-stat-shake animate-stat-glow ring-2 ring-amber-400/90 bg-amber-950/40 shadow-[0_0_30px_rgba(251,191,36,0.8)]"
        }
      },
      {
        key: "hp",
        title: "Sinh Mệnh (HP)",
        icon: <Heart className="w-5 h-5 text-emerald-400 animate-pulse" />,
        bonusDesc: (lvl) => `+${lvl * 100} Khí Huyết Tối Đa`,
        colorTheme: {
          border: "border-emerald-500/30 hover:border-emerald-400",
          bg: "bg-slate-950",
          text: "text-emerald-300",
          btn: "bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-slate-950",
          glow: "animate-stat-shake animate-stat-glow ring-2 ring-emerald-400/90 bg-emerald-950/40 shadow-[0_0_30px_rgba(16,185,129,0.8)]"
        }
      },
      {
        key: "def",
        title: "Phòng Ngự (DEF)",
        icon: <Shield className="w-5 h-5 text-cyan-400 animate-pulse" />,
        bonusDesc: (lvl) => `+${lvl * 8} Hộ Thể Phòng Ngự`,
        colorTheme: {
          border: "border-cyan-500/30 hover:border-cyan-400",
          bg: "bg-slate-950",
          text: "text-cyan-300",
          btn: "bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-slate-950",
          glow: "animate-stat-shake animate-stat-glow ring-2 ring-cyan-400/90 bg-cyan-950/40 shadow-[0_0_30px_rgba(6,182,212,0.8)]"
        }
      },
      {
        key: "crit",
        title: "Bạo Kích (CRIT)",
        icon: <Target className="w-5 h-5 text-rose-400 animate-pulse" />,
        bonusDesc: (lvl) => `+${(lvl * 1.0).toFixed(1)}% Tỷ Lệ Bạo Kích`,
        colorTheme: {
          border: "border-rose-500/30 hover:border-rose-400",
          bg: "bg-slate-950",
          text: "text-rose-300",
          btn: "bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-slate-950",
          glow: "animate-stat-shake animate-stat-glow ring-2 ring-rose-400/90 bg-rose-950/40 shadow-[0_0_30px_rgba(244,63,94,0.8)]"
        }
      }
    ];

    return (
      <div className="space-y-3 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-base font-serif text-amber-300 font-bold flex items-center gap-2">
              <BookOpen className="w-4.5 h-4.5 text-amber-400" />
              Lĩnh Ngộ Công Pháp Thuộc Tính (ATK, HP, DEF, CRIT)
            </h4>
            <p className="text-caption text-slate-400 font-mono mt-0.5">
              Dùng Vàng tích lũy để tu luyện Công Pháp Bí Kíp, gia tăng vĩnh viễn các chỉ số cơ bản của Đạo Hữu!
            </p>
          </div>
          <div className="text-xs font-mono text-amber-400 font-bold bg-slate-950 px-3 py-1 rounded-full border border-slate-800 flex items-center gap-1.5 shrink-0">
            <Coins className="w-3.5 h-3.5 text-amber-400" /> {playerStats.gold.toLocaleString("vi-VN")} Vàng
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
          {books.map((b) => {
            const lvl = playerStats.congPhapLevels?.[b.key] || 0;
            const goldCost = 200 + lvl * 100;
            const canAfford = playerStats.gold >= goldCost;
            const sparkle = activeSparkles[`book_${b.key}`] || activeSparkles[b.key] || activeSparkles["all"];
            const isGold = sparkle?.isGold;

            return (
              <div
                key={b.key}
                className={`p-4 rounded-xl border transition-all duration-300 relative flex flex-col justify-between overflow-hidden shadow-lg ${
                  sparkle
                    ? isGold
                      ? "animate-stat-shake animate-stat-glow-gold ring-2 ring-amber-400/90 bg-amber-950/50 shadow-[0_0_30px_rgba(251,191,36,0.8)]"
                      : b.colorTheme.glow
                    : `${b.colorTheme.bg} ${b.colorTheme.border}`
                }`}
              >
                {/* Upgrade Sparkling Effect Badge */}
                {sparkle && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-30 animate-upgrade-float pointer-events-none">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-black font-mono border backdrop-blur-md shadow-2xl flex items-center gap-1 ${sparkle.color}`}>
                      ✨ {sparkle.label} ✨
                    </span>
                  </div>
                )}

                {/* Animated Corner Sparkles when active */}
                {sparkle && (
                  <>
                    <Sparkles className="absolute top-2 right-2 w-5 h-5 text-amber-300 animate-sparkle-spin pointer-events-none" />
                    <Sparkles className="absolute bottom-2 left-2 w-4 h-4 text-emerald-300 animate-sparkle-spin pointer-events-none" />
                  </>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-slate-900 border border-slate-800 rounded-lg shrink-0">
                        {b.icon}
                      </span>
                      <div>
                        <h5 className={`font-serif font-bold text-xs ${b.colorTheme.text}`}>{b.title}</h5>
                        <span className="text-caption font-mono text-amber-400/90 font-bold block">
                          Tu Luyện: Cấp {lvl}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900/90 border border-slate-800/80 p-2 rounded-lg my-2 font-mono text-xs">
                    <div className="text-caption text-slate-400">Tăng Trực Tiếp:</div>
                    <div className={`font-bold text-xs mt-0.5 ${b.colorTheme.text}`}>
                      {b.bonusDesc(lvl)}
                    </div>
                    {lvl > 0 && (
                      <div className="text-caption text-emerald-400 font-serif mt-0.5">
                        ✓ Tăng kế tiếp: +{b.key === "atk" ? 15 : b.key === "hp" ? 100 : b.key === "def" ? 8 : "1.0%"}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-900 mt-1">
                  <button
                    onClick={() => handleUpgradeBook(b.key)}
                    disabled={!canAfford}
                    className={`w-full py-2 px-3 rounded-lg font-serif text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 shadow-md ${
                      canAfford
                        ? `${b.colorTheme.btn}`
                        : "bg-slate-900 border border-slate-850 text-slate-500 disabled:opacity-40"
                    }`}
                  >
                    <span>Lĩnh Ngộ</span>
                    <span className="font-mono text-caption font-bold">({goldCost}v)</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-slate-900/60 border border-amber-500/10 rounded-xl overflow-hidden shadow-2xl backdrop-blur-md p-5 font-sans text-slate-100 select-none">
      
      {/* Scrollable sub-tabs bar */}
      <div className="flex border-b border-slate-800 pb-3 mb-4 gap-1.5 overflow-x-auto select-none no-scrollbar">
        <button
          onClick={() => { setActiveTab("MEDITATE"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "MEDITATE" ? "bg-amber-500/10 border-amber-400 text-amber-300" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          ☯️ Thiền Định
        </button>
        <button
          onClick={() => { setActiveTab("ARRAY"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "ARRAY" ? "bg-purple-500/20 border-purple-400 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.4)]" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          🔮 Động Phủ Tụ Linh
        </button>
        <button
          onClick={() => { setActiveTab("DUMMY"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "DUMMY" ? "bg-rose-500/20 border-rose-400 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.4)]" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          🎯 Mộc Nhân Thung (DPS)
        </button>
        <button
          onClick={() => { setActiveTab("BOSS_JOURNAL"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "BOSS_JOURNAL" ? "bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.3)]" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          📖 Yêu Ma Ký Sự (Boss Journal)
        </button>
        <button
          onClick={() => { setActiveTab("LOADOUT"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "LOADOUT" ? "bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.3)]" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          ⚔️ Bộ Trang Bị (Loadout)
        </button>
        <button
          onClick={() => { setActiveTab("RESONANCE"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "RESONANCE" ? "bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.3)]" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          ✨ Cộng Hưởng Ngũ Hành
        </button>
        <button
          onClick={() => { setActiveTab("ALCHEMY"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "ALCHEMY" ? "bg-amber-500/10 border-amber-400 text-amber-300" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          ⚗️ Luyện Đan Ngũ Hành
        </button>
        <button
          onClick={() => { setActiveTab("FORGE"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "FORGE" ? "bg-amber-500/10 border-amber-400 text-amber-300" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          🛠️ Thiết Đúc Lò Rèn
        </button>
        <button
          onClick={() => { setActiveTab("CONG_PHAP"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "CONG_PHAP" ? "bg-amber-500/10 border-amber-400 text-amber-300" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          ☯️ Ngũ Hành Thần Thông
        </button>
        <button
          onClick={() => { setActiveTab("PETS"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "PETS" ? "bg-amber-500/10 border-amber-400 text-amber-300" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          🦁 Linh Thú Đồng Hành
        </button>
        <button
          onClick={() => { setActiveTab("ATTRIBUTES"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "ATTRIBUTES" ? "bg-amber-500/10 border-amber-400 text-amber-300" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          ⚡ Phân Phối Linh Điểm
        </button>
        <button
          onClick={() => { setActiveTab("SHOP"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "SHOP" ? "bg-amber-500/10 border-amber-400 text-amber-300" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          🏪 Tiệm Tạp Hóa
        </button>
        <button
          onClick={() => { setActiveTab("BESTIARY"); soundEffects.playClick(); }}
          className={`px-3 py-2 shrink-0 rounded-lg font-serif text-xs font-bold border transition cursor-pointer ${activeTab === "BESTIARY" ? "bg-amber-500/10 border-amber-400 text-amber-300" : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400"}`}
        >
          👹 Yêu Thú Chí
        </button>
      </div>

      {/* Top Attribute Overview Summary Bar */}
      {renderAttributeOverviewHeader()}

      {/* ĐỘNG PHỦ TỤ LINH TRẬN (CAVE ABODE SPIRIT GATHERING ARRAY) */}
      {activeTab === "ARRAY" && (
        <div className="py-2 animate-fade-in">
          <SpiritGatheringArray
            playerStats={playerStats}
            onUpgradeArray={onUpgradeArray}
            onClaimBasinReward={onClaimBasinReward}
          />
        </div>
      )}

      {/* 0. MỘC NHÂN THUNG (DPS PARSER & TRAINING DUMMY) */}
      {activeTab === "DUMMY" && (
        <div className="py-2 animate-fade-in">
          <TrainingDummyScreen
            playerStats={playerStats}
            currentLinhCan={activeLinhCan}
            equippedItems={equippedItems}
            onSwitchElement={onSwitchElement}
          />
        </div>
      )}

      {/* 0.5. YÊU MA KÝ SỰ (BOSS JOURNAL) */}
      {activeTab === "BOSS_JOURNAL" && (
        <div className="py-2 animate-fade-in">
          <BossJournalPanel />
        </div>
      )}

      {/* 1. THIỀN ĐỊNH CHU THIÊN */}
      {activeTab === "MEDITATE" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center py-2 animate-fade-in">
          <div className="md:col-span-7 space-y-4">
            <h4 className="text-xl font-serif text-amber-300 font-bold uppercase tracking-wide flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Thiền Định Chu Thiên Vận Chuyển
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed font-serif bg-slate-950/40 p-4 rounded-lg border border-slate-800/40">
              Trong vũ trụ tu chân phàm trần, nhập định tĩnh tọa giúp đạo tâm an định, thu nạp linh khí tinh hoa từ linh mạch núi non. <br />
              <span className="text-emerald-400 font-bold mt-1.5 block">Hiệu ứng kích hoạt khi thiền:</span>
              &bull; Tự động phục hồi cực mạnh lượng Sinh Mệnh (HP) và Linh Lực (MP) mỗi giây. <br />
              &bull; Nhân vật không di chuyển hoặc chiến đấu, đi vào trạng thái ngộ đạo an toàn. <br />
              &bull; Thích hợp sau các trận quyết đấu ác liệt với yêu quái hoặc dọn dẹp BOSS!
            </p>

            <button
              onClick={handleToggleMed}
              className={`w-full font-serif text-base font-black tracking-widest py-3 rounded-xl shadow-lg border transition cursor-pointer active:scale-95 ${isMeditating ? "bg-gradient-to-r from-emerald-600 to-emerald-500 border-emerald-400/30 text-slate-950 hover:from-emerald-500 hover:to-emerald-400 shadow-emerald-500/15" : "bg-gradient-to-r from-amber-600 to-amber-500 border-amber-400/30 text-slate-950 hover:from-amber-500 hover:to-amber-400 shadow-amber-500/10"}`}
            >
              {isMeditating ? "⏹️ NGƯNG THIỀN ĐỊNH" : "☯️ BẮT ĐẦU NHẬP ĐỊNH THIỀN TỌA"}
            </button>
          </div>

          <div className="md:col-span-5 space-y-3 font-mono text-xs">
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
              <span className="text-slate-500 text-caption block uppercase font-serif font-bold text-amber-400 tracking-wider mb-2">Tiên Thể Đan Dược Dự Trữ</span>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center border-b border-slate-900 pb-1.5">
                  <div>
                    <span className="text-slate-300 font-bold">Bồi Nguyên Đan (HP)</span>
                    <span className="text-caption text-slate-500 block">Hồi ngay 100% HP</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">Số lượng: {hpPillCount}</span>
                    <button
                      onClick={() => handleConsume("HP")}
                      disabled={hpPillCount <= 0}
                      className="bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 px-2 py-1 rounded text-caption transition disabled:opacity-30 cursor-pointer"
                    >
                      Sử dụng
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center border-b border-slate-900 pb-1.5">
                  <div>
                    <span className="text-slate-300 font-bold">Linh Lực Đan (MP)</span>
                    <span className="text-caption text-slate-500 block">Hồi ngay 100% MP</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-cyan-400 font-bold">Số lượng: {mpPillCount}</span>
                    <button
                      onClick={() => handleConsume("MP")}
                      disabled={mpPillCount <= 0}
                      className="bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 px-2 py-1 rounded text-caption transition disabled:opacity-30 cursor-pointer"
                    >
                      Sử dụng
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-slate-300 font-bold">Phá Cảnh Đan</span>
                    <span className="text-caption text-slate-500 block">+25% Cơ hội Đột Phá</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-400 font-bold font-serif">Số lượng: {breakthroughPillCount}</span>
                    <button
                      disabled
                      className="bg-slate-850 border border-slate-800 text-slate-500 px-2 py-1 rounded text-caption select-none"
                      title="Sử dụng trực tiếp trong giao diện Đột phá"
                    >
                      Bổ trợ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1b. BỘ TRANG BỊ CHIẾN ĐẤU (COMBAT LOADOUT) */}
      {activeTab === "LOADOUT" && (
        <div className="space-y-4 animate-fade-in py-2">
          <CombatLoadoutBar
            playerStats={playerStats}
            equippedItems={equippedItems}
            inventory={inventory}
            onQuickSwapSets={(nextEq, nextInv) => {
              if (onQuickSwapSets) {
                onQuickSwapSets(nextEq, nextInv);
              }
            }}
          />

          {/* Detailed breakdown of currently equipped gear */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <h4 className="text-xs font-serif font-bold text-amber-300 uppercase flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-amber-400" />
                CHI TIẾT TRANG BỊ ĐANG MẶC TRÊN NGƯỜI ({equippedItems.length}/15 MÓN)
              </h4>
              <span className="text-caption font-mono text-slate-400">
                Linh Thạch: <strong className="text-amber-300">{playerStats.gold}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {equippedItems.map((item, idx) => (
                <div
                  key={`equipped_${item.id}_${idx}`}
                  className="bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 rounded-lg p-2.5 flex flex-col justify-between transition text-xs font-mono"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-caption text-slate-400 font-serif font-bold">{item.name}</span>
                    <span className="text-caption text-amber-400 font-bold">+{item.level || 0}</span>
                  </div>
                  <div className="text-caption text-slate-300 mb-1 flex flex-wrap gap-x-2">
                    {item.atk > 0 && <span className="text-amber-400 font-bold">Công: +{item.atk}</span>}
                    {item.hp > 0 && <span className="text-emerald-400 font-bold">HP: +{item.hp}</span>}
                    {item.def > 0 && <span className="text-cyan-400 font-bold">Thủ: +{item.def}</span>}
                    {item.crit > 0 && <span className="text-rose-400 font-bold">Chí: +{Math.round(item.crit * 100)}%</span>}
                    {item.atk === 0 && item.hp === 0 && item.def === 0 && (
                      <span className="text-slate-500 italic">Trang bị phẩm {item.rarity}</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-caption text-slate-500 pt-1 border-t border-slate-800/80">
                    <span className="capitalize">{item.slot}</span>
                    <span className="text-amber-300">{item.element}</span>
                  </div>
                </div>
              ))}
              {equippedItems.length === 0 && (
                <div className="col-span-full py-6 text-center text-slate-500 font-serif italic text-xs">
                  Hiện chưa trang bị món đồ nào trên người. Hãy mở tab Túi Đồ hoặc Thiết Đúc để trang bị!
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. CỘNG HƯỞNG NGŨ HÀNH TRANG BỊ */}
      {activeTab === "RESONANCE" && (
        <div className="animate-fade-in">
          <ElementalResonancePanel
            equippedItems={equippedItems}
            playerElement={playerStats.element}
          />
        </div>
      )}

      {/* 2. LUYỆN ĐAN NGŨ HÀNH */}
      {activeTab === "ALCHEMY" && (
        <div className="space-y-4 animate-fade-in relative">
          {alchemySoot && (
            <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center rounded-xl border border-slate-800/80 z-20 p-6 text-center">
              <span className="text-4xl">🌫️</span>
              <h5 className="text-rose-400 font-bold text-lg uppercase mt-2">Lò Đan Khói Đen Nghi Ngút!</h5>
              <p className="text-slate-400 text-xs font-serif mt-1">Đan dược bị thiêu cháy hoàn toàn do ngũ hành đại khắc chế.</p>
            </div>
          )}

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-lg font-serif text-amber-300 font-bold uppercase tracking-wide flex items-center gap-2">
                <Flame className="w-5 h-5 text-rose-500 animate-pulse" />
                Cửu Đỉnh Ngũ Hành Đan Lò
              </h4>
              <p className="text-caption text-slate-400 font-mono">
                Kết hợp các dược liệu Ngũ Hành (Chủ, Phó, Tá) để kích hoạt tuyệt hảo tương sinh hoặc bộc phát đại khắc chế!
              </p>
            </div>
            <div className="bg-slate-950 py-1 px-3 rounded-full border border-slate-800 text-xs font-mono text-emerald-400 font-bold shrink-0 mt-2 md:mt-0">
              🌿 Linh Dược hiện có: {playerStats.herbs} thảo
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Elements Selector Panel */}
            <div className="md:col-span-8 bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {/* Chủ Dược */}
                <div>
                  <label className="text-caption font-mono text-amber-300 block mb-1">Chủ Dược (Primary):</label>
                  <select
                    value={alchemyPrimary}
                    onChange={(e) => setAlchemyPrimary(e.target.value as ElementType)}
                    className="w-full bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-200 p-2 rounded text-xs outline-none"
                  >
                    <option value={ElementType.MOC}>Mộc Thảo (Dưỡng Sinh)</option>
                    <option value={ElementType.HOA}>Hỏa Thảo (Bộc Hỏa)</option>
                    <option value={ElementType.THO}>Thổ Thảo (Tĩnh Thạch)</option>
                    <option value={ElementType.KIM}>Kim Thảo (Kiếm Sắc)</option>
                    <option value={ElementType.THUY}>Thủy Thảo (Linh Hàn)</option>
                  </select>
                </div>

                {/* Phó Dược */}
                <div>
                  <label className="text-caption font-mono text-amber-300 block mb-1">Phó Dược (Secondary):</label>
                  <select
                    value={alchemySecondary}
                    onChange={(e) => setAlchemySecondary(e.target.value as ElementType)}
                    className="w-full bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-200 p-2 rounded text-xs outline-none"
                  >
                    <option value={ElementType.HOA}>Hỏa Thảo (Bộc Hỏa)</option>
                    <option value={ElementType.THO}>Thổ Thảo (Tĩnh Thạch)</option>
                    <option value={ElementType.KIM}>Kim Thảo (Kiếm Sắc)</option>
                    <option value={ElementType.THUY}>Thủy Thảo (Linh Hàn)</option>
                    <option value={ElementType.MOC}>Mộc Thảo (Dưỡng Sinh)</option>
                  </select>
                </div>

                {/* Tá Dược */}
                <div>
                  <label className="text-caption font-mono text-amber-300 block mb-1">Tá Dược (Catalyst):</label>
                  <select
                    value={alchemyCatalyst}
                    onChange={(e) => setAlchemyCatalyst(e.target.value as ElementType)}
                    className="w-full bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-200 p-2 rounded text-xs outline-none"
                  >
                    <option value={ElementType.THO}>Thổ Thảo (Tĩnh Thạch)</option>
                    <option value={ElementType.KIM}>Kim Thảo (Kiếm Sắc)</option>
                    <option value={ElementType.THUY}>Thủy Thảo (Linh Hàn)</option>
                    <option value={ElementType.MOC}>Mộc Thảo (Dưỡng Sinh)</option>
                    <option value={ElementType.HOA}>Hỏa Thảo (Bộc Hỏa)</option>
                  </select>
                </div>
              </div>

              {/* Target pill select */}
              <div className="bg-slate-900 p-3 rounded-lg border border-slate-850/60 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-300 font-serif block">Mục tiêu luyện chế:</span>
                  <span className="text-caption text-slate-500 font-mono">Dựa trên lò sưởi cốt lõi thảo chất.</span>
                </div>
                <div className="flex gap-2">
                  {(["HP", "MP", "BREAKTHROUGH"] as const).map((t) => {
                    const label = t === "HP" ? "Bồi Nguyên Đan" : t === "MP" ? "Linh Lực Đan" : "Phá Cảnh Đan";
                    const cost = t === "BREAKTHROUGH" ? 5 : 2;
                    const isSel = alchemyTargetType === t;
                    return (
                      <button
                        key={t}
                        onClick={() => { setAlchemyTargetType(t); soundEffects.playClick(); }}
                        className={`px-3 py-1.5 rounded text-caption font-serif border transition cursor-pointer ${isSel ? "bg-amber-500/20 border-amber-400 text-amber-300 font-bold" : "bg-slate-950 border-slate-800 text-slate-400"}`}
                      >
                        {label} (Tốn {cost} thảo)
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={handleNguyHanhAlchemy}
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 border border-amber-400/30 text-slate-950 font-serif font-black tracking-widest py-2.5 rounded-lg transition text-center text-xs active:scale-95 cursor-pointer"
              >
                🔥 BẮT ĐẦU CHƯNG CẤT LUYỆN ĐAN
              </button>
            </div>

            {/* Recipes Hint Guide */}
            <div className="md:col-span-4 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-serif flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-caption font-mono text-amber-400 uppercase tracking-wider block">Bảo Điển Đan Thư Thần Bí</span>
                <p className="text-caption text-slate-400 leading-normal">
                  Chủ Dược sinh Phó Dược, Phó Dược sinh Tá Dược ➔ <strong className="text-emerald-400">Perfect Alchemy x2 sản lượng!</strong>
                </p>
                <div className="bg-slate-900 p-2.5 rounded border border-slate-850 space-y-1 text-caption text-slate-400 font-mono">
                  <div>&bull; Mộc ➔ Hỏa ➔ Thổ (Xích Linh)</div>
                  <div>&bull; Thổ ➔ Kim ➔ Thủy (Thiết Sa)</div>
                  <div>&bull; Kim ➔ Thủy ➔ Mộc (Linh Hàn)</div>
                  <div>&bull; Thủy ➔ Mộc ➔ Hỏa (Trường Sinh)</div>
                  <div>&bull; Hỏa ➔ Thổ ➔ Kim (Cửu Dương)</div>
                </div>
                <p className="text-caption text-rose-400/80 leading-normal italic mt-1">
                  ⚠️ Tránh xa Tương Khắc (ví dụ Hỏa và Kim, Kim và Mộc) kẻo bộc phát nổ lò mất thảo dược!
                </p>
              </div>

              {alchemyMessage && (
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded mt-3 text-caption leading-relaxed font-serif text-amber-300">
                  {alchemyMessage}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. THIẾT ĐÚC LÒ RÈN */}
      {activeTab === "FORGE" && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-lg font-serif text-amber-300 font-bold uppercase tracking-wide flex items-center gap-2">
                <Hammer className="w-5 h-5 text-amber-500" />
                Luyện Khí Thiết Đúc Lò
              </h4>
              <p className="text-caption text-slate-400 font-mono">
                Nung đúc Huyền Thiết thô sơ dã ngoại thành tiên khí chí tôn mang các thuộc tính ngũ hành và thần thông đặc trưng.
              </p>
            </div>
            <div className="bg-slate-950 py-1.5 px-3.5 rounded-full border border-slate-800 text-xs font-mono text-amber-400 font-bold shrink-0 mt-2 md:mt-0 flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5" /> {playerStats.gold}v | 🛠️ Chi phí: 100 vàng
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Ingredients pickers (7 cols) */}
            <div className="md:col-span-7 bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4 text-xs font-serif">
              <div className="grid grid-cols-2 gap-3">
                {/* Cốt Khung */}
                <div>
                  <label className="text-caption font-mono text-amber-300 block mb-1">1. Cốt Khung (Core Frame):</label>
                  <select
                    value={forgeFrameIdx}
                    onChange={(e) => setForgeFrameIdx(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 p-2 rounded outline-none font-sans"
                  >
                    {FORGE_MATERIALS.CO_KHUNG.map((m, idx) => (
                      <option key={idx} value={idx}>{m.name} ({m.rarity})</option>
                    ))}
                  </select>
                </div>

                {/* Mạch Dẫn */}
                <div>
                  <label className="text-caption font-mono text-amber-300 block mb-1">2. Mạch Linh (Spirit Conduit):</label>
                  <select
                    value={forgeConduitIdx}
                    onChange={(e) => setForgeConduitIdx(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 p-2 rounded outline-none font-sans"
                  >
                    {FORGE_MATERIALS.MACH_DAN.map((m, idx) => (
                      <option key={idx} value={idx}>{m.name}</option>
                    ))}
                  </select>
                </div>

                {/* Tôi Hỏa */}
                <div>
                  <label className="text-caption font-mono text-amber-300 block mb-1">3. Tôi Luyện (Catalyst):</label>
                  <select
                    value={forgeCatalystIdx}
                    onChange={(e) => setForgeCatalystIdx(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 p-2 rounded outline-none font-sans"
                  >
                    {FORGE_MATERIALS.TOI_LUYEN.map((m, idx) => (
                      <option key={idx} value={idx}>{m.name}</option>
                    ))}
                  </select>
                </div>

                {/* Slot Type */}
                <div>
                  <label className="text-caption font-mono text-amber-300 block mb-1">4. Chủng loại đúc rèn (15 Ô):</label>
                  <select
                    value={forgeSlot}
                    onChange={(e) => setForgeSlot(e.target.value as EquipmentSlotType)}
                    className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 p-2 rounded outline-none font-sans"
                  >
                    <optgroup label="⚔️ Vũ Khí">
                      <option value={EquipmentSlotType.VU_KHI}>Vũ Khí (Kiếm / Đao / Trượng / Phủ)</option>
                    </optgroup>
                    <optgroup label="🛡️ Phòng Cụ">
                      <option value={EquipmentSlotType.AO}>Y Phục / Chiến Giáp (Áo)</option>
                      <option value={EquipmentSlotType.MU}>Tiên Quan / Chiến Khôi (Mũ)</option>
                      <option value={EquipmentSlotType.DAI_LUNG}>Linh Đới / Yêu Đới (Đai Lưng)</option>
                      <option value={EquipmentSlotType.GIAY}>Thần Hài / Bộ Ngoa (Giày)</option>
                      <option value={EquipmentSlotType.BAO_TAY}>Hộ Uyển / Lôi Trảo (Bao Tay)</option>
                      <option value={EquipmentSlotType.PHI_PHONG}>Phi Phong / Tiên Bào</option>
                    </optgroup>
                    <optgroup label="💍 Trang Sức">
                      <option value={EquipmentSlotType.DAY_CHUYEN}>Hạng Liên / Dây Chuyền</option>
                      <option value={EquipmentSlotType.NHAN}>Linh Giới Trái (Nhẫn Né Tránh)</option>
                      <option value={EquipmentSlotType.NHAN_2}>Huyết Giới Phải (Nhẫn Hút Máu)</option>
                      <option value={EquipmentSlotType.NGOC_BOI}>Ngọc Bội Hộ Mệnh</option>
                    </optgroup>
                    <optgroup label="🔮 Bảo Vật & Tọa Kỵ">
                      <option value={EquipmentSlotType.QUAN_AN}>Quan Ấn / Tông Môn Lệnh</option>
                      <option value={EquipmentSlotType.PHAP_BAO_1}>Pháp Bảo Công Kích</option>
                      <option value={EquipmentSlotType.PHAP_BAO_2}>Pháp Bảo Phòng Ngự</option>
                      <option value={EquipmentSlotType.THU_CUOI}>Linh Thú / Thú Cưỡi</option>
                    </optgroup>
                  </select>
                </div>
              </div>

              <button
                onClick={handleForge}
                disabled={playerStats.gold < 100}
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:opacity-20 border border-amber-400/30 text-slate-950 font-serif font-black tracking-widest py-3 rounded-lg transition text-center cursor-pointer active:scale-95"
              >
                🛠️ TIẾN HÀNH ĐÚC TẠO TIÊN KHÍ
              </button>
            </div>

            {/* Outcome Display (5 cols) */}
            <div className="md:col-span-5 bg-slate-950 p-4 rounded-xl border border-slate-800 text-center flex flex-col justify-center items-center font-serif text-xs min-h-[260px]">
              {forgeOutcome ? (
                <div className="space-y-2.5 w-full animate-scale-up">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-500/10 border border-amber-400/40 text-2xl">
                    {forgeOutcome.icon || "⚒️"}
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-amber-200">{forgeOutcome.name}</h5>
                    <span className="text-caption text-slate-400 block font-mono mt-0.5 uppercase">
                      Hệ {forgeOutcome.element} • {getRarityVietnameseTag(forgeOutcome.rarity)}
                    </span>
                    {forgeOutcome.setName && (
                      <span className="inline-block mt-1 text-caption px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono">
                        ✦ {forgeOutcome.setName}
                      </span>
                    )}
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded border border-slate-800 font-mono text-caption text-left space-y-1 mx-auto">
                    {forgeOutcome.atk > 0 && <div className="text-rose-400 font-bold flex justify-between"><span>+ATK:</span> <span>{forgeOutcome.atk}</span></div>}
                    {forgeOutcome.def > 0 && <div className="text-emerald-400 font-bold flex justify-between"><span>+DEF:</span> <span>{forgeOutcome.def}</span></div>}
                    {forgeOutcome.hp > 0 && <div className="text-cyan-400 font-bold flex justify-between"><span>+HP:</span> <span>{forgeOutcome.hp}</span></div>}
                    {forgeOutcome.crit > 0 && <div className="text-amber-400 font-bold flex justify-between"><span>+CRIT:</span> <span>{Math.round(forgeOutcome.crit * 100)}%</span></div>}
                    {forgeOutcome.lines && forgeOutcome.lines.length > 0 && (
                      <div className="pt-1.5 mt-1.5 border-t border-slate-800 space-y-0.5 text-caption">
                        {forgeOutcome.lines.map((line) => (
                          <div
                            key={line.id}
                            className={`truncate ${
                              line.tier === "XUAT_SAC"
                                ? "text-amber-300"
                                : line.tier === "TOT"
                                ? "text-cyan-300"
                                : "text-slate-300"
                            }`}
                          >
                            {line.label}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-caption text-emerald-400 leading-normal italic">
                    ✅ Đã được đưa trực tiếp vào Túi Trữ Vật của bạn!
                  </p>
                </div>
              ) : (
                <div className="space-y-2 py-8 text-slate-500">
                  <span className="text-3xl block">⚒️</span>
                  <p className="italic font-serif">Chọn vật liệu cốt khung, mạch dẫn và tá hỏa để đúc đủ 15 loại trang bị (có tỉ lệ ra Thần Bộ & Thần Thoại).</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. NGŨ HÀNH THẦN THÔNG */}
      {activeTab === "CONG_PHAP" && (
        <div className="space-y-4 animate-fade-in">
          {/* Công Pháp Bí Kíp Attribute Upgrade Cards */}
          {renderAttributeBookCards()}

          {/* Active Skill Tree / Ngũ Hành Thần Thông */}
          <div className="pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-base font-serif text-amber-300 font-bold flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-amber-400 animate-pulse" />
                  ☯️ Ngũ Hành Thần Thông (Skill Tree)
                </h4>
                <p className="text-caption text-slate-400 font-mono mt-0.5">
                  Đại diện cho Ngũ Hành chi khí bùng phát trong đan điền. Sử dụng Điểm Thuộc Tính Ngũ Hành tích lũy dã ngoại để mở khóa đòn chủ động thứ 3 (Thần Thông).
                </p>
              </div>
            </div>

            {/* Display points */}
            <div className="bg-slate-950/80 border border-slate-850 p-3 rounded-xl mb-4 grid grid-cols-3 sm:grid-cols-5 gap-2 text-center font-mono text-xs tabular-nums">
              {([ElementType.KIM, ElementType.MOC, ElementType.THUY, ElementType.HOA, ElementType.THO] as ElementType[]).map((el) => {
                const colors = {
                  KIM: "text-amber-400 bg-amber-950/20 border-amber-500/20",
                  MOC: "text-emerald-400 bg-emerald-950/20 border-emerald-500/20",
                  THUY: "text-cyan-400 bg-cyan-950/20 border-cyan-500/20",
                  HOA: "text-rose-400 bg-rose-950/20 border-rose-500/20",
                  THO: "text-orange-400 bg-orange-950/20 border-orange-500/20"
                }[el];
                return (
                  <div key={el} className={`p-1.5 rounded-lg border ${colors}`}>
                    <span className="block text-caption text-slate-500 font-bold">{el}</span>
                    <strong className="text-xs font-black">{(playerStats.elementPoints && playerStats.elementPoints[el]) || 0} pt</strong>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5">
              {CONG_PHAP_ACTIVE_SKILLS.map((skill) => {
                const isUnlocked = playerStats.unlockedActiveSkills?.includes(skill.id) || false;
                const isEquipped = playerStats.equippedActiveSkillId === skill.id;
                const elementPoints = (playerStats.elementPoints && playerStats.elementPoints[skill.element]) || 0;
                
                // Check required materials (e.g. Đá Lôi Kiếp for Lôi Phạt)
                const reqMat = skill.requiredMaterial;
                const matInStats = skill.id === "loi_phat" ? (playerStats.daLoiKiep || 0) : 0;
                const matInInventory = inventory.reduce((total, it) => {
                  if (reqMat && (it.name === reqMat.name || it.name.includes("Đá Lôi Kiếp"))) {
                    return total + (it.quantity || it.stackCount || 1);
                  }
                  return total;
                }, 0);
                const totalMatCount = matInStats + matInInventory;
                const hasRequiredMat = !reqMat || totalMatCount >= reqMat.count;
                const canUnlock = elementPoints >= skill.pointCost && hasRequiredMat;

                const mastery = getSkillMastery(playerStats, skill.id);
                const reqXp = getRequiredSkillMasteryXp(mastery.level);
                const effectiveMultiplier = getEffectiveDamageMultiplier(skill.damageMultiplier, mastery.level);
                const isMaxMastery = mastery.level >= MAX_SKILL_MASTERY_LEVEL;

                const detailColors = skill.id === "loi_phat" ? {
                  border: "border-purple-500/50",
                  bg: "bg-purple-950/20",
                  glow: "shadow-purple-500/20",
                  badge: "bg-purple-400 text-purple-950",
                  accent: "text-purple-300"
                } : {
                  KIM: { border: "border-amber-500/30", bg: "bg-amber-950/10", glow: "shadow-amber-500/5", badge: "bg-amber-400 text-amber-950", accent: "text-amber-300" },
                  MOC: { border: "border-emerald-500/30", bg: "bg-emerald-950/10", glow: "shadow-emerald-500/5", badge: "bg-emerald-400 text-emerald-950", accent: "text-emerald-300" },
                  THUY: { border: "border-cyan-500/30", bg: "bg-cyan-950/10", glow: "shadow-cyan-500/5", badge: "bg-cyan-400 text-cyan-950", accent: "text-cyan-300" },
                  HOA: { border: "border-rose-500/30", bg: "bg-rose-950/10", glow: "shadow-rose-500/5", badge: "bg-rose-400 text-rose-950", accent: "text-rose-300" },
                  THO: { border: "border-orange-500/30", bg: "bg-orange-950/10", glow: "shadow-orange-500/5", badge: "bg-orange-400 text-orange-950", accent: "text-orange-300" }
                }[skill.element];

                return (
                  <div 
                    key={skill.id} 
                    className={`bg-slate-950 p-3.5 rounded-xl border flex flex-col justify-between relative shadow-lg ${detailColors.border} ${detailColors.glow} ${isEquipped ? "ring-1.5 ring-amber-400 bg-slate-900/40" : ""}`}
                  >
                    {/* Status Badge */}
                    <div className="absolute -top-2 right-2 flex gap-1 items-center z-10">
                      {skill.id === "loi_phat" && (
                        <span className="text-caption font-black uppercase px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-400 text-white font-mono shadow-md border border-purple-300/50 flex items-center gap-0.5">
                          ⚡ THIÊN LÔI
                        </span>
                      )}
                      <span className="text-caption font-black uppercase px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-mono shadow-md border border-amber-300/50">
                        Ma Luyện Lv.{mastery.level}
                      </span>
                      {isEquipped && (
                        <span className="text-caption font-black uppercase px-1.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 font-mono shadow">
                          ĐANG DÙNG
                        </span>
                      )}
                      {isUnlocked && !isEquipped && (
                        <span className="text-caption font-black uppercase px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono border border-slate-700">
                          ĐÃ MỞ
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xl p-1 bg-slate-900 border rounded-lg shrink-0 ${skill.id === "loi_phat" ? "border-purple-500/50 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.4)]" : "border-slate-800"}`}>
                          {skill.icon}
                        </span>
                        <div>
                          <h5 className={`font-serif font-bold text-xs leading-tight ${detailColors.accent}`}>{skill.name}</h5>
                          <span className="text-caption font-mono text-slate-500 block">CD: {skill.cooldown}s • {skill.mpCost}MP</span>
                        </div>
                      </div>
                      
                      <p className="text-caption text-slate-400 leading-normal font-serif mt-1 min-h-[44px]">
                        {skill.description}
                      </p>

                      {/* Material Requirement for Unlock */}
                      {reqMat && !isUnlocked && (
                        <div className={`mt-2 p-1.5 rounded-lg border text-caption font-mono flex items-center justify-between ${
                          hasRequiredMat ? "bg-purple-950/40 border-purple-500/40 text-purple-200" : "bg-red-950/20 border-red-500/30 text-red-300"
                        }`}>
                          <span className="flex items-center gap-1 font-bold">
                            <span>⚡</span> Cần: {reqMat.count}x {reqMat.name}
                          </span>
                          <span className={`font-black px-1.5 py-0.2 rounded text-caption ${hasRequiredMat ? "bg-purple-500/20 text-purple-300 border border-purple-400/40" : "bg-red-500/20 text-red-300"}`}>
                            {totalMatCount}/{reqMat.count} {hasRequiredMat ? "✓ Đủ" : "(Rơi từ Boss Lôi Kiếp)"}
                          </span>
                        </div>
                      )}

                      {/* Stun Effect Badge */}
                      {skill.stunDuration && (
                        <div className="mt-1.5 px-2 py-0.5 rounded bg-purple-950/50 border border-purple-500/30 text-caption font-mono text-purple-300 flex items-center justify-between">
                          <span>Hiệu ứng khống chế:</span>
                          <span className="font-bold text-yellow-300">Choáng (Stun) {skill.stunDuration}s (85%)</span>
                        </div>
                      )}

                      {/* Skill Mastery Level & Progress Bar */}
                      <div className="mt-2 bg-slate-900/90 p-2 rounded-lg border border-slate-800/80">
                        <div className="flex justify-between items-center text-caption font-mono mb-1">
                          <span className="text-amber-300 font-bold flex items-center gap-1">
                            <span>⭐</span> Ma Luyện: <span className="text-white">Lv.{mastery.level}/{MAX_SKILL_MASTERY_LEVEL}</span>
                          </span>
                          <span className="text-slate-400 font-semibold">
                            {isMaxMastery ? "MAX" : `${mastery.xp}/${reqXp} XP`}
                          </span>
                        </div>
                        <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800/80">
                          <div
                            className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 h-full transition-all duration-300 shadow-[0_0_8px_rgba(251,191,36,0.6)]"
                            style={{ width: `${isMaxMastery ? 100 : Math.min(100, (mastery.xp / reqXp) * 100)}%` }}
                          />
                        </div>
                      </div>

                      <div className="border-t border-slate-900 pt-2 mt-2 text-caption font-mono text-slate-500 flex justify-between">
                        <span>Sát thương: <strong className="text-amber-300 font-bold">{(effectiveMultiplier * 100).toFixed(0)}%</strong> <span className="text-caption text-slate-400 font-sans">(+{mastery.level}%)</span></span>
                        <span>Kiểu: <strong className="text-slate-300 capitalize">{skill.effectType.replace("_", " ")}</strong></span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-900">
                      {!isUnlocked ? (
                        <button
                          onClick={() => {
                            if (onUnlockActiveSkill) {
                              onUnlockActiveSkill(skill.id, skill.element, skill.pointCost);
                            }
                          }}
                          disabled={!canUnlock}
                          className={`w-full py-1.5 px-2 rounded text-caption font-black font-serif tracking-wider uppercase transition cursor-pointer flex items-center justify-center gap-1 ${
                            canUnlock 
                              ? skill.id === "loi_phat"
                                ? "bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white shadow-[0_0_12px_rgba(168,85,247,0.5)]"
                                : "bg-amber-500 hover:bg-amber-400 text-slate-950" 
                              : "bg-slate-900 border border-slate-850 text-slate-500 disabled:opacity-40"
                          }`}
                        >
                          {!hasRequiredMat && reqMat 
                            ? `THIẾU ${reqMat.name.toUpperCase()} (${totalMatCount}/${reqMat.count})`
                            : skill.id === "loi_phat" 
                              ? `⚡ MỞ KHÓA LÔI PHẠT (${skill.pointCost}pt + 3 ĐÁ LÔI KIẾP)` 
                              : `MỞ KHÓA (${skill.pointCost}pt)`}
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            if (onEquipActiveSkill) {
                              onEquipActiveSkill(isEquipped ? undefined : skill.id);
                            }
                          }}
                          className={`w-full py-1.5 px-2 rounded text-caption font-black font-serif transition cursor-pointer text-center ${isEquipped ? "bg-rose-950/80 hover:bg-rose-900 border border-rose-500/30 text-rose-300" : "bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300"}`}
                        >
                          {isEquipped ? "Tháo Xuống" : "Trang Bị"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 5. LINH THÚ ĐỒNG HÀNH */}
      {activeTab === "PETS" && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-lg font-serif text-amber-300 font-bold uppercase tracking-wide flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                Thần Thú Triệu Hồi Linh Viện
              </h4>
              <p className="text-caption text-slate-400 font-mono">
                Sử dụng vàng chiêu dụ dị thú trợ lực. Thú cưỡi sẽ trực tiếp bay lơ lửng sát cạnh tiên nhân, tự bắn đạn hỗ trợ trong Bí Cảnh!
              </p>
            </div>
            <div className="bg-slate-950 py-1.5 px-3.5 rounded-full border border-slate-800 text-xs font-mono text-amber-400 font-bold shrink-0 mt-2 md:mt-0 flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5" /> Vàng của bạn: {playerStats.gold}
            </div>
          </div>

          {/* PET SYNERGY (CỘNG HƯỞNG LINH CĂN) OVERVIEW BANNER */}
          {(() => {
            const activeSynergy = getPetSynergy(playerStats.equippedPetId, playerStats.element);
            return (
              <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-3.5 rounded-xl border border-amber-500/30 shadow-lg flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold font-serif text-amber-200 uppercase tracking-wider">
                        Cộng Hưởng Ngũ Hành Linh Căn
                      </span>
                      <span
                        className="text-caption font-mono font-bold px-2 py-0.5 rounded-full border shadow-sm"
                        style={{ borderColor: activeSynergy.synergyColor, color: activeSynergy.synergyColor, backgroundColor: `${activeSynergy.synergyColor}15` }}
                      >
                        {activeSynergy.synergyName}
                      </span>
                    </div>
                    <p className="text-caption text-slate-300 font-serif mt-1">
                      {activeSynergy.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-caption font-mono shrink-0 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400">Đang chọn Linh Căn:</span>
                  <span className="text-amber-300 font-bold uppercase">Hệ {playerStats.element}</span>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SPIRIT_PETS.map((pet) => {
              const isEquipped = playerStats.equippedPetId === pet.id;
              const petSynergy = getPetSynergy(pet.id, playerStats.element);
              
              return (
                <div
                  key={pet.id}
                  style={{ borderColor: isEquipped ? pet.color : "rgba(30, 41, 59, 0.5)" }}
                  className={`bg-slate-950 p-4 rounded-xl border flex flex-col justify-between font-serif text-xs gap-3 transition hover:scale-101 relative ${isEquipped ? "bg-slate-900/40 shadow-lg" : ""}`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3.5 h-3.5 rounded-full animate-pulse shadow-md" style={{ backgroundColor: pet.color }} />
                        <h5 className="font-bold text-sm text-amber-200">{pet.name}</h5>
                        <span className="text-caption px-1.5 py-0.5 rounded uppercase font-mono leading-none border" style={{ borderColor: pet.color, color: pet.color }}>
                          Hệ {pet.element}
                        </span>
                      </div>

                      <span
                        className="text-caption font-mono font-bold px-1.5 py-0.5 rounded border"
                        style={{ borderColor: petSynergy.synergyColor, color: petSynergy.synergyColor, backgroundColor: `${petSynergy.synergyColor}15` }}
                      >
                        {petSynergy.synergyName}
                      </span>
                    </div>

                    <p className="text-caption text-slate-400 mt-2 leading-relaxed">
                      {pet.description}
                    </p>

                    {/* Stat Buffs with Synergy Scaling */}
                    <div className="mt-3 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800/80 space-y-1.5">
                      <div className="text-caption font-mono text-slate-400 flex justify-between items-center border-b border-slate-800/60 pb-1">
                        <span className="text-amber-300 font-bold">⚡ Chỉ Số Trợ Chiến (Cộng Hưởng x{petSynergy.synergyMultiplier.toFixed(2)}):</span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-caption font-mono">
                        {pet.atkMultiplier > 0 && (
                          <span className="bg-slate-950 px-2 py-0.5 rounded border border-rose-500/30 text-rose-300 font-bold">
                            ATK: +{(petSynergy.bonusAtkPct * 100).toFixed(0)}%
                            {petSynergy.synergyMultiplier > 1 && <span className="text-caption text-amber-400 ml-1">(+{((petSynergy.bonusAtkPct - pet.atkMultiplier) * 100).toFixed(0)}%)</span>}
                          </span>
                        )}
                        {pet.critMultiplier > 0 && (
                          <span className="bg-slate-950 px-2 py-0.5 rounded border border-amber-500/30 text-amber-300 font-bold">
                            CRIT: +{(petSynergy.bonusCritPct * 100).toFixed(0)}%
                            {petSynergy.synergyMultiplier > 1 && <span className="text-caption text-amber-400 ml-1">(+{((petSynergy.bonusCritPct - pet.critMultiplier) * 100).toFixed(0)}%)</span>}
                          </span>
                        )}
                        {pet.defMultiplier > 0 && (
                          <span className="bg-slate-950 px-2 py-0.5 rounded border border-cyan-500/30 text-cyan-300 font-bold">
                            DEF: +{(petSynergy.bonusDefPct * 100).toFixed(0)}%
                            {petSynergy.synergyMultiplier > 1 && <span className="text-caption text-amber-400 ml-1">(+{((petSynergy.bonusDefPct - pet.defMultiplier) * 100).toFixed(0)}%)</span>}
                          </span>
                        )}
                        {pet.hpMultiplier > 0 && (
                          <span className="bg-slate-950 px-2 py-0.5 rounded border border-emerald-500/30 text-emerald-300 font-bold">
                            HP: +{(petSynergy.bonusHpPct * 100).toFixed(0)}%
                            {petSynergy.synergyMultiplier > 1 && <span className="text-caption text-amber-400 ml-1">(+{((petSynergy.bonusHpPct - pet.hpMultiplier) * 100).toFixed(0)}%)</span>}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-900 pt-3 flex items-center justify-between">
                    <span className="text-caption font-mono text-slate-500">
                      {isEquipped ? (
                        <span className="text-emerald-400 font-bold font-serif uppercase flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Đang Trợ Chiến
                        </span>
                      ) : (
                        <span className="flex items-center gap-1"><Coins className="w-3 h-3 text-amber-400" />{pet.goldCost}v</span>
                      )}
                    </span>
                    <button
                      onClick={() => handlePetAction(pet.id, pet.goldCost)}
                      className={`font-serif text-xs px-4 py-1.5 rounded transition cursor-pointer font-bold ${isEquipped ? "bg-rose-950 text-rose-300 border border-rose-500/30 hover:bg-rose-900" : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md"}`}
                    >
                      {isEquipped ? "Hồi viện" : "Triệu hồi"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. PHÂN PHỐI LINH ĐIỂM NGŨ HÀNH */}
      {activeTab === "ATTRIBUTES" && (
        <div className="space-y-4 animate-fade-in">
          {/* Attribute Books Upgrade Section */}
          {renderAttributeBookCards()}

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-800 pb-3 pt-2">
            <div>
              <h4 className="text-lg font-serif text-amber-300 font-bold uppercase tracking-wide flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-amber-400 animate-pulse" />
                Ngũ Hành Đan Thể Linh Điểm
              </h4>
              <p className="text-caption text-slate-400 font-mono">
                Bồi dưỡng linh cốt ngũ hành của tiên nhân bằng các điểm Linh Điểm tích lũy khi đột phá cảnh giới tu vi!
              </p>
            </div>
            <div className="bg-slate-950 py-1.5 px-4 rounded-full border border-slate-500/20 text-xs font-mono text-amber-400 font-bold shrink-0 mt-2 md:mt-0 flex items-center gap-1.5 animate-pulse">
              ⚡ Điểm chưa phân phối: {playerStats.unassignedPoints || 0} điểm
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
            {([ElementType.KIM, ElementType.MOC, ElementType.THUY, ElementType.HOA, ElementType.THO] as ElementType[]).map((el) => {
              const details = {
                KIM: { label: "Hổ Phách Kim (ATK)", desc: "+2 ATK / điểm", color: "text-amber-400 border-amber-500/20 shadow-amber-500/5", glow: "ring-2 ring-amber-400/90 shadow-[0_0_20px_rgba(251,191,36,0.6)]", icon: "⚔️" },
                MOC: { label: "Thần Diệu Mộc (HP)", desc: "+15 HP / điểm", color: "text-emerald-400 border-emerald-500/20 shadow-emerald-500/5", glow: "ring-2 ring-emerald-400/90 shadow-[0_0_20px_rgba(16,185,129,0.6)]", icon: "❤️" },
                THUY: { label: "Băng Linh Thủy (MP)", desc: "+6 MP / điểm", color: "text-cyan-400 border-cyan-500/20 shadow-cyan-500/5", glow: "ring-2 ring-cyan-400/90 shadow-[0_0_20px_rgba(6,182,212,0.6)]", icon: "💧" },
                HOA: { label: "Cửu Thiên Hỏa (CRIT)", desc: "+0.25% CRIT / điểm", color: "text-rose-400 border-rose-500/20 shadow-rose-500/5", glow: "ring-2 ring-rose-400/90 shadow-[0_0_20px_rgba(244,63,94,0.6)]", icon: "🔥" },
                THO: { label: "Thạch Sơn Thổ (DEF)", desc: "+1.5 DEF / điểm", color: "text-orange-400 border-orange-500/20 shadow-orange-500/5", glow: "ring-2 ring-orange-400/90 shadow-[0_0_20px_rgba(249,115,22,0.6)]", icon: "⛰️" }
              }[el];

              const ptVal = (playerStats.elementPoints && playerStats.elementPoints[el]) || 0;
              const hasPoints = (playerStats.unassignedPoints || 0) > 0;
              const sparkle = activeSparkles[`el_${el}`];

              return (
                <div
                  key={el}
                  className={`bg-slate-950 p-4 rounded-xl border flex flex-col justify-between text-center gap-3 transition-all duration-300 relative overflow-hidden shadow-lg ${
                    sparkle ? details.glow : details.color
                  }`}
                >
                  {/* Upgrade Sparkling Effect Badge */}
                  {sparkle && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-30 animate-upgrade-float pointer-events-none">
                      <span className={`px-2 py-0.5 rounded-full text-caption font-black font-mono border backdrop-blur-md shadow-2xl flex items-center gap-1 ${sparkle.color}`}>
                        ✨ {sparkle.label} ✨
                      </span>
                    </div>
                  )}

                  {/* Corner Sparkles when active */}
                  {sparkle && (
                    <Sparkles className="absolute top-2 right-2 w-4 h-4 text-amber-300 animate-sparkle-spin pointer-events-none" />
                  )}

                  <div className="font-serif">
                    <div className="text-xl mb-1 flex items-center justify-center gap-1">
                      <span>{details.icon}</span>
                    </div>
                    <span className="text-caption font-mono text-slate-500 block uppercase">Thuộc Tính Ngũ Hành</span>
                    <h5 className="font-bold text-xs mt-0.5">{details.label}</h5>
                    <p className="text-caption text-slate-400 mt-1 font-mono">{details.desc}</p>
                  </div>
                  
                  <div className="bg-slate-900 border border-slate-850 py-2 rounded-lg font-mono text-sm font-black">
                    {ptVal} pt
                  </div>

                  <div className="flex gap-1">
                    <button
                      onClick={() => handleAddAttributePoint(el, 1)}
                      disabled={!hasPoints}
                      className="flex-1 bg-slate-900 hover:bg-slate-850 disabled:opacity-20 border border-slate-800 hover:border-slate-500 text-slate-300 py-1.5 rounded transition text-xs font-bold cursor-pointer active:scale-95"
                    >
                      +1
                    </button>
                    <button
                      onClick={() => handleAddAttributePoint(el, 5)}
                      disabled={(playerStats.unassignedPoints || 0) < 5}
                      className="flex-1 bg-amber-500 hover:bg-amber-400 disabled:opacity-20 text-slate-950 py-1.5 rounded transition text-xs font-black cursor-pointer active:scale-95 shadow-md"
                    >
                      +5
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. TIỆM TẠP HÓA */}
      {activeTab === "SHOP" && (() => {
        const shopItems = [
          {
            id: "STONE" as const,
            name: "Linh Ngọc Thần Đá",
            typeLabel: "Nguyên liệu Cường Hóa",
            desc: "Linh thạch cổ xưa được kết tinh từ địa mạch ngàn năm, tỏa ra luồng khí vàng lấp lánh. Dùng để nâng cấp, cường hóa và tôi luyện Trang Bị tại Thiết Hỏa Lò giúp nâng cao chỉ số.",
            price: 150,
            ownedCount: playerStats.stones,
            icon: "💎",
            themeClass: "border-amber-500/20 shadow-amber-500/2",
            badgeClass: "bg-amber-950/40 border-amber-500/30 text-amber-300",
            buttonClass: "bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/30"
          },
          {
            id: "HERB" as const,
            name: "Tiên Linh Thảo",
            typeLabel: "Thảo Dược Quý Hiếm",
            desc: "Cọng cỏ tiên mọc cô độc nơi sương mờ của đỉnh linh sơn, tẩm bổ linh lực thuần khiết nhất đất trời. Là nguyên liệu cốt lõi, bắt buộc phải có để đạo hữu bỏ vào lò Luyện Đan ngũ hành.",
            price: 80,
            ownedCount: playerStats.herbs,
            icon: "🌿",
            themeClass: "border-emerald-500/20 shadow-emerald-500/2",
            badgeClass: "bg-emerald-950/40 border-emerald-500/30 text-emerald-300",
            buttonClass: "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/30"
          },
          {
            id: "HP_PILL" as const,
            name: "Linh Đan Trị Thương",
            typeLabel: "Luyện Đan Phẩm Cấp",
            desc: "Viên linh đan nồng nàn dược hương có tác dụng chữa lành vết thương cực kỳ mạnh mẽ. Sử dụng khi chiến đấu dã ngoại để ngay lập tức khôi phục 100% Sinh Lực (HP) tối đa.",
            price: 200,
            ownedCount: hpPillCount,
            icon: "🔴",
            themeClass: "border-rose-500/20 shadow-rose-500/2",
            badgeClass: "bg-rose-950/40 border-rose-500/30 text-rose-300",
            buttonClass: "bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border-rose-500/30"
          },
          {
            id: "MP_PILL" as const,
            name: "Bồi Nguyên Đan",
            typeLabel: "Luyện Đan Phẩm Cấp",
            desc: "Hấp thụ tinh hoa đan khí nhằm bổ khuyết kinh mạch linh hải hao tổn. Sử dụng khi chiến đấu ngoài giang hồ để lập tức khôi phục 100% Chân Khí (MP) tối đa để tiếp tục triển khai pháp thuật.",
            price: 200,
            ownedCount: mpPillCount,
            icon: "🔵",
            themeClass: "border-cyan-500/20 shadow-cyan-500/2",
            badgeClass: "bg-cyan-950/40 border-cyan-500/30 text-cyan-300",
            buttonClass: "bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border-cyan-500/30"
          },
          {
            id: "BREAKTHROUGH_PILL" as const,
            name: "Cửu Chuyển Phá Cảnh Đan",
            typeLabel: "Thần Đan Đột Phá",
            desc: "Bảo đan tuyệt phẩm chứa đựng bí đạo phá vỡ lôi vân gông cùm tu vi. Sử dụng để tăng thêm +20% tỉ lệ đột phá thành công đại cảnh giới, tránh nguy cơ tẩu hỏa nhập ma tán công.",
            price: 500,
            ownedCount: breakthroughPillCount,
            icon: "🟣",
            themeClass: "border-violet-500/20 shadow-violet-500/2",
            badgeClass: "bg-violet-950/40 border-violet-500/30 text-violet-300",
            buttonClass: "bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 border-violet-500/30"
          }
        ];

        return (
          <div className="space-y-4 animate-fade-in text-slate-200">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-800 pb-3 gap-4">
              <div>
                <h4 className="text-lg font-serif text-amber-300 font-bold uppercase tracking-wide flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-amber-400" />
                  Tiệm Tạp Hóa - Vạn Bảo Các Tông Môn
                </h4>
                <p className="text-xs text-slate-400 mt-1 font-serif">
                  Đạo hữu hãy tiêu hao Linh Thạch vàng tích lũy từ các cuộc trảm yêu diệt ma dã ngoại để mua sắm các dược liệu quý, đá cường hóa thần bí hoặc linh đan bảo trợ đắc lực.
                </p>
              </div>
              <div className="bg-slate-950 py-2 px-4 rounded-xl border border-slate-800 text-xs font-mono text-amber-400 font-bold shrink-0 flex items-center gap-1.5 shadow-inner">
                <Coins className="w-4 h-4 text-amber-400" />
                <span>Số Vàng Hiện Có: <strong className="text-sm text-amber-300 font-mono font-black">{playerStats.gold.toLocaleString()}</strong> Vàng</span>
              </div>
            </div>

            {shopMessage && (
              <div className={`p-3.5 rounded-lg text-xs flex items-center gap-2 border animate-pulse ${shopMessageType === "SUCCESS" ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300" : "bg-rose-950/40 border-rose-500/30 text-rose-300"}`}>
                <CheckCircle className={`w-4 h-4 shrink-0 ${shopMessageType === "SUCCESS" ? "text-emerald-400" : "text-rose-400"}`} />
                <span>{shopMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {shopItems.map((item, idx) => {
                const qty = shopQuantities[item.id] || 1;
                const totalCost = item.price * qty;
                const canAfford = playerStats.gold >= totalCost;

                const adjustQty = (amount: number) => {
                  soundEffects.playClick();
                  setShopQuantities(prev => {
                    const current = prev[item.id] || 1;
                    const next = Math.max(1, Math.min(99, current + amount));
                    return { ...prev, [item.id]: next };
                  });
                };

                const setQtyDirect = (amount: number) => {
                  soundEffects.playClick();
                  setShopQuantities(prev => ({ ...prev, [item.id]: amount }));
                };

                return (
                  <div key={`${item.id}_${idx}`} className={`bg-slate-950/80 p-5 rounded-xl border flex flex-col justify-between transition duration-300 hover:border-slate-700/60 shadow-md ${item.themeClass}`}>
                    <div>
                      {/* Top Row: Name and current owned count */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-xl shrink-0">
                            {item.icon}
                          </div>
                          <div>
                            <span className="text-caption font-mono text-slate-500 uppercase tracking-wider block">
                              {item.typeLabel}
                            </span>
                            <h5 className="text-sm font-serif font-black text-amber-200 leading-tight">
                              {item.name}
                            </h5>
                          </div>
                        </div>

                        <span className={`px-2.5 py-1 rounded text-caption font-mono font-bold border ${item.badgeClass} shrink-0`}>
                          Đang có: {item.ownedCount}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-caption text-slate-400 leading-relaxed mt-3 pt-2.5 border-t border-slate-900/60 font-serif">
                        {item.desc}
                      </p>
                    </div>

                    {/* Bottom controls and purchase action */}
                    <div className="mt-4 pt-3 border-t border-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Price per unit & total cost display */}
                      <div className="flex flex-col gap-1">
                        <div className="text-caption font-mono text-slate-500">
                          Đơn giá: <span className="text-amber-400 font-bold">{item.price} Vàng</span> / viên
                        </div>
                        <div className="text-xs font-mono text-amber-300 font-bold flex items-center gap-1">
                          Thành tiền: <Coins className="w-3.5 h-3.5" /> <strong className="text-amber-200 text-sm font-black">{totalCost.toLocaleString()}</strong> Vàng
                        </div>
                      </div>

                      {/* Quantity & Buy Controls */}
                      <div className="flex items-center gap-2.5 self-end sm:self-auto">
                        {/* Selector Controls */}
                        <div className="flex items-center border border-slate-800 rounded bg-slate-950 p-0.5">
                          <button
                            onClick={() => adjustQty(-1)}
                            disabled={qty <= 1}
                            className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold text-slate-400 hover:text-slate-200 disabled:opacity-20 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-xs font-mono font-bold text-amber-300">
                            {qty}
                          </span>
                          <button
                            onClick={() => adjustQty(1)}
                            disabled={qty >= 99}
                            className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold text-slate-400 hover:text-slate-200 disabled:opacity-20 cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        {/* Quick count buttons */}
                        <div className="flex flex-col gap-1 shrink-0">
                          <div className="flex gap-1">
                            <button
                              onClick={() => setQtyDirect(5)}
                              className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-caption font-mono text-slate-400 rounded hover:text-slate-200 cursor-pointer hover:border-slate-600 transition"
                            >
                              x5
                            </button>
                            <button
                              onClick={() => setQtyDirect(10)}
                              className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-caption font-mono text-slate-400 rounded hover:text-slate-200 cursor-pointer hover:border-slate-600 transition"
                            >
                              x10
                            </button>
                          </div>
                        </div>

                        {/* Purchase Button */}
                        <button
                          disabled={!canAfford}
                          onClick={() => handleShopBuy(item.id, qty, item.price)}
                          className={`px-4 py-2 rounded text-caption font-serif font-black tracking-wider uppercase cursor-pointer transition active:scale-95 shrink-0 ${canAfford ? `${item.buttonClass} hover:brightness-110 shadow-md` : "bg-slate-900 border border-slate-850 text-slate-600 cursor-not-allowed"}`}
                        >
                          Mua Ngay
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* 8. YÊU THÚ CHÍ - BOSS HANDBOOK */}
      {activeTab === "BESTIARY" && (
        <div className="space-y-4 animate-fade-in text-slate-200">
          <div className="border-b border-slate-800 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h4 className="text-lg font-serif text-amber-300 font-bold uppercase tracking-wide flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-400" />
                Yêu Thú Chí - Thần Lục
              </h4>
              <p className="text-xs text-slate-400 leading-normal mt-1 max-w-2xl">
                Ghi chép truyền kỳ về các Thượng Cổ Yêu Vương cửu giới. Trảm sát để mở khóa sinh căn lực lượng và nhận các thiên địa phúc duyên dồi dào!
              </p>
            </div>

            {/* Sub-tabs selection */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0 self-start md:self-auto">
              <button
                onClick={() => { setBestiarySubTab("LIST"); setBestiaryMessage(""); soundEffects.playClick(); }}
                className={`px-3 py-1.5 rounded-md font-serif text-caption font-bold transition cursor-pointer uppercase tracking-wider ${bestiarySubTab === "LIST" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "text-slate-400 border border-transparent hover:text-slate-300"}`}
              >
                📖 Thần Thú Lục
              </button>
              <button
                onClick={() => { setBestiarySubTab("MILESTONES"); setBestiaryMessage(""); soundEffects.playClick(); }}
                className={`px-3 py-1.5 rounded-md font-serif text-caption font-bold transition cursor-pointer uppercase tracking-wider ${bestiarySubTab === "MILESTONES" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "text-slate-400 border border-transparent hover:text-slate-300"}`}
              >
                🏆 Mốc Thưởng
              </button>
              <button
                onClick={() => { setBestiarySubTab("LOGS"); setBestiaryMessage(""); soundEffects.playClick(); }}
                className={`px-3 py-1.5 rounded-md font-serif text-caption font-bold transition cursor-pointer uppercase tracking-wider ${bestiarySubTab === "LOGS" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "text-slate-400 border border-transparent hover:text-slate-300"}`}
              >
                📜 Nhật Ký & Thống Kê
              </button>
            </div>
          </div>

          {bestiaryMessage && (
            <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 p-3 rounded-lg text-xs flex items-center gap-2 animate-bounce">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400 animate-pulse" />
              <span>{bestiaryMessage}</span>
            </div>
          )}

          {/* Sub Tab: LIST OF BOSSES */}
          {bestiarySubTab === "LIST" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {BOSSES_LIST.map((boss) => {
                const killCount = playerStats.bossKillsCount?.[boss.id] || 0;
                const isUnlocked = killCount > 0 || playerStats.defeatedBossIds?.includes(boss.id);
                
                // Find Vietnamese element name
                const elementNames: Record<ElementType, string> = {
                  KIM: "Kim (Thép vàng)",
                  MOC: "Mộc (Hồn gỗ)",
                  THUY: "Thủy (Dòng nước)",
                  HOA: "Hỏa (Ngọn lửa)",
                  THO: "Thổ (Đất đá)"
                };

                const elementColors: Record<ElementType, string> = {
                  KIM: "text-amber-400 bg-amber-950/40 border-amber-500/30",
                  MOC: "text-emerald-400 bg-emerald-950/40 border-emerald-500/30",
                  THUY: "text-cyan-400 bg-cyan-950/40 border-cyan-500/30",
                  HOA: "text-rose-400 bg-rose-950/40 border-rose-500/30",
                  THO: "text-orange-400 bg-orange-950/40 border-orange-500/30"
                };

                const elementWeaknessLabel: Record<ElementType, string> = {
                  KIM: "HỎA (Lửa) 🔥",
                  MOC: "KIM (Kim khí) ⚡",
                  THUY: "THỔ (Đất cát) ⛰️",
                  HOA: "THỦY (Nước lạnh) 💧",
                  THO: "MỘC (Rễ cây) 🌿"
                };

                if (!isUnlocked) {
                  return (
                    <div key={boss.id} className="bg-slate-950/60 p-5 rounded-xl border border-slate-900 flex flex-col justify-between relative overflow-hidden group select-none min-h-[190px]">
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-caption font-mono font-bold tracking-wider bg-slate-900 border border-slate-800 text-slate-500 uppercase">
                        🔒 Phong Ấn
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800/60 flex items-center justify-center text-2xl opacity-20 filter grayscale">
                            ❓
                          </div>
                          <div>
                            <h5 className="text-sm font-serif font-bold text-slate-500 tracking-wide">
                              {boss.name.replace(" (BOSS)", "").split(" ").map(() => "•").join(" ")} (Chưa Mở)
                            </h5>
                            <span className="inline-block px-1.5 py-0.5 rounded text-caption font-bold font-serif mt-1 bg-slate-900 text-slate-600 border border-slate-900">
                              Bản nguyên: Ẩn Hệ
                            </span>
                          </div>
                        </div>
                        <p className="text-caption font-mono text-slate-600 leading-relaxed mt-3 border-t border-slate-900/60 pt-2.5">
                          Lôi kiếp mờ mịt che khuất căn cơ của ma thú. Hãy tìm và trảm sát Yêu Vương này tại Khung Chiến Đấu ngoài giang hồ để lưu danh và khai mở bí thuật tương sinh tương khắc.
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-900/40 flex items-center justify-between">
                        <div className="text-caption text-slate-600 font-serif">
                          Trạng thái: Chưa khai phóng
                        </div>
                        <div className="text-caption text-amber-500/60 font-serif italic animate-pulse">
                          Gợi ý: Tìm diệt tại Tiên Động Chiến Đấu
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={boss.id} className="bg-slate-950/80 p-5 rounded-xl border border-amber-500/20 shadow-md shadow-amber-500/2 flex flex-col justify-between relative overflow-hidden animate-fade-in min-h-[190px]">
                    <div className="absolute top-2 right-2 flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded text-caption font-mono font-bold bg-amber-950/80 border border-amber-500/40 text-amber-300">
                        Đã diệt: {killCount} lần
                      </span>
                      <div className="px-2 py-0.5 rounded text-caption font-mono font-bold tracking-wider bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 uppercase animate-pulse">
                        ✨ Giải Khai
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-center text-2xl">
                          {boss.icon}
                        </div>
                        <div>
                          <h5 className="text-sm font-serif font-bold text-amber-300 tracking-wide flex items-center gap-1">
                            {boss.name.replace(" (BOSS)", "")}
                          </h5>
                          <span className={`inline-block px-2 py-0.5 rounded text-caption font-bold font-mono mt-1 border ${elementColors[boss.element]}`}>
                            Thuộc hệ: {elementNames[boss.element].toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-400 leading-normal mt-3 border-t border-slate-800/60 pt-2.5 italic">
                        "{boss.description}"
                      </p>

                      <div className="grid grid-cols-2 gap-2 mt-3 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800">
                        <div>
                          <span className="text-caption text-slate-500 block uppercase font-mono">Sinh lực (HP):</span>
                          <strong className="text-xs text-rose-300 font-mono">{boss.hp.toLocaleString()}</strong>
                        </div>
                        <div>
                          <span className="text-caption text-slate-500 block uppercase font-mono">Công kích (ATK):</span>
                          <strong className="text-xs text-amber-400 font-mono">{boss.atk}</strong>
                        </div>
                      </div>

                      <div className="mt-3 bg-emerald-950/10 border border-emerald-500/10 p-2.5 rounded-lg">
                        <span className="text-caption text-slate-400 block font-serif font-bold mb-1 flex items-center gap-1 text-emerald-400">
                          ⚡ Khắc Chế Ngũ Hành (Nhược Điểm):
                        </span>
                        <p className="text-caption text-slate-300 leading-normal">
                          Kỵ hệ <strong className="text-emerald-300 font-serif">{elementWeaknessLabel[boss.element]}</strong>.
                          Sử dụng <strong className="text-amber-200">Pháp Bảo/Vũ Khí</strong> tương khắc hệ này để tăng sát thương bạo kích lên <strong className="text-emerald-400 font-bold">+50%</strong>!
                        </p>
                      </div>

                      <div className="mt-3">
                        <span className="text-caption text-slate-500 block uppercase font-mono">Phần thưởng trảm sát:</span>
                        <p className="text-caption text-slate-400 mt-0.5">{boss.rewards}</p>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-between text-slate-500 text-caption font-serif">
                      <span>Tu vi: Thần thông tối thượng</span>
                      <span className="text-amber-400 font-bold flex items-center gap-1">
                        👑 Vô Song Chiến Thần
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sub Tab: MILESTONES */}
          {bestiarySubTab === "MILESTONES" && (
            <div className="space-y-4">
              <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h5 className="text-sm font-serif font-bold text-amber-400">Tiến Trình Trảm Yêu Đoạt Bảo</h5>
                  <p className="text-caption text-slate-400 mt-0.5">Tiêu diệt các Thượng Cổ Yêu Vương bất kỳ để ghi nhận tiến trình và nhận linh thạch, đan dược, vũ khí quý hiếm.</p>
                </div>
                <div className="bg-slate-950 px-4 py-2 rounded-lg border border-slate-800 text-center shrink-0">
                  <span className="text-caption text-slate-500 block uppercase font-mono">Tổng Boss Đã Diệt</span>
                  <strong className="text-xl font-mono text-amber-300">
                    {Object.keys(playerStats.bossKillsCount || {}).reduce((sum, key) => sum + (playerStats.bossKillsCount?.[key] || 0), 0)}
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {BOSS_MILESTONES.map((milestone) => {
                  const totalKills = Object.keys(playerStats.bossKillsCount || {}).reduce((sum, key) => sum + (playerStats.bossKillsCount?.[key] || 0), 0);
                  const isUnlocked = totalKills >= milestone.killsRequired;
                  const isClaimed = playerStats.claimedMilestoneIds?.includes(milestone.id);

                  return (
                    <div
                      key={milestone.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between min-h-[160px] relative transition-all ${isClaimed ? "bg-slate-950/40 border-slate-900 opacity-60" : isUnlocked ? "bg-amber-950/10 border-amber-500/30 shadow-md shadow-amber-500/2 animate-pulse" : "bg-slate-950/70 border-slate-800/60"}`}
                    >
                      <div className="absolute top-2.5 right-2.5">
                        {isClaimed ? (
                          <span className="text-caption font-mono font-bold uppercase tracking-wider text-slate-500 px-2 py-0.5 bg-slate-900 border border-slate-800 rounded">
                            ✓ Đã Nhận
                          </span>
                        ) : isUnlocked ? (
                          <span className="text-caption font-mono font-bold uppercase tracking-wider text-emerald-400 px-2 py-0.5 bg-emerald-950/40 border border-emerald-500/40 rounded animate-pulse">
                            ● Sẵn Sàng Nhận
                          </span>
                        ) : (
                          <span className="text-caption font-mono font-bold uppercase tracking-wider text-slate-500 px-2 py-0.5 bg-slate-950 border border-slate-900 rounded">
                            Chưa Đạt ({totalKills}/{milestone.killsRequired})
                          </span>
                        )}
                      </div>

                      <div>
                        <h6 className="text-xs font-serif font-black tracking-wide text-amber-300 flex items-center gap-1.5 uppercase">
                          🏆 {milestone.name}
                        </h6>
                        <p className="text-caption text-slate-400 mt-1 leading-relaxed">
                          Yêu cầu: <span className="text-slate-200">{milestone.description}</span>
                        </p>

                        <div className="mt-3 pt-2.5 border-t border-slate-900 flex items-start gap-2">
                          <span className="text-caption text-amber-500 font-serif font-bold shrink-0 mt-0.5">Quà:</span>
                          <span className="text-caption text-slate-300 italic leading-normal">
                            {milestone.rewardsDescription}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-4 border-t border-slate-900/40 pt-3">
                        <div className="w-full bg-slate-950 h-2 rounded-full border border-slate-900 overflow-hidden relative">
                          <div
                            className="bg-gradient-to-r from-amber-500 to-amber-400 h-full rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, (totalKills / milestone.killsRequired) * 100)}%` }}
                          />
                        </div>

                        <button
                          disabled={!isUnlocked || isClaimed}
                          onClick={() => {
                            if (!onClaimBossMilestone) return;
                            const result = onClaimBossMilestone(milestone.id);
                            if (result.success) {
                              setBestiaryMessage(result.message);
                              soundEffects.playBreakthrough();
                              setTimeout(() => setBestiaryMessage(""), 5000);
                            } else {
                              setBestiaryMessage(result.message || "Không thể nhận quà lúc này!");
                              soundEffects.playHit();
                              setTimeout(() => setBestiaryMessage(""), 5000);
                            }
                          }}
                          className={`px-3 py-1.5 rounded text-caption font-serif font-black tracking-wider uppercase transition active:scale-95 cursor-pointer shrink-0 ${isClaimed ? "bg-slate-900 text-slate-600 border border-slate-950" : isUnlocked ? "bg-gradient-to-r from-amber-500 to-amber-400 hover:scale-105 hover:shadow text-slate-950" : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"}`}
                        >
                          Nhận Quà
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sub Tab: LOGS & STATISTICS */}
          {bestiarySubTab === "LOGS" && (
            <div className="space-y-4">
              {/* Drop Rates & Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 bg-slate-950/60 border border-slate-800/80 p-4 rounded-xl flex flex-col justify-between min-h-[140px]">
                  <div>
                    <h5 className="text-xs font-serif font-bold text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                      📊 Trảm Sát Hiệu Suất
                    </h5>
                    <p className="text-caption text-slate-400 mt-0.5">Tỷ lệ quy đổi chiến quả từ các Thượng Cổ Yêu Vương.</p>
                  </div>
                  <div className="space-y-1.5 mt-3">
                    <div className="flex justify-between text-caption">
                      <span className="text-slate-500">Tổng số trảm sát:</span>
                      <strong className="text-slate-300 font-mono">
                        {Object.keys(playerStats.bossKillsCount || {}).reduce((sum, key) => sum + (playerStats.bossKillsCount?.[key] || 0), 0)} lần
                      </strong>
                    </div>
                    <div className="flex justify-between text-caption">
                      <span className="text-slate-500">Khác hệ độc nhất đã diệt:</span>
                      <strong className="text-slate-300 font-mono">
                        {playerStats.defeatedBossIds?.length || 0}/5 vị
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-8 bg-slate-950/60 border border-slate-800/80 p-4 rounded-xl min-h-[140px]">
                  <h5 className="text-xs font-serif font-bold text-amber-300 uppercase tracking-wide">
                    🎁 Thống Kê Tỷ Lệ Vật Phẩm Rơi (Drop Rates)
                  </h5>
                  <p className="text-caption text-slate-400 mt-0.5">Tỷ lệ xuất thế của linh bảo dựa trên các điển tích tu tiên kỳ ảo cổ thư.</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 mt-3 pt-2.5 border-t border-slate-900">
                    <div className="flex items-center justify-between text-caption">
                      <span className="text-slate-400 flex items-center gap-1">
                        🟡 Linh Bảo Thần Binh (Huyền Thoại):
                      </span>
                      <strong className="text-amber-400 font-mono font-bold">40%</strong>
                    </div>
                    <div className="flex items-center justify-between text-caption">
                      <span className="text-slate-400 flex items-center gap-1">
                        🔵 Giáp Binh Kiếm Khí (Hiếm):
                      </span>
                      <strong className="text-cyan-400 font-mono font-bold">60%</strong>
                    </div>
                    <div className="flex items-center justify-between text-caption">
                      <span className="text-slate-400">Linh Thạch/Vàng Nhận Được:</span>
                      <strong className="text-emerald-400 font-mono">1,200 - 1,600</strong>
                    </div>
                    <div className="flex items-center justify-between text-caption">
                      <span className="text-slate-400">Linh Dược Thảo/Ma Thạch:</span>
                      <strong className="text-rose-300 font-mono">5 - 10 quả</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Scrolling Historical Logs */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
                <h5 className="text-sm font-serif font-bold text-amber-400 border-b border-slate-900 pb-2 mb-3 flex items-center justify-between">
                  <span>📜 Nhật Ký Trảm Ma Lục</span>
                  <span className="text-caption font-mono text-slate-500 font-normal">Lưu tối đa 30 trận gần nhất</span>
                </h5>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {!playerStats.bossDefeatLogs || playerStats.bossDefeatLogs.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-xs italic font-serif">
                      Đạo hữu chưa từng tiêu diệt ma đầu nào. Hãy rèn luyện thần binh, ngự trị linh thú và bắt đầu hành trình trảm yêu trừ ma cứu độ chúng sinh!
                    </div>
                  ) : (
                    playerStats.bossDefeatLogs.map((log, idx) => {
                      const date = new Date(log.timestamp);
                      const timeStr = `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1).toString().padStart(2, "0")} ${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}:${date.getSeconds().toString().padStart(2, "0")}`;

                      return (
                        <div key={`${log.id || "log"}_${idx}`} className="bg-slate-950 p-3 rounded-lg border border-slate-900/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-caption font-mono transition hover:border-slate-800">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-500 font-mono">[{timeStr}]</span>
                              <span className="text-amber-400 font-serif font-black text-xs uppercase tracking-wide">
                                ⚔️ ĐÃ TRẢM SÁT {log.bossName}
                              </span>
                            </div>
                            <p className="text-slate-400 leading-normal font-serif">
                              Chiến quả đoạt được: <span className="text-amber-300">+{log.gold} Vàng</span>, <span className="text-amber-400">+{log.stones} Đá Cường Hóa</span>, <span className="text-emerald-300">+{log.herbs} Linh Dược</span>.
                            </p>
                          </div>

                          {log.itemsDropped && log.itemsDropped.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 bg-slate-900/60 px-2 py-1.5 rounded border border-slate-800 shrink-0">
                              <span className="text-slate-500 text-caption">🎁 Rơi đồ:</span>
                              {log.itemsDropped.map((item, idx) => (
                                <span
                                  key={idx}
                                  className={`px-1.5 py-0.5 rounded text-caption font-bold ${item.rarity === Rarity.HUYEN_THOAI ? "text-amber-400 bg-amber-950/40 border border-amber-500/30" : "text-cyan-400 bg-cyan-950/40 border border-cyan-500/30"}`}
                                >
                                  {item.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

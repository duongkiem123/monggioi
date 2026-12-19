/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useMemo } from "react";
import { PlayerStats, LinhCanConfig, ElementType, Item, Quest, Rarity, EquipmentSlotType, EnemyCombatRole } from "../types";
import { ELEMENT_RELATIONS, createRandomItem, CONG_PHAP_ACTIVE_SKILLS, BOSSES_LIST } from "../utils/gameData";
import { getSkillMastery, getEffectiveDamageMultiplier, XP_PER_SKILL_USE } from "../utils/skillMastery";
import { getPetSynergy } from "../utils/petSynergy";
import { EquipmentGenerator } from "../utils/EquipmentGenerator";
import { EquipmentSystem } from "../utils/EquipmentSystem";
import { rollLootDrop, matchesLootFilter } from "../utils/lootSystem";
import { playerStoryState } from "../utils/playerStoryState";
import { getBossDialogue, getMapNpc, StoryChoice } from "../utils/storyEngine";
import { soundEffects } from "../utils/SoundEffects";
import { combatSyncManager, DIFFICULTY_CONFIGS } from "../utils/CombatSyncManager";
import { calculateElementalResonance } from "../utils/ElementalResonance";
import { calculateTalentBonuses, ALL_FREE_TALENTS } from "../utils/freeTalentsSystem";
import { calculateCharacterSheet } from "../utils/CharacterSheetEngine";
import {
  MAX_CANVAS_PARTICLES,
  pushCappedParticle,
  swapPopAt,
  computeElementalRelationMultiplier,
  clampHp,
} from "../combat/CombatEngine";
import { QuickActionSkillBar } from "./QuickActionSkillBar";
import { ElementalSoulResonance } from "./ElementalSoulResonance";
import { ElementalFloorDecal } from "./ElementalFloorDecal";
import { AutoCombatConfigModal } from "./AutoCombatConfigModal";
import { ZenAfkOverlay } from "./ZenAfkOverlay";
import { StoryDialogueModal, StoryModalMode } from "./StoryDialogueModal";
import { ElementalCodexModal } from "./ElementalCodexModal";
import { Modal } from "./ui/Modal";
import {
  useUiSettings,
  shouldShowTouchControls,
  getEffectiveVfxScale,
  getEffectiveShakeMultiplier,
} from "../utils/uiSettings";
import { autoCombatManager, AutoCombatSettings } from "../utils/AutoCombatManager";
import { achievementManager } from "../models/AchievementSystem";
import { setBonusManager } from "../models/SetBonusManager";
import { evaluateNamedSetBonuses, createSetEquipment, NAMED_SET_DEFINITIONS } from "../utils/EquipmentCatalog";
import { aggregateEquipmentGems } from "../utils/GemSystem";
import { companionManager, Companion } from "../models/CompanionSystem";
import { bossJournalManager } from "../utils/BossJournalManager";
import {
  CULTIVATION_MAPS,
  CultivationMapConfig,
  getCultivationMapById,
  resolveLocationIdFromName,
  rollMapMonster,
} from "../utils/CultivationMapSystem";
import { CultivationMapSelectorModal } from "./CultivationMapSelectorModal";
import {
  Sword,
  Zap,
  Shield,
  Heart,
  Award,
  Sparkles,
  AlertCircle,
  Compass,
  Play,
  RefreshCw,
  X,
  Coins,
  Backpack,
  BookOpen,
  MapPin,
  Settings,
  LogOut,
  Flame,
  Pill,
  Volume2,
  VolumeX,
  Crosshair,
  Bot
} from "lucide-react";

interface GroundItem {
  id: string;
  x: number;
  y: number;
  gold: number;
  exp: number;
  item?: Item;
  life: number;
  icon: string;
  name: string;
  color: string;
  bounceOffset: number;
}

interface BossLootData {
  bossName: string;
  exp: number;
  gold: number;
  stones: number;
  herbs: number;
  items: Item[];
}

const getRarityStyles = (rarity: Rarity) => {
  switch (rarity) {
    case Rarity.PHU_TRAM:
    case Rarity.THUONG:
      return { border: "border-slate-700 bg-slate-900/60", text: "text-slate-400", bg: "bg-slate-950", glow: "" };
    case Rarity.TOT:
      return { border: "border-emerald-600 bg-emerald-950/20", text: "text-emerald-400", bg: "bg-emerald-950/40", glow: "shadow-emerald-500/10" };
    case Rarity.HIEM:
      return { border: "border-cyan-500 bg-cyan-950/20", text: "text-cyan-400", bg: "bg-cyan-950/40", glow: "shadow-cyan-500/15" };
    case Rarity.HUYEN_THOAI:
      return { border: "border-amber-500 bg-amber-950/20", text: "text-amber-400 animate-pulse", bg: "bg-amber-950/40", glow: "shadow-amber-500/25" };
    case Rarity.THAN_THOAI:
      return { border: "border-rose-500 bg-rose-950/30", text: "text-rose-300 animate-pulse font-black", bg: "bg-rose-950/50", glow: "shadow-rose-500/40" };
    default:
      return { border: "border-slate-700 bg-slate-900/60", text: "text-slate-400", bg: "bg-slate-950", glow: "" };
  }
};

const getElementBadge = (el: ElementType) => {
  switch (el) {
    case ElementType.KIM:
      return { bg: "bg-amber-500/15 text-amber-300 border-amber-500/30", label: "Hệ Kim" };
    case ElementType.MOC:
      return { bg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", label: "Hệ Mộc" };
    case ElementType.THUY:
      return { bg: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30", label: "Hệ Thủy" };
    case ElementType.HOA:
      return { bg: "bg-rose-500/15 text-rose-300 border-rose-500/30", label: "Hệ Hỏa" };
    case ElementType.THO:
      return { bg: "bg-orange-500/15 text-orange-300 border-orange-500/30", label: "Hệ Thổ" };
  }
};

const getSlotLabel = (slot: EquipmentSlotType) => {
  return {
    VU_KHI: "Vũ Khí",
    AO: "Áo Pháp Bào",
    MU: "Linh Mũ",
    DAI_LUNG: "Đai Lưng",
    BAO_TAY: "Bao Tay",
    GIAY: "Thần Giày",
    NHAN: "Nhẫn Trái",
    NHAN_2: "Nhẫn Phải",
    DAY_CHUYEN: "Dây Chuyền",
    NGOC_BOI: "Ngọc Bội",
    PHI_PHONG: "Phi Phong",
    QUAN_AN: "Quan Ấn",
    THU_CUOI: "Thú Cưỡi",
    PHAP_BAO_1: "Pháp Bảo 1",
    PHAP_BAO_2: "Pháp Bảo 2",
  }[slot] || "Trang Bị";
};

export const COMBAT_LOCATIONS = CULTIVATION_MAPS;

const LOGICAL_WIDTH = 800;
const LOGICAL_HEIGHT = 450;

interface CultivationCanvasProps {
  playerStats: PlayerStats;
  currentLinhCan: LinhCanConfig;
  equippedItems: Item[];
  inventory: Item[];
  onAddRewards: (
    exp: number,
    gold: number,
    stones: number,
    herbs: number,
    items: Item[],
    killedEnemyName?: string,
    killMeta?: { mapId?: string; element?: ElementType; isBoss?: boolean }
  ) => void;
  onBossDefeated: (bossId: string, exp?: number, gold?: number, stones?: number, herbs?: number, items?: Item[]) => void;
  isMeditating: boolean;
  onQuickSwapSets?: (equipped: Item[], inventory: Item[]) => void;
  onUpdateHpMp?: (hp: number, maxHp: number, mp: number, maxMp: number) => void;
  onGainSkillMasteryXp?: (skillId: string, xpGained?: number) => void;
  globalSoundEnabled?: boolean;
  onToggleGlobalSound?: () => void;
  quests?: Quest[];
  onNavigateToTab?: (tab: string) => void;
  onNavigateToGameState?: (state: string) => void;
  touchLayoutEditMode?: boolean;
  onExitTouchLayoutEdit?: () => void;
}

export type ScreenEffectType =
  | "CHERRY_BLOSSOM"
  | "THUNDER_STREAK"
  | "CELESTIAL_SWORD"
  | "FIRE_METEOR"
  | "ICE_SNOWFLAKE"
  | "EARTH_RUNE";

export interface ScreenWideParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  coreColor?: string;
  glowColor?: string;
  alpha: number;
  life: number; // 1 to 0
  decay: number;
  rotation: number;
  rotSpeed: number;
  type: ScreenEffectType;
  segments?: Array<{ x: number; y: number }>;
  branchSegments?: Array<Array<{ x: number; y: number }>>;
  phase?: number;
  wobbleSpeed?: number;
}

export interface ScreenWideVisualEffect {
  id: string;
  type: ScreenEffectType;
  skillName: string;
  element: ElementType;
  totalDuration: number;
  remainingFrames: number;
  tintColor: string;
  screenFlashIntensity: number;
  particles: ScreenWideParticle[];
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  secondaryColor?: string;
  size: number;
  ringRadius?: number;
  maxRingRadius?: number;
  life: number; // 0 to 1
  decay: number;
  type: "spark" | "fire" | "leaf" | "ice" | "earth" | "gold" | "dust" | "snow" | "ember" | "aura_trail";
  rotation?: number;
  rotSpeed?: number;
  phase?: number;
}

interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
  life: number; // 0 to 1
  vx: number;
  vy: number;
  isCrit?: boolean;
  glowColor?: string;
}

interface SlashEffect {
  id: string;
  x: number;
  y: number;
  angle: number;
  length: number;
  color: string;
  coreColor: string;
  life: number;
  maxLife: number;
  isCrit: boolean;
  scale: number;
  type: "SLASH" | "X_SLASH" | "BURST";
}

export interface SoulEcho {
  id: string;
  x: number;
  y: number;
  facing: number;
  element: ElementType;
  color: string;
  resonanceColor?: string;
  auraName?: string;
  createdAt: number;
  duration: number; // 500ms (0.5s)
}

export type DebuffType = "BURN" | "FREEZE" | "SHOCK" | "ROOT" | "BLEED";

export interface EnemyDebuff {
  type: DebuffType;
  duration: number; // remaining frames
  maxDuration: number;
  tickTimer: number; // timer for periodic DoT or jolt
  stacks?: number; // for Bleed (up to 3 stacks)
  damagePerTick?: number;
  sourceElement?: ElementType;
  icon?: string;
  color?: string;
}

export interface FloatingLoot {
  id: string;
  type: "GOLD" | "EXP" | "STONE" | "HERB" | "ITEM";
  icon: string;
  label: string;
  color: string;
  glowColor: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  state: "EXPLODING" | "HOMING";
  age: number;
  homingSpeed: number;
  itemData?: Item;
  value: number;
  trail: { x: number; y: number; alpha: number }[];
  rotation: number;
  rotationSpeed: number;
  scale: number;
}

export type MonsterAffix = "BERSERK" | "SHIELDED" | "SWIFT" | "LEECH";

interface GroundHazard {
  id: string;
  x: number;
  y: number;
  radius: number;
  chargeFrames: number;
  maxChargeFrames: number;
  damage: number;
  element: ElementType;
  sourceName: string;
}

interface Enemy {
  id: string;
  name: string;
  element: ElementType;
  role?: EnemyCombatRole;
  bossPhase?: 1 | 2 | 3;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  atk: number;
  speed: number;
  baseSpeed?: number;
  isBoss: boolean;
  isElite?: boolean;
  affix?: MonsterAffix;
  shield?: number;
  maxShield?: number;
  vulnerableTimer?: number;
  enraged?: boolean;
  specialAttackTimer?: number;
  isDead?: boolean;
  isHurt: number; // frame timer
  color: string;
  shootTimer: number;
  frozenTimer?: number; // Freeze effect frame timer (backward-compat)
  stunnedTimer?: number; // Stun effect frame timer (backward-compat)
  debuffs?: {
    burn?: EnemyDebuff;
    freeze?: EnemyDebuff;
    shock?: EnemyDebuff;
    root?: EnemyDebuff;
    bleed?: EnemyDebuff;
  };
}

interface Projectile {
  id?: string;
  duration?: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  isEnemy: boolean;
  isPetAssist?: boolean;
  isCompanionAssist?: boolean;
  damage: number;
  element: ElementType;
  trailColor: string;
}

export type CombatStance = "CUONG_SAT" | "TRUNG_DUNG" | "HUYEN_VU";
export type ReactionKey = "BANG_HOA" | "HOA_THIEU" | "LOI_BANG" | "QUA_TAI" | "HAP_HUYET";

interface TargetDebuffBadge {
  type: DebuffType | "STUN" | "VULNERABLE";
  label: string;
  icon: string;
  sec: number;
  stacks?: number;
}

interface TargetSnapshot {
  id: string;
  name: string;
  element: ElementType;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  isBoss: boolean;
  isElite: boolean;
  affix?: MonsterAffix;
  enraged?: boolean;
  debuffs: TargetDebuffBadge[];
}

const STANCE_CONFIGS: Record<
  CombatStance,
  {
    id: CombatStance;
    name: string;
    icon: string;
    shortDesc: string;
    border: string;
    bg: string;
    text: string;
  }
> = {
  TRUNG_DUNG: {
    id: "TRUNG_DUNG",
    name: "Trung Dung",
    icon: "☯️",
    shortDesc: "+20% Hồi Thể Lực, +25% Nạp Chân Nguyên",
    border: "border-amber-500/60",
    bg: "bg-amber-950/60",
    text: "text-amber-300",
  },
  CUONG_SAT: {
    id: "CUONG_SAT",
    name: "Cuồng Sát",
    icon: "⚔️",
    shortDesc: "+22% Công, +15% Bạo Kích, -15% Thủ",
    border: "border-rose-500/60",
    bg: "bg-rose-950/60",
    text: "text-rose-300",
  },
  HUYEN_VU: {
    id: "HUYEN_VU",
    name: "Huyền Vũ",
    icon: "🛡️",
    shortDesc: "+30% Thủ, +12% Kháng, Phản Đòn hồi 10% HP",
    border: "border-cyan-500/60",
    bg: "bg-cyan-950/60",
    text: "text-cyan-300",
  },
};

const AFFIX_LABELS: Record<MonsterAffix, string> = {
  BERSERK: "Cuồng Nộ",
  SHIELDED: "Hộ Thuẫn",
  SWIFT: "Tật Phong",
  LEECH: "Hút Huyết",
};

interface BattlefieldShrine {
  id: string;
  kind: "KIEM_DAN" | "LINH_TUYEN" | "LOI_CO";
  x: number;
  y: number;
  ttlFrames: number;
  label: string;
  color: string;
  icon: string;
}

const WAVE_AURA_CONFIGS = [
  {
    id: "KIM_PHONG",
    name: "Kim Phong Duệ Khí",
    icon: "⚔️",
    shortDesc: "+10% Bạo Kích",
    atkMult: 1.0,
    defMult: 1.0,
    critBonus: 0.1,
    cdrBonus: 0,
    healMult: 1.0,
    badgeClass: "bg-amber-950/85 border-amber-500/50 text-amber-300",
  },
  {
    id: "MOC_LINH",
    name: "Mộc Linh Sinh Tức",
    icon: "🌿",
    shortDesc: "+18% Hiệu Quả Hồi Phục",
    atkMult: 1.0,
    defMult: 1.0,
    critBonus: 0,
    cdrBonus: 0,
    healMult: 1.18,
    badgeClass: "bg-emerald-950/85 border-emerald-500/50 text-emerald-300",
  },
  {
    id: "THUY_KINH",
    name: "Thủy Kính Tĩnh Tâm",
    icon: "💧",
    shortDesc: "-12% Hồi Chiêu",
    atkMult: 1.0,
    defMult: 1.0,
    critBonus: 0,
    cdrBonus: 12,
    healMult: 1.0,
    badgeClass: "bg-cyan-950/85 border-cyan-500/50 text-cyan-300",
  },
  {
    id: "HOA_NGUC",
    name: "Hỏa Ngục Cuồng Diễm",
    icon: "🔥",
    shortDesc: "+16% Sát Thương",
    atkMult: 1.16,
    defMult: 1.0,
    critBonus: 0,
    cdrBonus: 0,
    healMult: 1.0,
    badgeClass: "bg-rose-950/85 border-rose-500/50 text-rose-300",
  },
  {
    id: "THO_THACH",
    name: "Thổ Thạch Kiên Bích",
    icon: "⛰️",
    shortDesc: "+20% Phòng Ngự",
    atkMult: 1.0,
    defMult: 1.2,
    critBonus: 0,
    cdrBonus: 0,
    healMult: 1.0,
    badgeClass: "bg-orange-950/85 border-orange-500/50 text-orange-300",
  },
];

interface ActiveSkillCSSAnim {
  id: string;
  skillId: string;
  skillName: string;
  element: ElementType;
  x: number;
  y: number;
  icon: string;
  timestamp: number;
}

export default function CultivationCanvas({
  playerStats,
  currentLinhCan,
  equippedItems,
  inventory,
  onAddRewards,
  onBossDefeated,
  isMeditating,
  onQuickSwapSets,
  onUpdateHpMp,
  onGainSkillMasteryXp,
  globalSoundEnabled,
  onToggleGlobalSound,
  quests,
  onNavigateToTab,
  onNavigateToGameState,
  touchLayoutEditMode = false,
  onExitTouchLayoutEdit,
}: CultivationCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [uiSettings, updateUiSettings] = useUiSettings();
  const uiSettingsRef = useRef(uiSettings);
  uiSettingsRef.current = uiSettings;
  const showTouchControls = shouldShowTouchControls(uiSettings) || touchLayoutEditMode;

  // Keyboard state
  const keysRef = useRef<Record<string, boolean>>({});

  // Pointer-Event Multi-Touch Virtual Joystick State
  const [joystickActive, setJoystickActive] = useState(false);
  const [joystickDelta, setJoystickDelta] = useState({ x: 0, y: 0 });
  const [joystickStart, setJoystickStart] = useState({ x: 0, y: 0 });
  const joystickPointerIdRef = useRef<number | null>(null);
  const dragLayoutRef = useRef<{
    key: "joystick" | "actions";
    pointerId: number;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
  } | null>(null);
  const [movementDir, setMovementDir] = useState<number>(0); // -1 (left), 0 (none), 1 (right)

  // Level up tracking for visual flares and screen particle burst
  const [lastLevel, setLastLevel] = useState<number>(playerStats.level);
  const [breakthroughBurst, setBreakthroughBurst] = useState<{
    active: boolean;
    oldLevel: number;
    newLevel: number;
    element: ElementType;
  } | null>(null);

  useEffect(() => {
    if (playerStats.level > lastLevel) {
      setBreakthroughBurst({
        active: true,
        oldLevel: lastLevel,
        newLevel: playerStats.level,
        element: currentLinhCan.element,
      });
      setLastLevel(playerStats.level);
      soundEffects.playLevelUp();
    }
  }, [playerStats.level, lastLevel, currentLinhCan.element]);

  // Combo Counter State and Refs
  const [comboCount, setComboCount] = useState<number>(0);
  const [comboTimer, setComboTimer] = useState<number>(0);
  const comboCountRef = useRef<number>(0);
  const comboTimerRef = useRef<number>(0);

  // Quick Equipment Sets State (Set 1 and Set 2 item ID arrays)
  const [quickSet1, setQuickSet1] = useState<string[]>([]);
  const [quickSet2, setQuickSet2] = useState<string[]>([]);

  // Load saved presets on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("tutien_quick_sets_v2");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.set1) setQuickSet1(parsed.set1);
        if (parsed.set2) setQuickSet2(parsed.set2);
      }
    } catch (e) {
      console.error("Failed to load quick sets:", e);
    }
  }, []);

  const saveQuickSet = (setNum: 1 | 2, itemIds: string[]) => {
    if (setNum === 1) {
      setQuickSet1(itemIds);
    } else {
      setQuickSet2(itemIds);
    }
    try {
      const saved = localStorage.getItem("tutien_quick_sets_v2");
      const current = saved ? JSON.parse(saved) : {};
      current[`set${setNum}`] = itemIds;
      localStorage.setItem("tutien_quick_sets_v2", JSON.stringify(current));
    } catch (e) {
      console.error("Failed to save quick set:", e);
    }
  };

  const getSetSummary = (itemIds: string[]) => {
    if (!itemIds || itemIds.length === 0) {
      return { count: 0, primaryElement: null, label: "Rỗng (Mặc đồ & ấn Lưu)" };
    }

    const allItems = [...inventory, ...equippedItems];
    const setItems = allItems.filter(item => itemIds.includes(item.id));

    if (setItems.length === 0) {
      return { count: 0, primaryElement: null, label: "Rỗng (mất đồ)" };
    }

    const counts: Record<ElementType, number> = {} as any;
    setItems.forEach(item => {
      counts[item.element] = (counts[item.element] || 0) + 1;
    });

    let primary: ElementType | null = null;
    let maxCount = 0;
    (Object.keys(counts) as ElementType[]).forEach(el => {
      if (counts[el]! > maxCount) {
        maxCount = counts[el]!;
        primary = el;
      }
    });

    const elementLabel = primary ? 
      (primary === ElementType.KIM ? "Kim" :
       primary === ElementType.MOC ? "Mộc" :
       primary === ElementType.THUY ? "Thủy" :
       primary === ElementType.HOA ? "Hỏa" : "Thổ") : "";

    return {
      count: setItems.length,
      primaryElement: primary,
      label: `Hệ ${elementLabel} (${setItems.length} món)`
    };
  };

  const handleSwapToSet = (setNum: 1 | 2) => {
    const targetIds = setNum === 1 ? quickSet1 : quickSet2;
    if (!targetIds || targetIds.length === 0) {
      addFloatingText(playerXRef.current, playerYRef.current - 40, "Set rỗng! Hãy mặc trang bị rồi ấn Lưu.", "#ef4444", 12);
      soundEffects.playClick();
      return;
    }

    if (!onQuickSwapSets) return;

    // Combine current equipped items and inventory to find all items the player has
    const allItems = [...inventory, ...equippedItems];

    // Find the items that match the saved IDs
    const itemsToEquip = allItems.filter(item => targetIds.includes(item.id));
    const remainingItems = allItems.filter(item => !targetIds.includes(item.id));

    if (itemsToEquip.length === 0) {
      addFloatingText(playerXRef.current, playerYRef.current - 40, "Không tìm thấy trang bị cũ trong rương!", "#f59e0b", 12);
      soundEffects.playClick();
      return;
    }

    // Call callback to update App's state
    onQuickSwapSets(itemsToEquip, remainingItems);

    soundEffects.playClick();
    addFloatingText(
      playerXRef.current,
      playerYRef.current - 35,
      `🔄 Đổi nhanh Set ${setNum} thành công!`,
      "#34d399",
      13
    );
  };

  // Gameplay configuration (fixed 800x450 logical arena)
  const groundY = 340;
  const playerXRef = useRef<number>(200);
  const playerYRef = useRef<number>(groundY);
  const playerWidth = 36;
  const playerHeight = 48;
  const playerFacingRef = useRef<number>(1); // 1 = right, -1 = left

  // Combat Location State (Synchronized with CombatSyncManager)
  const [currentLocationId, setCurrentLocationId] = useState<string>(() => {
    const syncLoc = combatSyncManager.getStats().activeCombatLocation || "";
    return resolveLocationIdFromName(syncLoc);
  });
  const currentLocationIdRef = useRef<string>(currentLocationId);
  currentLocationIdRef.current = currentLocationId;
  const activeMap: CultivationMapConfig = useMemo(
    () => getCultivationMapById(isMeditating ? "MEDITATION" : currentLocationId),
    [isMeditating, currentLocationId]
  );
  const activeMapRef = useRef<CultivationMapConfig>(activeMap);
  activeMapRef.current = activeMap;
  const mapFieldTimerRef = useRef<number>(0);
  const [showMapSelectorModal, setShowMapSelectorModal] = useState<boolean>(false);

  // Player Aura DOM Ref for hardware accelerated 60fps CSS positioning
  const playerAuraRef = useRef<HTMLDivElement>(null);
  const playerCombatParticlesRef = useRef<HTMLDivElement>(null);
  const playerFloorDecalRef = useRef<HTMLDivElement>(null);
  const [showFloorDecal, setShowFloorDecal] = useState<boolean>(true);

  // Canvas ground ripples for combat attacks & skills
  interface FloorRipple {
    x: number;
    y: number;
    radius: number;
    maxRadius: number;
    color: string;
    alpha: number;
  }
  const floorRipplesRef = useRef<FloorRipple[]>([]);

  const addFloorRipple = (x: number, y: number, color: string, maxRadius: number = 60) => {
    if (!showFloorDecal) return;
    floorRipplesRef.current.push({
      x,
      y,
      radius: 6,
      maxRadius,
      color,
      alpha: 0.85,
    });
  };

  // Combat state for Linh Can element particle activation
  const [isInCombat, setIsInCombat] = useState<boolean>(false);
  const isInCombatRef = useRef<boolean>(false);
  const lastCombatActionTimeRef = useRef<number>(0);

  const [bossSpawned, setBossSpawned] = useState<boolean>(false);
  const [bossHp, setBossHp] = useState<number>(0);
  const [bossMaxHp, setBossMaxHp] = useState<number>(1);
  const [selectedBossToSummon, setSelectedBossToSummon] = useState<string>(() => activeMap.guardianBossId || "boss_id_99");

  const handleSelectLocation = (locId: string) => {
    const found = getCultivationMapById(locId);
    const changed = found.id !== currentLocationIdRef.current;
    setCurrentLocationId(found.id);
    currentLocationIdRef.current = found.id;
    activeMapRef.current = found;
    setSelectedBossToSummon(found.guardianBossId);
    mapFieldTimerRef.current = 0;

    combatSyncManager.setLocation(found.name);
    soundEffects.playClick();

    if (changed && !bossSpawned) {
      enemiesRef.current = [];
      projectilesRef.current = [];
      groundHazardsRef.current = [];
    }

    combatSyncManager.addLog("INFO", "Địa Danh", `Tiến vào ${found.name} — ${found.fieldMechanicTitle}`);
    addFloatingText(
      playerXRef.current + playerWidth / 2,
      playerYRef.current - 35,
      `${found.icon} ${found.name} — ${found.fieldMechanicTitle}`,
      found.accentHex || "#38bdf8",
      13,
      true
    );
  };

  // Dash state
  const dashCooldownRef = useRef<number>(0);
  const dashActiveRef = useRef<number>(0); // frame timer
  
  // Skill cooldown states (visual inside React)
  const [skill1CD, setSkill1CD] = useState<number>(0);
  const [skill2CD, setSkill2CD] = useState<number>(0);
  const [skill3CD, setSkill3CD] = useState<number>(0);
  const [dashCD, setDashCD] = useState<number>(0);
  const [parryCD, setParryCD] = useState<number>(0);
  const [parryVisualState, setParryVisualState] = useState<"NONE" | "PARRY" | "GUARD">("NONE");
  const [isGuaranteedCritReady, setIsGuaranteedCritReady] = useState<boolean>(false);
  const [overdriveSec, setOverdriveSec] = useState<number>(0);
  const [waveNumber, setWaveNumber] = useState<number>(1);
  const [waveKills, setWaveKills] = useState<number>(0);
  const WAVE_TARGET = 8;
  const [activeSkillCSSAnims, setActiveSkillCSSAnims] = useState<ActiveSkillCSSAnim[]>([]);

  // Cooldown counters (refs for tick loop)
  const skill1CDRef = useRef<number>(0);
  const skill2CDRef = useRef<number>(0);
  const skill3CDRef = useRef<number>(0);
  const dashCDRef = useRef<number>(0);
  const parryCDRef = useRef<number>(0);
  const parryWindowSecRef = useRef<number>(0); // 0.48s Perfect Parry window (seconds)
  const guardWindowSecRef = useRef<number>(0); // 1.25s Guard window (seconds)
  const parryCritSurgeSecRef = useRef<number>(0); // 4.0s crit surge buff after Parry
  const hitCounterRef = useRef<number>(0); // 3-hit cadence tracker for THIRD_HIT_ELEMENTAL
  const guaranteedCritRef = useRef<boolean>(false);
  const overdriveTimerRef = useRef<number>(0); // 480 frames = 8s Overdrive
  const waveNumberRef = useRef<number>(1);
  const waveKillsRef = useRef<number>(0);
  const groundHazardsRef = useRef<GroundHazard[]>([]);
  const shrinesRef = useRef<BattlefieldShrine[]>([]);
  const shrineSpawnTimerRef = useRef<number>(900);
  const shrineCritTimerRef = useRef<number>(0);
  const [shrineCritSec, setShrineCritSec] = useState<number>(0);
  const [storyModalMode, setStoryModalMode] = useState<StoryModalMode | null>(null);
  const [showElementalCodex, setShowElementalCodex] = useState<boolean>(false);
  const [reactionToast, setReactionToast] = useState<{ title: string; desc: string } | null>(null);
  const reactionToastTimerRef = useRef<number | null>(null);
  const [storyDaoTam, setStoryDaoTam] = useState<number>(() => playerStoryState.getState().daoTam);

  // Spirit Pet Companion position & assist timer refs
  const petXRef = useRef<number>(200);
  const petYRef = useRef<number>(200);
  const petAssistTimerRef = useRef<number>(0);

  // Combat Stances (Tâm Pháp Chiến Đấu - Q) & Tactical Telemetry State
  const [combatStance, setCombatStance] = useState<CombatStance>("TRUNG_DUNG");
  const combatStanceRef = useRef<CombatStance>("TRUNG_DUNG");
  const [activeTacticalTab, setActiveTacticalTab] = useState<"TARGET" | "REACTIONS" | "LOG">("TARGET");
  const [focusTargetSnapshot, setFocusTargetSnapshot] = useState<TargetSnapshot | null>(null);
  const [reactionCounts, setReactionCounts] = useState<Record<ReactionKey, number>>({
    BANG_HOA: 0,
    HOA_THIEU: 0,
    LOI_BANG: 0,
    QUA_TAI: 0,
    HAP_HUYET: 0,
  });
  const reactionCountsRef = useRef<Record<ReactionKey, number>>({
    BANG_HOA: 0,
    HOA_THIEU: 0,
    LOI_BANG: 0,
    QUA_TAI: 0,
    HAP_HUYET: 0,
  });
  const [sessionDps, setSessionDps] = useState<number>(0);
  const damageWindowRef = useRef<Array<{ t: number; dmg: number }>>([]);
  const [combatLogs, setCombatLogs] = useState(() => combatSyncManager.getStats().recentLogs.slice(0, 12));
  const immortalSoulCdRef = useRef<number>(0);
  const immortalInvulRef = useRef<number>(0);
  const [immortalCdSec, setImmortalCdSec] = useState<number>(0);
  const telemetrySyncCounterRef = useRef<number>(0);

  // Live synced Companion & Boss Journal versions + Hộ Thể Chân Khí + Đạo Vận Ngũ Hành
  const [companionVersion, setCompanionVersion] = useState<number>(0);
  const [bossJournalVersion, setBossJournalVersion] = useState<number>(0);
  const [activePartyCompanions, setActivePartyCompanions] = useState<Companion[]>(() =>
    companionManager.getCompanions().filter((c) => c.status === "IN_PARTY")
  );
  const activePartyCompanionsRef = useRef<Companion[]>(activePartyCompanions);
  const companionCooldownsRef = useRef<Record<string, number>>({});

  const [qiBarrier, setQiBarrier] = useState<number>(0);
  const qiBarrierRef = useRef<number>(0);
  const qiBarrierRegenTickRef = useRef<number>(0);

  const [daoStacks, setDaoStacks] = useState<number>(0);
  const daoStacksRef = useRef<number>(0);
  const daoTimerRef = useRef<number>(0);

  // Synced Gem, Companion & Boss Mastery bonuses
  const gemStats = useMemo(() => aggregateEquipmentGems(equippedItems), [equippedItems]);
  const companionSynergy = useMemo(
    () => companionManager.getPartySynergyBonuses(),
    [companionVersion]
  );
  const bossMastery = useMemo(
    () => bossJournalManager.getMasteryBonuses(),
    [bossJournalVersion]
  );
  const bossStatMult = 1 + (bossMastery.allStatBonusPct || 0) / 100;

  // Combos & stats computed from items + socketed gems + party companions
  const extraAtk =
    equippedItems.reduce((acc, item) => acc + item.atk + (item.level * Math.round(item.atk * 0.15)), 0) +
    gemStats.atkBonus +
    companionSynergy.atkBonus;
  const extraDef =
    equippedItems.reduce((acc, item) => acc + item.def + (item.level * Math.round(item.def * 0.15)), 0) +
    gemStats.defBonus +
    companionSynergy.defBonus;
  const extraHp =
    equippedItems.reduce((acc, item) => acc + item.hp + (item.level * Math.round(item.hp * 0.15)), 0) +
    gemStats.hpBonus +
    companionSynergy.hpBonus;
  const extraCrit =
    equippedItems.reduce((acc, item) => acc + item.crit + (item.level * 0.01), 0) +
    (gemStats.critPctBonus + companionSynergy.critBonusPct) / 100;

  // Linh Căn Mastery Gauge Bonus (0% to 100% progress based on Level & EXP accumulation)
  const rawMasteryVal = ((playerStats.level - 1) * 10) + ((playerStats.exp / (playerStats.maxExp || 1)) * 10);
  const masteryPct = Math.min(100, Math.max(0, Math.floor(rawMasteryVal)));
  const masteryBonusPct = masteryPct >= 100 ? 0.15 : (masteryPct * 0.0015); // +15% at max
  const masteryCritBonus = masteryPct >= 100 ? 0.10 : (masteryPct * 0.001); // +10% crit at max

  // Full VLTK 4-group Character Sheet (Tiềm năng cơ bản, Chỉ số tổng quan, Kháng tính ngũ hành, Option ẩn/hiện)
  const charSheet = useMemo(
    () => calculateCharacterSheet(playerStats, equippedItems),
    [playerStats, equippedItems, companionVersion, bossJournalVersion]
  );

  // Sect Set & Named Set Bonuses & Achievement Multipliers
  const namedSetSummary = useMemo(
    () => evaluateNamedSetBonuses(equippedItems),
    [equippedItems]
  );
  const namedSetSummaryRef = useRef(namedSetSummary);
  namedSetSummaryRef.current = namedSetSummary;
  const keystoneFrostCdRef = useRef<number>(0);
  const keystoneThunderCdRef = useRef<number>(0);
  const swordEchoCounterRef = useRef<number>(0);
  const eternalBloomTickRef = useRef<number>(0);

  const sectSetBonuses = useMemo(
    () => setBonusManager.calculateActiveSetBonuses(equippedItems),
    [equippedItems]
  );
  const buildAffixes = useMemo(
    () => EquipmentSystem.getBuildAffixBonuses(equippedItems),
    [equippedItems]
  );
  const buildAffixesRef = useRef(buildAffixes);
  buildAffixesRef.current = buildAffixes;
  const achMultipliers = achievementManager.getActiveBuffMultipliers();

  // Elemental Resonance (Cộng Hưởng Ngũ Hành Trang Bị)
  const resonanceData = calculateElementalResonance(equippedItems);
  const { totalAtkMultiplier, totalDefMultiplier, totalHpMultiplier, totalCritBonus: resCritBonus, dominantResonance } = resonanceData;

  // Pet Synergy (Cộng Hưởng Ngũ Hành Linh Căn)
  const petSynergy = getPetSynergy(playerStats.equippedPetId, currentLinhCan.element);
  const petAtkBonus = Math.round((playerStats.baseAtk + extraAtk) * petSynergy.bonusAtkPct);
  const petDefBonus = Math.round((playerStats.baseDef + extraDef) * petSynergy.bonusDefPct);
  const petHpBonus = Math.round((playerStats.maxHp + extraHp) * petSynergy.bonusHpPct);
  const petCritBonus = petSynergy.bonusCritPct;

  // Free Talents Passive System (Thiên Phú Tự Tại)
  const talentBonuses = calculateTalentBonuses(playerStats.selectedTalents);

  // Wave Battlefield Aura (Thiên Thời Địa Lợi)
  const waveAura = WAVE_AURA_CONFIGS[(waveNumber - 1) % WAVE_AURA_CONFIGS.length];

  // Effective Cooldown Reduction (Talents + Gear FHR/CDR + Gems + Wave Aura + Active Map Địa Lợi, capped at 55%)
  const effectiveCdrPct = Math.min(
    55,
    (talentBonuses.cooldownReductionPercent || 0) +
      (charSheet.specialOptions.giamThoiGianPhucHoiPct || 0) +
      waveAura.cdrBonus +
      (activeMap.bonuses.cdrBonusPct || 0)
  );

  // Quick-use Buff Talisman state declared early so combat stat formulas stay 100% synced
  const [buffTalismanCount, setBuffTalismanCount] = useState<number>(3);
  const buffAtkTimerRef = useRef<number>(0);
  const [isAtkBuffActive, setIsAtkBuffActive] = useState<boolean>(false);

  // Stance & Active Map stat multipliers
  const stanceAtkMult = combatStance === "CUONG_SAT" ? 1.22 : 1.0;
  const stanceDefMult = combatStance === "CUONG_SAT" ? 0.85 : combatStance === "HUYEN_VU" ? 1.3 : 1.0;
  const stanceCritBonus = combatStance === "CUONG_SAT" ? 0.15 : 0;
  const mapAllStatMult = 1 + (activeMap.bonuses.allStatBonusPct || 0) / 100;
  const mapAtkMult = 1 + (activeMap.bonuses.atkBonusPct || 0) / 100;
  const mapCritBonus = (activeMap.bonuses.critBonusPct || 0) / 100;

  // Group 1 Potential stats (Sức Mạnh, Thân Pháp, Sinh Khí, Nội Lực)
  const potentialAtk = Math.round((charSheet.potential.sucManh || 10) * 2.8 + (charSheet.potential.noiLuc || 10) * 1.5);
  const potentialDef = Math.round((charSheet.potential.sinhKhi || 10) * 1.2 + (charSheet.potential.thanPhap || 10) * 0.8);
  const potentialHp = Math.round((charSheet.potential.sinhKhi || 10) * 25);
  const potentialMp = Math.round((charSheet.potential.noiLuc || 10) * 18);

  const totalAtk = Math.round(
    (playerStats.baseAtk + extraAtk + petAtkBonus + potentialAtk) *
      (1 + masteryBonusPct) *
      totalAtkMultiplier *
      (1 + talentBonuses.totalAtkBonusPercent / 100) *
      (1 +
        (charSheet.specialOptions.satThuongVatLyPct || 0) / 100 +
        (namedSetSummary.atkBonusPct || 0) +
        (sectSetBonuses.totalAtkPercent || 0) / 100) *
      achMultipliers.atkMultiplier *
      bossStatMult *
      mapAllStatMult *
      mapAtkMult *
      stanceAtkMult *
      waveAura.atkMult *
      (isAtkBuffActive ? 1.3 : 1.0)
  ) + (charSheet.specialOptions.satThuongVatLyFlat || 0);

  const totalDef = Math.round(
    (playerStats.baseDef + extraDef + petDefBonus + talentBonuses.defBonus + potentialDef) *
      (1 + masteryBonusPct) *
      totalDefMultiplier *
      (1 + (namedSetSummary.defBonusPct || 0) + (sectSetBonuses.totalDefPercent || 0) / 100) *
      achMultipliers.defMultiplier *
      bossStatMult *
      mapAllStatMult *
      stanceDefMult *
      waveAura.defMult
  );

  const totalCrit = Math.min(
    0.95,
    playerStats.baseCrit +
      extraCrit +
      masteryCritBonus +
      petCritBonus +
      resCritBonus +
      (talentBonuses.critRateBonus / 100) +
      ((namedSetSummary.critBonusPct || 0) + (sectSetBonuses.totalCritPercent || 0) + (achMultipliers.critBonusPct || 0)) / 100 +
      stanceCritBonus +
      mapCritBonus +
      waveAura.critBonus +
      (shrineCritSec > 0 ? 0.3 : 0)
  );

  const totalMaxHp = Math.round(
    (playerStats.maxHp + extraHp + petHpBonus + potentialHp + (namedSetSummary.flatHp || 0)) *
      (1 + masteryBonusPct) *
      totalHpMultiplier *
      (1 + talentBonuses.maxHpBonusPercent / 100 + (namedSetSummary.hpBonusPct || 0) + (sectSetBonuses.totalHpPercent || 0) / 100) *
      achMultipliers.hpMultiplier *
      bossStatMult *
      mapAllStatMult
  );

  const totalMaxMp = Math.max(50, Math.round(((playerStats.maxMp || 50) + potentialMp) * (1 + (namedSetSummary.mpBonusPct || 0))));
  const maxQiBarrier = Math.max(25, Math.round(totalMaxHp * 0.25));

  // Track player HP locally inside canvas engine to allow real-time hit flash and death resetting
  const [pHP, setPhp] = useState<number>(totalMaxHp);
  const [pMP, setPmp] = useState<number>(totalMaxMp);
  const pHPRef = useRef<number>(totalMaxHp);
  const pMPRef = useRef<number>(totalMaxMp);

  // Stamina system (100 Max)
  const maxStamina = 100;
  const [stamina, setStamina] = useState<number>(100);
  const staminaRef = useRef<number>(100);

  // Ground dropped items list
  const groundItemsRef = useRef<GroundItem[]>([]);
  // Floating homing resource loot sequence
  const floatingLootsRef = useRef<FloatingLoot[]>([]);

  // Quick-use items (Đan Dược HP, Đan Dược MP)
  const [hpPillCount, setHpPillCount] = useState<number>(5);
  const [mpPillCount, setMpPillCount] = useState<number>(5);
  const hpPillCountRef = useRef<number>(5);
  const mpPillCountRef = useRef<number>(5);

  // Auto Combat State & Refs
  const [isAutoCombat, setIsAutoCombat] = useState<boolean>(() => autoCombatManager.getSettings().enabled);
  const isAutoCombatRef = useRef<boolean>(autoCombatManager.getSettings().enabled);
  const autoSettingsRef = useRef<AutoCombatSettings>(autoCombatManager.getSettings());
  const [showAutoConfigModal, setShowAutoConfigModal] = useState<boolean>(false);
  const [showZenAfk, setShowZenAfk] = useState<boolean>(false);
  const sessionKillsRef = useRef<number>(0);
  const sessionExpRef = useRef<number>(0);
  const sessionGoldRef = useRef<number>(0);
  const autoCombatTickRef = useRef<number>(0);

  // Subscribe to auto combat manager, combat logs, companions & boss journal
  useEffect(() => {
    const unsubAuto = autoCombatManager.subscribe((newSettings) => {
      autoSettingsRef.current = newSettings;
      setIsAutoCombat(newSettings.enabled);
      isAutoCombatRef.current = newSettings.enabled;
    });
    const unsubLogs = combatSyncManager.subscribe((stats) => {
      setCombatLogs(stats.recentLogs.slice(0, 12));
    });
    const unsubCompanions = companionManager.subscribe(() => {
      const party = companionManager.getCompanions().filter((c) => c.status === "IN_PARTY");
      activePartyCompanionsRef.current = party;
      setActivePartyCompanions(party);
      setCompanionVersion((v) => v + 1);
    });
    const unsubBossJournal = bossJournalManager.subscribe(() => {
      setBossJournalVersion((v) => v + 1);
    });
    const unsubStory = playerStoryState.subscribe(() => {
      setStoryDaoTam(playerStoryState.getState().daoTam);
    });
    return () => {
      unsubAuto();
      unsubLogs();
      unsubCompanions();
      unsubBossJournal();
      unsubStory();
    };
  }, []);

  // Mount / Riding system (Chiến Mã / Thú Cưỡi VLTK)
  const equippedMountItem = useMemo(() => {
    return equippedItems.find((i) => i.slot === EquipmentSlotType.THU_CUOI);
  }, [equippedItems]);
  const mountName = equippedMountItem?.name || "Chiến Mã Chiếu Dạ";
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const isMountedRef = useRef<boolean>(false);

  const handleToggleMount = () => {
    const next = !isMountedRef.current;
    isMountedRef.current = next;
    setIsMounted(next);
    if (next) {
      soundEffects.playLevelUp();
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 45, `🐎 LÊN NGỰA [${mountName}]! (+60% Tốc Độ)`, "#fbbf24", 14);
    } else {
      soundEffects.playDodge();
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 45, "XUỐNG NGỰA", "#94a3b8", 12);
    }
  };

  // Keep refs in sync with state
  useEffect(() => {
    hpPillCountRef.current = hpPillCount;
  }, [hpPillCount]);

  useEffect(() => {
    mpPillCountRef.current = mpPillCount;
  }, [mpPillCount]);

  // Shortcut Popups Modal
  const [activePopupModal, setActivePopupModal] = useState<"INVENTORY" | "SKILLS" | "QUESTS" | "MAP" | "SETTINGS" | "EXIT" | null>(null);
  const [localSoundEnabled, setLocalSoundEnabled] = useState<boolean>(true);
  const soundEnabled = globalSoundEnabled !== undefined ? globalSoundEnabled : localSoundEnabled;
  const handleToggleCanvasSound = () => {
    if (onToggleGlobalSound) {
      onToggleGlobalSound();
    } else {
      setLocalSoundEnabled((prev) => !prev);
    }
  };

  // Quick Use Items Handlers
  const handleUseHpPill = () => {
    if (pHPRef.current >= totalMaxHp) {
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 20, "HP Đã Đầy!", "#10b981", 12);
      return;
    }
    if (hpPillCountRef.current <= 0) {
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 20, "Hết Đan Dược HP!", "#ef4444", 12);
      return;
    }
    setHpPillCount(prev => {
      const next = prev - 1;
      hpPillCountRef.current = next;
      return next;
    });
    const healAmount = Math.round(totalMaxHp * 0.35);
    pHPRef.current = Math.min(totalMaxHp, pHPRef.current + healAmount);
    setPhp(pHPRef.current);
    soundEffects.playBreakthrough();
    addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 35, `💊 Hồi +${healAmount} HP`, "#10b981", 14);
    addVisualParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, "#10b981", "leaf", 15, 4);
  };

  const handleUseMpPill = () => {
    if (pMPRef.current >= playerStats.maxMp) {
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 20, "MP Đã Đầy!", "#06b6d4", 12);
      return;
    }
    if (mpPillCountRef.current <= 0) {
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 20, "Hết Đan Dược MP!", "#ef4444", 12);
      return;
    }
    setMpPillCount(prev => {
      const next = prev - 1;
      mpPillCountRef.current = next;
      return next;
    });
    const restoreAmount = Math.round(playerStats.maxMp * 0.5);
    pMPRef.current = Math.min(playerStats.maxMp, pMPRef.current + restoreAmount);
    setPmp(pMPRef.current);
    soundEffects.playIce();
    addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 35, `🧪 Hồi +${restoreAmount} MP`, "#06b6d4", 14);
    addVisualParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, "#06b6d4", "ice", 15, 4);
  };

  const handleUseBuffTalisman = () => {
    if (buffTalismanCount <= 0) {
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 20, "Hết Phù Lục!", "#ef4444", 12);
      return;
    }
    setBuffTalismanCount(prev => prev - 1);
    buffAtkTimerRef.current = 600; // 10s at 60fps
    setIsAtkBuffActive(true);
    soundEffects.playBreakthrough();
    addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 40, "📜 PHÙ LỤC: +30% SÁT THƯƠNG (10s)", "#fbbf24", 14);
    addVisualParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, "#fbbf24", "gold", 25, 5);
  };

  // Boss Loot transient popup state
  const [bossLootPopup, setBossLootPopup] = useState<BossLootData | null>(null);

  // Auto-dismiss transient boss loot popup after 7 seconds
  useEffect(() => {
    if (!bossLootPopup) return;
    const timer = setTimeout(() => {
      setBossLootPopup(null);
    }, 7000);
    return () => clearTimeout(timer);
  }, [bossLootPopup]);

  // Animation Frame Ref
  const requestRef = useRef<number | null>(null);

  // Game lists
  const enemiesRef = useRef<Enemy[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const slashEffectsRef = useRef<SlashEffect[]>([]);
  const soulEchoesRef = useRef<SoulEcho[]>([]);
  const screenWideEffectsRef = useRef<ScreenWideVisualEffect[]>([]);
  const playerFlashHurtRef = useRef<number>(0); // frame count
  const screenShakeRef = useRef<number>(0);
  const hitstopMsRef = useRef<number>(0);
  const bufferedActionRef = useRef<{
    type: "ATTACK" | "SKILL1" | "SKILL2" | "SKILL3" | "PARRY" | "DASH";
    expiresAt: number;
  } | null>(null);
  const bgCacheCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgCacheKeyRef = useRef<string>("");
  const lastHudSyncTimeRef = useRef<number>(0);
  const lastHudSnapshotRef = useRef({
    s1: -1,
    s2: -1,
    s3: -1,
    dash: -1,
    parry: -1,
    stam: -1,
    comboT: -1,
    bossHp: -1,
  });

  const pushParticle = (p: Particle) => {
    pushCappedParticle(particlesRef.current, p, MAX_CANVAS_PARTICLES);
  };

  const applyScreenShake = (impulse: number, mode: "max" | "set" = "max") => {
    const mult = getEffectiveShakeMultiplier(uiSettingsRef.current);
    if (mult <= 0) {
      screenShakeRef.current = 0;
      return;
    }
    const capped = Math.min(10, Math.max(0, impulse)) * mult;
    screenShakeRef.current = mode === "set" ? capped : Math.max(screenShakeRef.current, capped);
  };

  // Screen shake & hit flash animation states
  const [hitShakeType, setHitShakeType] = useState<"NORMAL" | "HEAVY" | null>(null);
  const [screenFlash, setScreenFlash] = useState<boolean>(false);
  const hitShakeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const flashTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Battle Resonance HUD (5 Elements dynamic charging bars)
  const [elementCharges, setElementCharges] = useState<Record<ElementType, number>>({
    [ElementType.KIM]: 20,
    [ElementType.MOC]: 20,
    [ElementType.THUY]: 20,
    [ElementType.HOA]: 20,
    [ElementType.THO]: 20,
  });
  const elementChargesRef = useRef<Record<ElementType, number>>({
    [ElementType.KIM]: 20,
    [ElementType.MOC]: 20,
    [ElementType.THUY]: 20,
    [ElementType.HOA]: 20,
    [ElementType.THO]: 20,
  });

  // Untouched Hit Streak & Combat Power Surge Animation (5+ hits without taking damage)
  const [untouchedHitStreak, setUntouchedHitStreak] = useState<number>(0);
  const untouchedHitStreakRef = useRef<number>(0);
  const [isPowerSurgeActive, setIsPowerSurgeActive] = useState<boolean>(false);
  const powerSurgeTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Charge Element Resonance meter (with Trung Dung Stance, Lv20 Eternal Overdrive, & Celestial Realm double resonance)
  const chargeElementResonance = (element: ElementType, amount: number) => {
    const stanceChargeMult = combatStanceRef.current === "TRUNG_DUNG" ? 1.25 : 1.0;
    const talentChargeMult = talentBonuses.eternalOverdrive ? 1.45 : 1.0;
    const mapChargeMult = activeMapRef.current.id === "CELESTIAL_REALM" ? 2.0 : 1.0;
    const current = elementChargesRef.current[element] || 0;
    const nextVal = Math.min(100, current + amount * stanceChargeMult * talentChargeMult * mapChargeMult);
    elementChargesRef.current[element] = nextVal;
    setElementCharges({ ...elementChargesRef.current });
  };

  // Grant Hộ Thể Chân Khí (Qi Barrier) capped at maxQiBarrier
  const grantQiBarrier = (amount: number, sourceLabel?: string) => {
    if (amount <= 0) return;
    const next = Math.min(maxQiBarrier, qiBarrierRef.current + Math.round(amount));
    if (next !== qiBarrierRef.current) {
      qiBarrierRef.current = next;
      setQiBarrier(next);
      if (sourceLabel) {
        addFloatingText(
          playerXRef.current + playerWidth / 2,
          playerYRef.current - 58,
          `💠 +${Math.round(amount)} Chân Khí (${sourceLabel})`,
          "#2dd4bf",
          11
        );
      }
    }
  };

  // Unleash Ngũ Hành Cộng Minh when Đạo Vận Ngũ Hành reaches 5/5 stacks and a skill is cast
  const triggerDaoResonanceIfFull = (skillLabel?: string) => {
    if (daoStacksRef.current < 5) return;
    daoStacksRef.current = 0;
    daoTimerRef.current = 0;
    setDaoStacks(0);

    const cx = playerXRef.current + playerWidth / 2;
    const cy = playerYRef.current + playerHeight / 2;
    const burstDmg = Math.max(25, Math.round(totalAtk * 1.85));

    const restoreMp = Math.max(4, Math.round(totalMaxMp * 0.12));
    pMPRef.current = Math.min(totalMaxMp, pMPRef.current + restoreMp);
    setPmp(pMPRef.current);
    grantQiBarrier(Math.round(maxQiBarrier * 0.25));

    soundEffects.playReaction();
    applyScreenShake(8);
    addFloorRipple(cx, groundY + 18, "#2dd4bf", 190);
    addVisualParticles(cx, cy, "#fde047", "gold", 28, 5.8);
    addElementalParticles(cx, cy, currentLinhCan.element, 24, true, 0);
    addFloatingText(
      cx,
      playerYRef.current - 62,
      `☯️ NGŨ HÀNH CỘNG MINH! (${skillLabel || "Kỹ Năng"})`,
      "#5eead4",
      16,
      true,
      "#0d9488"
    );
    combatSyncManager.addLog(
      "INFO",
      "Đạo Vận",
      `Giải phóng 5 tầng [Đạo Vận Ngũ Hành] tạo Ngũ Hành Cộng Minh gây ${burstDmg} sát thương diện rộng!`
    );

    enemiesRef.current.forEach((en) => {
      if (en.hp > 0 && !en.isDead && Math.abs((en.x + en.width / 2) - cx) <= 240) {
        dealDamageToEnemy(en, burstDmg, true, currentLinhCan.element);
      }
    });
  };

  // Switch Combat Stance (Tâm Pháp Chiến Đấu - Q)
  const handleSetCombatStance = (nextStance: CombatStance) => {
    if (combatStanceRef.current === nextStance) return;
    combatStanceRef.current = nextStance;
    setCombatStance(nextStance);
    soundEffects.playClick();
    const cfg = STANCE_CONFIGS[nextStance];
    const color =
      nextStance === "CUONG_SAT" ? "#fb7185" : nextStance === "HUYEN_VU" ? "#38bdf8" : "#fbbf24";
    addFloatingText(
      playerXRef.current + playerWidth / 2,
      playerYRef.current - 44,
      `${cfg.icon} TÂM PHÁP: ${cfg.name.toUpperCase()}`,
      color,
      14,
      true
    );
    if (nextStance === "HUYEN_VU") {
      grantQiBarrier(Math.round(maxQiBarrier * 0.5), "Huyền Vũ");
    }
    combatSyncManager.addLog("INFO", "Tâm Pháp", `Chuyển sang Tâm Pháp [${cfg.name}] (${cfg.shortDesc}).`);
  };

  const handleCycleCombatStance = () => {
    const order: CombatStance[] = ["TRUNG_DUNG", "CUONG_SAT", "HUYEN_VU"];
    const nextIdx = (order.indexOf(combatStanceRef.current) + 1) % order.length;
    handleSetCombatStance(order[nextIdx]);
  };

  // Safe Incoming Player Damage Handler with Hộ Thể Chân Khí + Lv20 Bất Tử Kim Thân (Immortal Soul)
  const applyPlayerIncomingDamage = (rawAbsorbed: number): number => {
    if (immortalInvulRef.current > 0) {
      return 0;
    }

    let remainingDamage = rawAbsorbed;
    if (qiBarrierRef.current > 0 && remainingDamage > 0) {
      const blocked = Math.min(qiBarrierRef.current, remainingDamage);
      qiBarrierRef.current = Math.max(0, qiBarrierRef.current - blocked);
      setQiBarrier(qiBarrierRef.current);
      remainingDamage -= blocked;

      const cx = playerXRef.current + playerWidth / 2;
      if (qiBarrierRef.current === 0) {
        addFloorRipple(cx, groundY + 18, "#2dd4bf", 85);
        addFloatingText(cx, playerYRef.current - 34, "💠 VỠ CHÂN KHÍ HỘ THỂ!", "#5eead4", 12, true);
      } else if (remainingDamage <= 0) {
        addFloatingText(cx, playerYRef.current - 18, `💠 Chân Khí Đỡ -${blocked}`, "#2dd4bf", 12);
      }
    }

    if (remainingDamage <= 0) {
      return 0;
    }

    const currentHp = pHPRef.current;
    if (remainingDamage >= currentHp && talentBonuses.immortalSoul && immortalSoulCdRef.current <= 0) {
      immortalSoulCdRef.current = 2700; // 45s cooldown
      immortalInvulRef.current = 120; // 2s invulnerability
      setImmortalCdSec(45);
      const savedHp = Math.max(1, Math.round(totalMaxHp * 0.15));
      pHPRef.current = savedHp;
      setPhp(savedHp);
      soundEffects.playBreakthrough();
      applyScreenShake(9);
      const cx = playerXRef.current + playerWidth / 2;
      const cy = playerYRef.current + playerHeight / 2;
      addFloorRipple(cx, groundY + 18, "#fde047", 120);
      addVisualParticles(cx, cy, "#fde047", "gold", 28, 5.5);
      addFloatingText(cx, playerYRef.current - 46, "🕊️ BẤT TỬ KIM THÂN! (Bất Tử 2s)", "#fde047", 16, true, "#f59e0b");
      combatSyncManager.addLog("INFO", "Thiên Phú", "Kích hoạt [Bất Tử Kim Thân] — thoát hiểm khỏi đòn chí tử!");
      enemiesRef.current.forEach((en) => {
        const dist = (en.x + en.width / 2) - cx;
        if (Math.abs(dist) < 165) {
          const push = dist >= 0 ? 1 : -1;
          en.x = Math.max(20, Math.min(LOGICAL_WIDTH - en.width - 20, en.x + push * 90));
          en.stunnedTimer = Math.max(en.stunnedTimer || 0, 45);
        }
      });
      return 0;
    }
    pHPRef.current = Math.max(0, currentHp - remainingDamage);
    setPhp(pHPRef.current);
    return remainingDamage;
  };

  // Trigger Combat Power Surge (5+ hits untouched sequence)
  const triggerPowerSurge = () => {
    setIsPowerSurgeActive(true);
    soundEffects.playBreakthrough();
    triggerHitImpact(true, true);

    addFloatingText(
      playerXRef.current + playerWidth / 2,
      playerYRef.current - 55,
      `⚡ LINH KHÍ BẠO PHÁ! (${untouchedHitStreakRef.current}+ TRẢM LIÊN HOÀN)`,
      "#fde047",
      16,
      true
    );

    addElementalParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, currentLinhCan.element, 40, true, 0);
    addVisualParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, "#fde047", "gold", 25, 6);

    if (powerSurgeTimerRef.current) clearTimeout(powerSurgeTimerRef.current);
    powerSurgeTimerRef.current = setTimeout(() => {
      setIsPowerSurgeActive(false);
    }, 500); // 0.5s duration saturation boost
  };

  // High-Intensity Elemental Resonance State (< 3.0s temporary effect around player on Crit or Thần Thông)
  interface ElementalResonanceVisual {
    active: boolean;
    element: ElementType;
    triggerReason: "CRIT" | "THAN_THONG";
    intensity: number;
    durationMs: number;
    startTime: number;
    expiresAt: number;
  }

  const [elementalResonanceState, setElementalResonanceState] = useState<ElementalResonanceVisual | null>(null);
  const elementalResonanceRef = useRef<ElementalResonanceVisual | null>(null);
  const resonanceClearTimerRef = useRef<NodeJS.Timeout | null>(null);

  const triggerElementalResonance = (
    element: ElementType,
    reason: "CRIT" | "THAN_THONG",
    durationMs: number = 2500
  ) => {
    const now = Date.now();
    const newState: ElementalResonanceVisual = {
      active: true,
      element,
      triggerReason: reason,
      intensity: reason === "THAN_THONG" ? 1.0 : 0.85,
      durationMs,
      startTime: now,
      expiresAt: now + durationMs,
    };
    elementalResonanceRef.current = newState;
    setElementalResonanceState(newState);

    if (resonanceClearTimerRef.current) {
      clearTimeout(resonanceClearTimerRef.current);
    }
    resonanceClearTimerRef.current = setTimeout(() => {
      if (elementalResonanceRef.current && elementalResonanceRef.current.expiresAt <= Date.now()) {
        elementalResonanceRef.current = null;
        setElementalResonanceState(null);
      }
    }, durationMs + 100);

    // Dynamic floating announcement above player
    const elementNames: Record<ElementType, { name: string; icon: string; color: string }> = {
      [ElementType.KIM]: { name: "CỘNG HƯỞNG KIM LINH", icon: "🗡️", color: "#fef08a" },
      [ElementType.MOC]: { name: "CỘNG HƯỞNG MỘC LINH", icon: "🌱", color: "#6ee7b7" },
      [ElementType.THUY]: { name: "CỘNG HƯỞNG THỦY LINH", icon: "❄️", color: "#67e8f9" },
      [ElementType.HOA]: { name: "CỘNG HƯỞNG HỎA LINH", icon: "🔥", color: "#fda4af" },
      [ElementType.THO]: { name: "CỘNG HƯỞNG THỔ LINH", icon: "🪨", color: "#fed7aa" },
    };
    const cfg = elementNames[element] || elementNames[ElementType.KIM];
    const reasonLabel = reason === "THAN_THONG" ? "THẦN THÔNG" : "BẠO KÍCH";
    addFloatingText(
      playerXRef.current + playerWidth / 2,
      playerYRef.current - 46,
      `⚡ ${cfg.icon} ${cfg.name} (${reasonLabel})!`,
      cfg.color,
      16,
      true,
      cfg.color
    );
  };

  // Subscribe to global combat sync manager boss damage events to trigger screen-shake & particle burst
  // ONLY for elite-tier Boss targets
  useEffect(() => {
    const unsub = combatSyncManager.onBossDamage((event) => {
      // 1. Capped Screen Shake & Hit Impact Flash
      applyScreenShake(10);
      if (getEffectiveShakeMultiplier(uiSettingsRef.current) > 0) {
        setHitShakeType("HEAVY");
        setScreenFlash(true);
        if (hitShakeTimerRef.current) clearTimeout(hitShakeTimerRef.current);
        hitShakeTimerRef.current = setTimeout(() => {
          setHitShakeType(null);
          setScreenFlash(false);
        }, 220);
      }

      // 2. Identify boss position or arena focal center
      const bossEnemy = enemiesRef.current.find(e => e.isBoss);
      const bx = bossEnemy ? bossEnemy.x + bossEnemy.width / 2 : 680;
      const by = bossEnemy ? bossEnemy.y + bossEnemy.height / 2 : (groundY - 30);
      const bElement = bossEnemy ? bossEnemy.element : ElementType.HOA;

      // 3. High-velocity multi-layer particle burst
      addVisualParticles(bx, by, "#fbbf24", "gold", 36, 7.5);
      addVisualParticles(bx, by, "#ffffff", "spark", 26, 8.5);
      addVisualParticles(bx, by, "#f43f5e", "fire", 28, 6.2);
      addElementalParticles(bx, by, bElement, 42, true, 0);

      // 4. Ground shockwave ripple
      addFloorRipple(bx, groundY + 16, "#f43f5e", 125);

      // 5. Floating critical boss-strike text
      addFloatingText(
        bx + (Math.random() - 0.5) * 24,
        by - 38,
        `💥 TRỌNG THƯƠNG YÊU VƯƠNG! -${event.damage.toLocaleString("vi-VN")}`,
        "#f43f5e",
        22,
        true,
        "#fbbf24"
      );

      // 6. Resounding breakthrough / impact sound
      soundEffects.playBreakthrough();
    });

    return () => {
      unsub();
    };
  }, []);

  // Trigger hit impact (capped screen shake + flash overlay)
  const triggerHitImpact = (isCrit: boolean = false, isHeavy: boolean = false) => {
    const shakeVal = isCrit ? 10 : isHeavy ? 7 : 4;
    applyScreenShake(shakeVal);

    if (getEffectiveShakeMultiplier(uiSettingsRef.current) <= 0) {
      return;
    }

    // Critical hits trigger heavy screen shake animation from index.css
    setHitShakeType(isCrit || isHeavy ? "HEAVY" : "NORMAL");
    if (hitShakeTimerRef.current) clearTimeout(hitShakeTimerRef.current);
    hitShakeTimerRef.current = setTimeout(() => {
      setHitShakeType(null);
    }, isCrit ? 320 : isHeavy ? 260 : 180);

    if (isCrit || isHeavy) {
      setScreenFlash(true);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      flashTimerRef.current = setTimeout(() => {
        setScreenFlash(false);
      }, 140);
    }
  };

  // Add sword slash arc visual effect
  const addSlashEffect = (
    x: number,
    y: number,
    color: string,
    isCrit: boolean = false,
    isHeavy: boolean = false
  ) => {
    const angle = (Math.random() - 0.5) * (Math.PI / 1.8);
    const length = isHeavy ? 90 + Math.random() * 30 : 60 + Math.random() * 25;

    slashEffectsRef.current.push({
      id: Math.random().toString(),
      x,
      y,
      angle,
      length,
      color,
      coreColor: isCrit ? "#ffffff" : "#fef08a",
      life: 1.0,
      maxLife: isHeavy ? 14 : 10,
      isCrit,
      scale: isHeavy ? 1.4 : 1.0,
      type: isCrit ? "X_SLASH" : "SLASH"
    });

    if (isCrit) {
      slashEffectsRef.current.push({
        id: Math.random().toString(),
        x,
        y,
        angle: angle + Math.PI * 0.45,
        length: length * 0.9,
        color: "#fbbf24",
        coreColor: "#ffffff",
        life: 1.0,
        maxLife: 12,
        isCrit: true,
        scale: 1.25,
        type: "X_SLASH"
      });
    }
  };

  // Sync local HP/MP when playerStats prop updates from parent (e.g. pills, breakthrough, level up)
  useEffect(() => {
    if (playerStats.hp !== undefined) {
      pHPRef.current = Math.min(totalMaxHp, playerStats.hp);
      setPhp(pHPRef.current);
    }
    if (playerStats.mp !== undefined) {
      pMPRef.current = Math.min(totalMaxMp, playerStats.mp);
      setPmp(pMPRef.current);
    }
  }, [playerStats.hp, playerStats.mp, totalMaxHp, totalMaxMp]);

  // Sync HP when equipment changes (clamp to totalMaxHp without auto-increasing)
  useEffect(() => {
    pHPRef.current = Math.min(totalMaxHp, pHPRef.current);
    setPhp(pHPRef.current);
  }, [equippedItems, totalMaxHp]);

  // Passively regen MP and HP (HP only regenerates during Meditation)
  useEffect(() => {
    const timer = setInterval(() => {
      let hpChanged = false;
      let mpChanged = false;

      if (isMeditating) {
        // HP and MP regen during Meditation (Thiền định)
        const nextHp = Math.min(totalMaxHp, pHPRef.current + Math.max(1, Math.round(totalMaxHp * 0.05)));
        if (nextHp !== pHPRef.current) {
          pHPRef.current = nextHp;
          hpChanged = true;
        }
        const nextMp = Math.min(totalMaxMp, pMPRef.current + Math.max(1, Math.round(totalMaxMp * 0.08)));
        if (nextMp !== pMPRef.current) {
          pMPRef.current = nextMp;
          mpChanged = true;
        }

        // Reset combo during meditation
        if (comboCountRef.current > 0) {
          comboCountRef.current = 0;
          comboTimerRef.current = 0;
          setComboCount(0);
          setComboTimer(0);
        }
      } else {
        // Normal state when not meditating: HP does NOT auto-increase.
        // MP slowly regens if below max
        if (pMPRef.current < totalMaxMp) {
          pMPRef.current = Math.min(totalMaxMp, pMPRef.current + Math.max(1, Math.round(totalMaxMp * 0.012)));
          mpChanged = true;
        }
      }

      if (hpChanged) setPhp(pHPRef.current);
      if (mpChanged) setPmp(pMPRef.current);

      if ((hpChanged || mpChanged) && onUpdateHpMp) {
        onUpdateHpMp(pHPRef.current, totalMaxHp, pMPRef.current, totalMaxMp);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [totalMaxHp, totalMaxMp, isMeditating, onUpdateHpMp]);

  // Unified stale-free keyboard listener with 180ms ARPG input buffer
  const keyboardActionsRef = useRef({
    attack: () => {},
    skill1: () => {},
    skill2: () => {},
    skill3: () => {},
    parry: () => {},
    dash: () => {},
    cycleStance: () => {},
    overdrive: () => {},
    comboFinisher: () => {},
    hpPill: () => {},
    mpPill: () => {},
    buffTalisman: () => {},
    toggleMount: () => {},
    toggleAuto: () => {},
    toggleZen: () => {},
    canAct: () => true,
    isSkill1Cd: () => false,
    isSkill2Cd: () => false,
    isSkill3Cd: () => false,
    isParryCd: () => false,
    isDashCd: () => false,
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      const key = e.key.toLowerCase();
      keysRef.current[key] = true;
      const acts = keyboardActionsRef.current;

      if (key === "j") {
        if (hitstopMsRef.current > 0) {
          bufferedActionRef.current = { type: "ATTACK", expiresAt: Date.now() + 180 };
        } else {
          acts.attack();
        }
      } else if (key === "k") {
        if (acts.isSkill1Cd() || hitstopMsRef.current > 0) {
          bufferedActionRef.current = { type: "SKILL1", expiresAt: Date.now() + 180 };
        } else {
          acts.skill1();
        }
      } else if (key === "l") {
        if (acts.isSkill2Cd() || hitstopMsRef.current > 0) {
          bufferedActionRef.current = { type: "SKILL2", expiresAt: Date.now() + 180 };
        } else {
          acts.skill2();
        }
      } else if (key === "i") {
        if (acts.isSkill3Cd() || hitstopMsRef.current > 0) {
          bufferedActionRef.current = { type: "SKILL3", expiresAt: Date.now() + 180 };
        } else {
          acts.skill3();
        }
      } else if (key === "f") {
        if (acts.isParryCd() || hitstopMsRef.current > 0) {
          bufferedActionRef.current = { type: "PARRY", expiresAt: Date.now() + 180 };
        } else {
          acts.parry();
        }
      } else if (key === "q") {
        acts.cycleStance();
      } else if (key === "r") {
        acts.overdrive();
      } else if (key === "x") {
        acts.comboFinisher();
      } else if (key === "1") {
        acts.hpPill();
      } else if (key === "2") {
        acts.mpPill();
      } else if (key === "3") {
        acts.buffTalisman();
      } else if (key === "m") {
        acts.toggleMount();
      } else if (key === "t" || key === "z") {
        acts.toggleAuto();
      } else if (key === "b") {
        acts.toggleZen();
      } else if (key === " ") {
        e.preventDefault();
        if (acts.isDashCd() || hitstopMsRef.current > 0) {
          bufferedActionRef.current = { type: "DASH", expiresAt: Date.now() + 180 };
        } else {
          acts.dash();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysRef.current[key] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Spawns dust/ground splash particles
  const addVisualParticles = (
    x: number,
    y: number,
    color: string,
    type: Particle["type"],
    count: number = 8,
    customSpeed: number = 2
  ) => {
    const scaledCount = Math.max(1, Math.round(count * getEffectiveVfxScale(uiSettingsRef.current)));
    for (let i = 0; i < scaledCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.2 + Math.random() * 0.8) * customSpeed;
      pushParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (type === "fire" || type === "leaf" ? 1 : 0),
        color,
        size: Math.random() * 3 + 2,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.03,
        type
      });
    }
  };

  // Spawns rich elemental hack-and-slash particles tailored for KIM, MOC, THUY, HOA, THO
  const addElementalParticles = (
    x: number,
    y: number,
    element: ElementType,
    count: number = 18,
    isSkill: boolean = false,
    dirX: number = 0
  ) => {
    const speedMult = isSkill ? 1.8 : 1.2;
    const baseSpeed = isSkill ? 4.5 : 3.0;
    const scaledCount = Math.max(1, Math.round(count * getEffectiveVfxScale(uiSettingsRef.current)));

    for (let i = 0; i < scaledCount; i++) {
      const angle = dirX !== 0 
        ? (dirX > 0 ? -Math.PI / 4 : (5 * Math.PI) / 4) + (Math.random() - 0.5) * (Math.PI / 1.3)
        : Math.random() * Math.PI * 2;

      const speed = (0.3 + Math.random() * 0.9) * baseSpeed * speedMult;
      const vx = Math.cos(angle) * speed + dirX * 1.8;
      const vy = Math.sin(angle) * speed;

      switch (element) {
        case ElementType.KIM: {
          // KIM (Gold/Metal): Sharp sword sparks, razor bursts & glowing 4-point stars
          const pRoll = Math.random();
          const pType: Particle["type"] = pRoll < 0.45 ? "spark" : pRoll < 0.8 ? "gold" : "dust";
          const color = pRoll < 0.45 ? "#fbbf24" : pRoll < 0.8 ? "#fef08a" : "#f59e0b";
          pushParticle({
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 14,
            vx,
            vy,
            color,
            size: (pType === "gold" ? 3.8 : 2.5) * (isSkill ? 1.4 : 1.0),
            life: 1.0,
            decay: 0.022 + Math.random() * 0.025,
            type: pType
          });
          break;
        }
        case ElementType.MOC: {
          // MOC (Wood/Nature): Emerald leaf petals, vine spores & swirling vitality
          const pRoll = Math.random();
          const pType: Particle["type"] = pRoll < 0.65 ? "leaf" : "dust";
          const color = pRoll < 0.4 ? "#34d399" : pRoll < 0.8 ? "#10b981" : "#a7f3d0";
          pushParticle({
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 14,
            vx,
            vy: vy - 1.2,
            color,
            size: (pType === "leaf" ? 3.5 : 2.2) * (isSkill ? 1.4 : 1.0),
            life: 1.0,
            decay: 0.018 + Math.random() * 0.025,
            type: pType
          });
          break;
        }
        case ElementType.THUY: {
          // THUY (Water/Ice): Diamond ice crystals, aqua splash droplets, and falling snow
          const pRoll = Math.random();
          const pType: Particle["type"] = pRoll < 0.45 ? "ice" : pRoll < 0.8 ? "snow" : "dust";
          const color = pRoll < 0.4 ? "#38bdf8" : pRoll < 0.8 ? "#e0f2fe" : "#bae6fd";
          pushParticle({
            x: x + (Math.random() - 0.5) * 20,
            y: y + (Math.random() - 0.5) * 20,
            vx: vx * 0.8 + (Math.random() - 0.5) * 1.5,
            vy: pType === "snow" ? 1.0 + Math.random() * 2.0 : vy,
            color,
            size: (pType === "ice" ? 3.5 : pType === "snow" ? 4.2 : 2.0) * (isSkill ? 1.4 : 1.0),
            life: 1.0,
            decay: 0.015 + Math.random() * 0.02,
            type: pType,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.08,
            phase: Math.random() * Math.PI * 2,
          });
          break;
        }
        case ElementType.HOA: {
          // HOA (Fire/Flame): Rising flame cones, burning embers & explosive sparks
          const pRoll = Math.random();
          const pType: Particle["type"] = pRoll < 0.4 ? "fire" : pRoll < 0.75 ? "ember" : "spark";
          const color = pRoll < 0.4 ? "#f43f5e" : pRoll < 0.75 ? "#fb923c" : "#fef08a";
          pushParticle({
            x: x + (Math.random() - 0.5) * 20,
            y: y + (Math.random() - 0.5) * 20,
            vx: vx * 0.75 + (Math.random() - 0.5) * 1.8,
            vy: pType === "ember" ? -2.2 - Math.random() * 2.8 : vy - 1.6,
            color,
            size: (pType === "fire" ? 4.5 : pType === "ember" ? 3.8 : 2.6) * (isSkill ? 1.4 : 1.0),
            life: 1.0,
            decay: 0.018 + Math.random() * 0.024,
            type: pType,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.1,
            phase: Math.random() * Math.PI * 2,
          });
          break;
        }
        case ElementType.THO: {
          // THO (Earth/Stone): Jagged rock debris, stone fragments & earth dust
          const pRoll = Math.random();
          const pType: Particle["type"] = pRoll < 0.6 ? "earth" : "dust";
          const color = pRoll < 0.4 ? "#f97316" : pRoll < 0.8 ? "#d97706" : "#fed7aa";
          pushParticle({
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 14,
            vx,
            vy: vy + 0.8,
            color,
            size: (pType === "earth" ? 4.0 : 2.4) * (isSkill ? 1.4 : 1.0),
            life: 1.0,
            decay: 0.022 + Math.random() * 0.028,
            type: pType
          });
          break;
        }
      }
    }
  };

  // Dedicated Particle System for Ice Skills: Cascading Falling Snowflakes
  const spawnIceSnowfallParticles = (originX: number, originY: number, count: number = 35) => {
    const scaledCount = Math.max(2, Math.round(count * getEffectiveVfxScale(uiSettingsRef.current)));
    for (let i = 0; i < scaledCount; i++) {
      const offsetX = (Math.random() - 0.5) * 220;
      const offsetY = -Math.random() * 90 - 10;
      const pColorRoll = Math.random();
      const color = pColorRoll < 0.35 ? "#e0f2fe" : pColorRoll < 0.75 ? "#38bdf8" : "#ffffff";

      pushParticle({
        x: originX + offsetX,
        y: originY + offsetY,
        vx: (Math.random() - 0.5) * 1.8,
        vy: 1.2 + Math.random() * 2.4, // Falling downward
        color,
        size: Math.random() * 4.8 + 2.5,
        life: 1.0,
        decay: 0.01 + Math.random() * 0.014,
        type: "snow",
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.08,
        phase: Math.random() * Math.PI * 2,
      });
    }
  };

  // Dedicated Particle System for Fire Skills: Rising Burning Embers
  const spawnFireRisingEmbersParticles = (originX: number, originY: number, count: number = 35) => {
    const scaledCount = Math.max(2, Math.round(count * getEffectiveVfxScale(uiSettingsRef.current)));
    for (let i = 0; i < scaledCount; i++) {
      const offsetX = (Math.random() - 0.5) * 160;
      const offsetY = (Math.random() - 0.5) * 30;
      const pColorRoll = Math.random();
      const color = pColorRoll < 0.35 ? "#f59e0b" : pColorRoll < 0.75 ? "#ef4444" : "#fbbf24";

      pushParticle({
        x: originX + offsetX,
        y: originY + offsetY,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -2.0 - Math.random() * 3.2, // Rising upward
        color,
        size: Math.random() * 4.2 + 2.0,
        life: 1.0,
        decay: 0.013 + Math.random() * 0.018,
        type: "ember",
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.12,
        phase: Math.random() * Math.PI * 2,
      });
    }
  };

  // High-Density Elemental Particle Spectacle for Divine Abilities (Thần Thông)
  const triggerDivineAbilityElementalParticles = (
    originX: number,
    originY: number,
    element: ElementType,
    skillName: string
  ) => {
    switch (element) {
      case ElementType.KIM: {
        for (let i = 0; i < 55; i++) {
          const angle = (i / 55) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
          const speed = 3.5 + Math.random() * 6.5;
          const pType: Particle["type"] = i % 2 === 0 ? "spark" : "gold";
          pushParticle({
            x: originX,
            y: originY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: i % 3 === 0 ? "#fef08a" : i % 3 === 1 ? "#fbbf24" : "#ffffff",
            size: 3.5 + Math.random() * 3.5,
            life: 1.0,
            decay: 0.016 + Math.random() * 0.02,
            type: pType,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.2,
          });
        }
        break;
      }
      case ElementType.MOC: {
        for (let i = 0; i < 50; i++) {
          const angle = (i / 50) * Math.PI * 4;
          const dist = 10 + i * 2.2;
          const speed = 2.0 + Math.random() * 4.5;
          pushParticle({
            x: originX + Math.cos(angle) * (dist * 0.2),
            y: originY + Math.sin(angle) * (dist * 0.2),
            vx: Math.cos(angle + Math.PI / 2) * speed * 0.8 + (Math.random() - 0.5) * 2,
            vy: Math.sin(angle + Math.PI / 2) * speed * 0.8 - 1.5,
            color: i % 3 === 0 ? "#34d399" : i % 3 === 1 ? "#10b981" : "#a7f3d0",
            size: 3.2 + Math.random() * 3.2,
            life: 1.0,
            decay: 0.014 + Math.random() * 0.018,
            type: "leaf",
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.15,
          });
        }
        break;
      }
      case ElementType.THUY: {
        for (let i = 0; i < 55; i++) {
          const angle = (i / 55) * Math.PI * 2;
          const speed = 3.0 + Math.random() * 5.5;
          pushParticle({
            x: originX + (Math.random() - 0.5) * 20,
            y: originY + (Math.random() - 0.5) * 20,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: i % 3 === 0 ? "#38bdf8" : i % 3 === 1 ? "#e0f2fe" : "#a5f3fc",
            size: 3.5 + Math.random() * 3.5,
            life: 1.0,
            decay: 0.015 + Math.random() * 0.02,
            type: i % 2 === 0 ? "ice" : "snow",
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.1,
          });
        }
        spawnIceSnowfallParticles(originX, originY - 120, 45);
        break;
      }
      case ElementType.HOA: {
        for (let i = 0; i < 60; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.5 + Math.random() * 6.0;
          pushParticle({
            x: originX + (Math.random() - 0.5) * 25,
            y: originY + (Math.random() - 0.5) * 25,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.5,
            color: i % 3 === 0 ? "#f43f5e" : i % 3 === 1 ? "#fb923c" : "#fef08a",
            size: 3.8 + Math.random() * 3.8,
            life: 1.0,
            decay: 0.016 + Math.random() * 0.022,
            type: i % 2 === 0 ? "fire" : "ember",
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.18,
          });
        }
        spawnFireRisingEmbersParticles(originX, originY, 45);
        break;
      }
      case ElementType.THO: {
        for (let i = 0; i < 50; i++) {
          const angle = -Math.PI + (i / 50) * Math.PI;
          const speed = 3.0 + Math.random() * 5.0;
          pushParticle({
            x: originX + (Math.random() - 0.5) * 35,
            y: originY + (Math.random() - 0.5) * 15,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: i % 3 === 0 ? "#f97316" : i % 3 === 1 ? "#d97706" : "#fed7aa",
            size: 4.2 + Math.random() * 3.8,
            life: 1.0,
            decay: 0.018 + Math.random() * 0.025,
            type: "earth",
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.12,
          });
        }
        break;
      }
    }
  };

  // Add damage text
  const addFloatingText = (
    x: number,
    y: number,
    text: string,
    color: string,
    size: number = 14,
    isCrit: boolean = false,
    glowColor?: string
  ) => {
    const vx = (Math.random() - 0.5) * (isCrit ? 2.8 : 1.8);
    const vy = isCrit ? -3.5 - Math.random() * 1.5 : -2.2 - Math.random() * 1.2;

    floatingTextsRef.current.push({
      id: Math.random().toString(),
      x,
      y,
      text,
      color,
      size,
      life: 1.0,
      vx,
      vy,
      isCrit,
      glowColor
    });
  };

  // Trigger screen-wide particle spectacles (Cherry blossoms, thunder streaks, celestial swords, meteors, blizzard, tectonic runes)
  const triggerScreenWideEffect = (
    type: ScreenEffectType,
    element: ElementType,
    skillName: string,
    intensity: "LIGHT" | "HEAVY" | "ULTIMATE" = "HEAVY"
  ) => {
    const cWidth = LOGICAL_WIDTH;
    const cHeight = LOGICAL_HEIGHT;
    const vfxScale = getEffectiveVfxScale(uiSettingsRef.current);

    const baseCount = intensity === "ULTIMATE" ? 75 : intensity === "HEAVY" ? 50 : 28;
    const count = Math.max(6, Math.round(baseCount * vfxScale));
    const particles: ScreenWideParticle[] = [];

    const tintColor = {
      KIM: "rgba(250, 204, 21, 0.22)",
      MOC: "rgba(52, 211, 153, 0.22)",
      THUY: "rgba(56, 189, 248, 0.22)",
      HOA: "rgba(244, 63, 94, 0.25)",
      THO: "rgba(249, 115, 22, 0.22)",
    }[element] || "rgba(255, 255, 255, 0.2)";

    if (type === "CHERRY_BLOSSOM") {
      // Sakura petals fluttering across whole canvas
      for (let i = 0; i < count; i++) {
        const pColorRoll = Math.random();
        const pColor =
          pColorRoll < 0.45
            ? "#fbcfe8" // soft pink
            : pColorRoll < 0.75
            ? "#f472b6" // bright sakura pink
            : pColorRoll < 0.9
            ? "#fda4af" // rose petal
            : element === ElementType.MOC
            ? "#a7f3d0"
            : "#ffffff"; // ethereal green/white accent

        particles.push({
          x: Math.random() * (cWidth + 140) - 70,
          y: Math.random() * (cHeight + 60) - 60,
          vx: 1.2 + Math.random() * 2.4,
          vy: 0.6 + Math.random() * 1.8,
          size: Math.random() * 5 + 4,
          color: pColor,
          glowColor: "#f472b6",
          alpha: 1.0,
          life: 1.0,
          decay: 0.008 + Math.random() * 0.012,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.08,
          type: "CHERRY_BLOSSOM",
          phase: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.05 + Math.random() * 0.05,
        });
      }
    } else if (type === "THUNDER_STREAK") {
      // Multi-segmented electric lightning bolts ripping across the screen + sparks
      const numBolts = Math.max(2, Math.round((intensity === "ULTIMATE" ? 10 : intensity === "HEAVY" ? 6 : 3) * vfxScale));
      for (let b = 0; b < numBolts; b++) {
        const startX = (Math.random() * 0.9 + 0.05) * cWidth;
        const startY = -10;
        const endY = cHeight * 0.85 + Math.random() * 40;
        const numSegments = 7 + Math.floor(Math.random() * 5);
        const segH = (endY - startY) / numSegments;

        const segments: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
        let curX = startX;
        for (let s = 1; s <= numSegments; s++) {
          curX += (Math.random() - 0.5) * 65;
          segments.push({ x: curX, y: startY + s * segH });
        }

        // 1-2 branch side bolts
        const branchSegments: Array<Array<{ x: number; y: number }>> = [];
        if (Math.random() < 0.85) {
          const branchStartIdx = 2 + Math.floor(Math.random() * 3);
          if (segments[branchStartIdx]) {
            const branch: Array<{ x: number; y: number }> = [segments[branchStartIdx]];
            let bX = segments[branchStartIdx].x;
            let bY = segments[branchStartIdx].y;
            const branchDir = Math.random() < 0.5 ? -1 : 1;
            for (let bs = 0; bs < 4; bs++) {
              bX += branchDir * (15 + Math.random() * 25);
              bY += 15 + Math.random() * 20;
              branch.push({ x: bX, y: bY });
            }
            branchSegments.push(branch);
          }
        }

        const boltColor =
          element === ElementType.THUY ? "#38bdf8" : element === ElementType.KIM ? "#fef08a" : "#c084fc";

        particles.push({
          x: startX,
          y: startY,
          vx: 0,
          vy: 0,
          size: 3.5 + Math.random() * 2.5,
          color: boltColor,
          coreColor: "#ffffff",
          glowColor: boltColor,
          alpha: 1.0,
          life: 1.0,
          decay: 0.045 + Math.random() * 0.035, // fast flash
          rotation: 0,
          rotSpeed: 0,
          type: "THUNDER_STREAK",
          segments,
          branchSegments,
        });
      }

      // Additional lightning spark bursts along screen
      const sparkCount = intensity === "ULTIMATE" ? 40 : 25;
      for (let sp = 0; sp < sparkCount; sp++) {
        particles.push({
          x: Math.random() * cWidth,
          y: Math.random() * cHeight * 0.9,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          size: Math.random() * 3 + 1.5,
          color: "#ffffff",
          glowColor: "#67e8f9",
          alpha: 1.0,
          life: 1.0,
          decay: 0.03 + Math.random() * 0.04,
          rotation: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 0.2,
          type: "THUNDER_STREAK",
        });
      }
    } else if (type === "CELESTIAL_SWORD") {
      // Ethereal flying swords raining downwards or soaring diagonally
      for (let i = 0; i < count; i++) {
        const startX = Math.random() * (cWidth + 200) - 100;
        const startY = Math.random() * -120 - 20;
        const swordAngle = Math.PI / 4 + (Math.random() - 0.5) * 0.3; // ~45 deg downward
        const speed = 7 + Math.random() * 7;
        particles.push({
          x: startX,
          y: startY,
          vx: Math.cos(swordAngle) * speed,
          vy: Math.sin(swordAngle) * speed,
          size: 14 + Math.random() * 10, // blade length
          color: Math.random() < 0.5 ? "#fef08a" : "#67e8f9",
          coreColor: "#ffffff",
          glowColor: "#facc15",
          alpha: 1.0,
          life: 1.0,
          decay: 0.012 + Math.random() * 0.016,
          rotation: swordAngle,
          rotSpeed: 0,
          type: "CELESTIAL_SWORD",
        });
      }
    } else if (type === "FIRE_METEOR") {
      // Blazing meteors and incandescent embers sweeping across
      for (let i = 0; i < count; i++) {
        const startX = Math.random() * (cWidth + 200) - 50;
        const startY = Math.random() * -100 - 20;
        const meteorAngle = (3 * Math.PI) / 4 + (Math.random() - 0.5) * 0.4;
        const speed = 5.5 + Math.random() * 6.5;
        const pColorRoll = Math.random();
        const pColor = pColorRoll < 0.4 ? "#f43f5e" : pColorRoll < 0.75 ? "#fb923c" : "#fef08a";
        particles.push({
          x: startX,
          y: startY,
          vx: Math.cos(meteorAngle) * speed,
          vy: Math.sin(meteorAngle) * speed,
          size: Math.random() * 7 + 4,
          color: pColor,
          coreColor: "#fff7ed",
          glowColor: "#f43f5e",
          alpha: 1.0,
          life: 1.0,
          decay: 0.012 + Math.random() * 0.018,
          rotation: meteorAngle,
          rotSpeed: 0,
          type: "FIRE_METEOR",
        });
      }
    } else if (type === "ICE_SNOWFLAKE") {
      // Crystalline 6-pointed hexagonal snowflakes & frost crystals
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * (cWidth + 80) - 40,
          y: Math.random() * (cHeight + 40) - 40,
          vx: 1.0 + Math.random() * 2.8,
          vy: 0.8 + Math.random() * 2.2,
          size: Math.random() * 6 + 3.5,
          color: Math.random() < 0.6 ? "#e0f2fe" : "#38bdf8",
          coreColor: "#ffffff",
          glowColor: "#0284c7",
          alpha: 1.0,
          life: 1.0,
          decay: 0.01 + Math.random() * 0.014,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.06,
          type: "ICE_SNOWFLAKE",
          phase: Math.random() * Math.PI * 2,
        });
      }
    } else if (type === "EARTH_RUNE") {
      // Ancient glowing talisman runes and gravity-defying tectonic shards
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * cWidth,
          y: cHeight * 0.7 + Math.random() * (cHeight * 0.3),
          vx: (Math.random() - 0.5) * 1.8,
          vy: -1.2 - Math.random() * 2.2, // floating upwards
          size: Math.random() * 7 + 5,
          color: Math.random() < 0.5 ? "#f97316" : "#fbbf24",
          coreColor: "#fef3c7",
          glowColor: "#d97706",
          alpha: 1.0,
          life: 1.0,
          decay: 0.011 + Math.random() * 0.015,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.04,
          type: "EARTH_RUNE",
        });
      }
    }

    const newEffect: ScreenWideVisualEffect = {
      id: Math.random().toString(),
      type,
      skillName,
      element,
      totalDuration: 90,
      remainingFrames: 90,
      tintColor,
      screenFlashIntensity: intensity === "ULTIMATE" ? 1.0 : intensity === "HEAVY" ? 0.7 : 0.4,
      particles,
    };

    screenWideEffectsRef.current.push(newEffect);
  };

  // Basic Attack action
  const handleAttackAction = () => {
    if (pHPRef.current <= 0 || isMeditating) return;

    lastCombatActionTimeRef.current = Date.now();
    soundEffects.playSlash();
    
    // Slash area logic
    const slashRange = 60;
    const slashX = playerXRef.current + (playerFacingRef.current === 1 ? playerWidth : -slashRange);
    const slashY = playerYRef.current;
    const slashWidth = slashRange;
    const slashHeight = playerHeight;

    // Visual slash particles & slash arc
    const particleColor = {
      KIM: "#f59e0b",
      MOC: "#10b981",
      THUY: "#06b6d4",
      HOA: "#f43f5e",
      THO: "#f97316"
    }[currentLinhCan.element];

    const slashArcX = playerXRef.current + playerWidth / 2 + playerFacingRef.current * 35;
    const slashArcY = playerYRef.current + playerHeight / 2;
    addSlashEffect(slashArcX, slashArcY, particleColor, false, false);
    triggerHitImpact(false, false);

    // Spawn element-specific hack-and-slash particle burst
    addElementalParticles(
      slashArcX,
      slashArcY,
      currentLinhCan.element,
      20,
      false,
      playerFacingRef.current
    );

    // Charge Battle Resonance HUD elemental bar on attack
    chargeElementResonance(currentLinhCan.element, 6);

    // Spawn combat floor decal ripple on ground
    addFloorRipple(slashArcX, groundY + 20, particleColor, 50);

    // Apply attack combat math on enemies inside range
    let hitAnyTarget = false;
    let isThirdHitStrike = false;
    const thirdHitBonusPct = buildAffixesRef.current.thirdHitElementalPct || 0;
    enemiesRef.current.forEach((enemy) => {
      if (
        enemy.x + enemy.width >= slashX &&
        enemy.x <= slashX + slashWidth &&
        enemy.y + enemy.height >= slashY &&
        enemy.y <= slashY + slashHeight
      ) {
        if (!hitAnyTarget) {
          hitAnyTarget = true;
          hitCounterRef.current = (hitCounterRef.current + 1) % 3;
          isThirdHitStrike = hitCounterRef.current === 0 && thirdHitBonusPct > 0;
        }
        const strikeDmg = isThirdHitStrike
          ? Math.round(totalAtk * (1 + thirdHitBonusPct / 100))
          : totalAtk;
        dealDamageToEnemy(enemy, strikeDmg, isThirdHitStrike, currentLinhCan.element);
        if (isThirdHitStrike) {
          addFloatingText(
            enemy.x + enemy.width / 2,
            enemy.y - 42,
            `✨ ĐÒN THỨ 3 NGŨ HÀNH (+${thirdHitBonusPct}%)!`,
            particleColor,
            13,
            true
          );
          addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, particleColor, "spark", 10, 4);
        }
      }
    });
  };

  // Skill 1 (Starting) action
  const handleSkill1Action = () => {
    if (pHPRef.current <= 0 || isMeditating) return;
    if (skill1CDRef.current > 0) return;

    lastCombatActionTimeRef.current = Date.now();

    const skill = currentLinhCan.startingSkill;
    const effectiveMpCost = Math.max(1, Math.round(skill.mpCost * (1 - talentBonuses.mpCostReductionPercent / 100)));
    if (pMPRef.current < effectiveMpCost) {
      addFloatingText(playerXRef.current, playerYRef.current - 20, "Hụt Linh Lực!", "#a855f7");
      soundEffects.playShield();
      return;
    }

    // Spend Mana
    pMPRef.current -= effectiveMpCost;
    setPmp(pMPRef.current);

    // Trigger Cooldown (applying combined CDR & Lv30 Echo Reset)
    const effectiveCd = Math.max(0.4, skill.cooldown * (1 - effectiveCdrPct / 100));
    if (talentBonuses.echoCooldownReset && Math.random() < 0.3) {
      skill1CDRef.current = 0;
      setSkill1CD(0);
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 54, "⏳ HƯ ẢNH LIÊN HOÀN! (Hồi 0s)", "#38bdf8", 13, true);
    } else {
      skill1CDRef.current = effectiveCd;
      setSkill1CD(effectiveCd);
    }

    // Trigger CSS Active Skill Animation Sequence Overlay
    const animObj1: ActiveSkillCSSAnim = {
      id: Math.random().toString(),
      skillId: skill.id,
      skillName: skill.name,
      element: currentLinhCan.element,
      x: playerXRef.current + playerWidth / 2,
      y: playerYRef.current + playerHeight / 2,
      icon: currentLinhCan.element === ElementType.KIM ? "🗡️" : currentLinhCan.element === ElementType.MOC ? "🌱" : currentLinhCan.element === ElementType.THUY ? "❄️" : currentLinhCan.element === ElementType.HOA ? "🔥" : "🪨",
      timestamp: Date.now()
    };
    setActiveSkillCSSAnims(prev => [...prev.filter(a => Date.now() - a.timestamp < 2500), animObj1]);

    // Trigger Sound
    if (currentLinhCan.element === ElementType.KIM) soundEffects.playSlash();
    else if (currentLinhCan.element === ElementType.MOC) soundEffects.playIce();
    else if (currentLinhCan.element === ElementType.THUY) soundEffects.playIce();
    else if (currentLinhCan.element === ElementType.HOA) soundEffects.playFire();
    else soundEffects.playShield();

    // Spawn Projectile or Area Damage
    const pVx = playerFacingRef.current * 10;
    const pY = playerYRef.current + playerHeight / 2;
    const pX = playerXRef.current + (playerFacingRef.current === 1 ? playerWidth : 0);

    const projectileColor = {
      KIM: "#fef08a",
      MOC: "#34d399",
      THUY: "#22d3ee",
      HOA: "#fb7185",
      THO: "#fb923c"
    }[currentLinhCan.element];

    const daoSkillMult1 = 1 + daoStacksRef.current * 0.08;
    projectilesRef.current.push({
      x: pX,
      y: pY,
      vx: pVx,
      vy: 0,
      radius: 12,
      color: projectileColor,
      isEnemy: false,
      damage: Math.round(totalAtk * skill.damageMultiplier * daoSkillMult1),
      element: currentLinhCan.element,
      trailColor: projectileColor + "44"
    });

    const skill1Type: Particle["type"] =
      currentLinhCan.element === ElementType.KIM ? "spark" :
      currentLinhCan.element === ElementType.MOC ? "leaf" :
      currentLinhCan.element === ElementType.THUY ? "ice" :
      currentLinhCan.element === ElementType.HOA ? "fire" : "earth";
    addVisualParticles(pX, pY, projectileColor, skill1Type, 20, 5);
    addElementalParticles(pX, pY, currentLinhCan.element, 25, true, playerFacingRef.current);

    // Screen-wide particle burst for Skill 1
    const s1ScreenEffect: ScreenEffectType =
      currentLinhCan.element === ElementType.KIM ? "THUNDER_STREAK" :
      currentLinhCan.element === ElementType.MOC ? "CHERRY_BLOSSOM" :
      currentLinhCan.element === ElementType.THUY ? "ICE_SNOWFLAKE" :
      currentLinhCan.element === ElementType.HOA ? "FIRE_METEOR" : "EARTH_RUNE";
    triggerScreenWideEffect(s1ScreenEffect, currentLinhCan.element, skill.name, "LIGHT");

    // Specific elemental particle systems for Ice (Snowfall) & Fire (Rising Embers)
    if (currentLinhCan.element === ElementType.THUY) {
      spawnIceSnowfallParticles(pX, pY, 35);
    } else if (currentLinhCan.element === ElementType.HOA) {
      spawnFireRisingEmbersParticles(pX, pY, 35);
    }

    // Spawn combat floor decal ripple on ground
    addFloorRipple(playerXRef.current + playerWidth / 2, groundY + 20, projectileColor, 75);
    triggerDaoResonanceIfFull(skill.name);
  };

  // Skill 2 (Ultimate) Action
  const handleSkill2Action = () => {
    if (pHPRef.current <= 0 || isMeditating) return;
    if (playerStats.level < 10) return; // Locked
    if (skill2CDRef.current > 0) return;

    lastCombatActionTimeRef.current = Date.now();

    const skill = currentLinhCan.ultimateSkill;
    const effectiveMpCost = Math.max(1, Math.round(skill.mpCost * (1 - talentBonuses.mpCostReductionPercent / 100)));
    if (pMPRef.current < effectiveMpCost) {
      addFloatingText(playerXRef.current, playerYRef.current - 20, "Hụt Linh Lực!", "#a855f7");
      soundEffects.playShield();
      return;
    }

    // Spend MP
    pMPRef.current -= effectiveMpCost;
    setPmp(pMPRef.current);

    // Cooldown (applying combined CDR & Lv30 Echo Reset)
    const effectiveCd = Math.max(1.0, skill.cooldown * (1 - effectiveCdrPct / 100));
    if (talentBonuses.echoCooldownReset && Math.random() < 0.3) {
      skill2CDRef.current = 0;
      setSkill2CD(0);
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 54, "⏳ HƯ ẢNH LIÊN HOÀN! (Hồi 0s)", "#38bdf8", 13, true);
    } else {
      skill2CDRef.current = effectiveCd;
      setSkill2CD(effectiveCd);
    }

    // Trigger CSS Active Skill Animation Sequence Overlay
    const animObj2: ActiveSkillCSSAnim = {
      id: Math.random().toString(),
      skillId: skill.id,
      skillName: skill.name,
      element: currentLinhCan.element,
      x: playerXRef.current + playerWidth / 2,
      y: playerYRef.current + playerHeight / 2,
      icon: "⚡",
      timestamp: Date.now()
    };
    setActiveSkillCSSAnims(prev => [...prev.filter(a => Date.now() - a.timestamp < 2500), animObj2]);

    // Play Breakthrough/Swell Sound
    soundEffects.playBreakthrough();

    // Capped Screen Shake & Mass Damage
    applyScreenShake(9, "set");

    // Trigger Screen-Wide Visual Particle Effect Spectacle for Ultimate Skill
    const s2ScreenEffect: ScreenEffectType =
      currentLinhCan.element === ElementType.KIM ? "THUNDER_STREAK" :
      currentLinhCan.element === ElementType.MOC ? "CHERRY_BLOSSOM" :
      currentLinhCan.element === ElementType.THUY ? "ICE_SNOWFLAKE" :
      currentLinhCan.element === ElementType.HOA ? "FIRE_METEOR" : "EARTH_RUNE";
    triggerScreenWideEffect(s2ScreenEffect, currentLinhCan.element, skill.name, "ULTIMATE");
    if (currentLinhCan.element === ElementType.KIM) {
      triggerScreenWideEffect("CELESTIAL_SWORD", currentLinhCan.element, skill.name, "HEAVY");
    }

    const ultimateColor = {
      KIM: "#fbfbfe",
      MOC: "#4ade80",
      THUY: "#38bdf8",
      HOA: "#f43f5e",
      THO: "#f97316"
    }[currentLinhCan.element];

    const skill2Type: Particle["type"] =
      currentLinhCan.element === ElementType.KIM ? "spark" :
      currentLinhCan.element === ElementType.MOC ? "leaf" :
      currentLinhCan.element === ElementType.THUY ? "ice" :
      currentLinhCan.element === ElementType.HOA ? "fire" : "earth";

    // Trigger visual explosions on ground & massive floor decal ripple
    addVisualParticles(playerXRef.current + playerWidth / 2, groundY, ultimateColor, skill2Type, 45, 6.5);
    addElementalParticles(playerXRef.current + playerWidth / 2, groundY, currentLinhCan.element, 60, true, 0);
    addFloorRipple(playerXRef.current + playerWidth / 2, groundY + 20, ultimateColor, 120);
    if (currentLinhCan.element === ElementType.THUY) {
      spawnIceSnowfallParticles(playerXRef.current + playerWidth / 2, groundY - 120, 60);
    } else if (currentLinhCan.element === ElementType.HOA) {
      spawnFireRisingEmbersParticles(playerXRef.current + playerWidth / 2, groundY, 60);
    }

    const daoSkillMult2 = 1 + daoStacksRef.current * 0.08;
    // Hit all enemies on screen
    enemiesRef.current.forEach((enemy) => {
      // simulate delay / splash effect
      setTimeout(() => {
        dealDamageToEnemy(enemy, Math.round(totalAtk * skill.damageMultiplier * daoSkillMult2), true, currentLinhCan.element);
        addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, ultimateColor, skill2Type, 12, 4);
        addElementalParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, currentLinhCan.element, 20, true, 0);
        addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, "#fbbf24", "gold", 6, 3);
      }, 100);
    });
    triggerDaoResonanceIfFull(skill.name);
  };

  // Skill 3 (Thần Thông Active Skill Tree) Action
  const handleSkill3Action = () => {
    if (pHPRef.current <= 0 || isMeditating) return;
    if (skill3CDRef.current > 0) return;

    const skill = CONG_PHAP_ACTIVE_SKILLS.find(s => s.id === playerStats.equippedActiveSkillId);
    if (!skill) {
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 45, "Chưa trang bị Thần Thông!", "#ef4444", 12);
      return;
    }

    const effectiveMpCost = Math.max(1, Math.round(skill.mpCost * (1 - talentBonuses.mpCostReductionPercent / 100)));
    if (pMPRef.current < effectiveMpCost) {
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 45, "Không đủ Linh Lực (MP)!", "#60a5fa", 12);
      soundEffects.playShield();
      return;
    }

    // Spend MP & trigger CD
    pMPRef.current -= effectiveMpCost;
    setPmp(pMPRef.current);
    const effectiveCd = Math.max(1.0, skill.cooldown * (1 - effectiveCdrPct / 100));
    if (talentBonuses.echoCooldownReset && Math.random() < 0.3) {
      skill3CDRef.current = 0;
      setSkill3CD(0);
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 58, "⏳ HƯ ẢNH LIÊN HOÀN! (Hồi 0s)", "#38bdf8", 13, true);
    } else {
      skill3CDRef.current = effectiveCd;
      setSkill3CD(skill3CDRef.current);
    }

    // Get skill mastery & effective damage multiplier (+ Đạo Vận Ngũ Hành stack scaling)
    const mastery = getSkillMastery(playerStats, skill.id);
    const daoSkillMult3 = 1 + daoStacksRef.current * 0.08;
    const effectiveMultiplier = getEffectiveDamageMultiplier(skill.damageMultiplier, mastery.level) * daoSkillMult3;

    // Grant Mastery XP
    if (onGainSkillMasteryXp) {
      onGainSkillMasteryXp(skill.id, XP_PER_SKILL_USE);
    }

    // Trigger CSS Active Skill Animation Sequence Overlay for Thần Thông
    const animObj3: ActiveSkillCSSAnim = {
      id: Math.random().toString(),
      skillId: skill.id,
      skillName: `${skill.name} (Lv.${mastery.level})`,
      element: skill.element,
      x: playerXRef.current + playerWidth / 2,
      y: playerYRef.current + playerHeight / 2,
      icon: skill.icon,
      timestamp: Date.now()
    };
    setActiveSkillCSSAnims(prev => [...prev.filter(a => Date.now() - a.timestamp < 2500), animObj3]);

    // Play sounds & effects
    lastCombatActionTimeRef.current = Date.now();
    soundEffects.playBreakthrough();
    applyScreenShake(8, "set");

    // Trigger high-intensity Elemental Resonance visual effect around player
    triggerElementalResonance(skill.element || currentLinhCan.element, "THAN_THONG", 3200);

    const skillColor = {
      KIM: "#fbbf24",
      MOC: "#10b981",
      THUY: "#06b6d4",
      HOA: "#f43f5e",
      THO: "#f97316"
    }[skill.element];

    // Spawn combat floor decal ripple on ground
    addFloorRipple(playerXRef.current + playerWidth / 2, groundY + 20, skillColor, 95);

    const particleType: Particle["type"] = {
      KIM: "gold",
      MOC: "leaf",
      THUY: "ice",
      HOA: "fire",
      THO: "earth"
    }[skill.element] as Particle["type"] || "spark";

    addFloatingText(
      playerXRef.current + playerWidth / 2,
      playerYRef.current - 50,
      `🔥 THẦN THÔNG: ${skill.name} (Lv.${mastery.level})!`,
      skillColor,
      14
    );

    // High-Density Elemental Particle Spectacle for this Thần Thông
    triggerDivineAbilityElementalParticles(
      playerXRef.current + playerWidth / 2,
      playerYRef.current + playerHeight / 2,
      skill.element,
      skill.name
    );
    triggerDaoResonanceIfFull(skill.name);

    // Custom elemental effects & screen-wide visual spectacles
    if (skill.id === "loi_phat") {
      triggerScreenWideEffect("THUNDER_STREAK", skill.element, skill.name, "ULTIMATE");
      soundEffects.playThunder();

      enemiesRef.current.forEach((enemy) => {
        // 85% chance to stun for 1.5 seconds (90 frames at 60fps)
        const isStunned = Math.random() < 0.85;
        if (isStunned) {
          enemy.stunnedTimer = 90;
          addFloatingText(
            enemy.x + enemy.width / 2,
            enemy.y - 28,
            "⚡ CHOÁNG 1.5s!",
            "#fef08a",
            14
          );
        }

        setTimeout(() => {
          dealDamageToEnemy(enemy, Math.round(totalAtk * effectiveMultiplier), true, skill.element);
          addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, "#c084fc", "gold", 25, 6);
          addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, "#facc15", "spark", 20, 5);
        }, 120);
      });
      addVisualParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, "#a855f7", "gold", 45, 8);
    } else if (skill.id === "kim_storm") {
      triggerScreenWideEffect("THUNDER_STREAK", skill.element, skill.name, "ULTIMATE");
      triggerScreenWideEffect("CELESTIAL_SWORD", skill.element, skill.name, "HEAVY");

      // AOE knockback
      enemiesRef.current.forEach((enemy) => {
        const dx = (enemy.x + enemy.width / 2) - (playerXRef.current + playerWidth / 2);
        const pushDir = dx > 0 ? 1 : -1;
        enemy.x = Math.max(20, Math.min(LOGICAL_WIDTH - 60, enemy.x + pushDir * 150));
        enemy.stunnedTimer = 90; // 1.5 seconds at 60fps

        setTimeout(() => {
          dealDamageToEnemy(enemy, Math.round(totalAtk * effectiveMultiplier), true, skill.element);
          addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, skillColor, "gold", 15, 5);
        }, 150);
      });
      addVisualParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, skillColor, "gold", 40, 7);
    } else if (skill.id === "moc_guard") {
      triggerScreenWideEffect("CHERRY_BLOSSOM", skill.element, skill.name, "ULTIMATE");

      // Heal + ground spikes
      const healAmount = Math.round(totalMaxHp * 0.20);
      pHPRef.current = Math.min(totalMaxHp, pHPRef.current + healAmount);
      setPhp(pHPRef.current);
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 25, `+${healAmount} HP`, "#10b981", 14);

      enemiesRef.current.forEach((enemy) => {
        enemy.stunnedTimer = 120; // 2 seconds
        setTimeout(() => {
          dealDamageToEnemy(enemy, Math.round(totalAtk * effectiveMultiplier), true, skill.element);
          addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, skillColor, "leaf", 12, 4);
        }, 100);
      });
      addVisualParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, skillColor, "leaf", 35, 6);
    } else if (skill.id === "thuy_freeze") {
      triggerScreenWideEffect("ICE_SNOWFLAKE", skill.element, skill.name, "ULTIMATE");
      spawnIceSnowfallParticles(playerXRef.current + playerWidth / 2, groundY - 140, 70);

      // Ice freeze wave
      enemiesRef.current.forEach((enemy) => {
        enemy.frozenTimer = 210; // 3.5 seconds
        setTimeout(() => {
          dealDamageToEnemy(enemy, Math.round(totalAtk * effectiveMultiplier), true, skill.element);
          addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, skillColor, "ice", 15, 5);
          spawnIceSnowfallParticles(enemy.x + enemy.width / 2, enemy.y, 15);
        }, 100);
      });
      addVisualParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, skillColor, "ice", 35, 6);
    } else if (skill.id === "hoa_burst") {
      triggerScreenWideEffect("FIRE_METEOR", skill.element, skill.name, "ULTIMATE");
      spawnFireRisingEmbersParticles(playerXRef.current + playerWidth / 2, groundY, 70);

      // High multiplier solar blast
      enemiesRef.current.forEach((enemy) => {
        setTimeout(() => {
          dealDamageToEnemy(enemy, Math.round(totalAtk * effectiveMultiplier), true, skill.element);
          addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, skillColor, "fire", 25, 6);
          spawnFireRisingEmbersParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 20);
        }, 100);
      });
      addVisualParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, skillColor, "fire", 60, 9);
    } else if (skill.id === "tho_slam") {
      triggerScreenWideEffect("EARTH_RUNE", skill.element, skill.name, "ULTIMATE");

      // Ground stun smash
      enemiesRef.current.forEach((enemy) => {
        enemy.stunnedTimer = 150; // 2.5 seconds
        const dx = (enemy.x + enemy.width / 2) - (playerXRef.current + playerWidth / 2);
        const pushDir = dx > 0 ? 1 : -1;
        enemy.x = Math.max(20, Math.min(LOGICAL_WIDTH - 60, enemy.x + pushDir * 80));

        setTimeout(() => {
          dealDamageToEnemy(enemy, Math.round(totalAtk * effectiveMultiplier), true, skill.element);
          addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, skillColor, "earth", 15, 4);
        }, 120);
      });
      addVisualParticles(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2, skillColor, "earth", 40, 7);
    }
  };

  // Dash Action (Thân Pháp Lướt Nhanh với Tàn Ảnh Linh Hồn 0.5s)
  const handleDashAction = () => {
    if (pHPRef.current <= 0 || isMeditating) return;
    if (dashCDRef.current > 0) return;

    soundEffects.playSlash();
    
    // Capture starting position and facing direction for Soul Echo (silhouette)
    const startX = playerXRef.current;
    const startY = playerYRef.current;
    const facing = playerFacingRef.current;

    const elemColor = {
      KIM: "#fbbf24",
      MOC: "#10b981",
      THUY: "#06b6d4",
      HOA: "#f43f5e",
      THO: "#f97316"
    }[currentLinhCan.element] || "#fbbf24";

    const resonanceColor = dominantResonance?.color || elemColor;
    const auraName = dominantResonance?.activeTier?.auraName;

    // Leave a temporary, faded 'soul echo' (silhouette) at starting position for 0.5s (500ms)
    soulEchoesRef.current.push({
      id: `echo_${Date.now()}_${Math.random()}`,
      x: startX,
      y: startY,
      facing,
      element: currentLinhCan.element,
      color: elemColor,
      resonanceColor,
      auraName,
      createdAt: Date.now(),
      duration: 500, // 0.5s
    });

    // Void Mirage Talent: Invulnerability duration extension + guaranteed crit next attack
    const isVoidMirage = !!talentBonuses.voidMirageDashInvul;
    dashActiveRef.current = isVoidMirage ? 45 : 10; // ~0.75s invulnerability vs 10 frames
    if (isVoidMirage) {
      guaranteedCritRef.current = true;
      setIsGuaranteedCritReady(true);
      addFloatingText(startX + playerWidth / 2, startY - 25, "👻 HƯ VÔ BẤT TỬ!", "#c084fc", 12);
    }
    const dashCooldown = Math.max(0.8, 2 * (1 - effectiveCdrPct / 100));
    dashCDRef.current = dashCooldown; // cooldown in seconds
    setDashCD(dashCooldown);

    // Dynamic dash impulse displacement
    const dashDistance = facing * 75;
    playerXRef.current = Math.max(10, Math.min(LOGICAL_WIDTH - playerWidth - 10, playerXRef.current + dashDistance));

    // Particle trail bursts in Elemental Resonance aura colors
    addVisualParticles(
      startX + playerWidth / 2,
      startY + playerHeight / 2,
      "#ffffff",
      "dust",
      16,
      3
    );
    addVisualParticles(
      startX + playerWidth / 2,
      startY + playerHeight / 2,
      resonanceColor,
      "gold",
      18,
      4
    );
    addElementalParticles(
      startX + playerWidth / 2,
      startY + playerHeight / 2,
      dominantResonance?.element || currentLinhCan.element,
      20,
      true,
      -facing
    );
  };

  // Action Refs for Auto Combat AI Execution
  const handleAttackActionRef = useRef(handleAttackAction);
  const handleSkill1ActionRef = useRef(handleSkill1Action);
  const handleSkill2ActionRef = useRef(handleSkill2Action);
  const handleSkill3ActionRef = useRef(handleSkill3Action);
  const handleUseHpPillRef = useRef(handleUseHpPill);
  const handleUseMpPillRef = useRef(handleUseMpPill);
  const handleOverdriveActionRef = useRef<() => void>(() => {});
  const handleComboFinisherActionRef = useRef<() => void>(() => {});

  useEffect(() => {
    handleAttackActionRef.current = handleAttackAction;
    handleSkill1ActionRef.current = handleSkill1Action;
    handleSkill2ActionRef.current = handleSkill2Action;
    handleSkill3ActionRef.current = handleSkill3Action;
    handleUseHpPillRef.current = handleUseHpPill;
    handleUseMpPillRef.current = handleUseMpPill;
    handleOverdriveActionRef.current = handleOverdriveAction;
    handleComboFinisherActionRef.current = handleComboFinisherAction;
  });

  const toggleAutoCombat = () => {
    const nextVal = autoCombatManager.toggleEnabled();
    setIsAutoCombat(nextVal);
    isAutoCombatRef.current = nextVal;
    soundEffects.playClick();
    addFloatingText(
      playerXRef.current + playerWidth / 2,
      playerYRef.current - 40,
      nextVal ? "🤖 BẬT TỰ ĐỘNG CHIẾN ĐẤU!" : "⏸️ TẮT TỰ ĐỘNG CHIẾN ĐẤU!",
      nextVal ? "#34d399" : "#ef4444",
      14
    );
  };

  // Guard / Perfect Parry Action (Hộ Thể Phản Kích - Phím F)
  const handleParryAction = () => {
    if (pHPRef.current <= 0 || isMeditating) return;
    if (parryCDRef.current > 0) return;

    lastCombatActionTimeRef.current = Date.now();
    parryWindowSecRef.current = 0.48; // 0.48s Perfect Parry window
    guardWindowSecRef.current = 1.25; // 1.25s total Guard window
    setParryVisualState("PARRY");

    const parryCooldown = Math.max(1.8, 4.5 * (1 - effectiveCdrPct / 100));
    parryCDRef.current = parryCooldown;
    setParryCD(parryCooldown);
    grantQiBarrier(Math.round(maxQiBarrier * 0.2));

    soundEffects.playGuard();
    const cx = playerXRef.current + playerWidth / 2;
    const cy = playerYRef.current + playerHeight / 2;
    addFloorRipple(cx, groundY + 18, "#fbbf24", 65);
    addVisualParticles(cx, cy, "#fbbf24", "gold", 12, 3.2);
    addFloatingText(cx, playerYRef.current - 28, "🛡️ HỘ THỂ PHẢN KÍCH!", "#fde047", 13, true, "#f59e0b");
  };

  // Elemental Overdrive Action (Chân Nguyên Bạo Phát - Phím R)
  const handleOverdriveAction = () => {
    if (pHPRef.current <= 0 || isMeditating) return;
    if (overdriveTimerRef.current > 0) return;

    const el = currentLinhCan.element;
    const currentCharge = elementChargesRef.current[el] || 0;
    if (currentCharge < 100) {
      addFloatingText(
        playerXRef.current + playerWidth / 2,
        playerYRef.current - 24,
        `Chân Nguyên ${Math.floor(currentCharge)}/100%`,
        "#94a3b8",
        11
      );
      return;
    }

    lastCombatActionTimeRef.current = Date.now();
    elementChargesRef.current[el] = 0;
    setElementCharges({ ...elementChargesRef.current });

    const overdriveFrames = talentBonuses.eternalOverdrive ? 660 : 480; // 11s vs 8s
    const overdriveDurationSec = Math.ceil(overdriveFrames / 60);
    overdriveTimerRef.current = overdriveFrames;
    setOverdriveSec(overdriveDurationSec);

    // Restore MP + Stamina burst
    pMPRef.current = Math.min(totalMaxMp, pMPRef.current + Math.round(totalMaxMp * 0.3));
    setPmp(pMPRef.current);
    staminaRef.current = Math.min(maxStamina, staminaRef.current + 40);
    setStamina(Math.round(staminaRef.current));

    const cx = playerXRef.current + playerWidth / 2;
    const cy = playerYRef.current + playerHeight / 2;
    const overdriveColor = {
      KIM: "#fbbf24",
      MOC: "#34d399",
      THUY: "#38bdf8",
      HOA: "#f43f5e",
      THO: "#fb923c",
    }[el];

    soundEffects.playReaction();
    applyScreenShake(7, "set");
    addFloorRipple(cx, groundY + 18, overdriveColor, 150);
    addVisualParticles(cx, cy, overdriveColor, "gold", 32, 6);
    addElementalParticles(cx, cy, el, 35, true, 0);
    triggerElementalResonance(el, "THAN_THONG", 3000);

    const screenEffect: ScreenEffectType =
      el === ElementType.KIM ? "CELESTIAL_SWORD" :
      el === ElementType.MOC ? "CHERRY_BLOSSOM" :
      el === ElementType.THUY ? "ICE_SNOWFLAKE" :
      el === ElementType.HOA ? "FIRE_METEOR" : "EARTH_RUNE";
    triggerScreenWideEffect(screenEffect, el, "CHÂN NGUYÊN BẠO PHÁT", "HEAVY");
    addFloatingText(cx, playerYRef.current - 36, `⚡ CHÂN NGUYÊN BẠO PHÁT! (${overdriveDurationSec}s)`, "#fde047", 17, true, overdriveColor);
    combatSyncManager.addLog("INFO", "Chân Nguyên", `Kích hoạt Chân Nguyên Bạo Phát (${overdriveDurationSec}s)!`);

    // Burst damage all nearby enemies
    enemiesRef.current.forEach((enemy) => {
      if (enemy.hp > 0 && Math.abs((enemy.x + enemy.width / 2) - cx) <= 280) {
        dealDamageToEnemy(enemy, Math.round(totalAtk * 2.5), true, el);
      }
    });
  };

  // Combo Finisher Action (Tuyệt Kỹ Liên Trảm - Phím X, consumes 10 combo stacks)
  const handleComboFinisherAction = () => {
    if (pHPRef.current <= 0 || isMeditating) return;
    if (comboCountRef.current < 10) {
      addFloatingText(
        playerXRef.current + playerWidth / 2,
        playerYRef.current - 24,
        `Cần 10 Liên Kích (${comboCountRef.current}/10)`,
        "#c084fc",
        11
      );
      return;
    }

    const excess = Math.max(0, comboCountRef.current - 10);
    comboCountRef.current = excess;
    setComboCount(excess);
    comboTimerRef.current = excess > 0 ? 300 : 0;
    setComboTimer(comboTimerRef.current);

    lastCombatActionTimeRef.current = Date.now();
    const cx = playerXRef.current + playerWidth / 2;
    const cy = playerYRef.current + playerHeight / 2;
    const el = currentLinhCan.element;

    soundEffects.playReaction();
    applyScreenShake(7, "set");
    if (getEffectiveShakeMultiplier(uiSettingsRef.current) > 0) {
      setHitShakeType("HEAVY");
      setTimeout(() => setHitShakeType(null), 220);
    }

    addFloorRipple(cx, groundY + 18, "#c084fc", 170);
    addVisualParticles(cx, cy, "#e879f9", "gold", 30, 5.5);
    addElementalParticles(cx, cy, el, 30, true, playerFacingRef.current);
    addFloatingText(cx, playerYRef.current - 40, "⚔️ TUYỆT KỸ LIÊN TRẢM!", "#f0abfc", 17, true, "#a855f7");
    combatSyncManager.addLog("INFO", "Liên Trảm", `Phóng thích Tuyệt Kỹ Liên Trảm (+${excess} dư chấn)!`);

    const finisherMult = (3.2 + excess * 0.08) * (1 + daoStacksRef.current * 0.08);
    let hitAny = false;
    enemiesRef.current.forEach((enemy) => {
      if (enemy.hp > 0 && Math.abs((enemy.x + enemy.width / 2) - cx) <= 230) {
        hitAny = true;
        if (enemy.shield && enemy.shield > 0) {
          const shatter = Math.max(10, Math.round((enemy.maxShield || enemy.shield) * 0.45));
          enemy.shield = Math.max(0, enemy.shield - shatter);
          addFloatingText(enemy.x + enemy.width / 2, enemy.y - 44, `💥 PHÁ THUẪN -${shatter}!`, "#38bdf8", 13, true);
          if (enemy.shield === 0) {
            enemy.vulnerableTimer = Math.max(enemy.vulnerableTimer || 0, 240);
          }
        }
        guaranteedCritRef.current = true;
        dealDamageToEnemy(enemy, Math.round(totalAtk * finisherMult), true, el);
        applyDebuffToEnemy(enemy, "SHOCK", 150, Math.round(totalAtk * 0.2), el);
      }
    });

    if (!hitAny) {
      addFloatingText(cx, playerYRef.current - 20, "💨 Kiếm Khí Xé Gió!", "#cbd5e1", 11);
    }
    triggerDaoResonanceIfFull("Tuyệt Kỹ Liên Trảm");
  };

  keyboardActionsRef.current = {
    attack: handleAttackAction,
    skill1: handleSkill1Action,
    skill2: handleSkill2Action,
    skill3: handleSkill3Action,
    parry: handleParryAction,
    dash: handleDashAction,
    cycleStance: handleCycleCombatStance,
    overdrive: handleOverdriveAction,
    comboFinisher: handleComboFinisherAction,
    hpPill: handleUseHpPill,
    mpPill: handleUseMpPill,
    buffTalisman: handleUseBuffTalisman,
    toggleMount: handleToggleMount,
    toggleAuto: toggleAutoCombat,
    toggleZen: () => {
      setShowZenAfk((prev) => {
        const next = !prev;
        if (next && !isAutoCombatRef.current) {
          toggleAutoCombat();
        }
        return next;
      });
    },
    canAct: () => pHPRef.current > 0 && !isMeditating,
    isSkill1Cd: () => skill1CDRef.current > 0,
    isSkill2Cd: () => skill2CDRef.current > 0,
    isSkill3Cd: () => skill3CDRef.current > 0,
    isParryCd: () => parryCDRef.current > 0,
    isDashCd: () => dashCDRef.current > 0,
  };

  // Apply unique elemental debuff (Burn, Freeze, Shock, Root, Bleed) + Elemental Reactions Engine
  const applyDebuffToEnemy = (
    enemy: Enemy,
    type: DebuffType,
    durationFrames: number,
    damagePerTick: number = 0,
    sourceElement: ElementType = currentLinhCan.element,
    allowReaction: boolean = true
  ) => {
    if (!enemy.debuffs) enemy.debuffs = {};
    if (enemy.hp <= 0 || enemy.isDead) return;

    // --- NGŨ HÀNH PHẢN ỨNG (ELEMENTAL REACTION COMBINATIONS) ---
    if (allowReaction) {
      const ex = enemy.x + enemy.width / 2;
      const ey = enemy.y + enemy.height / 2;
      const hasBurn = Boolean(enemy.debuffs.burn && enemy.debuffs.burn.duration > 0);
      const hasFreeze = Boolean(enemy.debuffs.freeze && enemy.debuffs.freeze.duration > 0);
      const hasShock = Boolean(enemy.debuffs.shock && enemy.debuffs.shock.duration > 0);
      const hasRoot = Boolean(enemy.debuffs.root && enemy.debuffs.root.duration > 0);
      const hasBleed = Boolean(enemy.debuffs.bleed && enemy.debuffs.bleed.duration > 0);
      const reactionDmgMult = talentBonuses.reactionSurge ? 1.45 : 1.0;

      const recordElementalReaction = (reactionKey: ReactionKey, reactionName: string) => {
        reactionCountsRef.current[reactionKey] = (reactionCountsRef.current[reactionKey] || 0) + 1;
        setReactionCounts({ ...reactionCountsRef.current });

        // Accumulate Đạo Vận Ngũ Hành (0..5 stacks)
        const nextDao = Math.min(5, daoStacksRef.current + 1);
        daoStacksRef.current = nextDao;
        daoTimerRef.current = 720; // 12 seconds refresh
        setDaoStacks(nextDao);
        if (nextDao === 5) {
          addFloatingText(
            playerXRef.current + playerWidth / 2,
            playerYRef.current - 52,
            "☯️ ĐẠO VẬN NGŨ HÀNH VIÊN MÃN (5/5)!",
            "#5eead4",
            13,
            true
          );
        }

        combatSyncManager.addLog("INFO", "Phản Ứng Ngũ Hành", `Kích hoạt [${reactionName}] lên ${enemy.name}!`);
        if (playerStoryState.markReactionSeen(reactionKey)) {
          setReactionToast({
            title: `Lần đầu kích hoạt: ${reactionName}!`,
            desc: "Kết hợp nguyên tố tạo phản ứng đột phá — mở Từ Điển Ngũ Hành để xem đủ 5 công thức.",
          });
          if (reactionToastTimerRef.current) {
            window.clearTimeout(reactionToastTimerRef.current);
          }
          reactionToastTimerRef.current = window.setTimeout(() => {
            setReactionToast(null);
          }, 5500);
        }
        if (talentBonuses.reactionSurge) {
          const surgeHp = Math.max(2, Math.round(totalMaxHp * 0.04));
          const surgeMp = Math.max(2, Math.round(totalMaxMp * 0.06));
          pHPRef.current = Math.min(totalMaxHp, pHPRef.current + surgeHp);
          pMPRef.current = Math.min(totalMaxMp, pMPRef.current + surgeMp);
          setPhp(pHPRef.current);
          setPmp(pMPRef.current);
        }
      };

      // 1. BURN + FREEZE -> Băng Hỏa Đối Xung (1.9x ATK Burst + Shield Shatter)
      if ((type === "FREEZE" && hasBurn) || (type === "BURN" && hasFreeze)) {
        delete enemy.debuffs.burn;
        delete enemy.debuffs.freeze;
        const reactDmg = Math.max(15, Math.round(totalAtk * 1.9 * reactionDmgMult));
        if (enemy.shield && enemy.shield > 0) {
          enemy.shield = Math.max(0, enemy.shield - Math.round(reactDmg * 1.8));
        }
        enemy.hp = Math.max(0, enemy.hp - reactDmg);
        enemy.isHurt = 12;
        applyScreenShake(6);
        soundEffects.playReaction();
        addVisualParticles(ex, ey, "#38bdf8", "ice", 12, 4.5);
        addVisualParticles(ex, ey, "#fb923c", "fire", 12, 4.5);
        addFloatingText(ex, enemy.y - 38, `❄️🔥 BĂNG HỎA ĐỐI XUNG -${reactDmg}!`, "#fef08a", 16, true, "#f97316");
        recordElementalReaction("BANG_HOA", "Băng Hỏa Đối Xung");
        return;
      }

      // 2. BURN + ROOT -> Hỏa Thiêu Liên Hoàn (140px Wildfire AoE + Burn spread)
      if ((type === "BURN" && hasRoot) || (type === "ROOT" && hasBurn)) {
        delete enemy.debuffs.root;
        const wildfireDmg = Math.max(12, Math.round(totalAtk * 1.35 * reactionDmgMult));
        soundEffects.playReaction();
        addFloorRipple(ex, groundY + 18, "#f97316", 130);
        addVisualParticles(ex, ey, "#fb923c", "fire", 18, 5);
        addFloatingText(ex, enemy.y - 38, `🔥🌿 HỎA THIÊU LIÊN HOÀN -${wildfireDmg}!`, "#fb923c", 15, true, "#ea580c");
        enemiesRef.current.forEach((other) => {
          if (other.hp > 0 && Math.hypot((other.x + other.width / 2) - ex, (other.y + other.height / 2) - ey) <= 145) {
            other.hp = Math.max(0, other.hp - wildfireDmg);
            other.isHurt = 10;
            if (other.id !== enemy.id) {
              addFloatingText(other.x + other.width / 2, other.y - 18, `🔥-${wildfireDmg}`, "#fb923c", 12);
              applyDebuffToEnemy(other, "BURN", 180, Math.max(6, Math.round(totalAtk * 0.25)), ElementType.HOA, false);
            }
          }
        });
        recordElementalReaction("HOA_THIEU", "Hỏa Thiêu Liên Hoàn");
        return;
      }

      // 3. FREEZE + SHOCK -> Lôi Băng Phá Giáp (Stun 75f + Vulnerable +30% dmg for 4s)
      if ((type === "SHOCK" && hasFreeze) || (type === "FREEZE" && hasShock)) {
        delete enemy.debuffs.shock;
        const reactDmg = Math.max(12, Math.round(totalAtk * 1.45 * reactionDmgMult));
        enemy.hp = Math.max(0, enemy.hp - reactDmg);
        enemy.isHurt = 12;
        enemy.stunnedTimer = Math.max(enemy.stunnedTimer || 0, 75);
        enemy.vulnerableTimer = Math.max(enemy.vulnerableTimer || 0, 240);
        soundEffects.playReaction();
        addVisualParticles(ex, ey, "#38bdf8", "spark", 14, 4.5);
        addFloatingText(ex, enemy.y - 38, `⚡❄️ LÔI BĂNG PHÁ GIÁP -${reactDmg}!`, "#67e8f9", 15, true, "#0ea5e9");
        recordElementalReaction("LOI_BANG", "Lôi Băng Phá Giáp");
        return;
      }

      // 4. SHOCK + BLEED -> Lôi Huyết Quá Tải (AoE Overload + Stamina/MP restore)
      if ((type === "SHOCK" && hasBleed) || (type === "BLEED" && hasShock)) {
        delete enemy.debuffs.bleed;
        const overloadDmg = Math.max(14, Math.round(totalAtk * 1.6 * reactionDmgMult));
        staminaRef.current = Math.min(maxStamina, staminaRef.current + 18);
        setStamina(Math.round(staminaRef.current));
        pMPRef.current = Math.min(totalMaxMp, pMPRef.current + Math.max(4, Math.round(totalMaxMp * 0.08)));
        setPmp(pMPRef.current);
        soundEffects.playReaction();
        addFloorRipple(ex, groundY + 18, "#facc15", 120);
        addVisualParticles(ex, ey, "#fde047", "spark", 16, 4.8);
        addFloatingText(ex, enemy.y - 38, `⚡🩸 QUÁ TẢI -${overloadDmg} (+MP/TL)!`, "#fde047", 15, true, "#eab308");
        enemiesRef.current.forEach((other) => {
          if (other.hp > 0 && Math.hypot((other.x + other.width / 2) - ex, (other.y + other.height / 2) - ey) <= 125) {
            other.hp = Math.max(0, other.hp - overloadDmg);
            other.isHurt = 10;
          }
        });
        recordElementalReaction("QUA_TAI", "Lôi Huyết Quá Tải");
        return;
      }

      // 5. ROOT + BLEED -> Độc Đằng Hấp Huyết (Siphon burst + Heal 6% Max HP)
      if ((type === "ROOT" && hasBleed) || (type === "BLEED" && hasRoot)) {
        delete enemy.debuffs.bleed;
        const siphonDmg = Math.max(10, Math.round(totalAtk * 1.25 * reactionDmgMult));
        const healAmt = Math.max(5, Math.round(totalMaxHp * 0.06));
        enemy.hp = Math.max(0, enemy.hp - siphonDmg);
        enemy.isHurt = 10;
        pHPRef.current = Math.min(totalMaxHp, pHPRef.current + healAmt);
        setPhp(pHPRef.current);
        soundEffects.playReaction();
        addVisualParticles(ex, ey, "#34d399", "leaf", 14, 4);
        addFloatingText(ex, enemy.y - 38, `🌿🩸 HẤP HUYẾT -${siphonDmg} (+${healAmt} HP)!`, "#34d399", 14, true, "#10b981");
        recordElementalReaction("HAP_HUYET", "Độc Đằng Hấp Huyết");
        return;
      }
    }

    const isBoss = enemy.isBoss;
    // Bosses have 30% resistance to crowd control durations
    const actualDuration = isBoss ? Math.round(durationFrames * 0.7) : durationFrames;

    switch (type) {
      case "BURN": {
        const existing = enemy.debuffs.burn;
        if (existing) {
          existing.duration = Math.max(existing.duration, actualDuration);
          existing.damagePerTick = Math.max(existing.damagePerTick || 0, damagePerTick);
        } else {
          enemy.debuffs.burn = {
            type: "BURN",
            duration: actualDuration,
            maxDuration: actualDuration,
            tickTimer: 30, // 0.5s ticks
            damagePerTick,
            sourceElement,
          };
          addFloatingText(enemy.x + enemy.width / 2, enemy.y - 32, "🔥 THIÊU ĐỐT!", "#f97316", 13, true, "#ea580c");
          soundEffects.playFire();
        }
        break;
      }

      case "FREEZE": {
        const existing = enemy.debuffs.freeze;
        if (existing) {
          existing.duration = Math.max(existing.duration, actualDuration);
        } else {
          enemy.debuffs.freeze = {
            type: "FREEZE",
            duration: actualDuration,
            maxDuration: actualDuration,
            tickTimer: 0,
            sourceElement,
          };
          addFloatingText(enemy.x + enemy.width / 2, enemy.y - 32, "❄️ ĐÓNG BĂNG!", "#38bdf8", 13, true, "#0284c7");
          soundEffects.playIce();
        }
        break;
      }

      case "SHOCK": {
        const existing = enemy.debuffs.shock;
        if (existing) {
          existing.duration = Math.max(existing.duration, actualDuration);
          existing.damagePerTick = Math.max(existing.damagePerTick || 0, damagePerTick);
        } else {
          enemy.debuffs.shock = {
            type: "SHOCK",
            duration: actualDuration,
            maxDuration: actualDuration,
            tickTimer: 45, // 0.75s periodic shock jolt
            damagePerTick,
            sourceElement,
          };
          addFloatingText(enemy.x + enemy.width / 2, enemy.y - 32, "⚡ TÊ LIỆT!", "#facc15", 13, true, "#ca8a04");
          soundEffects.playThunder();
        }
        break;
      }

      case "ROOT": {
        const existing = enemy.debuffs.root;
        if (existing) {
          existing.duration = Math.max(existing.duration, actualDuration);
        } else {
          enemy.debuffs.root = {
            type: "ROOT",
            duration: actualDuration,
            maxDuration: actualDuration,
            tickTimer: 0,
            sourceElement,
          };
          addFloatingText(enemy.x + enemy.width / 2, enemy.y - 32, "🌿 QUẤN RỄ!", "#34d399", 13, true, "#059669");
          soundEffects.playShield();
        }
        break;
      }

      case "BLEED": {
        const existing = enemy.debuffs.bleed;
        if (existing) {
          existing.duration = actualDuration;
          existing.stacks = Math.min(3, (existing.stacks || 1) + 1);
          existing.damagePerTick = Math.max(existing.damagePerTick || 0, damagePerTick);
          addFloatingText(enemy.x + enemy.width / 2, enemy.y - 32, `🩸 XUẤT HUYẾT x${existing.stacks}!`, "#f43f5e", 13, true, "#be123c");
        } else {
          enemy.debuffs.bleed = {
            type: "BLEED",
            duration: actualDuration,
            maxDuration: actualDuration,
            tickTimer: 30, // 0.5s ticks
            stacks: 1,
            damagePerTick,
            sourceElement,
          };
          addFloatingText(enemy.x + enemy.width / 2, enemy.y - 32, "🩸 XUẤT HUYẾT!", "#f43f5e", 13, true, "#be123c");
          soundEffects.playSlash();
        }
        break;
      }
    }
  };

  // Core damage calculation with Elements & Status Effect system
  const dealDamageToEnemy = (enemy: Enemy, rawDmg: number, isSkill: boolean, attackElement?: ElementType) => {
    lastCombatActionTimeRef.current = Date.now();
    if (!isInCombatRef.current) {
      isInCombatRef.current = true;
      setIsInCombat(true);
    }

    // Attack element determination
    const pElement = attackElement || currentLinhCan.element;

    // Crit roll (+20% during Elemental Overdrive)
    const hasGuaranteedCrit = guaranteedCritRef.current;
    if (hasGuaranteedCrit) {
      guaranteedCritRef.current = false;
      setIsGuaranteedCritReady(false);
    }
    const overdriveActive = overdriveTimerRef.current > 0;
    const parrySurgeBonus =
      parryCritSurgeSecRef.current > 0 ? (buildAffixesRef.current.parryCounterCritPct || 0) / 100 : 0;
    const effectiveCritChance = Math.min(0.98, totalCrit + (overdriveActive ? 0.2 : 0) + parrySurgeBonus);
    const isCrit = hasGuaranteedCrit || Math.random() < effectiveCritChance;
    let finalDmg = overdriveActive ? Math.round(rawDmg * 1.25) : rawDmg;
    const isLowHp = totalMaxHp > 0 && pHPRef.current / totalMaxHp < 0.4;
    if (isLowHp && buildAffixesRef.current.lowHpBerserkAtkPct > 0) {
      finalDmg = Math.round(finalDmg * (1 + buildAffixesRef.current.lowHpBerserkAtkPct / 100));
    }
    const gearCritDmgBonus = (charSheet.specialOptions.satThuongBaoKichPct || 0) / 100;
    const critMultiplier = 1.5 + (talentBonuses.critDmgBonus / 100) + gearCritDmgBonus;
    if (isCrit) finalDmg = Math.round(finalDmg * critMultiplier);

    // Ngũ Hành system relations via CombatEngine
    const elRel = computeElementalRelationMultiplier(pElement, enemy.element, ELEMENT_RELATIONS);
    const isCounter = elRel.label === "KHẮC";
    if (isCounter) {
      const counterMultiplier = talentBonuses.elementalSuperCounter ? 1.65 : 1.35;
      finalDmg = Math.round(finalDmg * counterMultiplier);
    }

    // Apply Xuyên Giáp (Armor Penetration from Gear, Imprints, Hoa Sơn Set & Active Map)
    const penPct = Math.min(85, Math.max(0, (charSheet.specialOptions.xuyenGiapPct || 0) + (activeMapRef.current.bonuses.penetrationBonusPct || 0)));
    if (penPct > 0) {
      finalDmg = Math.round(finalDmg * (1 + penPct * 0.005));
    }

    // Boss & Elite Slayer bonus from Imprints / Gear / Sets
    const bossSlayerPct = charSheet.specialOptions.satThuongBossPct || 0;
    if (bossSlayerPct > 0 && (enemy.isBoss || enemy.isElite)) {
      finalDmg = Math.round(finalDmg * (1 + bossSlayerPct / 100));
    }

    // 6/6 Set Keystone: BLOOD_FRENZY (+25% damage when HP < 60%)
    const activeSetKeystones = namedSetSummaryRef.current.activeKeystones || [];
    const hasBloodFrenzy = activeSetKeystones.some((k) => k.id === "BLOOD_FRENZY");
    if (hasBloodFrenzy && totalMaxHp > 0 && pHPRef.current / totalMaxHp < 0.6) {
      finalDmg = Math.round(finalDmg * 1.25);
    }

    // Apply Elemental Resonance: +10% damage for each equipped item matching current Linh Căn's element + talent bonus
    const resonanceCount = equippedItems.filter((item) => item.element === currentLinhCan.element).length;
    const resonanceBonus = 1 + (resonanceCount * 0.10) + (talentBonuses.elementalDmgBonusPercent / 100);
    finalDmg = Math.round(finalDmg * resonanceBonus);

    // Apply combo damage bonus (+5% per stack, up to 100% max)
    const comboBonus = 1 + Math.min(2.0, comboCountRef.current * 0.05);
    finalDmg = Math.round(finalDmg * comboBonus);

    // Debuff interactions on incoming damage:
    // Rooted enemies suffer +25% bonus damage
    if (enemy.debuffs?.root && enemy.debuffs.root.duration > 0) {
      finalDmg = Math.round(finalDmg * 1.25);
    }
    // Bleeding enemies suffer extra damage (+8% per stack)
    if (enemy.debuffs?.bleed && enemy.debuffs.bleed.duration > 0) {
      finalDmg = Math.round(finalDmg * (1 + (enemy.debuffs.bleed.stacks || 1) * 0.08));
    }
    // Vulnerable enemies (from Shield Break or Superconduct) suffer +30% bonus damage
    if (enemy.vulnerableTimer && enemy.vulnerableTimer > 0) {
      finalDmg = Math.round(finalDmg * 1.3);
    }

    // Lv30 Talent: Phá Thúy Chân Kính (Shatter Mastery +35% vs Shielded / Stunned / Frozen)
    if (
      talentBonuses.shatterMastery &&
      ((enemy.shield || 0) > 0 ||
        (enemy.stunnedTimer || 0) > 0 ||
        (enemy.frozenTimer || 0) > 0 ||
        Boolean(enemy.debuffs?.freeze && enemy.debuffs.freeze.duration > 0))
    ) {
      finalDmg = Math.round(finalDmg * 1.35);
    }

    // Talent: Trảm Sát Tuyệt Địa (Execute Low HP target under 35% HP)
    if (talentBonuses.executeLowHpTarget && enemy.maxHp > 0 && (enemy.hp / enemy.maxHp < 0.35)) {
      finalDmg = Math.round(finalDmg * 1.5);
      if (enemy.isBoss && Math.random() < 0.25) {
        finalDmg = Math.round(finalDmg * 2.0);
        addFloatingText(enemy.x + enemy.width / 2, enemy.y - 35, "⚡ TRẢM SÁT BẠO KÍCH X2!", "#f43f5e", 14);
      }
    }

    // Record live damage into rolling 4s DPS window
    const dmgNow = Date.now();
    damageWindowRef.current.push({ t: dmgNow, dmg: finalDmg });
    if (damageWindowRef.current.length > 120) {
      damageWindowRef.current = damageWindowRef.current.filter((entry) => dmgNow - entry.t <= 4000);
    }

    // Elite / Shielded Enemy Armor Shield Absorption (Counter-element & Skill hits deal 2.5x shield damage)
    let hpDamage = finalDmg;
    if (enemy.shield && enemy.shield > 0) {
      const shieldDamageMult = isCounter || hasGuaranteedCrit ? 2.5 : isSkill ? 1.5 : 1.0;
      const effectiveShieldDmg = Math.round(finalDmg * shieldDamageMult);
      if (effectiveShieldDmg >= enemy.shield) {
        const overflow = Math.max(0, Math.round((effectiveShieldDmg - enemy.shield) / shieldDamageMult));
        enemy.shield = 0;
        hpDamage = overflow;
        enemy.stunnedTimer = Math.max(enemy.stunnedTimer || 0, 90);
        enemy.vulnerableTimer = Math.max(enemy.vulnerableTimer || 0, 240);
        soundEffects.playShieldBreak();
        applyScreenShake(7);
        addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, "#38bdf8", "spark", 18, 4.5);
        addFloatingText(enemy.x + enemy.width / 2, enemy.y - 38, "💥 PHÁ KHIÊN! (+30% ST)", "#38bdf8", 15, true, "#0ea5e9");
        combatSyncManager.addLog("INFO", "Phá Khiên", `Phá vỡ hộ thuẫn của ${enemy.name} (+30% Sát Thương)!`);
      } else {
        enemy.shield = Math.max(0, enemy.shield - effectiveShieldDmg);
        hpDamage = 0;
        addFloatingText(enemy.x + enemy.width / 2, enemy.y - 24, `🛡️ Khiên -${effectiveShieldDmg}`, "#93c5fd", 11);
      }
    }

    enemy.hp = Math.max(0, enemy.hp - hpDamage);
    enemy.isHurt = 12; // visual hurt flashing timer

    // Talent: Cuồng Bạo Tông Tích (Splash damage on crit)
    if (isCrit && talentBonuses.cuongBaoSplash) {
      const splashDmg = Math.max(1, Math.round(finalDmg * 0.40));
      enemiesRef.current.forEach((otherEnemy) => {
        if (otherEnemy.id !== enemy.id && otherEnemy.hp > 0) {
          const dist = Math.hypot((otherEnemy.x + otherEnemy.width / 2) - (enemy.x + enemy.width / 2), (otherEnemy.y + otherEnemy.height / 2) - (enemy.y + enemy.height / 2));
          if (dist <= 160) {
            otherEnemy.hp = Math.max(0, otherEnemy.hp - splashDmg);
            otherEnemy.isHurt = 8;
            addFloatingText(otherEnemy.x + otherEnemy.width / 2, otherEnemy.y - 15, `💥-${splashDmg}`, "#fb923c", 11);
          }
        }
      });
    }

    // Talent: Hút Máu (Lifesteal) & Equipment Hút Sinh Lực (%) + LOW_HP_BERSERK (+8% hút máu dưới 40% HP)
    const lowHpBerserkSteal =
      totalMaxHp > 0 && pHPRef.current / totalMaxHp < 0.4 && buildAffixesRef.current.lowHpBerserkAtkPct > 0 ? 8 : 0;
    const totalLifestealPct =
      (talentBonuses.lifestealPercent || 0) + (charSheet.specialOptions.hutSinhLucPct || 0) + lowHpBerserkSteal;
    if (totalLifestealPct > 0) {
      const steal = Math.max(1, Math.round(finalDmg * (totalLifestealPct / 100)));
      pHPRef.current = Math.min(totalMaxHp, pHPRef.current + steal);
      setPhp(pHPRef.current);
    }

    // Equipment Hút Nội Lực (%)
    if (charSheet.specialOptions.hutNoiLucPct > 0) {
      const stealMp = Math.max(1, Math.round(finalDmg * (charSheet.specialOptions.hutNoiLucPct / 100)));
      pMPRef.current = Math.min(totalMaxMp, pMPRef.current + stealMp);
      setPmp(pMPRef.current);
    }

    // Equipment Elemental Damage & Status Effects
    if (charSheet.specialOptions.satThuongBang?.damage > 0) {
      const coldDmg = charSheet.specialOptions.satThuongBang.damage;
      enemy.hp = Math.max(0, enemy.hp - coldDmg);
      applyDebuffToEnemy(enemy, "FREEZE", Math.round((charSheet.specialOptions.satThuongBang.durationSec || 2) * 60), 0, ElementType.THUY);
      addFloatingText(enemy.x + enemy.width / 2, enemy.y - 32, `❄️ Băng sát -${coldDmg}`, "#38bdf8", 11);
    }
    if (charSheet.specialOptions.satThuongDoc?.damage > 0) {
      const docDmg = charSheet.specialOptions.satThuongDoc.damage;
      applyDebuffToEnemy(enemy, "BLEED", Math.round((charSheet.specialOptions.satThuongDoc.durationSec || 3) * 60), docDmg, ElementType.MOC);
      addFloatingText(enemy.x + enemy.width / 2, enemy.y - 25, `🧪 Độc sát -${docDmg}`, "#4ade80", 11);
    }
    if (charSheet.specialOptions.satThuongHoa?.damage > 0) {
      const hoaDmg = charSheet.specialOptions.satThuongHoa.damage;
      applyDebuffToEnemy(enemy, "BURN", Math.round((charSheet.specialOptions.satThuongHoa.durationSec || 3) * 60), hoaDmg, ElementType.HOA);
      addFloatingText(enemy.x + enemy.width / 2, enemy.y - 20, `🔥 Hỏa sát -${hoaDmg}`, "#fb923c", 11);
    }
    if (charSheet.specialOptions.satThuongLoi?.damage > 0) {
      const loiDmg = charSheet.specialOptions.satThuongLoi.damage;
      applyDebuffToEnemy(enemy, "SHOCK", Math.round((charSheet.specialOptions.satThuongLoi.durationSec || 2) * 60), loiDmg, ElementType.KIM);
      addFloatingText(enemy.x + enemy.width / 2, enemy.y - 30, `⚡ Lôi sát -${loiDmg}`, "#facc15", 11);
    }

    // Equipment Knockback (Bật lui)
    if (charSheet.specialOptions.batLuiPct > 0 && Math.random() * 100 < charSheet.specialOptions.batLuiPct) {
      const knockDir = playerFacingRef.current || 1;
      enemy.x = Math.max(50, Math.min(1150, enemy.x + knockDir * 40));
      addFloatingText(enemy.x, enemy.y - 35, "💨 BẬT LUI!", "#c084fc", 12);
    }

    // Equipment Stun (Làm choáng)
    if (charSheet.specialOptions.lamChoang?.percent > 0 && Math.random() * 100 < charSheet.specialOptions.lamChoang.percent) {
      enemy.stunnedTimer = Math.max(enemy.stunnedTimer || 0, Math.round((charSheet.specialOptions.lamChoang.durationSec || 1.5) * 60));
      addFloatingText(enemy.x, enemy.y - 40, "💫 CHOÁNG!", "#eab308", 13);
    }

    // Talent: Linh Lực Quy Nguyên (Spirit on hit)
    if (talentBonuses.spiritOnHitRegen) {
      const healHp = Math.max(1, Math.round(totalMaxHp * 0.01));
      const healMp = Math.max(1, Math.round(totalMaxMp * 0.03));
      pHPRef.current = Math.min(totalMaxHp, pHPRef.current + healHp);
      setPhp(pHPRef.current);
      pMPRef.current = Math.min(totalMaxMp, pMPRef.current + healMp);
      setPmp(pMPRef.current);
    }

    // Increase combo count with talent combo duration bonus
    comboCountRef.current += 1;
    const baseComboTimer = 300 + Math.round((talentBonuses.comboDurationBonusSec || 0) * 60);
    comboTimerRef.current = baseComboTimer;
    setComboCount(comboCountRef.current);
    setComboTimer(baseComboTimer);

    // Talent: Hỗn Độn Kiếm Vũ (Surge sword on every 5 combos)
    if (talentBonuses.chaosBladeSurge && comboCountRef.current % 5 === 0) {
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 40, "⚔️ HỖN ĐỘN KIẾM KHÍ!", "#eab308", 13);
      soundEffects.playSlash();
      projectilesRef.current.push({
        id: `chaos_sword_${Date.now()}_${Math.random()}`,
        x: playerXRef.current + playerWidth / 2,
        y: playerYRef.current + playerHeight / 2 - 10,
        vx: playerFacingRef.current * 14,
        vy: 0,
        damage: Math.round(totalAtk * 0.85),
        element: currentLinhCan.element,
        color: "#f59e0b",
        radius: 7,
        isEnemy: false,
        duration: 90,
      });
    }

    // 6/6 Set Keystones Active Combat Procs
    if (isCrit && activeSetKeystones.some((k) => k.id === "FROST_SHIELD") && keystoneFrostCdRef.current <= 0) {
      keystoneFrostCdRef.current = 180;
      applyDebuffToEnemy(enemy, "FREEZE", 90, 0, ElementType.THUY);
      grantQiBarrier(Math.max(8, Math.round(maxQiBarrier * 0.08)), "Hàn Băng Hộ Chủ");
      addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, "#38bdf8", "ice", 14, 3.8);
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 44, "❄️ Hàn Băng Hộ Chủ!", "#7dd3fc", 12);
    }

    if (activeSetKeystones.some((k) => k.id === "SWORD_ECHO")) {
      swordEchoCounterRef.current += 1;
      if (swordEchoCounterRef.current >= 4) {
        swordEchoCounterRef.current = 0;
        const swordDir = enemy.x + enemy.width / 2 >= playerXRef.current ? 1 : -1;
        projectilesRef.current.push({
          id: `sword_echo_${Date.now()}_${Math.random()}`,
          x: playerXRef.current + playerWidth / 2,
          y: playerYRef.current + playerHeight / 2 - 12,
          vx: swordDir * 15,
          vy: 0,
          damage: Math.max(15, Math.round(totalAtk * 1.1)),
          element: ElementType.KIM,
          color: "#fbbf24",
          radius: 8,
          isEnemy: false,
          duration: 85,
        });
        applyDebuffToEnemy(enemy, "BLEED", 180, Math.max(10, Math.round(totalAtk * 0.25)), ElementType.KIM);
        soundEffects.playSlash();
        addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 48, "⚔️ Vạn Kiếm Trảm Hồn!", "#fcd34d", 13);
      }
    }

    if (isSkill && activeSetKeystones.some((k) => k.id === "CELESTIAL_THUNDER") && keystoneThunderCdRef.current <= 0 && Math.random() < 0.45) {
      keystoneThunderCdRef.current = 150;
      const aoeDmg = Math.max(20, Math.round(totalAtk * 0.95));
      const ex = enemy.x + enemy.width / 2;
      const ey = enemy.y + enemy.height / 2;
      enemiesRef.current.forEach((otherEn) => {
        if (!otherEn.isDead && otherEn.hp > 0) {
          const d = Math.hypot((otherEn.x + otherEn.width / 2) - ex, (otherEn.y + otherEn.height / 2) - ey);
          if (d <= 170) {
            otherEn.hp = Math.max(0, otherEn.hp - aoeDmg);
            otherEn.isHurt = 10;
            applyDebuffToEnemy(otherEn, "SHOCK", 90, Math.max(8, Math.round(totalAtk * 0.22)), ElementType.THO);
            addFloatingText(otherEn.x + otherEn.width / 2, otherEn.y - 26, `⚡-${aoeDmg}`, "#fde047", 12);
          }
        }
      });
      soundEffects.playThunder();
      addVisualParticles(ex, ey, "#facc15", "spark", 18, 4.5);
      addFloatingText(ex, enemy.y - 46, "🏯 Thiên Đạo Lôi Phạt!", "#fef08a", 13, true);
    }

    // Active Map Field Effect Hooks:
    // DUNGEON: +20% Burn chance on basic attacks
    if (activeMapRef.current.id === "DUNGEON" && !isSkill && Math.random() < 0.2) {
      applyDebuffToEnemy(enemy, "BURN", 180, Math.max(6, Math.round(totalAtk * 0.25)), ElementType.HOA);
    }
    // ANCIENT_RUINS: 30% chance on critical hit to summon a phantom ancient sword follow-up
    if (activeMapRef.current.id === "ANCIENT_RUINS" && isCrit && Math.random() < 0.3) {
      const swordDir = enemy.x + enemy.width / 2 >= playerXRef.current ? 1 : -1;
      projectilesRef.current.push({
        id: `ancient_sword_${Date.now()}_${Math.random()}`,
        x: playerXRef.current + playerWidth / 2,
        y: playerYRef.current + playerHeight / 2 - 14,
        vx: swordDir * 14,
        vy: 0,
        damage: Math.max(12, Math.round(totalAtk * 0.65)),
        element: ElementType.KIM,
        color: "#fb923c",
        radius: 6,
        isEnemy: false,
        duration: 75,
      });
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 36, "⚔️ Cổ Kiếm Dư Ảnh!", "#fb923c", 11);
    }

    // ================= STATUS EFFECT APPLICATION =================
    // Enemies suffer unique debuffs (Burn, Freeze, Shock, Root, Bleed) when hit by elemental attacks
    const applyChance = isSkill ? 1.0 : 0.75;
    if (Math.random() < applyChance) {
      if (pElement === ElementType.HOA) {
        // Hỏa: Burn (Thiêu Đốt) - Fire DoT + weakens enemy ATK
        const dotDmg = Math.max(5, Math.round(totalAtk * 0.28));
        applyDebuffToEnemy(enemy, "BURN", 240, dotDmg, pElement);
      } else if (pElement === ElementType.THUY) {
        // Thủy: Freeze (Đóng Băng) - Freezes movement & action timers
        applyDebuffToEnemy(enemy, "FREEZE", 180, 0, pElement);
      } else if (pElement === ElementType.MOC) {
        // Mộc: Root (Quấn Rễ) - Roots in place, immobilizes, +25% bonus damage taken
        applyDebuffToEnemy(enemy, "ROOT", 210, 0, pElement);
      } else if (pElement === ElementType.KIM) {
        // Kim: Bleed (Xuất Huyết) - Sharp sword laceration DoT (stacks up to 3)
        const dotDmg = Math.max(6, Math.round(totalAtk * 0.22));
        applyDebuffToEnemy(enemy, "BLEED", 240, dotDmg, pElement);
        // If critical hit with Kim, chance to also trigger Shock!
        if (isCrit && Math.random() < 0.45) {
          applyDebuffToEnemy(enemy, "SHOCK", 180, Math.round(totalAtk * 0.3), pElement);
        }
      } else if (pElement === ElementType.THO) {
        // Thổ: Shock (Tê Liệt / Địa Chấn) - Tectonic shockwave, periodic jolts & interrupts
        const joltDmg = Math.max(8, Math.round(totalAtk * 0.35));
        applyDebuffToEnemy(enemy, "SHOCK", 210, joltDmg, pElement);
      }
    }

    // Generate elemental hit particles based on player element root
    const hitColor = {
      KIM: "#f59e0b",
      MOC: "#10b981",
      THUY: "#06b6d4",
      HOA: "#f43f5e",
      THO: "#f97316"
    }[pElement];

    const hitSecColor = {
      KIM: "#fef08a",
      MOC: "#a7f3d0",
      THUY: "#bae6fd",
      HOA: "#fecdd3",
      THO: "#fed7aa"
    }[pElement];

    const pType: Particle["type"] = 
      pElement === ElementType.KIM ? "spark" :
      pElement === ElementType.MOC ? "leaf" :
      pElement === ElementType.THUY ? "ice" :
      pElement === ElementType.HOA ? "fire" : "earth";

    // Standard hit splash & rich elemental hack-and-slash particle burst
    addVisualParticles(
      enemy.x + enemy.width / 2,
      enemy.y + enemy.height / 2,
      hitColor,
      pType,
      8 + Math.min(12, comboCountRef.current),
      2.5 + (isCrit ? 2.5 : 0)
    );
    addElementalParticles(
      enemy.x + enemy.width / 2,
      enemy.y + enemy.height / 2,
      pElement,
      12 + Math.min(14, comboCountRef.current),
      isSkill || isCrit,
      0
    );

    // Critical Hit Particle Explosion & Secondary Cross Slash
    if (isCrit) {
      addVisualParticles(
        enemy.x + enemy.width / 2,
        enemy.y + enemy.height / 2,
        hitSecColor,
        "gold",
        20,
        4.0
      );
      // Secondary cross slash arc
      addSlashEffect(
        enemy.x + enemy.width / 2,
        enemy.y + enemy.height / 2,
        hitSecColor,
        true,
        true
      );

      // Trigger high-intensity Elemental Resonance visual effect around player on critical hit
      triggerElementalResonance(pElement, "CRIT", 2200);
    }

    // Record damage to global combat sync manager (triggers screen-shake & particle burst for elite-tier Boss)
    if (enemy.isBoss) {
      combatSyncManager.recordDamage(finalDmg, "Đấu Trường Linh Giới", enemy.name, true);
    }

    // High combo milestone spark explosion
    if (comboCountRef.current >= 5) {
      addVisualParticles(
        enemy.x + enemy.width / 2,
        enemy.y + enemy.height / 2,
        "#fbbf24", // Golden shine
        "gold",
        4 + Math.min(10, Math.floor(comboCountRef.current / 2)),
        3.5
      );
    }

    // Trigger Sound
    soundEffects.playHit();

    // Trigger hitstop punch (35-75ms freeze-frame) + Screen Shake & Hit Impact Animation
    hitstopMsRef.current = Math.max(hitstopMsRef.current, isCrit ? 75 : isSkill ? 50 : 35);
    triggerHitImpact(isCrit, isSkill || comboCountRef.current >= 5 || enemy.isBoss);

    // Spawn Sword Slash visual arc effect on the damaged enemy
    addSlashEffect(
      enemy.x + enemy.width / 2,
      enemy.y + enemy.height / 2,
      hitColor,
      isCrit,
      isSkill || comboCountRef.current >= 5 || enemy.isBoss
    );

    // Floating text color-coding & styling by damage type and element
    const elementColors = {
      KIM: "#fbbf24", // Gold Yellow
      MOC: "#34d399", // Emerald Green
      THUY: "#38bdf8", // Cyan Water
      HOA: "#f43f5e", // Crimson Fire
      THO: "#f97316"  // Amber Earth
    };

    const hasElementalBonus = isCounter || resonanceCount > 0;
    const elementEmoji = {
      KIM: "⚡",
      MOC: "🌿",
      THUY: "💧",
      HOA: "🔥",
      THO: "⛰️"
    }[pElement] || "✨";

    const elemColor = elementColors[pElement] || "#fbbf24";
    let dmgColor = elemColor;
    let dmgLabel = finalDmg.toLocaleString("vi-VN");
    let dmgSize = 14;
    let isCritDamage = isCrit;
    let glowColor: string | undefined = elemColor;

    if (isCrit && hasElementalBonus) {
      // Mega Critical + Elemental Counter/Resonance!
      dmgColor = "#fef08a"; // Radiant Gold White
      glowColor = elemColor;
      dmgSize = 22;
      const bonusType = isCounter ? "Khắc" : "Cộng Hưởng";
      dmgLabel = `💥 BẠO! ${finalDmg} (${elementEmoji} ${bonusType})`;
    } else if (isCrit) {
      // Pure Critical Hit
      dmgColor = "#fbbf24"; // Radiant Gold
      glowColor = "#f59e0b";
      dmgSize = 20;
      dmgLabel = `⚡ BẠO! ${finalDmg}`;
    } else if (hasElementalBonus) {
      // Elemental Counter or Resonance
      dmgColor = elemColor;
      glowColor = elemColor;
      dmgSize = 16;
      const bonusType = isCounter ? "Khắc" : "Cộng Hưởng";
      dmgLabel = `${elementEmoji} ${finalDmg} (${bonusType})`;
    } else {
      // Standard Attack Hit
      dmgColor = elemColor;
      glowColor = elemColor;
      dmgSize = 14;
      dmgLabel = `${finalDmg}`;
    }

    // Add visual flare for high combo hits
    if (comboCountRef.current >= 5 && comboCountRef.current % 5 === 0) {
      soundEffects.playBreakthrough(); // play rewarding sound for milestones
      addFloatingText(
        enemy.x + enemy.width / 2 + (Math.random() - 0.5) * 16,
        enemy.y - 36,
        `🔥 LIÊN KÍCH ${comboCountRef.current}!`,
        "#fbbf24",
        16,
        true,
        "#f59e0b"
      );
    }

    // Add the primary color-coded damage popup above the enemy with scattered positioning
    const spawnX = enemy.x + enemy.width / 2 + (Math.random() - 0.5) * 20;
    const spawnY = enemy.y - 12 - Math.random() * 8;
    addFloatingText(spawnX, spawnY, dmgLabel, dmgColor, dmgSize, isCritDamage, glowColor);

    // Charge Battle Resonance for this hit
    chargeElementResonance(pElement, isSkill ? 12 : 5);

    // Increment Untouched Hit Streak & Check Power Surge (5+ hits untouched)
    untouchedHitStreakRef.current += 1;
    setUntouchedHitStreak(untouchedHitStreakRef.current);
    if (untouchedHitStreakRef.current >= 5 && (untouchedHitStreakRef.current === 5 || untouchedHitStreakRef.current % 5 === 0)) {
      triggerPowerSurge();
    }

    // Dead Enemy rewards trigger
    if (enemy.hp <= 0) {
      if (talentBonuses.bloodFiendBerserkOnKill) {
        const bloodHeal = Math.max(1, Math.round(totalMaxHp * 0.08));
        pHPRef.current = Math.min(totalMaxHp, pHPRef.current + bloodHeal);
        setPhp(pHPRef.current);
        addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 30, `🩸 +${bloodHeal} HP (Huyết Ma)`, "#f43f5e", 12);
      }
      handleEnemyDeath(enemy);
    }
  };

  // Loot Drop Explosion Sequence: Defeated enemies explode into floating resource icons
  // that arc outward and then automatically fly toward the player's position
  const spawnLootExplosion = (
    enemy: Enemy,
    rewards: {
      gold: number;
      exp: number;
      stones: number;
      herbs: number;
      items: Item[];
    }
  ) => {
    const originX = enemy.x + enemy.width / 2;
    const originY = enemy.y + enemy.height / 2;
    const isBoss = enemy.isBoss;

    // 1. Gold Coins / Ingots
    if (rewards.gold > 0) {
      const coinCount = isBoss ? 8 : Math.min(5, Math.max(3, Math.floor(rewards.gold / 5)));
      const valuePerCoin = Math.max(1, Math.round(rewards.gold / coinCount));
      for (let i = 0; i < coinCount; i++) {
        floatingLootsRef.current.push({
          id: `gold_${Date.now()}_${i}_${Math.random()}`,
          type: "GOLD",
          icon: i % 2 === 0 ? "💰" : "🪙",
          label: `+${valuePerCoin} Vàng`,
          color: "#fbbf24",
          glowColor: "#f59e0b",
          x: originX + (Math.random() - 0.5) * 12,
          y: originY + (Math.random() - 0.5) * 12,
          vx: (Math.random() - 0.5) * 8.5,
          vy: -4.5 - Math.random() * 5.5,
          gravity: 0.22,
          state: "EXPLODING",
          age: 0,
          homingSpeed: 1.5,
          value: valuePerCoin,
          trail: [],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.18,
          scale: 1.1,
        });
      }
    }

    // 2. EXP Spiritual Essence Orbs
    if (rewards.exp > 0) {
      const expCount = isBoss ? 6 : Math.min(4, Math.max(2, Math.floor(rewards.exp / 15)));
      const valuePerOrb = Math.max(1, Math.round(rewards.exp / expCount));
      for (let i = 0; i < expCount; i++) {
        floatingLootsRef.current.push({
          id: `exp_${Date.now()}_${i}_${Math.random()}`,
          type: "EXP",
          icon: i % 2 === 0 ? "✨" : "🔮",
          label: `+${valuePerOrb} Linh Khí`,
          color: "#34d399",
          glowColor: "#10b981",
          x: originX + (Math.random() - 0.5) * 12,
          y: originY + (Math.random() - 0.5) * 12,
          vx: (Math.random() - 0.5) * 7.5,
          vy: -5.0 - Math.random() * 6.0,
          gravity: 0.20,
          state: "EXPLODING",
          age: 0,
          homingSpeed: 1.4,
          value: valuePerOrb,
          trail: [],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.15,
          scale: 1.15,
        });
      }
    }

    // 3. Spirit Stones
    if (rewards.stones > 0) {
      const stoneCount = isBoss ? Math.min(5, rewards.stones) : rewards.stones;
      const valPerStone = Math.max(1, Math.round(rewards.stones / stoneCount));
      for (let i = 0; i < stoneCount; i++) {
        floatingLootsRef.current.push({
          id: `stone_${Date.now()}_${i}_${Math.random()}`,
          type: "STONE",
          icon: "🔷",
          label: `+${valPerStone} Linh Thạch`,
          color: "#38bdf8",
          glowColor: "#0284c7",
          x: originX + (Math.random() - 0.5) * 10,
          y: originY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 8.0,
          vy: -6.0 - Math.random() * 5.0,
          gravity: 0.22,
          state: "EXPLODING",
          age: 0,
          homingSpeed: 1.2,
          value: valPerStone,
          trail: [],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.12,
          scale: 1.2,
        });
      }
    }

    // 4. Spirit Herbs
    if (rewards.herbs > 0) {
      const herbCount = isBoss ? Math.min(4, rewards.herbs) : rewards.herbs;
      const valPerHerb = Math.max(1, Math.round(rewards.herbs / herbCount));
      for (let i = 0; i < herbCount; i++) {
        floatingLootsRef.current.push({
          id: `herb_${Date.now()}_${i}_${Math.random()}`,
          type: "HERB",
          icon: "🌿",
          label: `+${valPerHerb} Linh Thảo`,
          color: "#4ade80",
          glowColor: "#16a34a",
          x: originX + (Math.random() - 0.5) * 10,
          y: originY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 7.0,
          vy: -5.5 - Math.random() * 5.0,
          gravity: 0.19,
          state: "EXPLODING",
          age: 0,
          homingSpeed: 1.3,
          value: valPerHerb,
          trail: [],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.14,
          scale: 1.15,
        });
      }
    }

    // 5. Equipment Items
    if (rewards.items.length > 0) {
      rewards.items.forEach((item, i) => {
        floatingLootsRef.current.push({
          id: `item_${Date.now()}_${i}_${Math.random()}`,
          type: "ITEM",
          icon: item.icon || "🎁",
          label: `🎁 ${item.name}`,
          color: item.rarity === Rarity.THAN_THOAI ? "#f43f5e" : item.rarity === Rarity.HUYEN_THOAI ? "#ec4899" : item.rarity === Rarity.HIEM ? "#a855f7" : "#fbbf24",
          glowColor: "#f59e0b",
          x: originX + (Math.random() - 0.5) * 14,
          y: originY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 9.0,
          vy: -7.0 - Math.random() * 4.5,
          gravity: 0.20,
          state: "EXPLODING",
          age: 0,
          homingSpeed: 1.0,
          itemData: item,
          value: 1,
          trail: [],
          rotation: 0,
          rotationSpeed: (Math.random() - 0.5) * 0.1,
          scale: 1.3,
        });
      });
    }
  };

  const handleEnemyDeath = (enemy: Enemy) => {
    if (enemy.isDead) return;
    enemy.isDead = true;

    const mapCfg = activeMapRef.current;
    const mapBonuses = mapCfg.bonuses;

    // Generate Loot
    const isBoss = enemy.isBoss;
    const isElite = Boolean(enemy.isElite);
    const waveMult = 1 + (waveNumberRef.current - 1) * 0.1;

    // Scale experience and rewards based on boss, elite, wave, active map, achievement & boss journal multiplier
    const expReward = Math.round((isBoss ? 600 : isElite ? 95 : 30 + Math.random() * 20) * waveMult * mapBonuses.expMult);
    const baseGoldReward = Math.round((isBoss ? 1200 : isElite ? 55 : 15 + Math.random() * 15) * waveMult * mapBonuses.goldMult);
    const bossGoldMult = 1 + (bossMastery.goldDropBonusPct || 0) / 100;
    const goldReward = Math.round(baseGoldReward * (achMultipliers.goldMultiplier || 1) * bossGoldMult);

    const stoneRollChance = Math.min(0.95, 0.35 + (mapBonuses.stoneDropBonusPct || 0) / 100);
    const herbRollChance = Math.min(0.95, 0.25 + (mapBonuses.herbDropBonusPct || 0) / 100);
    const bonusStoneCount = Math.floor((mapBonuses.stoneDropBonusPct || 0) / 25);
    const bonusHerbCount = Math.floor((mapBonuses.herbDropBonusPct || 0) / 25);

    const stonesReward = isBoss
      ? 10 + bonusStoneCount * 2
      : isElite
      ? 2 + (Math.random() < (mapBonuses.stoneDropBonusPct || 0) / 100 ? 1 : 0)
      : Math.random() < stoneRollChance
      ? 1 + (Math.random() < (mapBonuses.stoneDropBonusPct || 0) / 200 ? 1 : 0)
      : 0;

    const herbsReward = isBoss
      ? 5 + bonusHerbCount * 2
      : isElite
      ? 1 + (Math.random() < (mapBonuses.herbDropBonusPct || 0) / 100 ? 1 : 0)
      : Math.random() < herbRollChance
      ? 1 + (Math.random() < (mapBonuses.herbDropBonusPct || 0) / 200 ? 1 : 0)
      : 0;

    // 6/6 Set Keystone: BLOOD_FRENZY heals 10% HP on kill
    if ((namedSetSummaryRef.current.activeKeystones || []).some((k) => k.id === "BLOOD_FRENZY")) {
      const frenzyHeal = Math.max(6, Math.round(totalMaxHp * 0.1));
      pHPRef.current = Math.min(totalMaxHp, pHPRef.current + frenzyHeal);
      setPhp(pHPRef.current);
      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 34, `🩸 +${frenzyHeal} HP (Huyết Sát)`, "#fb7185", 12);
    }

    // GLACIER map field mechanic: restore +12% Qi Barrier on every kill
    if (mapCfg.id === "GLACIER" && !isMeditating) {
      grantQiBarrier(Math.max(10, Math.round(maxQiBarrier * 0.12)), "Hàn Băng");
    }

    // Item roll via centralized dropTables + Boss Set Pity + Manual Combat Bonus + Auto-Loot Filter
    const itemsDropped: Item[] = [];
    const isManualCombat = !isAutoCombatRef.current;
    const lootRes = rollLootDrop({
      enemyTier: isBoss ? "boss" : isElite ? "elite" : "normal",
      mapId: mapCfg.id,
      bossId: enemy.id,
      luck: charSheet.specialOptions.mayMan || 0,
      itemLevel: Math.max(1, playerStats.level || 1),
      playerElement: currentLinhCan.element,
      bossPityCount: isBoss ? playerStoryState.getBossPityCount(enemy.id) : 0,
      isManualCombat,
    });

    if (charSheet.specialOptions.mayMan > 0 && Math.random() < 0.25) {
      addFloatingText(enemy.x, enemy.y - 48, `🍀 May Mắn (+${charSheet.specialOptions.mayMan})!`, "#10b981", 13);
    }

    if (isBoss) {
      if (lootRes.gotSetItem) {
        playerStoryState.resetBossPity(enemy.id);
      } else {
        playerStoryState.incrementBossPity(enemy.id);
      }
      if (lootRes.tokensGranted > 0) {
        playerStoryState.addBossTokens(lootRes.tokensGranted);
        addFloatingText(
          enemy.x,
          enemy.y - 60,
          `🏅 +${lootRes.tokensGranted} Ấn Ký Yêu Vương${isManualCombat ? " (Thủ Công x2)" : ""}`,
          "#fbbf24",
          13,
          true
        );
      }
    }

    const filterCfg = playerStoryState.getState().autoLootFilter;
    const handleRolledItem = (rolled: Item | null, isMount: boolean = false) => {
      if (!rolled) return;
      if (!isBoss && filterCfg.enabled && !matchesLootFilter(rolled, filterCfg)) {
        if (filterCfg.autoSalvageBelowMin) {
          onAddRewards(0, 25, 1, 0, []);
          addFloatingText(enemy.x, enemy.y - 26, "♻️ Tự Phân Giải (+1 Đá, +25 Vàng)", "#94a3b8", 12);
        }
        return;
      }
      itemsDropped.push(rolled);
      if (isMount) {
        addFloatingText(enemy.x, enemy.y - 45, `🦄 RƠI THÚ CƯỠI HIẾM BOSS: ${rolled.name}!`, "#f43f5e", 16);
      } else if (rolled.setId) {
        addFloatingText(enemy.x, enemy.y - 40, `👑 BẢO TRANG BÁ CHỦ: ${rolled.name}!`, "#fbbf24", 15);
      } else {
        addFloatingText(enemy.x, enemy.y - 30, `🎁 Nhặt được: ${rolled.name}`, "#fbbf24", 14);
      }
    };

    handleRolledItem(lootRes.item, false);
    handleRolledItem(lootRes.mountItem, true);

    // Trigger Loot-Drop Animation Sequence: Defeated enemy explodes into floating resource icons
    spawnLootExplosion(enemy, {
      gold: goldReward,
      exp: expReward,
      stones: stonesReward,
      herbs: herbsReward,
      items: itemsDropped,
    });

    // Notify parent quest/kill progress (resources will be awarded dynamically as floating icons touch player)
    onAddRewards(0, 0, 0, 0, [], enemy.name, {
      mapId: mapCfg.id,
      element: enemy.element,
      isBoss,
    });

    // Record kill in global combat sync manager with actual map name
    combatSyncManager.recordKill(enemy.name, isBoss, mapCfg.name);

    // Wave / Đạo Kiếp Progression Counter
    waveKillsRef.current += 1;
    if (waveKillsRef.current >= WAVE_TARGET) {
      waveKillsRef.current = 0;
      const clearedWave = waveNumberRef.current;
      waveNumberRef.current += 1;
      setWaveKills(0);
      setWaveNumber(waveNumberRef.current);

      const waveGold = Math.round(
        clearedWave * 90 * mapBonuses.goldMult * (achMultipliers.goldMultiplier || 1) * (1 + (bossMastery.goldDropBonusPct || 0) / 100)
      );
      const waveExp = Math.round(clearedWave * 50 * mapBonuses.expMult);
      onAddRewards(waveExp, waveGold, 1, 1, []);
      pHPRef.current = Math.min(totalMaxHp, pHPRef.current + Math.round(totalMaxHp * 0.12));
      pMPRef.current = Math.min(totalMaxMp, pMPRef.current + Math.round(totalMaxMp * 0.15));
      staminaRef.current = Math.min(maxStamina, staminaRef.current + 30);
      setPhp(pHPRef.current);
      setPmp(pMPRef.current);
      setStamina(Math.round(staminaRef.current));

      if (mapCfg.id === "CELESTIAL_REALM") {
        chargeElementResonance(currentLinhCan.element, 25);
      }

      addFloatingText(
        playerXRef.current + playerWidth / 2,
        playerYRef.current - 52,
        `🌊 VƯỢT ĐỢT ${clearedWave}! +${waveGold} Vàng & 1 Đá`,
        "#fde047",
        16,
        true,
        "#f59e0b"
      );
      const nextWaveAura = WAVE_AURA_CONFIGS[(waveNumberRef.current - 1) % WAVE_AURA_CONFIGS.length];
      combatSyncManager.addLog("INFO", "Thiên Thời", `Đợt ${waveNumberRef.current}: ${nextWaveAura.icon} ${nextWaveAura.name} (${nextWaveAura.shortDesc})`);

      // Spawn a Battlefield Shrine on wave clear
      if (shrinesRef.current.length < 2) {
        const kinds: Array<{ kind: BattlefieldShrine["kind"]; label: string; color: string; icon: string }> = [
          { kind: "KIEM_DAN", label: "Kiếm Đàn (+30% Bạo 10s)", color: "#f59e0b", icon: "⚔️" },
          { kind: "LINH_TUYEN", label: "Linh Tuyền (+25% HP/MP)", color: "#34d399", icon: "💧" },
          { kind: "LOI_CO", label: "Lôi Cổ (Sấm Sét AoE)", color: "#38bdf8", icon: "⚡" },
        ];
        const picked = kinds[Math.floor(Math.random() * kinds.length)];
        shrinesRef.current.push({
          id: `shrine_${Date.now()}_${Math.random()}`,
          kind: picked.kind,
          x: 140 + Math.random() * 520,
          y: groundY + 14,
          ttlFrames: 900,
          label: picked.label,
          color: picked.color,
          icon: picked.icon,
        });
      }

      if (!isBoss && !bossSpawned) {
        setTimeout(() => spawnRegularEnemy(true), 450);
      }
    } else {
      setWaveKills(waveKillsRef.current);
    }

    // Play triumphant sound on Boss kill
    if (isBoss) {
      soundEffects.playQuestComplete();
      onBossDefeated(enemy.id, expReward, goldReward, stonesReward, herbsReward, itemsDropped);
      setBossSpawned(false);
      const postDialogue = getBossDialogue(enemy.id);
      if (postDialogue && playerStoryState.markBossDialogueSeen(`${enemy.id}_post`)) {
        setStoryModalMode({ type: "BOSS_DIALOGUE", dialogue: postDialogue, phase: "POST" });
      } else {
        setBossLootPopup({
          bossName: enemy.name,
          exp: expReward,
          gold: goldReward,
          stones: stonesReward,
          herbs: herbsReward,
          items: itemsDropped,
        });
      }
    } else {
      soundEffects.playQuestComplete();
    }

    // Visual massive splash
    const explodeColor = isBoss ? "#fbbf24" : isElite ? "#c084fc" : "#10b981";
    addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, explodeColor, "gold", isBoss ? 40 : isElite ? 26 : 15, 4);
  };

  const spawnRegularEnemy = (forceElite: boolean = false) => {
    if (isMeditating) return;
    if (bossSpawned && !forceElite) return;
    if (enemiesRef.current.length >= (forceElite ? 5 : 4)) return; // Limit waves

    const currentDiff = combatSyncManager.getStats().selectedDifficulty || "NORMAL";
    const diffCfg = DIFFICULTY_CONFIGS[currentDiff] || DIFFICULTY_CONFIGS.NORMAL;

    const mapCfg = activeMapRef.current;
    const monsterDef = rollMapMonster(mapCfg);
    const enemyElement = monsterDef.element;
    const baseName = monsterDef.name;

    const roles: EnemyCombatRole[] = ["VANGUARD", "CASTER", "ASSASSIN", "WARDEN"];
    const role = roles[Math.floor(Math.random() * roles.length)];
    const roleHpMult = role === "WARDEN" ? 1.35 : role === "ASSASSIN" ? 0.78 : role === "CASTER" ? 0.88 : 1.0;
    const roleAtkMult = role === "ASSASSIN" ? 1.25 : role === "CASTER" ? 1.15 : role === "WARDEN" ? 0.9 : 1.0;
    const roleSpeedMult = role === "ASSASSIN" ? 1.45 : role === "WARDEN" ? 0.78 : role === "CASTER" ? 0.9 : 1.0;

    const waveScale = 1 + Math.min(2.2, (waveNumberRef.current - 1) * 0.12);
    const isElite = forceElite || Math.random() < Math.min(0.45, 0.2 + (waveNumberRef.current - 1) * 0.03);
    const affixes: MonsterAffix[] = ["BERSERK", "SHIELDED", "SWIFT", "LEECH"];
    const affix = isElite ? affixes[Math.floor(Math.random() * affixes.length)] : undefined;
    const affixLabel =
      affix === "BERSERK" ? "Cuồng Bạo" :
      affix === "SHIELDED" ? "Hộ Thuẫn" :
      affix === "SWIFT" ? "Cuồng Phong" :
      affix === "LEECH" ? "Hấp Huyết" : "";

    const baseHp = Math.round((50 + playerStats.level * 25) * diffCfg.hpMult * waveScale * mapCfg.monsterPowerMult * monsterDef.hpMult * roleHpMult);
    const hpScale = isElite ? Math.round(baseHp * 1.9) : baseHp;
    const baseAtk = Math.round((6 + playerStats.level * 2.5) * diffCfg.damageMult * waveScale * mapCfg.monsterPowerMult * monsterDef.atkMult * roleAtkMult);
    const atkScale = isElite ? Math.round(baseAtk * 1.28) : baseAtk;
    const shieldVal =
      affix === "SHIELDED"
        ? Math.round(hpScale * 0.45)
        : role === "WARDEN"
        ? Math.round(hpScale * 0.28)
        : 0;

    // Spawn either far left or far right
    const side = Math.random() < 0.5 ? -80 : 880;
    const initialSpeed = (0.65 + Math.random() * 0.7) * monsterDef.speedMult * roleSpeedMult * (affix === "SWIFT" ? 1.4 : 1.0);
    const eWidth = isElite ? 40 : 32;
    const eHeight = isElite ? 50 : 40;

    enemiesRef.current.push({
      id: Math.random().toString(),
      name: isElite ? `★ ${baseName} [${affixLabel}]` : baseName,
      element: enemyElement,
      role,
      x: side,
      y: isElite ? groundY - 22 : groundY - 12,
      width: eWidth,
      height: eHeight,
      hp: hpScale,
      maxHp: hpScale,
      atk: atkScale,
      speed: initialSpeed,
      baseSpeed: initialSpeed,
      isBoss: false,
      isElite,
      affix,
      shield: shieldVal,
      maxShield: shieldVal,
      vulnerableTimer: 0,
      isHurt: 0,
      color: {
        KIM: "#fbbf24",
        MOC: "#34d399",
        THUY: "#22d3ee",
        HOA: "#fb7185",
        THO: "#fb923c"
      }[enemyElement],
      shootTimer: role === "CASTER" ? 95 : Math.random() * 120,
      debuffs: {},
    });

    if (forceElite) {
      addFloatingText(400, 120, `⚠️ YÊU TƯỚNG TINH ANH XUẤT HIỆN: ${baseName} [${affixLabel}]!`, "#c084fc", 15, true);
    }
  };

  const handleSummonBoss = (bossId: string = "boss_id_99") => {
    if (bossSpawned || isMeditating) return;

    const currentDiff = combatSyncManager.getStats().selectedDifficulty || "NORMAL";
    const diffCfg = DIFFICULTY_CONFIGS[currentDiff] || DIFFICULTY_CONFIGS.NORMAL;

    const bossData = BOSSES_LIST.find(b => b.id === bossId) || BOSSES_LIST[0];

    soundEffects.playBreakthrough();
    applyScreenShake(9, "set");

    const bossHpVal = Math.round(bossData.hp * diffCfg.hpMult);
    const bossAtkVal = Math.round(bossData.atk * diffCfg.damageMult);
    const bossElement = bossData.element;
    
    const bossObj: Enemy = {
      id: bossData.id,
      name: `${bossData.name} [${diffCfg.name}]`,
      element: bossElement,
      role: "WARDEN",
      bossPhase: 1,
      x: 700,
      y: groundY - 32,
      width: 64,
      height: 80,
      hp: bossHpVal,
      maxHp: bossHpVal,
      atk: bossAtkVal,
      speed: 0.8,
      baseSpeed: 0.8,
      isBoss: true,
      isHurt: 0,
      color: {
        KIM: "#fbbf24",
        MOC: "#34d399",
        THUY: "#22d3ee",
        HOA: "#fb7185",
        THO: "#fb923c"
      }[bossElement] || "#f43f5e",
      shootTimer: 0,
      debuffs: {},
    };

    enemiesRef.current = [bossObj]; // Clear other trash mobs to focus on BOSS
    groundHazardsRef.current = [];
    setBossHp(bossHpVal);
    setBossMaxHp(bossHpVal);
    setBossSpawned(true);

    const preDialogue = getBossDialogue(bossData.id);
    if (preDialogue && playerStoryState.markBossDialogueSeen(`${bossData.id}_pre`)) {
      setStoryModalMode({ type: "BOSS_DIALOGUE", dialogue: preDialogue, phase: "PRE" });
    }

    addFloatingText(400, 100, `${bossData.icon} ${bossData.name.toUpperCase()} LÂM PHÀM!!!`, "#f43f5e", 18);
  };

  const handleSummonMapBoss = (mapId: string, bossId: string) => {
    if (bossSpawned || isMeditating) return;
    if (mapId !== currentLocationIdRef.current) {
      handleSelectLocation(mapId);
    }
    handleSummonBoss(bossId);
  };

  // Live render context ref so the RAF game loop and spawn timer NEVER tear down on state/stat changes
  const loopCtxRef = useRef({
    playerStats,
    currentLinhCan,
    isMeditating,
    totalAtk,
    totalDef,
    totalCrit,
    totalMaxHp,
    totalMaxMp,
    maxQiBarrier,
    bossSpawned,
    waveNumber,
    movementDir,
    charSheet,
    petSynergy,
    talentBonuses,
    waveAura,
    effectiveCdrPct,
    dominantResonance,
    isAtkBuffActive,
    buffTalismanCount,
    isPowerSurgeActive,
    showFloorDecal,
    mountName,
    spawnRegularEnemy,
    handleEnemyDeath,
    dealDamageToEnemy,
    applyDebuffToEnemy,
    applyPlayerIncomingDamage,
    grantQiBarrier,
    handleToggleMount,
    handleUseBuffTalisman,
    handleDashAction,
    onAddRewards,
    addVisualParticles,
    addElementalParticles,
    addFloorRipple,
    addFloatingText,
  });

  loopCtxRef.current = {
    playerStats,
    currentLinhCan,
    isMeditating,
    totalAtk,
    totalDef,
    totalCrit,
    totalMaxHp,
    totalMaxMp,
    maxQiBarrier,
    bossSpawned,
    waveNumber,
    movementDir,
    charSheet,
    petSynergy,
    talentBonuses,
    waveAura,
    effectiveCdrPct,
    dominantResonance,
    isAtkBuffActive,
    buffTalismanCount,
    isPowerSurgeActive,
    showFloorDecal,
    mountName,
    spawnRegularEnemy,
    handleEnemyDeath,
    dealDamageToEnemy,
    applyDebuffToEnemy,
    applyPlayerIncomingDamage,
    grantQiBarrier,
    handleToggleMount,
    handleUseBuffTalisman,
    handleDashAction,
    onAddRewards,
    addVisualParticles,
    addElementalParticles,
    addFloorRipple,
    addFloatingText,
  };

  // Independent enemy spawn timer (never reset by combat stat/HP updates)
  useEffect(() => {
    const spawnTimer = setInterval(() => {
      loopCtxRef.current.spawnRegularEnemy(false);
    }, 3000);
    return () => clearInterval(spawnTimer);
  }, []);

  // Frame tick Loop (runs once on mount, reads live props via loopCtxRef, uses clamped delta-time)
  useEffect(() => {
    let lastTime = 0;

    const updateGame = (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(LOGICAL_WIDTH * dpr);
      const targetH = Math.round(LOGICAL_HEIGHT * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      if (canvas.width <= 0 || canvas.height <= 0) {
        lastTime = time;
        requestRef.current = requestAnimationFrame(updateGame);
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const {
        playerStats,
        currentLinhCan,
        isMeditating,
        totalAtk,
        totalDef,
        totalCrit,
        totalMaxHp,
        totalMaxMp,
        maxQiBarrier,
        movementDir,
        charSheet,
        petSynergy,
        talentBonuses,
        waveAura,
        dominantResonance,
        isAtkBuffActive,
        buffTalismanCount,
        isPowerSurgeActive,
        showFloorDecal,
        mountName,
        handleEnemyDeath,
        dealDamageToEnemy,
        applyDebuffToEnemy,
        applyPlayerIncomingDamage,
        grantQiBarrier,
        handleToggleMount,
        handleUseBuffTalisman,
        handleDashAction,
        onAddRewards,
        addVisualParticles,
        addElementalParticles,
        addFloorRipple,
        addFloatingText,
      } = loopCtxRef.current;

      const rawDtSec = lastTime > 0 ? (time - lastTime) / 1000 : 1 / 60;
      lastTime = time;
      const frameDtSec = Math.min(0.05, Math.max(0.001, rawDtSec));
      let hitstopFactor = 1.0;
      if (hitstopMsRef.current > 0) {
        hitstopMsRef.current = Math.max(0, hitstopMsRef.current - frameDtSec * 1000);
        hitstopFactor = 0.08;
      }
      const dtSec = frameDtSec * hitstopFactor;
      const dtScale = dtSec * 60;

      // Clear Logical Screen
      ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      // Camera parallax drawing or standard relative coordinates
      // We keep a simple background inside 2D side-scrolling map
      // ------------------ CULTIVATION FIELD BACKGROUND ANIMATION ------------------
      const pElement = currentLinhCan.element;
      const now = Date.now();

      // Dynamic theme settings based on combat location & element
      const effectiveLoc = isMeditating ? "MEDITATION" : currentLocationIdRef.current;

      let skyGradStart = "#020617";
      let skyGradEnd = "#090d22";
      let mountainColor = "#0f172a";
      let auraColor1 = "rgba(15, 23, 42, 0.4)";
      let auraColor2 = "rgba(30, 41, 59, 0)";
      let ambientParticleColor = "rgba(255, 255, 255, 0.3)";
      let energyRayColor = "rgba(255, 255, 255, 0.05)";
      let groundColor1 = "#1e293b";
      let groundColor2 = "#0f172a";
      let boundaryLineColor = "#fbbf2433";

      if (effectiveLoc === "DUNGEON") {
        // Fiery Red Volcanic Dungeon (Scorching magma abyss)
        skyGradStart = "#3b0707";
        skyGradEnd = "#7f1d1d";
        mountainColor = "#450a0a";
        auraColor1 = "rgba(239, 68, 68, 0.35)";
        auraColor2 = "rgba(185, 28, 28, 0)";
        ambientParticleColor = "rgba(251, 113, 133, 0.85)"; // Red hot burning embers
        energyRayColor = "rgba(244, 63, 94, 0.08)";
        groundColor1 = "#2a0a0a";
        groundColor2 = "#140404";
        boundaryLineColor = "#ef444488";
      } else if (effectiveLoc === "MEDITATION") {
        // Serene Blue Tranquil Sanctum (Peaceful lunar temple)
        skyGradStart = "#021526";
        skyGradEnd = "#0a3055";
        mountainColor = "#0f2238";
        auraColor1 = "rgba(56, 189, 248, 0.35)";
        auraColor2 = "rgba(6, 182, 212, 0)";
        ambientParticleColor = "rgba(186, 230, 253, 0.9)"; // Serene starlight & luminous blue pearls
        energyRayColor = "rgba(56, 189, 248, 0.08)";
        groundColor1 = "#082138";
        groundColor2 = "#03101c";
        boundaryLineColor = "#38bdf888";
      } else if (effectiveLoc === "FOREST") {
        // Enchanted Emerald Ancient Forest
        skyGradStart = "#022c22";
        skyGradEnd = "#064e3b";
        mountainColor = "#043629";
        auraColor1 = "rgba(16, 185, 129, 0.35)";
        auraColor2 = "rgba(16, 185, 129, 0)";
        ambientParticleColor = "rgba(52, 211, 153, 0.85)"; // Bioluminescent green fireflies & leaves
        energyRayColor = "rgba(52, 211, 153, 0.07)";
        groundColor1 = "#0a2e23";
        groundColor2 = "#041711";
        boundaryLineColor = "#10b98188";
      } else if (effectiveLoc === "THUNDER") {
        // Celestial Thunder Peak (Electric purple lightning realm)
        skyGradStart = "#180828";
        skyGradEnd = "#3b0764";
        mountainColor = "#2e1065";
        auraColor1 = "rgba(168, 85, 247, 0.35)";
        auraColor2 = "rgba(126, 34, 206, 0)";
        ambientParticleColor = "rgba(216, 180, 254, 0.85)";
        energyRayColor = "rgba(192, 132, 252, 0.09)";
        groundColor1 = "#1f1035";
        groundColor2 = "#0e051a";
        boundaryLineColor = "#c084fc88";
      } else if (effectiveLoc === "GLACIER") {
        // Frozen Boreal Glacier under Emerald-Cyan Aurora
        skyGradStart = "#041627";
        skyGradEnd = "#0d3b54";
        mountainColor = "#0f354a";
        auraColor1 = "rgba(34, 211, 238, 0.34)";
        auraColor2 = "rgba(45, 212, 191, 0)";
        ambientParticleColor = "rgba(224, 242, 254, 0.9)";
        energyRayColor = "rgba(56, 189, 248, 0.07)";
        groundColor1 = "#0e3147";
        groundColor2 = "#071b29";
        boundaryLineColor = "#22d3ee99";
      } else if (effectiveLoc === "ANCIENT_RUINS") {
        // Crimson Sunset Ancient Sword Graveyard
        skyGradStart = "#220c09";
        skyGradEnd = "#6d2817";
        mountainColor = "#3c1710";
        auraColor1 = "rgba(251, 146, 60, 0.36)";
        auraColor2 = "rgba(234, 88, 12, 0)";
        ambientParticleColor = "rgba(253, 186, 116, 0.85)";
        energyRayColor = "rgba(251, 146, 60, 0.08)";
        groundColor1 = "#2d1610";
        groundColor2 = "#160a07";
        boundaryLineColor = "#fb923c99";
      } else if (effectiveLoc === "CELESTIAL_REALM") {
        // Nine-Heavens Jade Sky Palace
        skyGradStart = "#131738";
        skyGradEnd = "#2e356d";
        mountainColor = "#1f2a56";
        auraColor1 = "rgba(253, 224, 71, 0.3)";
        auraColor2 = "rgba(99, 102, 241, 0)";
        ambientParticleColor = "rgba(254, 240, 138, 0.85)";
        energyRayColor = "rgba(253, 224, 71, 0.1)";
        groundColor1 = "#20284c";
        groundColor2 = "#11162e";
        boundaryLineColor = "#fde04799";
      } else {
        // Default Arena (Linh Giới) - tunes to player's Linh Căn
        if (pElement === ElementType.KIM) {
          skyGradStart = "#111827";
          skyGradEnd = "#1f2937";
          mountainColor = "#374151";
          auraColor1 = "rgba(245, 158, 11, 0.2)";
          auraColor2 = "rgba(245, 158, 11, 0)";
          ambientParticleColor = "rgba(251, 191, 36, 0.7)";
          energyRayColor = "rgba(251, 191, 36, 0.06)";
          boundaryLineColor = "#fbbf2466";
        } else if (pElement === ElementType.MOC) {
          skyGradStart = "#022c22";
          skyGradEnd = "#064e3b";
          mountainColor = "#064e3b";
          auraColor1 = "rgba(16, 185, 129, 0.2)";
          auraColor2 = "rgba(16, 185, 129, 0)";
          ambientParticleColor = "rgba(52, 211, 153, 0.7)";
          energyRayColor = "rgba(52, 211, 153, 0.06)";
          boundaryLineColor = "#34d39966";
        } else if (pElement === ElementType.THUY) {
          skyGradStart = "#082f49";
          skyGradEnd = "#0c4a6e";
          mountainColor = "#0f172a";
          auraColor1 = "rgba(6, 182, 212, 0.2)";
          auraColor2 = "rgba(6, 182, 212, 0)";
          ambientParticleColor = "rgba(34, 211, 238, 0.7)";
          energyRayColor = "rgba(34, 211, 238, 0.06)";
          boundaryLineColor = "#38bdf866";
        } else if (pElement === ElementType.HOA) {
          skyGradStart = "#450a0a";
          skyGradEnd = "#7f1d1d";
          mountainColor = "#450a0a";
          auraColor1 = "rgba(239, 68, 68, 0.2)";
          auraColor2 = "rgba(239, 68, 68, 0)";
          ambientParticleColor = "rgba(244, 63, 94, 0.7)";
          energyRayColor = "rgba(244, 63, 94, 0.06)";
          boundaryLineColor = "#f43f5e66";
        } else if (pElement === ElementType.THO) {
          skyGradStart = "#1c1917";
          skyGradEnd = "#44403c";
          mountainColor = "#292524";
          auraColor1 = "rgba(249, 115, 22, 0.2)";
          auraColor2 = "rgba(249, 115, 22, 0)";
          ambientParticleColor = "rgba(251, 146, 60, 0.7)";
          energyRayColor = "rgba(251, 146, 60, 0.06)";
          boundaryLineColor = "#f9731666";
        }
      }

      // 1. Offscreen static background cache (sky, stars, mountains, static landmarks, ground, boundary)
      const bgCacheKey = `${effectiveLoc}|${pElement}|${LOGICAL_WIDTH}|${LOGICAL_HEIGHT}|${dpr}`;
      if (!bgCacheCanvasRef.current) {
        bgCacheCanvasRef.current = document.createElement("canvas");
      }
      const bgCanvas = bgCacheCanvasRef.current;
      if (bgCacheKeyRef.current !== bgCacheKey || bgCanvas.width !== targetW || bgCanvas.height !== targetH) {
        bgCanvas.width = targetW;
        bgCanvas.height = targetH;
        const bCtx = bgCanvas.getContext("2d");
        if (bCtx) {
          bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const skyGradient = bCtx.createLinearGradient(0, 0, 0, groundY);
          skyGradient.addColorStop(0, skyGradStart);
          skyGradient.addColorStop(1, skyGradEnd);
          bCtx.fillStyle = skyGradient;
          bCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

          if (effectiveLoc === "MEDITATION") {
            bCtx.fillStyle = "rgba(224, 242, 254, 0.85)";
            bCtx.beginPath();
            bCtx.arc(LOGICAL_WIDTH - 120, 60, 22, 0, Math.PI * 2);
            bCtx.fill();
            bCtx.fillStyle = skyGradStart;
            bCtx.beginPath();
            bCtx.arc(LOGICAL_WIDTH - 112, 54, 18, 0, Math.PI * 2);
            bCtx.fill();
          } else if (effectiveLoc === "ANCIENT_RUINS") {
            const sunGrad = bCtx.createRadialGradient(LOGICAL_WIDTH * 0.52, 95, 10, LOGICAL_WIDTH * 0.52, 95, 58);
            sunGrad.addColorStop(0, "rgba(254, 215, 170, 0.9)");
            sunGrad.addColorStop(0.6, "rgba(249, 115, 22, 0.45)");
            sunGrad.addColorStop(1, "rgba(194, 65, 12, 0)");
            bCtx.fillStyle = sunGrad;
            bCtx.beginPath();
            bCtx.arc(LOGICAL_WIDTH * 0.52, 95, 58, 0, Math.PI * 2);
            bCtx.fill();
          } else if (effectiveLoc === "CELESTIAL_REALM") {
            bCtx.strokeStyle = "rgba(253, 224, 71, 0.32)";
            bCtx.lineWidth = 3;
            bCtx.beginPath();
            bCtx.arc(LOGICAL_WIDTH / 2, 118, 42, Math.PI, 0);
            bCtx.stroke();
          }

          // Static stars
          bCtx.fillStyle = "rgba(255, 255, 255, 0.35)";
          for (let i = 0; i < 24; i++) {
            const sx = (i * 47) % LOGICAL_WIDTH;
            const sy = (i * 13) % (groundY - 50);
            bCtx.fillRect(sx, sy, 1.2, 1.2);
          }

          // Static mountains silhouette
          bCtx.fillStyle = mountainColor;
          bCtx.beginPath();
          bCtx.moveTo(0, groundY + 20);
          bCtx.lineTo(140, 178);
          bCtx.lineTo(310, groundY + 20);
          bCtx.lineTo(500, 148);
          bCtx.lineTo(690, groundY + 20);
          bCtx.lineTo(840, 182);
          bCtx.lineTo(LOGICAL_WIDTH + 40, groundY + 20);
          bCtx.closePath();
          bCtx.fill();

          if (effectiveLoc === "GLACIER") {
            bCtx.fillStyle = "rgba(125, 211, 252, 0.25)";
            const spires = [75, 220, 440, 620, 745];
            spires.forEach((sx, sIdx) => {
              const h = 48 + (sIdx % 3) * 22;
              bCtx.beginPath();
              bCtx.moveTo(sx - 16, groundY + 20);
              bCtx.lineTo(sx, groundY + 20 - h);
              bCtx.lineTo(sx + 16, groundY + 20);
              bCtx.closePath();
              bCtx.fill();
            });
          } else if (effectiveLoc === "ANCIENT_RUINS") {
            const swords = [
              { x: 115, h: 92, tilt: -0.18 },
              { x: 315, h: 68, tilt: 0.12 },
              { x: 560, h: 108, tilt: -0.1 },
              { x: 715, h: 74, tilt: 0.22 },
            ];
            swords.forEach((sw) => {
              bCtx.save();
              bCtx.translate(sw.x, groundY + 20);
              bCtx.rotate(sw.tilt);
              bCtx.fillStyle = "rgba(120, 53, 15, 0.72)";
              bCtx.fillRect(-5, -sw.h, 10, sw.h);
              bCtx.fillStyle = "rgba(251, 146, 60, 0.45)";
              bCtx.fillRect(-18, -sw.h + 14, 36, 5);
              bCtx.restore();
            });
          } else if (effectiveLoc === "FOREST") {
            bCtx.fillStyle = "rgba(4, 47, 36, 0.7)";
            [65, 260, 540, 730].forEach((tx, tIdx) => {
              const w = 18 + (tIdx % 2) * 8;
              bCtx.fillRect(tx, 90, w, groundY - 70);
            });
          } else if (effectiveLoc === "DUNGEON") {
            bCtx.strokeStyle = "rgba(249, 115, 22, 0.45)";
            bCtx.lineWidth = 2;
            bCtx.beginPath();
            bCtx.moveTo(40, groundY + 34);
            bCtx.lineTo(180, groundY + 28);
            bCtx.lineTo(310, groundY + 42);
            bCtx.moveTo(470, groundY + 38);
            bCtx.lineTo(620, groundY + 26);
            bCtx.stroke();
          }

          // Static Ground & Boundary Line
          bCtx.fillStyle = groundColor1;
          bCtx.fillRect(0, groundY + 20, LOGICAL_WIDTH, LOGICAL_HEIGHT - groundY - 20);
          bCtx.fillStyle = groundColor2;
          bCtx.fillRect(0, groundY + 28, LOGICAL_WIDTH, LOGICAL_HEIGHT - groundY - 28);
          bCtx.strokeStyle = boundaryLineColor;
          bCtx.lineWidth = 2;
          bCtx.beginPath();
          bCtx.moveTo(0, groundY + 20);
          bCtx.lineTo(LOGICAL_WIDTH, groundY + 20);
          bCtx.stroke();
        }
        bgCacheKeyRef.current = bgCacheKey;
      }
      if (bgCanvas.width > 0 && bgCanvas.height > 0) {
        ctx.drawImage(bgCanvas, 0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      }

      // 2. Lightweight animated atmosphere overlay (aura pulse, weather/aurora/clouds, motes)
      const pulseRadius = 150 + Math.sin(now / 1500) * 30;
      const auraGradient = ctx.createRadialGradient(
        LOGICAL_WIDTH / 2, 80, 50,
        LOGICAL_WIDTH / 2, 80, pulseRadius
      );
      auraGradient.addColorStop(0, auraColor1);
      auraGradient.addColorStop(1, auraColor2);
      ctx.fillStyle = auraGradient;
      ctx.beginPath();
      ctx.arc(LOGICAL_WIDTH / 2, 80, pulseRadius, 0, Math.PI * 2);
      ctx.fill();

      if (effectiveLoc === "THUNDER") {
        ctx.fillStyle = "rgba(30, 10, 58, 0.65)";
        for (let cl = 0; cl < 4; cl++) {
          ctx.beginPath();
          ctx.ellipse(120 + cl * 190 + Math.sin(now / 2600 + cl) * 14, 34 + (cl % 2) * 12, 85, 22, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        if (now % 3500 < 100) {
          ctx.strokeStyle = "rgba(216, 180, 254, 0.8)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(LOGICAL_WIDTH * 0.3, 0);
          ctx.lineTo(LOGICAL_WIDTH * 0.33, 45);
          ctx.lineTo(LOGICAL_WIDTH * 0.31, 80);
          ctx.lineTo(LOGICAL_WIDTH * 0.36, 140);
          ctx.stroke();
        }
      } else if (effectiveLoc === "GLACIER") {
        const auroraGrad = ctx.createLinearGradient(0, 20, LOGICAL_WIDTH, 130);
        auroraGrad.addColorStop(0, "rgba(45, 212, 191, 0)");
        auroraGrad.addColorStop(0.35, "rgba(34, 211, 238, 0.25)");
        auroraGrad.addColorStop(0.65, "rgba(52, 211, 153, 0.22)");
        auroraGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.save();
        ctx.strokeStyle = auroraGrad;
        ctx.lineWidth = 22;
        ctx.lineCap = "round";
        ctx.beginPath();
        for (let ax = 0; ax <= LOGICAL_WIDTH; ax += 32) {
          const ay = 65 + Math.sin(ax * 0.012 + now / 1700) * 18 + Math.cos(ax * 0.02 - now / 2200) * 10;
          if (ax === 0) ctx.moveTo(ax, ay);
          else ctx.lineTo(ax, ay);
        }
        ctx.stroke();
        ctx.restore();
      } else if (effectiveLoc === "CELESTIAL_REALM") {
        const floatA = Math.sin(now / 1400) * 6;
        const floatB = Math.cos(now / 1600) * 6;
        ctx.fillStyle = "rgba(30, 58, 138, 0.72)";
        ctx.beginPath();
        ctx.moveTo(90, 92 + floatA);
        ctx.lineTo(180, 92 + floatA);
        ctx.lineTo(148, 130 + floatA);
        ctx.lineTo(116, 126 + floatA);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(253, 224, 71, 0.42)";
        ctx.fillRect(122, 72 + floatA, 26, 20);

        ctx.fillStyle = "rgba(30, 58, 138, 0.72)";
        ctx.beginPath();
        ctx.moveTo(LOGICAL_WIDTH - 210, 84 + floatB);
        ctx.lineTo(LOGICAL_WIDTH - 105, 84 + floatB);
        ctx.lineTo(LOGICAL_WIDTH - 140, 126 + floatB);
        ctx.lineTo(LOGICAL_WIDTH - 180, 122 + floatB);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(226, 232, 240, 0.14)";
        for (let cb = 0; cb < 6; cb++) {
          const cx = ((cb * 170 + now * 0.018) % (LOGICAL_WIDTH + 120)) - 60;
          ctx.beginPath();
          ctx.ellipse(cx, groundY + 14, 72, 14, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Dynamic Elemental Energy Rays
      ctx.strokeStyle = energyRayColor;
      ctx.lineWidth = 1;
      const numRays = 8;
      for (let r = 0; r < numRays; r++) {
        const angle = (r * (Math.PI * 2) / numRays) + (now / 12000);
        const rayLength = 300 + Math.sin(now / 1000 + r) * 40;
        ctx.beginPath();
        ctx.moveTo(LOGICAL_WIDTH / 2, 80);
        ctx.lineTo(
          LOGICAL_WIDTH / 2 + Math.cos(angle) * rayLength,
          80 + Math.sin(angle) * rayLength
        );
        ctx.stroke();
      }

      // Floating Elemental Ambient Particles (scaled by VFX quality)
      ctx.fillStyle = ambientParticleColor;
      const ambientCount = Math.max(6, Math.round(24 * getEffectiveVfxScale(uiSettingsRef.current)));
      for (let p = 0; p < ambientCount; p++) {
        const pId = p * 12345;
        const speedY = 0.4 + (p % 3) * 0.2;
        const startX = (p * 55) % LOGICAL_WIDTH;
        const curY =
          effectiveLoc === "GLACIER"
            ? ((now * speedY * 0.75 + pId) % (LOGICAL_HEIGHT - 30))
            : (LOGICAL_HEIGHT - 40 - (now * speedY + pId) % (LOGICAL_HEIGHT - 40));
        const curX = startX + Math.sin(now / 1000 + p) * 16;

        const size = 1.5 + (p % 3) * 0.8;
        ctx.beginPath();
        if (effectiveLoc === "DUNGEON" || effectiveLoc === "ANCIENT_RUINS" || pElement === ElementType.HOA) {
          ctx.moveTo(curX, curY - size * 1.3);
          ctx.lineTo(curX + size, curY);
          ctx.lineTo(curX, curY + size * 1.3);
          ctx.lineTo(curX - size, curY);
          ctx.closePath();
        } else if (effectiveLoc === "FOREST" || pElement === ElementType.MOC) {
          ctx.ellipse(curX, curY, size * 1.5, size, Math.PI / 4, 0, Math.PI * 2);
        } else {
          ctx.arc(curX, curY, size, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      // Update percentage CSS positioning for Elemental Resonance Aura & Combat Particles inside responsive 16:9 container
      const pPctX = `${((playerXRef.current + playerWidth / 2) / LOGICAL_WIDTH) * 100}%`;
      if (playerAuraRef.current) {
        playerAuraRef.current.style.left = pPctX;
        playerAuraRef.current.style.top = `${((playerYRef.current + playerHeight / 2 + 4) / LOGICAL_HEIGHT) * 100}%`;
      }
      if (playerCombatParticlesRef.current) {
        playerCombatParticlesRef.current.style.left = pPctX;
        playerCombatParticlesRef.current.style.top = `${((playerYRef.current + playerHeight / 2) / LOGICAL_HEIGHT) * 100}%`;
      }
      if (playerFloorDecalRef.current) {
        playerFloorDecalRef.current.style.left = pPctX;
        playerFloorDecalRef.current.style.top = `${((groundY + 18) / LOGICAL_HEIGHT) * 100}%`;
      }

      // Check combat state periodically for Linh Can elemental particle aura & floor decal
      const currentlyInCombat = !isMeditating && pHPRef.current > 0 && (
        enemiesRef.current.length > 0 ||
        isAutoCombatRef.current ||
        (Date.now() - lastCombatActionTimeRef.current < 4500)
      );
      if (currentlyInCombat !== isInCombatRef.current) {
        isInCombatRef.current = currentlyInCombat;
        setIsInCombat(currentlyInCombat);
      }

      // Render Canvas-Level Elemental Floor Zone & Leyline Ripples
      if (currentlyInCombat && showFloorDecal) {
        const elemColor =
          currentLinhCan.element === ElementType.KIM ? "#f59e0b" :
          currentLinhCan.element === ElementType.MOC ? "#10b981" :
          currentLinhCan.element === ElementType.THUY ? "#06b6d4" :
          currentLinhCan.element === ElementType.HOA ? "#f43f5e" : "#f97316";

        // 1. Elemental Ground Glow Band along the floor line
        const groundGlowGrad = ctx.createLinearGradient(0, groundY + 18, 0, groundY + 36);
        groundGlowGrad.addColorStop(0, `${elemColor}66`);
        groundGlowGrad.addColorStop(0.5, `${elemColor}22`);
        groundGlowGrad.addColorStop(1, "transparent");
        ctx.fillStyle = groundGlowGrad;
        ctx.fillRect(0, groundY + 20, LOGICAL_WIDTH, 16);

        // 2. Animated Elemental Leylines / Runic Cracks across the ground
        const runePhase = (now / 400) % (Math.PI * 2);
        ctx.save();
        ctx.strokeStyle = elemColor;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.45 + Math.sin(runePhase) * 0.25;
        ctx.beginPath();
        for (let rx = 20; rx < LOGICAL_WIDTH; rx += 60) {
          const waveY = groundY + 20 + Math.sin(rx * 0.05 + runePhase) * 2;
          ctx.moveTo(rx, waveY);
          ctx.lineTo(rx + 25, waveY);
          ctx.lineTo(rx + 30, waveY + 3);
        }
        ctx.stroke();
        ctx.restore();

        // 3. Render and update Floor Ripples on the ground plane
        if (floorRipplesRef.current.length > 0) {
          floorRipplesRef.current = floorRipplesRef.current.filter((ripple) => {
            ripple.radius += ((ripple.maxRadius - ripple.radius) * 0.12 + 1.2) * dtScale;
            ripple.alpha *= Math.pow(0.92, dtScale);
            if (ripple.alpha <= 0.04 || ripple.radius >= ripple.maxRadius) {
              return false;
            }
            ctx.save();
            ctx.globalAlpha = ripple.alpha;
            ctx.strokeStyle = ripple.color;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(ripple.x, groundY + 20, ripple.radius, ripple.radius * 0.32, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            return true;
          });
        }
      }

      // Screen shake offset calculation (capped at 10px & scaled by user/OS preferences)
      let shakeX = 0;
      let shakeY = 0;
      if (screenShakeRef.current > 0) {
        const shakeMult = getEffectiveShakeMultiplier(uiSettingsRef.current);
        if (shakeMult <= 0) {
          screenShakeRef.current = 0;
        } else {
          const mag = Math.min(10, screenShakeRef.current);
          shakeX = (Math.random() - 0.5) * mag;
          shakeY = (Math.random() - 0.5) * mag;
          screenShakeRef.current = Math.max(0, screenShakeRef.current - dtScale * 0.65);
        }
      }

      // Translate context for screen shake
      ctx.save();
      ctx.translate(shakeX, shakeY);

      // ------------------ PLAYER PHYSICS & RENDER ------------------
      if (pHPRef.current > 0) {
        // Immortal Soul cooldown & invul timers
        if (immortalInvulRef.current > 0) {
          immortalInvulRef.current = Math.max(0, immortalInvulRef.current - dtScale);
        }
        if (immortalSoulCdRef.current > 0) {
          immortalSoulCdRef.current = Math.max(0, immortalSoulCdRef.current - dtScale);
          const nextImmSec = Math.ceil(immortalSoulCdRef.current / 60);
          setImmortalCdSec((prev) => (prev !== nextImmSec ? nextImmSec : prev));
        }

        // Overdrive countdown (speeds up cooldowns by 1.45x while active)
        if (overdriveTimerRef.current > 0) {
          overdriveTimerRef.current = Math.max(0, overdriveTimerRef.current - dtScale);
          const nextSec = Math.ceil(overdriveTimerRef.current / 60);
          setOverdriveSec((prev) => (prev !== nextSec ? nextSec : prev));
        }
        if (shrineCritTimerRef.current > 0) {
          shrineCritTimerRef.current = Math.max(0, shrineCritTimerRef.current - dtScale);
          const nextShrineSec = Math.ceil(shrineCritTimerRef.current / 60);
          setShrineCritSec((prev) => (prev !== nextShrineSec ? nextShrineSec : prev));
        }
        const cdTick = dtSec * (overdriveTimerRef.current > 0 ? 1.45 : 1.0);

        // Cooldown ticks decrement (HUD React state synced below at 10Hz)
        if (skill1CDRef.current > 0) {
          skill1CDRef.current = Math.max(0, skill1CDRef.current - cdTick);
        }
        if (skill2CDRef.current > 0) {
          skill2CDRef.current = Math.max(0, skill2CDRef.current - cdTick);
        }
        if (skill3CDRef.current > 0) {
          skill3CDRef.current = Math.max(0, skill3CDRef.current - cdTick);
        }
        if (dashCDRef.current > 0) {
          dashCDRef.current = Math.max(0, dashCDRef.current - cdTick);
        }
        if (parryCDRef.current > 0) {
          parryCDRef.current = Math.max(0, parryCDRef.current - cdTick);
        }

        // Consume buffered ARPG input once hitstop clears and cooldown reaches 0
        if (bufferedActionRef.current) {
          const buf = bufferedActionRef.current;
          if (now > buf.expiresAt) {
            bufferedActionRef.current = null;
          } else if (hitstopMsRef.current <= 0 && !isMeditating) {
            const kActs = keyboardActionsRef.current;
            let executed = false;
            if (buf.type === "ATTACK") {
              kActs.attack();
              executed = true;
            } else if (buf.type === "SKILL1" && skill1CDRef.current <= 0) {
              kActs.skill1();
              executed = true;
            } else if (buf.type === "SKILL2" && skill2CDRef.current <= 0) {
              kActs.skill2();
              executed = true;
            } else if (buf.type === "SKILL3" && skill3CDRef.current <= 0) {
              kActs.skill3();
              executed = true;
            } else if (buf.type === "PARRY" && parryCDRef.current <= 0) {
              kActs.parry();
              executed = true;
            } else if (buf.type === "DASH" && dashCDRef.current <= 0) {
              kActs.dash();
              executed = true;
            }
            if (executed) {
              bufferedActionRef.current = null;
            }
          }
        }

        if (parryCritSurgeSecRef.current > 0) {
          parryCritSurgeSecRef.current = Math.max(0, parryCritSurgeSecRef.current - dtSec);
        }
        if (parryWindowSecRef.current > 0) {
          parryWindowSecRef.current = Math.max(0, parryWindowSecRef.current - dtSec);
          if (parryWindowSecRef.current === 0 && guardWindowSecRef.current > 0) {
            setParryVisualState("GUARD");
          }
        }
        if (guardWindowSecRef.current > 0) {
          guardWindowSecRef.current = Math.max(0, guardWindowSecRef.current - dtSec);
          if (guardWindowSecRef.current === 0) {
            setParryVisualState("NONE");
          }
        }

        // Đạo Vận Ngũ Hành stack timer decay
        if (daoStacksRef.current > 0) {
          daoTimerRef.current = Math.max(0, daoTimerRef.current - dtScale);
          if (daoTimerRef.current <= 0) {
            daoStacksRef.current = 0;
            setDaoStacks(0);
          }
        }

        // 6/6 Set Keystone cooldown ticks & ETERNAL_BLOOM periodic heal
        if (keystoneFrostCdRef.current > 0) keystoneFrostCdRef.current = Math.max(0, keystoneFrostCdRef.current - dtScale);
        if (keystoneThunderCdRef.current > 0) keystoneThunderCdRef.current = Math.max(0, keystoneThunderCdRef.current - dtScale);
        if (!isMeditating && (namedSetSummaryRef.current.activeKeystones || []).some((k) => k.id === "ETERNAL_BLOOM")) {
          eternalBloomTickRef.current += dtScale;
          if (eternalBloomTickRef.current >= 180) {
            eternalBloomTickRef.current = 0;
            if (pHPRef.current > 0 && pHPRef.current < totalMaxHp) {
              const bloomHeal = Math.max(4, Math.round(totalMaxHp * 0.02));
              pHPRef.current = Math.min(totalMaxHp, pHPRef.current + bloomHeal);
              setPhp(pHPRef.current);
              addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 30, `🌿 +${bloomHeal} HP (Trường Sinh)`, "#4ade80", 11);
            }
          }
        }

        // Hộ Thể Chân Khí passive regen when in Huyền Vũ Stance
        if (!isMeditating && combatStanceRef.current === "HUYEN_VU" && qiBarrierRef.current < maxQiBarrier) {
          qiBarrierRegenTickRef.current += dtScale;
          if (qiBarrierRegenTickRef.current >= 60) {
            qiBarrierRegenTickRef.current = 0;
            grantQiBarrier(Math.max(4, Math.round(maxQiBarrier * 0.04)));
          }
        }

        // Active Cultivation Map Environmental Field Mechanics (Địa Lợi)
        if (!isMeditating) {
          mapFieldTimerRef.current += dtScale;
          const mapIdNow = activeMapRef.current.id;
          if (mapIdNow === "FOREST" && mapFieldTimerRef.current >= 120) {
            mapFieldTimerRef.current -= 120;
            if (pHPRef.current < totalMaxHp) {
              const forestHeal = Math.max(4, Math.round(totalMaxHp * 0.015));
              pHPRef.current = Math.min(totalMaxHp, pHPRef.current + forestHeal);
              setPhp(pHPRef.current);
              addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 26, `🌿 +${forestHeal} HP (Sinh Cơ)`, "#34d399", 10);
            }
          } else if (mapIdNow === "MEDITATION" && mapFieldTimerRef.current >= 120) {
            mapFieldTimerRef.current -= 120;
            if (pMPRef.current < totalMaxMp) {
              const medMp = Math.max(2, Math.round(totalMaxMp * 0.025));
              pMPRef.current = Math.min(totalMaxMp, pMPRef.current + medMp);
              setPmp(pMPRef.current);
            }
            if (qiBarrierRef.current < maxQiBarrier) {
              grantQiBarrier(Math.max(3, Math.round(maxQiBarrier * 0.03)));
            }
          } else if (mapIdNow === "THUNDER" && mapFieldTimerRef.current >= 600) {
            mapFieldTimerRef.current = 0;
            const aliveTargets = enemiesRef.current.filter((e) => !e.isDead && e.hp > 0);
            if (aliveTargets.length > 0) {
              const strikeTarget = aliveTargets[Math.floor(Math.random() * aliveTargets.length)];
              const thunderDmg = Math.max(20, Math.round(totalAtk * 1.3));
              dealDamageToEnemy(strikeTarget, thunderDmg, true, ElementType.KIM);
              applyDebuffToEnemy(strikeTarget, "SHOCK", 120, Math.max(8, Math.round(totalAtk * 0.25)), ElementType.KIM);
              addVisualParticles(strikeTarget.x + strikeTarget.width / 2, strikeTarget.y + strikeTarget.height / 2, "#c084fc", "spark", 18, 4.5);
              addFloatingText(strikeTarget.x + strikeTarget.width / 2, strikeTarget.y - 44, `⚡ THIÊN LÔI GIÁNG THẾ! -${thunderDmg}`, "#d8b4fe", 13, true);
              soundEffects.playThunder();
            }
          } else if (mapIdNow !== "FOREST" && mapIdNow !== "MEDITATION" && mapIdNow !== "THUNDER" && mapFieldTimerRef.current >= 600) {
            mapFieldTimerRef.current = 0;
          }
        }

        // Throttled Tactical Dock Telemetry Sync (every ~0.25s)
        telemetrySyncCounterRef.current += dtScale;
        if (telemetrySyncCounterRef.current >= 15) {
          telemetrySyncCounterRef.current = 0;
          const snapNow = Date.now();
          damageWindowRef.current = damageWindowRef.current.filter((entry) => snapNow - entry.t <= 4000);
          const windowSum = damageWindowRef.current.reduce((acc, entry) => acc + entry.dmg, 0);
          setSessionDps(Math.round(windowSum / 4));

          const priorityEnemy =
            enemiesRef.current.find((e) => e.isBoss && e.hp > 0) ||
            enemiesRef.current.find((e) => e.isElite && e.hp > 0) ||
            enemiesRef.current.find((e) => e.hp > 0) ||
            null;

          if (priorityEnemy) {
            const debuffList: TargetDebuffBadge[] = [];
            if (priorityEnemy.debuffs?.burn && priorityEnemy.debuffs.burn.duration > 0) {
              debuffList.push({ type: "BURN", label: "Thiêu Đốt", icon: "🔥", sec: Math.ceil(priorityEnemy.debuffs.burn.duration / 60) });
            }
            if (priorityEnemy.debuffs?.freeze && priorityEnemy.debuffs.freeze.duration > 0) {
              debuffList.push({ type: "FREEZE", label: "Đóng Băng", icon: "❄️", sec: Math.ceil(priorityEnemy.debuffs.freeze.duration / 60) });
            }
            if (priorityEnemy.debuffs?.shock && priorityEnemy.debuffs.shock.duration > 0) {
              debuffList.push({ type: "SHOCK", label: "Tê Liệt", icon: "⚡", sec: Math.ceil(priorityEnemy.debuffs.shock.duration / 60) });
            }
            if (priorityEnemy.debuffs?.root && priorityEnemy.debuffs.root.duration > 0) {
              debuffList.push({ type: "ROOT", label: "Quấn Rễ", icon: "🌿", sec: Math.ceil(priorityEnemy.debuffs.root.duration / 60) });
            }
            if (priorityEnemy.debuffs?.bleed && priorityEnemy.debuffs.bleed.duration > 0) {
              debuffList.push({
                type: "BLEED",
                label: "Xuất Huyết",
                icon: "🩸",
                sec: Math.ceil(priorityEnemy.debuffs.bleed.duration / 60),
                stacks: priorityEnemy.debuffs.bleed.stacks,
              });
            }
            if ((priorityEnemy.stunnedTimer || 0) > 0) {
              debuffList.push({ type: "STUN", label: "Choáng", icon: "💫", sec: Math.ceil((priorityEnemy.stunnedTimer || 0) / 60) });
            }
            if ((priorityEnemy.vulnerableTimer || 0) > 0) {
              debuffList.push({ type: "VULNERABLE", label: "Phá Giáp +30%", icon: "💥", sec: Math.ceil((priorityEnemy.vulnerableTimer || 0) / 60) });
            }

            setFocusTargetSnapshot({
              id: priorityEnemy.id,
              name: priorityEnemy.name,
              element: priorityEnemy.element,
              hp: priorityEnemy.hp,
              maxHp: priorityEnemy.maxHp,
              shield: priorityEnemy.shield || 0,
              maxShield: priorityEnemy.maxShield || 0,
              isBoss: priorityEnemy.isBoss,
              isElite: Boolean(priorityEnemy.isElite),
              affix: priorityEnemy.affix,
              enraged: priorityEnemy.enraged,
              debuffs: debuffList,
            });
          } else {
            setFocusTargetSnapshot(null);
          }
        }

        // Combo decay tick decrement
        if (comboCountRef.current > 0) {
          comboTimerRef.current = Math.max(0, comboTimerRef.current - dtScale);
          if (comboTimerRef.current <= 0) {
            comboCountRef.current = 0;
            setComboCount(0);
            setComboTimer(0);
          }
        }

        // Handle Horizontal movement (Joystick, keyboard keys, or Auto Combat AI)
        let moveX = 0;
        if (keysRef.current["a"] || keysRef.current["arrowleft"]) {
          moveX = -1;
          playerFacingRef.current = -1;
        } else if (keysRef.current["d"] || keysRef.current["arrowright"]) {
          moveX = 1;
          playerFacingRef.current = 1;
        } else if (movementDir !== 0) {
          moveX = movementDir;
          playerFacingRef.current = movementDir;
        } else if (isAutoCombatRef.current && !isMeditating) {
          const cfg = autoSettingsRef.current;
          // Auto Combat AI logic
          if (enemiesRef.current.length > 0) {
            let nearestEnemy: Enemy | null = null;
            let minDist = Infinity;
            const playerCenterX = playerXRef.current + playerWidth / 2;

            for (const en of enemiesRef.current) {
              const enCenterX = en.x + en.width / 2;
              const dist = Math.abs(enCenterX - playerCenterX);
              if (dist < minDist) {
                minDist = dist;
                nearestEnemy = en;
              }
            }

            if (nearestEnemy) {
              const enCenterX = nearestEnemy.x + nearestEnemy.width / 2;
              const dir = enCenterX > playerCenterX ? 1 : -1;
              playerFacingRef.current = dir;

              // Auto Move closer if out of attack range
              const attackRange = 55;
              if (minDist > attackRange) {
                moveX = dir;
              }

              // Auto Mount if distance is large and enabled
              if (cfg.autoMountBetweenFights && !isMountedRef.current && minDist > 120) {
                handleToggleMount();
              }

              // Auto Use HP Potion based on configured threshold
              if (cfg.autoHpThreshold > 0 && (pHPRef.current / totalMaxHp) <= (cfg.autoHpThreshold / 100) && hpPillCountRef.current > 0) {
                handleUseHpPillRef.current();
              }
              // Auto Use MP Potion based on configured threshold
              else if (cfg.autoMpThreshold > 0 && (pMPRef.current / totalMaxMp) <= (cfg.autoMpThreshold / 100) && mpPillCountRef.current > 0) {
                handleUseMpPillRef.current();
              }

              // Auto Use Buff Talisman if enabled (against Boss or when taking damage)
              if (cfg.autoBuffTalisman && !isAtkBuffActive && buffTalismanCount > 0 && (nearestEnemy.isBoss || pHPRef.current / totalMaxHp < 0.4)) {
                handleUseBuffTalisman();
              }

              // Auto Dodge if enabled and enemy is extremely close (< 35px) and ready to strike
              if (cfg.autoDodge && dashCDRef.current <= 0 && minDist < 35 && (nearestEnemy.isBoss || Math.random() < 0.08)) {
                handleDashAction();
              }

              // Auto Skill / Attack Execution Tick (throttled every ~160ms)
              autoCombatTickRef.current = (autoCombatTickRef.current || 0) + dtScale;
              if (autoCombatTickRef.current >= 10) {
                autoCombatTickRef.current = 0;

                // Priority 0: Unleash Elemental Overdrive when full
                if (
                  overdriveTimerRef.current <= 0 &&
                  (elementChargesRef.current[currentLinhCan.element] || 0) >= 100
                ) {
                  handleOverdriveActionRef.current();
                }
                // Priority 0.5: Combo Finisher when >= 12 stacks near enemies
                else if (comboCountRef.current >= 12 && minDist <= 180) {
                  handleComboFinisherActionRef.current();
                }
                // Priority 1: Skill 3 (Thần Thông Active Skill) if enabled
                else {
                  const equippedSkill = CONG_PHAP_ACTIVE_SKILLS.find(s => s.id === playerStats.equippedActiveSkillId);
                  if (cfg.autoSkill3 && equippedSkill && skill3CDRef.current <= 0 && pMPRef.current >= equippedSkill.mpCost) {
                    handleSkill3ActionRef.current();
                  }
                  // Priority 2: Skill 2 (Ultimate Skill) if enabled
                  else if (cfg.autoSkill2 && playerStats.level >= 10 && skill2CDRef.current <= 0 && pMPRef.current >= currentLinhCan.ultimateSkill.mpCost) {
                    handleSkill2ActionRef.current();
                  }
                  // Priority 3: Skill 1 (Starting Skill) if enabled
                  else if (cfg.autoSkill1 && skill1CDRef.current <= 0 && pMPRef.current >= currentLinhCan.startingSkill.mpCost) {
                    handleSkill1ActionRef.current();
                  }
                  // Priority 4: Basic Attack if in range
                  else if (minDist <= 85) {
                    handleAttackActionRef.current();
                  }
                }
              }
            }
          }
        }

        // Stamina consumption & recovery (HUD React state synced at 10Hz below)
        if (moveX !== 0 && !isMeditating && dashActiveRef.current === 0) {
          if (staminaRef.current > 0) {
            staminaRef.current = Math.max(0, staminaRef.current - 0.15 * dtScale);
          }
        } else {
          if (staminaRef.current < maxStamina) {
            const stanceStaminaMult = combatStanceRef.current === "TRUNG_DUNG" ? 1.2 : 1.0;
            staminaRef.current = Math.min(maxStamina, staminaRef.current + 0.4 * stanceStaminaMult * dtScale);
          }
        }

        // Buff Atk timer update
        if (buffAtkTimerRef.current > 0) {
          buffAtkTimerRef.current = Math.max(0, buffAtkTimerRef.current - dtScale);
          if (buffAtkTimerRef.current <= 0) {
            setIsAtkBuffActive(false);
          }
        }

        // Apply Dash force or stamina-based speed with gear moveSpeed + talent speed bonus + Mount speed (+60%)
        const mountSpeedMult = isMountedRef.current ? 1.6 : 1.0;
        const gearSpeedMult = Math.max(0.85, (charSheet.general.tocDoDiChuyen || 100) / 100);
        let speed = (staminaRef.current > 0 ? 4.2 : 2.0) * gearSpeedMult * (1 + (talentBonuses.moveSpeedBonusPercent || 0) / 100) * mountSpeedMult;
        if (dashActiveRef.current > 0) {
          speed = 12;
          dashActiveRef.current = Math.max(0, dashActiveRef.current - dtScale);
          
          // Dash Ghost trail particle in Elemental Resonance color
          const dashElemColor = dominantResonance?.color || {
            KIM: "#fbbf24",
            MOC: "#10b981",
            THUY: "#06b6d4",
            HOA: "#f43f5e",
            THO: "#f97316"
          }[currentLinhCan.element] || "#fbbf24";

          pushParticle({
            x: playerXRef.current + playerWidth / 2 + (Math.random() - 0.5) * 8,
            y: playerYRef.current + playerHeight / 2 + (Math.random() - 0.5) * 8,
            vx: -playerFacingRef.current * (1 + Math.random() * 2),
            vy: (Math.random() - 0.5) * 0.8,
            color: dashElemColor,
            size: Math.random() * 12 + 6,
            life: 0.7,
            decay: 0.04,
            type: "dust"
          });
        }

        if (!isMeditating) {
          playerXRef.current += moveX * speed * dtScale;

          // Gallop particles when mounted
          if (isMountedRef.current && moveX !== 0 && Math.random() < 0.35 * dtScale) {
            addVisualParticles(playerXRef.current + playerWidth / 2, groundY + 14, "#fef08a", "dust", 2, 1.3);
          }

          // Trailing particle effects that follow the character's movement, with colors matching the current Elemental Resonance aura
          if ((moveX !== 0 || dashActiveRef.current > 0) && Math.random() < dtScale) {
            // Elemental Resonance Color Palette (dynamic based on active resonance or base linh can)
            const activeResonanceElement = dominantResonance?.element || currentLinhCan.element;
            const resonanceTrailPalettes: Record<ElementType, string[]> = {
              KIM: ["#fef08a", "#facc15", "#eab308", "#fbbf24", "#ffffff", "#fef9c3"],
              MOC: ["#34d399", "#10b981", "#059669", "#a7f3d0", "#6ee7b7", "#d1fae5"],
              THUY: ["#38bdf8", "#06b6d4", "#0284c7", "#bae6fd", "#e0f2fe", "#7dd3fc"],
              HOA: ["#fb7185", "#f43f5e", "#e11d48", "#fecdd3", "#fda4af", "#ffedd5"],
              THO: ["#fb923c", "#f97316", "#d97706", "#ffedd5", "#fed7aa", "#fde047"],
            };

            const trailPalette = resonanceTrailPalettes[activeResonanceElement] || resonanceTrailPalettes.KIM;
            const chosenTrailColor = dominantResonance?.color && Math.random() < 0.4
              ? dominantResonance.color
              : trailPalette[Math.floor(Math.random() * trailPalette.length)];

            const pType: Particle["type"] =
              Math.random() < 0.35
                ? "gold"
                : activeResonanceElement === ElementType.KIM
                ? "spark"
                : activeResonanceElement === ElementType.MOC
                ? "leaf"
                : activeResonanceElement === ElementType.THUY
                ? "ice"
                : activeResonanceElement === ElementType.HOA
                ? "fire"
                : "earth";

            // Spawn movement trailing particle
            pushParticle({
              x: playerXRef.current + playerWidth / 2 - (moveX || playerFacingRef.current) * 10 + (Math.random() - 0.5) * 14,
              y: playerYRef.current + playerHeight - 4 + (Math.random() - 0.5) * 8,
              vx: -(moveX || playerFacingRef.current) * (0.8 + Math.random() * 1.8) + (Math.random() - 0.5) * 0.6,
              vy: -0.4 - Math.random() * 1.4,
              color: chosenTrailColor,
              size: Math.random() * 3.2 + 1.2,
              life: 0.85 + Math.random() * 0.35,
              decay: 0.022 + Math.random() * 0.02,
              type: pType,
            });

            // Extra radiant resonance shimmer motes when an Elemental Resonance tier is active
            if (dominantResonance?.activeTier && Math.random() < 0.5) {
              pushParticle({
                x: playerXRef.current + playerWidth / 2 + (Math.random() - 0.5) * (playerWidth + 12),
                y: playerYRef.current + playerHeight / 2 + (Math.random() - 0.5) * playerHeight,
                vx: -(moveX || playerFacingRef.current) * 0.5 + (Math.random() - 0.5) * 0.8,
                vy: -0.8 - Math.random() * 0.8,
                color: dominantResonance.color,
                size: Math.random() * 2.5 + 1.0,
                life: 0.75,
                decay: 0.03,
                type: "spark",
              });
            }
          }
        }

        // Constrain player to logical arena borders
        if (playerXRef.current < 10) playerXRef.current = 10;
        if (playerXRef.current > LOGICAL_WIDTH - playerWidth - 10) {
          playerXRef.current = LOGICAL_WIDTH - playerWidth - 10;
        }

        const currentCenterX = playerXRef.current + playerWidth / 2;
        const currentCenterY = playerYRef.current + playerHeight / 2;

        // Percentage positioning of DOM overlay elements inside responsive 16:9 arena
        const centerPctX = `${(currentCenterX / LOGICAL_WIDTH) * 100}%`;
        if (playerAuraRef.current) {
          playerAuraRef.current.style.left = centerPctX;
          playerAuraRef.current.style.top = `${((currentCenterY + 4) / LOGICAL_HEIGHT) * 100}%`;
        }
        if (playerCombatParticlesRef.current) {
          playerCombatParticlesRef.current.style.left = centerPctX;
          playerCombatParticlesRef.current.style.top = `${(currentCenterY / LOGICAL_HEIGHT) * 100}%`;
        }
        if (playerFloorDecalRef.current) {
          playerFloorDecalRef.current.style.left = centerPctX;
          playerFloorDecalRef.current.style.top = `${((groundY + 18) / LOGICAL_HEIGHT) * 100}%`;
        }

        // Maintain combat status based on presence of active enemies or recent attacks
        const hasAliveEnemies = enemiesRef.current.some((e) => e.hp > 0);
        const recentlyEngaged = Date.now() - lastCombatActionTimeRef.current < 4500;
        const activeCombatNow = hasAliveEnemies || recentlyEngaged;
        if (activeCombatNow !== isInCombatRef.current) {
          isInCombatRef.current = activeCombatNow;
          setIsInCombat(activeCombatNow);
        }

        // ------------------ SOUL ECHOES (DASH SILHOUETTES FADING OVER 0.5s) ------------------
        const echoNow = Date.now();
        soulEchoesRef.current = soulEchoesRef.current.filter((echo) => {
          const elapsed = echoNow - echo.createdAt;
          if (elapsed >= echo.duration) return false;

          const progress = elapsed / echo.duration; // 0.0 to 1.0
          const alpha = Math.max(0, (1 - progress) * 0.72);

          ctx.save();
          ctx.globalAlpha = alpha;

          const echoGlowColor = echo.resonanceColor || echo.color;
          ctx.shadowColor = echoGlowColor;
          ctx.shadowBlur = Math.round(18 * (1 - progress));

          // Ghost body silhouette
          ctx.fillStyle = echoGlowColor;
          ctx.beginPath();
          ctx.roundRect(echo.x, echo.y + 8, playerWidth, playerHeight - 10, 8);
          ctx.fill();

          // Inner bright soul core
          ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
          ctx.beginPath();
          ctx.roundRect(echo.x + 4, echo.y + 12, playerWidth - 8, playerHeight - 18, 5);
          ctx.fill();

          // Weapon ghost silhouette
          ctx.strokeStyle = echoGlowColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          const wpnXStart = echo.x + playerWidth / 2;
          const wpnYStart = echo.y + 30;
          const wpnXEnd = wpnXStart + echo.facing * 20;
          const wpnYEnd = wpnYStart - 8;
          ctx.moveTo(wpnXStart, wpnYStart);
          ctx.lineTo(wpnXEnd, wpnYEnd);
          ctx.stroke();

          // Floating label "✨ Tàn Ảnh" (Soul Echo)
          ctx.fillStyle = "#ffffff";
          ctx.font = "italic bold 9px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("✨ Tàn Ảnh", echo.x + playerWidth / 2, echo.y - 4);

          // Subtle spirit dissipation particles floating upward from the echo
          if (Math.random() < 0.35) {
            particlesRef.current.push({
              x: echo.x + Math.random() * playerWidth,
              y: echo.y + Math.random() * playerHeight,
              vx: (Math.random() - 0.5) * 0.6,
              vy: -0.7 - Math.random() * 0.7,
              color: echoGlowColor,
              size: Math.random() * 2.5 + 1.0,
              life: 0.6,
              decay: 0.04,
              type: "spark",
            });
          }

          ctx.restore();
          return true;
        });

        // Draw Player Meditation Dome if meditating
        if (isMeditating) {
          const auraGlow = ctx.createRadialGradient(
            playerXRef.current + playerWidth / 2,
            playerYRef.current + playerHeight / 2,
            5,
            playerXRef.current + playerWidth / 2,
            playerYRef.current + playerHeight / 2,
            40
          );
          auraGlow.addColorStop(0, "rgba(52, 211, 153, 0.4)");
          auraGlow.addColorStop(1, "rgba(52, 211, 153, 0)");
          ctx.fillStyle = auraGlow;
          ctx.beginPath();
          ctx.arc(playerXRef.current + playerWidth / 2, playerYRef.current + playerHeight / 2 + 10, 35, 0, Math.PI * 2);
          ctx.fill();

          // Meditate float particles
          if (Math.random() < 0.1) {
            particlesRef.current.push({
              x: playerXRef.current + Math.random() * playerWidth,
              y: playerYRef.current + playerHeight,
              vx: (Math.random() - 0.5) * 0.5,
              vy: -0.5 - Math.random() * 1.0,
              color: "#34d399",
              size: Math.random() * 3 + 1,
              life: 1.0,
              decay: 0.015,
              type: "leaf"
            });
          }
        }

        // Elemental specific swirling shield/particles around player
        const auraConfig = {
          KIM: { color: "rgba(245, 158, 11, 0.35)", stroke: "#fbbf24", pColor: "#f59e0b", pType: "gold", speedY: -0.9 },
          MOC: { color: "rgba(16, 185, 129, 0.35)", stroke: "#34d399", pColor: "#10b981", pType: "leaf", speedY: -0.6 },
          THUY: { color: "rgba(6, 182, 212, 0.35)", stroke: "#38bdf8", pColor: "#06b6d4", pType: "ice", speedY: -0.7 },
          HOA: { color: "rgba(244, 63, 94, 0.35)", stroke: "#fb7185", pColor: "#f43f5e", pType: "fire", speedY: -1.2 },
          THO: { color: "rgba(249, 115, 22, 0.35)", stroke: "#fb923c", pColor: "#f97316", pType: "earth", speedY: -0.5 }
        }[currentLinhCan.element] || { color: "rgba(245, 158, 11, 0.35)", stroke: "#fbbf24", pColor: "#f59e0b", pType: "gold", speedY: -0.8 };

        // Continuous ambient elemental particles spawning surrounding the player
        if (pHPRef.current > 0 && Math.random() < 0.6) {
          const px = playerXRef.current + playerWidth / 2 + (Math.random() - 0.5) * (playerWidth + 18);
          const py = playerYRef.current + playerHeight - Math.random() * (playerHeight + 8);
          particlesRef.current.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * 0.8,
            vy: auraConfig.speedY - Math.random() * 0.4,
            color: auraConfig.pColor,
            size: Math.random() * 3 + 1.5,
            life: 1.0,
            decay: 0.02 + Math.random() * 0.02,
            type: auraConfig.pType
          });
        }

        // Draw animated pulsating radial elemental aura scaled by Pet Synergy
        const pulse = Math.sin(Date.now() / 250) * 3;
        const pCenterX = playerXRef.current + playerWidth / 2;
        const pCenterY = playerYRef.current + playerHeight / 2 + 10;

        const synergyRadiusMultiplier = petSynergy.synergyType === "SAME_ELEMENT" ? 1.45 : petSynergy.synergyType === "GENERATING_ELEMENT" ? 1.25 : 1.0;
        const baseAuraRadius = (28 + pulse) * synergyRadiusMultiplier;

        const auraGlow = ctx.createRadialGradient(pCenterX, pCenterY, 4, pCenterX, pCenterY, baseAuraRadius);
        auraGlow.addColorStop(0, petSynergy.synergyColor ? `${petSynergy.synergyColor}80` : auraConfig.color);
        auraGlow.addColorStop(0.7, petSynergy.synergyColor ? `${petSynergy.synergyColor}25` : auraConfig.color.replace("0.35", "0.15"));
        auraGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = auraGlow;
        ctx.beginPath();
        ctx.arc(pCenterX, pCenterY, baseAuraRadius, 0, Math.PI * 2);
        ctx.fill();

        // Additional rotating sacred array ring for Đồng Hệ (150%) Synergy
        if (petSynergy.synergyType === "SAME_ELEMENT") {
          const ringAngle = (Date.now() / 600) % (Math.PI * 2);
          ctx.strokeStyle = petSynergy.synergyColor || "#f59e0b";
          ctx.lineWidth = 1.5;
          ctx.shadowColor = petSynergy.synergyColor || "#f59e0b";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.ellipse(pCenterX, groundY + 14, playerWidth * 1.2, playerWidth * 0.45, ringAngle, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // Special Elemental Resonance Aura & Array if active
        if (dominantResonance?.activeTier) {
          const resColor = dominantResonance.color;
          const resAngle = (Date.now() / 450) % (Math.PI * 2);
          const tierPieces = dominantResonance.activeTier.pieceCount;

          // Outer glowing array
          ctx.strokeStyle = resColor;
          ctx.lineWidth = tierPieces >= 6 ? 2.5 : 1.5;
          ctx.shadowColor = resColor;
          ctx.shadowBlur = tierPieces >= 6 ? 16 : 8;
          ctx.beginPath();
          ctx.ellipse(pCenterX, groundY + 15, playerWidth * 1.35, playerWidth * 0.5, resAngle, 0, Math.PI * 2);
          ctx.stroke();

          // Inner counter-rotating ring for 4+ piece sets
          if (tierPieces >= 4) {
            ctx.beginPath();
            ctx.ellipse(pCenterX, groundY + 15, playerWidth * 0.9, playerWidth * 0.35, -resAngle * 1.5, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Top floating aura banner text
          if (tierPieces >= 4) {
            ctx.fillStyle = resColor;
            ctx.font = "bold 9px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(`✨ ${dominantResonance.activeTier.auraName}`, pCenterX, playerYRef.current - 24);
          }
          ctx.shadowBlur = 0;
        }

        // Multi-Layer Combat Power Surge Aura (5+ untouched hit streak or active surge)
        if (untouchedHitStreakRef.current >= 5 || isPowerSurgeActive) {
          const surgeColor = isPowerSurgeActive ? "#fde047" : "#fbbf24";
          const surgeAngle = (Date.now() / 250) % (Math.PI * 2);
          const surgeRadius = 38 + Math.sin(Date.now() / 120) * 6;

          // 1. Radiant Glowing Vortex Ring
          ctx.save();
          ctx.strokeStyle = surgeColor;
          ctx.lineWidth = isPowerSurgeActive ? 3.5 : 2.0;
          ctx.shadowColor = surgeColor;
          ctx.shadowBlur = isPowerSurgeActive ? 25 : 14;
          ctx.beginPath();
          ctx.ellipse(pCenterX, pCenterY, surgeRadius * 0.9, surgeRadius * 0.45, surgeAngle, 0, Math.PI * 2);
          ctx.stroke();

          // 2. Counter-Rotating Inner Sacred Ring
          ctx.beginPath();
          ctx.ellipse(pCenterX, pCenterY, surgeRadius * 0.6, surgeRadius * 0.3, -surgeAngle * 1.5, 0, Math.PI * 2);
          ctx.stroke();

          // 3. Floating Power Surge Banner Text
          ctx.fillStyle = surgeColor;
          ctx.font = "italic bold 10px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`⚡ BẠO PHÁ (${untouchedHitStreakRef.current} TRẢM)`, pCenterX, playerYRef.current - 26);
          ctx.restore();

          // 4. Upward swirling celestial gold sparks
          if (Math.random() < 0.45) {
            particlesRef.current.push({
              x: pCenterX + (Math.random() - 0.5) * (playerWidth + 24),
              y: pCenterY + (Math.random() - 0.5) * (playerHeight + 10),
              vx: (Math.random() - 0.5) * 1.2,
              vy: -1.5 - Math.random() * 2.0,
              color: surgeColor,
              size: Math.random() * 3 + 1.5,
              life: 0.9,
              decay: 0.03,
              type: "gold",
            });
          }
        }

        // Orbiting elemental energy motes around player's waist
        const orbitTime = Date.now() / 350;
        const moteCount = petSynergy.synergyType === "SAME_ELEMENT" ? 6 : petSynergy.synergyType === "GENERATING_ELEMENT" ? 4 : 3;
        for (let i = 0; i < moteCount; i++) {
          const orbitAngle = orbitTime + (i * Math.PI * 2) / moteCount;
          const orbX = pCenterX + Math.cos(orbitAngle) * (playerWidth * (petSynergy.synergyType === "SAME_ELEMENT" ? 1.1 : 0.85));
          const orbY = pCenterY + Math.sin(orbitAngle) * 9;
          const orbSize = (petSynergy.synergyType === "SAME_ELEMENT" ? 3.5 : 2.5) + Math.sin(orbitAngle) * 1.0;

          ctx.fillStyle = petSynergy.synergyColor || auraConfig.stroke;
          ctx.shadowColor = petSynergy.synergyColor || auraConfig.stroke;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(orbX, orbY, orbSize, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0; // Reset shadow

        // ================= TEMPORARY HIGH-INTENSITY ELEMENTAL RESONANCE VISUAL SPECTACLE =================
        if (elementalResonanceRef.current && elementalResonanceRef.current.expiresAt > Date.now()) {
          const resData = elementalResonanceRef.current;
          const remainingRatio = Math.max(0, (resData.expiresAt - Date.now()) / resData.durationMs);
          const el = resData.element;

          const resConfig = {
            KIM: { primary: "#fbbf24", secondary: "#fef08a", core: "#ffffff", name: "KIM LINH", symbol: "🗡️", pType: "gold" as Particle["type"] },
            MOC: { primary: "#10b981", secondary: "#6ee7b7", core: "#ecfdf5", name: "MỘC LINH", symbol: "🌱", pType: "leaf" as Particle["type"] },
            THUY: { primary: "#06b6d4", secondary: "#67e8f9", core: "#f0fdfa", name: "THỦY LINH", symbol: "❄️", pType: "ice" as Particle["type"] },
            HOA: { primary: "#f43f5e", secondary: "#fb7185", core: "#fff1f2", name: "HỎA LINH", symbol: "🔥", pType: "fire" as Particle["type"] },
            THO: { primary: "#f97316", secondary: "#fdba74", core: "#fff7ed", name: "THỔ LINH", symbol: "🪨", pType: "earth" as Particle["type"] },
          }[el] || { primary: "#fbbf24", secondary: "#fef08a", core: "#ffffff", name: "KIM LINH", symbol: "🗡️", pType: "gold" as Particle["type"] };

          ctx.save();
          // 1. High-intensity radial flare corona
          const resRadius = (46 + Math.sin(Date.now() / 90) * 8) * (1 + remainingRatio * 0.3);
          const resGlow = ctx.createRadialGradient(pCenterX, pCenterY, 6, pCenterX, pCenterY, resRadius);
          resGlow.addColorStop(0, `${resConfig.core}ee`);
          resGlow.addColorStop(0.35, `${resConfig.secondary}aa`);
          resGlow.addColorStop(0.75, `${resConfig.primary}44`);
          resGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = resGlow;
          ctx.beginPath();
          ctx.arc(pCenterX, pCenterY, resRadius, 0, Math.PI * 2);
          ctx.fill();

          // 2. Rapid-spinning Sacred Elemental Trigram Matrix Ring on ground
          const fastRot = (Date.now() / 150) % (Math.PI * 2);
          ctx.strokeStyle = resConfig.secondary;
          ctx.lineWidth = 2.8;
          ctx.shadowColor = resConfig.primary;
          ctx.shadowBlur = 24 * remainingRatio;
          ctx.beginPath();
          ctx.ellipse(pCenterX, groundY + 16, playerWidth * 1.5, playerWidth * 0.55, fastRot, 0, Math.PI * 2);
          ctx.stroke();

          // 3. Counter-rotating inner array
          ctx.beginPath();
          ctx.ellipse(pCenterX, groundY + 16, playerWidth * 1.05, playerWidth * 0.38, -fastRot * 1.6, 0, Math.PI * 2);
          ctx.stroke();

          // 4. Element-specific dynamic geometry
          if (el === ElementType.KIM) {
            for (let s = 0; s < 6; s++) {
              const sAngle = fastRot + (s * Math.PI) / 3;
              const sx1 = pCenterX + Math.cos(sAngle) * 20;
              const sy1 = pCenterY + Math.sin(sAngle) * 20;
              const sx2 = pCenterX + Math.cos(sAngle) * (42 + remainingRatio * 16);
              const sy2 = pCenterY + Math.sin(sAngle) * (42 + remainingRatio * 16);
              ctx.strokeStyle = s % 2 === 0 ? "#ffffff" : "#fde047";
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(sx1, sy1);
              ctx.lineTo(sx2, sy2);
              ctx.stroke();
            }
          } else if (el === ElementType.MOC) {
            for (let p = 0; p < 5; p++) {
              const pAngle = -fastRot * 0.8 + (p * Math.PI * 2) / 5;
              ctx.strokeStyle = "#34d399";
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.arc(pCenterX + Math.cos(pAngle) * 24, pCenterY + Math.sin(pAngle) * 16, 12, pAngle, pAngle + Math.PI);
              ctx.stroke();
            }
          } else if (el === ElementType.THUY) {
            for (let c = 0; c < 6; c++) {
              const cAngle = fastRot * 0.6 + (c * Math.PI) / 3;
              const cx = pCenterX + Math.cos(cAngle) * 35;
              const cy = pCenterY + Math.sin(cAngle) * 25;
              ctx.fillStyle = "#ffffff";
              ctx.beginPath();
              ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (el === ElementType.HOA) {
            for (let f = 0; f < 5; f++) {
              const fx = pCenterX + (f - 2) * 10;
              const fy = playerYRef.current - 6 - (Date.now() / 40 + f * 15) % 32;
              ctx.fillStyle = f % 2 === 0 ? "#fde047" : "#f43f5e";
              ctx.beginPath();
              ctx.arc(fx, fy, 4, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (el === ElementType.THO) {
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let t = 0; t < 6; t++) {
              const tAngle = (t * Math.PI) / 3;
              const tx = pCenterX + Math.cos(tAngle) * 34;
              const ty = pCenterY + Math.sin(tAngle) * 28;
              if (t === 0) ctx.moveTo(tx, ty);
              else ctx.lineTo(tx, ty);
            }
            ctx.closePath();
            ctx.stroke();
          }

          // 5. Overhead glowing banner on canvas
          ctx.fillStyle = resConfig.secondary;
          ctx.font = "bold 11px sans-serif";
          ctx.textAlign = "center";
          ctx.shadowColor = resConfig.primary;
          ctx.shadowBlur = 15;
          const tagReason = resData.triggerReason === "THAN_THONG" ? "THẦN THÔNG" : "BẠO KÍCH";
          ctx.fillText(`⚡ CỘNG HƯỞNG ${resConfig.name} (${tagReason})`, pCenterX, playerYRef.current - 38);

          ctx.restore();

          // Continuous upward resonance sparks
          if (Math.random() < 0.75) {
            particlesRef.current.push({
              x: pCenterX + (Math.random() - 0.5) * (playerWidth + 32),
              y: pCenterY + (Math.random() - 0.5) * (playerHeight + 20),
              vx: (Math.random() - 0.5) * 2.5,
              vy: -2.2 - Math.random() * 3.5,
              color: Math.random() < 0.5 ? resConfig.core : resConfig.secondary,
              size: Math.random() * 3.5 + 2.0,
              life: 0.95,
              decay: 0.035,
              type: resConfig.pType,
            });
          }
        }

        // Draw Battle Steed (Chiến Mã) if mounted
        if (isMountedRef.current) {
          ctx.fillStyle = "#9a3412"; // Chestnut brown war steed
          ctx.beginPath();
          const mountX = playerXRef.current - 8;
          const mountY = playerYRef.current + 22;
          ctx.roundRect(mountX, mountY, playerWidth + 16, 20, 6);
          ctx.fill();

          // Golden Saddle & Reins
          ctx.fillStyle = "#f59e0b";
          ctx.fillRect(playerXRef.current + 2, mountY + 2, playerWidth - 4, 4);

          // Steed Mane
          ctx.fillStyle = "#7c2d12";
          const maneX = playerFacingRef.current === 1 ? mountX + playerWidth + 10 : mountX - 8;
          ctx.fillRect(maneX, mountY - 8, 8, 14);

          // Golden Hooves
          ctx.fillStyle = "#fde047";
          ctx.fillRect(mountX + 2, mountY + 18, 5, 3);
          ctx.fillRect(mountX + playerWidth + 8, mountY + 18, 5, 3);
        }

          // Draw Sprite
        ctx.fillStyle = playerFlashHurtRef.current > 0 ? "#ef4444" : "#f1f5f9";
        if (playerFlashHurtRef.current > 0) playerFlashHurtRef.current = Math.max(0, playerFlashHurtRef.current - dtScale);

        // Player Box
        ctx.beginPath();
        ctx.roundRect(playerXRef.current, playerYRef.current + 8, playerWidth, playerHeight - 10, 8);
        ctx.fill();

        // Face details + sword/wand drawing based on system element
        ctx.fillStyle = "#0f172a";
        const eyeX = playerXRef.current + (playerFacingRef.current === 1 ? 24 : 8);
        ctx.fillRect(eyeX, playerYRef.current + 18, 4, 4);

        // Spiritual weapon highlight
        const wpnColor = {
          KIM: "#fbbf24",
          MOC: "#10b981",
          THUY: "#06b6d4",
          HOA: "#f43f5e",
          THO: "#f97316"
        }[currentLinhCan.element];
        ctx.strokeStyle = wpnColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const wpnXStart = playerXRef.current + playerWidth / 2;
        const wpnYStart = playerYRef.current + 30;
        const wpnXEnd = wpnXStart + playerFacingRef.current * 20;
        const wpnYEnd = wpnYStart - 8;
        ctx.moveTo(wpnXStart, wpnYStart);
        ctx.lineTo(wpnXEnd, wpnYEnd);
        ctx.stroke();

        // Emit subtle ambient elemental particle glint off spiritual weapon tip
        if (Math.random() < 0.25 * dtScale) {
          addElementalParticles(wpnXEnd, wpnYEnd, currentLinhCan.element, 1, false, 0);
        }

        // Draw Player name & levels banner above head
        ctx.fillStyle = isMountedRef.current ? "#fbbf24" : "#fcd34d";
        ctx.font = "bold 11px Inter, sans-serif";
        ctx.textAlign = "center";
        const titleText = isMountedRef.current ? `🐎 ${playerStats.name}` : `${playerStats.name}`;
        ctx.fillText(titleText, playerXRef.current + playerWidth / 2, playerYRef.current - 14);

        ctx.fillStyle = isMountedRef.current ? "#38bdf8" : "#94a3b8";
        ctx.font = "9px Courier New, monospace";
        const subtitle = isMountedRef.current ? `[Cưỡi: ${mountName}]` : `Luyện Khí T.${playerStats.level || "0"}`;
        ctx.fillText(subtitle, playerXRef.current + playerWidth / 2, playerYRef.current - 3);

        // Draw Golden/Cyan Guard & Perfect Parry Shield Dome when active
        if (guardWindowSecRef.current > 0 || parryWindowSecRef.current > 0) {
          const isPerfectWindow = parryWindowSecRef.current > 0;
          const shieldCx = playerXRef.current + playerWidth / 2;
          const shieldCy = playerYRef.current + playerHeight / 2;
          const shieldRadius = isPerfectWindow ? 36 : 31;
          ctx.save();
          ctx.strokeStyle = isPerfectWindow ? "#fde047" : "#38bdf8";
          ctx.lineWidth = isPerfectWindow ? 3.5 : 2.2;
          ctx.fillStyle = isPerfectWindow ? "rgba(251, 191, 36, 0.16)" : "rgba(56, 189, 248, 0.12)";
          ctx.beginPath();
          ctx.arc(shieldCx, shieldCy, shieldRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isPerfectWindow ? "#fef08a" : "#bae6fd";
          ctx.font = "bold 9px monospace";
          ctx.textAlign = "center";
          ctx.fillText(isPerfectWindow ? "⚡ PHẢN ĐÒN!" : "🛡️ HỘ THỂ", shieldCx, playerYRef.current - 26);
          ctx.restore();
        } else if (qiBarrierRef.current > 0) {
          const barrierCx = playerXRef.current + playerWidth / 2;
          const barrierCy = playerYRef.current + playerHeight / 2;
          ctx.save();
          ctx.strokeStyle = "rgba(45, 212, 191, 0.72)";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(barrierCx, barrierCy, 28, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Visual shadow underneath player
        ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
        ctx.beginPath();
        ctx.ellipse(playerXRef.current + playerWidth / 2, groundY + 16, playerWidth / 2, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // ------------------ SPIRIT PET COMPANION RENDER & TRAIL ------------------
        if (petSynergy.pet) {
          const equippedPet = petSynergy.pet;
          const targetPetX = playerXRef.current + (playerFacingRef.current === 1 ? -28 : playerWidth + 16);
          const targetPetY = playerYRef.current - 12 + Math.sin(Date.now() / 220) * 6;
          const petFollowAlpha = 1 - Math.pow(0.85, dtScale);

          petXRef.current += (targetPetX - petXRef.current) * petFollowAlpha;
          petYRef.current += (targetPetY - petYRef.current) * petFollowAlpha;

          // Pet Glowing Aura Radius
          const petGlow = ctx.createRadialGradient(
            petXRef.current, petYRef.current, 2,
            petXRef.current, petYRef.current, 18
          );
          petGlow.addColorStop(0, equippedPet.color);
          petGlow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = petGlow;
          ctx.beginPath();
          ctx.arc(petXRef.current, petYRef.current, 18, 0, Math.PI * 2);
          ctx.fill();

          // Pet Core Orb
          ctx.fillStyle = equippedPet.color;
          ctx.beginPath();
          ctx.arc(petXRef.current, petYRef.current, 7, 0, Math.PI * 2);
          ctx.fill();

          // Pet Emoji Companion
          const petEmoji = equippedPet.id === "pet_phoenix" ? "🦩" :
            equippedPet.id === "pet_tiger" ? "🐅" :
            equippedPet.id === "pet_tortoise" ? "🐢" : "🐉";
          ctx.font = "10px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(petEmoji, petXRef.current, petYRef.current + 3);

          // Continuous Elemental Particle Trail from pet and player
          if (Math.random() < 0.65 * dtScale) {
            const pType: Particle["type"] =
              equippedPet.element === ElementType.KIM ? "spark" :
              equippedPet.element === ElementType.MOC ? "leaf" :
              equippedPet.element === ElementType.THUY ? "ice" :
              equippedPet.element === ElementType.HOA ? "fire" : "earth";

            pushParticle({
              x: petXRef.current + (Math.random() - 0.5) * 8,
              y: petYRef.current + (Math.random() - 0.5) * 8,
              vx: -playerFacingRef.current * (0.8 + Math.random() * 1.5),
              vy: -0.4 - Math.random() * 0.8,
              color: equippedPet.color,
              size: Math.random() * 3.5 + 2,
              life: 1.0,
              decay: 0.025 + Math.random() * 0.02,
              type: pType
            });

            pushParticle({
              x: playerXRef.current + Math.random() * playerWidth,
              y: playerYRef.current + playerHeight - 6 + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.5) * 1.2,
              vy: -0.8 - Math.random() * 1.0,
              color: equippedPet.color,
              size: Math.random() * 2.5 + 1.5,
              life: 0.9,
              decay: 0.03 + Math.random() * 0.02,
              type: pType
            });
          }

          // Linh Thú Hợp Kích (Spirit Pet Active Assist Strike every ~3.5s)
          if (!isMeditating && enemiesRef.current.length > 0) {
            petAssistTimerRef.current += dtScale;
            if (petAssistTimerRef.current >= 210) {
              let nearestTarget: Enemy | null = null;
              let minDist = Infinity;
              for (const en of enemiesRef.current) {
                if (en.hp <= 0 || en.isDead) continue;
                const d = Math.hypot((en.x + en.width / 2) - petXRef.current, (en.y + en.height / 2) - petYRef.current);
                if (d < minDist) {
                  minDist = d;
                  nearestTarget = en;
                }
              }
              if (nearestTarget) {
                petAssistTimerRef.current = 0;
                const tx = nearestTarget.x + nearestTarget.width / 2;
                const ty = nearestTarget.y + nearestTarget.height / 2;
                const angle = Math.atan2(ty - petYRef.current, tx - petXRef.current);
                const assistDmg = Math.max(8, Math.round(totalAtk * 0.65));
                projectilesRef.current.push({
                  id: `pet_assist_${Date.now()}_${Math.random()}`,
                  x: petXRef.current,
                  y: petYRef.current,
                  vx: Math.cos(angle) * 11,
                  vy: Math.sin(angle) * 11,
                  radius: 8,
                  color: equippedPet.color,
                  isEnemy: false,
                  isPetAssist: true,
                  damage: assistDmg,
                  element: equippedPet.element,
                  trailColor: `${equippedPet.color}55`,
                  duration: 90,
                });
                addVisualParticles(petXRef.current, petYRef.current, equippedPet.color, "gold", 8, 3);
                addFloatingText(petXRef.current, petYRef.current - 16, `${petEmoji} Hợp Kích!`, equippedPet.color, 11);
              }
            }
          }
        }

        // ------------------ ĐỒNG HÀNH HỢP KÍCH (ACTIVE PARTY COMPANIONS) ------------------
        if (!isMeditating && enemiesRef.current.length > 0 && activePartyCompanionsRef.current.length > 0) {
          const pCenterX = playerXRef.current + playerWidth / 2;
          const pCenterY = playerYRef.current + playerHeight / 2;

          activePartyCompanionsRef.current.forEach((comp, cIdx) => {
            if (companionCooldownsRef.current[comp.id] === undefined) {
              companionCooldownsRef.current[comp.id] = 90 + cIdx * 100;
            }
            companionCooldownsRef.current[comp.id] -= dtScale;

            if (companionCooldownsRef.current[comp.id] <= 0) {
              let nearestTarget: Enemy | null = null;
              let minDist = Infinity;
              for (const en of enemiesRef.current) {
                if (en.hp <= 0 || en.isDead) continue;
                const d = Math.hypot((en.x + en.width / 2) - pCenterX, (en.y + en.height / 2) - pCenterY);
                if (d < minDist) {
                  minDist = d;
                  nearestTarget = en;
                }
              }

              if (nearestTarget) {
                const bondLv = Math.max(1, Number(comp.bondLevel || 1));
                const cdFrames = Math.max(
                  240,
                  Math.round(comp.specialSkill.cooldownSeconds * 60 * (1 - Math.min(0.35, (bondLv - 1) * 0.035)))
                );
                companionCooldownsRef.current[comp.id] = cdFrames;

                const originX = pCenterX + (cIdx % 2 === 0 ? -24 : 24);
                const originY = pCenterY - 10;
                const tx = nearestTarget.x + nearestTarget.width / 2;
                const ty = nearestTarget.y + nearestTarget.height / 2;
                const angle = Math.atan2(ty - originY, tx - originX);

                const compColor = {
                  KIM: "#fbbf24",
                  MOC: "#34d399",
                  THUY: "#38bdf8",
                  HOA: "#fb7185",
                  THO: "#fb923c",
                }[comp.element] || "#38bdf8";

                const compDmg = Math.max(
                  14,
                  Math.round(
                    (totalAtk * 0.45 + comp.atk * 2.2) *
                      comp.specialSkill.damageMultiplier *
                      (1 + (bondLv - 1) * 0.08)
                  )
                );

                projectilesRef.current.push({
                  id: `comp_assist_${comp.id}_${Date.now()}`,
                  x: originX,
                  y: originY,
                  vx: Math.cos(angle) * 12,
                  vy: Math.sin(angle) * 12,
                  radius: 10,
                  color: compColor,
                  isEnemy: false,
                  isCompanionAssist: true,
                  damage: compDmg,
                  element: comp.element,
                  trailColor: `${compColor}55`,
                  duration: 95,
                });

                if (comp.specialSkill.icon === "❄️" || comp.specialSkill.icon === "🌿") {
                  const compHeal = Math.max(4, Math.round(totalMaxHp * 0.04));
                  pHPRef.current = Math.min(totalMaxHp, pHPRef.current + compHeal);
                  setPhp(pHPRef.current);
                  grantQiBarrier(Math.round(maxQiBarrier * 0.12));
                }

                addVisualParticles(originX, originY, compColor, "gold", 10, 3.6);
                addFloatingText(
                  originX,
                  originY - 22,
                  `${comp.portrait} ${comp.name}: ${comp.specialSkill.name}!`,
                  compColor,
                  11,
                  true
                );
                combatSyncManager.addLog(
                  "INFO",
                  "Đồng Hành",
                  `${comp.portrait} ${comp.name} thi triển [${comp.specialSkill.name}] (${compDmg} ST)!`
                );
              }
            }
          });
        }
      } else {
        // Player is Dead
        ctx.fillStyle = "#ef4444";
        ctx.font = "bold 18px Courier New, monospace";
        ctx.textAlign = "center";
        ctx.fillText("💀 HỒN PHI PHÁCH TÁN 💀", LOGICAL_WIDTH / 2, 120);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "12px Inter, sans-serif";
        ctx.fillText("Nhấn nút Hồi Phục bên dưới để tiếp tục Luyện Công", LOGICAL_WIDTH / 2, 145);
      }

      // ------------------ PROJECTILES PHYSICS ------------------
      for (let idx = projectilesRef.current.length - 1; idx >= 0; idx--) {
        const proj = projectilesRef.current[idx];
        proj.x += proj.vx * dtScale;
        proj.y += proj.vy * dtScale;

        // Draw Trail
        ctx.fillStyle = proj.trailColor;
        ctx.beginPath();
        ctx.arc(proj.x - proj.vx * 1.5, proj.y, Math.max(1, proj.radius - 2), 0, Math.PI * 2);
        ctx.fill();

        // Spawn dynamic, floating elemental trail particles as projectiles travel
        if (Math.random() < 0.35 * dtScale) {
          const projType: Particle["type"] =
            proj.element === ElementType.KIM ? "spark" :
            proj.element === ElementType.MOC ? "leaf" :
            proj.element === ElementType.THUY ? "ice" :
            proj.element === ElementType.HOA ? "fire" : "earth";

          pushParticle({
            x: proj.x - proj.vx * 0.5,
            y: proj.y + (Math.random() - 0.5) * 6,
            vx: -proj.vx * 0.15 + (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.6,
            color: proj.color,
            size: Math.random() * 2 + 1.5,
            life: 0.7,
            decay: 0.04 + Math.random() * 0.03,
            type: projType
          });
        }

        // Draw Core
        ctx.fillStyle = proj.color;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
        ctx.fill();

        // Collision checks
        if (proj.isEnemy) {
          // Hits Player
          if (
            pHPRef.current > 0 &&
            dashActiveRef.current === 0 && // Invulnerable in dash
            immortalInvulRef.current === 0 && // Invulnerable in Immortal Soul
            proj.x >= playerXRef.current &&
            proj.x <= playerXRef.current + playerWidth &&
            proj.y >= playerYRef.current &&
            proj.y <= playerYRef.current + playerHeight
          ) {
            swapPopAt(projectilesRef.current, idx);

            // 1. Perfect Parry reflects projectile & grants Guaranteed Crit!
            if (parryWindowSecRef.current > 0) {
              soundEffects.playParry();
              parryWindowSecRef.current = 0;
              guardWindowSecRef.current = 0;
              if (buildAffixesRef.current.parryCounterCritPct > 0) {
                parryCritSurgeSecRef.current = 4.0;
              }
              setParryVisualState("NONE");
              guaranteedCritRef.current = true;
              setIsGuaranteedCritReady(true);

              pMPRef.current = Math.min(totalMaxMp, pMPRef.current + Math.max(5, Math.round(totalMaxMp * 0.15)));
              setPmp(pMPRef.current);
              staminaRef.current = Math.min(maxStamina, staminaRef.current + 25);
              setStamina(Math.round(staminaRef.current));
              grantQiBarrier(Math.round(maxQiBarrier * 0.35), "Phản Đòn");
              if (combatStanceRef.current === "HUYEN_VU") {
                const parryHeal = Math.max(5, Math.round(totalMaxHp * 0.10));
                pHPRef.current = Math.min(totalMaxHp, pHPRef.current + parryHeal);
                setPhp(pHPRef.current);
                addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 44, `🛡️ Huyền Vũ +${parryHeal} HP`, "#38bdf8", 12);
              }

              // Reflect projectile back toward enemy
              projectilesRef.current.push({
                x: proj.x,
                y: proj.y,
                vx: -proj.vx * 1.8,
                vy: 0,
                radius: proj.radius + 3,
                color: "#fde047",
                isEnemy: false,
                damage: Math.max(proj.damage * 2, Math.round(totalAtk * 1.8)),
                element: currentLinhCan.element,
                trailColor: "rgba(251, 191, 36, 0.45)",
              });

              applyScreenShake(7);
              addFloorRipple(playerXRef.current + playerWidth / 2, groundY + 18, "#fbbf24", 95);
              addVisualParticles(proj.x, proj.y, "#fde047", "spark", 18, 5);
              addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 26, "⚡ PHẢN KIẾM TUYỆT ĐỐI!", "#fde047", 15, true, "#f59e0b");
            } else {
              // 2. Dodge check from talent and Thân Pháp / Né Tránh (Group 2)
              const totalDodgePct = (talentBonuses.dodgeChancePercent || 0) + (charSheet.general.dodgePct || 0);
              const dodged = totalDodgePct > 0 && Math.random() < Math.min(0.75, totalDodgePct / 100);

              if (dodged) {
                soundEffects.playDodge();
                addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 20, "💨 THÂN PHÁP NÉ ĐÒN!", "#38bdf8", 13);
              } else {
                // Calculate defense absorption
                let finalAtk = proj.damage;
                let isCounter = false;

                // Element relation counter check (Monster element counters player element)
                const relation = ELEMENT_RELATIONS[proj.element];
                if (relation && relation.counters === currentLinhCan.element) {
                  finalAtk = Math.round(finalAtk * 1.20);
                  isCounter = true;
                }

                let absorbed = Math.max(1, finalAtk - Math.round(totalDef * 0.4));
                // Undying Aegis: reduce incoming damage by 25% if HP < 50%
                if (talentBonuses.undyingAegisLowHp && (pHPRef.current / totalMaxHp < 0.5)) {
                  absorbed = Math.max(1, Math.round(absorbed * 0.75));
                }

                // Elemental Resistance Reduction (Group 3 Kháng Tính Ngũ Hành + Huyền Vũ Stance)
                let resistVal = (charSheet.resists.khangTatCa || 0) + (combatStanceRef.current === "HUYEN_VU" ? 12 : 0);
                if (proj.element === ElementType.KIM) resistVal += charSheet.resists.khangKim;
                else if (proj.element === ElementType.MOC) resistVal += charSheet.resists.khangMoc;
                else if (proj.element === ElementType.THUY) resistVal += charSheet.resists.khangThuy;
                else if (proj.element === ElementType.HOA) resistVal += charSheet.resists.khangHoa;
                else if (proj.element === ElementType.THO) resistVal += charSheet.resists.khangTho;

                const cappedResist = Math.min(charSheet.resists.maxResistCap || 75, Math.max(0, resistVal));
                if (cappedResist > 0) {
                  absorbed = Math.max(1, Math.round(absorbed * (1 - cappedResist / 100)));
                }

                // Miễn Sát Thương (%) Mitigation (Group 4 Special Option)
                const mienStPct = Math.min(60, Math.max(0, charSheet.specialOptions.mienSatThuongPct || 0));
                if (mienStPct > 0) {
                  absorbed = Math.max(1, Math.round(absorbed * (1 - mienStPct / 100)));
                }

                // Iron Guard reduces incoming damage by 65% and preserves combo
                const isGuarded = guardWindowSecRef.current > 0;
                if (isGuarded) {
                  absorbed = Math.max(1, Math.round(absorbed * 0.35));
                  soundEffects.playGuard();
                  addVisualParticles(proj.x, proj.y, "#38bdf8", "spark", 10, 3);
                } else {
                  soundEffects.playShield();
                }

                // Apply damage (with Lv20 Immortal Soul protection)
                const actualTaken = applyPlayerIncomingDamage(absorbed);

                if (actualTaken > 0) {
                  if (!isGuarded) {
                    const fhrPct = Math.min(75, charSheet.general.thoiGianPhucHoi || 0);
                    playerFlashHurtRef.current = Math.max(3, Math.round(10 * (1 - fhrPct / 100)));

                    if (comboCountRef.current > 0 || untouchedHitStreakRef.current > 0) {
                      comboCountRef.current = 0;
                      comboTimerRef.current = 0;
                      untouchedHitStreakRef.current = 0;
                      setUntouchedHitStreak(0);
                      setComboCount(0);
                      setComboTimer(0);
                      addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 28, "💥 Đứt Quãng Liên Kích!", "#f43f5e", 12);
                    }
                  }

                  applyScreenShake(isGuarded ? 2 : 5, "set");

                  addFloatingText(
                    playerXRef.current + playerWidth / 2,
                    playerYRef.current - 10,
                    `${isGuarded ? "🛡️ Đỡ -" : "-"}${actualTaken}${isCounter ? " (BỊ KHẮC!)" : ""}`,
                    isGuarded ? "#38bdf8" : isCounter ? "#d946ef" : "#ef4444",
                    isCounter ? 15 : 13
                  );
                }
              }
            }
            continue;
          }
        } else {
          // Hits Enemies
          let projConsumed = false;
          for (let eIdx = 0; eIdx < enemiesRef.current.length; eIdx++) {
            const enemy = enemiesRef.current[eIdx];
            if (enemy.hp <= 0 || enemy.isDead) continue;
            if (
              proj.x >= enemy.x &&
              proj.x <= enemy.x + enemy.width &&
              proj.y >= enemy.y &&
              proj.y <= enemy.y + enemy.height
            ) {
              projConsumed = true;
              swapPopAt(projectilesRef.current, idx);

              dealDamageToEnemy(enemy, proj.damage, true, proj.element);

              const projImpactType: Particle["type"] =
                proj.element === ElementType.KIM ? "spark" :
                proj.element === ElementType.MOC ? "leaf" :
                proj.element === ElementType.THUY ? "ice" :
                proj.element === ElementType.HOA ? "fire" : "earth";
              addVisualParticles(proj.x, proj.y, proj.color, projImpactType, 12, 3.5);
              break;
            }
          }
          if (projConsumed) continue;
        }

        // Out of bounds or expired duration remove
        if (proj.duration !== undefined) {
          proj.duration -= dtScale;
        }
        if (
          proj.x < -100 ||
          proj.x > LOGICAL_WIDTH + 100 ||
          proj.y < -80 ||
          proj.y > LOGICAL_HEIGHT + 80 ||
          (proj.duration !== undefined && proj.duration <= 0)
        ) {
          swapPopAt(projectilesRef.current, idx);
        }
      }

      // ------------------ GROUND HAZARD TELEGRAPHS (BOSS / ELITE AOE ZONES) ------------------
      for (let hIdx = groundHazardsRef.current.length - 1; hIdx >= 0; hIdx--) {
        const hz = groundHazardsRef.current[hIdx];
        hz.chargeFrames -= dtScale;
        const progress = Math.max(0, 1 - hz.chargeFrames / (hz.maxChargeFrames || 1));

        // Draw telegraph danger circle on ground
        ctx.save();
        ctx.fillStyle = `rgba(244, 63, 94, ${0.15 + progress * 0.25})`;
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(hz.x, hz.y, hz.radius, hz.radius * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Expanding inner fill showing exact detonation timing
        ctx.fillStyle = "rgba(251, 146, 60, 0.35)";
        ctx.beginPath();
        ctx.ellipse(hz.x, hz.y, hz.radius * progress, hz.radius * 0.3 * progress, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fde047";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText("⚠️ VÙNG NGUY HIỂM!", hz.x, hz.y - 16);
        ctx.restore();

        if (hz.chargeFrames <= 0) {
          // Eruption visuals
          applyScreenShake(7);
          addVisualParticles(hz.x, hz.y - 12, "#f43f5e", "fire", 22, 5.2);
          addFloorRipple(hz.x, hz.y, "#f43f5e", hz.radius * 1.2);
          soundEffects.playFire();

          const playerCx = playerXRef.current + playerWidth / 2;
          if (
            pHPRef.current > 0 &&
            !isMeditating &&
            dashActiveRef.current === 0 &&
            immortalInvulRef.current === 0 &&
            Math.abs(playerCx - hz.x) <= hz.radius + playerWidth * 0.3
          ) {
            if (parryWindowSecRef.current > 0) {
              soundEffects.playParry();
              parryWindowSecRef.current = 0;
              guardWindowSecRef.current = 0;
              if (buildAffixesRef.current.parryCounterCritPct > 0) {
                parryCritSurgeSecRef.current = 4.0;
              }
              setParryVisualState("NONE");
              guaranteedCritRef.current = true;
              setIsGuaranteedCritReady(true);
              pMPRef.current = Math.min(totalMaxMp, pMPRef.current + Math.max(5, Math.round(totalMaxMp * 0.15)));
              setPmp(pMPRef.current);
              staminaRef.current = Math.min(maxStamina, staminaRef.current + 25);
              setStamina(Math.round(staminaRef.current));
              grantQiBarrier(Math.round(maxQiBarrier * 0.35), "Phản Thiên Kiếp");
              if (combatStanceRef.current === "HUYEN_VU") {
                const parryHeal = Math.max(5, Math.round(totalMaxHp * 0.10));
                pHPRef.current = Math.min(totalMaxHp, pHPRef.current + parryHeal);
                setPhp(pHPRef.current);
                addFloatingText(playerCx, playerYRef.current - 48, `🛡️ Huyền Vũ +${parryHeal} HP`, "#38bdf8", 12);
              }
              addFloatingText(playerCx, playerYRef.current - 30, "⚡ PHẢN THIÊN KIẾM!", "#fde047", 15, true);
            } else {
              let absorbed = Math.max(1, hz.damage - Math.round(totalDef * 0.35));
              if (combatStanceRef.current === "HUYEN_VU") {
                absorbed = Math.max(1, Math.round(absorbed * 0.88));
              }
              const mienStPct = Math.min(60, Math.max(0, charSheet.specialOptions.mienSatThuongPct || 0));
              if (mienStPct > 0) absorbed = Math.max(1, Math.round(absorbed * (1 - mienStPct / 100)));
              const isGuarded = guardWindowSecRef.current > 0;
              if (isGuarded) {
                absorbed = Math.max(1, Math.round(absorbed * 0.35));
                soundEffects.playGuard();
              } else {
                soundEffects.playShield();
                playerFlashHurtRef.current = 8;
              }
              const actualTaken = applyPlayerIncomingDamage(absorbed);
              if (actualTaken > 0) {
                addFloatingText(
                  playerCx,
                  playerYRef.current - 12,
                  `${isGuarded ? "🛡️ Đỡ -" : "🔥 -"}${actualTaken}`,
                  isGuarded ? "#38bdf8" : "#ef4444",
                  14
                );
              }
            }
          }
          swapPopAt(groundHazardsRef.current, hIdx);
        }
      }

      // ------------------ BATTLEFIELD SHRINES (LINH ĐÀN CHIẾN TRƯỜNG) ------------------
      if (!isMeditating && pHPRef.current > 0) {
        shrineSpawnTimerRef.current = Math.max(0, shrineSpawnTimerRef.current - dtScale);
        if (shrineSpawnTimerRef.current <= 0 && shrinesRef.current.length === 0) {
          shrineSpawnTimerRef.current = 1400;
          const kinds: Array<{ kind: BattlefieldShrine["kind"]; label: string; color: string; icon: string }> = [
            { kind: "KIEM_DAN", label: "Kiếm Đàn (+30% Bạo 10s)", color: "#f59e0b", icon: "⚔️" },
            { kind: "LINH_TUYEN", label: "Linh Tuyền (+25% HP/MP)", color: "#34d399", icon: "💧" },
            { kind: "LOI_CO", label: "Lôi Cổ (Sấm Sét AoE)", color: "#38bdf8", icon: "⚡" },
          ];
          const picked = kinds[Math.floor(Math.random() * kinds.length)];
          shrinesRef.current.push({
            id: `shrine_${Date.now()}`,
            kind: picked.kind,
            x: 130 + Math.random() * 540,
            y: groundY + 14,
            ttlFrames: 900,
            label: picked.label,
            color: picked.color,
            icon: picked.icon,
          });
        }
      }

      for (let sIdx = shrinesRef.current.length - 1; sIdx >= 0; sIdx--) {
        const sh = shrinesRef.current[sIdx];
        sh.ttlFrames -= dtScale;
        if (sh.ttlFrames <= 0) {
          swapPopAt(shrinesRef.current, sIdx);
          continue;
        }

        // Draw Shrine pedestal & floating crystal
        const bob = Math.sin(Date.now() * 0.006) * 4;
        ctx.save();
        ctx.strokeStyle = sh.color;
        ctx.fillStyle = `${sh.color}28`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sh.x, sh.y + 4, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = "18px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(sh.icon, sh.x, sh.y - 12 + bob);

        ctx.fillStyle = sh.color;
        ctx.font = "bold 9px monospace";
        ctx.fillText(sh.label, sh.x, sh.y - 30 + bob);
        ctx.restore();

        // Pickup check when player steps near
        const playerCx = playerXRef.current + playerWidth / 2;
        if (pHPRef.current > 0 && !isMeditating && Math.abs(playerCx - sh.x) <= 44) {
          soundEffects.playChime();
          addFloorRipple(sh.x, sh.y, sh.color, 95);
          addVisualParticles(sh.x, sh.y - 12, sh.color, "gold", 20, 4.2);

          if (sh.kind === "KIEM_DAN") {
            shrineCritTimerRef.current = 600; // 10s
            setShrineCritSec(10);
            addFloatingText(sh.x, sh.y - 36, "⚔️ KIẾM ĐÀN: +30% BẠO KÍCH (10s)!", "#fbbf24", 15, true);
          } else if (sh.kind === "LINH_TUYEN") {
            const healHp = Math.round(totalMaxHp * 0.25 * waveAura.healMult);
            const healMp = Math.round(totalMaxMp * 0.25 * waveAura.healMult);
            pHPRef.current = Math.min(totalMaxHp, pHPRef.current + healHp);
            pMPRef.current = Math.min(totalMaxMp, pMPRef.current + healMp);
            setPhp(pHPRef.current);
            setPmp(pMPRef.current);
            grantQiBarrier(Math.round(maxQiBarrier * 0.4), "Linh Tuyền");
            addFloatingText(sh.x, sh.y - 36, `💧 LINH TUYỀN: +${healHp} HP & +${healMp} MP!`, "#34d399", 15, true);
          } else {
            addFloatingText(sh.x, sh.y - 36, "⚡ LÔI CỔ CHẤN THIÊN!", "#38bdf8", 16, true);
            applyScreenShake(6, "set");
            enemiesRef.current.forEach((en) => {
              if (en.hp > 0) {
                dealDamageToEnemy(en, Math.round(totalAtk * 2.4), true, ElementType.KIM);
                applyDebuffToEnemy(en, "SHOCK", 150, Math.round(totalAtk * 0.2), ElementType.KIM);
              }
            });
          }

          combatSyncManager.addLog("INFO", "Linh Đàn", `Kích hoạt ${sh.label}!`);
          swapPopAt(shrinesRef.current, sIdx);
        }
      }

      // ------------------ ENEMIES PHYSICS & RENDER ------------------
      let frameBossHp: number | null = null;
      for (let idx = enemiesRef.current.length - 1; idx >= 0; idx--) {
        const enemy = enemiesRef.current[idx];

        if (enemy.hp <= 0) {
          handleEnemyDeath(enemy);
          swapPopAt(enemiesRef.current, idx);
          continue;
        }

        // Ensure debuffs container exists
        if (!enemy.debuffs) enemy.debuffs = {};

        // Base speed fallback
        if (enemy.baseSpeed === undefined) {
          enemy.baseSpeed = enemy.speed || 0.8;
        }

        // Boss 3-Phase Transitions: Phase 2 (<= 65% HP) & Phase 3 Enrage (<= 30% HP)
        if (enemy.isBoss) {
          const currentPhase = enemy.bossPhase || 1;
          if (currentPhase < 2 && enemy.hp <= enemy.maxHp * 0.65) {
            enemy.bossPhase = 2;
            enemy.baseSpeed = (enemy.baseSpeed || 0.8) * 1.15;
            applyScreenShake(7, "set");
            soundEffects.playBreakthrough();
            addFloatingText(enemy.x + enemy.width / 2, enemy.y - 44, "⚡ YÊU VƯƠNG THỨC TỈNH (GIAI ĐOẠN 2)!", "#fbbf24", 15, true);
            const pxCenter = playerXRef.current + playerWidth / 2;
            [-65, 65].forEach((offset) => {
              groundHazardsRef.current.push({
                id: `hz_p2_${Date.now()}_${offset}_${Math.random()}`,
                x: Math.max(60, Math.min(LOGICAL_WIDTH - 60, pxCenter + offset)),
                y: groundY + 14,
                radius: 56,
                chargeFrames: 72,
                maxChargeFrames: 72,
                damage: Math.round(enemy.atk * 1.4),
                element: enemy.element,
                sourceName: enemy.name,
              });
            });
          }
          if ((!enemy.enraged || currentPhase < 3) && enemy.hp <= enemy.maxHp * 0.3) {
            enemy.bossPhase = 3;
            enemy.enraged = true;
            enemy.baseSpeed = (enemy.baseSpeed || 0.8) * 1.3;
            enemy.atk = Math.round(enemy.atk * 1.25);
            applyScreenShake(9, "set");
            soundEffects.playBreakthrough();
            addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, "#f43f5e", "fire", 30, 5.5);
            addFloatingText(enemy.x + enemy.width / 2, enemy.y - 44, "🔥 YÊU VƯƠNG CUỒNG NỘ (GIAI ĐOẠN 3)!", "#f43f5e", 16, true, "#e11d48");
          }
        }

        // Decrement vulnerable & legacy status timers
        if (enemy.vulnerableTimer && enemy.vulnerableTimer > 0) {
          enemy.vulnerableTimer = Math.max(0, enemy.vulnerableTimer - dtScale);
        }

        // Decrement legacy status timers
        if (enemy.frozenTimer && enemy.frozenTimer > 0) {
          enemy.frozenTimer = Math.max(0, enemy.frozenTimer - dtScale);
        }
        if (enemy.stunnedTimer && enemy.stunnedTimer > 0) {
          enemy.stunnedTimer = Math.max(0, enemy.stunnedTimer - dtScale);
        }

        // --- STATUS EFFECT TICK PROCESSING (Burn, Freeze, Shock, Root, Bleed) ---
        let currentEffectiveSpeed = enemy.baseSpeed;
        let isRooted = false;
        let isBurned = false;
        let isShocked = false;
        let isFrozenDebuff = false;
        let isBleeding = false;

        // 1. Process Burn (Hỏa DoT, -20% Atk)
        if (enemy.debuffs.burn) {
          const burn = enemy.debuffs.burn;
          burn.duration -= dtScale;
          burn.tickTimer = (burn.tickTimer || 0) + dtScale;
          isBurned = true;

          // Tick DoT damage every 30 frames (~0.5s)
          if (burn.tickTimer >= 30) {
            burn.tickTimer -= 30;
            const burnDmg = Math.max(1, Math.round(burn.damagePerTick || 5));
            enemy.hp = Math.max(0, enemy.hp - burnDmg);
            enemy.isHurt = 4;
            addFloatingText(
              enemy.x + enemy.width / 2 + (Math.random() - 0.5) * 16,
              enemy.y - 14,
              `🔥 ${burnDmg}`,
              "#f97316",
              12,
              false,
              "#ea580c"
            );
            addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, "#f97316", "fire", 4, 2);
          }

          if (burn.duration <= 0) {
            delete enemy.debuffs.burn;
          }
        }

        // 2. Process Freeze (Thủy Immobilization)
        if (enemy.debuffs.freeze) {
          const freeze = enemy.debuffs.freeze;
          freeze.duration -= dtScale;
          isFrozenDebuff = true;
          currentEffectiveSpeed = 0; // Frozen solid

          if (Math.random() < 0.22 * dtScale) {
            addVisualParticles(
              enemy.x + Math.random() * enemy.width,
              enemy.y + Math.random() * enemy.height,
              "#38bdf8",
              "ice",
              2,
              1.5
            );
          }

          if (freeze.duration <= 0) {
            delete enemy.debuffs.freeze;
          }
        }

        // 3. Process Shock (Lôi / Kim Jolts & Chain Lightning)
        if (enemy.debuffs.shock) {
          const shock = enemy.debuffs.shock;
          shock.duration -= dtScale;
          shock.tickTimer = (shock.tickTimer || 0) + dtScale;
          isShocked = true;

          // Shock electric jolt tick every 45 frames
          if (shock.tickTimer >= 45) {
            shock.tickTimer -= 45;
            const shockDmg = Math.max(1, Math.round(shock.damagePerTick || 6));
            enemy.hp = Math.max(0, enemy.hp - shockDmg);
            enemy.isHurt = 6;
            // Mini-stun on shock jolt
            enemy.stunnedTimer = Math.max(enemy.stunnedTimer || 0, 18);
            soundEffects.playThunder();

            addFloatingText(
              enemy.x + enemy.width / 2,
              enemy.y - 16,
              `⚡ GIẬT SÉT ${shockDmg}!`,
              "#fef08a",
              13,
              true,
              "#eab308"
            );
            addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, "#fde047", "spark", 8, 3.5);

            // Chain shock arc to other nearby enemies
            enemiesRef.current.forEach((otherEnemy) => {
              if (otherEnemy !== enemy && Math.hypot(otherEnemy.x - enemy.x, otherEnemy.y - enemy.y) < 140) {
                const chainDmg = Math.max(1, Math.round(shockDmg * 0.6));
                otherEnemy.hp = Math.max(0, otherEnemy.hp - chainDmg);
                otherEnemy.isHurt = 4;
                addFloatingText(otherEnemy.x + otherEnemy.width / 2, otherEnemy.y - 12, `⚡ ${chainDmg}`, "#fde047", 11);
                addVisualParticles(otherEnemy.x + otherEnemy.width / 2, otherEnemy.y + otherEnemy.height / 2, "#fde047", "spark", 4, 2);
              }
            });
          }

          if (shock.duration <= 0) {
            delete enemy.debuffs.shock;
          }
        }

        // 4. Process Root (Mộc / Thổ Entanglement)
        if (enemy.debuffs.root) {
          const root = enemy.debuffs.root;
          root.duration -= dtScale;
          isRooted = true;
          currentEffectiveSpeed = 0; // Anchored to the ground

          if (Math.random() < 0.2 * dtScale) {
            addVisualParticles(
              enemy.x + Math.random() * enemy.width,
              groundY,
              "#22c55e",
              "leaf",
              2,
              1.2
            );
          }

          if (root.duration <= 0) {
            delete enemy.debuffs.root;
          }
        }

        // 5. Process Bleed (Kim / Physical Hemorrhage)
        if (enemy.debuffs.bleed) {
          const bleed = enemy.debuffs.bleed;
          bleed.duration -= dtScale;
          bleed.tickTimer = (bleed.tickTimer || 0) + dtScale;
          isBleeding = true;

          // Tick Bleed every 30 frames (~0.5s)
          if (bleed.tickTimer >= 30) {
            bleed.tickTimer -= 30;
            const stacks = bleed.stacks || 1;
            const moveAmp = (currentEffectiveSpeed > 0 && !isFrozenDebuff && !isRooted) ? 1.5 : 1.0;
            const bleedDmg = Math.max(1, Math.round((bleed.damagePerTick || 5) * stacks * moveAmp));
            enemy.hp = Math.max(0, enemy.hp - bleedDmg);
            enemy.isHurt = 4;

            addFloatingText(
              enemy.x + enemy.width / 2 + (Math.random() - 0.5) * 14,
              enemy.y - 14,
              `🩸 ${bleedDmg}${stacks > 1 ? ` (x${stacks})` : ""}`,
              "#f43f5e",
              12,
              false,
              "#e11d48"
            );
            addVisualParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, "#f43f5e", "fire", 4, 2);
          }

          if (bleed.duration <= 0) {
            delete enemy.debuffs.bleed;
          }
        }

        // Check if enemy died from Status Effect DoT
        if (enemy.hp <= 0) {
          handleEnemyDeath(enemy);
          swapPopAt(enemiesRef.current, idx);
          continue;
        }

        const isFrozenTotal = isFrozenDebuff || (enemy.frozenTimer || 0) > 0;
        const isStunnedTotal = (enemy.stunnedTimer || 0) > 0;
        const isImmobilized = isFrozenTotal || isRooted || isStunnedTotal;

        // Berserk affix speed boost (<45% HP)
        const berserkActive = enemy.affix === "BERSERK" && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.45;
        const finalSpeed = currentEffectiveSpeed * (berserkActive ? 1.35 : 1.0);

        // Apply calculated movement speed
        enemy.speed = isImmobilized ? 0 : finalSpeed;

        const dx = (playerXRef.current + playerWidth / 2) - (enemy.x + enemy.width / 2);
        const dir = dx > 0 ? 1 : -1;

        // AI movement towards player
        if (pHPRef.current > 0 && !isMeditating && !isImmobilized) {
          enemy.x += dir * enemy.speed * dtScale;

          // Melee collision attack
          if (
            Math.abs(dx) < (enemy.width / 2 + playerWidth / 2) &&
            dashActiveRef.current === 0 &&
            immortalInvulRef.current === 0
          ) {
            // Apply contact damage tick periodically or simple strike
            if (Math.random() < 0.02 * dtScale) {
              // 1. Check Perfect Parry Window first
              if (parryWindowSecRef.current > 0) {
                soundEffects.playParry();
                parryWindowSecRef.current = 0;
                guardWindowSecRef.current = 0;
                if (buildAffixesRef.current.parryCounterCritPct > 0) {
                  parryCritSurgeSecRef.current = 4.0;
                }
                setParryVisualState("NONE");
                guaranteedCritRef.current = true;
                setIsGuaranteedCritReady(true);

                pMPRef.current = Math.min(totalMaxMp, pMPRef.current + Math.max(5, Math.round(totalMaxMp * 0.15)));
                setPmp(pMPRef.current);
                staminaRef.current = Math.min(maxStamina, staminaRef.current + 25);
                setStamina(Math.round(staminaRef.current));
                grantQiBarrier(Math.round(maxQiBarrier * 0.35), "Phản Đòn");
                if (combatStanceRef.current === "HUYEN_VU") {
                  const parryHeal = Math.max(5, Math.round(totalMaxHp * 0.10));
                  pHPRef.current = Math.min(totalMaxHp, pHPRef.current + parryHeal);
                  setPhp(pHPRef.current);
                  addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 44, `🛡️ Huyền Vũ +${parryHeal} HP`, "#38bdf8", 12);
                }

                const cx = playerXRef.current + playerWidth / 2;
                const cy = playerYRef.current + playerHeight / 2;
                screenShakeRef.current = Math.max(screenShakeRef.current, 20);
                addFloorRipple(cx, groundY + 18, "#fbbf24", 105);
                addVisualParticles(cx, cy, "#fde047", "spark", 20, 5.5);
                addFloatingText(cx, playerYRef.current - 26, "⚡ PHẢN ĐÒN HOÀN HẢO!", "#fde047", 15, true, "#f59e0b");

                // Stun & Counter-Slash AoE around player (+45f stun in Huyền Vũ stance)
                const parryStunFrames = combatStanceRef.current === "HUYEN_VU" ? 135 : 90;
                enemiesRef.current.forEach((otherEn) => {
                  const dist = Math.abs((otherEn.x + otherEn.width / 2) - cx);
                  if (dist <= 135 && otherEn.hp > 0) {
                    otherEn.stunnedTimer = Math.max(otherEn.stunnedTimer || 0, parryStunFrames);
                    dealDamageToEnemy(otherEn, Math.round(totalAtk * 1.8), true, currentLinhCan.element);
                  }
                });
              } else {
                // 2. Dodge check from talent and Thân Pháp / Né Tránh (Group 2)
                const totalDodgePct = (talentBonuses.dodgeChancePercent || 0) + (charSheet.general.dodgePct || 0);
                const dodged = totalDodgePct > 0 && Math.random() < Math.min(0.75, totalDodgePct / 100);

                if (dodged) {
                  soundEffects.playDodge();
                  addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 20, "💨 THÂN PHÁP NÉ ĐÒN!", "#38bdf8", 13);
                } else {
                  let finalAtk = isBurned ? Math.round(enemy.atk * 0.8) : enemy.atk;
                  if (enemy.affix === "BERSERK" && enemy.hp <= enemy.maxHp * 0.45) {
                    finalAtk = Math.round(finalAtk * 1.3);
                  }
                  let isCounter = false;

                  const relation = ELEMENT_RELATIONS[enemy.element];
                  if (relation && relation.counters === currentLinhCan.element) {
                    finalAtk = Math.round(finalAtk * 1.20);
                    isCounter = true;
                  }

                  let absorbed = Math.max(1, finalAtk - Math.round(totalDef * 0.4));
                  // Undying Aegis: reduce incoming damage by 25% if HP < 50%
                  if (talentBonuses.undyingAegisLowHp && (pHPRef.current / totalMaxHp < 0.5)) {
                    absorbed = Math.max(1, Math.round(absorbed * 0.75));
                  }

                  // Elemental Resistance Reduction (Group 3 Kháng Tính Ngũ Hành + Huyền Vũ Stance)
                  let resistVal = (charSheet.resists.khangTatCa || 0) + (combatStanceRef.current === "HUYEN_VU" ? 12 : 0);
                  if (enemy.element === ElementType.KIM) resistVal += charSheet.resists.khangKim;
                  else if (enemy.element === ElementType.MOC) resistVal += charSheet.resists.khangMoc;
                  else if (enemy.element === ElementType.THUY) resistVal += charSheet.resists.khangThuy;
                  else if (enemy.element === ElementType.HOA) resistVal += charSheet.resists.khangHoa;
                  else if (enemy.element === ElementType.THO) resistVal += charSheet.resists.khangTho;

                  const cappedResist = Math.min(charSheet.resists.maxResistCap || 75, Math.max(0, resistVal));
                  if (cappedResist > 0) {
                    absorbed = Math.max(1, Math.round(absorbed * (1 - cappedResist / 100)));
                  }

                  // Miễn Sát Thương (%) Mitigation
                  const mienStPct = Math.min(60, Math.max(0, charSheet.specialOptions.mienSatThuongPct || 0));
                  if (mienStPct > 0) {
                    absorbed = Math.max(1, Math.round(absorbed * (1 - mienStPct / 100)));
                  }

                  // Normal Guard Window reduces damage by 65%, preserves combo & deals riposte
                  const isGuarded = guardWindowSecRef.current > 0;
                  if (isGuarded) {
                    absorbed = Math.max(1, Math.round(absorbed * 0.35));
                    soundEffects.playGuard();
                    const guardRiposte = Math.max(1, Math.round(totalAtk * 0.55));
                    enemy.hp = Math.max(0, enemy.hp - guardRiposte);
                    enemy.isHurt = 8;
                    addFloatingText(enemy.x + enemy.width / 2, enemy.y - 18, `🛡️ Phản Kích -${guardRiposte}`, "#38bdf8", 12);
                  } else {
                    soundEffects.playShield();
                    if (enemy.affix === "LEECH" && enemy.hp > 0) {
                      const leechHeal = Math.max(2, Math.round(absorbed * 0.4));
                      enemy.hp = Math.min(enemy.maxHp, enemy.hp + leechHeal);
                      addFloatingText(enemy.x + enemy.width / 2, enemy.y - 16, `🩸 +${leechHeal}`, "#f43f5e", 10);
                    }
                  }

                  const actualTaken = applyPlayerIncomingDamage(absorbed);

                  if (actualTaken > 0) {
                    // Phản Đòn Cận Chiến (Melee Damage Reflection)
                    if (charSheet.specialOptions.phanDonCanChienPct > 0 && enemy.hp > 0) {
                      const reflectDmg = Math.max(1, Math.round(actualTaken * (charSheet.specialOptions.phanDonCanChienPct / 100)));
                      enemy.hp = Math.max(0, enemy.hp - reflectDmg);
                      enemy.isHurt = 8;
                      addFloatingText(enemy.x + enemy.width / 2, enemy.y - 15, `🛡️ Phản đòn -${reflectDmg}`, "#f59e0b", 12);
                    }
                    // 6/6 Set Keystone: ETERNAL_BLOOM 20% Poison Reflection
                    if (enemy.hp > 0 && (namedSetSummaryRef.current.activeKeystones || []).some((k) => k.id === "ETERNAL_BLOOM")) {
                      const poisonReflect = Math.max(5, Math.round(actualTaken * 0.2));
                      enemy.hp = Math.max(0, enemy.hp - poisonReflect);
                      enemy.isHurt = 8;
                      applyDebuffToEnemy(enemy, "BLEED", 120, Math.max(6, Math.round(poisonReflect * 0.5)), ElementType.MOC);
                      addFloatingText(enemy.x + enemy.width / 2, enemy.y - 24, `🌿 Phản Độc -${poisonReflect}`, "#4ade80", 11);
                    }

                    if (!isGuarded) {
                      const fhrPct = Math.min(75, charSheet.general.thoiGianPhucHoi || 0);
                      playerFlashHurtRef.current = Math.max(3, Math.round(10 * (1 - fhrPct / 100)));

                      if (comboCountRef.current > 0 || untouchedHitStreakRef.current > 0) {
                        comboCountRef.current = 0;
                        comboTimerRef.current = 0;
                        untouchedHitStreakRef.current = 0;
                        setUntouchedHitStreak(0);
                        setComboCount(0);
                        setComboTimer(0);
                        addFloatingText(playerXRef.current + playerWidth / 2, playerYRef.current - 28, "💥 Đứt Quãng Liên Kích!", "#f43f5e", 12);
                      }
                    }

                    addFloatingText(
                      playerXRef.current + playerWidth / 2,
                      playerYRef.current - 10,
                      `${isGuarded ? "🛡️ Đỡ -" : "-"}${actualTaken}${isCounter ? " (BỊ KHẮC!)" : ""}`,
                      isGuarded ? "#38bdf8" : isCounter ? "#d946ef" : "#ef4444",
                      12
                    );
                  }
                }
              }
            }
          }

          // Boss AoE Ground Hazard Telegraph Spawner (scales across 3 phases)
          if (enemy.isBoss) {
            enemy.specialAttackTimer = (enemy.specialAttackTimer || 0) + dtScale;
            const bossPhase = enemy.bossPhase || 1;
            const hazardThreshold = bossPhase === 3 ? 190 : bossPhase === 2 ? 240 : 300;
            if (enemy.specialAttackTimer >= hazardThreshold) {
              enemy.specialAttackTimer = 0;
              const pxCenter = playerXRef.current + playerWidth / 2;
              const offsets = bossPhase === 3 ? [-85, 0, 85] : bossPhase === 2 ? [-45, 45] : [0];
              offsets.forEach((offset) => {
                groundHazardsRef.current.push({
                  id: `hz_${Date.now()}_${offset}_${Math.random()}`,
                  x: Math.max(60, Math.min(LOGICAL_WIDTH - 60, pxCenter + offset)),
                  y: groundY + 14,
                  radius: bossPhase === 3 ? 68 : 54,
                  chargeFrames: 75,
                  maxChargeFrames: 75,
                  damage: Math.round(enemy.atk * (bossPhase === 3 ? 1.65 : bossPhase === 2 ? 1.48 : 1.35)),
                  element: enemy.element,
                  sourceName: enemy.name,
                });
              });
            }
          }

          // Ranged attack shoot timer (paused if frozen/stunned)
          enemy.shootTimer += dtScale;
          const shootCap =
            enemy.isBoss && enemy.enraged
              ? 135
              : enemy.role === "CASTER"
              ? 125
              : enemy.affix === "SWIFT"
              ? 155
              : 180;
          if (enemy.shootTimer > shootCap) {
            enemy.shootTimer = 0;
            const shootDir = dx > 0 ? 1 : -1;
            const rangedAtk = isBurned ? Math.round(enemy.atk * 0.8 * 1.2) : Math.round(enemy.atk * 1.2);
            const vyPatterns =
              enemy.isBoss && enemy.enraged
                ? [-0.9, 0, 0.9]
                : enemy.affix === "SWIFT"
                ? [-0.55, 0.55]
                : [0];
            vyPatterns.forEach((vyVal) => {
              projectilesRef.current.push({
                x: enemy.x + (shootDir === 1 ? enemy.width : 0),
                y: enemy.y + enemy.height / 2,
                vx: shootDir * (enemy.isBoss ? 4.6 : enemy.affix === "SWIFT" ? 4.2 : 3.5),
                vy: vyVal,
                radius: enemy.isBoss ? 8 : 6,
                color: enemy.color,
                isEnemy: true,
                damage: rangedAtk,
                element: enemy.element,
                trailColor: enemy.color + "33",
              });
            });
          }
        }

        // Draw Enemy box & traits
        ctx.fillStyle = enemy.isHurt > 0 ? "#ffffff" : enemy.isBoss ? (enemy.enraged ? "#4c0519" : "#1e1b4b") : enemy.isElite ? "#1e1b4b" : "#111827";
        if (enemy.isHurt > 0) enemy.isHurt = Math.max(0, enemy.isHurt - dtScale);

        ctx.strokeStyle = enemy.isBoss && enemy.enraged ? "#f43f5e" : enemy.isElite ? "#c084fc" : enemy.color;
        ctx.lineWidth = enemy.isBoss ? 3 : enemy.isElite ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.roundRect(enemy.x, enemy.y, enemy.width, enemy.height, 6);
        ctx.fill();
        ctx.stroke();

        // Draw Status Overlays (Frozen/Stunned/Debuffs)
        // 1. Burn Overlay (Flaming orange aura & rising ember particles)
        if (isBurned) {
          ctx.fillStyle = "rgba(249, 115, 22, 0.28)";
          ctx.beginPath();
          ctx.roundRect(enemy.x - 2, enemy.y - 2, enemy.width + 4, enemy.height + 4, 8);
          ctx.fill();
          ctx.strokeStyle = "#f97316";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // 2. Freeze Overlay
        if (isFrozenTotal) {
          ctx.fillStyle = "rgba(56, 189, 248, 0.45)"; // Ice cyan
          ctx.beginPath();
          ctx.roundRect(enemy.x - 3, enemy.y - 3, enemy.width + 6, enemy.height + 6, 8);
          ctx.fill();
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Draw freeze ice spikes/accents
          ctx.fillStyle = "#e0f2fe";
          ctx.font = "bold 8px monospace";
          ctx.fillText("❄️ BĂNG PHONG", enemy.x, enemy.y - 18);
        } else if (isStunnedTotal) {
          ctx.fillStyle = "rgba(245, 158, 11, 0.2)"; // Stun orange
          ctx.beginPath();
          ctx.roundRect(enemy.x, enemy.y, enemy.width, enemy.height, 6);
          ctx.fill();
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Draw dizzy star indicator
          ctx.fillStyle = "#fef08a";
          ctx.font = "bold 8px monospace";
          ctx.fillText("💫 CHOÁNG", enemy.x, enemy.y - 18);
        }

        // Monster eye / glow dots
        ctx.fillStyle = enemy.color;
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2 + (enemy.speed > 0 ? 6 : -6), enemy.y + 12, enemy.isBoss ? 4 : 2, 0, Math.PI * 2);
        ctx.fill();

        // 3. Shock Overlay (Crackling electric zig-zag arcs)
        if (isShocked) {
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 2;
          ctx.beginPath();
          const jolt1X = enemy.x + Math.random() * enemy.width;
          const jolt1Y = enemy.y;
          ctx.moveTo(jolt1X, jolt1Y);
          ctx.lineTo(enemy.x + enemy.width / 2 + (Math.random() - 0.5) * 10, enemy.y + enemy.height / 2);
          ctx.lineTo(enemy.x + Math.random() * enemy.width, enemy.y + enemy.height);
          ctx.stroke();
        }

        // 4. Root Overlay (Thorny wooden vines anchored to ground)
        if (isRooted) {
          ctx.strokeStyle = "#16a34a";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(enemy.x - 2, enemy.y + enemy.height);
          ctx.lineTo(enemy.x + 6, enemy.y + enemy.height - 14);
          ctx.lineTo(enemy.x + enemy.width - 6, enemy.y + enemy.height - 14);
          ctx.lineTo(enemy.x + enemy.width + 2, enemy.y + enemy.height);
          ctx.stroke();

          ctx.fillStyle = "#22c55e";
          ctx.beginPath();
          ctx.arc(enemy.x + 6, enemy.y + enemy.height - 14, 3, 0, Math.PI * 2);
          ctx.arc(enemy.x + enemy.width - 6, enemy.y + enemy.height - 14, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // 5. Bleed Overlay (Crimson slashes)
        if (isBleeding) {
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(enemy.x + 4, enemy.y + 6);
          ctx.lineTo(enemy.x + enemy.width - 4, enemy.y + enemy.height - 8);
          ctx.moveTo(enemy.x + 8, enemy.y + enemy.height - 8);
          ctx.lineTo(enemy.x + enemy.width - 8, enemy.y + 12);
          ctx.stroke();
        }

        // 6. Ranged Attack Telegraph Warning (Enemy charging shot >= 145/180 frames)
        if (enemy.shootTimer >= 145 && !isImmobilized) {
          const chargeRatio = Math.min(1, (enemy.shootTimer - 145) / 35);
          const ecx = enemy.x + enemy.width / 2;
          const ecy = enemy.y + enemy.height / 2;
          const pcx = playerXRef.current + playerWidth / 2;
          const pcy = playerYRef.current + playerHeight / 2;

          ctx.save();
          ctx.strokeStyle = `rgba(244, 63, 94, ${0.35 + chargeRatio * 0.55})`;
          ctx.lineWidth = 1.5 + chargeRatio;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(ecx, ecy);
          ctx.lineTo(pcx, pcy);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ecx, ecy, (enemy.width * 0.6) * (1.2 - chargeRatio * 0.4), 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = "#fde047";
          ctx.font = "bold 11px monospace";
          ctx.textAlign = "center";
          ctx.fillText("⚠️ SẮP BẮN!", ecx, enemy.y - 34);
          ctx.restore();
        }

        // Element label badge and HP Bar above monster head
        const parsedId = parseFloat(enemy.id) || 1;
        const bobY = Math.sin((Date.now() + parsedId * 1000) / 250) * 2.5;
        const baseOffsetY = enemy.y - 12 + bobY;

        let hpColor = "#10b981"; // Emerald-500 default
        let relationLabel = enemy.element;
        let labelColor = "#ffffff";
        let showGlow = false;

        const playerElement = currentLinhCan.element;
        const relation = ELEMENT_RELATIONS[playerElement];
        const enemyElementRelation = ELEMENT_RELATIONS[enemy.element];

        if (relation && relation.counters === enemy.element) {
          // Enemy is weak to player's element! (Player counters enemy)
          hpColor = "#f59e0b"; // Amber-500
          relationLabel = `✦ ${enemy.element} (Khắc Chế) ✦`;
          labelColor = "#fbbf24"; // Amber-400
          showGlow = true;
        } else if (enemyElementRelation && enemyElementRelation.counters === playerElement) {
          // Enemy counters player's element! (Player is weak to enemy)
          hpColor = "#ec4899"; // Pink-500
          relationLabel = `⚠ ${enemy.element} (Bị Khắc)`;
          labelColor = "#f472b6"; // Pink-400
        } else {
          // Neutral element matchup
          hpColor = "#10b981"; // Emerald-500
          relationLabel = `${enemy.element}`;
          labelColor = "#cbd5e1"; // Slate-300
        }

        const roleTag =
          enemy.role === "ASSASSIN"
            ? "Sát Thủ"
            : enemy.role === "CASTER"
            ? "Pháp Sư"
            : enemy.role === "WARDEN"
            ? "Thiết Vệ"
            : "Tiên Phong";

        // Boss overrides label text, but preserves colors
        if (enemy.isBoss) {
          relationLabel = `👹 BOSS GĐ${enemy.bossPhase || 1} [${relationLabel}]`;
        } else {
          relationLabel = `${roleTag} · ${relationLabel}`;
        }

        // Draw Element label badge above monster head
        ctx.fillStyle = labelColor;
        ctx.font = "bold 8px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(relationLabel, enemy.x + enemy.width / 2, baseOffsetY - 10);

        // Draw Active Debuff Badges Row above HP bar
        const activeDebuffs = (Object.values(enemy.debuffs || {}).filter(Boolean) as EnemyDebuff[]).filter(d => d.duration > 0);
        if (activeDebuffs.length > 0) {
          const debuffBadgeY = baseOffsetY - 24;
          const badgeWidth = 22;
          const badgeGap = 2;
          const totalWidth = activeDebuffs.length * (badgeWidth + badgeGap) - badgeGap;
          let startBadgeX = enemy.x + enemy.width / 2 - totalWidth / 2;

          activeDebuffs.forEach((db: EnemyDebuff) => {
            const secLeft = Math.ceil(db.duration / 60);
            const dbColor = db.color || (db.type === "BURN" ? "#f97316" : db.type === "FREEZE" ? "#38bdf8" : db.type === "SHOCK" ? "#facc15" : db.type === "ROOT" ? "#22c55e" : "#f43f5e");
            const dbIcon = db.icon || (db.type === "BURN" ? "🔥" : db.type === "FREEZE" ? "❄️" : db.type === "SHOCK" ? "⚡" : db.type === "ROOT" ? "🌿" : "🩸");

            ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
            ctx.strokeStyle = dbColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(startBadgeX, debuffBadgeY, badgeWidth, 11, 3);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = dbColor;
            ctx.font = "bold 7.5px monospace";
            ctx.textAlign = "center";
            const badgeText = db.stacks && db.stacks > 1 ? `${dbIcon}x${db.stacks}` : `${dbIcon}${secLeft}s`;
            ctx.fillText(badgeText, startBadgeX + badgeWidth / 2, debuffBadgeY + 8.5);

            startBadgeX += badgeWidth + badgeGap;
          });
        }

        // Draw HP Bar Container Capsule
        const barWidth = enemy.width + 6;
        const barHeight = 5;
        const barX = enemy.x - 3;
        const barY = baseOffsetY - 5;

        // Draw background capsule
        ctx.fillStyle = "#090d16"; // dark slate background
        ctx.beginPath();
        ctx.roundRect(barX, barY, barWidth, barHeight, 3);
        ctx.fill();

        // Draw border
        ctx.strokeStyle = showGlow ? "#f59e0b" : "rgba(255, 255, 255, 0.15)";
        ctx.lineWidth = showGlow ? 1.5 : 1;
        ctx.beginPath();
        ctx.roundRect(barX, barY, barWidth, barHeight, 3);
        ctx.stroke();

        // Draw Filled HP portion
        const hpPct = Math.max(0, Math.min(1, enemy.hp / enemy.maxHp));
        if (hpPct > 0) {
          const fillWidth = Math.max(2, barWidth * hpPct);
          ctx.fillStyle = hpColor;
          ctx.beginPath();
          ctx.roundRect(barX, barY, fillWidth, barHeight, 3);
          ctx.fill();
        }

        // Draw Shield Bar if enemy has active shield
        if (enemy.shield && enemy.shield > 0 && enemy.maxShield) {
          const shPct = Math.max(0, Math.min(1, enemy.shield / enemy.maxShield));
          ctx.fillStyle = "#082f49";
          ctx.fillRect(barX, barY - 4, barWidth, 3);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(barX, barY - 4, Math.max(2, barWidth * shPct), 3);
        }

        // Render Name and boss/elite tag
        ctx.fillStyle = enemy.isBoss ? "#f43f5e" : enemy.isElite ? "#e9d5ff" : "#94a3b8";
        ctx.font = enemy.isElite || enemy.isBoss ? "bold 9px Inter, sans-serif" : "9px Inter, sans-serif";
        ctx.fillText(enemy.name, enemy.x + enemy.width / 2, baseOffsetY + 6);

        // Capture Boss HP for throttled 10Hz HUD sync
        if (enemy.isBoss) {
          frameBossHp = enemy.hp;
        }
      }

      // ------------------ PARTICLES RENDERING ------------------
      for (let idx = particlesRef.current.length - 1; idx >= 0; idx--) {
        const part = particlesRef.current[idx];
        part.x += part.vx * dtScale;
        part.y += part.vy * dtScale;
        part.life -= part.decay * dtScale;

        if (part.life <= 0) {
          swapPopAt(particlesRef.current, idx);
          continue;
        }

        ctx.globalAlpha = part.life;

        if (part.type === "spark") {
          // Sharp metal spark with motion blur streak
          ctx.strokeStyle = part.color;
          ctx.lineWidth = part.size * 0.75;
          ctx.beginPath();
          ctx.moveTo(part.x, part.y);
          ctx.lineTo(part.x - part.vx * 1.5, part.y - part.vy * 1.5);
          ctx.stroke();
        } else if (part.type === "fire") {
          // Flickering flame pointing upward
          ctx.fillStyle = part.color;
          ctx.beginPath();
          const fSize = part.size * (1 + Math.sin(part.life * Math.PI) * 0.4);
          ctx.moveTo(part.x, part.y - fSize);
          ctx.lineTo(part.x - fSize * 0.7, part.y + fSize * 0.7);
          ctx.lineTo(part.x + fSize * 0.7, part.y + fSize * 0.7);
          ctx.closePath();
          ctx.fill();
        } else if (part.type === "leaf") {
          // Rotated spinning leaf ellipse
          ctx.fillStyle = part.color;
          ctx.beginPath();
          const lSize = part.size;
          ctx.ellipse(part.x, part.y, lSize * 1.4, lSize * 0.7, Math.PI / 4 + part.life * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        } else if (part.type === "ice") {
          // Diamond-shaped ice crystal shards
          ctx.fillStyle = part.color;
          ctx.beginPath();
          const iSize = part.size * 1.2;
          ctx.moveTo(part.x, part.y - iSize);
          ctx.lineTo(part.x + iSize * 0.7, part.y);
          ctx.lineTo(part.x, part.y + iSize);
          ctx.lineTo(part.x - iSize * 0.7, part.y);
          ctx.closePath();
          ctx.fill();
        } else if (part.type === "earth") {
          // Jagged rocky squares/debris
          ctx.fillStyle = part.color;
          ctx.beginPath();
          const eSize = part.size;
          ctx.rect(part.x - eSize/2, part.y - eSize/2, eSize, eSize);
          ctx.fill();
        } else if (part.type === "gold") {
          // Beautiful 4-pointed glowing combo star
          ctx.fillStyle = part.color;
          ctx.beginPath();
          const gSize = part.size * 1.4;
          ctx.moveTo(part.x, part.y - gSize);
          ctx.quadraticCurveTo(part.x, part.y, part.x + gSize, part.y);
          ctx.quadraticCurveTo(part.x, part.y, part.x, part.y + gSize);
          ctx.quadraticCurveTo(part.x, part.y, part.x - gSize, part.y);
          ctx.quadraticCurveTo(part.x, part.y, part.x, part.y - gSize);
          ctx.closePath();
          ctx.fill();
        } else if (part.type === "snow") {
          // Cascading falling snowflake with gentle horizontal sway and rotation
          ctx.save();
          const swayX = part.phase !== undefined ? Math.sin(part.phase + (1 - part.life) * 6) * 1.5 : 0;
          ctx.translate(part.x + swayX, part.y);
          if (part.rotation !== undefined) {
            ctx.rotate(part.rotation + (1 - part.life) * (part.rotSpeed || 0.05));
          }

          ctx.strokeStyle = part.color;
          ctx.lineWidth = Math.max(0.8, part.size * 0.28);
          ctx.lineCap = "round";

          // Draw delicate 6-arm snowflake
          const armLen = part.size;
          for (let sArm = 0; sArm < 6; sArm++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, armLen);
            ctx.moveTo(0, armLen * 0.55);
            ctx.lineTo(armLen * 0.3, armLen * 0.75);
            ctx.moveTo(0, armLen * 0.55);
            ctx.lineTo(-armLen * 0.3, armLen * 0.75);
            ctx.stroke();
          }

          // Center bright frost dot
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, part.size * 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (part.type === "ember") {
          // Floating rising fire ember with hot core
          ctx.save();
          const swayX = part.phase !== undefined ? Math.sin(part.phase + (1 - part.life) * 8) * 1.2 : 0;
          ctx.translate(part.x + swayX, part.y);

          ctx.fillStyle = part.color;
          ctx.beginPath();
          ctx.arc(0, 0, part.size, 0, Math.PI * 2);
          ctx.fill();

          // Inner incandescent yellow-white core
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(0, 0, part.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          // Standard dust particles (ambient or dash trails)
          ctx.fillStyle = part.color;
          ctx.beginPath();
          ctx.arc(part.x, part.y, part.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = 1.0; // Reset
      }

      // ------------------ SWORD SLASH ARCS & HIT IMPACT RENDERING ------------------
      for (let i = slashEffectsRef.current.length - 1; i >= 0; i--) {
        const effect = slashEffectsRef.current[i];
        effect.life -= (1 / effect.maxLife) * dtScale;

        if (effect.life <= 0) {
          swapPopAt(slashEffectsRef.current, i);
          continue;
        }

        const alpha = Math.max(0, effect.life);
        const progress = 1 - alpha;
        const radius = (effect.length / 2) * (0.5 + progress * 0.5) * effect.scale;

        ctx.save();
        ctx.translate(effect.x, effect.y);
        ctx.rotate(effect.angle);

        // Outer Glowing Arc
        ctx.shadowColor = effect.color;
        ctx.shadowBlur = effect.isCrit ? 22 : 14;
        ctx.strokeStyle = effect.color;
        ctx.lineWidth = (effect.isCrit ? 8 : 4.5) * alpha;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.arc(0, 0, radius, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();

        // Core Bright Inner Razor Blade Line
        ctx.shadowBlur = 0;
        ctx.strokeStyle = effect.coreColor;
        ctx.lineWidth = (effect.isCrit ? 3.5 : 2) * alpha;
        ctx.beginPath();
        ctx.arc(0, 0, radius, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();

        // Center Flash Spark Core for Crit Hits
        if (effect.isCrit) {
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = "#fbbf24";
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(0, 0, 5 * alpha, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // ------------------ SCREEN-WIDE ACTIVE SKILL VISUAL PARTICLE EFFECTS ------------------
      if (screenWideEffectsRef.current.length > 0) {
        for (let eIdx = screenWideEffectsRef.current.length - 1; eIdx >= 0; eIdx--) {
          const effect = screenWideEffectsRef.current[eIdx];
          effect.remainingFrames -= dtScale;

          const effectProgress = effect.remainingFrames / effect.totalDuration;
          if (effect.remainingFrames <= 0 || effect.particles.length === 0) {
            swapPopAt(screenWideEffectsRef.current, eIdx);
            continue;
          }

          // 1. Ambient Screen Tint & Celestial Atmosphere Pulse
          const tintAlpha = Math.sin(effectProgress * Math.PI) * effect.screenFlashIntensity * 0.22;
          if (tintAlpha > 0.01) {
            ctx.save();
            ctx.fillStyle = effect.tintColor;
            ctx.globalAlpha = tintAlpha;
            ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
            ctx.restore();
          }

          // 2. Render and update each screen-wide particle
          for (let pIdx = effect.particles.length - 1; pIdx >= 0; pIdx--) {
            const p = effect.particles[pIdx];
            p.x += p.vx * dtScale;
            p.y += p.vy * dtScale;
            p.rotation += p.rotSpeed * dtScale;
            p.life -= p.decay * dtScale;

            if (p.life <= 0) {
              swapPopAt(effect.particles, pIdx);
              continue;
            }

            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1.0, p.life * 1.4));

            if (p.type === "CHERRY_BLOSSOM") {
              // Fluttering sakura petals with 3D wind wobble
              const wobbleX = p.phase !== undefined ? Math.sin((now / 150) + p.phase) * 1.2 : 0;
              const scaleWobble = p.phase !== undefined ? 0.7 + Math.abs(Math.sin((now / 200) + p.phase)) * 0.5 : 1.0;

              ctx.translate(p.x + wobbleX, p.y);
              ctx.rotate(p.rotation);
              ctx.scale(scaleWobble, 1.0);

              // Petal shape using curves
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.moveTo(0, -p.size);
              ctx.bezierCurveTo(p.size * 0.8, -p.size * 0.6, p.size * 0.8, p.size * 0.6, 0, p.size);
              ctx.bezierCurveTo(-p.size * 0.8, p.size * 0.6, -p.size * 0.8, -p.size * 0.6, 0, -p.size);
              ctx.fill();

              // Inner petal vein line
              ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(0, -p.size * 0.7);
              ctx.lineTo(0, p.size * 0.7);
              ctx.stroke();

            } else if (p.type === "THUNDER_STREAK") {
              if (p.segments && p.segments.length > 1) {
                // Render lightning bolt polyline
                const flicker = Math.random() < 0.2 ? 0.4 : 1.0;
                ctx.globalAlpha = p.life * flicker;

                // Outer glowing lightning bolt
                ctx.strokeStyle = p.color;
                ctx.shadowColor = p.glowColor || p.color;
                ctx.shadowBlur = 18;
                ctx.lineWidth = p.size;
                ctx.lineCap = "round";
                ctx.lineJoin = "bevel";

                ctx.beginPath();
                ctx.moveTo(p.segments[0].x, p.segments[0].y);
                for (let s = 1; s < p.segments.length; s++) {
                  ctx.lineTo(p.segments[s].x, p.segments[s].y);
                }
                ctx.stroke();

                // Inner brilliant white core
                ctx.strokeStyle = p.coreColor || "#ffffff";
                ctx.shadowBlur = 0;
                ctx.lineWidth = Math.max(1, p.size * 0.38);
                ctx.beginPath();
                ctx.moveTo(p.segments[0].x, p.segments[0].y);
                for (let s = 1; s < p.segments.length; s++) {
                  ctx.lineTo(p.segments[s].x, p.segments[s].y);
                }
                ctx.stroke();

                // Branch bolts
                if (p.branchSegments) {
                  p.branchSegments.forEach((branch) => {
                    if (branch.length > 1) {
                      ctx.strokeStyle = p.color;
                      ctx.shadowBlur = 12;
                      ctx.lineWidth = p.size * 0.6;
                      ctx.beginPath();
                      ctx.moveTo(branch[0].x, branch[0].y);
                      for (let bs = 1; bs < branch.length; bs++) {
                        ctx.lineTo(branch[bs].x, branch[bs].y);
                      }
                      ctx.stroke();
                    }
                  });
                }
              } else {
                // Lightning spark
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.glowColor || p.color;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
              }

            } else if (p.type === "CELESTIAL_SWORD") {
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rotation);

              // Motion trail streak
              ctx.strokeStyle = p.color + "55";
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(0, -p.size * 2);
              ctx.lineTo(0, 0);
              ctx.stroke();

              // Spectral Sword Blade
              ctx.fillStyle = p.coreColor || "#ffffff";
              ctx.shadowColor = p.glowColor || p.color;
              ctx.shadowBlur = 14;

              ctx.beginPath();
              ctx.moveTo(0, p.size); // tip
              ctx.lineTo(p.size * 0.18, -p.size * 0.6);
              ctx.lineTo(-p.size * 0.18, -p.size * 0.6);
              ctx.closePath();
              ctx.fill();

              // Sword Crossguard & Pommel
              ctx.strokeStyle = p.color;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-p.size * 0.35, -p.size * 0.6);
              ctx.lineTo(p.size * 0.35, -p.size * 0.6);
              ctx.stroke();

              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(0, -p.size * 0.6);
              ctx.lineTo(0, -p.size * 0.9);
              ctx.stroke();

            } else if (p.type === "FIRE_METEOR") {
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rotation);

              // Fire streak tail
              const tailGrad = ctx.createLinearGradient(0, -p.size * 3.5, 0, 0);
              tailGrad.addColorStop(0, "rgba(244, 63, 94, 0)");
              tailGrad.addColorStop(0.7, p.color);
              tailGrad.addColorStop(1, p.coreColor || "#fff7ed");
              ctx.fillStyle = tailGrad;
              ctx.beginPath();
              ctx.moveTo(-p.size * 0.6, 0);
              ctx.lineTo(0, -p.size * 3.5);
              ctx.lineTo(p.size * 0.6, 0);
              ctx.closePath();
              ctx.fill();

              // Fiery Core
              ctx.fillStyle = p.coreColor || "#ffffff";
              ctx.shadowColor = p.glowColor || "#f43f5e";
              ctx.shadowBlur = 16;
              ctx.beginPath();
              ctx.arc(0, 0, p.size * 0.8, 0, Math.PI * 2);
              ctx.fill();

            } else if (p.type === "ICE_SNOWFLAKE") {
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rotation);

              ctx.strokeStyle = p.color;
              ctx.shadowColor = p.glowColor || p.color;
              ctx.shadowBlur = 10;
              ctx.lineWidth = 1.4;

              // Draw 6-pointed symmetrical fractal snowflake
              for (let a = 0; a < 6; a++) {
                ctx.rotate(Math.PI / 3);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(0, p.size);
                // Barb lines
                ctx.moveTo(0, p.size * 0.55);
                ctx.lineTo(p.size * 0.25, p.size * 0.75);
                ctx.moveTo(0, p.size * 0.55);
                ctx.lineTo(-p.size * 0.25, p.size * 0.75);
                ctx.stroke();
              }

              // Center Ice Core
              ctx.fillStyle = p.coreColor || "#ffffff";
              ctx.beginPath();
              ctx.arc(0, 0, p.size * 0.22, 0, Math.PI * 2);
              ctx.fill();

            } else if (p.type === "EARTH_RUNE") {
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rotation);

              // Glowing Ancient Talisman Rune Diamond
              ctx.strokeStyle = p.color;
              ctx.shadowColor = p.glowColor || p.color;
              ctx.shadowBlur = 12;
              ctx.lineWidth = 1.6;

              ctx.beginPath();
              ctx.moveTo(0, -p.size);
              ctx.lineTo(p.size * 0.85, 0);
              ctx.lineTo(0, p.size);
              ctx.lineTo(-p.size * 0.85, 0);
              ctx.closePath();
              ctx.stroke();

              // Inner Rune Core
              ctx.fillStyle = p.coreColor || "#ffffff";
              ctx.beginPath();
              ctx.arc(0, 0, p.size * 0.25, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.restore();
          }
        }
      }

      // ------------------ FLOATING TEXTS RENDERING ------------------
      for (let idx = floatingTextsRef.current.length - 1; idx >= 0; idx--) {
        const ft = floatingTextsRef.current[idx];
        ft.x += ft.vx * dtScale;
        ft.y += ft.vy * dtScale;
        const ftDamp = Math.pow(0.93, dtScale);
        ft.vy *= ftDamp; // Smooth upward deceleration
        ft.vx *= ftDamp; // Sideways dampening
        ft.life -= 0.022 * dtScale; // ~45 frames duration (~0.75s)

        if (ft.life <= 0) {
          swapPopAt(floatingTextsRef.current, idx);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.min(1.0, ft.life * 1.4);

        // Scale pop effect on appearance & graceful shrink on exit
        let currentScale = 1.0;
        if (ft.life > 0.8) {
          const popProgress = (1.0 - ft.life) / 0.2; // 0 to 1
          currentScale = ft.isCrit
            ? 1.0 + Math.sin(popProgress * Math.PI) * 0.5
            : 1.0 + Math.sin(popProgress * Math.PI) * 0.25;
        } else if (ft.life < 0.25) {
          currentScale = ft.life / 0.25;
        }

        ctx.translate(ft.x, ft.y);
        ctx.scale(currentScale, currentScale);

        const currentSize = ft.size || 14;
        ctx.font = `black ${currentSize}px "Space Grotesk", "Inter", sans-serif`;
        ctx.textAlign = "center";

        // Glowing text shadow for critical hits & elemental bonuses
        if (ft.isCrit || ft.glowColor) {
          ctx.shadowColor = ft.glowColor || (ft.isCrit ? "#fbbf24" : ft.color);
          ctx.shadowBlur = ft.isCrit ? 16 : 8;
        }

        // Heavy dark outline for maximum legibility against dark canvas
        ctx.strokeStyle = "#020617";
        ctx.lineWidth = ft.isCrit ? 4.5 : 3;
        ctx.strokeText(ft.text, 0, 0);

        // Inner text fill
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);

        ctx.restore();
      }

      // ------------------ GROUND ITEMS RENDERING & PICKUP ------------------
      const pCenterX = playerXRef.current + playerWidth / 2;
      const pCenterY = playerYRef.current + playerHeight / 2;

      for (let i = groundItemsRef.current.length - 1; i >= 0; i--) {
        const item = groundItemsRef.current[i];
        item.life -= dtScale;

        // Bounce animation
        const bounceY = Math.sin((now / 180) + item.bounceOffset) * 5;
        const drawX = item.x;
        const drawY = item.y + bounceY;

        // Player overlap distance check
        const dx = pCenterX - item.x;
        const dy = pCenterY - item.y;
        const dist = Math.hypot(dx, dy);

        // Magnetic pull when close
        if (dist < 85 && dist > 0.001) {
          item.x += (dx / dist) * 4 * dtScale;
          item.y += (dy / dist) * 4 * dtScale;
        }

        // Touch Pickup trigger
        if (dist < 32 || item.life <= 0) {
          if (dist < 32) {
            soundEffects.playCoin();
            if (item.gold > 0 || item.exp > 0 || item.item) {
              onAddRewards(item.exp, item.gold, 0, 0, item.item ? [item.item] : []);
              addFloatingText(drawX, drawY - 15, `✨ ${item.name}`, item.color, 12);
              addVisualParticles(drawX, drawY, item.color, "gold", 8, 3);
            }
          }
          swapPopAt(groundItemsRef.current, i);
          continue;
        }

        // Render Ground Item Aura & Icon
        ctx.fillStyle = "rgba(251, 191, 36, 0.2)";
        ctx.beginPath();
        ctx.arc(drawX, drawY + 8, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = item.color;
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(item.icon, drawX, drawY + 4);
      }

      // ------------------ FLOATING LOOT EXPLOSION & HOMING TO PLAYER ------------------
      for (let i = floatingLootsRef.current.length - 1; i >= 0; i--) {
        const loot = floatingLootsRef.current[i];
        loot.age += dtScale;

        // Record motion trail
        loot.trail.push({ x: loot.x, y: loot.y, alpha: 0.75 });
        if (loot.trail.length > 6) {
          loot.trail.shift();
        }
        const trailDecay = Math.pow(0.82, dtScale);
        for (const t of loot.trail) {
          t.alpha *= trailDecay;
        }

        if (loot.state === "EXPLODING") {
          // Outward ballistic arc with gravity
          loot.x += loot.vx * dtScale;
          loot.y += loot.vy * dtScale;
          loot.vy += loot.gravity * dtScale;
          loot.vx *= Math.pow(0.94, dtScale);
          loot.rotation += loot.rotationSpeed * dtScale;

          // Transition to homing after ~18 frames (~0.3s) or when downward velocity peaks
          if (loot.age >= 18 || (loot.age > 10 && loot.vy > 1.5)) {
            loot.state = "HOMING";
          }
        } else {
          // HOMING state: magnetically accelerate directly toward player's center
          const dx = pCenterX - loot.x;
          const dy = pCenterY - loot.y;
          const dist = Math.hypot(dx, dy);

          // Accelerate homing velocity smoothly
          loot.homingSpeed = Math.min(24, loot.homingSpeed + 0.9 * dtScale);
          const angle = Math.atan2(dy, dx);
          loot.vx = Math.cos(angle) * loot.homingSpeed;
          loot.vy = Math.sin(angle) * loot.homingSpeed;

          loot.x += loot.vx * dtScale;
          loot.y += loot.vy * dtScale;
          loot.rotation += loot.rotationSpeed * 1.5 * dtScale;

          // Check collection by player
          if (dist < 28 || loot.age > 200) {
            // Collected! Play audio feedback
            soundEffects.playCoin();

            // Grant rewards dynamically as items touch player
            if (loot.type === "GOLD") {
              onAddRewards(0, loot.value, 0, 0, []);
              addFloatingText(pCenterX, pCenterY - 22, `+${loot.value} 🪙`, "#fbbf24", 13, false, "#f59e0b");
            } else if (loot.type === "EXP") {
              onAddRewards(loot.value, 0, 0, 0, []);
              addFloatingText(pCenterX, pCenterY - 22, `+${loot.value} ✨`, "#34d399", 13, false, "#10b981");
            } else if (loot.type === "STONE") {
              onAddRewards(0, 0, loot.value, 0, []);
              addFloatingText(pCenterX, pCenterY - 22, `+${loot.value} 🔷`, "#38bdf8", 13, false, "#0284c7");
            } else if (loot.type === "HERB") {
              onAddRewards(0, 0, 0, loot.value, []);
              addFloatingText(pCenterX, pCenterY - 22, `+${loot.value} 🌿`, "#4ade80", 13, false, "#16a34a");
            } else if (loot.type === "ITEM" && loot.itemData) {
              onAddRewards(0, 0, 0, 0, [loot.itemData]);
              addFloatingText(pCenterX, pCenterY - 25, `${loot.label}`, loot.color, 14, true, loot.glowColor);
            }

            // Burst of golden/resource sparks upon suction absorption
            addVisualParticles(pCenterX, pCenterY, loot.color, "gold", 8, 3.2);

            swapPopAt(floatingLootsRef.current, i);
            continue;
          }
        }

        // Render Motion Trail
        ctx.save();
        for (let tIdx = 0; tIdx < loot.trail.length; tIdx++) {
          const t = loot.trail[tIdx];
          const trailAlpha = (tIdx / loot.trail.length) * 0.5 * t.alpha;
          if (trailAlpha > 0.02) {
            ctx.globalAlpha = trailAlpha;
            ctx.fillStyle = loot.glowColor || loot.color;
            ctx.beginPath();
            ctx.arc(t.x, t.y, (tIdx / loot.trail.length) * 4 * loot.scale, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();

        // Render Loot Glow Aura & Rotating Icon
        ctx.save();
        ctx.translate(loot.x, loot.y);

        // Pulsing glow aura
        const pulse = 1 + Math.sin(loot.age * 0.25) * 0.15;
        const auraGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 16 * loot.scale * pulse);
        auraGrad.addColorStop(0, loot.glowColor || loot.color);
        auraGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 16 * loot.scale * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Render Rotating Icon
        ctx.globalAlpha = 1.0;
        ctx.rotate(loot.rotation);
        ctx.font = `bold ${Math.round(14 * loot.scale)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(loot.icon, 0, 0);

        ctx.restore();
      }

      // Restore translate context
      ctx.restore();

      // Throttled 10Hz HUD sync (or immediate when an active cooldown finishes)
      const qS1 = Math.ceil(skill1CDRef.current * 10) / 10;
      const qS2 = Math.ceil(skill2CDRef.current * 10) / 10;
      const qS3 = Math.ceil(skill3CDRef.current * 10) / 10;
      const qDash = Math.ceil(dashCDRef.current * 10) / 10;
      const qParry = Math.ceil(parryCDRef.current * 10) / 10;
      const qStam = Math.round(staminaRef.current);
      const qComboT = Math.round(comboTimerRef.current);
      const qBossHp = frameBossHp !== null ? frameBossHp : 0;
      const snap = lastHudSnapshotRef.current;

      const cdJustFinished =
        (snap.s1 > 0 && qS1 === 0) ||
        (snap.s2 > 0 && qS2 === 0) ||
        (snap.s3 > 0 && qS3 === 0) ||
        (snap.dash > 0 && qDash === 0) ||
        (snap.parry > 0 && qParry === 0);

      if (cdJustFinished || now - lastHudSyncTimeRef.current >= 100) {
        lastHudSyncTimeRef.current = now;
        if (snap.s1 !== qS1) { snap.s1 = qS1; setSkill1CD(qS1); }
        if (snap.s2 !== qS2) { snap.s2 = qS2; setSkill2CD(qS2); }
        if (snap.s3 !== qS3) { snap.s3 = qS3; setSkill3CD(qS3); }
        if (snap.dash !== qDash) { snap.dash = qDash; setDashCD(qDash); }
        if (snap.parry !== qParry) { snap.parry = qParry; setParryCD(qParry); }
        if (snap.stam !== qStam) { snap.stam = qStam; setStamina(qStam); }
        if (snap.comboT !== qComboT) { snap.comboT = qComboT; setComboTimer(qComboT); }
        if (frameBossHp !== null && snap.bossHp !== qBossHp) {
          snap.bossHp = qBossHp;
          setBossHp(qBossHp);
        }
      }

      // Loop frame request
      requestRef.current = requestAnimationFrame(updateGame);
    };

    // Keep fixed logical 800x450 coordinates with clamped DPR backing buffer
    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.round(LOGICAL_WIDTH * dpr);
        const targetH = Math.round(LOGICAL_HEIGHT * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      resizeObserver = new ResizeObserver(() => resizeCanvas());
      resizeObserver.observe(containerRef.current);
    }

    requestRef.current = requestAnimationFrame(updateGame);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      window.removeEventListener("resize", resizeCanvas);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, []);

  // Trigger Elemental Particle Burst when a same-element Pet is equipped
  const prevEquippedPetIdRef = useRef<string | undefined>(playerStats.equippedPetId);
  const [showResonanceBurst, setShowResonanceBurst] = useState<boolean>(false);

  useEffect(() => {
    if (playerStats.equippedPetId && playerStats.equippedPetId !== prevEquippedPetIdRef.current) {
      if (petSynergy.synergyType === "SAME_ELEMENT") {
        const pCenterX = playerXRef.current + playerWidth / 2;
        const pCenterY = playerYRef.current + playerHeight / 2;
        addElementalParticles(pCenterX, pCenterY, currentLinhCan.element, 55, true, 0);
        soundEffects.playChime();
        setShowResonanceBurst(true);
        const timer = setTimeout(() => setShowResonanceBurst(false), 3200);
        return () => clearTimeout(timer);
      }
    }
    prevEquippedPetIdRef.current = playerStats.equippedPetId;
  }, [playerStats.equippedPetId, currentLinhCan.element, petSynergy.synergyType]);

  const beginLayoutDrag = (key: "joystick" | "actions", e: React.PointerEvent<HTMLElement>) => {
    if (!touchLayoutEditMode) return;
    e.preventDefault();
    e.stopPropagation();
    const currentOffset = uiSettings.touchOffsets[key] || { x: 0, y: 0 };
    dragLayoutRef.current = {
      key,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseX: currentOffset.x,
      baseY: currentOffset.y,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer
    }
  };

  const moveLayoutDrag = (key: "joystick" | "actions", e: React.PointerEvent<HTMLElement>) => {
    const drag = dragLayoutRef.current;
    if (!drag || drag.key !== key || drag.pointerId !== e.pointerId) return;
    const nextX = Math.max(-180, Math.min(180, Math.round(drag.baseX + (e.clientX - drag.startX))));
    const nextY = Math.max(-180, Math.min(180, Math.round(drag.baseY + (e.clientY - drag.startY))));
    updateUiSettings({
      touchOffsets: {
        ...uiSettings.touchOffsets,
        [key]: { x: nextX, y: nextY },
      },
    });
  };

  const endLayoutDrag = (key: "joystick" | "actions", e: React.PointerEvent<HTMLElement>) => {
    const drag = dragLayoutRef.current;
    if (!drag || drag.key !== key || drag.pointerId !== e.pointerId) return;
    dragLayoutRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  const handleJoystickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchLayoutEditMode) {
      beginLayoutDrag("joystick", e);
      return;
    }
    if (pHPRef.current <= 0 || isMeditating) return;
    if (joystickPointerIdRef.current !== null) return;
    e.preventDefault();
    joystickPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    setJoystickActive(true);
    setJoystickStart({ x: e.clientX, y: e.clientY });
    setJoystickDelta({ x: 0, y: 0 });
  };

  const handleJoystickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchLayoutEditMode) {
      moveLayoutDrag("joystick", e);
      return;
    }
    if (!joystickActive || joystickPointerIdRef.current !== e.pointerId) return;
    const rawDx = e.clientX - joystickStart.x;
    const rawDy = e.clientY - joystickStart.y;
    const maxRadius = 26;
    const dist = Math.hypot(rawDx, rawDy);
    const scale = dist > maxRadius && dist > 0 ? maxRadius / dist : 1;
    setJoystickDelta({ x: Math.round(rawDx * scale), y: Math.round(rawDy * scale) });

    if (Math.abs(rawDx) > 12) {
      setMovementDir(rawDx > 0 ? 1 : -1);
    } else {
      setMovementDir(0);
    }
  };

  const handleJoystickPointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchLayoutEditMode) {
      endLayoutDrag("joystick", e);
      return;
    }
    if (joystickPointerIdRef.current !== e.pointerId) return;
    joystickPointerIdRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    setJoystickActive(false);
    setMovementDir(0);
    setJoystickDelta({ x: 0, y: 0 });
    setJoystickStart({ x: 0, y: 0 });
  };

  // Recover full health action
  const handleReviveAndRecover = () => {
    pHPRef.current = totalMaxHp;
    pMPRef.current = totalMaxMp;
    setPhp(totalMaxHp);
    setPmp(totalMaxMp);
    enemiesRef.current = []; // wipe current enemies for safety
    groundHazardsRef.current = [];
    shrinesRef.current = [];
    shrineCritTimerRef.current = 0;
    setShrineCritSec(0);
    overdriveTimerRef.current = 0;
    immortalInvulRef.current = 0;
    setOverdriveSec(0);
    setFocusTargetSnapshot(null);
    setBossSpawned(false);
    setComboCount(0);
    setComboTimer(0);
    comboCountRef.current = 0;
    comboTimerRef.current = 0;
    soundEffects.playHeal();
    addFloatingText(playerXRef.current, playerYRef.current - 20, "Nhập Định Hồi Sinh!", "#34d399", 15);
  };

  // Subtle pulse alert indicators when HP / MP fall below 25% (especially crucial during intense boss fights)
  const isHpLow = totalMaxHp > 0 && (pHP / totalMaxHp) < 0.25;
  const isMpLow = playerStats.maxMp > 0 && (pMP / playerStats.maxMp) < 0.25;

  return (
    <div className="w-full bg-transparent border border-amber-500/20 rounded-xl overflow-hidden flex flex-col relative shadow-2xl select-none">


      {/* Main Interacting Canvas Area (16:9 logical 800x450 arena) */}
      <div
        ref={containerRef}
        className={`w-full max-w-[800px] mx-auto aspect-[16/9] bg-slate-950 relative overflow-hidden transition-transform duration-75 ${
          hitShakeType === "HEAVY" ? "animate-heavy-shake" : hitShakeType === "NORMAL" ? "animate-hit-shake" : ""
        }`}
      >
        {/* Touch Layout Edit Mode Banner */}
        {touchLayoutEditMode && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/95 border border-amber-400/70 shadow-xl max-w-[calc(100%-1rem)]">
            <span className="text-caption text-amber-200 font-semibold truncate">
              Kéo thả Cần Di Chuyển hoặc Thanh Chiêu Thức để đổi vị trí
            </span>
            <button
              type="button"
              onClick={() => onExitTouchLayoutEdit?.()}
              className="px-3 py-1.5 min-h-[36px] rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-caption font-bold shrink-0 cursor-pointer"
            >
              Lưu & Thoát
            </button>
          </div>
        )}

        {/* Flash screen overlay on heavy impact / critical slash */}
        {screenFlash && (
          <div className="absolute inset-0 bg-amber-400/20 mix-blend-screen pointer-events-none z-15 animate-slash-flash" />
        )}

        {/* Dynamic Atmospheric Combat Location Overlay */}
        <div
          className={`absolute inset-0 pointer-events-none z-10 transition-all duration-700 ${activeMap.overlayClass}`}
        />

        <canvas ref={canvasRef} className="w-full h-full block cursor-crosshair" />

        {/* ================= ELEMENT-SPECIFIC 3D PERSPECTIVE FLOOR DECAL ================= */}
        {pHP > 0 && !isMeditating && isInCombat && showFloorDecal && (
          <div
            ref={playerFloorDecalRef}
            className="floor-decal-container"
            style={{
              left: `${((playerXRef.current + playerWidth / 2) / LOGICAL_WIDTH) * 100}%`,
              top: `${((groundY + 18) / LOGICAL_HEIGHT) * 100}%`,
            }}
          >
            <ElementalFloorDecal
              element={currentLinhCan.element}
              isInCombat={isInCombat}
              isMeditating={isMeditating}
              showDecal={showFloorDecal}
            />
          </div>
        )}

        {/* ================= CSS-BASED PERSISTENT ANIMATED ELEMENTAL AURA ================= */}
        {pHP > 0 && (
          <div
            ref={playerAuraRef}
            className={`elemental-resonance-aura aura-${currentLinhCan.element.toLowerCase()} pointer-events-none select-none transition-all duration-300 w-0 h-0`}
            style={{
              left: `${((playerXRef.current + playerWidth / 2) / LOGICAL_WIDTH) * 100}%`,
              top: `${((playerYRef.current + playerHeight / 2 + 4) / LOGICAL_HEIGHT) * 100}%`,
            }}
          >
            {/* 1. Outer Expanding Energy Ripple Waves */}
            <div className="absolute w-20 h-20 rounded-full border border-[var(--aura-border)] animate-resonance-wave opacity-75" />
            <div className="absolute w-20 h-20 rounded-full border border-[var(--aura-secondary)] animate-resonance-wave-delayed opacity-60" />

            {/* 2. Concentric Clockwise Rotating Elemental Rune Array Ring */}
            <div className="absolute w-16 h-16 rounded-full border-2 border-dashed border-[var(--aura-border)] animate-resonance-spin flex items-center justify-center">
              <div className="w-12 h-12 rounded-full border border-dotted border-[var(--aura-secondary)] opacity-80" />
            </div>

            {/* 3. Counter-Clockwise Inner Sacred Hexagram / Seal */}
            <div className="absolute w-14 h-14 rounded-full border border-[var(--aura-primary)] animate-resonance-counter-spin opacity-70 flex items-center justify-center">
              <div className="w-8 h-8 rotate-45 border border-[var(--aura-secondary)] opacity-50" />
            </div>

            {/* 4. Pulsing Core Glowing Halo & Breathing Corona */}
            <div
              className={`absolute w-12 h-12 rounded-full animate-aura-corona ${isMeditating ? "scale-125 opacity-95" : ""}`}
              style={{
                background: `radial-gradient(circle, var(--aura-bg) 0%, rgba(0,0,0,0) 75%)`,
                boxShadow: `0 0 20px var(--aura-glow), inset 0 0 10px var(--aura-primary)`,
              }}
            />

            {/* 5. Flowing Vertical Elemental Aura Tendrils */}
            <div className="absolute -top-5 w-8 h-12 bg-gradient-to-t from-transparent via-[var(--aura-bg)] to-transparent rounded-full animate-resonance-flame pointer-events-none" />

            {/* 6. Meditative Extra Resonance Ring if Meditating */}
            {isMeditating && (
              <div className="absolute w-24 h-24 rounded-full border-2 border-dotted border-[var(--aura-secondary)] animate-spin opacity-80 flex items-center justify-center" style={{ animationDuration: "12s" }}>
                <div className="w-20 h-20 rounded-full bg-[var(--aura-bg)] blur-xs" />
              </div>
            )}

            {/* 7. ELEMENT-SPECIFIC PERSISTENT CSS-ANIMATED THEMES */}
            {/* KIM (Metal): Golden Particles, Glimmering Shards, Orbiting Daggers */}
            {currentLinhCan.element === ElementType.KIM && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* Floating Golden Particles */}
                <span className="absolute -left-3 animate-aura-gold-1 text-amber-300 text-xs">✨</span>
                <span className="absolute left-4 animate-aura-gold-2 text-yellow-200 text-caption">✦</span>
                <span className="absolute -right-3 animate-aura-gold-3 text-amber-400 text-xs">✧</span>
                <span className="absolute right-2 animate-aura-gold-4 text-yellow-100 text-caption">⋆</span>
                {/* Orbiting Golden Blade Shards */}
                <div className="absolute animate-kim-dagger-1 text-xs select-none">🗡️</div>
                <div className="absolute animate-kim-dagger-2 text-caption select-none">⚔️</div>
                <div className="absolute animate-kim-dagger-3 text-xs select-none">⚡</div>
                {/* Golden Blade Ring */}
                <div className="absolute w-18 h-18 rounded-full border border-dashed border-amber-400/60 animate-kim-blade-circle" />
              </div>
            )}

            {/* MỘC (Wood): Floating Leaves, Verdant Life Spores, Vitality Swirls */}
            {currentLinhCan.element === ElementType.MOC && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* Swirling Floating Leaves in Orbit */}
                <span className="absolute animate-aura-leaf-orbit-1 text-xs select-none">🍃</span>
                <span className="absolute animate-aura-leaf-orbit-2 text-xs select-none">🌿</span>
                {/* Drifting Floating Leaves & Vitality Spores */}
                <span className="absolute -left-3 animate-aura-leaf-float-1 text-emerald-300 text-xs">🍃</span>
                <span className="absolute left-3 animate-aura-leaf-float-2 text-green-200 text-caption">🌸</span>
                <span className="absolute -right-2 animate-aura-leaf-float-3 text-emerald-400 text-caption">🌱</span>
                {/* Verdant Life Wave */}
                <div className="absolute w-18 h-18 rounded-full border border-dashed border-emerald-400/60 animate-moc-life-wave" />
              </div>
            )}

            {/* THỦY (Water): Swirling Frost Crystals, Floating Dewdrops, Glacial Sheen */}
            {currentLinhCan.element === ElementType.THUY && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* Orbiting Frost Crystals & Ice Snowflakes */}
                <span className="absolute animate-aura-frost-1 text-xs select-none">❄️</span>
                <span className="absolute animate-aura-frost-2 text-xs select-none">💠</span>
                {/* Swirling Dewdrops in Spiral Motion */}
                <span className="absolute animate-thuy-dewdrop-1 text-cyan-300 text-xs select-none">💧</span>
                <span className="absolute animate-thuy-dewdrop-2 text-sky-200 text-caption select-none">🫧</span>
                <span className="absolute animate-thuy-crystal-1 text-cyan-200 text-caption select-none">💎</span>
                {/* Glacial Ring */}
                <div className="absolute w-18 h-18 rounded-full border border-dotted border-cyan-400/60 animate-thuy-glacial-wave" />
              </div>
            )}

            {/* HỎA (Fire): Rising Turbulent Embers, Dancing Flame Tongues, Solar Sparks */}
            {currentLinhCan.element === ElementType.HOA && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* Rising Fiery Embers & Sparks */}
                <span className="absolute -left-3 animate-aura-ember-1 text-rose-400 text-xs">🔥</span>
                <span className="absolute left-3 animate-aura-ember-2 text-amber-300 text-caption">▲</span>
                <span className="absolute -right-2 animate-aura-ember-3 text-orange-400 text-xs">☄️</span>
                <span className="absolute right-4 animate-aura-ember-4 text-yellow-300 text-caption">💥</span>
                {/* Orbiting Flame Tongues */}
                <span className="absolute animate-hoa-flame-1 text-xs select-none">🔥</span>
                <span className="absolute animate-hoa-flame-2 text-caption select-none">💥</span>
                {/* Fiery Solar Blast Wave */}
                <div className="absolute w-18 h-18 rounded-full border border-dashed border-rose-500/60 animate-hoa-plasma-blast" />
              </div>
            )}

            {/* THỔ (Earth): Levitating Rock Monoliths, Anti-Gravity Amber Dust */}
            {currentLinhCan.element === ElementType.THO && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* Orbiting Levitating Rocks & Monoliths */}
                <span className="absolute animate-aura-pebble-1 text-xs select-none">🪨</span>
                <span className="absolute animate-aura-pebble-2 text-xs select-none">⛰️</span>
                {/* Levitating Anti-Gravity Amber Dust */}
                <span className="absolute -left-3 animate-tho-dust-1 text-orange-300 text-caption">✦</span>
                <span className="absolute left-3 animate-tho-dust-2 text-amber-200 text-xs">🛡️</span>
                <span className="absolute -right-2 animate-tho-dust-3 text-yellow-400 text-caption">⬡</span>
                {/* Bastion Trigram Shield Ring */}
                <div className="absolute w-18 h-18 rotate-45 border border-dashed border-orange-400/60 animate-spin" style={{ animationDuration: "14s" }} />
              </div>
            )}
          </div>
        )}

        {/* ================= LINH CĂN COMBAT CSS PARTICLE EFFECTS AROUND PLAYER ================= */}
        {pHP > 0 && !isMeditating && isInCombat && uiSettings.vfxQuality !== "LOW" && (
          <div
            ref={playerCombatParticlesRef}
            className={`combat-particle-container combat-element-${currentLinhCan.element.toLowerCase()}`}
            style={{
              left: `${((playerXRef.current + playerWidth / 2) / LOGICAL_WIDTH) * 100}%`,
              top: `${((playerYRef.current + playerHeight / 2) / LOGICAL_HEIGHT) * 100}%`,
            }}
          >
            {/* 1. KIM (Golden Blades, Sacred Shockwaves, Sparkles) */}
            {currentLinhCan.element === ElementType.KIM && (
              <div className="relative flex items-center justify-center pointer-events-none">
                <div className="absolute w-24 h-24 rounded-full border-2 border-amber-400/90 animate-kim-sacred-wave" />
                <div className="absolute w-24 h-24 rounded-full border border-yellow-300/70 animate-kim-sacred-wave-delayed" />
                <div className="absolute w-20 h-20 rounded-full border border-dashed border-amber-300/80 animate-kim-blade-circle flex items-center justify-center">
                  <div className="absolute top-0 text-caption text-amber-300 font-bold -translate-y-1/2">🗡️</div>
                  <div className="absolute bottom-0 text-caption text-amber-300 font-bold translate-y-1/2">🗡️</div>
                  <div className="absolute left-0 text-caption text-amber-300 font-bold -translate-x-1/2">✦</div>
                  <div className="absolute right-0 text-caption text-amber-300 font-bold translate-x-1/2">✦</div>
                </div>
                <div className="absolute animate-kim-dagger-1 text-xs select-none">🗡️</div>
                <div className="absolute animate-kim-dagger-2 text-xs select-none">⚡</div>
                <div className="absolute animate-kim-dagger-3 text-xs select-none">🗡️</div>
                <div className="absolute animate-kim-dagger-4 text-xs select-none">✨</div>
                <div className="absolute animate-kim-inner-dagger-1 text-caption select-none text-yellow-200">⚔️</div>
                <div className="absolute animate-kim-inner-dagger-2 text-caption select-none text-amber-300">✦</div>
                <div className="absolute -top-6 -left-4 animate-kim-shard-sparkle-1 text-amber-300 text-xs">✧</div>
                <div className="absolute -bottom-6 -right-4 animate-kim-shard-sparkle-2 text-yellow-200 text-xs">✦</div>
                <div className="absolute top-5 -right-6 animate-kim-shard-sparkle-3 text-amber-400 text-xs">⋆</div>
                <div className="absolute -top-11 px-2 py-0.5 rounded-full bg-amber-950/90 border border-amber-400/80 text-caption font-serif font-black text-amber-300 whitespace-nowrap shadow-lg shadow-amber-500/30 flex items-center gap-1 animate-pulse">
                  <span>⚔️</span>
                  <span>KIM QUANG CHIẾN Ý</span>
                </div>
              </div>
            )}

            {/* 2. MỘC (Verdant Leaves, Vitality Spores, Life Waves) */}
            {currentLinhCan.element === ElementType.MOC && (
              <div className="relative flex items-center justify-center pointer-events-none">
                <div className="absolute w-24 h-24 rounded-full border-2 border-emerald-400/90 animate-moc-life-wave" />
                <div className="absolute w-24 h-24 rounded-full border border-teal-300/70 animate-moc-life-wave-delayed" />
                <div className="absolute animate-moc-leaf-1 text-xs select-none">🍃</div>
                <div className="absolute animate-moc-leaf-2 text-xs select-none">🌿</div>
                <div className="absolute animate-moc-leaf-3 text-xs select-none">🍃</div>
                <div className="absolute animate-moc-leaf-4 text-xs select-none">🌸</div>
                <div className="absolute animate-moc-inner-leaf-1 text-caption select-none">🌱</div>
                <div className="absolute animate-moc-inner-leaf-2 text-caption select-none">☘️</div>
                <div className="absolute -left-3 animate-moc-spore-1 text-emerald-300 text-caption">❊</div>
                <div className="absolute left-4 animate-moc-spore-2 text-green-200 text-caption">✨</div>
                <div className="absolute -right-3 animate-moc-spore-3 text-teal-300 text-caption">✦</div>
                <div className="absolute right-2 animate-moc-spore-4 text-emerald-400 text-caption">✧</div>
                <div className="absolute w-8 h-8 rounded-full border border-dashed border-emerald-400/70 animate-spin flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-emerald-400/20 blur-xs" />
                </div>
                <div className="absolute -top-11 px-2 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-400/80 text-caption font-serif font-black text-emerald-300 whitespace-nowrap shadow-lg shadow-emerald-500/30 flex items-center gap-1 animate-pulse">
                  <span>🍃</span>
                  <span>MỘC VỰC CHIẾN Ý</span>
                </div>
              </div>
            )}

            {/* 3. THỦY (Glacial Frost, Snowflake Crystals, Swirling Dewdrops) */}
            {currentLinhCan.element === ElementType.THUY && (
              <div className="relative flex items-center justify-center pointer-events-none">
                <div className="absolute w-24 h-24 rounded-full border-2 border-cyan-400/90 animate-thuy-glacial-wave" />
                <div className="absolute w-24 h-24 rounded-full border border-sky-300/70 animate-thuy-glacial-wave-delayed" />
                <div className="absolute animate-thuy-crystal-1 text-xs select-none">❄️</div>
                <div className="absolute animate-thuy-crystal-2 text-xs select-none">💠</div>
                <div className="absolute animate-thuy-crystal-3 text-xs select-none">❄️</div>
                <div className="absolute animate-thuy-crystal-4 text-xs select-none">❅</div>
                <div className="absolute animate-thuy-inner-crystal-1 text-caption select-none text-cyan-200">💎</div>
                <div className="absolute animate-thuy-inner-crystal-2 text-caption select-none text-sky-300">❄️</div>
                <div className="absolute animate-thuy-dewdrop-1 text-cyan-300 text-xs select-none">💧</div>
                <div className="absolute animate-thuy-dewdrop-2 text-sky-200 text-caption select-none">🫧</div>
                <div className="absolute animate-thuy-dewdrop-3 text-blue-300 text-xs select-none">💧</div>
                <div className="absolute w-10 h-10 rounded-full border border-dotted border-cyan-300/80 animate-spin" />
                <div className="absolute -top-11 px-2 py-0.5 rounded-full bg-cyan-950/90 border border-cyan-400/80 text-caption font-serif font-black text-cyan-300 whitespace-nowrap shadow-lg shadow-cyan-500/30 flex items-center gap-1 animate-pulse">
                  <span>❄️</span>
                  <span>BĂNG HÀ CHIẾN Ý</span>
                </div>
              </div>
            )}

            {/* 4. HỎA (Plasma Blasts, Turbulent Embers, Swirling Flame Tongues) */}
            {currentLinhCan.element === ElementType.HOA && (
              <div className="relative flex items-center justify-center pointer-events-none">
                <div className="absolute w-24 h-24 rounded-full border-2 border-rose-500/90 animate-hoa-plasma-blast" />
                <div className="absolute w-24 h-24 rounded-full border border-amber-400/70 animate-hoa-plasma-blast-delayed" />
                <div className="absolute animate-hoa-flame-1 text-xs select-none">🔥</div>
                <div className="absolute animate-hoa-flame-2 text-xs select-none">☄️</div>
                <div className="absolute animate-hoa-flame-3 text-xs select-none">🔥</div>
                <div className="absolute animate-hoa-inner-flame-1 text-caption select-none text-amber-300">💥</div>
                <div className="absolute animate-hoa-inner-flame-2 text-caption select-none text-rose-400">🔥</div>
                <div className="absolute -left-4 animate-hoa-ember-1 text-rose-400 text-xs">▲</div>
                <div className="absolute -left-1 animate-hoa-ember-2 text-amber-300 text-caption">✦</div>
                <div className="absolute left-2 animate-hoa-ember-3 text-orange-400 text-xs">🔥</div>
                <div className="absolute left-5 animate-hoa-ember-4 text-yellow-300 text-caption">✧</div>
                <div className="absolute -right-3 animate-hoa-ember-5 text-rose-300 text-xs">💥</div>
                <div className="absolute w-10 h-10 rounded-full bg-gradient-to-t from-rose-600/30 to-amber-500/30 blur-xs animate-pulse" />
                <div className="absolute -top-11 px-2 py-0.5 rounded-full bg-rose-950/90 border border-rose-500/80 text-caption font-serif font-black text-rose-300 whitespace-nowrap shadow-lg shadow-rose-500/30 flex items-center gap-1 animate-pulse">
                  <span>🔥</span>
                  <span>LIỆT DIỄM CHIẾN Ý</span>
                </div>
              </div>
            )}

            {/* 5. THỔ (Bastion Earth Aegis, Levitating Monoliths, Anti-Gravity Dust) */}
            {currentLinhCan.element === ElementType.THO && (
              <div className="relative flex items-center justify-center pointer-events-none">
                <div className="absolute w-24 h-24 rounded-full border-2 border-orange-500/90 animate-tho-bastion-wave" />
                <div className="absolute w-24 h-24 rounded-full border border-amber-400/70 animate-tho-bastion-wave-delayed" />
                <div className="absolute animate-tho-stone-1 text-xs select-none">🪨</div>
                <div className="absolute animate-tho-stone-2 text-xs select-none">⛰️</div>
                <div className="absolute animate-tho-stone-3 text-xs select-none">🛡️</div>
                <div className="absolute animate-tho-stone-4 text-xs select-none">🪨</div>
                <div className="absolute animate-tho-inner-stone-1 text-caption select-none text-amber-300">⬡</div>
                <div className="absolute animate-tho-inner-stone-2 text-caption select-none text-orange-200">🪨</div>
                <div className="absolute -left-3 animate-tho-dust-1 text-orange-300 text-caption">✦</div>
                <div className="absolute left-3 animate-tho-dust-2 text-amber-200 text-caption">✧</div>
                <div className="absolute -right-2 animate-tho-dust-3 text-yellow-400 text-caption">⋆</div>
                <div className="absolute right-4 animate-tho-dust-4 text-orange-400 text-caption">✦</div>
                <div className="absolute w-12 h-12 rotate-45 border-2 border-dashed border-orange-400/70 animate-spin flex items-center justify-center" style={{ animationDuration: "9s" }}>
                  <div className="w-8 h-8 rotate-45 border border-amber-300/50" />
                </div>
                <div className="absolute -top-11 px-2 py-0.5 rounded-full bg-orange-950/90 border border-orange-500/80 text-caption font-serif font-black text-orange-300 whitespace-nowrap shadow-lg shadow-orange-500/30 flex items-center gap-1 animate-pulse">
                  <span>🛡️</span>
                  <span>BÀN THẠCH CHIẾN Ý</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= THẦN THÔNG ACTIVE SKILL CSS PARTICLE ANIMATION SEQUENCES ================= */}
        {activeSkillCSSAnims.map((anim) => {
          if (Date.now() - anim.timestamp > 2400) return null;

          const theme = {
            KIM: {
              border: "border-amber-400",
              glow: "shadow-[0_0_35px_rgba(251,191,36,0.85)]",
              text: "text-amber-300",
              badgeBg: "bg-slate-950/95 border-amber-400/80 text-amber-300",
              runeAnim: "animate-skill-rune-rotate",
              shockwaveBg: "bg-amber-400/20 border-amber-400/60",
            },
            MOC: {
              border: "border-emerald-400",
              glow: "shadow-[0_0_35px_rgba(52,211,153,0.85)]",
              text: "text-emerald-300",
              badgeBg: "bg-slate-950/95 border-emerald-400/80 text-emerald-300",
              runeAnim: "animate-skill-rune-rotate",
              shockwaveBg: "bg-emerald-400/20 border-emerald-400/60",
            },
            THUY: {
              border: "border-cyan-400",
              glow: "shadow-[0_0_35px_rgba(56,189,248,0.85)]",
              text: "text-cyan-300",
              badgeBg: "bg-slate-950/95 border-cyan-400/80 text-cyan-300",
              runeAnim: "animate-skill-rune-rotate",
              shockwaveBg: "bg-cyan-400/20 border-cyan-400/60",
            },
            HOA: {
              border: "border-rose-500",
              glow: "shadow-[0_0_35px_rgba(244,63,94,0.85)]",
              text: "text-rose-300",
              badgeBg: "bg-slate-950/95 border-rose-500/80 text-rose-300",
              runeAnim: "animate-skill-rune-rotate",
              shockwaveBg: "bg-rose-500/20 border-rose-500/60",
            },
            THO: {
              border: "border-orange-500",
              glow: "shadow-[0_0_35px_rgba(249,115,22,0.85)]",
              text: "text-orange-300",
              badgeBg: "bg-slate-950/95 border-orange-500/80 text-orange-300",
              runeAnim: "animate-skill-rune-rotate",
              shockwaveBg: "bg-orange-500/20 border-orange-500/60",
            },
          }[anim.element];

          return (
            <div key={anim.id} className="absolute inset-0 pointer-events-none z-25 overflow-hidden">
              {/* 1. Skill Announcement Banner Entrance */}
              <div className="absolute top-10 left-1/2 -translate-x-1/2 animate-skill-banner-entrance flex flex-col items-center gap-1 z-30">
                <div className={`px-4 py-1.5 rounded-full border backdrop-blur-md font-serif font-black text-xs sm:text-sm tracking-wider flex items-center gap-2 shadow-2xl ${theme.badgeBg} ${theme.glow}`}>
                  <span className="text-base animate-bounce">{anim.icon}</span>
                  <span className="uppercase text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.9)]">
                    THẦN THÔNG: {anim.skillName}
                  </span>
                </div>
              </div>

              {/* 2. Positioned Active Skill CSS Particle Sequence */}
              <div
                className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${anim.x}px`, top: `${anim.y}px` }}
              >
                {/* Rotating Magical Rune Array Circle */}
                <div className={`w-52 h-52 rounded-full border-2 ${theme.border} ${theme.glow} ${theme.runeAnim} flex items-center justify-center relative`}>
                  <div className="absolute inset-2 rounded-full border border-dashed border-white/50 opacity-80" />
                  <div className="absolute inset-6 rounded-full border border-white/25 opacity-60" />
                  <span className={`text-4xl opacity-85 ${theme.text}`}>{anim.icon}</span>
                </div>

                {/* Expanding Shockwave Wave Ripple */}
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full ${theme.shockwaveBg} animate-skill-shockwave border`} />

                {/* Element-Specific Active Skill CSS Particle Sequence */}
                {anim.element === ElementType.KIM && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 pointer-events-none">
                    {/* 12 Radial Golden Sword Beams */}
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div
                        key={i}
                        className="absolute top-1/2 left-1/2 w-1.5 h-24 -translate-x-1/2 -translate-y-full origin-bottom animate-skill-sword-beam"
                        style={{
                          transform: `rotate(${i * 30}deg)`,
                          animationDelay: `${i * 0.04}s`,
                        }}
                      >
                        <div className="w-full h-full bg-gradient-to-t from-amber-500 via-amber-200 to-white rounded-full shadow-[0_0_12px_#fbbf24]" />
                      </div>
                    ))}
                  </div>
                )}

                {anim.element === ElementType.MOC && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 pointer-events-none">
                    {/* Emerald Vine Spikes Surging Upward */}
                    {[-60, -30, 0, 30, 60].map((dx, i) => (
                      <div
                        key={i}
                        className="absolute bottom-0 left-1/2 w-3.5 h-28 -translate-x-1/2 origin-bottom animate-skill-vine-spike"
                        style={{
                          left: `calc(50% + ${dx}px)`,
                          animationDelay: `${i * 0.08}s`,
                        }}
                      >
                        <div className="w-full h-full bg-gradient-to-t from-emerald-800 via-emerald-400 to-emerald-200 rounded-t-full shadow-[0_0_16px_#34d399]" />
                      </div>
                    ))}
                    {/* Floating Healing Leaf Particles */}
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div
                        key={i}
                        className="absolute bottom-4 left-1/2 animate-skill-leaf-float text-emerald-300 text-lg"
                        style={{
                          ["--leaf-dx" as any]: `${(i - 4) * 24}px`,
                          animationDelay: `${i * 0.07}s`,
                        }}
                      >
                        🍃
                      </div>
                    ))}
                  </div>
                )}

                {anim.element === ElementType.THUY && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 pointer-events-none">
                    {/* Diamond Ice Shards Bursting Outward */}
                    {Array.from({ length: 10 }).map((_, i) => {
                      const angle = (i * 36) * (Math.PI / 180);
                      const ix = Math.cos(angle) * 75;
                      const iy = Math.sin(angle) * 75;
                      return (
                        <div
                          key={i}
                          className="absolute top-1/2 left-1/2 animate-skill-ice-shard text-cyan-200 text-xl font-bold"
                          style={{
                            ["--ice-x" as any]: `${ix}px`,
                            ["--ice-y" as any]: `${iy}px`,
                            animationDelay: `${i * 0.05}s`,
                          }}
                        >
                          ❄️
                        </div>
                      );
                    })}
                  </div>
                )}

                {anim.element === ElementType.HOA && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 pointer-events-none">
                    {/* Solar Core Implosion */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-300 animate-skill-solar-implosion" />
                    {/* Flame Ember Stream Particles */}
                    {Array.from({ length: 12 }).map((_, i) => {
                      const angle = (i * 30) * (Math.PI / 180);
                      const fx = Math.cos(angle) * 85;
                      const fy = Math.sin(angle) * 85;
                      return (
                        <div
                          key={i}
                          className="absolute top-1/2 left-1/2 animate-skill-flame-ember text-rose-400 text-xl"
                          style={{
                            ["--flame-x" as any]: `${fx}px`,
                            ["--flame-y" as any]: `${fy}px`,
                            animationDelay: `${i * 0.04}s`,
                          }}
                        >
                          🔥
                        </div>
                      );
                    })}
                  </div>
                )}

                {anim.element === ElementType.THO && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 pointer-events-none">
                    {/* Seismic Earth Halo */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-4 border-orange-500/80 animate-skill-earth-halo" />
                    {/* Rock Debris Bursting */}
                    {Array.from({ length: 8 }).map((_, i) => {
                      const rx = (i - 4) * 24;
                      const ry = -45 - Math.random() * 30;
                      return (
                        <div
                          key={i}
                          className="absolute bottom-6 left-1/2 animate-skill-rock-debris text-amber-500 text-lg font-bold"
                          style={{
                            ["--rock-x" as any]: `${rx}px`,
                            ["--rock-y" as any]: `${ry}px`,
                            animationDelay: `${i * 0.06}s`,
                          }}
                        >
                          🪨
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Auto Combat Active Status Banner */}
        {isAutoCombat && !isMeditating && pHP > 0 && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 bg-slate-950/90 backdrop-blur-md border border-amber-400/80 px-3 py-1 rounded-full flex items-center gap-2 z-20 shadow-lg shadow-amber-500/20 animate-pulse pointer-events-none">
            <Bot className="w-3.5 h-3.5 text-amber-300 animate-spin" />
            <span className="text-caption font-serif font-black text-amber-300 uppercase tracking-wider">
              🤖 TỰ ĐỘNG CHIẾN ĐẤU ĐANG BẬT...
            </span>
          </div>
        )}

        {/* Floor Decal toggle moved into unified Top-Right HUD stack */}

        {/* Elemental Resonance Particle Burst Overlay (Gold Sparks for KIM, Petals for MOC, Ice for THUY, Fire for HOA, Rocks for THO) */}
        {showResonanceBurst && petSynergy.pet && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 bg-slate-950/95 border-2 border-amber-400 p-3 rounded-2xl shadow-2xl backdrop-blur-md animate-bounce flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <span className="text-3xl animate-pulse">{petSynergy.pet.icon}</span>
              <span className={`absolute -top-3 -left-2 text-base animate-element-burst-${currentLinhCan.element.toLowerCase()}`}>
                {currentLinhCan.element === ElementType.KIM ? "✨" :
                 currentLinhCan.element === ElementType.MOC ? "🍃" :
                 currentLinhCan.element === ElementType.THUY ? "❄️" :
                 currentLinhCan.element === ElementType.HOA ? "🔥" : "🪨"}
              </span>
              <span className={`absolute -bottom-3 -right-2 text-base animate-element-burst-${currentLinhCan.element.toLowerCase()}`}>
                {currentLinhCan.element === ElementType.KIM ? "🗡️" :
                 currentLinhCan.element === ElementType.MOC ? "🌱" :
                 currentLinhCan.element === ElementType.THUY ? "💧" :
                 currentLinhCan.element === ElementType.HOA ? "💥" : "⛰️"}
              </span>
            </div>
            <div>
              <div className="text-xs font-serif font-extrabold text-amber-300 flex items-center gap-1.5">
                <span>✨ CỘNG HƯỞNG ĐỒNG HỆ NGŨ HÀNH!</span>
                <span className="px-1.5 py-0.2 rounded text-caption bg-amber-500/25 border border-amber-400 text-amber-300 font-mono font-bold">
                  +50% CHỈ SỐ
                </span>
              </div>
              <p className="text-caption text-slate-300 font-mono mt-0.5 leading-snug">
                Linh thú <strong className="text-amber-200">[{petSynergy.pet.name}]</strong> cùng hệ <strong className="text-emerald-400">{currentLinhCan.element}</strong> với Linh Căn! Kích hoạt bùng nổ năng lượng!
              </p>
            </div>
          </div>
        )}

        {/* ================= ELEMENTAL SOUL RESONANCE PERSISTENT AURA BEHIND PLAYER ================= */}
        {pHP > 0 && (
          <ElementalSoulResonance
            element={currentLinhCan.element}
            x={playerXRef.current}
            y={playerYRef.current}
            playerWidth={playerWidth}
            playerHeight={playerHeight}
            isMeditating={isMeditating}
            isActiveCombat={!isMeditating}
            isHighIntensityResonance={Boolean(elementalResonanceState && elementalResonanceState.expiresAt > Date.now())}
            resonanceReason={elementalResonanceState?.triggerReason}
            logicalWidth={LOGICAL_WIDTH}
            logicalHeight={LOGICAL_HEIGHT}
          />
        )}

        {/* ================= PET SYNERGY ELEMENTAL AURA INTENSITY SPRITE OVERLAY ================= */}
        {petSynergy.synergyType !== "NONE" && pHP > 0 && !isMeditating && (
          <div
            className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-all duration-75 z-12"
            style={{
              left: `${((playerXRef.current + playerWidth / 2) / LOGICAL_WIDTH) * 100}%`,
              top: `${((playerYRef.current + playerHeight / 2 + 4) / LOGICAL_HEIGHT) * 100}%`,
            }}
          >
            <div
              className={`w-14 h-14 rounded-full border flex items-center justify-center relative ${
                petSynergy.synergyType === "SAME_ELEMENT"
                  ? "animate-pet-synergy-same border-amber-400/90"
                  : petSynergy.synergyType === "GENERATING_ELEMENT"
                  ? "animate-pet-synergy-generating border-emerald-400/80"
                  : "animate-pet-synergy-neutral border-cyan-400/70"
              }`}
              style={{
                boxShadow: `0 0 ${petSynergy.synergyType === "SAME_ELEMENT" ? "24px" : petSynergy.synergyType === "GENERATING_ELEMENT" ? "16px" : "10px"} ${petSynergy.synergyColor}`,
              }}
            >
              <div
                className="absolute inset-0.5 rounded-full opacity-25 animate-ping"
                style={{ backgroundColor: petSynergy.synergyColor }}
              />
            </div>
          </div>
        )}

        {/* ================= GÓC TRÊN BÊN TRÁI: Unified Stack (HP, MP, Stamina, EXP + Combo) ================= */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-20 w-[176px] sm:w-[220px]">
          <div className="bg-slate-950/60 backdrop-blur-sm border border-slate-800/60 rounded-xl p-2 sm:p-2.5 flex flex-col gap-1 sm:gap-1.5 shadow-xl">
            {/* Level & Linh Căn Badge + Wave Progress */}
            <div className="flex items-center justify-between gap-1.5 border-b border-slate-800 pb-1 mb-0.5">
              <span className="text-caption sm:text-caption font-serif font-black text-amber-300 tracking-wide truncate">
                {playerStats.name}
              </span>
              <span className="text-caption sm:text-caption font-mono px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold shrink-0 tabular-nums">
                Cấp {playerStats.level} · Đợt {waveNumber} ({waveKills}/{WAVE_TARGET})
              </span>
            </div>

            {/* HP Bar (Màu Đỏ) */}
            <div className="flex flex-col gap-0.5">
              <div className="flex justify-between text-caption sm:text-caption font-serif text-slate-300 font-bold leading-none tabular-nums">
                <span className={`flex items-center gap-1 transition-colors ${isHpLow ? "text-rose-400 font-black animate-pulse" : "text-rose-400"}`}>
                  <Heart className="w-2.5 h-2.5" /> HP
                  {isHpLow && (
                    <span className="text-caption px-1 py-0.2 rounded bg-rose-950/80 text-rose-300 border border-rose-500/60 font-mono font-bold uppercase">
                      Nguy
                    </span>
                  )}
                </span>
                <span className={`font-mono transition-colors ${isHpLow ? "text-rose-300 font-black" : "text-rose-300"}`}>
                  {pHP}/{totalMaxHp}
                </span>
              </div>
              <div
                className={`w-full h-2 sm:h-2.5 bg-slate-900 rounded-full border overflow-hidden relative transition-all duration-300 ${
                  isHpLow
                    ? "border-rose-500/80 animate-low-hp-container"
                    : "border-rose-900/50"
                }`}
              >
                <div
                  className={`h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-150 ${
                    isHpLow ? "animate-low-hp-bar" : ""
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, (pHP / totalMaxHp) * 100))}%` }}
                />
              </div>
            </div>

            {/* Hộ Thể Chân Khí (Qi Barrier Bar) */}
            {(qiBarrier > 0 || combatStance === "HUYEN_VU") && (
              <div className="flex flex-col gap-0.5">
                <div className="flex justify-between text-caption sm:text-caption font-serif text-teal-300 font-bold leading-none tabular-nums">
                  <span className="flex items-center gap-1">
                    <Shield className="w-2.5 h-2.5 text-teal-400" /> Chân Khí Hộ Thể
                  </span>
                  <span className="font-mono text-teal-200">{qiBarrier}/{maxQiBarrier}</span>
                </div>
                <div className="w-full h-1 sm:h-1.5 bg-slate-900 rounded-full border border-teal-900/60 overflow-hidden relative">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 to-cyan-300 transition-all duration-150"
                    style={{ width: `${Math.max(0, Math.min(100, (qiBarrier / maxQiBarrier) * 100))}%` }}
                  />
                </div>
              </div>
            )}

            {/* MP Bar (Màu Xanh Dương) */}
            <div className="flex flex-col gap-0.5">
              <div className="flex justify-between text-caption sm:text-caption font-serif text-slate-300 font-bold leading-none tabular-nums">
                <span className={`flex items-center gap-1 transition-colors ${isMpLow ? "text-cyan-400 font-black animate-pulse" : "text-cyan-400"}`}>
                  <Zap className="w-2.5 h-2.5" /> MP
                  {isMpLow && (
                    <span className="text-caption px-1 py-0.2 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/60 font-mono font-bold uppercase">
                      Cạn
                    </span>
                  )}
                </span>
                <span className={`font-mono transition-colors ${isMpLow ? "text-cyan-300 font-black" : "text-cyan-300"}`}>
                  {pMP}/{totalMaxMp}
                </span>
              </div>
              <div
                className={`w-full h-1.5 sm:h-2 bg-slate-900 rounded-full border overflow-hidden relative transition-all duration-300 ${
                  isMpLow
                    ? "border-cyan-500/80 animate-low-mp-container"
                    : "border-cyan-900/50"
                }`}
              >
                <div
                  className={`h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-150 ${
                    isMpLow ? "animate-low-mp-bar" : ""
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, (pMP / totalMaxMp) * 100))}%` }}
                />
              </div>
            </div>

            {/* Stamina Bar (Màu Vàng) */}
            <div className="flex flex-col gap-0.5">
              <div className="flex justify-between text-caption sm:text-caption font-serif text-slate-300 font-bold leading-none tabular-nums">
                <span className="text-amber-400 flex items-center gap-1"><Sparkles className="w-2.5 h-2.5" /> Thể Lực</span>
                <span className="font-mono text-amber-300">{stamina}/{maxStamina}</span>
              </div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full border border-amber-900/50 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-75"
                  style={{ width: `${Math.max(0, Math.min(100, (stamina / maxStamina) * 100))}%` }}
                />
              </div>
            </div>

            {/* EXP Bar (Màu Xanh Lá) */}
            <div className="flex flex-col gap-0.5">
              <div className="flex justify-between text-caption sm:text-caption font-serif text-slate-300 font-bold leading-none tabular-nums">
                <span className="text-emerald-400 flex items-center gap-1"><Award className="w-2.5 h-2.5" /> Kinh Nghiệm</span>
                <span className="font-mono text-emerald-300">{playerStats.exp}/{playerStats.maxExp}</span>
              </div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full border border-emerald-900/50 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-150"
                  style={{ width: `${Math.max(0, Math.min(100, (playerStats.exp / playerStats.maxExp) * 100))}%` }}
                />
              </div>
            </div>

            {/* Pet Synergy Compatibility Aura Badge */}
            {petSynergy.synergyType !== "NONE" && (
              <div className="hidden sm:flex items-center justify-between gap-1 text-caption font-mono pt-1 border-t border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" /> Linh Thú:
                </span>
                <span
                  className="font-bold px-1.5 py-0.2 rounded border shadow-sm truncate max-w-[110px]"
                  style={{ borderColor: petSynergy.synergyColor, color: petSynergy.synergyColor, backgroundColor: `${petSynergy.synergyColor}18` }}
                >
                  {petSynergy.synergyName}
                </span>
              </div>
            )}

            {/* Active Free Talents Badges */}
            {playerStats.selectedTalents && Object.keys(playerStats.selectedTalents).length > 0 && (
              <div className="hidden sm:flex items-center gap-1 pt-1 border-t border-slate-800/80 flex-wrap">
                <span className="text-caption font-mono text-amber-400 flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" /> Thiên Phú:
                </span>
                {Object.entries(playerStats.selectedTalents).map(([lvl, tId]) => {
                  const tObj = ALL_FREE_TALENTS.find(t => t.id === tId);
                  if (!tObj) return null;
                  return (
                    <span
                      key={lvl}
                      className="text-caption font-mono font-bold px-1 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center gap-0.5 cursor-default hover:bg-amber-500/25 transition-colors"
                      title={`Lv${lvl} - ${tObj.name}: ${tObj.description}`}
                    >
                      <span>{tObj.icon}</span>
                      <span className="truncate max-w-[60px]">{tObj.name}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Combat Buffs & Telemetry Strip */}
          <div className="flex flex-wrap gap-1 select-none">
            <button
              type="button"
              onClick={() => setShowMapSelectorModal(true)}
              className="px-2 py-0.5 rounded-md border border-sky-500/45 bg-slate-950/85 hover:bg-slate-900 text-sky-200 text-caption font-mono font-bold shadow cursor-pointer transition-colors whitespace-nowrap shrink-0"
              title={`${activeMap.name} (${activeMap.fieldMechanicTitle}): ${activeMap.fieldMechanicDesc}`}
            >
              {activeMap.icon} {activeMap.name} · {activeMap.auraSummary}
            </button>
            <button
              type="button"
              onClick={() => {
                const npc = getMapNpc(activeMap.id, playerStats.level || 1);
                if (npc) {
                  setStoryModalMode({ type: "MAP_NPC", npc, mapName: activeMap.name });
                }
              }}
              className="px-2 py-0.5 rounded-md border border-amber-500/45 bg-slate-950/85 hover:bg-slate-900 text-amber-200 text-caption font-mono font-bold shadow cursor-pointer transition-colors whitespace-nowrap shrink-0"
              title="Trò chuyện với NPC trấn giữ địa danh"
            >
              🗣️ NPC Bản Đồ
            </button>
            <button
              type="button"
              onClick={() => setShowElementalCodex(true)}
              className="px-2 py-0.5 rounded-md border border-cyan-500/45 bg-slate-950/85 hover:bg-slate-900 text-cyan-200 text-caption font-mono font-bold shadow cursor-pointer transition-colors whitespace-nowrap shrink-0"
              title="Mở Từ Điển Ngũ Hành & 5 Phản Ứng Nguyên Tố"
            >
              📖 Ngũ Hành
            </button>
            {!isAutoCombat && !isMeditating && (
              <span
                className="px-2 py-0.5 rounded-md border border-emerald-400/50 bg-emerald-950/85 text-emerald-200 text-caption font-mono font-bold shadow whitespace-nowrap shrink-0"
                title="Đánh Thủ Công nhận +25% tỷ lệ & phẩm chất Boss, gấp đôi Ấn Ký Yêu Vương"
              >
                ⚔️ Thủ Công (+25% Boss)
              </span>
            )}
            {!isMeditating && (
              <button
                type="button"
                disabled={bossSpawned}
                onClick={() => handleSummonBoss(activeMap.guardianBossId)}
                className={`px-2 py-0.5 rounded-md border text-caption font-mono font-bold shadow transition-colors whitespace-nowrap shrink-0 ${
                  bossSpawned
                    ? "border-slate-700 bg-slate-900/80 text-slate-500 cursor-not-allowed"
                    : "border-rose-500/50 bg-rose-950/85 hover:bg-rose-900 text-rose-200 cursor-pointer"
                }`}
                title="Triệu hồi Bá Chủ trấn thủ bản đồ hiện tại"
              >
                {bossSpawned ? "⚔️ Đang Đánh Boss" : "👹 Khiêu Chiến Bá Chủ"}
              </button>
            )}
            <span className={`px-2 py-0.5 rounded-md border text-caption font-mono font-bold shadow ${waveAura.badgeClass}`} title={`Thiên Thời Đợt ${waveNumber}: ${waveAura.shortDesc}`}>
              {waveAura.icon} {waveAura.name}: {waveAura.shortDesc}
            </span>
            <span className={`px-2 py-0.5 rounded-md border text-caption font-mono font-bold shadow ${STANCE_CONFIGS[combatStance].bg} ${STANCE_CONFIGS[combatStance].border} ${STANCE_CONFIGS[combatStance].text}`}>
              {STANCE_CONFIGS[combatStance].icon} {STANCE_CONFIGS[combatStance].name} (Q)
            </span>
            {daoStacks > 0 && (
              <span
                className={`px-2 py-0.5 rounded-md border text-caption font-mono font-bold shadow tabular-nums ${
                  daoStacks >= 5
                    ? "border-teal-300 bg-teal-950/90 text-teal-200 animate-pulse"
                    : "border-teal-500/40 bg-slate-950/85 text-teal-300"
                }`}
                title="Tích lũy từ Phản Ứng Ngũ Hành (+8% sát thương kỹ năng mỗi tầng). Đạt 5/5 tung kỹ năng để kích hoạt Ngũ Hành Cộng Minh!"
              >
                ☯️ Đạo Vận {daoStacks}/5 (+{daoStacks * 8}% Chiêu)
              </span>
            )}
            {shrineCritSec > 0 && (
              <span className="px-2 py-0.5 rounded-md border border-amber-400 bg-amber-950/90 text-amber-200 text-caption font-mono font-bold shadow tabular-nums">
                ⚔️ Kiếm Đàn +30% Bạo ({shrineCritSec}s)
              </span>
            )}
            {overdriveSec > 0 && (
              <span className="px-2 py-0.5 rounded-md border border-amber-300 bg-amber-950/90 text-amber-200 text-caption font-mono font-bold shadow tabular-nums">
                ⚡ BẠO PHÁT ({overdriveSec}s) +25% Công
              </span>
            )}
            {parryVisualState !== "NONE" && (
              <span className={`px-2 py-0.5 rounded-md border text-caption font-mono font-bold shadow ${
                parryVisualState === "PARRY"
                  ? "bg-amber-950/90 border-amber-400 text-amber-200"
                  : "bg-cyan-950/90 border-cyan-400 text-cyan-200"
              }`}>
                {parryVisualState === "PARRY" ? "⚡ PHẢN ĐÒN" : "🛡️ HỘ THỂ (-65% ST)"}
              </span>
            )}
              {isGuaranteedCritReady && (
                <span className="px-2 py-0.5 rounded-md border border-rose-400 bg-rose-950/90 text-rose-200 text-caption font-mono font-bold shadow">
                  🎯 ĐÒN KẾ CHẮC BẠO
                </span>
              )}
              {isAtkBuffActive && (
                <span className="px-2 py-0.5 rounded-md border border-amber-500/60 bg-amber-950/85 text-amber-300 text-caption font-mono font-bold tabular-nums">
                  📜 +30% CÔNG
                </span>
              )}
              {talentBonuses.immortalSoul && (
                <span className={`px-2 py-0.5 rounded-md border text-caption font-mono font-bold tabular-nums ${
                  immortalCdSec > 0
                    ? "border-slate-700 bg-slate-900/80 text-slate-400"
                    : "border-emerald-500/50 bg-emerald-950/80 text-emerald-300"
                }`}>
                  🕊️ {immortalCdSec > 0 ? `Bất Tử ${immortalCdSec}s` : "Bất Tử Sẵn Sàng"}
                </span>
              )}
              {achMultipliers.atkMultiplier > 1 && (
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-md border border-emerald-500/40 bg-slate-950/80 text-emerald-300 text-caption font-mono font-bold tabular-nums">
                  👑 +{((achMultipliers.atkMultiplier - 1) * 100).toFixed(0)}% Công Thành Tựu
                </span>
              )}
              {effectiveCdrPct > 0 && (
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-md border border-cyan-500/40 bg-slate-950/80 text-cyan-300 text-caption font-mono font-bold tabular-nums">
                  ⏱️ -{effectiveCdrPct}% Hồi Chiêu
                </span>
              )}
              {namedSetSummary.activeKeystones.map((ks) => (
                <span
                  key={ks.id}
                  className="px-2 py-0.5 rounded-md border border-amber-400/60 bg-amber-950/85 text-amber-200 text-caption font-mono font-bold shadow whitespace-nowrap shrink-0"
                  title={`${ks.setName} (6/6) — ${ks.desc}`}
                >
                  {ks.icon} {ks.name}
                </span>
              ))}
            </div>

          {/* Combo Counter & Untouched Hit Streak Stacked Cleanly Below Stat Card */}
          {(comboCount > 0 || untouchedHitStreak > 0) && (
            <div className="flex flex-col gap-1">
              {comboCount > 0 && (
                <div className="bg-slate-900/90 backdrop-blur-md border border-amber-500/30 px-2.5 py-1 rounded-lg flex items-center justify-between gap-2 font-sans select-none shadow-lg">
                  <div className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span className="text-caption font-serif text-amber-300 font-bold uppercase tracking-wider">Liên Kích</span>
                  </div>
                  <div className="flex items-baseline gap-1 tabular-nums">
                    <span className="text-base font-black text-amber-400 font-mono leading-none">{comboCount}</span>
                    <span className="text-caption text-emerald-400 font-mono font-bold">+{Math.round(comboCount * 5)}%</span>
                  </div>
                </div>
              )}

              {untouchedHitStreak > 0 && (
                <div className={`px-2.5 py-0.5 rounded-lg border backdrop-blur-md flex items-center justify-between gap-2 shadow-md transition-all duration-300 select-none ${
                  untouchedHitStreak >= 5
                    ? "bg-amber-950/80 border-amber-400 text-amber-300"
                    : "bg-slate-950/75 border-slate-700/60 text-slate-300"
                }`}>
                  <span className="text-caption font-serif font-bold">
                    {untouchedHitStreak >= 5 ? "⚡ BẠO PHÁ:" : "🎯 BẤT BẠI:"}
                  </span>
                  <span className="font-mono text-caption font-black text-amber-400 tabular-nums">
                    {untouchedHitStreak} TRẢM
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ================= GÓC TRÊN BÊN PHẢI: Unified Stack (Trận Đồ Toggle + Mini-map + Ngũ Hành Khí) ================= */}
        <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1.5 z-20 w-[124px] sm:w-[144px]">
          {!isMeditating && pHP > 0 && (
            <button
              onClick={() => {
                const nextVal = !showFloorDecal;
                setShowFloorDecal(nextVal);
                soundEffects.playClick();
                addFloatingText(
                  playerXRef.current + playerWidth / 2,
                  playerYRef.current - 35,
                  nextVal ? "✨ BẬT TRẬN ĐỒ SÀN!" : "⏸️ TẮT TRẬN ĐỒ SÀN!",
                  currentLinhCan.element === ElementType.KIM ? "#f59e0b" :
                  currentLinhCan.element === ElementType.MOC ? "#10b981" :
                  currentLinhCan.element === ElementType.THUY ? "#06b6d4" :
                  currentLinhCan.element === ElementType.HOA ? "#f43f5e" : "#f97316",
                  12
                );
              }}
              title="Nhấn để Bật/Tắt hiệu ứng Trận Đồ Sàn Chiến Đấu"
              className={`w-full px-2 py-1 rounded-md text-caption font-serif font-bold tracking-wide flex items-center justify-center gap-1 backdrop-blur-md transition-all border shadow-md cursor-pointer active:scale-95 ${
                showFloorDecal && isInCombat
                  ? "bg-amber-950/85 border-amber-400/80 text-amber-300"
                  : "bg-slate-900/85 border-slate-700/80 text-slate-300 hover:text-white"
              }`}
            >
              <span>
                {currentLinhCan.element === ElementType.KIM ? "🗡️" :
                 currentLinhCan.element === ElementType.MOC ? "🍃" :
                 currentLinhCan.element === ElementType.THUY ? "❄️" :
                 currentLinhCan.element === ElementType.HOA ? "🔥" : "🛡️"}
              </span>
              <span className="font-mono truncate">
                {showFloorDecal ? (isInCombat ? "TRẬN ĐỒ: BẬT" : "TRẬN ĐỒ: SẴN") : "TRẬN ĐỒ: TẮT"}
              </span>
            </button>
          )}

          {/* Mini-Map Canvas Box (Bán trong suốt) */}
          <div className="bg-slate-950/60 backdrop-blur-md border border-slate-800/60 rounded-lg p-1.5 shadow-xl w-full flex flex-col gap-1">
            <div className="flex items-center justify-between text-caption font-mono text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-0.5">
              <span>Bản Đồ Nhỏ</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </div>

            {/* Simulated Mini-map display */}
            <div className="w-full h-[46px] bg-slate-950/60 rounded border border-slate-800/50 relative overflow-hidden">
              <div className="absolute bottom-2 left-0 right-0 h-px bg-slate-700/60" />

              {/* Player Indicator */}
              <div
                className="absolute w-2 h-2 bg-cyan-400 rounded-full border border-white shadow shadow-cyan-400"
                style={{
                  left: `${Math.max(5, Math.min(90, (playerXRef.current / LOGICAL_WIDTH) * 100))}%`,
                  bottom: "10px"
                }}
              />

              {/* Enemy Indicators */}
              {enemiesRef.current.map((en, idx) => (
                <div
                  key={en.id || idx}
                  className={`absolute rounded-full ${en.isBoss ? "w-2.5 h-2.5 bg-rose-500 border border-amber-300" : "w-1.5 h-1.5 bg-rose-400"}`}
                  style={{
                    left: `${Math.max(5, Math.min(92, (en.x / LOGICAL_WIDTH) * 100))}%`,
                    bottom: en.isBoss ? "11px" : "10px"
                  }}
                />
              ))}

              {/* Ground Drops Indicators */}
              {groundItemsRef.current.map((drop, idx) => (
                <div
                  key={`${drop.id || "drop"}_${idx}`}
                  className="absolute w-1 h-1 bg-amber-400 rounded-full shadow shadow-amber-400"
                  style={{
                    left: `${Math.max(5, Math.min(92, (drop.x / LOGICAL_WIDTH) * 100))}%`,
                    bottom: "8px"
                  }}
                />
              ))}
            </div>

            {/* Location Selector Chips & Full Map Modal Trigger */}
            <div className="flex flex-col gap-1 pt-0.5 border-t border-slate-800/60">
              <div className="flex items-center gap-0.5 overflow-x-auto scrollbar-none py-0.5">
                {CULTIVATION_MAPS.map((loc) => {
                  const isActive = (isMeditating ? "MEDITATION" : currentLocationId) === loc.id;
                  return (
                    <button
                      key={loc.id}
                      onClick={() => handleSelectLocation(loc.id)}
                      className={`text-caption px-1 py-0.5 rounded transition cursor-pointer shrink-0 flex items-center gap-0.5 ${
                        isActive
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                      }`}
                      title={`${loc.name} (Cấp ${loc.recommendedLevel}+) — ${loc.auraSummary}`}
                    >
                      <span>{loc.icon}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setShowMapSelectorModal(true)}
                className="w-full py-1 px-1.5 rounded bg-slate-900/90 hover:bg-slate-800 border border-amber-500/35 text-caption font-mono font-bold text-amber-300 transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
              >
                <span>🗺️</span>
                <span>Bản Đồ ({CULTIVATION_MAPS.length} Vùng)</span>
              </button>
            </div>
          </div>

          {/* Battle Resonance 5-Elements Dynamic Charging Bars HUD */}
          {!isMeditating && pHP > 0 && (
            <div className="hidden sm:flex bg-slate-950/60 backdrop-blur-md border border-slate-800/60 rounded-xl p-1.5 flex-col gap-0.5 shadow-xl w-full select-none">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-0.5">
                <span className="text-caption font-serif font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" /> Ngũ Hành Khí
                </span>
                <span className="text-caption font-mono text-slate-400 font-bold">NẠP</span>
              </div>

              <div className="flex flex-col gap-0.5 mt-0.5">
                {[
                  { el: ElementType.KIM, name: "Kim", icon: "⚡", barClass: "from-amber-400 to-yellow-200", borderClass: "border-amber-500/30", textClass: "text-amber-300" },
                  { el: ElementType.MOC, name: "Mộc", icon: "🌿", barClass: "from-emerald-500 to-emerald-300", borderClass: "border-emerald-500/30", textClass: "text-emerald-300" },
                  { el: ElementType.THUY, name: "Thủy", icon: "💧", barClass: "from-cyan-500 to-sky-300", borderClass: "border-cyan-500/30", textClass: "text-cyan-300" },
                  { el: ElementType.HOA, name: "Hỏa", icon: "🔥", barClass: "from-rose-500 to-rose-300", borderClass: "border-rose-500/30", textClass: "text-rose-300" },
                  { el: ElementType.THO, name: "Thổ", icon: "⛰️", barClass: "from-orange-500 to-amber-400", borderClass: "border-orange-500/30", textClass: "text-orange-300" },
                ].map(({ el, name, icon, barClass, borderClass, textClass }) => {
                  const charge = elementCharges[el] || 0;
                  const isMax = charge >= 100;
                  const isPlayerElement = currentLinhCan.element === el;

                  return (
                    <div key={el} className="flex flex-col gap-0.5">
                      <div className="flex justify-between items-center text-caption font-mono leading-none tabular-nums">
                        <span className={`flex items-center gap-0.5 font-bold ${textClass}`}>
                          <span>{icon}</span> {name} {isPlayerElement && <span className="text-caption px-0.5 rounded bg-white/10 text-white">MỆNH</span>}
                        </span>
                        <span className={`font-bold ${isMax ? "text-amber-300" : "text-slate-400"}`}>
                          {charge}%
                        </span>
                      </div>
                      <div className={`w-full h-1 bg-slate-900 rounded-full border ${borderClass} overflow-hidden relative`}>
                        <div
                          className={`h-full bg-gradient-to-r ${barClass} transition-all duration-200`}
                          style={{ width: `${Math.min(100, charge)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Boss HP Bar Overlay */}
        {bossSpawned && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md border border-rose-500/40 px-3 py-1.5 rounded-lg flex items-center gap-2 select-none shadow-xl shadow-rose-500/10 min-w-[200px] sm:min-w-[240px] max-w-[calc(100%-2rem)] z-20">
            <span className="text-caption font-serif text-rose-400 uppercase tracking-widest font-bold shrink-0">👹 Yêu Vương:</span>
            <div className="flex-1 h-3 bg-slate-950 rounded-full border border-rose-500/30 overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-100"
                style={{ width: `${Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100))}%` }}
              />
              <span className="absolute inset-0 text-center text-caption font-mono text-white leading-normal font-bold tabular-nums">
                {bossHp}/{bossMaxHp}
              </span>
            </div>
          </div>
        )}

        {/* Meditation Overlay */}
        {isMeditating && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 select-none animate-fade-in z-30">
            <Sparkles className="w-10 h-10 text-emerald-400 mb-3 animate-spin" />
            <h3 className="text-lg font-serif text-emerald-300 font-bold uppercase tracking-widest">Đang Nhập Định Thiền Tự</h3>
            <p className="text-xs text-slate-400 mt-2 max-w-sm font-serif">
              Tâm vô tạp niệm, linh lực lưu thông. Nhân vật đang tĩnh tọa hấp thụ Linh Khí đất trời và tích cực hồi phục HP/MP.
            </p>
          </div>
        )}

        {/* Death overlay revive button */}
        {pHP <= 0 && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 select-none animate-fade-in z-30">
            <AlertCircle className="w-12 h-12 text-rose-500 mb-3 animate-bounce" />
            <h3 className="text-xl font-serif text-rose-300 font-bold uppercase tracking-widest">Hồn Phi Phách Tán</h3>
            <p className="text-xs text-slate-400 mt-2 max-w-sm text-center font-mono">
              Tu vi đình trệ, tổn thương nguyên thần. Hãy nhập định để trị thương hồi sinh.
            </p>
            <button
              onClick={handleReviveAndRecover}
              className="mt-5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-serif font-black px-6 py-2.5 rounded-lg border border-emerald-400/30 transition shadow-lg shadow-emerald-500/10 cursor-pointer active:scale-95"
            >
              HỒI PHỤC TIÊN THỂ (HỒI SINH)
            </button>
          </div>
        )}

        {/* Boss Defeated Loot Transient Popup Overlay */}
        {bossLootPopup && (
          <div
            className="absolute inset-0 bg-slate-950/85 backdrop-blur-md z-40 flex flex-col items-center justify-center p-3 animate-fade-in select-none"
            onClick={() => setBossLootPopup(null)}
          >
            <div
              className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-500/50 rounded-xl p-4 max-w-sm w-full shadow-2xl shadow-amber-500/20 relative animate-scale-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500/20 border border-amber-400 text-amber-300 text-caption font-serif font-black px-3 py-0.5 rounded-full uppercase tracking-widest flex items-center gap-1.5 shadow-lg shadow-amber-500/30 whitespace-nowrap">
                <Sparkles className="w-3 h-3 text-amber-400 animate-spin" />
                Trảm Diệt Yêu Vương!
              </div>

              <button
                onClick={() => setBossLootPopup(null)}
                className="absolute top-2 right-2 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800/60 hover:bg-slate-700 transition cursor-pointer"
                title="Đóng"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div className="text-center mt-2 mb-3">
                <h3 className="text-sm font-serif font-black text-amber-300 uppercase tracking-wide flex items-center justify-center gap-1.5">
                  <span>🏆</span> {bossLootPopup.bossName}
                </h3>
                <p className="text-caption text-slate-400 font-serif mt-0.5">
                  Chiến lợi phẩm đã được tự động cất vào túi đồ!
                </p>
              </div>

              <div className="grid grid-cols-4 gap-1.5 mb-2.5">
                <div className="bg-slate-950/80 border border-amber-500/30 rounded p-1.5 text-center flex flex-col items-center justify-center">
                  <Coins className="w-3.5 h-3.5 text-amber-400 mb-0.5" />
                  <span className="text-caption text-slate-400 font-serif leading-none">Vàng</span>
                  <span className="text-xs font-mono font-bold text-amber-300">+{bossLootPopup.gold}</span>
                </div>

                <div className="bg-slate-950/80 border border-amber-500/30 rounded p-1.5 text-center flex flex-col items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 mb-0.5" />
                  <span className="text-caption text-slate-400 font-serif leading-none">Linh Khí</span>
                  <span className="text-xs font-mono font-bold text-amber-300">+{bossLootPopup.exp}</span>
                </div>

                <div className="bg-slate-950/80 border border-cyan-500/30 rounded p-1.5 text-center flex flex-col items-center justify-center">
                  <span className="text-xs leading-none mb-0.5">💎</span>
                  <span className="text-caption text-slate-400 font-serif leading-none">Đá Cường Hóa</span>
                  <span className="text-xs font-mono font-bold text-cyan-300">+{bossLootPopup.stones}</span>
                </div>

                <div className="bg-slate-950/80 border border-emerald-500/30 rounded p-1.5 text-center flex flex-col items-center justify-center">
                  <span className="text-xs leading-none mb-0.5">🌿</span>
                  <span className="text-caption text-slate-400 font-serif leading-none">Linh Dược</span>
                  <span className="text-xs font-mono font-bold text-emerald-300">+{bossLootPopup.herbs}</span>
                </div>
              </div>

              <button
                onClick={() => setBossLootPopup(null)}
                className="w-full mt-2 bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 text-xs font-serif font-black py-1.5 rounded transition cursor-pointer uppercase"
              >
                NHẬN CHIẾN LỢI PHẨM
              </button>
            </div>
          </div>
        )}

        {/* Shortcut Modals Dialog (Túi đồ, Kỹ năng, Nhiệm vụ, Cài đặt...) */}
        <Modal
          isOpen={Boolean(activePopupModal)}
          onClose={() => setActivePopupModal(null)}
          title={
            activePopupModal === "INVENTORY"
              ? `Túi Đồ Trang Bị (${inventory.length}/36)`
              : activePopupModal === "SKILLS"
              ? "Kỹ Năng & Thần Thông"
              : activePopupModal === "QUESTS"
              ? "Nhiệm Vụ Tu Tiên"
              : activePopupModal === "MAP"
              ? "Bản Đồ & Phó Bản"
              : activePopupModal === "SETTINGS"
              ? "Cài Đặt Âm Thanh & Hệ Thống"
              : "Rời Khỏi Trận Pháp"
          }
          maxWidthClass="max-w-md"
        >
          <div className="text-slate-200">

              {activePopupModal === "INVENTORY" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pr-6">
                    <h3 className="text-sm font-serif font-bold text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                      <Backpack className="w-4 h-4 text-amber-400" /> TÚI ĐỒ TRANG BỊ ({inventory.length}/36)
                    </h3>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 max-h-48 overflow-y-auto flex flex-col gap-1.5">
                    {inventory.length > 0 ? (
                      inventory.slice(0, 12).map((item, i) => (
                        <div key={`${item.id || "inv"}_${i}`} className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center gap-2">
                          <span className="text-xl">{item.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-slate-200 truncate">{item.name}</div>
                            <div className="text-caption text-slate-400 font-mono">{getSlotLabel(item.slot)} • Công +{item.atk} Thủ +{item.def}</div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 text-center py-4 italic">Túi đồ rỗng</p>
                    )}
                  </div>
                  {onNavigateToTab && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          setActivePopupModal(null);
                          onNavigateToTab("INVENTORY");
                        }}
                        className="py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-serif font-black transition cursor-pointer"
                      >
                        Mở Toàn Bộ Túi Đồ
                      </button>
                      <button
                        onClick={() => {
                          setActivePopupModal(null);
                          onNavigateToTab("ENHANCE");
                        }}
                        className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 text-xs font-serif font-bold transition cursor-pointer"
                      >
                        Cường Hóa & Tẩy Luyện
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activePopupModal === "SKILLS" && (() => {
                const equippedThong = CONG_PHAP_ACTIVE_SKILLS.find((s) => s.id === playerStats.equippedActiveSkillId);
                return (
                  <div className="space-y-3">
                    <h3 className="text-sm font-serif font-bold text-cyan-300 uppercase tracking-wide flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-cyan-400" /> KỸ NĂNG & THẦN THÔNG
                    </h3>
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex flex-col gap-2">
                      <div className="p-2 rounded bg-slate-900 border border-cyan-500/30 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-cyan-300 truncate">Chiêu 1 (K): {currentLinhCan.startingSkill.name}</div>
                          <div className="text-caption text-slate-400 truncate">{currentLinhCan.startingSkill.description}</div>
                        </div>
                        <span className="text-caption font-mono text-slate-300 shrink-0 tabular-nums">
                          MP: {currentLinhCan.startingSkill.mpCost} • CD: {currentLinhCan.startingSkill.cooldown}s
                        </span>
                      </div>
                      <div className="p-2 rounded bg-slate-900 border border-rose-500/30 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-rose-300 truncate">
                            Tuyệt Kỹ (L): {currentLinhCan.ultimateSkill.name} {playerStats.level < 10 && "(Mở Lv.10)"}
                          </div>
                          <div className="text-caption text-slate-400 truncate">{currentLinhCan.ultimateSkill.description}</div>
                        </div>
                        <span className="text-caption font-mono text-slate-300 shrink-0 tabular-nums">
                          MP: {currentLinhCan.ultimateSkill.mpCost} • CD: {currentLinhCan.ultimateSkill.cooldown}s
                        </span>
                      </div>
                      <div className="p-2 rounded bg-slate-900 border border-amber-500/30 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-amber-300 truncate">
                            Thần Thông (I): {equippedThong ? `${equippedThong.icon} ${equippedThong.name}` : "Chưa trang bị"}
                          </div>
                          <div className="text-caption text-slate-400 truncate">
                            {equippedThong ? equippedThong.description : "Lĩnh ngộ thêm Thần Thông trong Thiền Định / Tàng Kinh Các"}
                          </div>
                        </div>
                        {equippedThong && (
                          <span className="text-caption font-mono text-slate-300 shrink-0 tabular-nums">
                            MP: {equippedThong.mpCost} • CD: {equippedThong.cooldown}s
                          </span>
                        )}
                      </div>
                    </div>
                    {onNavigateToTab && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => {
                            setActivePopupModal(null);
                            onNavigateToTab("MEDITATION");
                          }}
                          className="py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-serif font-bold transition cursor-pointer"
                        >
                          Thiền Định & Thần Thông
                        </button>
                        <button
                          onClick={() => {
                            setActivePopupModal(null);
                            onNavigateToTab("LIBRARY");
                          }}
                          className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-amber-500/40 text-amber-300 text-xs font-serif font-bold transition cursor-pointer"
                        >
                          Tàng Kinh Các
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {activePopupModal === "QUESTS" && (
                <div className="space-y-3">
                  <h3 className="text-sm font-serif font-bold text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-emerald-400" /> NHIỆM VỤ TU TIÊN
                  </h3>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 max-h-48 overflow-y-auto flex flex-col gap-2">
                    {(quests && quests.length > 0 ? quests.slice(0, 4) : []).map((q) => (
                      <div key={q.id} className="p-2 rounded bg-slate-900 border border-emerald-500/30 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-emerald-300 truncate">{q.title}</div>
                          <div className="text-caption text-slate-400 font-mono">
                            Tiến độ: {q.currentCount}/{q.targetCount} • +{q.rewardGold} Vàng
                          </div>
                        </div>
                        <span
                          className={`text-caption font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            q.status === "COMPLETED"
                              ? "bg-emerald-500 text-slate-950"
                              : q.status === "CLAIMED"
                              ? "bg-slate-800 text-slate-500"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {q.status === "COMPLETED" ? "Nhận" : q.status === "CLAIMED" ? "Xong" : "Đang làm"}
                        </span>
                      </div>
                    ))}
                    {(!quests || quests.length === 0) && (
                      <div className="p-2 rounded bg-slate-900 border border-emerald-500/30">
                        <div className="text-xs font-bold text-emerald-300">Trảm diệt Yêu Thú Vân Nam</div>
                        <div className="text-caption text-slate-400 mt-1">Tiêu diệt quái để tích lũy EXP & Vàng</div>
                      </div>
                    )}
                  </div>
                  {onNavigateToTab && (
                    <button
                      onClick={() => {
                        setActivePopupModal(null);
                        onNavigateToTab("QUESTS");
                      }}
                      className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-serif font-black transition cursor-pointer"
                    >
                      Mở Toàn Bộ Bảng Nhiệm Vụ
                    </button>
                  )}
                </div>
              )}

              {activePopupModal === "MAP" && (
                <div className="space-y-3">
                  <h3 className="text-sm font-serif font-bold text-rose-300 uppercase tracking-wide flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-rose-400" /> BẢN ĐỒ &amp; PHÓ BẢN
                  </h3>
                  <p className="text-xs text-slate-300 font-serif">
                    Khu vực hiện tại: <span className="text-amber-300 font-bold">{activeMap.icon} {activeMap.name}</span> · {activeMap.auraSummary}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePopupModal(null);
                      setShowMapSelectorModal(true);
                    }}
                    className="w-full py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-serif font-black transition cursor-pointer"
                  >
                    🗺️ Chọn Map Luyện Công ({CULTIVATION_MAPS.length} Địa Danh)
                  </button>
                  {onNavigateToGameState && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          setActivePopupModal(null);
                          onNavigateToGameState("WORLD_MAP");
                        }}
                        className="py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-serif font-bold transition cursor-pointer"
                      >
                        Bản Đồ Thế Giới
                      </button>
                      <button
                        onClick={() => {
                          setActivePopupModal(null);
                          onNavigateToGameState("BOSS_RUSH");
                        }}
                        className="py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-serif font-bold transition cursor-pointer"
                      >
                        Boss Rush Vượt Ải
                      </button>
                      <button
                        onClick={() => {
                          setActivePopupModal(null);
                          onNavigateToGameState("DUNGEON");
                        }}
                        className="py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-serif font-bold transition cursor-pointer"
                      >
                        Bí Cảnh 5 Tầng
                      </button>
                      <button
                        onClick={() => {
                          setActivePopupModal(null);
                          onNavigateToGameState("PRACTICE_DUMMY");
                        }}
                        className="py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-serif font-black transition cursor-pointer"
                      >
                        Đo DPS Mộc Nhân
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activePopupModal === "SETTINGS" && (
                <div className="space-y-3">
                  <h3 className="text-sm font-serif font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                    <Settings className="w-4 h-4 text-slate-400" /> CÀI ĐẶT ÂM THANH & HỆ THỐNG
                  </h3>
                  <div className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-xs font-serif text-slate-300">Âm Thanh & Nhạc Nền Toàn Game</span>
                    <button
                      onClick={handleToggleCanvasSound}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-amber-300 hover:bg-slate-700 transition cursor-pointer flex items-center gap-1.5 text-xs font-mono"
                    >
                      {soundEnabled ? (
                        <>
                          <Volume2 className="w-4 h-4 text-emerald-400" /> Đang Bật
                        </>
                      ) : (
                        <>
                          <VolumeX className="w-4 h-4 text-rose-400" /> Đang Tắt
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {activePopupModal === "EXIT" && (
                <div className="text-center space-y-3">
                  <h3 className="text-sm font-serif font-bold text-rose-400 uppercase tracking-wide">
                    RỜI KHỎI TRẬN PHÁP
                  </h3>
                  <p className="text-xs text-slate-400 font-serif">Chọn điểm dừng chân tiếp theo cho hành trình tu tiên của đạo hữu:</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setActivePopupModal(null);
                        onNavigateToGameState?.("MONPHAI");
                      }}
                      className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-serif font-black py-2 rounded-lg transition cursor-pointer"
                    >
                      Về Môn Phái
                    </button>
                    <button
                      onClick={() => {
                        setActivePopupModal(null);
                        onNavigateToTab?.("MEDITATION");
                      }}
                      className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 text-xs font-serif font-bold py-2 rounded-lg transition cursor-pointer"
                    >
                      Vào Thiền Định
                    </button>
                  </div>
                </div>
              )}
          </div>
        </Modal>

        {/* ================= GÓC DƯỚI BÊN TRÁI: Pointer-Event Virtual Joystick ================= */}
        {showTouchControls && (
          <div
            data-tutorial-target="combat-move"
            onPointerDown={handleJoystickPointerDown}
            onPointerMove={handleJoystickPointerMove}
            onPointerUp={handleJoystickPointerUpOrCancel}
            onPointerCancel={handleJoystickPointerUpOrCancel}
            role="slider"
            aria-label="Cần điều khiển di chuyển"
            aria-valuemin={-1}
            aria-valuemax={1}
            aria-valuenow={movementDir}
            style={{
              transform: `translate3d(${uiSettings.touchOffsets.joystick?.x || 0}px, ${uiSettings.touchOffsets.joystick?.y || 0}px, 0) scale(${uiSettings.touchControlScale})`,
            }}
            className={`absolute bottom-5 left-3 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-slate-900/50 backdrop-blur-sm border-2 ${
              touchLayoutEditMode
                ? "border-amber-300 ring-2 ring-amber-400/50 cursor-grab active:cursor-grabbing"
                : joystickActive
                ? "border-amber-400 cursor-pointer"
                : "border-amber-500/30 cursor-pointer"
            } flex items-center justify-center touch-none z-20 shadow-2xl`}
          >
            <div
              style={{
                transform: `translate3d(${joystickDelta.x}px, ${joystickDelta.y}px, 0)`,
              }}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-amber-400/90 to-amber-600/90 shadow-md flex items-center justify-center pointer-events-none transition-transform duration-75"
            >
              <Compass className="w-5 h-5 text-slate-950" />
            </div>
            <span className="absolute -bottom-5 text-caption font-mono text-slate-300 font-bold tracking-wide pointer-events-none whitespace-nowrap">
              {touchLayoutEditMode ? "KÉO VỊ TRÍ" : "DI CHUYỂN"}
            </span>
          </div>
        )}

        {/* Breakthrough Particle Burst Overlay */}
        {breakthroughBurst && (
          <BreakthroughParticleBurstOverlay
            active={breakthroughBurst.active}
            oldLevel={breakthroughBurst.oldLevel}
            newLevel={breakthroughBurst.newLevel}
            element={breakthroughBurst.element}
            onClose={() => setBreakthroughBurst(null)}
          />
        )}

        {/* Auto Combat Configuration Modal */}
        <AutoCombatConfigModal
          isOpen={showAutoConfigModal}
          onClose={() => setShowAutoConfigModal(false)}
          onToggleActive={(active) => {
            setIsAutoCombat(active);
            isAutoCombatRef.current = active;
          }}
        />

        {/* Zen Battery-Saving AFK Mode Overlay */}
        <ZenAfkOverlay
          isOpen={showZenAfk}
          onClose={() => setShowZenAfk(false)}
          pHP={pHP}
          maxHP={totalMaxHp}
          pMP={pMP}
          maxMP={totalMaxMp}
          isAutoCombat={isAutoCombat}
          onToggleAutoCombat={toggleAutoCombat}
          slainCount={sessionKillsRef.current}
          sessionExpGained={sessionExpRef.current}
          sessionGoldGained={sessionGoldRef.current}
        />

        {/* First-Time Elemental Reaction Discovery Banner */}
        {reactionToast && (
          <div className="absolute bottom-20 right-3 z-30 max-w-xs bg-slate-950/95 border border-cyan-400/60 rounded-xl p-3 shadow-2xl space-y-1.5 animate-fade-in">
            <div className="flex items-center justify-between gap-2">
              <span className="text-caption font-serif font-bold text-cyan-300">✨ {reactionToast.title}</span>
              <button
                type="button"
                onClick={() => setReactionToast(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Đóng thông báo phản ứng"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-caption text-slate-300 leading-snug">{reactionToast.desc}</p>
            <button
              type="button"
              onClick={() => {
                setReactionToast(null);
                setShowElementalCodex(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-caption font-bold cursor-pointer"
            >
              Mở Từ Điển Ngũ Hành
            </button>
          </div>
        )}

        {/* Cultivation Map Selector Modal */}
        <CultivationMapSelectorModal
          isOpen={showMapSelectorModal}
          onClose={() => setShowMapSelectorModal(false)}
          currentLocationId={isMeditating ? "MEDITATION" : currentLocationId}
          playerLevel={playerStats.level || 1}
          bossSpawned={bossSpawned}
          onSelectLocation={handleSelectLocation}
          onSummonMapBoss={handleSummonMapBoss}
        />

        {/* Story / Map NPC / Boss Dialogue Modal */}
        <StoryDialogueModal
          isOpen={Boolean(storyModalMode)}
          onClose={() => setStoryModalMode(null)}
          mode={storyModalMode}
          daoTam={storyDaoTam}
          onSelectChoice={(choice: StoryChoice, currentNodeId?: string) => {
            if (choice.daoTamDelta) playerStoryState.addDaoTam(choice.daoTamDelta);
            if (choice.setFlags?.length) playerStoryState.setFlags(choice.setFlags);
            if (choice.rewards) {
              onAddRewards(
                choice.rewards.exp || 0,
                choice.rewards.gold || 0,
                choice.rewards.stones || 0,
                choice.rewards.herbs || 0,
                []
              );
            }
            if (currentNodeId && choice.nextNodeId !== undefined) {
              playerStoryState.completeStoryNode(currentNodeId, choice.nextNodeId);
            }
            setStoryModalMode(null);
          }}
        />

        {/* Elemental Codex Modal */}
        <ElementalCodexModal
          isOpen={showElementalCodex}
          onClose={() => setShowElementalCodex(false)}
        />
      </div>

      {/* ================= DOCKED COMBAT CONTROL BAR (Zero Overlap on Mobile & Desktop) ================= */}
      <div className="w-full bg-slate-950/95 border-t border-amber-500/20 px-2.5 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left/Top Strip: Consumables, Mount, Auto Combat & Seclusion */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Slot 1: HP Pill */}
          <button
            type="button"
            data-tutorial-target="combat-hp-pill"
            onClick={handleUseHpPill}
            aria-label={`Dùng đan hồi máu HP (còn ${hpPillCount})`}
            className={`min-h-[44px] min-w-[48px] px-2 rounded-lg bg-slate-900/90 border ${
              isHpLow && hpPillCount > 0
                ? "border-rose-400 bg-rose-950/50 shadow-lg shadow-rose-500/20"
                : "border-rose-500/40 hover:border-rose-400"
            } flex flex-col items-center justify-center relative active:scale-95 transition cursor-pointer`}
            title="Đan Dược HP (Hồi 35% Máu) - Phím 1"
          >
            <span className="text-sm leading-none">💊</span>
            <span className="text-caption font-mono text-rose-300 font-bold mt-0.5 tabular-nums">HP x{hpPillCount}</span>
            <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-caption font-mono text-white font-bold w-4 h-4 rounded-full flex items-center justify-center">1</span>
          </button>

          {/* Slot 2: MP Pill */}
          <button
            type="button"
            onClick={handleUseMpPill}
            aria-label={`Dùng đan hồi mana MP (còn ${mpPillCount})`}
            className={`min-h-[44px] min-w-[48px] px-2 rounded-lg bg-slate-900/90 border ${
              isMpLow && mpPillCount > 0
                ? "border-cyan-400 bg-cyan-950/50 shadow-lg shadow-cyan-500/20"
                : "border-cyan-500/40 hover:border-cyan-400"
            } flex flex-col items-center justify-center relative active:scale-95 transition cursor-pointer`}
            title="Đan Dược MP (Hồi 50% Mana) - Phím 2"
          >
            <span className="text-sm leading-none">🧪</span>
            <span className="text-caption font-mono text-cyan-300 font-bold mt-0.5 tabular-nums">MP x{mpPillCount}</span>
            <span className="absolute -top-1.5 -right-1.5 bg-cyan-600 text-caption font-mono text-white font-bold w-4 h-4 rounded-full flex items-center justify-center">2</span>
          </button>

          {/* Slot 3: Buff Talisman */}
          <button
            type="button"
            onClick={handleUseBuffTalisman}
            aria-label={`Dùng phù tăng công (còn ${buffTalismanCount})`}
            className={`min-h-[44px] min-w-[52px] px-2 rounded-lg bg-slate-900/90 border ${isAtkBuffActive ? "border-amber-400 bg-amber-950/40" : "border-amber-500/40"} hover:border-amber-400 flex flex-col items-center justify-center relative active:scale-95 transition cursor-pointer`}
            title="Phù Lục Tăng Công (+30% Sát Thương 10s) - Phím 3"
          >
            <span className="text-sm leading-none">📜</span>
            <span className="text-caption font-mono text-amber-300 font-bold mt-0.5 tabular-nums">{isAtkBuffActive ? `${Math.ceil(buffAtkTimerRef.current / 60)}s` : `BUFF x${buffTalismanCount}`}</span>
            <span className="absolute -top-1.5 -right-1.5 bg-amber-600 text-caption font-mono text-white font-bold w-4 h-4 rounded-full flex items-center justify-center">3</span>
          </button>

          {/* Slot 4: Mount / Dismount */}
          <button
            type="button"
            onClick={handleToggleMount}
            aria-label={isMounted ? "Xuống ngựa" : "Lên ngựa"}
            className={`min-h-[44px] min-w-[44px] px-2 rounded-lg bg-slate-900/90 border ${
              isMounted
                ? "border-amber-400 bg-amber-950/50 shadow-lg shadow-amber-500/20 text-amber-300"
                : "border-slate-700 hover:border-amber-400/60 text-slate-300"
            } flex flex-col items-center justify-center relative active:scale-95 transition cursor-pointer`}
            title={`Cưỡi Ngựa / Xuống Ngựa (${mountName}) - Phím M (+60% Tốc Độ)`}
          >
            <span className="text-sm leading-none">🐎</span>
            <span className="text-caption font-mono font-bold mt-0.5">{isMounted ? "CƯỠI" : "LÊN"}</span>
            <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-caption font-mono text-slate-950 font-black w-4 h-4 rounded-full flex items-center justify-center">M</span>
          </button>

          {/* Slot 5: Auto Combat Toggle, Config & Seclusion */}
          <button
            type="button"
            onClick={toggleAutoCombat}
            aria-label={isAutoCombat ? "Tắt tự động đánh" : "Bật tự động đánh"}
            className={`min-h-[44px] px-2.5 rounded-lg border flex items-center gap-1.5 transition cursor-pointer select-none active:scale-95 ${
              isAutoCombat
                ? "bg-amber-950/75 border-amber-400 text-amber-300 shadow-lg shadow-amber-500/20 font-black"
                : "bg-slate-900/90 border-slate-700 hover:border-amber-500/50 text-slate-300 font-bold"
            }`}
            title="Bật/Tắt Tự Động Chiến Đấu (Phím T)"
          >
            <Bot className={`w-4 h-4 ${isAutoCombat ? "animate-spin text-amber-300" : ""}`} />
            <span className="text-caption font-mono uppercase tracking-wider">{isAutoCombat ? "AUTO ON" : "AUTO"}</span>
            <span className="hidden sm:inline-block px-1 py-0.2 rounded text-caption font-mono bg-slate-950 border border-slate-700 text-slate-300">T</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAutoConfigModal(true)}
            aria-label="Cài đặt tự động đánh"
            className="min-w-[44px] min-h-[44px] rounded-lg bg-slate-900/90 border border-slate-700 hover:border-amber-400 text-slate-300 hover:text-amber-300 flex items-center justify-center transition cursor-pointer active:scale-95"
            title="Cài Đặt Quy Tắc Auto & Treo Máy"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setShowZenAfk(true);
              if (!isAutoCombatRef.current) {
                toggleAutoCombat();
              }
              soundEffects.playLevelUp();
            }}
            aria-label="Bật chế độ bế quan tiết kiệm pin"
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-lg border border-purple-500/50 bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 hover:border-purple-400 text-purple-200 transition flex items-center justify-center gap-1.5 shadow-md shadow-purple-950/40 active:scale-95 cursor-pointer"
            title="Chế Độ Bế Quan Tiết Kiệm Pin (Phím B)"
          >
            <span>💤</span>
            <span className="hidden sm:inline text-caption uppercase tracking-wider font-mono font-bold">BẾ QUAN</span>
          </button>
        </div>

        {/* Right/Bottom Strip: Quick Action Skill Bar */}
        <div
          onPointerDown={touchLayoutEditMode ? (e) => beginLayoutDrag("actions", e) : undefined}
          onPointerMove={touchLayoutEditMode ? (e) => moveLayoutDrag("actions", e) : undefined}
          onPointerUp={touchLayoutEditMode ? (e) => endLayoutDrag("actions", e) : undefined}
          onPointerCancel={touchLayoutEditMode ? (e) => endLayoutDrag("actions", e) : undefined}
          style={{
            transform: `translate3d(${uiSettings.touchOffsets.actions?.x || 0}px, ${uiSettings.touchOffsets.actions?.y || 0}px, 0) scale(${uiSettings.touchControlScale})`,
            transformOrigin: "right center",
          }}
          className={`flex items-center justify-end ml-auto ${
            touchLayoutEditMode ? "ring-2 ring-amber-400 rounded-2xl p-1 cursor-grab active:cursor-grabbing" : ""
          }`}
        >
          <QuickActionSkillBar
            currentLinhCan={currentLinhCan}
            playerStats={playerStats}
            skill1CD={skill1CD}
            skill2CD={skill2CD}
            skill3CD={skill3CD}
            dashCD={dashCD}
            parryCD={parryCD}
            parryActive={parryVisualState !== "NONE"}
            overdriveCharge={elementCharges[currentLinhCan.element] || 0}
            overdriveSec={overdriveSec}
            comboCount={comboCount}
            pHP={pHP}
            pMP={pMP}
            isMeditating={isMeditating}
            onSkill1={handleSkill1Action}
            onSkill2={handleSkill2Action}
            onSkill3={handleSkill3Action}
            onDash={handleDashAction}
            onParry={handleParryAction}
            onOverdrive={handleOverdriveAction}
            onComboFinisher={handleComboFinisherAction}
            onAttack={handleAttackAction}
          />
        </div>
      </div>

      {/* ================= TACTICAL COMBAT TELEMETRY DOCK (3 Tabs: Mục Tiêu & Tâm Pháp | Phản Ứng Ngũ Hành | Nhật Ký Trận) ================= */}
      <div className="w-full bg-slate-950/95 border-t border-slate-800/80 px-2.5 sm:px-4 py-2.5 flex flex-col gap-2">
        {/* Dock Tab Bar + Live Metrics */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveTacticalTab("TARGET")}
              className={`px-2.5 py-1 rounded-lg text-caption sm:text-xs font-serif font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                activeTacticalTab === "TARGET"
                  ? "bg-amber-500/20 border-amber-400 text-amber-300 shadow-sm"
                  : "bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              Mục Tiêu & Tâm Pháp
            </button>
            <button
              onClick={() => setActiveTacticalTab("REACTIONS")}
              className={`px-2.5 py-1 rounded-lg text-caption sm:text-xs font-serif font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                activeTacticalTab === "REACTIONS"
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-sm"
                  : "bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Phản Ứng Ngũ Hành
              <span className="px-1 py-0.2 rounded bg-slate-950/80 text-caption font-mono tabular-nums text-cyan-300">
                {(Object.values(reactionCounts) as number[]).reduce((a, b) => a + b, 0)}
              </span>
            </button>
            <button
              onClick={() => setActiveTacticalTab("LOG")}
              className={`px-2.5 py-1 rounded-lg text-caption sm:text-xs font-serif font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                activeTacticalTab === "LOG"
                  ? "bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-sm"
                  : "bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Nhật Ký Trận
            </button>
          </div>

          <div className="flex items-center gap-2 text-caption font-mono tabular-nums flex-wrap">
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-amber-300 font-bold">
              ⚡ DPS: {sessionDps.toLocaleString("vi-VN")}/s
            </span>
            {petSynergy.pet && (
              <span
                className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-bold"
                style={{ color: petSynergy.synergyColor }}
                title="Linh thú tự động xuất kích mỗi 3.5 giây trong chiến đấu"
              >
                {petSynergy.pet.icon} Hợp Kích: {petSynergy.pet.name}
              </span>
            )}
            {activePartyCompanions.length > 0 && (
              <span
                className="px-2 py-0.5 rounded bg-slate-900 border border-emerald-500/40 text-emerald-300 font-bold"
                title="Đồng hành ra trận tự động tung tuyệt kỹ hỗ trợ và cộng chỉ số"
              >
                🤝 Đồng Hành ({activePartyCompanions.length}): {activePartyCompanions.map((c) => `${c.portrait} ${c.name}`).join(" · ")}
              </span>
            )}
          </div>
        </div>

        {/* Tab 1: Combat Stances + Target Inspector */}
        {activeTacticalTab === "TARGET" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-stretch">
            {/* Combat Stances Selector (Phím Q) */}
            <div className="lg:col-span-6 bg-slate-900/75 border border-slate-800/90 rounded-xl p-2 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-caption font-mono">
                <span className="text-amber-300 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Sword className="w-3 h-3" /> Tâm Pháp Chiến Đấu
                </span>
                <span className="text-slate-400">Phím Q để đổi nhanh</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["TRUNG_DUNG", "CUONG_SAT", "HUYEN_VU"] as CombatStance[]).map((stId) => {
                  const cfg = STANCE_CONFIGS[stId];
                  const active = combatStance === stId;
                  return (
                    <button
                      key={stId}
                      onClick={() => handleSetCombatStance(stId)}
                      className={`p-2 rounded-lg border text-left transition cursor-pointer flex flex-col gap-0.5 ${
                        active
                          ? `${cfg.bg} ${cfg.border} shadow-md`
                          : "bg-slate-950/70 border-slate-800 hover:border-slate-700 text-slate-400"
                      }`}
                    >
                      <div className={`text-caption font-serif font-bold flex items-center gap-1 ${active ? cfg.text : "text-slate-200"}`}>
                        <span>{cfg.icon}</span>
                        <span className="truncate">{cfg.name}</span>
                      </div>
                      <div className="text-caption text-slate-400 leading-tight">{cfg.shortDesc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Priority Target Inspector */}
            <div className="lg:col-span-6 bg-slate-900/75 border border-slate-800/90 rounded-xl p-2.5 flex flex-col justify-between gap-1.5">
              {focusTargetSnapshot ? (
                <>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-serif font-black text-slate-100 truncate">
                        {focusTargetSnapshot.isBoss ? "👹 " : focusTargetSnapshot.isElite ? "⚡ " : "👾 "}
                        {focusTargetSnapshot.name}
                      </span>
                      <span className={`px-1.5 py-0.2 rounded text-caption font-mono border ${getElementBadge(focusTargetSnapshot.element).bg}`}>
                        {getElementBadge(focusTargetSnapshot.element).label}
                      </span>
                      {focusTargetSnapshot.affix && (
                        <span className="px-1.5 py-0.2 rounded text-caption font-mono bg-purple-950/80 border border-purple-500/40 text-purple-300 font-bold">
                          🏷️ {AFFIX_LABELS[focusTargetSnapshot.affix]}
                        </span>
                      )}
                      {focusTargetSnapshot.enraged && (
                        <span className="px-1.5 py-0.2 rounded text-caption font-mono bg-rose-950/80 border border-rose-500/50 text-rose-300 font-bold">
                          🔥 Cuồng Nộ GĐ2
                        </span>
                      )}
                    </div>
                    <span className="text-caption font-mono font-bold text-rose-300 tabular-nums">
                      HP: {focusTargetSnapshot.hp.toLocaleString("vi-VN")} / {focusTargetSnapshot.maxHp.toLocaleString("vi-VN")}
                    </span>
                  </div>

                  {/* Enemy HP & Shield Bars */}
                  <div className="space-y-1">
                    <div className="w-full h-2 bg-slate-950 rounded-full border border-rose-900/60 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-150"
                        style={{
                          width: `${Math.max(0, Math.min(100, (focusTargetSnapshot.hp / Math.max(1, focusTargetSnapshot.maxHp)) * 100))}%`,
                        }}
                      />
                    </div>
                    {focusTargetSnapshot.maxShield > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-950 rounded-full border border-cyan-900/60 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-sky-300 transition-all duration-150"
                            style={{
                              width: `${Math.max(0, Math.min(100, (focusTargetSnapshot.shield / Math.max(1, focusTargetSnapshot.maxShield)) * 100))}%`,
                            }}
                          />
                        </div>
                        <span className="text-caption font-mono text-cyan-300 tabular-nums font-bold">
                          🛡️ {focusTargetSnapshot.shield}/{focusTargetSnapshot.maxShield}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Active Debuff Badges */}
                  <div className="flex flex-wrap items-center gap-1 min-h-[20px]">
                    {focusTargetSnapshot.debuffs.length > 0 ? (
                      focusTargetSnapshot.debuffs.map((d) => (
                        <span
                          key={d.type}
                          className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-caption font-mono text-slate-200 flex items-center gap-1 tabular-nums"
                        >
                          <span>{d.icon}</span>
                          <span>{d.label}</span>
                          {d.stacks && d.stacks > 1 && <span className="text-rose-400 font-bold">x{d.stacks}</span>}
                          <span className="text-slate-400">({d.sec}s)</span>
                        </span>
                      ))
                    ) : (
                      <span className="text-caption font-serif italic text-slate-500">
                        Chưa chịu trạng thái Ngũ Hành — tung chiêu thức hoặc Hợp Kích để kích hoạt Phản Ứng.
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <div className="h-full flex items-center justify-between text-xs text-slate-400 font-serif py-2">
                  <span>🕊️ Đang tuần tra Linh Giới — Sẵn sàng nghênh chiến Yêu Thú hoặc Triệu Hồi Boss.</span>
                  <span className="text-caption font-mono text-amber-400 tabular-nums">
                    Đợt {waveNumber} ({waveKills}/{WAVE_TARGET})
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Ngũ Hành Elemental Reactions Matrix */}
        {activeTacticalTab === "REACTIONS" && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {[
              {
                key: "BANG_HOA" as ReactionKey,
                icon: "❄️🔥",
                name: "Băng Hỏa Đối Xung",
                pair: "Thủy + Hỏa",
                effect: "Nổ 1.9x Công + Phá Khiên cực mạnh",
                border: "border-orange-500/40",
              },
              {
                key: "HOA_THIEU" as ReactionKey,
                icon: "🔥🌿",
                name: "Hỏa Thiêu Liên Hoàn",
                pair: "Hỏa + Mộc",
                effect: "Nổ diện rộng + lan Thiêu Đốt",
                border: "border-rose-500/40",
              },
              {
                key: "LOI_BANG" as ReactionKey,
                icon: "⚡❄️",
                name: "Lôi Băng Phá Giáp",
                pair: "Kim/Thổ + Thủy",
                effect: "Choáng 1.25s + Phá Giáp +30% ST",
                border: "border-cyan-500/40",
              },
              {
                key: "QUA_TAI" as ReactionKey,
                icon: "⚡🩸",
                name: "Lôi Huyết Quá Tải",
                pair: "Kim/Thổ + Kim",
                effect: "Nổ Sét diện rộng + Hồi MP & Thể Lực",
                border: "border-amber-500/40",
              },
              {
                key: "HAP_HUYET" as ReactionKey,
                icon: "🌿🩸",
                name: "Độc Đằng Hấp Huyết",
                pair: "Mộc + Kim",
                effect: "Rút sinh lực + Hồi 6% HP tối đa",
                border: "border-emerald-500/40",
              },
            ].map((rx) => (
              <div
                key={rx.key}
                className={`bg-slate-900/80 border ${rx.border} rounded-lg p-2 flex flex-col justify-between gap-1`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-caption font-serif font-bold text-slate-100 truncate">
                    {rx.icon} {rx.name}
                  </span>
                  <span className="px-1.5 py-0.2 rounded bg-slate-950 border border-slate-800 text-caption font-mono font-bold text-amber-300 tabular-nums">
                    x{reactionCounts[rx.key] || 0}
                  </span>
                </div>
                <div className="text-caption font-mono text-cyan-300 font-bold">{rx.pair}</div>
                <div className="text-caption text-slate-400 leading-tight">{rx.effect}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Live Synchronized Combat Log */}
        {activeTacticalTab === "LOG" && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-2 max-h-[104px] overflow-y-auto custom-scrollbar space-y-1">
            {combatLogs.length === 0 ? (
              <div className="text-caption font-serif italic text-slate-500 text-center py-2">
                Chưa có diễn biến chiến đấu nào được ghi nhận.
              </div>
            ) : (
              combatLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-2 text-caption font-mono border-b border-slate-800/50 pb-1 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-start gap-1.5 min-w-0">
                    <span
                      className={`px-1 py-0.2 rounded text-caption font-bold shrink-0 ${
                        log.type === "KILL"
                          ? "bg-rose-500/20 text-rose-300"
                          : log.type === "CLEAR"
                          ? "bg-amber-500/20 text-amber-300"
                          : log.type === "DAMAGE"
                          ? "bg-cyan-500/20 text-cyan-300"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {log.source}
                    </span>
                    <span className="text-slate-300 leading-tight">{log.text}</span>
                  </div>
                  <span className="text-caption text-slate-500 shrink-0 tabular-nums">
                    {new Date(log.timestamp).toLocaleTimeString("vi-VN", { hour12: false })}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function BreakthroughParticleBurstOverlay({
  active,
  oldLevel,
  newLevel,
  element,
  onClose,
}: {
  active: boolean;
  oldLevel: number;
  newLevel: number;
  element: ElementType;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    let primaryColor = "#f59e0b"; // Gold/KIM
    let secondaryColor = "#fef08a";
    let accentColor = "#fbbf24";

    if (element === ElementType.MOC) {
      primaryColor = "#10b981";
      secondaryColor = "#34d399";
      accentColor = "#a7f3d0";
    } else if (element === ElementType.THUY) {
      primaryColor = "#06b6d4";
      secondaryColor = "#38bdf8";
      accentColor = "#0284c7";
    } else if (element === ElementType.HOA) {
      primaryColor = "#f43f5e";
      secondaryColor = "#fb923c";
      accentColor = "#e11d48";
    } else if (element === ElementType.THO) {
      primaryColor = "#d97706";
      secondaryColor = "#f97316";
      accentColor = "#facc15";
    }

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      alpha: number;
      life: number;
      maxLife: number;
      shape: "circle" | "star" | "spark";
    }> = [];

    for (let i = 0; i < 150; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 12;
      particles.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 6,
        color: [primaryColor, secondaryColor, accentColor][Math.floor(Math.random() * 3)],
        alpha: 1,
        life: 0,
        maxLife: 40 + Math.random() * 60,
        shape: Math.random() < 0.4 ? "star" : Math.random() < 0.7 ? "spark" : "circle",
      });
    }

    let shockwaveRadius = 10;
    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (shockwaveRadius < Math.max(canvas.width, canvas.height) * 0.8) {
        shockwaveRadius += 12;
        ctx.beginPath();
        ctx.arc(centerX, centerY, shockwaveRadius, 0, Math.PI * 2);
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = Math.max(1, 8 * (1 - shockwaveRadius / (canvas.width * 0.8)));
        ctx.globalAlpha = Math.max(0, 1 - shockwaveRadius / (canvas.width * 0.8));
        ctx.stroke();
      }

      particles.forEach((p) => {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;

        if (p.shape === "star") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "spark") {
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size * 1.5, p.size * 1.5);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [active, element]);

  if (!active) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/70 backdrop-blur-md cursor-pointer animate-fade-in select-none"
    >
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10" />

      <div className="relative z-20 text-center space-y-4 p-8 bg-gradient-to-b from-slate-900/90 via-slate-950/95 to-slate-900/90 border-2 border-amber-400/80 rounded-3xl shadow-2xl max-w-md mx-4 animate-bounce-short">
        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-tr from-amber-400 via-amber-300 to-amber-500 p-1 shadow-2xl shadow-amber-400/50 flex items-center justify-center text-4xl animate-pulse">
          ✨
        </div>

        <div className="space-y-1">
          <span className="text-caption font-mono text-amber-400 uppercase tracking-widest px-3 py-1 bg-amber-500/20 rounded-full border border-amber-400/40 font-black">
            CẢNH GIỚI ĐỘT PHÁ THÀNH CÔNG
          </span>
          <h2 className="text-2xl md:text-3xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 drop-shadow-md">
            TU VI THĂNG TIẾN!
          </h2>
        </div>

        <div className="bg-slate-900/90 border border-amber-500/40 p-4 rounded-2xl flex items-center justify-around font-mono">
          <div className="text-center">
            <div className="text-caption text-slate-400">CẤP CŨ</div>
            <div className="text-lg font-bold text-slate-300">Lv.{oldLevel}</div>
          </div>
          <div className="text-xl text-amber-400 font-bold">➔</div>
          <div className="text-center">
            <div className="text-caption text-amber-300 font-bold">CẤP MỚI</div>
            <div className="text-2xl font-black text-amber-400 animate-pulse">Lv.{newLevel}</div>
          </div>
        </div>

        <p className="text-xs text-slate-300 font-serif italic">
          Chân khí trong cơ thể trào dâng, linh căn bùng nổ sức mạnh ngũ hành!
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-slate-950 font-serif font-black text-caption uppercase tracking-wider shadow-lg shadow-amber-500/30 hover:brightness-110 transition cursor-pointer"
        >
          TIẾP TỤC TU LUYỆN
        </button>
      </div>
    </div>
  );
}

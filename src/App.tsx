/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { ElementType, Rarity, EquipmentSlotType, Item, Quest, PlayerStats, LinhCanConfig } from "./types";
import { LINH_CAN_LIST, STATIC_QUESTS, INITIAL_ITEMS, createRandomItem, BOSSES_LIST, CONG_PHAP_ACTIVE_SKILLS } from "./utils/gameData";
import { addSkillMasteryXp } from "./utils/skillMastery";
import { soundEffects } from "./utils/SoundEffects";
import { soundscapeManager } from "./utils/SoundscapeManager";

// Components
import Awakening from "./components/Awakening";
import CultivationCanvas from "./components/CultivationCanvas";
import Inventory from "./components/Inventory";
import MeditationPanel from "./components/MeditationPanel";
import BreakthroughGame from "./components/BreakthroughGame";
import { DailyLoginModal, getStreakBonusMultiplier } from "./components/DailyLoginModal";
import HeaderStatusPanel from "./components/HeaderStatusPanel";
import { formatTitleWithRealm } from "./utils/titleUtils";
import { getRealmInfo } from "./utils/gameData";

import DreamScreen from "./components/DreamScreen";
import MonphaiScreen from "./components/MonphaiScreen";
import ForestScreen from "./components/ForestScreen";
import CraftingScreen from "./components/CraftingScreen";
import WorldMapScreen from "./components/WorldMapScreen";
import CityScreen from "./components/CityScreen";
import { ShopItem } from "./utils/CityData";
import { createCatalogEquipment, createSetEquipment, createUniqueEquipment } from "./utils/EquipmentCatalog";
import DungeonScreen from "./components/DungeonScreen";
import CompanionScreen from "./components/CompanionScreen";
import PetScreen from "./components/PetScreen";
import MartialLibraryScreen from "./components/MartialLibraryScreen";
import FishingScreen from "./components/FishingScreen";
import ChessScreen from "./components/ChessScreen";
import CookingScreen from "./components/CookingScreen";
import AlchemyScreen from "./components/AlchemyScreen";
import EncounterModal from "./components/EncounterModal";
import BossRushScreen from "./components/BossRushScreen";
import VanKiemQuyTongScreen from "./components/VanKiemQuyTongScreen";
import VKQTDisplay from "./components/VKQTDisplay";
import { registerVanKiemQuyTongVfx } from "./vfx/kiem-tong/vkqt/VanKiemQuyTongVfx";

import UnifiedGameNav from "./components/UnifiedGameNav";
import { MenuHubScreen } from "./components/MenuHubScreen";
import { OnboardingTutorial } from "./components/OnboardingTutorial";
import { Modal } from "./components/ui/Modal";
import {
  ToastStack,
  ToastHistoryModal,
  ToastItem,
  ToastLogEntry,
  ToastCategory,
  enqueueToast,
} from "./components/ToastStack";
import {
  AppGameState,
  AppNavTab,
  GameRoute,
  isSameRoute,
  routeToHash,
  parseHashToRoute,
} from "./utils/routeNavigation";
import {
  QueuedModalKind,
  enqueueModalInOrder,
  dequeueModal,
} from "./utils/modalQueue";
import { useUiSettings } from "./utils/uiSettings";
import { offlineCauldronManager } from "./utils/OfflineCauldronManager";
import FreeTalentsModal from "./components/FreeTalentsModal";
import { ALL_FREE_TALENTS, TALENT_RESPEC_COST } from "./utils/freeTalentsSystem";
import QuestsScreen from "./components/QuestsScreen";
import AchievementsScreen from "./components/AchievementsScreen";
import LeaderboardScreen from "./components/LeaderboardScreen";

import CharacterStatsScreen from "./components/CharacterStatsScreen";
import ArenaScreen from "./components/ArenaScreen";
import ThongThienThapScreen from "./components/ThongThienThapScreen";
import MeridianScreen from "./components/MeridianScreen";
import DanDienScreen from "./components/DanDienScreen";
import EnhanceScreen from "./components/EnhanceScreen";
import ReforgeScreen from "./components/ReforgeScreen";
import { PracticeDummyScreen } from "./components/PracticeDummyScreen";
import { SpiritGardenScreen } from "./components/SpiritGardenScreen";
import { OfflineExpeditionScreen } from "./components/OfflineExpeditionScreen";
import { OfflineSeclusionModal } from "./components/OfflineSeclusionModal";
import { OfflineBackupModal } from "./components/OfflineBackupModal";
import { offlineSeclusionManager, OfflineRewards } from "./utils/OfflineSeclusionManager";
import { meridianSystem } from "./models/MeridianSystem";

import { companionManager } from "./models/CompanionSystem";
import { petManager } from "./models/PetSystem";
import { martialLibraryManager } from "./models/MartialLibrary";
import { encounterManager, EncounterEvent, EncounterChoice } from "./models/EncounterSystem";
import { achievementManager } from "./models/AchievementSystem";
import { playerProfile } from "./utils/playerProfile";
import { playerLevelManager } from "./models/PlayerLevelManager";
import { timeWeatherManager } from "./utils/TimeWeatherManager";
import { SECT_ELEMENT_MAP } from "./utils/EquipmentGenerator";
import { CombatProvider } from "./context/CombatContext";
import { SectName } from "./types";
import { questEventBus, applyQuestEvent } from "./utils/questEventBus";
import { playerStoryState } from "./utils/playerStoryState";
import { getStoryNodeById, StoryChoice } from "./utils/storyEngine";
import { StoryDialogueModal } from "./components/StoryDialogueModal";
import {
  CURRENT_SAVE_SCHEMA_VERSION,
  migrateSavePayload,
  normalizeItem,
  normalizeItemArray,
  sanitizePlayerStats,
  SafeStorage
} from "./utils/DataNormalization";

// Lucide Icons
import {
  User,
  Shield,
  Sparkles,
  Coins,
  Flame,
  Award,
  Volume2,
  VolumeX,
  RefreshCw,
  Clock,
  BookOpen,
  ChevronRight,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  X
} from "lucide-react";

export const DAILY_REWARDS = [
  {
    day: 1,
    title: "Sơ Nhập Linh Điện",
    gold: 150,
    stones: 2,
    pills: { hp: 0, mp: 0, breakthrough: 0 },
    item: false,
    itemRarity: null,
    desc: "150 Vàng & 2 Đá Cường Hóa"
  },
  {
    day: 2,
    title: "Củng Cố Tu Vi",
    gold: 250,
    stones: 4,
    pills: { hp: 2, mp: 0, breakthrough: 0 },
    item: false,
    itemRarity: null,
    desc: "250 Vàng, 4 Đá & 2 Linh Đan Trị Thương"
  },
  {
    day: 3,
    title: "Linh Khí Khai Thông",
    gold: 350,
    stones: 6,
    pills: { hp: 0, mp: 2, breakthrough: 0 },
    item: false,
    itemRarity: null,
    desc: "350 Vàng, 6 Đá & 2 Linh Đan Hồi Pháp"
  },
  {
    day: 4,
    title: "Phá Cảnh Đột Phá",
    gold: 500,
    stones: 8,
    pills: { hp: 0, mp: 0, breakthrough: 1 },
    item: false,
    itemRarity: null,
    desc: "500 Vàng, 8 Đá & 1 Phá Cảnh Đan"
  },
  {
    day: 5,
    title: "Tầm Bảo Cơ Duyên",
    gold: 650,
    stones: 10,
    pills: { hp: 0, mp: 0, breakthrough: 0 },
    item: true,
    itemRarity: Rarity.HIEM,
    desc: "650 Vàng, 10 Đá & 1 Linh Giáp Lam (Hiếm)"
  },
  {
    day: 6,
    title: "Đại Đạo Hoàn Mỹ",
    gold: 800,
    stones: 12,
    pills: { hp: 2, mp: 2, breakthrough: 2 },
    item: false,
    itemRarity: null,
    desc: "800 Vàng, 12 Đá, 2 Phá Cảnh Đan & Dược Đan"
  },
  {
    day: 7,
    title: "Đại Đạo Chí Tôn",
    gold: 1200,
    stones: 15,
    pills: { hp: 3, mp: 3, breakthrough: 3 },
    item: true,
    itemRarity: Rarity.HUYEN_THOAI,
    desc: "1200 Vàng, 15 Đá, Đan Dược & 1 Linh Bảo Kim"
  }
];

export interface BossMilestone {
  id: string;
  name: string;
  killsRequired: number;
  description: string;
  rewardsDescription: string;
  gold: number;
  stones: number;
  breakthroughPills: number;
  hpPills: number;
  mpPills: number;
  rewardItemRarity?: Rarity;
}

export const BOSS_MILESTONES: BossMilestone[] = [
  {
    id: "milestone_1",
    name: "Sơ Chiến Thắng Lợi",
    killsRequired: 1,
    description: "Tiêu diệt thành công 1 Thượng Cổ Yêu Vương bất kỳ",
    rewardsDescription: "500 Vàng & 5 Đá Cường Hóa",
    gold: 500,
    stones: 5,
    breakthroughPills: 0,
    hpPills: 0,
    mpPills: 0
  },
  {
    id: "milestone_2",
    name: "Ngũ Giới Hành Giả",
    killsRequired: 3,
    description: "Tiêu diệt thành công 3 Thượng Cổ Yêu Vương",
    rewardsDescription: "1000 Vàng, 10 Đá & 2 Linh Đan Trị Thương",
    gold: 1000,
    stones: 10,
    breakthroughPills: 0,
    hpPills: 2,
    mpPills: 0
  },
  {
    id: "milestone_3",
    name: "Tiểu Thành Trảm Ma",
    killsRequired: 5,
    description: "Tiêu diệt thành công 5 Thượng Cổ Yêu Vương",
    rewardsDescription: "1500 Vàng, 15 Đá, 2 Phá Cảnh Đan & 1 Trang Bị Hiếm",
    gold: 1500,
    stones: 15,
    breakthroughPills: 2,
    hpPills: 0,
    mpPills: 0,
    rewardItemRarity: Rarity.HIEM
  },
  {
    id: "milestone_4",
    name: "Trảm Yêu Đại Sĩ",
    killsRequired: 10,
    description: "Tiêu diệt thành công 10 Thượng Cổ Yêu Vương",
    rewardsDescription: "3000 Vàng, 25 Đá, 3 Phá Cảnh Đan & 1 Thần Binh Huyền Thoại",
    gold: 3000,
    stones: 25,
    breakthroughPills: 3,
    hpPills: 0,
    mpPills: 0,
    rewardItemRarity: Rarity.HUYEN_THOAI
  },
  {
    id: "milestone_5",
    name: "Cửu Giới Chí Tôn",
    killsRequired: 20,
    description: "Tiêu diệt thành công 20 Thượng Cổ Yêu Vương",
    rewardsDescription: "6000 Vàng, 40 Đá, 4 Phá Cảnh Đan & 1 Thần Binh Huyền Thoại",
    gold: 6000,
    stones: 40,
    breakthroughPills: 4,
    hpPills: 0,
    mpPills: 0,
    rewardItemRarity: Rarity.HUYEN_THOAI
  },
  {
    id: "milestone_6",
    name: "Vô Thượng Tiên Tôn",
    killsRequired: 35,
    description: "Tiêu diệt thành công 35 Thượng Cổ Yêu Vương",
    rewardsDescription: "12000 Vàng, 60 Đá, 6 Phá Cảnh Đan & 1 Thần Binh Huyền Thoại",
    gold: 12000,
    stones: 60,
    breakthroughPills: 6,
    hpPills: 0,
    mpPills: 0,
    rewardItemRarity: Rarity.HUYEN_THOAI
  }
];

export default function App() {
  const [uiSettings, updateUiSettings] = useUiSettings();
  const [route, setRoute] = useState<GameRoute>({ gameState: "DREAM", navTab: "COMBAT" });
  const gameState = route.gameState;
  const activeNavTab = route.navTab;
  const routeRef = useRef<GameRoute>(route);
  routeRef.current = route;
  const isApplyingPopstateRef = useRef<boolean>(false);

  const navigateRoute = useCallback((next: GameRoute, replace: boolean = false) => {
    setRoute((prev) => {
      if (isSameRoute(prev, next)) return prev;
      return next;
    });
    if (
      typeof window !== "undefined" &&
      !isApplyingPopstateRef.current &&
      next.gameState !== "DREAM" &&
      next.gameState !== "AWAKENING"
    ) {
      const targetHash = routeToHash(next);
      if (replace) {
        window.history.replaceState({ route: next }, "", targetHash);
      } else if (window.location.hash !== targetHash) {
        window.history.pushState({ route: next }, "", targetHash);
      }
    }
  }, []);

  const setGameState = useCallback(
    (nextState: AppGameState) => {
      const cur = routeRef.current;
      navigateRoute({
        gameState: nextState,
        navTab: nextState === "GAME_WORLD" ? cur.navTab : "COMBAT",
      });
    },
    [navigateRoute]
  );

  const setActiveNavTab = useCallback(
    (nextTab: AppNavTab) => {
      navigateRoute({ gameState: "GAME_WORLD", navTab: nextTab });
    },
    [navigateRoute]
  );

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const cur = routeRef.current;
      if (cur.gameState === "DREAM" || cur.gameState === "AWAKENING") return;
      const fromState = (e.state as { route?: GameRoute } | null)?.route;
      const parsed = fromState || parseHashToRoute(window.location.hash);
      if (parsed && parsed.gameState !== "DREAM" && parsed.gameState !== "AWAKENING") {
        isApplyingPopstateRef.current = true;
        setRoute(parsed);
        window.setTimeout(() => {
          isApplyingPopstateRef.current = false;
        }, 0);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const [selectedCityId, setSelectedCityId] = useState<string>("TUONG_DUONG");
  const [selectedDungeonId, setSelectedDungeonId] = useState<string>("dungeon_day_1_0");
  const [questStep, setQuestStep] = useState<number>(0);
  const [selectedLinhCan, setSelectedLinhCan] = useState<LinhCanConfig | null>(null);
  const [isGeneratingQuests, setIsGeneratingQuests] = useState<boolean>(false);

  // Sound effects toggle
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Core RPG state - Khởi tạo nhân vật từ Cảnh Giới Luyện Thể (Cấp 1)
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    name: "Vô Danh Tu Sĩ",
    element: ElementType.KIM,
    title: "[Luyện Thể] Tu Sĩ",
    level: 1,
    exp: 0,
    maxExp: 100,
    hp: 150,
    maxHp: 150,
    mp: 60,
    maxMp: 60,
    gold: 50,
    stones: 2,
    herbs: 0,
    elementPoints: {
      KIM: 10,
      MOC: 10,
      THUY: 10,
      HOA: 10,
      THO: 10
    },
    baseAtk: 20,
    baseDef: 10,
    baseCrit: 0.05,
    unassignedPoints: 0,
    congPhapLevels: {
      atk: 0,
      hp: 0,
      def: 0,
      crit: 0
    },
    equippedPetId: undefined,
    thanThucCapacity: 100
  });

  const [inventory, setInventory] = useState<Item[]>(INITIAL_ITEMS);
  const [equippedItems, setEquippedItems] = useState<Item[]>([]);
  const [quests, setQuests] = useState<Quest[]>(STATIC_QUESTS);

  // Meditation mode
  const [isMeditating, setIsMeditating] = useState<boolean>(false);

  // Crafted elixirs stockpile
  const [hpPillCount, setHpPillCount] = useState<number>(2);
  const [mpPillCount, setMpPillCount] = useState<number>(2);
  const [breakthroughPillCount, setBreakthroughPillCount] = useState<number>(1);

  // Random Encounter Modal State (payload for ENCOUNTER in modalQueue)
  const [activeEncounter, setActiveEncounter] = useState<EncounterEvent | null>(null);

  // Onboarding Tutorial & Touch Layout Edit Mode
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [touchLayoutEditMode, setTouchLayoutEditMode] = useState<boolean>(false);
  const autoTutorialTriggeredRef = useRef<boolean>(false);

  // Free Talents (Thiên Phú Tự Tại) & Story Modal State
  const [showFreeTalentsModal, setShowFreeTalentsModal] = useState<boolean>(false);
  const [showStoryModal, setShowStoryModal] = useState<boolean>(false);
  const [, setLevelSyncTick] = useState<number>(0);

  useEffect(() => {
    const unsub1 = playerLevelManager.subscribe(() => setLevelSyncTick((t) => t + 1));
    const unsub2 = playerStoryState.subscribe(() => setLevelSyncTick((t) => t + 1));
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  const handleSelectFreeTalent = (milestoneLevel: number, talentId: string) => {
    setPlayerStats((prev) => {
      const updatedTalents = { ...(prev.selectedTalents || {}), [milestoneLevel]: talentId };
      return { ...prev, selectedTalents: updatedTalents };
    });
    const talent = ALL_FREE_TALENTS.find((t) => t.id === talentId);
    if (talent) {
      setNotificationMessage(`✨ Đã kích hoạt Thiên Phú [${talent.name}] (Cột mốc Cấp ${milestoneLevel})!`);
    }
  };

  const handleResetTalents = () => {
    if (playerStats.gold < TALENT_RESPEC_COST.gold || playerStats.stones < TALENT_RESPEC_COST.stones) {
      soundEffects.playHit();
      setNotificationMessage(
        `⚠️ Cần ${TALENT_RESPEC_COST.gold} Vàng và ${TALENT_RESPEC_COST.stones} Đá Cường Hóa để tẩy Thiên Phú!`
      );
      return;
    }
    const nextStats: PlayerStats = {
      ...playerStats,
      gold: playerStats.gold - TALENT_RESPEC_COST.gold,
      stones: playerStats.stones - TALENT_RESPEC_COST.stones,
      selectedTalents: {},
    };
    setPlayerStats(nextStats);
    soundEffects.playSuccess();
    setNotificationMessage("🔄 Đã tẩy toàn bộ Thiên Phú Tự Tại! Đạo hữu có thể chọn lại.");
    saveGameToLocal(gameState, nextStats, inventory, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // Passive training ticker for companions (every 10 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      companionManager.processPassiveTraining(10);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // Global QuestEventBus Subscriber (exact typed quest matching & multi-emit composition)
  useEffect(() => {
    const unsub = questEventBus.subscribe((eventType, payload) => {
      setQuests((prevQuests) => {
        const res = applyQuestEvent(prevQuests, eventType, payload);
        return res.changed ? res.quests : prevQuests;
      });
    });
    return unsub;
  }, []);

  // Random Encounter Handler (supports consume, Dao Tâm, story flags, full restore & shop discount)
  const handleApplyEncounterRewards = (
    rewards?: EncounterChoice["rewards"],
    penalty?: EncounterChoice["penalty"],
    effects?: EncounterChoice["effects"],
    consume?: EncounterChoice["consume"]
  ) => {
    if (!rewards && !penalty && !effects && !consume) return;

    if (consume?.hpPills) {
      setHpPillCount((prev) => Math.max(0, prev - consume.hpPills!));
    }

    if (rewards?.hpPills) {
      setHpPillCount((prev) => prev + rewards.hpPills!);
    }
    if (rewards?.companionId) companionManager.recruitCompanion(rewards.companionId);
    if (rewards?.librarySecretId) martialLibraryManager.unlockSecret(rewards.librarySecretId);

    if (effects?.daoTamDelta) {
      playerStoryState.addDaoTam(effects.daoTamDelta);
    }
    if (effects?.setFlags && effects.setFlags.length > 0) {
      playerStoryState.setFlags(effects.setFlags);
    }
    if (effects?.shopDiscountPct) {
      playerStoryState.grantShopDiscount(effects.shopDiscountPct);
    }

    setPlayerStats((prev) => {
      let hp = prev.hp;
      let mp = prev.mp;
      let gold = prev.gold;
      let exp = prev.exp;
      let stones = prev.stones;
      let herbs = prev.herbs;

      if (consume) {
        gold = Math.max(0, gold - (consume.gold || 0));
        stones = Math.max(0, stones - (consume.stones || 0));
        herbs = Math.max(0, herbs - (consume.herbs || 0));
      }

      if (rewards) {
        gold += rewards.gold || 0;
        exp = Math.min(prev.maxExp, exp + (rewards.exp || 0));
        stones += rewards.stones || 0;
        herbs += rewards.herbs || 0;
      }

      if (penalty?.hpPercentLoss) {
        const damage = Math.round((prev.maxHp * penalty.hpPercentLoss) / 100);
        hp = Math.max(1, hp - damage);
      }
      if (penalty?.goldLoss) {
        gold = Math.max(0, gold - penalty.goldLoss);
      }

      if (effects?.restoreHpPercent) {
        hp = Math.min(prev.maxHp, hp + Math.round((prev.maxHp * effects.restoreHpPercent) / 100));
      }
      if (effects?.restoreMpPercent) {
        mp = Math.min(prev.maxMp, mp + Math.round((prev.maxMp * effects.restoreMpPercent) / 100));
      }

      return { ...prev, hp, mp, gold, exp, stones, herbs };
    });

    if (rewards?.exp && rewards.exp > 0) {
      playerLevelManager.addExp(rewards.exp);
    }
  };

  // Final Demo Completed State
  const [demoVictory, setDemoVictory] = useState<boolean>(false);

  // Daily Login Reward state
  const [lastDailyClaim, setLastDailyClaim] = useState<number>(0);
  const [dailyStreak, setDailyStreak] = useState<number>(1);

  // Offline AFK Seclusion, Backup, Reset Confirmation, and Ordered Modal Queue
  const [offlineRewards, setOfflineRewards] = useState<OfflineRewards | null>(null);
  const [showBackupModal, setShowBackupModal] = useState<boolean>(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState<boolean>(false);
  const [modalQueue, setModalQueue] = useState<QueuedModalKind[]>([]);

  const enqueueSystemModal = useCallback((kind: QueuedModalKind, front: boolean = false) => {
    setModalQueue((prev) => enqueueModalInOrder(prev, kind, front));
  }, []);

  const closeSystemModal = useCallback((kind?: QueuedModalKind) => {
    setModalQueue((prev) => dequeueModal(prev, kind));
    if (kind === "OFFLINE_REWARDS") setOfflineRewards(null);
    if (kind === "ENCOUNTER") setActiveEncounter(null);
  }, []);

  const activeQueuedModal = modalQueue[0] || null;

  // Stacked Toast Queue + Notification History Log
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [toastLogs, setToastLogs] = useState<ToastLogEntry[]>([]);
  const [showToastHistoryModal, setShowToastHistoryModal] = useState<boolean>(false);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  const pushToast = useCallback((message: string, category?: ToastCategory) => {
    if (!message) return;
    const now = Date.now();
    let targetId = "";
    setToasts((prev) => {
      const res = enqueueToast(prev, message, now, category);
      targetId = res.id;
      return res.visible;
    });
    window.setTimeout(() => {
      if (!targetId) return;
      const existingTimer = toastTimersRef.current.get(targetId);
      if (existingTimer) window.clearTimeout(existingTimer);
      const timer = window.setTimeout(() => {
        setToasts((curr) => curr.filter((t) => t.id !== targetId));
        toastTimersRef.current.delete(targetId);
      }, 3600);
      toastTimersRef.current.set(targetId, timer);
    }, 0);

    setToastLogs((prev) =>
      [
        {
          id: `log_${now}_${Math.random().toString(36).slice(2, 6)}`,
          message,
          category: category || "info",
          createdAt: now,
        },
        ...prev,
      ].slice(0, 60)
    );
  }, []);

  const setNotificationMessage = pushToast;

  useEffect(() => {
    return () => {
      toastTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      toastTimersRef.current.clear();
    };
  }, []);

  // Listen for SafeStorage quota/corruption alerts so player data loss never goes unnoticed
  useEffect(() => {
    const onStorageErr = () => {
      setNotificationMessage("⚠️ Bộ nhớ trình duyệt sắp đầy! Không thể lưu tiến trình — hãy xuất File Sao Lưu ngay.");
    };
    const onStorageCorrupt = (e: Event) => {
      const detail = (e as CustomEvent<{ reason?: string }>).detail;
      if (detail?.reason === "RECOVERED_FROM_MIRROR") {
        setNotificationMessage("🛡️ Bản lưu chính bị lỗi, hệ thống đã tự động khôi phục từ bản dự phòng!");
      } else {
        setNotificationMessage("⚠️ Phát hiện dữ liệu lưu bị hỏng (đã giữ bản sao lỗi trong trình duyệt). Hãy kiểm tra Sao Lưu.");
      }
    };
    window.addEventListener("tutien_storage_error", onStorageErr);
    window.addEventListener("tutien_storage_corrupt", onStorageCorrupt);
    return () => {
      window.removeEventListener("tutien_storage_error", onStorageErr);
      window.removeEventListener("tutien_storage_corrupt", onStorageCorrupt);
    };
  }, []);

  // Offline Heartbeat updater
  useEffect(() => {
    offlineSeclusionManager.updateHeartbeat();
    const heartbeat = setInterval(() => {
      offlineSeclusionManager.updateHeartbeat();
    }, 20000);

    const handleBeforeUnload = () => {
      offlineSeclusionManager.updateHeartbeat();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearInterval(heartbeat);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  const handleClaimOfflineRewards = (useMultiplier: boolean) => {
    if (!offlineRewards) return;
    const mult = useMultiplier ? 1.5 : 1.0;
    const expGained = Math.round(offlineRewards.exp * mult);
    const goldGained = Math.round(offlineRewards.gold * mult);
    const zhenQiGained = Math.round(offlineRewards.zhenQi * mult);
    const stonesGained = Math.round(offlineRewards.stones * mult);
    const herbsGained = Math.round(offlineRewards.herbs * mult);

    let nextInv = inventory;
    let overflowStones = 0;
    let overflowCount = 0;
    if (offlineRewards.droppedItems && offlineRewards.droppedItems.length > 0) {
      const existingIds = new Set([...inventory.map((i) => i.id), ...equippedItems.map((i) => i.id)]);
      const uniqueDrops = offlineRewards.droppedItems.map((item, idx) => {
        let uid = item.id;
        if (!uid || existingIds.has(uid)) {
          uid = `${item.id || "afk_item"}_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`;
        }
        existingIds.add(uid);
        return { ...item, id: uid };
      });
      const freeSlots = Math.max(0, 36 - inventory.length);
      const accepted = uniqueDrops.slice(0, freeSlots);
      const overflow = uniqueDrops.slice(freeSlots);
      overflowCount = overflow.length;
      overflowStones = overflowCount * 3;
      nextInv = [...inventory, ...accepted];
      setInventory(nextInv);
    }

    const nextStats: PlayerStats = {
      ...playerStats,
      exp: Math.min(playerStats.maxExp, playerStats.exp + expGained),
      gold: playerStats.gold + goldGained,
      stones: playerStats.stones + stonesGained + overflowStones,
      herbs: playerStats.herbs + herbsGained,
    };
    setPlayerStats(nextStats);

    if (expGained > 0) {
      playerLevelManager.addExp(expGained);
    }
    meridianSystem.addZhenQi(zhenQiGained);

    const nextHpPills = hpPillCount + (offlineRewards.hpPills > 0 ? Math.round(offlineRewards.hpPills * mult) : 0);
    const nextMpPills = mpPillCount + (offlineRewards.mpPills > 0 ? Math.round(offlineRewards.mpPills * mult) : 0);
    const nextBtPills = breakthroughPillCount + (offlineRewards.breakthroughPills > 0 ? offlineRewards.breakthroughPills : 0);
    if (offlineRewards.hpPills > 0) setHpPillCount(nextHpPills);
    if (offlineRewards.mpPills > 0) setMpPillCount(nextMpPills);
    if (offlineRewards.breakthroughPills > 0) setBreakthroughPillCount(nextBtPills);

    saveGameToLocal(gameState, nextStats, nextInv, equippedItems, quests, nextHpPills, nextMpPills, nextBtPills, demoVictory);

    setNotificationMessage(
      overflowCount > 0
        ? `✨ Thu hoạch Bế Quan: +${goldGained.toLocaleString()} Vàng, +${expGained.toLocaleString()} Tu Vi! (Túi đầy, ${overflowCount} trang bị tự tách thành +${overflowStones} Đá)`
        : `✨ Thu hoạch Bế Quan: +${goldGained.toLocaleString()} Vàng, +${expGained.toLocaleString()} Tu Vi, +${zhenQiGained.toLocaleString()} Chân Khí!`
    );
    setOfflineRewards(null);
    offlineSeclusionManager.updateHeartbeat();
  };

  // Subtle atmospheric soundscape integration: Automatically triggers when entering a new location or changing gameState/dungeonId
  useEffect(() => {
    soundscapeManager.setMuted(!soundEnabled);
    soundscapeManager.updateLocation(gameState, selectedDungeonId, selectedCityId, activeNavTab);
  }, [gameState, selectedDungeonId, selectedCityId, activeNavTab, soundEnabled]);

  const hasLoadedSaveRef = useRef(false);

  // Save/Load state on mount/change & register procedural VFX textures
  useEffect(() => {
    // Initialize procedural VFX textures at game boot
    registerVanKiemQuyTongVfx();

    const rawSave = SafeStorage.getItem<any>("tutien_arpg_save", null);
    if (rawSave) {
      try {
        const parsed = migrateSavePayload(rawSave);
        if (parsed.gameState) {
          setGameState(parsed.gameState);
        }

        if (parsed.playerStats) {
          const sanitized = parsed.playerStats as PlayerStats;
          playerLevelManager.syncWithPlayerLevel(sanitized.level || 1);
          sanitized.title = formatTitleWithRealm(sanitized.title, sanitized.level || 1);
          setPlayerStats(sanitized);

          const matchingLinhCan = LINH_CAN_LIST.find((lc) => lc.element === sanitized.element);
          if (matchingLinhCan) {
            setSelectedLinhCan(matchingLinhCan);
          }
        }

        if (Array.isArray(parsed.inventory)) {
          setInventory(parsed.inventory);
        }
        if (Array.isArray(parsed.equippedItems)) {
          setEquippedItems(parsed.equippedItems);
        }
        if (Array.isArray(parsed.quests)) {
          setQuests(parsed.quests);
        }
        setHpPillCount(parsed.hpPillCount);
        setMpPillCount(parsed.mpPillCount);
        setBreakthroughPillCount(parsed.breakthroughPillCount);
        setDemoVictory(parsed.demoVictory);
        if (parsed.storyState) {
          playerStoryState.replaceState(parsed.storyState);
        }

        const loadedLastClaim = parsed.lastDailyClaim;
        const loadedStreak = parsed.dailyStreak;
        setLastDailyClaim(loadedLastClaim);
        setDailyStreak(loadedStreak);

        // Enqueue startup modals in strict order (OFFLINE_REWARDS -> DAILY_LOGIN) so they never overlap
        try {
          const offlineCheck = offlineSeclusionManager.checkOfflineRewards(Number(parsed.playerStats?.level) || 1);
          if (offlineCheck) {
            setOfflineRewards(offlineCheck);
            enqueueSystemModal("OFFLINE_REWARDS");
          }
        } catch (err) {
          console.error("Offline check error:", err);
        }

        const canClaim = !loadedLastClaim || (Date.now() - loadedLastClaim >= 20 * 60 * 60 * 1000);
        if (canClaim && parsed.gameState === "GAME_WORLD") {
          enqueueSystemModal("DAILY_LOGIN");
        }
      } catch (e) {
        console.error("Failed to parse game save:", e);
      }
    }
    hasLoadedSaveRef.current = true;
  }, [enqueueSystemModal]);

  // Trigger 5-step onboarding tutorial on first entry into combat when no startup modal is blocking
  useEffect(() => {
    if (
      !autoTutorialTriggeredRef.current &&
      hasLoadedSaveRef.current &&
      !uiSettings.completedTutorial &&
      route.gameState === "GAME_WORLD" &&
      route.navTab === "COMBAT" &&
      modalQueue.length === 0
    ) {
      autoTutorialTriggeredRef.current = true;
      const t = window.setTimeout(() => setShowTutorial(true), 400);
      return () => window.clearTimeout(t);
    }
  }, [uiSettings.completedTutorial, route.gameState, route.navTab, modalQueue.length]);

  // Keep singleton playerProfile synchronized with authoritative App.tsx React state
  useEffect(() => {
    playerProfile.syncFromAppState({
      level: playerStats.level,
      exp: playerStats.exp,
      maxExp: playerStats.maxExp,
      gold: playerStats.gold,
      equippedItemsList: equippedItems,
      inventoryList: inventory,
    });
  }, [playerStats.level, playerStats.exp, playerStats.maxExp, playerStats.gold, equippedItems, inventory]);

  const pendingStatsRef = useRef<PlayerStats | null>(null);

  const saveGameToLocal = useCallback((
    gState: typeof gameState,
    pStats: typeof playerStats,
    inv: typeof inventory,
    eq: typeof equippedItems,
    q: typeof quests,
    hpC: number,
    mpC: number,
    btC: number,
    vic: boolean,
    lastClaimVal?: number,
    streakVal?: number
  ) => {
    const dataToSave = {
      schemaVersion: CURRENT_SAVE_SCHEMA_VERSION,
      savedAt: Date.now(),
      gameState: gState,
      playerStats: sanitizePlayerStats(pStats),
      inventory: normalizeItemArray(inv, false),
      equippedItems: normalizeItemArray(eq, false),
      quests: q,
      hpPillCount: hpC,
      mpPillCount: mpC,
      breakthroughPillCount: btC,
      demoVictory: vic,
      lastDailyClaim: lastClaimVal !== undefined ? lastClaimVal : lastDailyClaim,
      dailyStreak: streakVal !== undefined ? streakVal : dailyStreak,
      storyState: playerStoryState.getState(),
    };
    SafeStorage.setItem("tutien_arpg_save", dataToSave);
  }, [lastDailyClaim, dailyStreak]);

  // Helper to apply quick partial updates and let debounced persistence flush cleanly
  const latestSnapshotRef = useRef({
    gameState,
    playerStats,
    inventory,
    equippedItems,
    quests,
    hpPillCount,
    mpPillCount,
    breakthroughPillCount,
    demoVictory,
    lastDailyClaim,
    dailyStreak,
  });
  latestSnapshotRef.current = {
    gameState,
    playerStats,
    inventory,
    equippedItems,
    quests,
    hpPillCount,
    mpPillCount,
    breakthroughPillCount,
    demoVictory,
    lastDailyClaim,
    dailyStreak,
  };

  // Unified debounced auto-save so no state update is ever dropped or saved inside React state updaters
  useEffect(() => {
    if (!hasLoadedSaveRef.current) return;
    const timer = setTimeout(() => {
      const s = latestSnapshotRef.current;
      saveGameToLocal(
        s.gameState,
        s.playerStats,
        s.inventory,
        s.equippedItems,
        s.quests,
        s.hpPillCount,
        s.mpPillCount,
        s.breakthroughPillCount,
        s.demoVictory,
        s.lastDailyClaim,
        s.dailyStreak
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [
    gameState,
    playerStats,
    inventory,
    equippedItems,
    quests,
    hpPillCount,
    mpPillCount,
    breakthroughPillCount,
    demoVictory,
    lastDailyClaim,
    dailyStreak,
    saveGameToLocal,
  ]);

  const commitStatsUpdate = (updater: (prev: PlayerStats) => PlayerStats) => {
    setPlayerStats((prev) => {
      const nextStats = updater(prev);
      latestSnapshotRef.current = { ...latestSnapshotRef.current, playerStats: nextStats };
      return nextStats;
    });
  };

  const handleConsumeEquipmentUpgradeMaterials = (stonesNeeded: number, goldNeeded: number): boolean => {
    const baseStats = pendingStatsRef.current || playerStats;
    if (baseStats.stones < stonesNeeded || baseStats.gold < goldNeeded) return false;
    const nextStats: PlayerStats = {
      ...baseStats,
      stones: baseStats.stones - stonesNeeded,
      gold: baseStats.gold - goldNeeded,
    };
    pendingStatsRef.current = nextStats;
    setPlayerStats(nextStats);
    saveGameToLocal(gameState, nextStats, inventory, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
    return true;
  };

  const handleUpdateEnhancedOrReforgedItem = (updatedItem: Item) => {
    const normalized = normalizeItem(updatedItem);
    const currentStats = pendingStatsRef.current || playerStats;
    pendingStatsRef.current = null;
    const isEquipped = equippedItems.some((i) => i.id === normalized.id);
    const prevItem = (isEquipped ? equippedItems : inventory).find((i) => i.id === normalized.id);
    const nextEq = isEquipped
      ? equippedItems.map((i) => (i.id === normalized.id ? normalized : i))
      : equippedItems;
    const nextInv = isEquipped
      ? inventory
      : inventory.map((i) => (i.id === normalized.id ? normalized : i));
    if (isEquipped) setEquippedItems(nextEq);
    else setInventory(nextInv);
    if (prevItem && normalized.level > prevItem.level) {
      questEventBus.emit("ENHANCE", { itemLevel: normalized.level, success: true });
    }
    saveGameToLocal(gameState, currentStats, nextInv, nextEq, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  const handleToggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    soundEffects.toggle(nextState);
    soundscapeManager.setMuted(!nextState);
    soundEffects.playClick();
  };

  // 1. Awakening complete trigger
  const handleAwakenComplete = (name: string, config: LinhCanConfig) => {
    setSelectedLinhCan(config);

    const baseMaxHp = 150 + (config.element === ElementType.MOC ? 30 : 0);
    const baseMaxMp = 60 + (config.element === ElementType.THUY ? 15 : 0);

    const newStats: PlayerStats = {
      name,
      element: config.element,
      title: formatTitleWithRealm(config.title, 1),
      level: 1,
      exp: 0,
      maxExp: 100,
      hp: baseMaxHp,
      maxHp: baseMaxHp,
      mp: baseMaxMp,
      maxMp: baseMaxMp,
      gold: 100,
      stones: 3,
      herbs: 2,
      elementPoints: {
        KIM: config.initialPoints.KIM,
        MOC: config.initialPoints.MOC,
        THUY: config.initialPoints.THUY,
        HOA: config.initialPoints.HOA,
        THO: config.initialPoints.THO,
      },
      baseAtk: 20,
      baseDef: 10,
      baseCrit: 0.05,
      unassignedPoints: 0,
      congPhapLevels: {
        atk: 0,
        hp: 0,
        def: 0,
        crit: 0
      },
      equippedPetId: undefined,
      thanThucCapacity: 100
    };
    playerLevelManager.resetAll();

    // Filter quests to match requirements
    const activeQuests = STATIC_QUESTS.map((q) => {
      if (q.elementRequirement) {
        if (q.elementRequirement === config.element) {
          return { ...q, status: "IN_PROGRESS" as const };
        } else {
          return { ...q, status: "CLAIMED" as const };
        }
      }
      return q;
    });

    setPlayerStats(newStats);
    setQuests(activeQuests);
    setGameState("DREAM");
    setActiveNavTab("COMBAT");

    saveGameToLocal("DREAM", newStats, inventory, equippedItems, activeQuests, hpPillCount, mpPillCount, breakthroughPillCount, false);
  };

  // Dev-only sandbox boost for testing high-level skills
  const handleBoostToLevel100 = () => {
    if (!import.meta.env.DEV) return;
    playerLevelManager.setLevel100();
    setPlayerStats((prev) => ({
      ...prev,
      level: 100,
      hp: Math.max(prev.hp, 12500),
      maxHp: Math.max(prev.maxHp, 12500),
      mp: Math.max(prev.mp, 4800),
      maxMp: Math.max(prev.maxMp, 4800),
      baseAtk: Math.max(prev.baseAtk, 1250),
      baseDef: Math.max(prev.baseDef, 650),
      baseCrit: Math.max(prev.baseCrit, 0.35),
      unassignedPoints: Math.max(prev.unassignedPoints, 495),
      title: formatTitleWithRealm(prev.title, 100),
    }));
    soundEffects.playBreakthrough();
    setNotificationMessage("⚡ Nhân vật đã được thiết lập Cấp độ 100 (Độ Kiếp Viên Mãn) để thử nghiệm bí tịch!");
  };

  // 2. Add combat / drop rewards
  const handleAddRewards = (
    addExp: number,
    addGold: number,
    addStones: number,
    addHerbs: number,
    droppedItems: Item[],
    killedEnemyName?: string,
    killMeta?: { mapId?: string; element?: ElementType; isBoss?: boolean }
  ) => {
    let stats = { ...playerStats };

    // Update stats cleanly with non-negative clamps
    stats.gold = Math.max(0, stats.gold + addGold);
    stats.stones = Math.max(0, stats.stones + addStones);
    stats.herbs = Math.max(0, stats.herbs + addHerbs);

    // Increase experience (cap if reached 100% and waiting for breakthrough)
    const wasBelowMax = stats.exp < stats.maxExp;
    stats.exp = Math.min(stats.maxExp, stats.exp + addExp);

    // Record EXP in player level manager (points and level are only awarded upon successful breakthrough)
    if (addExp > 0) {
      playerLevelManager.addExp(addExp);
      if (stats.exp >= stats.maxExp && wasBelowMax) {
        setNotificationMessage("⚡ Linh Khí đã đạt cảnh giới viên mãn! Hãy tiến hành Đột Phá để lên cấp và nhận Điểm Phân Phối!");
      }
    }

    // Append to inventory ensuring unique IDs & check Auto-Salvage for low-tier items
    const existingIds = new Set([...inventory.map((i) => i.id), ...equippedItems.map((i) => i.id)]);
    const isAutoSalvageEnabled = localStorage.getItem("tutien_auto_salvage") === "true";
    let autoSalvageCount = 0;
    const itemsToKeep: Item[] = [];

    (droppedItems || []).forEach((item, idx) => {
      let uniqueId = item.id;
      if (!uniqueId || existingIds.has(uniqueId)) {
        uniqueId = `${item.id || "item"}_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`;
      }
      existingIds.add(uniqueId);
      const sanitized = { ...item, id: uniqueId };

      if (isAutoSalvageEnabled && (item.rarity === Rarity.PHU_TRAM || item.rarity === Rarity.THUONG)) {
        autoSalvageCount++;
      } else {
        itemsToKeep.push(sanitized);
      }
    });

    const freeSlots = Math.max(0, 36 - inventory.length);
    const acceptedItems = itemsToKeep.slice(0, freeSlots);
    const overflowItems = itemsToKeep.slice(freeSlots);
    const overflowStones = overflowItems.length * 2;

    if (autoSalvageCount > 0 || overflowItems.length > 0) {
      stats.stones += autoSalvageCount + overflowStones;
      if (overflowItems.length > 0) {
        setNotificationMessage(
          `🎒 Túi đồ đã đầy (36/36)! Tự động phân giải ${overflowItems.length} vật phẩm dư thành +${overflowStones} Đá Cường Hóa.`
        );
      } else {
        setNotificationMessage(
          `⚡ Tự động phân giải ${autoSalvageCount} trang bị Phù Trầm thành +${autoSalvageCount} Đá Cường Hóa!`
        );
      }
    }

    const nextInv = [...inventory, ...acceptedItems];

    if (killedEnemyName) {
      achievementManager.incrementKills(1, false);
      questEventBus.emit("KILL", {
        enemyName: killedEnemyName,
        mapId: killMeta?.mapId,
        element: killMeta?.element,
        isBoss: killMeta?.isBoss,
      });
      if (!activeEncounter && modalQueue.length === 0 && Math.random() < 0.06) {
        const storySnap = playerStoryState.getState();
        const enc = encounterManager.getRandomEncounter(stats.level, storySnap.storyFlags);
        setActiveEncounter(enc);
        enqueueSystemModal("ENCOUNTER");
      }
    }
    if (addHerbs > 0) {
      questEventBus.emit("COLLECT", { resource: "HERBS", amount: addHerbs });
    }
    if (addStones > 0) {
      questEventBus.emit("COLLECT", { resource: "STONES", amount: addStones });
    }
    if (addGold > 0) {
      questEventBus.emit("COLLECT", { resource: "GOLD", amount: addGold });
    }

    setPlayerStats(stats);
    setInventory(nextInv);

    saveGameToLocal(gameState, stats, nextInv, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 2a. Claim daily login reward
  const handleClaimDailyReward = (): { success: boolean; message: string; rewardItem?: Item } => {
    const isAvail = !lastDailyClaim || (Date.now() - lastDailyClaim >= 20 * 60 * 60 * 1000);
    if (!isAvail) {
      return { success: false, message: "Chưa đến thời gian điểm danh ngày tiếp theo!" };
    }

    const reward = DAILY_REWARDS[dailyStreak - 1];
    if (!reward) {
      return { success: false, message: "Không tìm thấy thông tin phần thưởng!" };
    }

    // If reward contains an item, verify inventory capacity
    if (reward.item && inventory.length >= 36) {
      return { success: false, message: "Hành trang của đạo hữu đã đầy (tối đa 36 vật phẩm)! Vui lòng dọn dẹp hòm đồ trước." };
    }

    let nextStats = { ...playerStats };
    let nextInventory = [...inventory];
    let nextHpPill = hpPillCount;
    let nextMpPill = mpPillCount;
    let nextBreakthroughPill = breakthroughPillCount;

    // Add currencies with Streak Bonus Multiplier
    const streakMultiplier = getStreakBonusMultiplier(dailyStreak);
    const boostedGold = Math.round(reward.gold * streakMultiplier);
    const boostedStones = Math.round(reward.stones * streakMultiplier);

    nextStats.gold += boostedGold;
    nextStats.stones += boostedStones;

    // Add pills
    if (reward.pills.hp > 0) nextHpPill += reward.pills.hp;
    if (reward.pills.mp > 0) nextMpPill += reward.pills.mp;
    if (reward.pills.breakthrough > 0) nextBreakthroughPill += reward.pills.breakthrough;

    // Add item if applicable
    let claimedItem: Item | undefined;
    if (reward.item && reward.itemRarity) {
      claimedItem = createRandomItem(reward.itemRarity, undefined, playerStats.element, Math.max(1, playerStats.level || 1));
      nextInventory.push(claimedItem);
    }

    soundEffects.playBreakthrough();

    const nextStreak = dailyStreak === 7 ? 1 : dailyStreak + 1;
    const nowTime = Date.now();

    setPlayerStats(nextStats);
    setInventory(nextInventory);
    setHpPillCount(nextHpPill);
    setMpPillCount(nextMpPill);
    setBreakthroughPillCount(nextBreakthroughPill);
    setLastDailyClaim(nowTime);
    setDailyStreak(nextStreak);

    saveGameToLocal(
      gameState,
      nextStats,
      nextInventory,
      equippedItems,
      quests,
      nextHpPill,
      nextMpPill,
      nextBreakthroughPill,
      demoVictory,
      nowTime,
      nextStreak
    );

    const bonusPct = Math.round((streakMultiplier - 1) * 100);
    const bonusTxt = bonusPct > 0 ? ` (Chuỗi Thưởng x${streakMultiplier.toFixed(2)}: +${bonusPct}%)` : "";
    let succMsg = `Nhận thành công quà Điểm Danh Ngày ${dailyStreak}${bonusTxt}: +${boostedGold} Vàng, +${boostedStones} Đá Cường Hóa`;
    if (reward.pills.hp > 0) succMsg += `, +${reward.pills.hp} Linh Đan HP`;
    if (reward.pills.mp > 0) succMsg += `, +${reward.pills.mp} Linh Đan MP`;
    if (reward.pills.breakthrough > 0) succMsg += `, +${reward.pills.breakthrough} Phá Cảnh Đan`;
    if (claimedItem) succMsg += `, +🎁 ${claimedItem.name} (${claimedItem.rarity === Rarity.HUYEN_THOAI ? "Huyền Thoại" : "Hiếm"})`;

    return { success: true, message: succMsg, rewardItem: claimedItem };
  };

  // 2a-2. Claim streak milestone achievement reward
  const handleClaimStreakMilestone = (
    days: number,
    gold: number,
    stones: number,
    pills: number,
    rarity?: Rarity
  ): { success: boolean; message: string } => {
    let nextStats = { ...playerStats };
    let nextInventory = [...inventory];
    let nextPill = breakthroughPillCount + pills;
    nextStats.gold += gold;
    nextStats.stones += stones;

    if (rarity && nextInventory.length < 36) {
      const item = createRandomItem(rarity, undefined, playerStats.element, Math.max(1, playerStats.level || 1));
      nextInventory.push(item);
    }

    setPlayerStats(nextStats);
    setInventory(nextInventory);
    setBreakthroughPillCount(nextPill);
    const msg = `🏆 Nhận Thành Tựu Chuỗi ${days} Ngày: +${gold} Vàng, +${stones} Đá Cường Hóa${pills > 0 ? `, +${pills} Phá Cảnh Đan` : ""}!`;
    setNotificationMessage(msg);
    saveGameToLocal(
      gameState,
      nextStats,
      nextInventory,
      equippedItems,
      quests,
      hpPillCount,
      mpPillCount,
      nextPill,
      demoVictory,
      lastDailyClaim,
      dailyStreak
    );
    return { success: true, message: msg };
  };

  // 2b. Claim boss kill milestone reward
  const handleClaimBossMilestone = (milestoneId: string): { success: boolean; message: string; rewardItem?: Item } => {
    const milestone = BOSS_MILESTONES.find((m) => m.id === milestoneId);
    if (!milestone) {
      return { success: false, message: "Không tìm thấy thông tin mốc thưởng!" };
    }

    // Calculate total boss kills
    const totalKills = Object.keys(playerStats.bossKillsCount || {}).reduce((sum, key) => {
      return sum + (playerStats.bossKillsCount?.[key] || 0);
    }, 0);
    if (totalKills < milestone.killsRequired) {
      return { success: false, message: `Đạo hữu chưa đạt đủ số lần trảm sát Boss yêu cầu (${totalKills}/${milestone.killsRequired})!` };
    }

    // Verify if already claimed
    if (playerStats.claimedMilestoneIds?.includes(milestoneId)) {
      return { success: false, message: "Đạo hữu đã nhận phần thưởng của mốc này rồi!" };
    }

    // Verify inventory space if an item reward exists
    if (milestone.rewardItemRarity && inventory.length >= 36) {
      return { success: false, message: "Hành trang đầy (tối đa 36 vật phẩm)! Vui lòng dọn dẹp hòm đồ trước." };
    }

    let nextStats = { ...playerStats };
    let nextInventory = [...inventory];
    let nextHpPill = hpPillCount;
    let nextMpPill = mpPillCount;
    let nextBreakthroughPill = breakthroughPillCount;

    // Apply currency rewards
    nextStats.gold += milestone.gold;
    nextStats.stones += milestone.stones;

    // Apply pills
    if (milestone.hpPills > 0) nextHpPill += milestone.hpPills;
    if (milestone.mpPills > 0) nextMpPill += milestone.mpPills;
    if (milestone.breakthroughPills > 0) nextBreakthroughPill += milestone.breakthroughPills;

    // Apply item reward
    let claimedItem: Item | undefined;
    if (milestone.rewardItemRarity) {
      claimedItem = createRandomItem(milestone.rewardItemRarity, undefined, playerStats.element, Math.max(1, playerStats.level || 1));
      nextInventory.push(claimedItem);
    }

    // Mark as claimed
    if (!nextStats.claimedMilestoneIds) {
      nextStats.claimedMilestoneIds = [];
    }
    nextStats.claimedMilestoneIds.push(milestoneId);

    soundEffects.playBreakthrough();

    setPlayerStats(nextStats);
    setInventory(nextInventory);
    setHpPillCount(nextHpPill);
    setMpPillCount(nextMpPill);
    setBreakthroughPillCount(nextBreakthroughPill);

    saveGameToLocal(
      gameState,
      nextStats,
      nextInventory,
      equippedItems,
      quests,
      nextHpPill,
      nextMpPill,
      nextBreakthroughPill,
      demoVictory
    );

    let succMsg = `Khai mở mốc [${milestone.name}] thành công! Nhận: +${milestone.gold} Vàng, +${milestone.stones} Đá Cường Hóa`;
    if (milestone.hpPills > 0) succMsg += `, +${milestone.hpPills} HP Đan`;
    if (milestone.mpPills > 0) succMsg += `, +${milestone.mpPills} MP Đan`;
    if (milestone.breakthroughPills > 0) succMsg += `, +${milestone.breakthroughPills} Phá Cảnh Đan`;
    if (claimedItem) succMsg += `, +🎁 ${claimedItem.name} (${claimedItem.rarity === Rarity.HUYEN_THOAI ? "Huyền Thoại" : "Hiếm"})`;

    return { success: true, message: succMsg, rewardItem: claimedItem };
  };

  // 3. Quest completion rewards claim
  const handleClaimQuestReward = (questId: string) => {
    const q = quests.find((item) => item.id === questId);
    if (!q || q.status !== "COMPLETED") return;

    soundEffects.playQuestComplete();

    // Reward player
    let stats = { ...playerStats };
    stats.gold += q.rewardGold;
    stats.stones += q.rewardStones;
    
    const wasBelowMax = stats.exp < stats.maxExp;
    stats.exp = Math.min(stats.maxExp, stats.exp + q.rewardExp);

    if (q.rewardExp > 0) {
      playerLevelManager.addExp(q.rewardExp);
      if (stats.exp >= stats.maxExp && wasBelowMax) {
        setNotificationMessage("⚡ Linh Khí đã đạt cảnh giới viên mãn! Hãy tiến hành Đột Phá để lên cấp và nhận Điểm Phân Phối!");
      }
    }

    let nextInv = [...inventory];
    if (q.rewardItem) {
      // Reward high tier random item scaled to player level
      const rewardItem = createRandomItem(Rarity.HIEM, undefined, playerStats.element, Math.max(1, playerStats.level || 1));
      nextInv = [...nextInv, rewardItem].slice(0, 36);
    }

    const updatedQuests = quests.map((item) => {
      if (item.id === questId) {
        return { ...item, status: "CLAIMED" as const };
      }
      return item;
    });

    setPlayerStats(stats);
    setInventory(nextInv);
    setQuests(updatedQuests);

    saveGameToLocal(gameState, stats, nextInv, equippedItems, updatedQuests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);

    // Auto-trigger AI Quest Generation if all quests are claimed
    if (updatedQuests.length > 0 && updatedQuests.every((item) => item.status === "CLAIMED")) {
      setTimeout(() => {
        handleGenerateAIQuests(stats.level);
      }, 500);
    }
  };

  // 3b. AI Quest Generator for level-scaled quests
  const handleGenerateAIQuests = async (targetLevel?: number) => {
    if (isGeneratingQuests) return;
    setIsGeneratingQuests(true);
    const lvl = targetLevel || playerStats.level || 1;
    const realmName = getRealmInfo(lvl).fullName;
    const currentSect = playerProfile.getData().monPhai || "Thiếu Lâm";

    try {
      const res = await fetch("/api/generate-quests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level: lvl,
          realmName: realmName,
          element: playerStats.element || ElementType.KIM,
          monPhai: currentSect,
        }),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.quests) && data.quests.length > 0) {
        setQuests(data.quests);
        setNotificationMessage(`✨ AI đã tự động tạo 4 Nhiệm Vụ Tu Tiên phù hợp cấp độ ${lvl} (${realmName})!`);
        saveGameToLocal(
          gameState,
          playerStats,
          inventory,
          equippedItems,
          data.quests,
          hpPillCount,
          mpPillCount,
          breakthroughPillCount,
          demoVictory
        );
      }
    } catch (err) {
      console.error("AI Quest Gen error:", err);
    } finally {
      setIsGeneratingQuests(false);
    }
  };

  const handleAddQuest = (newQuest: Quest) => {
    setQuests((prev) => [newQuest, ...prev.filter((q) => q.id !== newQuest.id)]);
    setNotificationMessage(`📜 Đã tiếp nhận nhiệm vụ Sư Phụ truyền thừa: "${newQuest.title}"!`);
  };

  // 4. Equip / Unequip Items
  const handleEquipItem = (item: Item) => {
    // Check if slot already has equipment, if so unequip first
    const existing = equippedItems.find((i) => i.slot === item.slot);
    let nextEquipped = [...equippedItems];
    let nextInv = inventory.filter((i) => i.id !== item.id);

    if (existing) {
      nextEquipped = nextEquipped.filter((i) => i.id !== existing.id);
      nextInv.push(existing);
    }

    nextEquipped.push(item);

    setEquippedItems(nextEquipped);
    setInventory(nextInv);

    saveGameToLocal(gameState, playerStats, nextInv, nextEquipped, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  const handleUnequipItem = (item: Item) => {
    if (inventory.length >= 36) {
      // Inventory full
      soundEffects.playShield();
      setNotificationMessage("⚠️ Túi đồ đã đầy (36/36)! Hãy bán hoặc phân giải bớt trang bị trước khi tháo.");
      return;
    }

    const nextEquipped = equippedItems.filter((i) => i.id !== item.id);
    const nextInv = [...inventory, item];

    setEquippedItems(nextEquipped);
    setInventory(nextInv);

    saveGameToLocal(gameState, playerStats, nextInv, nextEquipped, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 5. Item Enhancement (+15% stats)
  const handleEnhanceItem = (item: Item, costGold: number, costStones: number) => {
    if (playerStats.gold < costGold || playerStats.stones < costStones) {
      soundEffects.playShield();
      setNotificationMessage("⚠️ Không đủ Vàng hoặc Đá Cường Hóa!");
      return;
    }
    let stats = { ...playerStats };
    stats.gold = Math.max(0, stats.gold - costGold);
    stats.stones = Math.max(0, stats.stones - costStones);

    const updateItemInList = (list: Item[]) =>
      list.map((i) => {
        if (i.id === item.id) {
          return { ...i, level: i.level + 1 };
        }
        return i;
      });

    const nextInv = updateItemInList(inventory);
    const nextEquipped = updateItemInList(equippedItems);

    questEventBus.emit("ENHANCE", { itemLevel: item.level + 1, success: true });

    setPlayerStats(stats);
    setInventory(nextInv);
    setEquippedItems(nextEquipped);

    saveGameToLocal(gameState, stats, nextInv, nextEquipped, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 6. Sell item for gold
  const handleSellItem = (item: Item, sellVal: number) => {
    let stats = { ...playerStats };
    stats.gold += sellVal;

    const nextInv = inventory.filter((i) => i.id !== item.id);

    setPlayerStats(stats);
    setInventory(nextInv);

    saveGameToLocal(gameState, stats, nextInv, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // Memoized player stat calculations (ATK, DEF, CRIT, Combat Power) to avoid unnecessary re-renders
  const computedPlayerPower = useMemo(() => {
    let equipAtk = 0;
    let equipDef = 0;
    let equipCrit = 0;

    for (const item of equippedItems) {
      if (item) {
        equipAtk += (item.atk || 0) + Math.round((item.level || 0) * (item.atk || 0) * 0.15);
        equipDef += (item.def || 0) + Math.round((item.level || 0) * (item.def || 0) * 0.15);
        equipCrit += (item.crit || 0) * 100 + (item.level || 0);
      }
    }

    const totalAtk = playerStats.baseAtk + equipAtk;
    const totalDef = playerStats.baseDef + equipDef;
    const totalCrit = Math.min(100, Math.round((playerStats.crit || 5) + equipCrit));
    const combatPower = Math.round(totalAtk * 3 + totalDef * 2.5 + totalCrit * 50 + playerStats.level * 100);

    return {
      equipAtk,
      equipDef,
      equipCrit,
      totalAtk,
      totalDef,
      totalCrit,
      combatPower,
    };
  }, [playerStats.baseAtk, playerStats.baseDef, playerStats.crit, playerStats.level, equippedItems]);

  const handleSellMultipleItems = (itemsToSell: { item: Item; sellVal: number }[]) => {
    if (itemsToSell.length === 0) return;
    let stats = { ...playerStats };
    const totalGoldGained = itemsToSell.reduce((acc, current) => acc + current.sellVal, 0);
    stats.gold += totalGoldGained;

    const sellIds = new Set(itemsToSell.map(i => i.item.id));
    const nextInv = inventory.filter((i) => !sellIds.has(i.id));

    setPlayerStats(stats);
    setInventory(nextInv);

    saveGameToLocal(gameState, stats, nextInv, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  const handleBatchSalvageItems = (itemsToSalvage: Item[], stonesGained: number, goldGained: number) => {
    if (itemsToSalvage.length === 0) return;
    let stats = { ...playerStats };
    stats.stones += stonesGained;
    stats.gold += goldGained;

    const salvageIds = new Set(itemsToSalvage.map((i) => i.id));
    const nextInv = inventory.filter((i) => !salvageIds.has(i.id));

    setPlayerStats(stats);
    setInventory(nextInv);

    saveGameToLocal(gameState, stats, nextInv, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 7. Breakthrough Success Handler
  const handleBreakthroughSuccess = () => {
    let stats = { ...playerStats };
    const nextLevel = stats.level + 1;

    // Stat gains on level up
    stats.level = nextLevel;
    stats.exp = 0;
    stats.maxExp = Math.round(100 + nextLevel * 60); // higher level requires more exp
    
    // Core attributes thăng cấp
    stats.baseAtk += 8 + nextLevel * 2;
    stats.baseDef += 4 + nextLevel;
    stats.maxHp += 45 + nextLevel * 5;
    stats.maxMp += 15 + nextLevel * 2;

    // Fully heal player
    stats.hp = stats.maxHp;
    stats.mp = stats.maxMp;

    // Sync elements points
    stats.elementPoints[stats.element] += 12;
    
    // Add new progression bonuses
    stats.unassignedPoints = (stats.unassignedPoints || 0) + 5;
    stats.thanThucCapacity = (stats.thanThucCapacity || 100) + 15;

    // Synchronize level and attribute distribution points with playerLevelManager
    playerLevelManager.syncWithPlayerLevel(nextLevel);

    // Update title with new realm prefix automatically
    stats.title = formatTitleWithRealm(stats.title, nextLevel);
    const realmInfo = getRealmInfo(nextLevel);

    questEventBus.emit("REACH_LEVEL", { level: nextLevel });

    let milestoneNotice = "";
    if (nextLevel === 5 || nextLevel === 10 || nextLevel === 15) {
      milestoneNotice = ` 🌟 Khai mở Thiên Phú Tự Tại Cấp ${nextLevel}!`;
      setTimeout(() => {
        setShowFreeTalentsModal(true);
      }, 700);
    }

    setNotificationMessage(`🎉 ĐỘT PHÁ THÀNH CÔNG! Thăng cấp lên ${realmInfo.fullName} và nhận +5 Điểm Phân Phối! Danh hiệu: ${stats.title}!${milestoneNotice}`);
    setPlayerStats(stats);
    closeSystemModal("BREAKTHROUGH");

    saveGameToLocal(gameState, stats, inventory, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  const handleBreakthroughFailure = (expPenalty: number) => {
    let stats = { ...playerStats };
    // Lose fraction of exp on failure, but cannot lose level (demo-friendly!)
    stats.exp = Math.max(0, stats.exp - expPenalty);

    setPlayerStats(stats);
    closeSystemModal("BREAKTHROUGH");

    saveGameToLocal(gameState, stats, inventory, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 8. Alchemy item creation
  const handleAddHerbPotion = (type: "HP" | "MP" | "BREAKTHROUGH") => {
    let stats = { ...playerStats };
    let hpC = hpPillCount;
    let mpC = mpPillCount;
    let btC = breakthroughPillCount;

    if (type === "HP") {
      stats.herbs -= 2;
      hpC += 1;
      setHpPillCount(hpC);
    } else if (type === "MP") {
      stats.herbs -= 2;
      mpC += 1;
      setMpPillCount(mpC);
    } else {
      stats.herbs -= 5;
      btC += 1;
      setBreakthroughPillCount(btC);
    }

    setPlayerStats(stats);
    saveGameToLocal(gameState, stats, inventory, equippedItems, quests, hpC, mpC, btC, demoVictory);
  };

  // 9. Consume Potions / Elixirs
  const handleConsumePill = (type: "HP" | "MP" | "BREAKTHROUGH") => {
    let hpC = hpPillCount;
    let mpC = mpPillCount;
    const btC = breakthroughPillCount;
    let nextStats = playerStats;

    if (type === "HP" && hpC > 0) {
      hpC--;
      setHpPillCount(hpC);
      nextStats = { ...playerStats, hp: playerStats.maxHp };
      setPlayerStats(nextStats);
    } else if (type === "MP" && mpC > 0) {
      mpC--;
      setMpPillCount(mpC);
      nextStats = { ...playerStats, mp: playerStats.maxMp };
      setPlayerStats(nextStats);
    } else if (type === "BREAKTHROUGH" && btC > 0) {
      // Handled during Breakthrough dialogue modal booster
    }

    saveGameToLocal(gameState, nextStats, inventory, equippedItems, quests, hpC, mpC, btC, demoVictory);
  };

  // 10. Buy items in Shop
  const handleBuyItem = (
    type: "STONE" | "HERB" | "HP_PILL" | "MP_PILL" | "BREAKTHROUGH_PILL",
    count: number,
    goldCost: number
  ) => {
    let stats = { ...playerStats };
    stats.gold -= goldCost;

    let nextHpPill = hpPillCount;
    let nextMpPill = mpPillCount;
    let nextBtPill = breakthroughPillCount;

    if (type === "STONE") {
      stats.stones += count;
    } else if (type === "HERB") {
      stats.herbs += count;
    } else if (type === "HP_PILL") {
      nextHpPill += count;
      setHpPillCount(nextHpPill);
    } else if (type === "MP_PILL") {
      nextMpPill += count;
      setMpPillCount(nextMpPill);
    } else if (type === "BREAKTHROUGH_PILL") {
      nextBtPill += count;
      setBreakthroughPillCount(nextBtPill);
    }

    setPlayerStats(stats);
    saveGameToLocal(gameState, stats, inventory, equippedItems, quests, nextHpPill, nextMpPill, nextBtPill, demoVictory);
  };

  // 10a. Forge Item handler
  const handleForgeItem = (item: Item, goldCost: number) => {
    let stats = { ...playerStats };
    stats.gold -= goldCost;
    
    const nextInv = [...inventory, item].slice(0, 36); // cap at 36
    setPlayerStats(stats);
    setInventory(nextInv);
    saveGameToLocal(gameState, stats, nextInv, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 10b. Upgrade Cong Phap handler
  const handleUpgradeCongPhap = (type: "atk" | "hp" | "def" | "crit", goldCost: number) => {
    let stats = { ...playerStats };
    stats.gold -= goldCost;
    if (!stats.congPhapLevels) {
      stats.congPhapLevels = { atk: 0, hp: 0, def: 0, crit: 0 };
    }
    stats.congPhapLevels[type] = (stats.congPhapLevels[type] || 0) + 1;
    
    // Apply permanent attribute bonuses from Cong Phap practice
    if (type === "hp") {
      stats.maxHp += 100;
      stats.hp += 100;
    } else if (type === "atk") {
      stats.baseAtk += 15;
    } else if (type === "def") {
      stats.baseDef += 8;
    } else if (type === "crit") {
      stats.baseCrit += 0.01;
    }

    setPlayerStats(stats);
    saveGameToLocal(gameState, stats, inventory, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 10c. Equip spirit companion pet handler
  const handleEquipPet = (petId: string, goldCost?: number) => {
    let stats = { ...playerStats };
    if (goldCost) {
      stats.gold -= goldCost;
    }
    stats.equippedPetId = petId;
    setPlayerStats(stats);
    saveGameToLocal(gameState, stats, inventory, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 10d. Distribute element points handler
  const handleDistributePoints = (elementType: ElementType, count: number) => {
    let stats = { ...playerStats };
    stats.unassignedPoints = Math.max(0, stats.unassignedPoints - count);
    stats.elementPoints[elementType] = (stats.elementPoints[elementType] || 0) + count;
    
    // Add nice bonus values to base attributes for allocation
    if (elementType === stats.element) {
      stats.baseAtk += count * 0.5;
    } else if (elementType === ElementType.THO) {
      stats.baseDef += count * 0.3;
    } else if (elementType === ElementType.MOC) {
      stats.maxHp += count * 3;
      stats.hp += count * 3;
    }

    setPlayerStats(stats);
    saveGameToLocal(gameState, stats, inventory, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 10e. Unlock Active Skill (Thần Thông) handler
  const handleUnlockActiveSkill = (skillId: string, elementCost: ElementType, pointCost: number) => {
    let stats = { ...playerStats };
    if (!stats.elementPoints) {
      stats.elementPoints = { KIM: 10, MOC: 10, THUY: 10, HOA: 10, THO: 10 };
    }
    const currentPoints = stats.elementPoints[elementCost] || 0;
    if (currentPoints < pointCost) return;

    // Special check for 'loi_phat' requiring 3 Đá Lôi Kiếp
    let nextInventory = [...inventory];
    if (skillId === "loi_phat") {
      const statsDa = stats.daLoiKiep || 0;
      let remainingNeeded = 3;
      if (statsDa > 0) {
        const deductFromStats = Math.min(statsDa, remainingNeeded);
        stats.daLoiKiep = statsDa - deductFromStats;
        remainingNeeded -= deductFromStats;
      }
      if (remainingNeeded > 0) {
        for (let i = 0; i < nextInventory.length && remainingNeeded > 0; i++) {
          const it = nextInventory[i];
          if (it.name.includes("Đá Lôi Kiếp")) {
            const qty = it.quantity || it.stackCount || 1;
            if (qty <= remainingNeeded) {
              remainingNeeded -= qty;
              nextInventory.splice(i, 1);
              i--;
            } else {
              nextInventory[i] = {
                ...it,
                quantity: qty - remainingNeeded,
                stackCount: qty - remainingNeeded
              };
              remainingNeeded = 0;
            }
          }
        }
        setInventory(nextInventory);
      }
      soundEffects.playBreakthrough();
      setNotificationMessage("⚡ Đã luyện hóa 3 viên Đá Lôi Kiếp! Mở khóa thành công Thần Thông: [Lôi Phạt] (Choáng 1.5s)");
    }

    stats.elementPoints[elementCost] = currentPoints - pointCost;

    if (!stats.unlockedActiveSkills) {
      stats.unlockedActiveSkills = [];
    }
    if (!stats.unlockedActiveSkills.includes(skillId)) {
      stats.unlockedActiveSkills.push(skillId);
    }
    
    // Automatically equip if none is equipped
    if (!stats.equippedActiveSkillId) {
      stats.equippedActiveSkillId = skillId;
    }

    setPlayerStats(stats);
    saveGameToLocal(gameState, stats, nextInventory, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 10f. Equip Active Skill (Thần Thông) handler
  const handleEquipActiveSkill = (skillId: string | undefined) => {
    let stats = { ...playerStats };
    stats.equippedActiveSkillId = skillId;
    setPlayerStats(stats);
    saveGameToLocal(gameState, stats, inventory, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 10g. Gain Skill Mastery XP (Thần Thông Ma Luyện) handler
  const handleGainSkillMasteryXp = (skillId: string, xpGained = 10) => {
    let leveledUpNow = false;
    let nextLevel = 0;
    commitStatsUpdate((prev) => {
      const result = addSkillMasteryXp(prev, skillId, xpGained);
      leveledUpNow = result.leveledUp;
      nextLevel = result.newLevel;
      return result.updatedStats;
    });
    if (leveledUpNow) {
      const skillName = CONG_PHAP_ACTIVE_SKILLS.find(s => s.id === skillId)?.name || "Thần Thông";
      soundEffects.playBreakthrough();
      setNotificationMessage(`🎉 Thần Thông [${skillName}] Đã Thăng Cấp Ma Luyện Lv.${nextLevel}! (+${nextLevel}% Sát thương)`);
    }
  };

  // 10h. Spirit Gathering Array (Động Phủ Tụ Linh Trận) Handlers
  const handleUpgradeSpiritArray = (costGold: number, costStones: number, costHerbs: number) => {
    commitStatsUpdate((prev) => ({
      ...prev,
      gold: Math.max(0, prev.gold - costGold),
      stones: Math.max(0, prev.stones - costStones),
      herbs: Math.max(0, prev.herbs - costHerbs),
    }));
    setNotificationMessage("Tụ Linh Trận thăng cấp! Tốc độ tu vi offline tăng vọt!");
  };

  const handleClaimSpiritBasin = (exp: number, zhenQi: number, stones: number, herbs: number) => {
    if (exp > 0) {
      playerLevelManager.addExp(exp);
    }
    commitStatsUpdate((prev) => ({
      ...prev,
      exp: Math.min(prev.maxExp, prev.exp + exp),
      stones: prev.stones + stones,
      herbs: prev.herbs + herbs,
    }));
    if (zhenQi > 0) {
      meridianSystem.addZhenQi(zhenQi);
    }
    setNotificationMessage(`Thu hoạch hồ linh khí: +${exp.toLocaleString()} EXP, +${zhenQi.toLocaleString()} Chân Khí!`);
  };

  // 10i. City Shop Purchase Sync Handler (with Thương Hội shop discount)
  const handlePurchaseCityShopItem = (shopItem: ShopItem): { success: boolean; message: string } => {
    const discountPct = playerStoryState.getState().shopDiscountPct;
    const effectivePrice =
      discountPct > 0
        ? Math.max(1, Math.round(shopItem.priceGold * (1 - discountPct / 100)))
        : shopItem.priceGold;

    if (playerStats.gold < effectivePrice) {
      return { success: false, message: "Không đủ Vàng để mua mặt hàng này!" };
    }

    if ((shopItem.type === "EQUIPMENT" || shopItem.type === "MOUNT") && inventory.length >= 36) {
      return { success: false, message: "Túi Trữ Vật đã đầy (36/36)! Hãy dọn bớt hoặc tách đồ trước." };
    }

    let stats = { ...playerStats, gold: playerStats.gold - effectivePrice };
    let nextInv = [...inventory];
    let nextHpPills = hpPillCount;
    let nextMpPills = mpPillCount;
    let nextBtPills = breakthroughPillCount;
    let feedback = `Mua thành công ${shopItem.name}!`;

    if (shopItem.type === "EQUIPMENT" || shopItem.type === "MOUNT") {
      const freshItem = shopItem.equipTemplate
        ? shopItem.equipTemplate.uniqueId
          ? createUniqueEquipment(shopItem.equipTemplate.uniqueId, shopItem.equipTemplate.itemLevel)
          : shopItem.equipTemplate.setId
          ? createSetEquipment(
              shopItem.equipTemplate.setId,
              shopItem.equipTemplate.slot,
              shopItem.equipTemplate.rarity,
              shopItem.equipTemplate.itemLevel
            )
          : createCatalogEquipment(
              shopItem.equipTemplate.slot,
              shopItem.equipTemplate.rarity,
              shopItem.equipTemplate.element,
              shopItem.equipTemplate.itemLevel,
              shopItem.equipTemplate.customName
            )
        : shopItem.itemData
        ? {
            ...shopItem.itemData,
            id: `${shopItem.itemData.id}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          }
        : undefined;
      if (freshItem) {
        nextInv = [...nextInv, freshItem].slice(0, 36);
        feedback = `Mua thành công [${freshItem.name}]! Đã thêm vào Túi Trữ Vật.`;
      }
    } else if (shopItem.type === "BOAT") {
      feedback = "Mua thành công Thuyền Gỗ! Bạn đã có thể vượt sông trên Bản Đồ Thế Giới.";
    } else if (shopItem.type === "PILL" && shopItem.pillReward) {
      const r = shopItem.pillReward;
      if (r.hpPills) nextHpPills += r.hpPills;
      if (r.mpPills) nextMpPills += r.mpPills;
      if (r.breakthroughPills) nextBtPills += r.breakthroughPills;
      if (r.fullRestore) {
        stats.hp = stats.maxHp;
        stats.mp = stats.maxMp;
      }
      if (r.expGain) {
        stats.exp = Math.min(stats.maxExp, stats.exp + r.expGain);
        playerLevelManager.addExp(r.expGain);
      }
      if (r.zhenQiGain) {
        meridianSystem.addZhenQi(r.zhenQiGain);
      }
      if (r.petExpGain) {
        const activePet = petManager.getActivePet();
        if (activePet) {
          petManager.addPetExp(activePet.id, r.petExpGain, 15);
        }
      }
      feedback = `Đã nhận ${shopItem.name}!`;
    } else if (shopItem.type === "MATERIAL" && shopItem.materialReward) {
      const m = shopItem.materialReward;
      if (m.stones) stats.stones += m.stones;
      if (m.herbs) stats.herbs += m.herbs;
      if (m.daThu || m.xuongThu) {
        playerProfile.addMaterials(m.daThu || 0, m.xuongThu || 0);
      }
      feedback = `Đã nhập kho ${shopItem.name}!`;
    }

    setPlayerStats(stats);
    setInventory(nextInv);
    setHpPillCount(nextHpPills);
    setMpPillCount(nextMpPills);
    setBreakthroughPillCount(nextBtPills);
    setNotificationMessage(feedback);
    saveGameToLocal(gameState, stats, nextInv, equippedItems, quests, nextHpPills, nextMpPills, nextBtPills, demoVictory);
    return { success: true, message: feedback };
  };

  // 10j. Crafting Screen Sync Handler
  const handleCraftingScreenItemCrafted = (item: Item, costGold: number, costStones: number) => {
    if (inventory.length >= 36) {
      setNotificationMessage("⚠️ Túi Trữ Vật đã đầy (36/36)! Hãy dọn túi trước khi rèn thêm trang bị.");
      return;
    }
    const stats = {
      ...playerStats,
      gold: Math.max(0, playerStats.gold - costGold),
      stones: Math.max(0, playerStats.stones - costStones),
    };
    const nextInv = [...inventory, item];
    setPlayerStats(stats);
    setInventory(nextInv);
    setNotificationMessage(`🔨 Chế tạo thành công [${item.name}]!`);
    saveGameToLocal(gameState, stats, nextInv, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
  };

  // 10k. Quick Alchemy Craft Handler (from Inventory Modal)
  const handleCraftQuickPill = (
    recipe: "HOI_HUYET" | "TU_KHI" | "TAY_TUY",
    costGold: number,
    costStones: number
  ): boolean => {
    if (playerStats.gold < costGold || playerStats.stones < costStones) {
      return false;
    }
    const stats = {
      ...playerStats,
      gold: playerStats.gold - costGold,
      stones: playerStats.stones - costStones,
    };
    let nextHp = hpPillCount;
    let nextMp = mpPillCount;
    if (recipe === "HOI_HUYET") {
      nextHp += 1;
    } else if (recipe === "TU_KHI") {
      nextMp += 1;
    } else if (recipe === "TAY_TUY") {
      playerLevelManager.resetAttributes(true);
    }
    setPlayerStats(stats);
    setHpPillCount(nextHp);
    setMpPillCount(nextMp);
    saveGameToLocal(gameState, stats, inventory, equippedItems, quests, nextHp, nextMp, breakthroughPillCount, demoVictory);
    return true;
  };

  // 11. Final BOSS Defeated (Demo Completed)
  const handleBossDefeated = (
    bossId: string,
    expReward?: number,
    goldReward?: number,
    stonesReward?: number,
    herbsReward?: number,
    itemsDropped?: Item[]
  ) => {
    let stats = { ...playerStats };
    if (!stats.defeatedBossIds) {
      stats.defeatedBossIds = [];
    }
    if (!stats.defeatedBossIds.includes(bossId)) {
      stats.defeatedBossIds.push(bossId);
    }

    // Increment boss kill count
    if (!stats.bossKillsCount) {
      stats.bossKillsCount = {};
    }
    stats.bossKillsCount[bossId] = (stats.bossKillsCount[bossId] || 0) + 1;
    achievementManager.incrementKills(1, true);

    // Find boss info to get name
    const bossInfo = BOSSES_LIST.find((b) => b.id === bossId);
    const bossName = bossInfo ? bossInfo.name.replace(" (BOSS)", "") : "Thượng Cổ Yêu Vương";

    // Append to historical defeat logs
    if (!stats.bossDefeatLogs) {
      stats.bossDefeatLogs = [];
    }
    const newLog = {
      id: "log_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      bossId,
      bossName,
      timestamp: Date.now(),
      exp: expReward || 0,
      gold: goldReward || 0,
      stones: stonesReward || 0,
      herbs: herbsReward || 0,
      itemsDropped: (itemsDropped || []).map((item) => ({
        name: item.name,
        rarity: item.rarity,
      })),
    };
    // Keep last 30 logs
    stats.bossDefeatLogs = [newLog, ...stats.bossDefeatLogs].slice(0, 30);

    let nextDemoVictory = demoVictory;
    if (bossId === "boss_id_99") {
      nextDemoVictory = true;
      setDemoVictory(true);
    }

    questEventBus.emit("BOSS_KILL", {
      bossId,
      bossName,
      element: bossInfo?.element,
    });

    setPlayerStats(stats);

    saveGameToLocal(gameState, stats, inventory, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, nextDemoVictory);
  };

  // Complete reset to restart the game ("MƠ LẠI GIẤC MƠ")
  const handleResetGame = () => {
    soundEffects.playClick();
    setShowResetConfirmModal(true);
  };

  const executeResetGame = () => {
    setShowResetConfirmModal(false);
    pendingStatsRef.current = null;
    localStorage.removeItem("tutien_arpg_save");
    setGameState("DREAM");
    setSelectedLinhCan(null);
    setQuestStep(0);
    setPlayerStats({
      name: "",
      element: ElementType.KIM,
      title: "",
      level: 1,
      exp: 0,
      maxExp: 100,
      hp: 120,
      maxHp: 120,
      mp: 50,
      maxMp: 50,
      gold: 50,
      stones: 2,
      herbs: 0,
      elementPoints: { KIM: 10, MOC: 10, THUY: 10, HOA: 10, THO: 10 },
      baseAtk: 15,
      baseDef: 5,
      baseCrit: 0.05,
      unassignedPoints: 0,
      congPhapLevels: {
        atk: 0,
        hp: 0,
        def: 0,
        crit: 0
      },
      equippedPetId: undefined,
      thanThucCapacity: 100
    });
    setInventory(INITIAL_ITEMS);
    setEquippedItems([]);
    setQuests(STATIC_QUESTS);
    setHpPillCount(2);
    setMpPillCount(2);
    setBreakthroughPillCount(1);
    setDemoVictory(false);
    playerLevelManager.resetAll();
    playerStoryState.reset();
    soundEffects.playBreakthrough();
  };

  const handleUpdateHpMp = useCallback((hp: number, _maxHp?: number, mp?: number, _maxMp?: number) => {
    setPlayerStats((prev) => {
      const validHp = Math.max(0, Math.min(prev.maxHp, hp));
      const validMp = mp !== undefined ? Math.max(0, Math.min(prev.maxMp, mp)) : prev.mp;
      if (prev.hp === validHp && prev.mp === validMp) {
        return prev;
      }
      return { ...prev, hp: validHp, mp: validMp };
    });
  }, []);

  const getElementColorName = () => {
    return {
      KIM: "Hổ Phách Thần Kim",
      MOC: "Thần Diệu Linh Mộc",
      THUY: "Băng Tinh Hàn Thủy",
      HOA: "Cửu Thiên Huyền Hỏa",
      THO: "Hạo Thiên Pháp Thổ"
    }[playerStats.element];
  };

  const isDailyRewardAvailable =
    gameState !== "DREAM" &&
    gameState !== "AWAKENING" &&
    (!lastDailyClaim || Date.now() - lastDailyClaim >= 20 * 60 * 60 * 1000);

  if (gameState === "DREAM" || gameState === "AWAKENING") {
    return (
      <DreamScreen
        initialName={playerStats.name}
        onSectConfirmed={(name, sect) => {
          const element = SECT_ELEMENT_MAP[sect] || ElementType.KIM;
          const matchingLinhCan = LINH_CAN_LIST.find((lc) => lc.element === element) || LINH_CAN_LIST[0];
          setSelectedLinhCan(matchingLinhCan);

          const updatedStats = {
            ...playerStats,
            name: name,
            element: element,
            level: Math.max(1, playerStats.level || 1),
            elementPoints: {
              KIM: element === ElementType.KIM ? 50 : 10,
              MOC: element === ElementType.MOC ? 50 : 10,
              THUY: element === ElementType.THUY ? 50 : 10,
              HOA: element === ElementType.HOA ? 50 : 10,
              THO: element === ElementType.THO ? 50 : 10,
            }
          };

          setPlayerStats(updatedStats);
          playerProfile.setSect(sect);
          setGameState("MONPHAI");

          saveGameToLocal(
            "MONPHAI",
            updatedStats,
            inventory,
            equippedItems,
            quests,
            hpPillCount,
            mpPillCount,
            breakthroughPillCount,
            demoVictory
          );
        }}
      />
    );
  }

  const unclaimedQuestsCount = quests.filter((q) => q.status === "COMPLETED").length;
  const unassignedPointsCount = playerLevelManager.attributes.unassignedPoints;
  const readyCauldronsCount = offlineCauldronManager
    .getSlots()
    .filter((_, idx) => offlineCauldronManager.isSlotFinished(idx)).length;

  const handleNavigateForgeTarget = (target: "INVENTORY" | "CRAFTING" | "ENHANCE" | "REFORGE") => {
    if (target === "CRAFTING") {
      setGameState("CRAFTING");
    } else {
      setGameState("GAME_WORLD");
      setActiveNavTab(target);
    }
  };

  const renderScreenContent = () => {
    if (gameState === "MONPHAI") {
      return (
        <MonphaiScreen
          playerGold={playerStats.gold}
          playerLevel={playerStats.level}
          equippedItems={equippedItems}
          onInitStarterEquipment={(starterSet) => {
            if (equippedItems.some((it) => it.slot === EquipmentSlotType.VU_KHI)) return;
            const existingIds = new Set([...equippedItems.map((i) => i.id), ...inventory.map((i) => i.id)]);
            const uniqueStarter = starterSet.map((it, idx) =>
              existingIds.has(it.id) ? { ...it, id: `${it.id}_${Date.now()}_${idx}` } : it
            );
            const nextEquipped = [...equippedItems, ...uniqueStarter];
            setEquippedItems(nextEquipped);
            saveGameToLocal(gameState, playerStats, inventory, nextEquipped, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
          }}
          onOpenForest={() => setGameState("FOREST")}
          onOpenCrafting={() => setGameState("CRAFTING")}
          onOpenWorldMap={() => setGameState("WORLD_MAP")}
          onOpenInventory={() => {
            setGameState("GAME_WORLD");
            setActiveNavTab("INVENTORY");
          }}
          onOpenCanvas={() => {
            setGameState("GAME_WORLD");
            setActiveNavTab("COMBAT");
          }}
          onOpenLeaderboard={() => {
            setGameState("GAME_WORLD");
            setActiveNavTab("LEADERBOARD");
          }}
          onQuest1Claimed={(gold, exp) => {
            handleAddRewards(exp, gold, 0, 0, []);
            setNotificationMessage(`🎉 Hoàn thành Nhiệm Vụ Sư Môn! Nhận +${gold} Vàng & +${exp} EXP!`);
          }}
          onReceiveRingItem={(ring) => {
            if (inventory.length >= 36) return false;
            const nextInv = [...inventory, ring];
            setInventory(nextInv);
            saveGameToLocal(gameState, playerStats, nextInv, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
            return true;
          }}
          onConsumeGold={(costGold) => {
            if (latestSnapshotRef.current.playerStats.gold < costGold) return false;
            commitStatsUpdate((prev) => ({ ...prev, gold: Math.max(0, prev.gold - costGold) }));
            return true;
          }}
          onGrantStoryRewards={(rewards) => {
            handleAddRewards(rewards.exp || 0, rewards.gold || 0, rewards.stones || 0, rewards.herbs || 0, []);
          }}
          questStep={questStep}
          setQuestStep={setQuestStep}
        />
      );
    }

    if (gameState === "FOREST") {
      return (
        <ForestScreen
          playerStats={playerStats}
          equippedItems={equippedItems}
          onAddRewards={handleAddRewards}
          onReturnToSect={() => {
            setQuestStep((prev) => Math.max(prev, 1));
            setGameState("MONPHAI");
          }}
          onWolvesDefeated={() => {
            setQuestStep((prev) => Math.max(prev, 1));
          }}
          onGoToCombat={() => {
            setGameState("GAME_WORLD");
            setActiveNavTab("COMBAT");
          }}
        />
      );
    }

    if (gameState === "CRAFTING") {
      return (
        <CraftingScreen
          playerLevel={playerStats.level}
          playerGold={playerStats.gold}
          playerStones={playerStats.stones}
          inventoryCount={inventory.length}
          onReturnToSect={() => {
            setGameState("MONPHAI");
          }}
          onOpenInventory={() => {
            setGameState("GAME_WORLD");
            setActiveNavTab("INVENTORY");
          }}
          onNavigateForge={(target) => {
            setGameState("GAME_WORLD");
            setActiveNavTab(target);
          }}
          onGlovesCrafted={() => {
            setQuestStep((prev) => Math.max(prev, 3));
          }}
          onItemCrafted={handleCraftingScreenItemCrafted}
          onEquipCraftedItem={(item) => {
            handleEquipItem(item);
          }}
        />
      );
    }

    if (gameState === "WORLD_MAP") {
      return (
        <WorldMapScreen
          playerLevel={playerStats.level}
          onOpenCity={(cityId) => {
            setSelectedCityId(cityId);
            setGameState("CITY");
          }}
          onOpenDungeon={(dungeonId) => {
            setSelectedDungeonId(dungeonId);
            setGameState("DUNGEON");
          }}
          onOpenInventory={() => {
            setGameState("GAME_WORLD");
            setActiveNavTab("INVENTORY");
          }}
          onOpenMonphai={() => setGameState("MONPHAI")}
          onOpenBossRush={() => setGameState("BOSS_RUSH")}
          onOpenForest={() => setGameState("FOREST")}
        />
      );
    }

    if (gameState === "BOSS_RUSH") {
      return (
        <BossRushScreen
          playerStats={playerStats}
          selectedLinhCan={selectedLinhCan || LINH_CAN_LIST[0]}
          inventory={inventory}
          equippedItems={equippedItems}
          onReturnToWorldMap={() => setGameState("WORLD_MAP")}
          onAddRewards={(exp, gold, stone, herb, items, killedEnemyName) => {
            handleAddRewards(exp, gold, stone, herb, items, killedEnemyName);
            setNotificationMessage("✨ Nhận phần thưởng Boss Rush thành công! Đã lưu vào túi đồ.");
          }}
        />
      );
    }

    if (gameState === "CITY") {
      return (
        <CityScreen
          cityId={selectedCityId}
          playerGold={playerStats.gold}
          playerLevel={playerStats.level}
          onPurchaseShopItem={handlePurchaseCityShopItem}
          onReturnToWorldMap={() => setGameState("WORLD_MAP")}
          onOpenInventory={() => {
            setGameState("GAME_WORLD");
            setActiveNavTab("INVENTORY");
          }}
          onOpenFeature={(feat) => {
            setGameState("GAME_WORLD");
            setActiveNavTab(feat);
          }}
        />
      );
    }

    if (gameState === "DUNGEON") {
      return (
        <DungeonScreen
          dungeonId={selectedDungeonId}
          gameDay={timeWeatherManager.getState().gameDay}
          playerStats={playerStats}
          onReturnToWorldMap={() => setGameState("WORLD_MAP")}
          onOpenInventory={() => {
            setGameState("GAME_WORLD");
            setActiveNavTab("INVENTORY");
          }}
          onGoToCombat={() => {
            setGameState("GAME_WORLD");
            setActiveNavTab("COMBAT");
          }}
          onAddRewards={handleAddRewards}
          onConsumeGold={(amt) => {
            if (latestSnapshotRef.current.playerStats.gold < amt) return false;
            commitStatsUpdate((prev) => ({ ...prev, gold: Math.max(0, prev.gold - amt) }));
            return true;
          }}
        />
      );
    }

    if (gameState === "PRACTICE_DUMMY") {
      return (
        <PracticeDummyScreen
          playerStats={playerStats}
          equippedItems={equippedItems}
          onReturn={() => {
            setGameState("GAME_WORLD");
            setActiveNavTab("COMBAT");
          }}
        />
      );
    }

    return (
      <main className="flex-1 max-w-7xl w-full mx-auto flex flex-col gap-5 p-3 sm:p-4 md:p-6">
        {/* Main interface component with Jade-style decorative borders */}
        <div className="flex flex-col gap-4 md:gap-6 w-full border-2 border-emerald-600/50 rounded-2xl p-2.5 sm:p-4 lg:p-6 bg-slate-950/60 backdrop-blur-xl shadow-[0_0_35px_rgba(16,185,129,0.08)] ring-1 ring-emerald-500/20 relative">
          {/* Subtle Jade Luster Top Flare */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent pointer-events-none rounded-t-2xl" />

          {/* Active module content */}
          <div className="w-full">
              {activeNavTab === "LEADERBOARD" && (
                <LeaderboardScreen
                  playerStats={playerStats}
                  equippedItems={equippedItems}
                  selectedLinhCanElement={selectedLinhCan?.element}
                  onRewardGoldAndStones={(gold, stones) => {
                    commitStatsUpdate((prev) => ({
                      ...prev,
                      gold: prev.gold + gold,
                      stones: prev.stones + stones,
                    }));
                  }}
                  onAddBreakthroughPills={(c) => {
                    const nextBt = latestSnapshotRef.current.breakthroughPillCount + c;
                    setBreakthroughPillCount(nextBt);
                    const s = latestSnapshotRef.current;
                    saveGameToLocal(s.gameState, s.playerStats, s.inventory, s.equippedItems, s.quests, s.hpPillCount, s.mpPillCount, nextBt, s.demoVictory);
                  }}
                  onAddExp={(exp) => {
                    if (exp > 0) playerLevelManager.addExp(exp);
                    commitStatsUpdate((prev) => ({
                      ...prev,
                      exp: Math.min(prev.maxExp, prev.exp + exp),
                    }));
                  }}
                  onAddMessage={(m) => setNotificationMessage(m)}
                />
              )}
              {activeNavTab === "QUESTS" && (
                <QuestsScreen
                  quests={quests}
                  playerStats={playerStats}
                  onClaimQuestReward={handleClaimQuestReward}
                  onGenerateAIQuests={handleGenerateAIQuests}
                  isGeneratingQuests={isGeneratingQuests}
                  onAddQuest={handleAddQuest}
                  onGoToCombat={() => {
                    setGameState("GAME_WORLD");
                    setActiveNavTab("COMBAT");
                  }}
                />
              )}
              {activeNavTab === "ACHIEVEMENTS" && (
                <AchievementsScreen
                  playerStats={playerStats}
                  onRewardGoldAndStones={(gold, stones) => {
                    commitStatsUpdate((prev) => ({
                      ...prev,
                      gold: prev.gold + gold,
                      stones: prev.stones + stones,
                    }));
                    setNotificationMessage(`🏆 Nhận phần thưởng Thành Tựu: +${gold} Vàng, +${stones} Đá Cường Hóa!`);
                  }}
                  onUpdateTitle={(newTitle) => {
                    const formatted = formatTitleWithRealm(newTitle, playerStats.level);
                    commitStatsUpdate((prev) => ({ ...prev, title: formatted }));
                    setNotificationMessage(`👑 Đã trang bị Danh Hiệu Thành Tựu: "${formatted}"!`);
                  }}
                />
              )}
              {activeNavTab === "COMBAT" && (
                <CultivationCanvas
                  playerStats={playerStats}
                  currentLinhCan={selectedLinhCan || LINH_CAN_LIST[0]}
                  equippedItems={equippedItems}
                  inventory={inventory}
                  onAddRewards={handleAddRewards}
                  onBossDefeated={handleBossDefeated}
                  isMeditating={isMeditating}
                  onQuickSwapSets={(nextEquipped, nextInventory) => {
                    setEquippedItems(nextEquipped);
                    setInventory(nextInventory);
                    saveGameToLocal(gameState, playerStats, nextInventory, nextEquipped, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
                  }}
                  onUpdateHpMp={handleUpdateHpMp}
                  onGainSkillMasteryXp={handleGainSkillMasteryXp}
                  globalSoundEnabled={soundEnabled}
                  onToggleGlobalSound={handleToggleSound}
                  quests={quests}
                  onNavigateToTab={(tab) => {
                    setActiveNavTab(tab as AppNavTab);
                  }}
                  onNavigateToGameState={(st) => {
                    setGameState(st as AppGameState);
                  }}
                  touchLayoutEditMode={touchLayoutEditMode}
                  onExitTouchLayoutEdit={() => setTouchLayoutEditMode(false)}
                />
              )}

              {activeNavTab === "INVENTORY" && (
                <Inventory
                  playerStats={playerStats}
                  inventory={inventory}
                  equippedItems={equippedItems}
                  onEquipItem={handleEquipItem}
                  onUnequipItem={handleUnequipItem}
                  onEnhanceItem={handleEnhanceItem}
                  onSellItem={handleSellItem}
                  onSellMultipleItems={handleSellMultipleItems}
                  onBatchSalvageItems={handleBatchSalvageItems}
                  onQuickSwapSets={(nextEquipped, nextInventory) => {
                    setEquippedItems(nextEquipped);
                    setInventory(nextInventory);
                    saveGameToLocal(gameState, playerStats, nextInventory, nextEquipped, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
                  }}
                  onOpenAlchemy={() => setActiveNavTab("ALCHEMY")}
                  onNavigateToForge={(target) => handleNavigateForgeTarget(target)}
                  onCraftQuickPill={handleCraftQuickPill}
                  onReceiveCraftedItem={(craftedItem) => {
                    if (inventory.length >= 36) {
                      setNotificationMessage("⚠️ Túi Trữ Vật đã đầy (36/36)! Hãy dọn túi trước khi đổi Boss Token.");
                      return false;
                    }
                    const nextInv = [...inventory, craftedItem];
                    setInventory(nextInv);
                    saveGameToLocal(gameState, playerStats, nextInv, equippedItems, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
                    setNotificationMessage(`🏺 Đổi thành công trang bị Bộ Set [${craftedItem.name}]!`);
                    return true;
                  }}
                  onAddMessage={(m) => setNotificationMessage(m)}
                />
              )}

              {activeNavTab === "MEDITATION" && (
                <MeditationPanel
                  playerStats={playerStats}
                  isMeditating={isMeditating}
                  onToggleMeditation={() => setIsMeditating(!isMeditating)}
                  onAddHerbPotion={handleAddHerbPotion}
                  onBuyItem={handleBuyItem}
                  breakthroughPillCount={breakthroughPillCount}
                  hpPillCount={hpPillCount}
                  mpPillCount={mpPillCount}
                  onConsumePill={handleConsumePill}
                  equippedItems={equippedItems}
                  inventory={inventory}
                  currentLinhCan={selectedLinhCan || undefined}
                  onSwitchElement={(el) => {
                    commitStatsUpdate((p) => ({ ...p, element: el }));
                    const matching = LINH_CAN_LIST.find((lc) => lc.element === el);
                    if (matching) setSelectedLinhCan(matching);
                  }}
                  onQuickSwapSets={(nextEquipped, nextInventory) => {
                    setEquippedItems(nextEquipped);
                    setInventory(nextInventory);
                    saveGameToLocal(gameState, playerStats, nextInventory, nextEquipped, quests, hpPillCount, mpPillCount, breakthroughPillCount, demoVictory);
                  }}
                  onForgeItem={handleForgeItem}
                  onUpgradeCongPhap={handleUpgradeCongPhap}
                  onEquipPet={handleEquipPet}
                  onDistributePoints={handleDistributePoints}
                  onUnlockActiveSkill={handleUnlockActiveSkill}
                  onEquipActiveSkill={handleEquipActiveSkill}
                  onClaimBossMilestone={handleClaimBossMilestone}
                  onUpgradeArray={handleUpgradeSpiritArray}
                  onClaimBasinReward={handleClaimSpiritBasin}
                />
              )}

              {activeNavTab === "ARENA" && (
                <ArenaScreen
                  playerStats={playerStats}
                  equippedItems={Object.values(equippedItems).filter(Boolean) as Item[]}
                  selectedLinhCanElement={selectedLinhCan?.element}
                  onRewardGoldAndStones={(gold, stones) => {
                    commitStatsUpdate((prev) => ({
                      ...prev,
                      gold: prev.gold + gold,
                      stones: prev.stones + stones,
                    }));
                  }}
                  onAddBreakthroughPills={(c) => {
                    const nextBt = latestSnapshotRef.current.breakthroughPillCount + c;
                    setBreakthroughPillCount(nextBt);
                    const s = latestSnapshotRef.current;
                    saveGameToLocal(s.gameState, s.playerStats, s.inventory, s.equippedItems, s.quests, s.hpPillCount, s.mpPillCount, nextBt, s.demoVictory);
                  }}
                  onAddExp={(exp) => {
                    if (exp > 0) playerLevelManager.addExp(exp);
                    commitStatsUpdate((prev) => ({
                      ...prev,
                      exp: Math.min(prev.maxExp, prev.exp + exp),
                    }));
                  }}
                  onAddMessage={(m) => setNotificationMessage(m)}
                />
              )}

              {activeNavTab === "TOWER" && (
                <ThongThienThapScreen
                  playerStats={playerStats}
                  equippedItems={equippedItems}
                  selectedLinhCanElement={selectedLinhCan?.element}
                  onAddRewards={(exp, gold, stones, herbs, items) => {
                    handleAddRewards(exp, gold, stones, herbs, items || []);
                  }}
                  onAddBreakthroughPills={(c) => {
                    const nextBt = latestSnapshotRef.current.breakthroughPillCount + c;
                    setBreakthroughPillCount(nextBt);
                    const s = latestSnapshotRef.current;
                    saveGameToLocal(s.gameState, s.playerStats, s.inventory, s.equippedItems, s.quests, s.hpPillCount, s.mpPillCount, nextBt, s.demoVictory);
                  }}
                  onAddMessage={(m) => setNotificationMessage(m)}
                />
              )}

              {activeNavTab === "CHAR_STATS" && (
                <CharacterStatsScreen
                  onAddMessage={(m) => setNotificationMessage(m)}
                  resetPillCount={Math.floor(playerStats.stones / 5)}
                  onConsumeResetPill={() => {
                    if (latestSnapshotRef.current.playerStats.stones < 5) return false;
                    commitStatsUpdate((prev) => ({ ...prev, stones: Math.max(0, prev.stones - 5) }));
                    return true;
                  }}
                  playerStats={playerStats}
                  equippedItems={equippedItems}
                  onOpenFreeTalentsModal={() => setShowFreeTalentsModal(true)}
                  onOpenVkqtScreen={() => setActiveNavTab("VKQT")}
                  onBoostToLevel100={handleBoostToLevel100}
                />
              )}

              {activeNavTab === "MERIDIAN" && (
                <MeridianScreen
                  onAddMessage={(m) => setNotificationMessage(m)}
                />
              )}

              {activeNavTab === "DANDIEN" && (
                <DanDienScreen
                  onAddMessage={(m) => setNotificationMessage(m)}
                />
              )}

              {activeNavTab === "ENHANCE" && (
                <EnhanceScreen
                  onAddMessage={(m) => setNotificationMessage(m)}
                  inventoryItems={inventory}
                  equippedItems={Object.values(equippedItems).filter(Boolean) as Item[]}
                  stonesCount={playerStats.stones}
                  goldCount={playerStats.gold}
                  onConsumeMaterials={(stones, gold) => {
                    if (!handleConsumeEquipmentUpgradeMaterials(stones, gold)) return false;
                    achievementManager.incrementEnhance();
                    return true;
                  }}
                  onUpdateItem={handleUpdateEnhancedOrReforgedItem}
                  onNavigateForge={(target) => handleNavigateForgeTarget(target)}
                />
              )}

              {activeNavTab === "REFORGE" && (
                <ReforgeScreen
                  onAddMessage={(m) => setNotificationMessage(m)}
                  inventoryItems={inventory}
                  equippedItems={Object.values(equippedItems).filter(Boolean) as Item[]}
                  reforgeStonesCount={playerStats.stones}
                  lockStonesCount={Math.max(0, playerStats.stones)}
                  goldCount={playerStats.gold}
                  onConsumeMaterials={(reforgeStones, lockStones, gold) => {
                    if (!handleConsumeEquipmentUpgradeMaterials(reforgeStones + lockStones, gold)) return false;
                    achievementManager.incrementReforge();
                    return true;
                  }}
                  onUpdateItem={handleUpdateEnhancedOrReforgedItem}
                  onNavigateForge={(target) => handleNavigateForgeTarget(target)}
                />
              )}

              {activeNavTab === "COMPANIONS" && (
                <CompanionScreen
                  onAddMessage={(m) => setNotificationMessage(m)}
                  goldCount={playerStats.gold}
                  herbsCount={playerStats.herbs}
                  onConsumeTrainingCost={(gold, herbs) => {
                    const snapStats = latestSnapshotRef.current.playerStats;
                    if (snapStats.gold < gold || snapStats.herbs < herbs) return false;
                    commitStatsUpdate((prev) => ({
                      ...prev,
                      gold: Math.max(0, prev.gold - gold),
                      herbs: Math.max(0, prev.herbs - herbs),
                    }));
                    return true;
                  }}
                  onGrantQuestRewards={(rewards) => {
                    handleAddRewards(rewards.exp || 0, rewards.gold || 0, rewards.stones || 0, rewards.herbs || 0, []);
                  }}
                />
              )}
              {activeNavTab === "PETS" && (
                <PetScreen
                  playerElement={selectedLinhCan?.element || playerStats.element}
                  playerLevel={playerStats.level}
                  onAddRewards={(exp, gold, stones, herbs, items) => {
                    handleAddRewards(exp, gold, stones, herbs, items || []);
                  }}
                  onAddMessage={(m) => setNotificationMessage(m)}
                />
              )}
              {activeNavTab === "LIBRARY" && (
                <MartialLibraryScreen onAddMessage={(m) => setNotificationMessage(m)} />
              )}
              {activeNavTab === "VKQT" && <VanKiemQuyTongScreen />}
              {activeNavTab === "FISHING" && (
                <FishingScreen
                  onRewardGold={(amt) => {
                    commitStatsUpdate((prev) => ({ ...prev, gold: prev.gold + amt }));
                    achievementManager.incrementFishCaught(1);
                  }}
                />
              )}
              {activeNavTab === "CHESS" && (
                <ChessScreen
                  onRewardGold={(amt) => {
                    commitStatsUpdate((prev) => ({ ...prev, gold: prev.gold + amt }));
                    achievementManager.incrementChessWin();
                  }}
                />
              )}
              {activeNavTab === "COOKING" && (
                <CookingScreen
                  herbsCount={playerStats.herbs}
                  onConsumeHerbs={(amt) => {
                    if (latestSnapshotRef.current.playerStats.herbs >= amt) {
                      commitStatsUpdate((prev) => ({ ...prev, herbs: prev.herbs - amt }));
                      return true;
                    }
                    return false;
                  }}
                  onAddHpPills={(c) => {
                    const nextHp = latestSnapshotRef.current.hpPillCount + c;
                    setHpPillCount(nextHp);
                    achievementManager.incrementPillsCrafted(c);
                    const s = latestSnapshotRef.current;
                    saveGameToLocal(s.gameState, s.playerStats, s.inventory, s.equippedItems, s.quests, nextHp, s.mpPillCount, s.breakthroughPillCount, s.demoVictory);
                  }}
                  onAddMpPills={(c) => {
                    const nextMp = latestSnapshotRef.current.mpPillCount + c;
                    setMpPillCount(nextMp);
                    achievementManager.incrementPillsCrafted(c);
                    const s = latestSnapshotRef.current;
                    saveGameToLocal(s.gameState, s.playerStats, s.inventory, s.equippedItems, s.quests, s.hpPillCount, nextMp, s.breakthroughPillCount, s.demoVictory);
                  }}
                />
              )}
              {activeNavTab === "ALCHEMY" && (
                <AlchemyScreen
                  playerLevel={playerStats.level}
                  playerGold={playerStats.gold}
                  herbsCount={playerStats.herbs}
                  stonesCount={playerStats.stones}
                  onConsumeMaterials={(h, s, g = 0) => {
                    const cur = latestSnapshotRef.current.playerStats;
                    if (cur.herbs >= h && cur.stones >= s && cur.gold >= g) {
                      commitStatsUpdate((prev) => ({
                        ...prev,
                        herbs: prev.herbs - h,
                        stones: prev.stones - s,
                        gold: prev.gold - g,
                      }));
                      return true;
                    }
                    return false;
                  }}
                  onAddHpPills={(c) => {
                    const nextHp = latestSnapshotRef.current.hpPillCount + c;
                    setHpPillCount(nextHp);
                    achievementManager.incrementPillsCrafted(c);
                    const s = latestSnapshotRef.current;
                    saveGameToLocal(s.gameState, s.playerStats, s.inventory, s.equippedItems, s.quests, nextHp, s.mpPillCount, s.breakthroughPillCount, s.demoVictory);
                  }}
                  onAddMpPills={(c) => {
                    const nextMp = latestSnapshotRef.current.mpPillCount + c;
                    setMpPillCount(nextMp);
                    achievementManager.incrementPillsCrafted(c);
                    const s = latestSnapshotRef.current;
                    saveGameToLocal(s.gameState, s.playerStats, s.inventory, s.equippedItems, s.quests, s.hpPillCount, nextMp, s.breakthroughPillCount, s.demoVictory);
                  }}
                  onAddBreakthroughPills={(c) => {
                    const nextBt = latestSnapshotRef.current.breakthroughPillCount + c;
                    setBreakthroughPillCount(nextBt);
                    const s = latestSnapshotRef.current;
                    saveGameToLocal(s.gameState, s.playerStats, s.inventory, s.equippedItems, s.quests, s.hpPillCount, s.mpPillCount, nextBt, s.demoVictory);
                  }}
                  onAddZhenQi={(amt) => {
                    meridianSystem.addZhenQi(amt);
                  }}
                  onAddExp={(amt) => {
                    if (amt > 0) playerLevelManager.addExp(amt);
                    commitStatsUpdate((prev) => ({
                      ...prev,
                      exp: Math.min(prev.maxExp, prev.exp + amt),
                    }));
                  }}
                  onAddPetExp={(amt) => {
                    const activePet = petManager.getActivePet();
                    if (activePet) {
                      petManager.addPetExp(activePet.id, amt, 15);
                    }
                  }}
                  onFullRestore={() => {
                    commitStatsUpdate((prev) => ({
                      ...prev,
                      hp: prev.maxHp,
                      mp: prev.maxMp,
                    }));
                  }}
                  onHarvestPills={(res) => {
                    const snap = latestSnapshotRef.current;
                    const nextHpPills = snap.hpPillCount + (res.hpPills || 0);
                    const nextMpPills = snap.mpPillCount + (res.mpPills || 0);
                    const nextBtPills = snap.breakthroughPillCount + (res.breakthroughPills || 0);
                    if (res.hpPills > 0) setHpPillCount(nextHpPills);
                    if (res.mpPills > 0) setMpPillCount(nextMpPills);
                    if (res.breakthroughPills > 0) setBreakthroughPillCount(nextBtPills);
                    const totalPills =
                      res.hpPills +
                      res.mpPills +
                      res.breakthroughPills +
                      (res.outputType === "PET_PILL" ? res.outputCount : 0);
                    if (totalPills > 0) achievementManager.incrementPillsCrafted(totalPills);

                    if (res.expGained > 0) {
                      playerLevelManager.addExp(res.expGained);
                    }
                    if (res.zhenQiGained > 0) {
                      meridianSystem.addZhenQi(res.zhenQiGained);
                    }
                    if (res.petExpGained > 0) {
                      const activePet = petManager.getActivePet();
                      if (activePet) {
                        petManager.addPetExp(activePet.id, res.petExpGained, 15);
                      }
                    }

                    const nextStats: PlayerStats = {
                      ...snap.playerStats,
                      gold: snap.playerStats.gold + res.goldGained,
                      exp: Math.min(snap.playerStats.maxExp, snap.playerStats.exp + res.expGained),
                    };
                    if (res.goldGained > 0 || res.expGained > 0) {
                      setPlayerStats(nextStats);
                    }
                    saveGameToLocal(
                      snap.gameState,
                      nextStats,
                      snap.inventory,
                      snap.equippedItems,
                      snap.quests,
                      nextHpPills,
                      nextMpPills,
                      nextBtPills,
                      snap.demoVictory
                    );
                  }}
                  onAddMessage={(m) => setNotificationMessage(m)}
                  hpPillCount={hpPillCount}
                  mpPillCount={mpPillCount}
                  breakthroughPillCount={breakthroughPillCount}
                  onNavigateToGarden={() => setActiveNavTab("GARDEN")}
                  onNavigateToInventory={() => setActiveNavTab("INVENTORY")}
                />
              )}

              {activeNavTab === "GARDEN" && (
                <SpiritGardenScreen
                  playerLevel={playerStats.level}
                  playerGold={playerStats.gold}
                  herbsCount={playerStats.herbs}
                  stonesCount={playerStats.stones}
                  onConsumeGold={(amt) => {
                    if (latestSnapshotRef.current.playerStats.gold >= amt) {
                      commitStatsUpdate((prev) => ({ ...prev, gold: prev.gold - amt }));
                      return true;
                    }
                    return false;
                  }}
                  onHarvestRewards={(result) => {
                    const snap = latestSnapshotRef.current;
                    const nextStats: PlayerStats = {
                      ...snap.playerStats,
                      herbs: snap.playerStats.herbs + result.herbs,
                      stones: snap.playerStats.stones + result.stones,
                      exp: Math.min(snap.playerStats.maxExp, snap.playerStats.exp + result.exp),
                    };
                    const nextBtPills = snap.breakthroughPillCount + (result.breakthroughPills || 0);
                    setPlayerStats(nextStats);
                    if (result.breakthroughPills > 0) {
                      setBreakthroughPillCount(nextBtPills);
                    }
                    if (result.zhenQi > 0) {
                      meridianSystem.addZhenQi(result.zhenQi);
                    }
                    if (result.exp > 0) {
                      playerLevelManager.addExp(result.exp);
                    }
                    saveGameToLocal(
                      snap.gameState,
                      nextStats,
                      snap.inventory,
                      snap.equippedItems,
                      snap.quests,
                      snap.hpPillCount,
                      snap.mpPillCount,
                      nextBtPills,
                      snap.demoVictory
                    );
                    setNotificationMessage(
                      `🌾 Thu hoạch: +${result.herbs} Thảo Dược, +${result.stones} Đá, +${result.exp} EXP!`
                    );
                  }}
                  onNavigateToAlchemy={() => setActiveNavTab("ALCHEMY")}
                />
              )}

              {activeNavTab === "EXPEDITIONS" && (
                <OfflineExpeditionScreen
                  playerLevel={playerStats.level}
                  onApplyRewards={(rewards) => {
                    const snap = latestSnapshotRef.current;
                    const nextStats: PlayerStats = {
                      ...snap.playerStats,
                      gold: snap.playerStats.gold + rewards.gold,
                      stones: snap.playerStats.stones + rewards.stones,
                      herbs: snap.playerStats.herbs + rewards.herbs,
                      exp: Math.min(snap.playerStats.maxExp, snap.playerStats.exp + rewards.exp),
                    };
                    const nextBtPills = snap.breakthroughPillCount + (rewards.breakthroughPills || 0);
                    const bagFullForEquip = Boolean(rewards.equipment && snap.inventory.length >= 36);
                    const nextInv =
                      rewards.equipment && snap.inventory.length < 36
                        ? [...snap.inventory, rewards.equipment]
                        : snap.inventory;
                    setPlayerStats(nextStats);
                    if (rewards.breakthroughPills > 0) {
                      setBreakthroughPillCount(nextBtPills);
                    }
                    if (rewards.zhenQi > 0) {
                      meridianSystem.addZhenQi(rewards.zhenQi);
                    }
                    if (rewards.equipment && snap.inventory.length < 36) {
                      setInventory(nextInv);
                    }
                    if (rewards.exp > 0) {
                      playerLevelManager.addExp(rewards.exp);
                    }
                    saveGameToLocal(
                      snap.gameState,
                      nextStats,
                      nextInv,
                      snap.equippedItems,
                      snap.quests,
                      snap.hpPillCount,
                      snap.mpPillCount,
                      nextBtPills,
                      snap.demoVictory
                    );
                    setNotificationMessage(
                      bagFullForEquip
                        ? `🧭 Thu hoạch thám hiểm: +${rewards.gold} Vàng, +${rewards.exp} EXP, +${rewards.stones} Đá (Túi đầy, không thể nhận ${rewards.equipment?.name})!`
                        : `🧭 Thu hoạch thám hiểm: +${rewards.gold} Vàng, +${rewards.exp} EXP, +${rewards.stones} Đá!`
                    );
                  }}
                />
              )}
              {activeNavTab === "MENU" && (
                <MenuHubScreen
                  playerLevel={playerStats.level}
                  soundEnabled={soundEnabled}
                  onToggleSound={handleToggleSound}
                  onNavigateTab={(tab) => setActiveNavTab(tab)}
                  onNavigateState={(st) => setGameState(st)}
                  onOpenFreeTalentsModal={() => {
                    setShowFreeTalentsModal(true);
                    soundEffects.playClick();
                  }}
                  onOpenStory={() => {
                    setShowStoryModal(true);
                    soundEffects.playClick();
                  }}
                  onOpenBackupModal={() => {
                    setShowBackupModal(true);
                    soundEffects.playClick();
                  }}
                  onOpenToastHistory={() => setShowToastHistoryModal(true)}
                  onReplayTutorial={() => {
                    navigateRoute({ gameState: "GAME_WORLD", navTab: "COMBAT" });
                    setShowTutorial(true);
                  }}
                  onOpenTouchLayoutEditor={() => {
                    updateUiSettings({ touchControlsMode: "ON" });
                    setTouchLayoutEditMode(true);
                    navigateRoute({ gameState: "GAME_WORLD", navTab: "COMBAT" });
                  }}
                  onResetGame={handleResetGame}
                  toastLogCount={toastLogs.length}
                  unclaimedQuestsCount={unclaimedQuestsCount}
                  readyCauldronsCount={readyCauldronsCount}
                />
              )}
            </div>
          </div>
      </main>
    );
  };

  return (
    <>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-amber-500 selection:text-slate-950 font-sans relative overflow-x-clip pb-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(15,23,42,0.8)_0%,transparent_100%)] pointer-events-none" />

        {/* TOP HEADER STATUS PANEL (Compact Combat HUD controlled by uiSettings.showCombatHud) */}
        <HeaderStatusPanel
          playerStats={playerStats}
          equippedItems={equippedItems}
          selectedLinhCan={selectedLinhCan}
          elementColorName={getElementColorName()}
          breakthroughPillCount={breakthroughPillCount}
          onOpenBreakthroughModal={() => {
            enqueueSystemModal("BREAKTHROUGH", true);
            soundEffects.playBreakthrough();
          }}
          isDailyRewardAvailable={isDailyRewardAvailable}
          onOpenDailyLoginModal={() => {
            enqueueSystemModal("DAILY_LOGIN", true);
            soundEffects.playClick();
          }}
          onOpenFreeTalentsModal={() => {
            setShowFreeTalentsModal(true);
            soundEffects.playClick();
          }}
          onOpenStory={() => {
            setShowStoryModal(true);
            soundEffects.playClick();
          }}
          onOpenToastHistory={() => {
            setShowToastHistoryModal(true);
            soundEffects.playClick();
          }}
          toastLogCount={toastLogs.length}
        />

        {/* ACTIVE VIEWPORT SCREEN */}
        <div className="flex-1 w-full flex flex-col">
          {renderScreenContent()}
        </div>

        {/* COMPACT FOOTER (hidden on full-canvas World Map / Boss Rush) */}
        {gameState !== "WORLD_MAP" && gameState !== "BOSS_RUSH" && (
          <footer className="bg-slate-900/40 border-t border-slate-800/30 text-center py-2.5 text-caption font-mono text-slate-500">
            Kiếm Hiệp Ngũ Hành Truyền Kỳ &bull; Tu Tiên ARPG &bull; 2026
          </footer>
        )}

        {/* SINGLE-TIER 5-TAB BOTTOM NAVIGATION + CONTEXTUAL SUB-TABS */}
        <UnifiedGameNav
          route={route}
          playerLevel={playerStats.level}
          onNavigateRoute={(next) => navigateRoute(next)}
          inventoryCount={inventory.length}
          unclaimedQuestsCount={unclaimedQuestsCount}
          unassignedPointsCount={unassignedPointsCount}
          readyCauldronsCount={readyCauldronsCount}
        />
      </div>

      {/* STACKED TOAST QUEUE + NOTIFICATION HISTORY LOG */}
      <ToastStack
        toasts={toasts}
        onDismiss={(id) => {
          setToasts((curr) => curr.filter((t) => t.id !== id));
          const timer = toastTimersRef.current.get(id);
          if (timer) {
            window.clearTimeout(timer);
            toastTimersRef.current.delete(id);
          }
        }}
      />
      <ToastHistoryModal
        isOpen={showToastHistoryModal}
        onClose={() => setShowToastHistoryModal(false)}
        logs={toastLogs}
        onClear={() => setToastLogs([])}
      />

      {/* QUEUED SYSTEM MODALS (Rendered one at a time via modalQueue) */}
      {activeQueuedModal === "OFFLINE_REWARDS" && offlineRewards && (
        <OfflineSeclusionModal
          rewards={offlineRewards}
          onClaim={(mult) => {
            handleClaimOfflineRewards(mult);
            closeSystemModal("OFFLINE_REWARDS");
          }}
          onClose={() => closeSystemModal("OFFLINE_REWARDS")}
        />
      )}

      {activeQueuedModal === "DAILY_LOGIN" && (
        <DailyLoginModal
          lastDailyClaim={lastDailyClaim}
          dailyStreak={dailyStreak}
          onClaim={handleClaimDailyReward}
          onClaimStreakMilestone={handleClaimStreakMilestone}
          onClose={() => closeSystemModal("DAILY_LOGIN")}
        />
      )}

      {activeQueuedModal === "ENCOUNTER" && activeEncounter && (
        <EncounterModal
          encounter={activeEncounter}
          requirementCtx={{
            level: playerStats.level,
            gold: playerStats.gold,
            stones: playerStats.stones,
            herbs: playerStats.herbs,
            hpPills: hpPillCount,
            daoTam: playerStoryState.getState().daoTam,
            storyFlags: playerStoryState.getState().storyFlags,
            sect: (playerProfile.getData().monPhai as SectName) || undefined,
          }}
          onClose={() => closeSystemModal("ENCOUNTER")}
          onApplyRewards={(rewards, penalty, effects, consume) =>
            handleApplyEncounterRewards(rewards, penalty, effects, consume)
          }
        />
      )}

      {activeQueuedModal === "BREAKTHROUGH" && (
        <BreakthroughGame
          currentLevel={playerStats.level}
          onSuccess={handleBreakthroughSuccess}
          onFailure={handleBreakthroughFailure}
          onClose={() => closeSystemModal("BREAKTHROUGH")}
          hasPill={breakthroughPillCount > 0}
          onUsePill={() => setBreakthroughPillCount((prev) => Math.max(0, prev - 1))}
        />
      )}

      {/* FINAL DEMO COMPLETED REPORT VICTORY */}
      <Modal
        isOpen={demoVictory}
        onClose={() => {
          setDemoVictory(false);
          soundEffects.playClick();
        }}
        size="lg"
        zIndexClass="z-[100]"
        panelClassName="border-amber-400/40"
        title={
          <span className="flex items-center gap-2 text-amber-300 font-serif uppercase">
            <Award className="w-5 h-5" />
            Đắc Đạo Thành Công!
          </span>
        }
      >
        <div className="p-6 text-center space-y-5">
          <p className="text-body text-slate-300 font-serif">
            Hoàn thành thử thách đạt Luyện Khí Tầng 10 — Phẩm chất Tu Sĩ SSS.
          </p>
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 text-left font-mono text-caption grid grid-cols-2 gap-3 text-slate-300">
            <div>
              <span className="text-slate-400">Đạo Hữu:</span>{" "}
              <strong className="text-amber-200">{playerStats.name}</strong>
            </div>
            <div>
              <span className="text-slate-400">Linh Căn:</span>{" "}
              <strong className="text-amber-200">{selectedLinhCan?.element}</strong>
            </div>
            <div>
              <span className="text-slate-400">Công Lực (ATK):</span>{" "}
              <strong className="text-amber-300">{computedPlayerPower.totalAtk}</strong>
            </div>
            <div>
              <span className="text-slate-400">Vàng Tích Lũy:</span>{" "}
              <strong className="text-amber-400">{playerStats.gold}v</strong>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setDemoVictory(false);
                soundEffects.playClick();
              }}
              className="flex-1 min-h-[44px] bg-slate-800 hover:bg-slate-700 text-slate-200 font-serif text-body font-bold py-2.5 rounded-xl transition cursor-pointer"
            >
              Tiếp Tục Vô Tận
            </button>
            <button
              type="button"
              onClick={executeResetGame}
              className="flex-1 min-h-[44px] bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-serif text-body font-black py-2.5 rounded-xl shadow-lg transition cursor-pointer"
            >
              Tái Sinh (Reset)
            </button>
          </div>
        </div>
      </Modal>

      {/* IN-APP RESET GAME CONFIRMATION MODAL */}
      <Modal
        isOpen={showResetConfirmModal}
        onClose={() => {
          soundEffects.playClick();
          setShowResetConfirmModal(false);
        }}
        size="md"
        zIndexClass="z-[80]"
        panelClassName="border-2 border-rose-500/50"
        title={
          <span className="flex items-center gap-2 text-rose-300 font-serif">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            Mơ Lại Giấc Mơ (Tái Sinh)
          </span>
        }
      >
        <div className="p-5 space-y-4">
          <p className="text-body font-serif text-slate-200 leading-relaxed bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            Hành động này sẽ xóa toàn bộ tiến trình nhân vật hiện tại (cấp độ, trang bị, tài nguyên) để đạo hữu đặt lại Tiên Danh và chọn Môn Phái mới. Đạo hữu chắc chắn muốn tiếp tục?
          </p>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                setShowResetConfirmModal(false);
              }}
              className="px-4 py-2 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-serif font-bold text-body transition cursor-pointer"
            >
              Giữ Lại Tiến Trình
            </button>
            <button
              type="button"
              onClick={executeResetGame}
              className="px-4 py-2 min-h-[44px] rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-serif font-black text-body shadow-lg transition cursor-pointer"
            >
              Xác Nhận Tái Sinh
            </button>
          </div>
        </div>
      </Modal>

      {/* OFFLINE SAVE BACKUP & RESTORE MODAL */}
      {showBackupModal && (
        <OfflineBackupModal
          onClose={() => setShowBackupModal(false)}
          onRestoreSuccess={() => {
            setShowBackupModal(false);
          }}
        />
      )}

      {/* FREE TALENTS (THIÊN PHÚ TỰ TẠI) MODAL */}
      <FreeTalentsModal
        isOpen={showFreeTalentsModal}
        onClose={() => setShowFreeTalentsModal(false)}
        playerLevel={playerStats.level}
        selectedTalents={playerStats.selectedTalents || {}}
        onSelectTalent={handleSelectFreeTalent}
        onResetTalents={handleResetTalents}
        playerGold={playerStats.gold}
        playerStones={playerStats.stones}
      />

      {/* CHAPTER I STORY DIALOGUE MODAL */}
      {showStoryModal && (() => {
        const storySnap = playerStoryState.getState();
        const node =
          getStoryNodeById(storySnap.activeStoryNodeId) ||
          getStoryNodeById("ch1_n1");
        const sect = (playerProfile.getData().monPhai as SectName) || undefined;
        return node ? (
          <StoryDialogueModal
            isOpen={showStoryModal}
            onClose={() => setShowStoryModal(false)}
            mode={{ type: "CHAPTER", node, sect }}
            daoTam={storySnap.daoTam}
            onSelectChoice={(choice: StoryChoice, currentNodeId?: string) => {
              if (choice.daoTamDelta) {
                playerStoryState.addDaoTam(choice.daoTamDelta);
              }
              if (choice.setFlags && choice.setFlags.length > 0) {
                playerStoryState.setFlags(choice.setFlags);
              }
              if (currentNodeId) {
                playerStoryState.completeStoryNode(currentNodeId, choice.nextNodeId || null);
                questEventBus.emit("STORY", { nodeId: currentNodeId });
              }
              if (choice.rewards) {
                handleAddRewards(
                  choice.rewards.exp || 0,
                  choice.rewards.gold || 0,
                  choice.rewards.stones || 0,
                  choice.rewards.herbs || 0,
                  []
                );
              }
              if (!choice.nextNodeId) {
                setShowStoryModal(false);
                setNotificationMessage("📜 Đã hoàn tất Chương I: Bóng Tối Lôi Kiếp! Lựa chọn Đạo Tâm đã được khắc ghi.");
              } else {
                soundEffects.playClick();
              }
            }}
          />
        ) : null;
      })()}

      {/* 5-STEP INTERACTIVE ONBOARDING TUTORIAL */}
      <OnboardingTutorial
        isOpen={showTutorial}
        onComplete={() => {
          setShowTutorial(false);
          updateUiSettings({ completedTutorial: true });
        }}
      />
    </>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { ElementType, Item, Rarity, EquipmentSlotType, LinhCanConfig, PlayerStats } from "../types";
import { BOSSES_LIST, BossData } from "../utils/gameData";
import { bossJournalManager, BossRecord } from "../utils/BossJournalManager";
import { soundEffects } from "../utils/SoundEffects";
import { EquipmentGenerator } from "../utils/EquipmentGenerator";
import { combatSyncManager } from "../utils/CombatSyncManager";
import { calculateCharacterSheet } from "../utils/CharacterSheetEngine";
import { dungeonSweepManager } from "../utils/DungeonSweepManager";
import { createCatalogEquipment } from "../utils/EquipmentCatalog";
import { Modal } from "./ui/Modal";
import {
  Swords,
  Shield,
  Zap,
  Heart,
  Timer,
  Trophy,
  Award,
  Flame,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Gift,
  Star,
  Skull,
  Package,
} from "lucide-react";

interface BossRushScreenProps {
  playerStats: PlayerStats;
  selectedLinhCan: LinhCanConfig;
  inventory: Item[];
  equippedItems: Item[];
  onReturnToWorldMap: () => void;
  onAddRewards?: (exp: number, gold: number, stone: number, herb: number, items: Item[], killedEnemyName?: string) => void;
}

interface GauntletBoss extends BossData {
  stageNumber: number;
  maxHpScaled: number;
  atkScaled: number;
  isKilledInJournal: boolean;
  journalFastestTime: number | null;
}

interface FloatingDamage {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  isCrit?: boolean;
}

export type BossRushDifficulty = "TU_LUYEN" | "DAI_THUA" | "DO_KIEP";

export interface BossRushDifficultyConfig {
  id: BossRushDifficulty;
  name: string;
  subTitle: string;
  levelReq: string;
  hpMult: number;
  atkMult: number;
  rewardMult: number;
  gold: number;
  exp: number;
  stones: number;
  herbs: number;
  color: string;
  badgeBg: string;
  border: string;
  glow: string;
  icon: string;
  desc: string;
  rarityTitle: string;
}

export const BOSS_RUSH_DIFFICULTIES: Record<BossRushDifficulty, BossRushDifficultyConfig> = {
  TU_LUYEN: {
    id: "TU_LUYEN",
    name: "Tu Luyện",
    subTitle: "Bình Hòa • Nhập Môn",
    levelReq: "Khuyến nghị: Cấp 1 - 25",
    hpMult: 1.0,
    atkMult: 1.0,
    rewardMult: 1.0,
    gold: 6000,
    exp: 5000,
    stones: 25,
    herbs: 15,
    color: "text-emerald-300",
    badgeBg: "from-emerald-600 via-teal-600 to-emerald-500",
    border: "border-emerald-500/70",
    glow: "shadow-emerald-500/20",
    icon: "🌱",
    desc: "Độ khó tiêu chuẩn cho tu sĩ nhập môn. Đại boss giữ nguyên thực lực ban sơ.",
    rarityTitle: "Ưu Tú & Trân Phẩm",
  },
  DAI_THUA: {
    id: "DAI_THUA",
    name: "Đại Thừa",
    subTitle: "Cực Hạn • Thượng Thừa",
    levelReq: "Khuyến nghị: Cấp 26 - 60",
    hpMult: 1.85,
    atkMult: 1.6,
    rewardMult: 1.8,
    gold: 12000,
    exp: 10000,
    stones: 60,
    herbs: 35,
    color: "text-amber-300",
    badgeBg: "from-amber-500 via-yellow-500 to-amber-600",
    border: "border-amber-500/80",
    glow: "shadow-amber-500/30",
    icon: "🔥",
    desc: "Đại boss bộc phát ma uy, lượng máu và công kích tăng mạnh. Rơi rớt trang bị Huyền Thoại.",
    rarityTitle: "Huyền Thoại & Trân Phẩm",
  },
  DO_KIEP: {
    id: "DO_KIEP",
    name: "Độ Kiếp",
    subTitle: "Nghịch Thiên • Cấm Địa",
    levelReq: "Khuyến nghị: Cấp 61+",
    hpMult: 3.0,
    atkMult: 2.4,
    rewardMult: 3.0,
    gold: 25000,
    exp: 22000,
    stones: 120,
    herbs: 70,
    color: "text-rose-300",
    badgeBg: "from-rose-600 via-purple-600 to-amber-500",
    border: "border-rose-500/90",
    glow: "shadow-rose-500/40",
    icon: "⚡",
    desc: "Cấm địa ma thần cuồng nộ hủy thiên diệt địa, sấm sét lôi kiếp xé rách hư không. Rơi rớt Thần Thoại đỉnh phong!",
    rarityTitle: "Thần Thoại Đỉnh Phong",
  },
};

const buildBossRushRewardItem = (
  id: string,
  name: string,
  slot: EquipmentSlotType,
  rarity: Rarity,
  element: ElementType,
  atk: number,
  def: number,
  hp: number,
  crit: number,
  description: string,
  iconName: string,
  icon: string,
  itemLevel: number
): Item => {
  const base = createCatalogEquipment(slot, rarity, element, itemLevel, name);
  return {
    ...base,
    id,
    name,
    atk,
    def,
    hp,
    crit,
    description,
    iconName,
    icon,
  };
};

export const getDroppedItemsForDifficulty = (diff: BossRushDifficulty, element: ElementType): Item[] => {
  const stamp = Date.now();
  switch (diff) {
    case "TU_LUYEN":
      return [
        buildBossRushRewardItem(
          `spirit_core_tuyen_${stamp}`,
          "Hỗn Độn Tinh Phách",
          EquipmentSlotType.PHAP_BAO_1,
          Rarity.HIEM,
          element,
          55,
          30,
          280,
          0.07,
          "Pháp bảo tinh hoa thu hoạch sau khi hoàn thành Boss Rush bậc Tu Luyện.",
          "Sparkles",
          "🔮",
          6
        ),
        buildBossRushRewardItem(
          `spirit_blade_tuyen_${stamp}`,
          `Cửu Tiêu Trảm Ma Binh (${element})`,
          EquipmentSlotType.VU_KHI,
          Rarity.TOT,
          element,
          85,
          15,
          180,
          0.08,
          "Thần binh rèn từ thiết khoáng cổ ma điện bậc Tu Luyện.",
          "Swords",
          "⚔️",
          6
        ),
        buildBossRushRewardItem(
          `spirit_pill_tuyen_${stamp}`,
          "Cổ Ma Huyết Tinh Đan",
          EquipmentSlotType.NGOC_BOI,
          Rarity.TOT,
          element,
          25,
          20,
          160,
          0.05,
          "Đan dược bồi bổ gân cốt sau khi đả bại đại ma thú bậc Tu Luyện.",
          "Flame",
          "🔴",
          6
        ),
      ];

    case "DAI_THUA":
      return [
        buildBossRushRewardItem(
          `spirit_core_daithua_${stamp}`,
          "Hỗn Độn Tinh Phách",
          EquipmentSlotType.PHAP_BAO_1,
          Rarity.HUYEN_THOAI,
          element,
          95,
          50,
          450,
          0.12,
          "Bảo vật linh phách thượng cổ từ Boss Rush bậc Đại Thừa. Tích tụ linh khí ngũ hành tinh thuần.",
          "Sparkles",
          "🔮",
          14
        ),
        buildBossRushRewardItem(
          `spirit_blade_daithua_${stamp}`,
          `Cửu Tiêu Trảm Ma Binh (${element})`,
          EquipmentSlotType.VU_KHI,
          Rarity.HUYEN_THOAI,
          element,
          140,
          30,
          300,
          0.15,
          "Vũ khí Thần Binh thượng cổ phong thưởng cho tu sĩ vượt qua Boss Rush bậc Đại Thừa.",
          "Swords",
          "⚔️",
          14
        ),
        buildBossRushRewardItem(
          `spirit_pill_daithua_${stamp}`,
          "Cổ Ma Huyết Tinh Đan",
          EquipmentSlotType.NGOC_BOI,
          Rarity.HIEM,
          element,
          50,
          35,
          280,
          0.09,
          "Thần đan ngưng kết từ huyết khí vạn ma cổ điện bậc Đại Thừa.",
          "Flame",
          "🔴",
          14
        ),
      ];

    case "DO_KIEP":
    default:
      return [
        buildBossRushRewardItem(
          `spirit_core_dokiep_${stamp}`,
          "Hỗn Độn Thần Ma Phách",
          EquipmentSlotType.PHAP_BAO_1,
          Rarity.THAN_THOAI,
          element,
          165,
          90,
          780,
          0.2,
          "Chí bảo Thần Thoại vô thượng đúc từ thiên lôi và ma hồn Cổ Ma Thần Điện bậc Độ Kiếp cực hạn!",
          "Sparkles",
          "🔮",
          25
        ),
        buildBossRushRewardItem(
          `spirit_blade_dokiep_${stamp}`,
          `Cửu Tiêu Phệ Thần Ma Kiếm (${element})`,
          EquipmentSlotType.VU_KHI,
          Rarity.THAN_THOAI,
          element,
          240,
          55,
          550,
          0.25,
          "Tuyệt thế Thần Binh phong thưởng cho cường giả nghịch thiên độ kiếp trảm diệt vạn ma cổ thần!",
          "Swords",
          "⚔️",
          25
        ),
        buildBossRushRewardItem(
          `spirit_pill_dokiep_${stamp}`,
          "Cổ Ma Huyết Thần Đan",
          EquipmentSlotType.NGOC_BOI,
          Rarity.HUYEN_THOAI,
          element,
          85,
          60,
          460,
          0.14,
          "Huyết đan Huyền Thoại ngưng kết từ nguyên khí cổ ma thần linh sau trận huyết chiến Độ Kiếp.",
          "Flame",
          "🔴",
          25
        ),
      ];
  }
};

export const BossRushScreen: React.FC<BossRushScreenProps> = ({
  playerStats,
  selectedLinhCan,
  inventory,
  equippedItems,
  onReturnToWorldMap,
  onAddRewards,
}) => {
  // Difficulty state (Tu Luyện, Đại Thừa, Độ Kiếp)
  const [difficulty, setDifficulty] = useState<BossRushDifficulty>("DAI_THUA");
  const diffConfig = BOSS_RUSH_DIFFICULTIES[difficulty];
  // Build Gauntlet sequence based on bosses from journal and game data
  const [gauntletBosses, setGauntletBosses] = useState<GauntletBoss[]>([]);
  const [currentStageIdx, setCurrentStageIdx] = useState<number>(0);
  const [battleState, setBattleState] = useState<"PREPARE" | "FIGHTING" | "INTERMISSION" | "VICTORY" | "DEFEATED">("PREPARE");

  // Full VLTK CharacterSheet computation for Boss Rush
  const charSheet = useMemo(
    () => calculateCharacterSheet(playerStats, equippedItems),
    [playerStats, equippedItems]
  );

  const basePlayerAtk = useMemo(() => {
    const rawNgoai = charSheet.general.ngoaiCong.base || 0;
    const rawNoi = charSheet.general.noiCong.base || 0;
    const potAtk = Math.round((charSheet.potential.sucManh || 10) * 2.8 + (charSheet.potential.noiLuc || 10) * 1.5);
    return Math.max(50, rawNgoai + rawNoi + potAtk + (playerStats.baseAtk || 50));
  }, [charSheet, playerStats.baseAtk]);

  const basePlayerDef = useMemo(() => {
    const potDef = Math.round((charSheet.potential.sinhKhi || 10) * 1.2 + (charSheet.potential.thanPhap || 10) * 0.8);
    return Math.max(20, potDef + (playerStats.baseDef || 20));
  }, [charSheet, playerStats.baseDef]);

  const basePlayerCrit = useMemo(() => {
    return Math.min(85, Math.round(((playerStats.baseCrit || 0.05) * 100) + ((charSheet.potential.thanPhap || 10) * 0.1)));
  }, [charSheet, playerStats.baseCrit]);

  // Player combat stats inside the rush gauntlet
  const initialMaxHp = charSheet.general.hp.max || playerStats.maxHp || 1000;
  const initialMaxMp = charSheet.general.mp.max || playerStats.maxMp || 500;
  const [currentHp, setCurrentHp] = useState<number>(initialMaxHp);
  const [currentMp, setCurrentMp] = useState<number>(initialMaxMp);
  const [maxHp, setMaxHp] = useState<number>(initialMaxHp);
  const [maxMp, setMaxMp] = useState<number>(initialMaxMp);
  const [bonusAtkPercent, setBonusAtkPercent] = useState<number>(0);
  const [bonusDefPercent, setBonusDefPercent] = useState<number>(0);
  const [bonusCritPercent, setBonusCritPercent] = useState<number>(0);
  const [chosenBlessings, setChosenBlessings] = useState<string[]>([]);

  // Current Boss stats
  const [bossHp, setBossHp] = useState<number>(1000);
  const [bossMaxHp, setBossMaxHp] = useState<number>(1000);
  const [bossIntent, setBossIntent] = useState<string>("Tích tụ linh lực...");
  const [bossTelegraphTimer, setBossTelegraphTimer] = useState<number>(0);
  const [isBossEnraged, setIsBossEnraged] = useState<boolean>(false);

  // Skill cooldowns (in seconds)
  const [basicCd, setBasicCd] = useState<number>(0);
  const [skill1Cd, setSkill1Cd] = useState<number>(0);
  const [ultCd, setUltCd] = useState<number>(0);
  const [dodgeCd, setDodgeCd] = useState<number>(0);
  const [pillCd, setPillCd] = useState<number>(0);
  const [isDodging, setIsDodging] = useState<boolean>(false);

  // Timer and statistics
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [floatingDamages, setFloatingDamages] = useState<FloatingDamage[]>([]);
  const [combatLogs, setCombatLogs] = useState<string[]>([]);
  const [highestHit, setHighestHit] = useState<number>(0);
  const [comboCount, setComboCount] = useState<number>(0);
  const [screenShake, setScreenShake] = useState<boolean>(false);
  const [claimedReward, setClaimedReward] = useState<boolean>(false);

  // Sweep / Fast-Raid Offline States
  const [sweepTokens, setSweepTokens] = useState<number>(() => dungeonSweepManager.getTokens());
  const [sweepModalData, setSweepModalData] = useState<{
    drops: Item[];
    gold: number;
    exp: number;
    stones: number;
    herbs: number;
    difficultyName: string;
  } | null>(null);
  const [sweepError, setSweepError] = useState<string | null>(null);

  const handleSweepGauntlet = () => {
    const currentTokens = dungeonSweepManager.getTokens();
    if (currentTokens < 2) {
      setSweepError("Không đủ Lệnh Bài Càn Quét! Cần ít nhất 2 Lệnh Bài để càn quét Ma Thần Điện.");
      soundEffects.playShield();
      return;
    }

    const success = dungeonSweepManager.consumeSweepTokens(2);
    if (!success) {
      setSweepError("Lỗi tiêu hao Lệnh Bài Càn Quét!");
      return;
    }

    setSweepTokens(dungeonSweepManager.getTokens());
    setSweepError(null);

    // Calculate rewards for chosen difficulty
    const drops = getDroppedItemsForDifficulty(difficulty, selectedLinhCan.element);
    const exp = diffConfig.exp;
    const gold = diffConfig.gold;
    const stones = diffConfig.stones;
    const herbs = diffConfig.herbs;

    // Record kills for each boss in the gauntlet in BossJournal
    gauntletBosses.forEach((boss, idx) => {
      bossJournalManager.recordKill(boss.id, Math.max(15, 30 - idx * 2), 9999, "CHALLENGE");
    });

    if (onAddRewards) {
      onAddRewards(exp, gold, stones, herbs, drops, "Càn Quét Cổ Ma Thần Điện");
    }

    soundEffects.playLevelUp();
    setSweepModalData({
      drops,
      gold,
      exp,
      stones,
      herbs,
      difficultyName: diffConfig.name,
    });
  };

  // Loot flying animation states
  const [lootAnimState, setLootAnimState] = useState<"IDLE" | "FLYING" | "COMPLETED">("IDLE");
  const [animKey, setAnimKey] = useState<number>(0);
  const [flyingProjectiles, setFlyingProjectiles] = useState<{
    id: string;
    item: Item;
    startX: number;
    startY: number;
    destX: number;
    destY: number;
    dx: number;
    dy: number;
    delayMs: number;
    targetSlotIndex: number;
  }[]>([]);
  const [landedSlotIndices, setLandedSlotIndices] = useState<Set<number>>(new Set());
  const [floatingPopups, setFloatingPopups] = useState<{ id: string; slotIdx: number; text: string; color: string }[]>([]);
  const [selectedSlotTooltip, setSelectedSlotTooltip] = useState<Item | null>(null);

  const centerItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const inventorySlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const centerChestRef = useRef<HTMLDivElement | null>(null);

  // Load bosses and journal records scaled dynamically by difficulty
  useEffect(() => {
    const journalRecords: BossRecord[] = bossJournalManager.getAllRecords();
    const recordMap = new Map(journalRecords.map((r) => [r.bossId, r]));
    const diffCfg = BOSS_RUSH_DIFFICULTIES[difficulty];

    // Sequence of 5-6 bosses in progressive difficulty
    const sequenceList = [
      "boss_id_101", // Thiên Địa Thụ Yêu (Mộc)
      "boss_id_102", // Hắc Hải Thủy Quái (Thủy)
      "boss_id_99",  // Vạn Niên Yêu Vương (Hỏa)
      "boss_id_103", // Thạch Sơn Cự Nhân (Thổ)
      "boss_id_100", // Cửu Thiên Lôi Bằng (Kim)
      "boss_id_104", // Thiên Kiếp Chi Linh (Kim - Boss Lôi Kiếp)
    ];

    const gauntlet: GauntletBoss[] = sequenceList
      .map((bossId, idx) => {
        const found = BOSSES_LIST.find((b) => b.id === bossId);
        if (!found) return null;
        const record = recordMap.get(bossId);
        const stageScale = 1 + idx * 0.22;
        return {
          ...found,
          stageNumber: idx + 1,
          maxHpScaled: Math.round(found.hp * stageScale * diffCfg.hpMult),
          atkScaled: Math.round(found.atk * stageScale * diffCfg.atkMult),
          isKilledInJournal: !!record && record.totalKills > 0,
          journalFastestTime: record?.fastestKillSeconds || null,
        };
      })
      .filter((b): b is GauntletBoss => b !== null);

    setGauntletBosses(gauntlet);
  }, [difficulty]);

  // Timer Tick
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && battleState === "FIGHTING") {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 0.1);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, battleState]);

  // Skill Cooldown Ticks
  useEffect(() => {
    const cdInterval = setInterval(() => {
      setBasicCd((prev) => Math.max(0, prev - 0.1));
      setSkill1Cd((prev) => Math.max(0, prev - 0.1));
      setUltCd((prev) => Math.max(0, prev - 0.1));
      setDodgeCd((prev) => Math.max(0, prev - 0.1));
      setPillCd((prev) => Math.max(0, prev - 0.1));
    }, 100);
    return () => clearInterval(cdInterval);
  }, []);

  // Initialize stage boss
  const loadStage = (stageIdx: number) => {
    if (stageIdx >= gauntletBosses.length) {
      // Completed all stages!
      setBattleState("VICTORY");
      setIsTimerRunning(false);
      soundEffects.playLevelUp();
      return;
    }

    const targetBoss = gauntletBosses[stageIdx];
    setCurrentStageIdx(stageIdx);
    setBossMaxHp(targetBoss.maxHpScaled);
    setBossHp(targetBoss.maxHpScaled);
    setIsBossEnraged(false);
    setBossTelegraphTimer(0);
    setBattleState("FIGHTING");
    setIsTimerRunning(true);
    addLog(`⚔️ BẮT ĐẦU ẢI ${stageIdx + 1}: Đối mặt đại boss [${targetBoss.name}]!`);
  };

  const startGauntlet = () => {
    setCurrentHp(playerStats.maxHp);
    setCurrentMp(playerStats.maxMp);
    setMaxHp(playerStats.maxHp);
    setMaxMp(playerStats.maxMp);
    setBonusAtkPercent(0);
    setBonusDefPercent(0);
    setBonusCritPercent(0);
    setElapsedSeconds(0);
    setChosenBlessings([]);
    setFloatingDamages([]);
    setCombatLogs([]);
    setHighestHit(0);
    setComboCount(0);
    setClaimedReward(false);
    loadStage(0);
  };

  const addLog = (msg: string) => {
    setCombatLogs((prev) => [msg, ...prev.slice(0, 15)]);
  };

  const triggerShake = () => {
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 280);
  };

  const addDamageNumber = (text: string, color: string, isCrit = false) => {
    const id = Math.random().toString(36).substring(2, 9);
    setFloatingDamages((prev) => [
      ...prev,
      { id, x: 50 + (Math.random() * 20 - 10), y: 40 + (Math.random() * 15 - 7), text, color, isCrit },
    ]);
    setTimeout(() => {
      setFloatingDamages((prev) => prev.filter((d) => d.id !== id));
    }, 900);
  };

  // Boss AI Attack Loop
  useEffect(() => {
    if (battleState !== "FIGHTING") return;
    const currentBoss = gauntletBosses[currentStageIdx];
    if (!currentBoss) return;

    const bossInterval = setInterval(() => {
      // Check enrage
      if (bossHp < bossMaxHp * 0.35 && !isBossEnraged) {
        setIsBossEnraged(true);
        addLog(`⚠️ [${currentBoss.name}] bùng phát CUỒNG BẠO! Sức tấn công tăng 50%!`);
        soundEffects.playThunder();
        triggerShake();
      }

      // Boss action
      if (isDodging) {
        addLog(`⚡ Bạn đã khinh công né tránh toàn bộ sát thương của [${currentBoss.name}]!`);
        return;
      }

      // Check Thân Pháp Né Đòn
      if (charSheet.general.dodgePct > 0 && Math.random() * 100 < charSheet.general.dodgePct) {
        soundEffects.playDodge();
        addLog(`💨 Thân Pháp Né Đòn! Bạn né trọn vẹn chiêu thức của [${currentBoss.name}]!`);
        addDamageNumber("NÉ ĐÒN!", "#38bdf8", false);
        return;
      }

      const enrageMult = isBossEnraged ? 1.5 : 1.0;
      const rawDmg = Math.round(currentBoss.atkScaled * enrageMult * (0.85 + Math.random() * 0.3));
      const totalDef = basePlayerDef * (1 + bonusDefPercent / 100);
      let reducedDmg = Math.max(15, rawDmg - Math.round(totalDef * 0.65));

      // Elemental Resistance against Boss Element (Group 3)
      let resistVal = charSheet.resists.khangTatCa || 0;
      if (currentBoss.element === ElementType.KIM) resistVal += charSheet.resists.khangKim;
      else if (currentBoss.element === ElementType.MOC) resistVal += charSheet.resists.khangMoc;
      else if (currentBoss.element === ElementType.THUY) resistVal += charSheet.resists.khangThuy;
      else if (currentBoss.element === ElementType.HOA) resistVal += charSheet.resists.khangHoa;
      else if (currentBoss.element === ElementType.THO) resistVal += charSheet.resists.khangTho;

      const cappedResist = Math.min(charSheet.resists.maxResistCap || 75, Math.max(0, resistVal));
      if (cappedResist > 0) {
        reducedDmg = Math.max(10, Math.round(reducedDmg * (1 - cappedResist / 100)));
      }

      setCurrentHp((prev) => {
        const nextHp = Math.max(0, prev - reducedDmg);
        if (nextHp <= 0) {
          setBattleState("DEFEATED");
          setIsTimerRunning(false);
          soundEffects.playDefeat();
          addLog(`💀 Bạn đã gục ngã trước uy áp của [${currentBoss.name}]. Thử thách thất bại!`);
        }
        return nextHp;
      });

      addDamageNumber(`-${reducedDmg}`, "#ef4444", false);
      soundEffects.playHit();
      triggerShake();

      // Phản đòn cận chiến (Group 4)
      if (charSheet.specialOptions.phanDonCanChienPct > 0 && bossHp > 0) {
        const reflectDmg = Math.max(1, Math.round(reducedDmg * (charSheet.specialOptions.phanDonCanChienPct / 100)));
        setBossHp((prev) => Math.max(0, prev - reflectDmg));
        addDamageNumber(`Phản đòn: -${reflectDmg}`, "#f59e0b", false);
        addLog(`🛡️ Phản đòn cận chiến dội ngược ${reflectDmg} sát thương vào Boss!`);
      }
    }, 2400);

    return () => clearInterval(bossInterval);
  }, [battleState, currentStageIdx, bossHp, bossMaxHp, isBossEnraged, isDodging, basePlayerDef, bonusDefPercent, gauntletBosses, charSheet]);

  // Player Damage Calculation
  const dealPlayerDamage = (skillMultiplier: number, skillName: string, isSkill = false) => {
    if (battleState !== "FIGHTING") return;
    const currentBoss = gauntletBosses[currentStageIdx];
    if (!currentBoss) return;

    // Base ATK with VLTK 4-group sheet
    const totalAtk = basePlayerAtk * (1 + bonusAtkPercent / 100) * (1 + (charSheet.specialOptions.satThuongVatLyPct || 0) / 100) + (charSheet.specialOptions.satThuongVatLyFlat || 0);
    const baseDamage = totalAtk * skillMultiplier;

    // Crit check
    const totalCrit = basePlayerCrit + bonusCritPercent;
    const isCrit = Math.random() * 100 < totalCrit;
    const critMult = isCrit ? 1.75 : 1.0;

    // Element Counter check
    // Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim
    let counterMult = 1.0;
    const pEl = selectedLinhCan.element;
    const bEl = currentBoss.element;
    if (
      (pEl === ElementType.KIM && bEl === ElementType.MOC) ||
      (pEl === ElementType.MOC && bEl === ElementType.THO) ||
      (pEl === ElementType.THO && bEl === ElementType.THUY) ||
      (pEl === ElementType.THUY && bEl === ElementType.HOA) ||
      (pEl === ElementType.HOA && bEl === ElementType.KIM)
    ) {
      counterMult = 1.45;
    }

    const finalDamage = Math.round(baseDamage * critMult * counterMult * (0.9 + Math.random() * 0.2));

    if (finalDamage > highestHit) {
      setHighestHit(finalDamage);
    }

    setComboCount((prev) => prev + 1);

    // Record damage to global combat sync manager
    combatSyncManager.recordDamage(finalDamage, "Cổ Ma Thần Điện", currentBoss.name, true);

    // Hút Sinh Lực (%) & Hút Nội Lực (%) from Group 4
    if (charSheet.specialOptions.hutSinhLucPct > 0) {
      const stealHp = Math.max(1, Math.round(finalDamage * (charSheet.specialOptions.hutSinhLucPct / 100)));
      setCurrentHp((prev) => Math.min(maxHp, prev + stealHp));
    }
    if (charSheet.specialOptions.hutNoiLucPct > 0) {
      const stealMp = Math.max(1, Math.round(finalDamage * (charSheet.specialOptions.hutNoiLucPct / 100)));
      setCurrentMp((prev) => Math.min(maxMp, prev + stealMp));
    }

    // Apply Damage
    setBossHp((prev) => {
      const nextHp = Math.max(0, prev - finalDamage);
      if (nextHp <= 0) {
        // Boss Defeated!
        handleBossKilled(currentBoss);
      }
      return nextHp;
    });

    // VFX & Sound
    if (isCrit) {
      addDamageNumber(`BẠO KÍCH! ${finalDamage}`, "#fbbf24", true);
      soundEffects.playThunder();
      triggerShake();
    } else {
      addDamageNumber(`${finalDamage}`, counterMult > 1 ? "#38bdf8" : "#ffffff", false);
      soundEffects.playSlash();
    }

    if (counterMult > 1) {
      addLog(`⚡ ${skillName} ngũ hành tương khắc [${pEl} ➔ ${bEl}]! Gây ${finalDamage} sát thương!`);
    } else {
      addLog(`⚔️ ${skillName} gây ${finalDamage} sát thương lên [${currentBoss.name}]!`);
    }
  };

  const handleBossKilled = (boss: GauntletBoss) => {
    soundEffects.playQuestComplete();
    triggerShake();
    addLog(`✨ ĐÃ TIÊU DIỆT [${boss.name}]! Hoàn thành Ải ${boss.stageNumber}!`);

    // Record kill in BossJournal
    bossJournalManager.recordKill(boss.id, Math.round(elapsedSeconds), highestHit, "CHALLENGE");

    // If more stages remain -> go to Intermission for blessing
    if (currentStageIdx + 1 < gauntletBosses.length) {
      setBattleState("INTERMISSION");
    } else {
      // Completed all bosses!
      setBattleState("VICTORY");
      setIsTimerRunning(false);
      soundEffects.playLevelUp();
    }
  };

  // Skill casts
  const handleBasicAttack = () => {
    if (basicCd > 0 || battleState !== "FIGHTING") return;
    setBasicCd(0.6);
    dealPlayerDamage(1.0, "Thường Kích");
  };

  const handleSkill1 = () => {
    if (skill1Cd > 0 || battleState !== "FIGHTING") return;
    const mpCost = selectedLinhCan.startingSkill.mpCost;
    if (currentMp < mpCost) {
      soundEffects.playHit();
      addLog("⚠️ Không đủ Pháp Lực (MP) để xuất chiêu!");
      return;
    }
    setCurrentMp((prev) => Math.max(0, prev - mpCost));
    setSkill1Cd(3.5);
    dealPlayerDamage(selectedLinhCan.startingSkill.damageMultiplier || 1.6, selectedLinhCan.startingSkill.name, true);
  };

  const handleUltimateSkill = () => {
    if (ultCd > 0 || battleState !== "FIGHTING") return;
    const mpCost = selectedLinhCan.ultimateSkill.mpCost;
    if (currentMp < mpCost) {
      soundEffects.playHit();
      addLog("⚠️ Không đủ Pháp Lực (MP) để phóng xuất Tuyệt Kỹ!");
      return;
    }
    setCurrentMp((prev) => Math.max(0, prev - mpCost));
    setUltCd(10);
    soundEffects.playThunder();
    triggerShake();
    dealPlayerDamage(selectedLinhCan.ultimateSkill.damageMultiplier || 3.2, selectedLinhCan.ultimateSkill.name, true);
  };

  const handleDodge = () => {
    if (dodgeCd > 0 || battleState !== "FIGHTING") return;
    setDodgeCd(4.0);
    setIsDodging(true);
    soundEffects.playShield();
    addLog("⚡ Bạn phóng xuất Khinh Công Lăng Ba Vi Bộ né đòn!");
    setTimeout(() => setIsDodging(false), 1400);
  };

  const handleUsePill = () => {
    if (pillCd > 0 || battleState !== "FIGHTING") return;
    setPillCd(6.0);
    const healHp = Math.round(maxHp * 0.45);
    const healMp = Math.round(maxMp * 0.45);
    setCurrentHp((prev) => Math.min(maxHp, prev + healHp));
    setCurrentMp((prev) => Math.min(maxMp, prev + healMp));
    soundEffects.playHeal();
    addLog(`🌿 Dùng Linh Đan hồi phục +${healHp} HP và +${healMp} MP!`);
  };

  // Blessings selection
  const applyBlessing = (type: "HEAL" | "ATK" | "DEF") => {
    if (type === "HEAL") {
      setCurrentHp((prev) => Math.min(maxHp, prev + Math.round(maxHp * 0.65)));
      setCurrentMp((prev) => Math.min(maxMp, prev + Math.round(maxMp * 0.65)));
      setChosenBlessings((prev) => [...prev, "💖 Huyết Phách Trân Đan"]);
    } else if (type === "ATK") {
      setBonusAtkPercent((prev) => prev + 25);
      setBonusCritPercent((prev) => prev + 10);
      setChosenBlessings((prev) => [...prev, "⚔️ Thần Thông Cuồng Nộ (+25% ATK, +10% Crit)"]);
    } else if (type === "DEF") {
      setBonusDefPercent((prev) => prev + 35);
      setMaxHp((prev) => prev + 250);
      setCurrentHp((prev) => prev + 250);
      setChosenBlessings((prev) => [...prev, "🛡️ Bất Diệt Kim Thân (+35% DEF, +250 HP)"]);
    }

    soundEffects.playShield();
    loadStage(currentStageIdx + 1);
  };

  // Rush Rank Calculation
  const getRushRank = (seconds: number) => {
    if (seconds <= 90) return { rank: "SSS", title: "Thần Cấp Trảm Ma", color: "text-amber-300", badge: "from-amber-400 to-yellow-300" };
    if (seconds <= 150) return { rank: "SS", title: "Cực Phẩm Vượt Ải", color: "text-purple-300", badge: "from-purple-500 to-pink-500" };
    if (seconds <= 210) return { rank: "S", title: "Tuyệt Kỹ Cao Thủ", color: "text-cyan-300", badge: "from-cyan-500 to-blue-500" };
    if (seconds <= 300) return { rank: "A", title: "Xuất Sắc Hoàn Thành", color: "text-emerald-300", badge: "from-emerald-500 to-teal-500" };
    return { rank: "B", title: "Thành Công Vượt Qua", color: "text-slate-300", badge: "from-slate-500 to-slate-400" };
  };

  // Unique dropped spirit items from Boss Rush, dynamically scaled by difficulty and element
  const droppedLootItems: Item[] = useMemo(() => {
    return getDroppedItemsForDifficulty(difficulty, selectedLinhCan.element);
  }, [difficulty, selectedLinhCan.element]);

  // Target inventory slots in the Result Screen's 8-slot tray
  const TARGET_SLOT_INDICES = useMemo(() => [3, 4, 5], []);

  // Launch the flying animation from center chest/items to inventory slots
  const startLootFlight = useCallback(() => {
    if (lootAnimState === "FLYING") return;
    setLootAnimState("FLYING");
    setLandedSlotIndices(new Set());
    setFloatingPopups([]);
    setAnimKey((k) => k + 1);

    const projectiles: any[] = [];

    droppedLootItems.forEach((item, idx) => {
      const targetSlotIdx = TARGET_SLOT_INDICES[idx] ?? (3 + idx);
      const sourceEl = centerItemRefs.current[idx] || centerChestRef.current;
      const targetEl = inventorySlotRefs.current[targetSlotIdx];

      let startX = window.innerWidth / 2 + (idx - 1) * 60;
      let startY = window.innerHeight / 2 - 80;
      let destX = window.innerWidth / 2 + (idx - 1) * 70;
      let destY = window.innerHeight / 2 + 160;

      if (sourceEl && targetEl) {
        const srcRect = sourceEl.getBoundingClientRect();
        const dstRect = targetEl.getBoundingClientRect();
        if (srcRect.width > 0 && dstRect.width > 0) {
          startX = srcRect.left + srcRect.width / 2;
          startY = srcRect.top + srcRect.height / 2;
          destX = dstRect.left + dstRect.width / 2;
          destY = dstRect.top + dstRect.height / 2;
        }
      }

      const delayMs = idx * 360;
      const flightDurationMs = 850;

      projectiles.push({
        id: item.id,
        item,
        startX,
        startY,
        destX,
        destY,
        dx: destX - startX,
        dy: destY - startY,
        delayMs,
        targetSlotIndex: targetSlotIdx,
      });

      // Schedule arrival impact on target slot
      setTimeout(() => {
        soundEffects.playChime();
        setLandedSlotIndices((prev) => new Set([...prev, targetSlotIdx]));
        setFloatingPopups((prev) => [
          ...prev,
          {
            id: `pop_${item.id}_${Date.now()}`,
            slotIdx: targetSlotIdx,
            text: `+1 ${item.name}`,
            color:
              item.rarity === Rarity.THAN_THOAI
                ? "text-rose-400"
                : item.rarity === Rarity.HUYEN_THOAI
                ? "text-amber-300"
                : item.rarity === Rarity.HIEM
                ? "text-cyan-300"
                : "text-emerald-300",
          },
        ]);
      }, delayMs + flightDurationMs);
    });

    setFlyingProjectiles(projectiles);

    // Total completion
    const totalDuration = (droppedLootItems.length - 1) * 360 + 850 + 200;
    setTimeout(() => {
      setLootAnimState("COMPLETED");
      soundEffects.playLevelUp();
      soundEffects.playCoin();

      if (!claimedReward) {
        setClaimedReward(true);
        const rankInfo = getRushRank(elapsedSeconds);
        const multiplier = rankInfo.rank === "SSS" ? 2.0 : rankInfo.rank === "SS" ? 1.6 : 1.2;
        const diffCfg = BOSS_RUSH_DIFFICULTIES[difficulty];

        const addExp = Math.round(diffCfg.exp * multiplier);
        const addGold = Math.round(diffCfg.gold * multiplier);
        const addStones = Math.round(diffCfg.stones * multiplier);
        const addHerbs = Math.round(diffCfg.herbs * multiplier);

        if (onAddRewards) {
          onAddRewards(addExp, addGold, addStones, addHerbs, droppedLootItems, `Boss Rush [${diffCfg.name}]`);
        }
      }
    }, totalDuration);
  }, [lootAnimState, droppedLootItems, TARGET_SLOT_INDICES, claimedReward, elapsedSeconds, difficulty, onAddRewards]);

  // Auto-trigger flight animation after 1.4s dramatic reveal on victory
  useEffect(() => {
    if (battleState === "VICTORY" && lootAnimState === "IDLE") {
      const autoTimer = setTimeout(() => {
        startLootFlight();
      }, 1400);
      return () => clearTimeout(autoTimer);
    }
  }, [battleState, lootAnimState, startLootFlight]);

  // 8 inventory slots preview for the Result Screen dock
  const inventoryTraySlots = useMemo(() => {
    const slots: {
      index: number;
      item?: Item;
      isTarget?: boolean;
      targetLootItem?: Item;
      isLanded?: boolean;
    }[] = [];

    for (let i = 0; i < 8; i++) {
      const targetIdxInDrops = TARGET_SLOT_INDICES.indexOf(i);
      if (targetIdxInDrops !== -1) {
        const dropItem = droppedLootItems[targetIdxInDrops];
        const hasLanded = landedSlotIndices.has(i) || lootAnimState === "COMPLETED";
        slots.push({
          index: i,
          item: hasLanded ? dropItem : undefined,
          isTarget: true,
          targetLootItem: dropItem,
          isLanded: hasLanded,
        });
      } else {
        // Use existing player inventory item if available (shifted past target slots)
        const invItem = inventory[i < 3 ? i : i - 3];
        slots.push({
          index: i,
          item: invItem,
          isTarget: false,
          isLanded: false,
        });
      }
    }
    return slots;
  }, [TARGET_SLOT_INDICES, droppedLootItems, landedSlotIndices, lootAnimState, inventory]);

  const handleReturnHome = () => {
    soundEffects.playClick();
    onReturnToWorldMap();
  };

  const currentBoss = gauntletBosses[currentStageIdx];
  const rankInfo = getRushRank(elapsedSeconds);

  return (
    <div
      className={`relative w-full flex-1 min-h-[600px] bg-slate-950 text-slate-100 flex flex-col justify-between overflow-hidden select-none font-sans ${
        screenShake ? "animate-shake" : ""
      }`}
    >
      {/* Background Dynamic Atmospheric Backdrop */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-rose-950/40 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.12)_0%,transparent_75%)] pointer-events-none" />

      {/* TOP BAR: Header, Stage Nodes, Rush Timer */}
      <div className="relative z-20 w-full bg-slate-900/90 border-b border-rose-500/40 p-3 flex flex-wrap items-center justify-between gap-3 shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onReturnToWorldMap}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-serif font-bold text-xs border border-slate-700 transition flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4 text-rose-400" /> BẢN ĐỒ
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xs md:text-sm font-serif font-black text-rose-400 tracking-wide uppercase flex items-center gap-1.5">
                <Swords className="w-4 h-4 text-rose-400" /> CỔ MA THẦN ĐIỆN • BOSS RUSH
              </h1>
              <span className={`px-2 py-0.5 rounded-lg border text-caption font-bold ${diffConfig.color} ${diffConfig.border} bg-slate-950/80 shadow-sm flex items-center gap-1`}>
                <span>{diffConfig.icon}</span>
                <span>{diffConfig.name}</span>
              </span>
            </div>
            <p className="text-caption text-slate-400 font-mono">
              Chuỗi đại boss liên hoàn • Phần thưởng Linh Phách thời gian giới hạn
            </p>
          </div>
        </div>

        {/* Stage Progression Nodes */}
        <div className="flex items-center gap-1 sm:gap-2 bg-slate-950/80 px-3 py-1.5 rounded-2xl border border-slate-800 overflow-x-auto">
          {gauntletBosses.map((boss, idx) => {
            const isPassed = idx < currentStageIdx;
            const isCurrent = idx === currentStageIdx;
            return (
              <div key={boss.id} className="flex items-center gap-1">
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold font-mono transition-all duration-300 border ${
                    isPassed
                      ? "bg-emerald-600/90 border-emerald-400 text-white shadow"
                      : isCurrent
                      ? "bg-rose-600/90 border-rose-400 text-white animate-pulse shadow-lg shadow-rose-600/50 scale-110"
                      : "bg-slate-800/80 border-slate-700 text-slate-400"
                  }`}
                  title={`${boss.name} (${boss.element})`}
                >
                  {isPassed ? <CheckCircle2 className="w-4 h-4" /> : boss.stageNumber}
                </div>
                {idx < gauntletBosses.length - 1 && (
                  <div className={`w-3 h-0.5 ${isPassed ? "bg-emerald-500" : "bg-slate-700"}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Live Running Rush Speedrun Timer */}
        <div className="flex items-center gap-2 bg-slate-950/90 px-3 py-1.5 rounded-xl border border-rose-500/40 shadow-inner">
          <Timer className="w-4 h-4 text-rose-400 animate-spin" style={{ animationDuration: "8s" }} />
          <div className="flex flex-col items-end">
            <span className="text-xs font-mono font-black text-rose-300">
              {Math.floor(elapsedSeconds / 60)
                .toString()
                .padStart(2, "0")}
              :{(elapsedSeconds % 60).toFixed(1).padStart(4, "0")}
            </span>
            <span className={`text-caption font-mono font-bold ${rankInfo.color}`}>
              HẠNG: {rankInfo.rank} ({rankInfo.title})
            </span>
          </div>
        </div>
      </div>

      {/* CENTER ARENA: PREPARE SCREEN / ACTIVE COMBAT / INTERMISSION / VICTORY */}
      <div className="relative flex-1 w-full h-full flex flex-col items-center justify-center p-2 sm:p-4 overflow-y-auto">
        {/* ================= 1. PREPARATION / LOBBY SCREEN ================= */}
        {battleState === "PREPARE" && (
          <div className="relative z-10 max-w-2xl w-full bg-slate-900/95 border-2 border-rose-500/60 rounded-3xl p-6 shadow-2xl backdrop-blur-md flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border-2 border-rose-500/80 flex items-center justify-center text-3xl mb-3 animate-pulse shadow-lg shadow-rose-500/30">
              ⚔️
            </div>
            <h2 className="text-xl md:text-2xl font-serif font-black text-rose-300 uppercase tracking-wide">
              CỔ MA THẦN ĐIỆN: VƯỢT ẢI TRẢM TƯỚNG
            </h2>
            <p className="text-xs text-slate-300 font-mono mt-2 max-w-lg">
              Khiêu chiến chuỗi đại boss đã trảm trong Boss Journal! Vượt qua toàn bộ 6 Ải liên tiếp không ngừng nghỉ để đoạt lấy
              <strong className="text-amber-300"> Hỗn Độn Tinh Phách</strong> & <strong className="text-rose-300">Trang Bị Thần Binh Giới Hạn</strong>.
            </p>

            {/* Difficulty Level Selector */}
            <div className="w-full mt-4 mb-3 text-left">
              <div className="text-caption font-mono uppercase text-slate-300 font-bold mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-400" /> CHỌN ĐỘ KHÓ THỬ THÁCH:
                </span>
                <span className={`font-bold ${diffConfig.color}`}>
                  {diffConfig.icon} {diffConfig.name} ({diffConfig.levelReq})
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(["TU_LUYEN", "DAI_THUA", "DO_KIEP"] as BossRushDifficulty[]).map((diffKey) => {
                  const cfg = BOSS_RUSH_DIFFICULTIES[diffKey];
                  const isSelected = difficulty === diffKey;
                  return (
                    <button
                      key={diffKey}
                      type="button"
                      onClick={() => {
                        setDifficulty(diffKey);
                        soundEffects.playClick();
                      }}
                      className={`relative p-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? `bg-slate-900 border-2 ${cfg.border} shadow-lg ${cfg.glow} scale-[1.02]`
                          : "bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xl">{cfg.icon}</span>
                          <span className={`font-serif font-black text-sm ${cfg.color}`}>
                            {cfg.name}
                          </span>
                        </div>
                        {isSelected ? (
                          <span className={`px-2 py-0.5 rounded-full text-caption font-bold text-white bg-gradient-to-r ${cfg.badgeBg} shadow`}>
                            ✓ ĐANG CHỌN
                          </span>
                        ) : (
                          <span className="text-caption font-mono text-slate-500">
                            Chọn
                          </span>
                        )}
                      </div>
                      <div className="text-caption text-slate-300 font-mono mb-1 font-semibold">
                        {cfg.subTitle}
                      </div>
                      <div className="text-caption font-mono text-slate-400 mb-2 leading-relaxed">
                        {cfg.desc}
                      </div>
                      <div className="pt-2 border-t border-slate-800/80 flex flex-col gap-1 text-caption font-mono">
                        <div className="flex items-center justify-between text-slate-300">
                          <span>HP / Công Boss:</span>
                          <span className="font-bold text-amber-300">x{cfg.hpMult} / x{cfg.atkMult}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-300">
                          <span>Phẩm chất rơi:</span>
                          <span className={`font-bold ${cfg.color}`}>{cfg.rarityTitle}</span>
                        </div>
                        <div className="text-caption text-slate-500 font-semibold mt-0.5">
                          {cfg.levelReq}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Boss Roster Preview */}
            <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2.5 my-3">
              {gauntletBosses.map((boss) => (
                <div
                  key={boss.id}
                  className="bg-slate-950/80 border border-slate-800 rounded-2xl p-2.5 flex items-center gap-2 text-left"
                >
                  <span className="text-2xl">{boss.icon}</span>
                  <div className="overflow-hidden">
                    <div className="text-caption font-serif font-bold text-rose-300 truncate">
                      Ải {boss.stageNumber}: {boss.name.replace(" (BOSS)", "")}
                    </div>
                    <div className="text-caption font-mono text-slate-400">
                      Hệ: <span className="text-amber-300 font-bold">{boss.element}</span> • {boss.maxHpScaled.toLocaleString()} HP
                    </div>
                    {boss.isKilledInJournal && (
                      <div className="text-caption text-emerald-400 font-bold flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Đã Trảm ({boss.journalFastestTime ? `${boss.journalFastestTime}s` : "Thành công"})
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Time-Limited Spirit Rewards Teaser (Dynamic based on Difficulty) */}
            {(() => {
              const previewDrops = getDroppedItemsForDifficulty(difficulty, selectedLinhCan.element);
              const coreItem = previewDrops[0];
              const weaponItem = previewDrops[1];
              return (
                <div className="w-full bg-rose-950/30 border border-rose-500/40 rounded-2xl p-3 flex flex-wrap items-center justify-around gap-3 mb-5">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{coreItem?.icon || "🔮"}</span>
                    <div className="text-left">
                      <div className="text-xs font-serif font-bold text-amber-300">{coreItem?.name || "Hỗn Độn Tinh Phách"}</div>
                      <div className="text-caption text-slate-400">Pháp Bảo ({coreItem?.rarity || "Thần Thoại"})</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{weaponItem?.icon || "⚔️"}</span>
                    <div className="text-left">
                      <div className="text-xs font-serif font-bold text-rose-300">{weaponItem?.name || "Cửu Tiêu Trảm Ma Kiếm"}</div>
                      <div className="text-caption text-slate-400">Thần Binh ({weaponItem?.rarity || "Huyền Thoại"})</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">💰</span>
                    <div className="text-left">
                      <div className="text-xs font-serif font-bold text-yellow-300">
                        {diffConfig.gold.toLocaleString()} Vàng & {diffConfig.exp.toLocaleString()} EXP
                      </div>
                      <div className="text-caption text-slate-400">
                        {diffConfig.stones} Linh Thạch • {diffConfig.herbs} Thảo Dược
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Sweep Error Alert if tokens insufficient */}
            {sweepError && (
              <div className="w-full bg-rose-950/80 border border-rose-500 rounded-xl p-2.5 text-xs font-mono text-rose-300 flex items-center justify-between mb-3 animate-fade-in">
                <span>⚠️ {sweepError}</span>
                <button
                  onClick={() => setSweepError(null)}
                  className="text-slate-400 hover:text-white px-1.5 py-0.5 rounded cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
              <button
                onClick={startGauntlet}
                className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 text-white font-serif font-black text-sm uppercase tracking-wider hover:brightness-110 transition shadow-2xl shadow-rose-600/50 flex items-center justify-center gap-2 scale-105 active:scale-95 cursor-pointer"
              >
                <Swords className="w-5 h-5" /> TIẾN VÀO THỬ THÁCH NGAY
              </button>

              <button
                onClick={handleSweepGauntlet}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 text-white font-serif font-black text-sm uppercase tracking-wider hover:brightness-110 transition shadow-xl shadow-cyan-600/40 flex items-center justify-center gap-2 active:scale-95 cursor-pointer border border-cyan-400/50"
              >
                <Zap className="w-5 h-5 text-yellow-300" />
                <span>CÀN QUÉT MA ĐIỆN</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-950/70 text-cyan-300 text-xs font-mono font-bold">
                  ⚡ 2 Thẻ ({sweepTokens} còn)
                </span>
              </button>
            </div>
          </div>
        )}

        {/* ================= 2. ACTIVE COMBAT ARENA ================= */}
        {battleState === "FIGHTING" && currentBoss && (
          <div className="relative z-10 w-full max-w-4xl flex flex-col justify-between h-full py-2">
            {/* Top: Boss Status Bar */}
            <div className="w-full bg-slate-900/90 border border-rose-500/50 rounded-2xl p-3 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-950 border border-rose-500/60 flex items-center justify-center text-2xl shadow">
                    {currentBoss.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm md:text-base font-serif font-black text-rose-300 uppercase tracking-wide">
                        ẢI {currentStageIdx + 1}: {currentBoss.name}
                      </h2>
                      {isBossEnraged && (
                        <span className="px-2 py-0.5 rounded-full bg-red-600 text-caption font-black text-white animate-pulse">
                          🔥 CUỒNG BẠO
                        </span>
                      )}
                    </div>
                    <div className="text-caption font-mono text-slate-400 flex items-center gap-2">
                      <span>Hệ: <strong className="text-amber-300">{currentBoss.element}</strong></span>
                      <span>•</span>
                      <span>Khắc bởi: <strong className="text-cyan-300">{currentBoss.weakness} (x1.45)</strong></span>
                      {selectedLinhCan.element === currentBoss.weakness && (
                        <span className="text-emerald-400 font-bold bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/50">
                          ⚡ ĐANG KHẮC CHẾ!
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-mono font-bold text-rose-300">
                    {bossHp.toLocaleString()} / {bossMaxHp.toLocaleString()} HP
                  </div>
                  <div className="text-caption font-mono text-slate-400">
                    {Math.round((bossHp / bossMaxHp) * 100)}%
                  </div>
                </div>
              </div>

              {/* Boss HP Bar */}
              <div className="relative w-full h-3.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full transition-all duration-150 ${
                    isBossEnraged
                      ? "bg-gradient-to-r from-red-600 via-rose-500 to-amber-500"
                      : "bg-gradient-to-r from-rose-600 to-red-500"
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100))}%` }}
                />
              </div>
            </div>

            {/* Middle: Arena Visual Area with Floating Damage Numbers & Combat Log */}
            <div className="relative flex-1 w-full flex items-center justify-around py-4">
              {/* Floating Damange Numbers Canvas Overlay */}
              <div className="absolute inset-0 pointer-events-none z-30">
                {floatingDamages.map((d) => (
                  <div
                    key={d.id}
                    className={`absolute font-mono font-black animate-float-damage select-none ${
                      d.isCrit ? "text-lg md:text-xl drop-shadow-[0_0_8px_#fbbf24]" : "text-sm md:text-base"
                    }`}
                    style={{
                      left: `${d.x}%`,
                      top: `${d.y}%`,
                      color: d.color,
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    {d.text}
                  </div>
                ))}
              </div>

              {/* Player Avatar with Animated Elemental Aura */}
              <div className="flex flex-col items-center relative">
                {/* Dynamic Animated Elemental Aura around player */}
                <div
                  className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isDodging ? "opacity-30 scale-95" : ""
                  }`}
                >
                  <div
                    className={`absolute inset-0 rounded-full border-2 border-dashed animate-spin opacity-80 ${
                      selectedLinhCan.element === ElementType.KIM
                        ? "border-amber-400 animate-kim-blade-circle"
                        : selectedLinhCan.element === ElementType.MOC
                        ? "border-emerald-400 animate-moc-life-wave"
                        : selectedLinhCan.element === ElementType.THUY
                        ? "border-cyan-400 animate-thuy-glacial-wave"
                        : selectedLinhCan.element === ElementType.HOA
                        ? "border-rose-500 animate-hoa-plasma-blast"
                        : "border-orange-400"
                    }`}
                  />
                  <div className="w-16 h-16 rounded-full bg-slate-900/90 border-2 border-amber-400 flex items-center justify-center text-3xl shadow-xl shadow-amber-500/20 z-10">
                    🧘
                  </div>
                  {/* Floating Elemental Particles */}
                  <div className="absolute -top-2 animate-bounce text-xs">
                    {selectedLinhCan.element === ElementType.KIM
                      ? "✨"
                      : selectedLinhCan.element === ElementType.MOC
                      ? "🍃"
                      : selectedLinhCan.element === ElementType.THUY
                      ? "❄️"
                      : selectedLinhCan.element === ElementType.HOA
                      ? "🔥"
                      : "🪨"}
                  </div>
                </div>
                <span className="text-xs font-serif font-bold text-amber-300 mt-1">
                  {playerStats.name} ({selectedLinhCan.element})
                </span>
                {isDodging && (
                  <span className="px-2 py-0.5 rounded-full bg-cyan-600 text-caption font-bold text-white mt-0.5 animate-pulse">
                    ⚡ LĂNG BA VI BỘ (BẤT TỬ)
                  </span>
                )}
              </div>

              {/* Clash Energy Centerpiece */}
              <div className="flex flex-col items-center text-center max-w-[200px]">
                <span className="text-2xl animate-pulse">⚔️</span>
                <span className="text-caption font-mono font-bold text-amber-400">
                  COMBO: {comboCount} HITS
                </span>
                {highestHit > 0 && (
                  <span className="text-caption font-mono text-slate-400">
                    Max Hit: <strong className="text-yellow-300">{highestHit}</strong>
                  </span>
                )}
              </div>

              {/* Boss Visual Entity */}
              <div className="flex flex-col items-center relative">
                <div
                  className={`w-28 h-28 rounded-full bg-rose-950/40 border-2 border-rose-500/80 flex items-center justify-center text-5xl shadow-2xl shadow-rose-600/40 relative transition-transform duration-200 ${
                    isBossEnraged ? "animate-bounce scale-110" : "animate-pulse"
                  }`}
                >
                  {currentBoss.icon}
                  <div className="absolute -bottom-2 px-2 py-0.5 rounded-full bg-rose-950 border border-rose-500 text-caption font-mono font-bold text-rose-300">
                    {currentBoss.element}
                  </div>
                </div>
                <span className="text-xs font-serif font-black text-rose-300 mt-1">
                  {currentBoss.name}
                </span>
              </div>
            </div>

            {/* Combat Log Drawer */}
            <div className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-2 h-14 overflow-hidden mb-2 text-left">
              <div className="text-caption font-mono space-y-0.5">
                {combatLogs.slice(0, 2).map((log, i) => (
                  <div key={i} className="text-slate-300 truncate">
                    {log}
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom: Player Health/Mana & Combat Controls Bar */}
            <div className="w-full bg-slate-900/95 border border-amber-500/40 rounded-2xl p-3 shadow-2xl backdrop-blur-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                {/* Player HP */}
                <div>
                  <div className="flex justify-between text-caption font-mono font-bold text-emerald-400 mb-0.5">
                    <span>❤️ KHÍ HUYẾT (HP)</span>
                    <span>{currentHp} / {maxHp}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-600 to-teal-400 transition-all duration-200"
                      style={{ width: `${Math.max(0, Math.min(100, (currentHp / maxHp) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* Player MP */}
                <div>
                  <div className="flex justify-between text-caption font-mono font-bold text-cyan-400 mb-0.5">
                    <span>🔷 PHÁP LỰC (MP)</span>
                    <span>{currentMp} / {maxMp}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-600 to-blue-400 transition-all duration-200"
                      style={{ width: `${Math.max(0, Math.min(100, (currentMp / maxMp) * 100))}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {/* 1. Basic Strike */}
                <button
                  onClick={handleBasicAttack}
                  disabled={basicCd > 0}
                  className={`px-3 py-2 rounded-xl font-serif font-black text-xs uppercase tracking-wider transition flex items-center gap-1.5 border ${
                    basicCd > 0
                      ? "bg-slate-800 text-slate-500 border-slate-700"
                      : "bg-slate-800 text-amber-300 border-amber-500/60 hover:bg-slate-700 shadow-md active:scale-95"
                  }`}
                >
                  <Swords className="w-4 h-4 text-amber-400" />
                  <span>THƯỜNG KÍCH</span>
                  {basicCd > 0 && <span className="font-mono text-caption">({basicCd.toFixed(1)}s)</span>}
                </button>

                {/* 2. Starting Skill */}
                <button
                  onClick={handleSkill1}
                  disabled={skill1Cd > 0 || currentMp < selectedLinhCan.startingSkill.mpCost}
                  className={`px-3 py-2 rounded-xl font-serif font-black text-xs uppercase tracking-wider transition flex items-center gap-1.5 border ${
                    skill1Cd > 0 || currentMp < selectedLinhCan.startingSkill.mpCost
                      ? "bg-slate-800 text-slate-500 border-slate-700"
                      : "bg-cyan-900/80 text-cyan-200 border-cyan-400 hover:bg-cyan-800 shadow-md shadow-cyan-900/30 active:scale-95"
                  }`}
                >
                  <Zap className="w-4 h-4 text-cyan-400" />
                  <span className="truncate max-w-[130px]">{selectedLinhCan.startingSkill.name}</span>
                  <span className="text-caption font-mono text-cyan-300">({selectedLinhCan.startingSkill.mpCost} MP)</span>
                  {skill1Cd > 0 && <span className="font-mono text-caption">({skill1Cd.toFixed(1)}s)</span>}
                </button>

                {/* 3. Ultimate Skill */}
                <button
                  onClick={handleUltimateSkill}
                  disabled={ultCd > 0 || currentMp < selectedLinhCan.ultimateSkill.mpCost}
                  className={`px-3.5 py-2 rounded-xl font-serif font-black text-xs uppercase tracking-wider transition flex items-center gap-1.5 border ${
                    ultCd > 0 || currentMp < selectedLinhCan.ultimateSkill.mpCost
                      ? "bg-slate-800 text-slate-500 border-slate-700"
                      : "bg-gradient-to-r from-rose-600 to-amber-600 text-white border-rose-400 hover:brightness-110 shadow-lg shadow-rose-600/40 active:scale-95"
                  }`}
                >
                  <Flame className="w-4 h-4 text-amber-300 animate-pulse" />
                  <span className="truncate max-w-[140px]">{selectedLinhCan.ultimateSkill.name}</span>
                  <span className="text-caption font-mono text-amber-200">({selectedLinhCan.ultimateSkill.mpCost} MP)</span>
                  {ultCd > 0 && <span className="font-mono text-caption">({ultCd.toFixed(1)}s)</span>}
                </button>

                {/* 4. Dodge / Khinh Công */}
                <button
                  onClick={handleDodge}
                  disabled={dodgeCd > 0}
                  className={`px-3 py-2 rounded-xl font-serif font-bold text-xs uppercase transition flex items-center gap-1.5 border ${
                    dodgeCd > 0
                      ? "bg-slate-800 text-slate-500 border-slate-700"
                      : "bg-purple-900/80 text-purple-200 border-purple-400 hover:bg-purple-800 shadow-md active:scale-95"
                  }`}
                >
                  <Shield className="w-4 h-4 text-purple-300" />
                  <span>KHINH CÔNG NÉ</span>
                  {dodgeCd > 0 && <span className="font-mono text-caption">({dodgeCd.toFixed(1)}s)</span>}
                </button>

                {/* 5. Healing Pill */}
                <button
                  onClick={handleUsePill}
                  disabled={pillCd > 0}
                  className={`px-3 py-2 rounded-xl font-serif font-bold text-xs uppercase transition flex items-center gap-1.5 border ${
                    pillCd > 0
                      ? "bg-slate-800 text-slate-500 border-slate-700"
                      : "bg-emerald-900/80 text-emerald-200 border-emerald-400 hover:bg-emerald-800 shadow-md active:scale-95"
                  }`}
                >
                  <Heart className="w-4 h-4 text-emerald-300" />
                  <span>LINH ĐAN HỒI PHỤC</span>
                  {pillCd > 0 && <span className="font-mono text-caption">({pillCd.toFixed(1)}s)</span>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= 3. INTERMISSION (BLESSINGS SELECTION) ================= */}
        {battleState === "INTERMISSION" && (
          <div className="relative z-10 max-w-xl w-full bg-slate-900/95 border-2 border-amber-500/80 rounded-3xl p-6 shadow-2xl backdrop-blur-md flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border-2 border-amber-500 flex items-center justify-center text-3xl mb-2 animate-bounce">
              🏆
            </div>
            <h2 className="text-xl md:text-2xl font-serif font-black text-amber-300 uppercase tracking-wide">
              CHIẾN THẮNG ẢI {currentStageIdx + 1}!
            </h2>
            <p className="text-xs text-slate-300 font-mono mt-1 mb-5">
              Chọn 1 Thiên Cơ Phúc Lành để tiếp thêm sức mạnh trước khi tiến vào Ải {currentStageIdx + 2}:
            </p>

            <div className="w-full flex flex-col gap-3 mb-5">
              {/* Blessing 1 */}
              <button
                onClick={() => applyBlessing("HEAL")}
                className="w-full p-3.5 rounded-2xl bg-slate-950/80 border border-emerald-500/60 hover:border-emerald-400 hover:bg-emerald-950/40 transition flex items-center gap-3 text-left group"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-xl group-hover:scale-110 transition">
                  💖
                </div>
                <div>
                  <div className="text-xs font-serif font-bold text-emerald-300 uppercase">
                    Huyết Phách Trân Đan
                  </div>
                  <div className="text-caption text-slate-400 font-mono">
                    Hồi phục lập tức 65% Khí Huyết & Pháp Lực hiện tại.
                  </div>
                </div>
              </button>

              {/* Blessing 2 */}
              <button
                onClick={() => applyBlessing("ATK")}
                className="w-full p-3.5 rounded-2xl bg-slate-950/80 border border-rose-500/60 hover:border-rose-400 hover:bg-rose-950/40 transition flex items-center gap-3 text-left group"
              >
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400 flex items-center justify-center text-xl group-hover:scale-110 transition">
                  ⚔️
                </div>
                <div>
                  <div className="text-xs font-serif font-bold text-rose-300 uppercase">
                    Thần Thông Cuồng Nộ
                  </div>
                  <div className="text-caption text-slate-400 font-mono">
                    Tăng vĩnh viễn +25% Sát Thương Tấn Công và +10% Tỷ Lệ Bạo Kích.
                  </div>
                </div>
              </button>

              {/* Blessing 3 */}
              <button
                onClick={() => applyBlessing("DEF")}
                className="w-full p-3.5 rounded-2xl bg-slate-950/80 border border-cyan-500/60 hover:border-cyan-400 hover:bg-cyan-950/40 transition flex items-center gap-3 text-left group"
              >
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-xl group-hover:scale-110 transition">
                  🛡️
                </div>
                <div>
                  <div className="text-xs font-serif font-bold text-cyan-300 uppercase">
                    Bất Diệt Kim Thân
                  </div>
                  <div className="text-caption text-slate-400 font-mono">
                    Tăng vĩnh viễn +35% Phòng Ngự và +250 Khí Huyết Tối Đa.
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* ================= 4. DEFEAT SCREEN ================= */}
        {battleState === "DEFEATED" && (
          <div className="relative z-10 max-w-md w-full bg-slate-900/95 border-2 border-red-600/80 rounded-3xl p-6 shadow-2xl backdrop-blur-md flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-red-600/20 border-2 border-red-500 flex items-center justify-center text-3xl mb-2">
              💀
            </div>
            <h2 className="text-xl md:text-2xl font-serif font-black text-red-400 uppercase tracking-wide">
              THỬ THÁCH THẤT BẠI
            </h2>
            <p className="text-xs text-slate-300 font-mono mt-1 mb-4">
              Bạn đã dừng bước tại Ải {currentStageIdx + 1} sau {Math.round(elapsedSeconds)} giây kiên cường chiến đấu.
            </p>

            <div className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-left text-xs font-mono mb-4 space-y-1">
              <div>Độ khó: <strong className={diffConfig.color}>{diffConfig.icon} {diffConfig.name} ({diffConfig.subTitle})</strong></div>
              <div>Ải đạt được: <strong className="text-amber-300">{currentStageIdx + 1} / {gauntletBosses.length}</strong></div>
              <div>Thời gian chiến đấu: <strong className="text-rose-300">{elapsedSeconds.toFixed(1)}s</strong></div>
              <div>Đòn đánh mạnh nhất: <strong className="text-yellow-300">{highestHit.toLocaleString()}</strong></div>
            </div>

            <div className="flex flex-col gap-2 w-full">
              <div className="flex gap-2 w-full">
                <button
                  onClick={startGauntlet}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-500 text-white font-serif font-bold text-xs uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <RotateCcw className="w-4 h-4" /> THỬ LẠI
                </button>
                <button
                  onClick={() => setBattleState("PREPARE")}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-serif font-bold text-xs uppercase tracking-wider transition border border-amber-500/40"
                >
                  ⚙️ ĐỔI ĐỘ KHÓ
                </button>
              </div>
              <button
                onClick={onReturnToWorldMap}
                className="w-full py-2 rounded-xl bg-slate-900 text-slate-400 font-serif font-bold text-xs uppercase tracking-wider hover:bg-slate-800 hover:text-slate-200 transition"
              >
                RÚT LUI RA BẢN ĐỒ
              </button>
            </div>
          </div>
        )}

        {/* ================= 5. GRAND VICTORY SCREEN ================= */}
        {battleState === "VICTORY" && (
          <div className="relative z-10 max-w-2xl w-full max-h-[88vh] overflow-y-auto bg-slate-900/95 border-2 border-amber-400/90 rounded-3xl p-4 md:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center text-center animate-fade-in my-auto">
            {/* Victory Crest Header */}
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-3xl mb-1.5 animate-bounce shadow-xl shadow-amber-500/30">
              👑
            </div>
            <h2 className="text-2xl md:text-3xl font-serif font-black text-amber-300 uppercase tracking-wide">
              ĐẠI PHÁ CỔ MA THẦN ĐIỆN!
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
              <div className={`px-4 py-1 rounded-full text-xs font-mono font-black uppercase tracking-wider bg-gradient-to-r ${rankInfo.badge} text-slate-950 shadow-lg`}>
                ĐẠT XẾP HẠNG: {rankInfo.rank} • {rankInfo.title}
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-mono font-black border ${diffConfig.border} ${diffConfig.color} bg-slate-950/80 shadow`}>
                ĐỘ KHÓ: {diffConfig.icon} {diffConfig.name}
              </div>
            </div>
            <p className="text-xs text-slate-300 font-mono mt-1.5 mb-3.5">
              Xuất sắc đả bại toàn bộ {gauntletBosses.length} Đại Boss liên hoàn bậc <strong className={diffConfig.color}>{diffConfig.name}</strong> trong thời gian kỷ lục!
            </p>

            {/* Battle Stats Metrics */}
            <div className="w-full grid grid-cols-3 gap-2 bg-slate-950/80 border border-slate-800 rounded-2xl p-2.5 mb-3.5 text-center">
              <div>
                <div className="text-caption text-slate-400 font-mono">TỔNG THỜI GIAN</div>
                <div className="text-sm font-mono font-black text-rose-300">{elapsedSeconds.toFixed(1)}s</div>
              </div>
              <div>
                <div className="text-caption text-slate-400 font-mono">COMBO TỐI ĐA</div>
                <div className="text-sm font-mono font-black text-amber-300">{comboCount} Hits</div>
              </div>
              <div>
                <div className="text-caption text-slate-400 font-mono">ĐÒN MẠNH NHẤT</div>
                <div className="text-sm font-mono font-black text-yellow-300">{highestHit.toLocaleString()}</div>
              </div>
            </div>

            {/* ================= REWARD CHEST & DROPPED ITEMS CENTERPIECE ================= */}
            <div className="relative w-full bg-slate-950/90 border-2 border-amber-500/60 rounded-3xl p-3.5 md:p-4 mb-3.5 overflow-hidden shadow-2xl">
              {/* Radial Sunburst Aura Behind Chest */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                <div className="w-[360px] h-[360px] rounded-full bg-[conic-gradient(from_0deg,#f59e0b,#ef4444,#06b6d4,#f59e0b)] blur-2xl animate-sunburst-spin" />
              </div>

              {/* Chest Header & Animation Status */}
              <div className="relative z-10 flex items-center justify-between gap-2 pb-2.5 border-b border-amber-500/30">
                <div className="flex items-center gap-2 text-left">
                  <div
                    ref={centerChestRef}
                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 border border-amber-300 flex items-center justify-center text-xl shadow-lg shadow-amber-500/40 animate-pulse shrink-0"
                  >
                    🎁
                  </div>
                  <div>
                    <div className="text-xs font-serif font-black text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                      <span>BẢO RƯƠNG CỔ MA THẦN ĐIỆN</span>
                      <span className="text-caption px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
                        {droppedLootItems.length} Cực Phẩm
                      </span>
                    </div>
                    <div className="text-caption text-slate-300 font-mono">
                      {lootAnimState === "IDLE" && "✨ Bảo rương đã mở! Chuẩn bị thu nạp vật phẩm vào túi đồ..."}
                      {lootAnimState === "FLYING" && "🚀 Đang chuyển linh bảo vào các ô trống trong túi đồ..."}
                      {lootAnimState === "COMPLETED" && "✅ Tất cả linh bảo đã được nạp an toàn vào Túi Đồ!"}
                    </div>
                  </div>
                </div>

                {lootAnimState === "IDLE" && (
                  <button
                    onClick={startLootFlight}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-serif font-black text-xs uppercase hover:brightness-110 active:scale-95 transition shadow-lg shadow-amber-500/30 cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <span>🚀 Thu Nhập Ngay</span>
                  </button>
                )}
              </div>

              {/* Center Dropped Items Showcase Cards */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-3">
                {droppedLootItems.map((item, idx) => {
                  const isFlying = lootAnimState === "FLYING";
                  const isCompleted = lootAnimState === "COMPLETED";
                  return (
                    <div
                      key={item.id}
                      ref={(el) => {
                        centerItemRefs.current[idx] = el;
                      }}
                      className={`relative p-2.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between text-left ${
                        isFlying
                          ? "opacity-30 scale-95 border-dashed border-slate-700 bg-slate-900/40"
                          : isCompleted
                          ? "bg-slate-900/80 border-emerald-500/50 shadow-md"
                          : "bg-slate-900/90 border-amber-500/50 shadow-xl shadow-amber-500/10 hover:border-amber-300"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-2xl p-1 rounded-xl bg-slate-950/80 border border-slate-800 shadow-inner shrink-0">
                          {item.icon}
                        </span>
                        <div className="overflow-hidden flex-1">
                          <div className="text-xs font-serif font-black text-amber-200 truncate">
                            {item.name}
                          </div>
                          <div className="text-caption font-mono text-cyan-300 truncate">
                            {item.rarity} • {item.slot}
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 text-caption font-mono text-slate-300 border-t border-slate-800/80 pt-1 flex justify-between items-center">
                        <span>+{item.atk} Công, +{item.hp} HP</span>
                        <span
                          className={`font-bold ${
                            isCompleted ? "text-emerald-400" : isFlying ? "text-amber-400" : "text-slate-400"
                          }`}
                        >
                          {isCompleted ? "✓ Trong Túi" : isFlying ? "Đang bay..." : "Chờ thu nạp"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Trajectory Guide Direction Indicator */}
              <div className="relative z-10 flex items-center justify-center gap-1.5 text-caption font-mono text-amber-400/80 mb-2">
                <span className="animate-bounce">👇</span>
                <span>Quỹ đạo linh khí bay vào các ô chứa trong Túi Đồ</span>
                <span className="animate-bounce">👇</span>
              </div>

              {/* ================= INVENTORY SLOTS DOCK TRAY ================= */}
              <div className="relative z-10 pt-2.5 border-t border-slate-800/90">
                <div className="flex items-center justify-between text-caption font-mono text-slate-300 mb-2">
                  <span className="flex items-center gap-1.5 font-serif font-bold text-emerald-300">
                    <Package className="w-3.5 h-3.5 text-emerald-400" /> TÚI ĐỒ TU TIÊN (CÁC Ô CHỨA)
                  </span>
                  <span className="text-slate-400 text-caption">
                    Sức chứa:{" "}
                    <strong className="text-amber-300 tabular-nums">
                      {inventory.length + (lootAnimState === "COMPLETED" ? droppedLootItems.length : 0)}/36
                    </strong>
                  </span>
                </div>

                {/* 8-slot Interactive Grid */}
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 w-full p-2.5 rounded-2xl bg-slate-950/90 border border-slate-800">
                  {inventoryTraySlots.map((slot) => {
                    const isLanded = slot.isLanded;
                    const isTarget = slot.isTarget;
                    const item = slot.item;

                    return (
                      <div
                        key={`slot_${slot.index}`}
                        ref={(el) => {
                          inventorySlotRefs.current[slot.index] = el;
                        }}
                        onMouseEnter={() => item && setSelectedSlotTooltip(item)}
                        onMouseLeave={() => setSelectedSlotTooltip(null)}
                        className={`relative aspect-square rounded-xl flex flex-col items-center justify-center p-1 text-center transition-all duration-300 select-none ${
                          isLanded
                            ? "bg-slate-900 border-2 border-amber-400/90 shadow-lg shadow-amber-500/30 animate-slot-impact"
                            : isTarget
                            ? "bg-amber-950/20 border-2 border-dashed border-amber-500/50 hover:border-amber-400 animate-pulse"
                            : item
                            ? "bg-slate-900/80 border border-slate-700/80 hover:border-slate-500"
                            : "bg-slate-950/60 border border-slate-800/60 text-slate-600"
                        }`}
                      >
                        {/* Golden Expanding Shockwave Ripple when item lands */}
                        {isLanded && (
                          <div className="absolute inset-0 rounded-xl border-2 border-amber-400 animate-slot-ripple pointer-events-none" />
                        )}

                        {/* Slot index */}
                        <span className="absolute top-0.5 left-1 text-caption font-mono text-slate-500">
                          #{slot.index + 1}
                        </span>

                        {/* Item Icon & Title */}
                        {item ? (
                          <>
                            <span className="text-xl md:text-2xl drop-shadow">{item.icon || "⚔️"}</span>
                            <span className="text-caption font-mono font-bold text-slate-300 truncate w-full px-0.5 mt-0.5">
                              {item.name}
                            </span>
                            {isLanded && (
                              <span className="absolute -top-1 -right-1 px-1 py-0.2 rounded bg-emerald-500 text-slate-950 text-caption font-mono font-black shadow">
                                MỚI
                              </span>
                            )}
                          </>
                        ) : isTarget ? (
                          <div className="flex flex-col items-center gap-0.5 text-amber-400">
                            <span className="text-xs">🎯</span>
                            <span className="text-caption font-mono font-bold">Ô ĐÍCH</span>
                          </div>
                        ) : (
                          <span className="text-caption font-mono text-slate-600">Trống</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Slot Tooltip on Hover */}
              {selectedSlotTooltip && (
                <div className="w-full mt-2.5 p-2 rounded-xl bg-slate-950/95 border border-amber-500/40 text-left text-xs animate-fade-in flex items-center justify-between">
                  <div>
                    <div className="font-serif font-bold text-amber-300 flex items-center gap-1.5">
                      <span>{selectedSlotTooltip.icon}</span>
                      <span>{selectedSlotTooltip.name}</span>
                      <span className="text-caption text-cyan-300 font-mono">[{selectedSlotTooltip.rarity}]</span>
                    </div>
                    <div className="text-caption text-slate-300 font-mono">{selectedSlotTooltip.description}</div>
                  </div>
                  <div className="text-right text-caption font-mono text-emerald-300 shrink-0 ml-3">
                    +{selectedSlotTooltip.atk} ATK • +{selectedSlotTooltip.hp} HP
                  </div>
                </div>
              )}

              {/* Resource Rewards Breakdown */}
              <div className="flex items-center justify-between text-caption font-mono text-slate-300 px-3 pt-2.5 mt-2 border-t border-slate-800">
                <span>💰 Vàng: <strong className="text-amber-300">+10,000</strong></span>
                <span>✨ Tu Vi: <strong className="text-cyan-300">+8,000 EXP</strong></span>
                <span>🔷 Đá: <strong className="text-purple-300">+50</strong></span>
                <span>🌿 Dược: <strong className="text-emerald-300">+25</strong></span>
              </div>
            </div>

            {/* Action Buttons */}
            {lootAnimState === "COMPLETED" ? (
              <div className="w-full flex flex-col sm:flex-row gap-2">
                <button
                  onClick={handleReturnHome}
                  className="flex-1 py-3 rounded-2xl font-serif font-black text-xs md:text-sm uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-xl bg-gradient-to-r from-amber-500 via-rose-500 to-amber-400 text-slate-950 hover:brightness-110 active:scale-95 cursor-pointer shadow-amber-500/40"
                >
                  <Award className="w-4 h-4" />
                  <span>RỜI CỔ MA THẦN ĐIỆN (LƯU THÀNH TÍCH)</span>
                </button>

                <button
                  onClick={startLootFlight}
                  className="px-4 py-3 rounded-2xl font-serif font-bold text-xs uppercase tracking-wide border border-amber-500/40 bg-slate-800/80 hover:bg-slate-700 text-amber-300 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  title="Xem lại hoạt họa linh bảo bay vào túi đồ"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>PHÁT LẠI HOẠT HỌA</span>
                </button>
              </div>
            ) : (
              <button
                onClick={startLootFlight}
                disabled={lootAnimState === "FLYING"}
                className={`w-full py-3.5 rounded-2xl font-serif font-black text-xs md:text-sm uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-2xl ${
                  lootAnimState === "FLYING"
                    ? "bg-slate-800 text-slate-400 border border-slate-700 cursor-wait"
                    : "bg-gradient-to-r from-amber-500 via-rose-500 to-amber-400 text-slate-950 hover:brightness-110 shadow-amber-500/40 active:scale-95 cursor-pointer"
                }`}
              >
                <Gift className="w-4 h-4" />
                <span>{lootAnimState === "FLYING" ? "ĐANG BAY VÀO TÚI ĐỒ..." : "THU THẬP VÀO TÚI ĐỒ (BẮT ĐẦU BAY)"}</span>
              </button>
            )}
          </div>
        )}

        {/* ================= FIXED FLYING LOOT LAYER ================= */}
        {lootAnimState === "FLYING" && (
          <div className="fixed inset-0 pointer-events-none z-[120] overflow-hidden">
            {flyingProjectiles.map((proj) => (
              <div
                key={`flying_${proj.id}_${animKey}`}
                className="fixed pointer-events-none"
                style={{
                  left: `${proj.startX}px`,
                  top: `${proj.startY}px`,
                  ["--fly-dx" as any]: `${proj.dx}px`,
                  ["--fly-dy" as any]: `${proj.dy}px`,
                  animationName: "fly-item-arc",
                  animationDuration: "0.85s",
                  animationTimingFunction: "cubic-bezier(0.2, 0.8, 0.2, 1)",
                  animationDelay: `${proj.delayMs}ms`,
                  animationFillMode: "forwards",
                }}
              >
                {/* Trailing Comet Sparkles */}
                {[1, 2, 3, 4].map((pIdx) => (
                  <span
                    key={pIdx}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-amber-300 via-rose-300 to-cyan-300 blur-[1px] pointer-events-none"
                    style={{
                      width: `${9 - pIdx * 1.5}px`,
                      height: `${9 - pIdx * 1.5}px`,
                      animationName: "fly-item-arc",
                      animationDuration: "0.85s",
                      animationTimingFunction: "cubic-bezier(0.2, 0.8, 0.2, 1)",
                      animationDelay: `${proj.delayMs + pIdx * 35}ms`,
                      animationFillMode: "forwards",
                      opacity: 0.85 - pIdx * 0.18,
                    }}
                  />
                ))}

                {/* The Flying Item Emblem */}
                <div className="relative -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/90 via-slate-900 to-rose-600/90 border-2 border-amber-300 shadow-[0_0_30px_rgba(251,191,36,1)] flex items-center justify-center text-3xl backdrop-blur-md">
                  <span>{proj.item.icon || "🎁"}</span>
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-cyan-400 border border-white animate-ping" />
                </div>
              </div>
            ))}

            {/* Floating Popups Above Target Slots */}
            {floatingPopups.map((pop) => {
              const targetEl = inventorySlotRefs.current[pop.slotIdx];
              if (!targetEl) return null;
              const rect = targetEl.getBoundingClientRect();
              return (
                <div
                  key={pop.id}
                  className="fixed pointer-events-none -translate-x-1/2 animate-gain-bubble text-xs font-serif font-black px-2.5 py-1 rounded-lg bg-slate-950/95 border border-amber-400/90 shadow-2xl flex items-center gap-1.5 z-[130]"
                  style={{
                    left: `${rect.left + rect.width / 2}px`,
                    top: `${rect.top}px`,
                  }}
                >
                  <span>✨</span>
                  <span className={pop.color}>{pop.text}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* ================= 6. BOSS RUSH SWEEP CELEBRATION MODAL ================= */}
        <Modal
          isOpen={Boolean(sweepModalData)}
          onClose={() => setSweepModalData(null)}
          size="lg"
          zIndexClass="z-[150]"
          panelClassName="bg-slate-900/95 border-2 border-amber-400 rounded-3xl shadow-[0_0_50px_rgba(251,191,36,0.3)]"
          title={sweepModalData ? `Càn Quét • ${sweepModalData.difficultyName}` : undefined}
        >
          {sweepModalData && (
            <div className="p-5 sm:p-6 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-rose-600 border-2 border-amber-300 flex items-center justify-center text-3xl mb-2 shadow-xl shadow-amber-500/40">
                ⚡
              </div>

              <div className="text-heading font-serif font-black text-amber-300 uppercase tracking-wide">
                Càn Quét Thành Công
              </div>
              <div className="text-xs font-mono font-bold text-cyan-300 mt-0.5">
                Cổ Ma Thần Điện • {sweepModalData.difficultyName}
              </div>

              <p className="text-xs text-slate-300 font-mono mt-2 mb-4">
                Sử dụng 2 Lệnh Bài Càn Quét diệt trừ toàn bộ Ma Thần, thu trọn linh tài bảo vật!
              </p>

              {/* Bosses Defeated Roster Mini */}
              <div className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl p-2.5 mb-3 flex items-center justify-around gap-2">
                {gauntletBosses.map((b) => (
                  <div key={b.id} className="flex flex-col items-center">
                    <span className="text-2xl">{b.icon}</span>
                    <span className="text-caption font-mono text-emerald-400 font-bold mt-0.5">✓ ĐÃ TRẢM</span>
                  </div>
                ))}
              </div>

              {/* Rewards Summary */}
              <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono mb-4">
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                  <div className="text-caption text-slate-400">VÀNG</div>
                  <div className="text-amber-300 font-bold text-sm">+{sweepModalData.gold.toLocaleString()}</div>
                </div>
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                  <div className="text-caption text-slate-400">TU VI (EXP)</div>
                  <div className="text-emerald-300 font-bold text-sm">+{sweepModalData.exp.toLocaleString()}</div>
                </div>
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                  <div className="text-caption text-slate-400">ĐÁ CƯỜNG HÓA</div>
                  <div className="text-sky-300 font-bold text-sm">+{sweepModalData.stones}</div>
                </div>
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                  <div className="text-caption text-slate-400">LINH THẢO</div>
                  <div className="text-emerald-400 font-bold text-sm">+{sweepModalData.herbs}</div>
                </div>
              </div>

              {/* Dropped Equipment */}
              <div className="w-full bg-slate-950/90 border border-amber-500/30 rounded-2xl p-3 mb-5 text-left">
                <div className="text-caption font-mono text-amber-300 uppercase font-bold mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> BẢO KHÍ & PHÁP BẢO THU ĐƯỢC:
                </div>
                <div className="space-y-2">
                  {sweepModalData.drops.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-900/90 border border-slate-800 p-2 rounded-xl flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{item.icon || "⚔️"}</span>
                        <div>
                          <div className="text-xs font-serif font-bold text-amber-200">
                            {item.name}
                          </div>
                          <div className="text-caption font-mono text-slate-400">
                            {item.rarity} • Cấp {item.level} • {item.element}
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-mono text-caption">
                        {item.atk && <span className="text-amber-400 font-bold">+{item.atk} ATK </span>}
                        {item.hp && <span className="text-emerald-400 font-bold">+{item.hp} HP </span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setSweepModalData(null)}
                className="w-full py-3 min-h-[44px] rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-serif font-black text-xs uppercase tracking-widest transition hover:brightness-110 active:scale-95 shadow-xl shadow-amber-500/30 cursor-pointer"
              >
                Thu Nhận &amp; Đóng
              </button>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
};

export default BossRushScreen;

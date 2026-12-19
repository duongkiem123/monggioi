/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { dungeonManager, DungeonInfo } from "../utils/DungeonManager";
import { playerProfile } from "../utils/playerProfile";
import { soundEffects } from "../utils/SoundEffects";
import { soundscapeManager } from "../utils/SoundscapeManager";
import {
  ArrowLeft,
  Shield,
  Sword,
  Award,
  Sparkles,
  Key,
  Zap,
  Skull,
  Flame,
  Trophy,
  Wind,
  AlertTriangle,
  CloudLightning,
  Activity,
  RefreshCw,
  Timer,
  Medal,
  Clock,
  Crown,
  Users
} from "lucide-react";
import { EquipmentGenerator } from "../utils/EquipmentGenerator";
import { createCatalogEquipment } from "../utils/EquipmentCatalog";
import { ElementType, Rarity, EquipmentSlotType, Item, PlayerStats } from "../types";
import {
  combatSyncManager,
  DungeonDifficulty,
  DIFFICULTY_CONFIGS,
} from "../utils/CombatSyncManager";
import { bossJournalManager } from "../utils/BossJournalManager";
import { getDungeonMetadata, DungeonMetadata } from "../utils/DungeonMetadata";
import BossRadarMiniMap, { DungeonRoomNode } from "./BossRadarMiniMap";
import { DungeonSweepModal } from "./DungeonSweepModal";
import { dungeonSweepManager } from "../utils/DungeonSweepManager";

export interface BossSpeedLeaderboardEntry {
  rank: number;
  playerName: string;
  sect: string;
  element: ElementType;
  clearTime: number; // in seconds
  realm: string;
  avatar: string;
}

// Simulated Top 3 Speed Clear Cultivators for Dungeons
const SIMULATED_BOSS_SPEED_LEADERBOARD: Record<string, BossSpeedLeaderboardEntry[]> = {
  cuu_tieu: [
    {
      rank: 1,
      playerName: "Vạn Lôi Thánh Chủ",
      sect: "Thiếu Lâm",
      element: ElementType.KIM,
      clearTime: 12.4,
      realm: "Kim Đan Trung Kỳ",
      avatar: "⚡👑",
    },
    {
      rank: 2,
      playerName: "Tử Tiêu Kiếm Thánh",
      sect: "Võ Đang",
      element: ElementType.KIM,
      clearTime: 17.1,
      realm: "Trúc Cơ Viên Mãn",
      avatar: "🌩️",
    },
    {
      rank: 3,
      playerName: "Cửu Trọng Lôi Quân",
      sect: "Hoa Sơn",
      element: ElementType.HOA,
      clearTime: 22.8,
      realm: "Trúc Cơ Tầng 9",
      avatar: "⚡",
    },
  ],
  thien_kiep: [
    {
      rank: 1,
      playerName: "Độc Cô Cầu Bại",
      sect: "Thiếu Lâm",
      element: ElementType.KIM,
      clearTime: 13.6,
      realm: "Kim Đan Sơ Kỳ",
      avatar: "⚡",
    },
    {
      rank: 2,
      playerName: "Tuyết Lạc Kiếm Tiên",
      sect: "Hoa Sơn",
      element: ElementType.THUY,
      clearTime: 18.2,
      realm: "Trúc Cơ Viên Mãn",
      avatar: "❄️",
    },
    {
      rank: 3,
      playerName: "Cửu U Lôi Đế",
      sect: "Đường Môn",
      element: ElementType.HOA,
      clearTime: 24.5,
      realm: "Trúc Cơ Tầng 6",
      avatar: "🌩️",
    },
  ],
  default: [
    {
      rank: 1,
      playerName: "Vô Cực Kiếm Tôn",
      sect: "Hoa Sơn",
      element: ElementType.KIM,
      clearTime: 11.4,
      realm: "Trúc Cơ Tầng 4",
      avatar: "⚔️",
    },
    {
      rank: 2,
      playerName: "Diệu Âm Tiên Tử",
      sect: "Nga My",
      element: ElementType.THUY,
      clearTime: 16.8,
      realm: "Trúc Cơ Tầng 2",
      avatar: "🌸",
    },
    {
      rank: 3,
      playerName: "Bắc Minh Cuồng Nhân",
      sect: "Cái Bang",
      element: ElementType.HOA,
      clearTime: 22.0,
      realm: "Luyện Khí Tầng 10",
      avatar: "🔥",
    },
  ],
};

interface DungeonScreenProps {
  dungeonId: string;
  gameDay: number;
  playerStats?: PlayerStats;
  onReturnToWorldMap: () => void;
  onOpenInventory?: () => void;
  onGoToCombat?: () => void;
  onAddRewards?: (exp: number, gold: number, stone: number, herb: number, items: Item[], killedEnemyName?: string) => void;
  onConsumeGold?: (amt: number) => boolean;
}

export const DungeonScreen: React.FC<DungeonScreenProps> = ({
  dungeonId,
  gameDay,
  playerStats,
  onReturnToWorldMap,
  onOpenInventory,
  onGoToCombat,
  onAddRewards,
  onConsumeGold,
}) => {
  const dungeons = dungeonManager.getDungeonsForDay(gameDay);
  const [activeDungeonId, setActiveDungeonId] = useState<string>(dungeonId);

  // Find active dungeon, fallback to first
  const dungeon = dungeons.find((d) => d.id === activeDungeonId) || dungeons[0];
  const metadata = getDungeonMetadata(dungeon.name);

  const [profile, setProfile] = useState(playerProfile.getData());
  const [difficulty, setDifficulty] = useState<DungeonDifficulty>(
    combatSyncManager.getStats().selectedDifficulty || "NORMAL"
  );

  const isLevel10Plus = (profile.level || 1) >= 10;
  const isLevel12Plus = (profile.level || 1) >= 12;
  const isThienKiepBoss = dungeon.bossName.includes("Thiên Kiếp Chi Linh") || dungeon.name.includes("Thiên Kiếp");
  const isCuuTieuLoiDe = dungeon.bossName.includes("Cửu Tiêu Lôi Đế") || dungeon.name.includes("Cửu Tiêu Lôi Ngục");
  const isLoiKiepBoss = isThienKiepBoss || isCuuTieuLoiDe;

  const diffConfig = DIFFICULTY_CONFIGS[difficulty] || DIFFICULTY_CONFIGS.NORMAL;
  const maxBossHp = Math.round(dungeon.bossHp * diffConfig.hpMult);

  const [bossHp, setBossHp] = useState(maxBossHp);
  const [isBossDefeated, setIsBossDefeated] = useState(false);
  const [isChestOpened, setIsChestOpened] = useState(false);
  const [showSweepModal, setShowSweepModal] = useState(false);

  // Boss 2: Năng Lượng Lôi Kiếp & Unique Lôi Phạt Channelling State
  const [bossThunderEnergy, setBossThunderEnergy] = useState<number>(0);
  const [isCastingLoiPhat, setIsCastingLoiPhat] = useState<boolean>(false);
  const [channelingCountdown, setChannelingCountdown] = useState<number>(3.0);

  // Resonance System (Cộng Hưởng Lôi Động x Lôi Phạt)
  const [resonanceBurstActive, setResonanceBurstActive] = useState<boolean>(false);
  const [resonanceBannerText, setResonanceBannerText] = useState<string | null>(null);

  // Boss Stun status (from Lôi Phạt or lightning counter)
  const [bossStunTimer, setBossStunTimer] = useState<number>(0);

  useEffect(() => {
    if (bossStunTimer <= 0) return;
    const stunInterval = setInterval(() => {
      setBossStunTimer((prev) => {
        if (prev <= 0.1) return 0;
        return +(prev - 0.1).toFixed(1);
      });
    }, 100);
    return () => clearInterval(stunInterval);
  }, [bossStunTimer]);

  // Player in-dungeon HP
  const maxPlayerHp = playerStats?.maxHp ? playerStats.maxHp : (profile.level || 1) * 80 + 350;
  const [playerHp, setPlayerHp] = useState(maxPlayerHp);

  // Lightning skill & Dodge system for Thiên Kiếp Chi Linh
  const [lightningState, setLightningState] = useState<"IDLE" | "CHARGING" | "DODGED" | "HIT">("IDLE");
  const [lightningCountdown, setLightningCountdown] = useState<number>(0);
  const [safeZone, setSafeZone] = useState<"LEFT" | "CENTER" | "RIGHT">("CENTER");
  const [playerZone, setPlayerZone] = useState<"LEFT" | "CENTER" | "RIGHT">("CENTER");
  const [attackCount, setAttackCount] = useState<number>(0);
  const [hasCritBonus, setHasCritBonus] = useState<boolean>(false);
  const [screenFlash, setScreenFlash] = useState<boolean>(false);
  const [screenShake, setScreenShake] = useState<boolean>(false);
  const [isHeavyCritShake, setIsHeavyCritShake] = useState<boolean>(false);

  // Lôi Kiếp 60s countdown timer & Lôi Phạt debuff (Must defeat boss in 60s)
  const [loiKiepTimer, setLoiKiepTimer] = useState<number>(60);
  const [hasLoiPhat, setHasLoiPhat] = useState<boolean>(false);

  // Impending Lightning Strike visuals & subtle screen tremors when Lôi Kiếp timer is low (<= 20s)
  const [impendingLightning, setImpendingLightning] = useState<{
    active: boolean;
    x: number;
    branch: number;
  } | null>(null);
  const [impendingStrikeFlash, setImpendingStrikeFlash] = useState<boolean>(false);
  const [playerClearRecord, setPlayerClearRecord] = useState<number | null>(null);

  const [log, setLog] = useState<string>(
    isCuuTieuLoiDe
      ? `⚡👑 CỬU TIÊU LÔI ĐẾ NGỰ TRỊ! Bạn đã bước vào cấm địa [${dungeon.name}]! Chú ý thanh Năng Lượng Lôi Kiếp và dùng Lôi Phạt để Phá Chiêu!`
      : isThienKiepBoss
      ? `⚡ CỬU THIÊN THẦN LÔI GIÁNG THẾ! Bạn đã bước vào [${dungeon.name}] đối đầu Thiên Kiếp Chi Linh!`
      : `Bạn đã bước vào Bí Cảnh [${diffConfig.name}] linh khí bao phủ!`
  );

  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const unsub = playerProfile.subscribe(() => setProfile({ ...playerProfile.getData() }));
    return unsub;
  }, []);

  // Update boss HP & reset Lôi Kiếp timer when dungeon changes
  useEffect(() => {
    soundscapeManager.updateLocation("DUNGEON", activeDungeonId);
    const newMaxHp = Math.round(dungeon.bossHp * diffConfig.hpMult);
    setBossHp(newMaxHp);
    setIsBossDefeated(false);
    setIsChestOpened(false);
    setLightningState("IDLE");
    setPlayerHp(maxPlayerHp);
    setHasCritBonus(false);
    setLoiKiepTimer(60);
    setHasLoiPhat(false);
    setBossThunderEnergy(0);
    setIsCastingLoiPhat(false);
    setChannelingCountdown(3.0);
    setResonanceBurstActive(false);
  }, [activeDungeonId]);

  // Lôi Kiếp 60-second countdown timer
  useEffect(() => {
    if (isBossDefeated || bossHp <= 0 || playerHp <= 0) return;

    const timer = setInterval(() => {
      setLoiKiepTimer((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setHasLoiPhat(true);
          setScreenShake(true);
          setScreenFlash(true);
          setTimeout(() => setScreenFlash(false), 300);
          setTimeout(() => setScreenShake(false), 650);
          soundEffects.playThunder();
          setLog("⚡ LÔI KIẾP GIÁNG THẾ! Đã quá 60 giây chưa hạ được Thủ Lĩnh! Đạo hữu dính hiệu ứng [LÔI PHẠT]: Giảm 40% sát thương gây ra!");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isBossDefeated, bossHp, playerHp, activeDungeonId]);

  // Periodic Lightning Strike effect & thunder rumble when Lôi Kiếp timer is running low (<= 20s)
  useEffect(() => {
    if (isBossDefeated || bossHp <= 0 || playerHp <= 0) {
      setImpendingLightning(null);
      return;
    }

    if (loiKiepTimer > 20 && !hasLoiPhat) {
      setImpendingLightning(null);
      return;
    }

    // Interval between lightning strikes speeds up when time is critically low
    const intervalMs = loiKiepTimer <= 8 ? 2000 : 3500;
    const strikeTimer = setInterval(() => {
      const randomX = Math.floor(Math.random() * 70) + 15;
      const randomBranch = Math.floor(Math.random() * 3);

      setImpendingLightning({
        active: true,
        x: randomX,
        branch: randomBranch,
      });
      setImpendingStrikeFlash(true);
      soundEffects.playThunder();

      setTimeout(() => {
        setImpendingStrikeFlash(false);
      }, 250);

      setTimeout(() => {
        setImpendingLightning(null);
      }, 450);
    }, intervalMs);

    return () => clearInterval(strikeTimer);
  }, [loiKiepTimer, hasLoiPhat, isBossDefeated, bossHp, playerHp]);

  // Periodic lightning charge for Thiên Kiếp Chi Linh
  useEffect(() => {
    if (!isThienKiepBoss || isBossDefeated || bossHp <= 0) {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      return;
    }

    const interval = setInterval(() => {
      if (lightningState === "IDLE" && !isBossDefeated && bossHp > 0) {
        triggerBossLightningSkill();
      }
    }, 7500);

    return () => clearInterval(interval);
  }, [isThienKiepBoss, isBossDefeated, bossHp, lightningState]);

  // Periodic Năng Lượng Lôi Kiếp accumulation & Lôi Phạt Channelling for Boss 2 (Cửu Tiêu Lôi Đế)
  useEffect(() => {
    if (!isCuuTieuLoiDe || isBossDefeated || bossHp <= 0) {
      return;
    }

    const energyInterval = setInterval(() => {
      // If boss is stunned, energy generation and channelling are frozen
      if (bossStunTimer > 0) return;

      if (isCastingLoiPhat) {
        setChannelingCountdown((prev) => {
          const next = +(prev - 0.2).toFixed(1);
          if (next <= 0) {
            // Boss unleashes "Cửu Trọng Lôi Phạt"!
            setIsCastingLoiPhat(false);
            setBossThunderEnergy(0);
            setScreenFlash(true);
            setScreenShake(true);
            soundEffects.playThunder();

            // Player takes 40% max HP damage and receives Lôi Phạt debuff
            const damage = Math.round(maxPlayerHp * 0.4);
            setPlayerHp((p) => Math.max(1, p - damage));
            setHasLoiPhat(true);
            setTimeout(() => setScreenFlash(false), 500);

            setLog(
              `🚨 NGUY CẤP: Cửu Tiêu Lôi Đế đã giáng "CỬU TRỌNG LÔI PHẠT"! Tử lôi tàn phá kinh mạch, gây ${damage} sát thương và làm suy yếu sát thương -40%!`
            );
            return 3.0;
          }
          return next;
        });
      } else {
        setBossThunderEnergy((prev) => {
          const next = Math.min(100, prev + 2);
          if (next >= 100) {
            setIsCastingLoiPhat(true);
            setChannelingCountdown(3.0);
            soundEffects.playThunder();
            setLog(
              `⚠️ BÁO ĐỘNG ĐỎ: Cửu Tiêu Lôi Đế đã tích tụ 100% Năng Lượng Lôi Kiếp! Boss đang tụ lực "Cửu Trọng Lôi Phạt" (3s)! Hãy dùng ngay Lôi Phạt hoặc kích hoạt Cộng Hưởng để Phá Chiêu!`
            );
          }
          return next;
        });
      }
    }, 400);

    return () => clearInterval(energyInterval);
  }, [isCuuTieuLoiDe, isBossDefeated, bossHp, bossStunTimer, isCastingLoiPhat, maxPlayerHp]);

  // Trigger Boss Wide-area Lightning Skill
  const triggerBossLightningSkill = () => {
    if (isBossDefeated || bossHp <= 0) return;

    const zones: Array<"LEFT" | "CENTER" | "RIGHT"> = ["LEFT", "CENTER", "RIGHT"];
    const chosenSafe = zones[Math.floor(Math.random() * zones.length)];
    setSafeZone(chosenSafe);
    setLightningState("CHARGING");
    setLightningCountdown(3.2);

    soundEffects.playShield();
    setLog(
      `⚠️ CẢNH BÁO LÔI KIẾP: Thiên Kiếp Chi Linh đang tụ Cửu Thiên Thần Lôi! Sấm sét giáng xuống trong 3.2s! Hãy nhanh chóng né vào [${
        chosenSafe === "LEFT" ? "BÊN TRÁI ⬅️" : chosenSafe === "RIGHT" ? "BÊN PHẢI ➡️" : "TRUNG TÂM 🛡️"
      }]!`
    );

    let timeLeft = 3.2;
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);

    countdownTimerRef.current = setInterval(() => {
      timeLeft = Math.max(0, +(timeLeft - 0.1).toFixed(1));
      setLightningCountdown(timeLeft);

      if (timeLeft <= 0) {
        if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
        resolveLightningStrike(chosenSafe);
      }
    }, 100);
  };

  // Resolve what happens when lightning strikes
  const resolveLightningStrike = (targetSafeZone: "LEFT" | "CENTER" | "RIGHT") => {
    if (isBossDefeated) return;

    // Check if player is in the designated safe zone
    if (playerZone === targetSafeZone) {
      // Successfully dodged
      setLightningState("DODGED");
      setHasCritBonus(true);
      soundEffects.playDodge();
      setLog(
        `⚡ NÉ TRÁNH THÀNH CÔNG! Bạn đã thi triển Thân Pháp né trọn vẹn Cửu Thiên Thần Lôi! Phản kích: Tăng 100% Sát Thương Bạo Kích!`
      );
      setTimeout(() => setLightningState("IDLE"), 2500);
    } else {
      // Failed to dodge -> Hit by full-screen lightning strike!
      setLightningState("HIT");
      soundEffects.playThunder();
      setScreenFlash(true);
      setScreenShake(true);

      const lightningDamage = Math.round(180 * diffConfig.damageMult + (profile.level || 1) * 8);
      const newPlayerHp = Math.max(0, playerHp - lightningDamage);
      setPlayerHp(newPlayerHp);

      setTimeout(() => setScreenFlash(false), 450);
      setTimeout(() => setScreenShake(false), 600);

      if (newPlayerHp <= 0) {
        soundEffects.playDefeat();
        setLog(
          `💥 LÔI KIẾP DIỆN RỘNG OANH KÍCH! Bạn nhận ${lightningDamage} sát thương sấm sét và kiệt sức! Vận công hộ thể điều tức...`
        );
        setTimeout(() => setPlayerHp(Math.round(maxPlayerHp * 0.4)), 3000);
      } else {
        setLog(
          `⚡💥 OANH TẠC LÔI ĐIỆN! Bạn bị Cửu Thiên Thần Lôi đánh trúng mất ${lightningDamage} HP! Hãy quan sát kỹ hướng sấm sét để né tránh!`
        );
      }

      setTimeout(() => setLightningState("IDLE"), 2500);
    }
  };

  // Player manual dodge button handler
  const handleDodgeToZone = (targetZone: "LEFT" | "CENTER" | "RIGHT") => {
    setPlayerZone(targetZone);
    soundEffects.playDodge();

    if (lightningState === "CHARGING") {
      if (targetZone === safeZone) {
        setLog(`🏃💨 Bạn đã vận Thân Pháp né vào [${targetZone === "LEFT" ? "Trái" : targetZone === "RIGHT" ? "Phải" : "Trung Tâm"}] - Khu vực an toàn!`);
      } else {
        setLog(`⚠️ Bạn né vào [${targetZone === "LEFT" ? "Trái" : targetZone === "RIGHT" ? "Phải" : "Trung Tâm"}], nhưng sấm sét đang nhắm vào đây! Hãy đổi hướng!`);
      }
    } else {
      setLog(`🏃 Vận Thân Pháp di chuyển đến vị trí: ${targetZone === "LEFT" ? "Bên Trái" : targetZone === "RIGHT" ? "Bên Phải" : "Trung Tâm"}`);
    }
  };

  // When changing difficulty reset boss HP & state for that difficulty run
  const handleSelectDifficulty = (newDiff: DungeonDifficulty) => {
    if (isBossDefeated) return;
    setDifficulty(newDiff);
    combatSyncManager.setDifficulty(newDiff);

    const newConfig = DIFFICULTY_CONFIGS[newDiff];
    const newMaxHp = Math.round(dungeon.bossHp * newConfig.hpMult);
    setBossHp(newMaxHp);
    soundEffects.playClick();
    setLog(`Đã chuyển độ khó Bí Cảnh sang: ${newConfig.name}! Boss HP x${newConfig.hpMult}`);
  };

  const handleAttackBoss = () => {
    if (playerHp <= 0) {
      setLog("⚠️ Bạn đang kiệt sức do trúng sấm sét! Vui lòng chờ hồi phục linh khí!");
      return;
    }

    soundEffects.playHit();
    const playerAtkStat = playerStats?.baseAtk ? Math.round(playerStats.baseAtk * 0.75) : (35 + profile.level * 8);
    const baseDamage = Math.round(playerAtkStat / (diffConfig.damageMult * 0.75));
    let calculatedDamage = hasCritBonus ? Math.round(baseDamage * 2.2) : baseDamage;
    if (hasLoiPhat) {
      calculatedDamage = Math.max(1, Math.round(calculatedDamage * 0.6)); // -40% damage penalty from Lôi Phạt!
    }
    const finalDamage = calculatedDamage;

    if (hasCritBonus) {
      setHasCritBonus(false);
      soundEffects.playSlash();
      setIsHeavyCritShake(true);
      setTimeout(() => setIsHeavyCritShake(false), 380);
    }

    const newHp = Math.max(0, bossHp - finalDamage);
    setBossHp(newHp);

    // Charge Boss 2 Năng Lượng Lôi Kiếp on hit (+4%)
    if (isCuuTieuLoiDe && !isBossDefeated && newHp > 0) {
      setBossThunderEnergy((prev) => {
        const next = Math.min(100, prev + 4);
        if (next >= 100 && !isCastingLoiPhat && bossStunTimer <= 0) {
          setIsCastingLoiPhat(true);
          setChannelingCountdown(3.0);
        }
        return next;
      });

      // Lôi Giáp Phản Kích: If energy >= 50% and not stunned, reflect damage
      if (bossThunderEnergy >= 50 && bossStunTimer <= 0) {
        const recoil = Math.round(10 * diffConfig.damageMult);
        setPlayerHp((p) => Math.max(1, p - recoil));
      }
    }

    // Check if player has unlocked or equipped 'Lôi Phạt' active skill
    const hasLoiPhatSkill =
      playerStats?.unlockedActiveSkills?.includes("loi_phat") ||
      playerStats?.equippedActiveSkillId === "loi_phat" ||
      (profile as any).equippedActiveSkillId === "loi_phat";
    
    let causedStun = false;
    if (hasLoiPhatSkill && Math.random() < 0.85 && newHp > 0) {
      causedStun = true;
      setBossStunTimer(1.5);
      soundEffects.playThunder();

      // If Boss was channeling Lôi Phạt, interrupt it immediately!
      if (isCastingLoiPhat) {
        setIsCastingLoiPhat(false);
        setBossThunderEnergy(0);
        setChannelingCountdown(3.0);
      }
    }

    const newAttackCount = attackCount + 1;
    setAttackCount(newAttackCount);

    // If fighting Thien Kiep Boss, every 3 attacks might trigger lightning skill if idle and not stunned
    if (isThienKiepBoss && newAttackCount % 3 === 0 && lightningState === "IDLE" && newHp > 0 && bossStunTimer <= 0) {
      triggerBossLightningSkill();
    }

    // Sync damage event globally
    combatSyncManager.recordDamage(finalDamage, `Bí Cảnh ${dungeon.name}`, dungeon.bossName);

    if (newHp === 0 && !isBossDefeated) {
      setIsBossDefeated(true);
      dungeonSweepManager.markDungeonCleared(dungeon.id);
      setLightningState("IDLE");
      setImpendingLightning(null);
      setIsCastingLoiPhat(false);
      setBossThunderEnergy(0);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      soundEffects.playLevelUp();

      // Record clear time for Speed Leaderboard
      const clearTimeSeconds = +(60 - Math.max(0, loiKiepTimer)).toFixed(1);
      if (!playerClearRecord || clearTimeSeconds < playerClearRecord) {
        setPlayerClearRecord(clearTimeSeconds);
      }

      // Sync Boss Kill event globally
      combatSyncManager.recordKill(
        dungeon.bossName,
        true,
        `Bí Cảnh ${dungeon.name}`,
        difficulty
      );

      // Record in Boss Journal
      const bossLookupId = isCuuTieuLoiDe ? "boss_id_105" : isThienKiepBoss ? "boss_id_104" : (dungeon.id || "boss_id_99");
      bossJournalManager.recordKill(
        bossLookupId,
        Math.max(15, attackCount * 3),
        finalDamage,
        difficulty as any
      );

      setLog(
        isCuuTieuLoiDe
          ? `👑 ĐẠI PHÁ CỬU TIÊU LÔI ĐẾ! Bạn đã chinh phục Boss Lôi Kiếp thứ hai trong ${clearTimeSeconds}s! Linh Hạch Lôi & Rương Thần Thoại đã xuất hiện!`
          : isThienKiepBoss
          ? `👑 ĐẠI THẮNG THIÊN KIẾP! Bạn đã vượt qua Lôi Kiếp trong ${clearTimeSeconds}s, đánh bại Thiên Kiếp Chi Linh! Rương Thần Thoại đã mở!`
          : `🏆 CHÚC MỪNG! Bạn đã diệt Boss ${dungeon.bossName} [Độ Khó: ${diffConfig.name}] trong ${clearTimeSeconds}s! Rương Bí Cảnh đã mở khóa!`
      );
    } else {
      let baseLog = hasCritBonus
        ? `⚡ BÙNG NỔ PHẢN ĐÒN! Bạn đánh trúng chí mạng ${finalDamage} sát thương lên ${dungeon.bossName}!${hasLoiPhat ? " (⚡ Bị Lôi Phạt -40%)" : ""}`
        : `⚔️ Bạn tấn công ${dungeon.bossName} gây ${finalDamage} sát thương!${hasLoiPhat ? " (⚡ Bị Lôi Phạt -40%)" : ""}`;
      if (causedStun) {
        baseLog += ` ⚡ [THẦN THÔNG LÔI PHẠT]: Thiên Lôi giáng trúng đầu! Boss bị CHOÁNG 1.5s và tan biến Năng Lượng Lôi Kiếp!`;
      }
      if (isCuuTieuLoiDe && bossThunderEnergy >= 50 && bossStunTimer <= 0) {
        baseLog += ` 🛡️ [Lôi Giáp]: Phản chấn 10 sát thương!`;
      }
      setLog(baseLog);
    }
  };

  // Handler for Resonance: Lôi Động x Lôi Phạt (Trigger AoE Lightning Burst)
  const handleTriggerResonance = () => {
    if (playerHp <= 0 || isBossDefeated || bossHp <= 0) return;

    setResonanceBurstActive(true);
    setResonanceBannerText("CỘNG HƯỞNG LÔI ĐỘNG X LÔI PHẠT: VẠN LÔI BẠO TỔNG!");
    setScreenShake(true);
    setIsHeavyCritShake(true);
    setScreenFlash(true);
    soundEffects.playThunder();

    setTimeout(() => setScreenFlash(false), 300);

    const baseAtk = 40 + (profile.level || 1) * 14;
    const resonanceMultiplier = 3.2;
    const resonanceDamage = Math.round(baseAtk * resonanceMultiplier + 250);

    const newHp = Math.max(0, bossHp - resonanceDamage);
    setBossHp(newHp);

    // Stun boss for 2.5s
    setBossStunTimer(2.5);

    // Break Boss channeling and completely discharge Năng Lượng Lôi Kiếp!
    setBossThunderEnergy(0);
    setIsCastingLoiPhat(false);
    setChannelingCountdown(3.0);

    combatSyncManager.recordDamage(resonanceDamage, `Bí Cảnh ${dungeon.name}`, dungeon.bossName);

    setTimeout(() => {
      setResonanceBurstActive(false);
      setIsHeavyCritShake(false);
    }, 1400);

    if (newHp === 0 && !isBossDefeated) {
      setIsBossDefeated(true);
      setLightningState("IDLE");
      setImpendingLightning(null);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      soundEffects.playLevelUp();

      const clearTimeSeconds = +(60 - Math.max(0, loiKiepTimer)).toFixed(1);
      if (!playerClearRecord || clearTimeSeconds < playerClearRecord) {
        setPlayerClearRecord(clearTimeSeconds);
      }

      combatSyncManager.recordKill(
        dungeon.bossName,
        true,
        `Bí Cảnh ${dungeon.name}`,
        difficulty
      );

      const bossLookupId = isCuuTieuLoiDe ? "boss_id_105" : isThienKiepBoss ? "boss_id_104" : (dungeon.id || "boss_id_99");
      bossJournalManager.recordKill(
        bossLookupId,
        Math.max(15, attackCount * 3),
        resonanceDamage,
        difficulty as any
      );

      setLog(
        `💥 CỘNG HƯỞNG BẠO PHÁ! Vạn Lôi Bạo Phá gây ${resonanceDamage} sát thương diện rộng và ĐÁNH BẠI ${dungeon.bossName}! Rương Thần Thoại đã mở!`
      );
    } else {
      setLog(
        `💥 [CỘNG HƯỞNG LÔI ĐỘNG X LÔI PHẠT]: Lôi Động hộ thể hòa cùng Thiên Lôi tạo hiệu ứng NỔ SÉT LAN TỎA DIỆN RỘNG! Gây ${resonanceDamage} sát thương, Choáng Boss 2.5s và triệt tiêu toàn bộ Năng Lượng Lôi Kiếp!`
      );
    }
  };

  const handleOpenChest = () => {
    if (isChestOpened) return;
    setIsChestOpened(true);
    soundEffects.playSuccess();
    dungeonManager.markCleared(dungeon.id);

    // Scaled rewards based on selected difficulty & Thien Kiep bonus
    const rewardGold = Math.round((isCuuTieuLoiDe ? 900 : isThienKiepBoss ? 600 : 300) * diffConfig.goldMult);
    const rewardExp = Math.round((isCuuTieuLoiDe ? 650 : isThienKiepBoss ? 450 : 150) * diffConfig.expMult);
    const rewardStones = diffConfig.stoneBonus + (isCuuTieuLoiDe ? 4 : isThienKiepBoss ? 2 : 0);

    playerProfile.addGold(rewardGold);
    playerProfile.addExp(rewardExp);
    if (rewardStones > 0) {
      playerProfile.addStones(rewardStones);
    }

    // Determine Rarity drop based on difficulty
    let dropRarity = Rarity.HIEM;
    if (diffConfig.dropRarityBoost >= 1 || isThienKiepBoss || isCuuTieuLoiDe) {
      dropRarity = Rarity.HUYEN_THOAI;
    }

    const rewardItem = EquipmentGenerator.generateRandomDropItem(profile.level, dropRarity);
    playerProfile.addToInventory(rewardItem);

    const itemsText = [`[${rewardItem.rarity}] ${rewardItem.name}`];

    // Drops from Boss Lôi Kiếp dedicated into 'Túi Đựng Lôi Linh':
    const daLoiKiepCount = Math.floor(Math.random() * 3) + 3; // 3-5 viên Đá Lôi Kiếp
    playerProfile.addDaLoiKiep(daLoiKiepCount);

    const daLoiKiepItem: Item = {
      id: "da_loi_kiep_" + Date.now(),
      name: "Đá Lôi Kiếp",
      description: "Đá thiên kiếp ngưng tụ tinh hoa sấm sét, là nguyên vật liệu cốt lõi để mở khóa Thần Thông 'Lôi Phạt' (Choáng 1.5s) trong Thiền Định (Meditation).",
      rarity: Rarity.HUYEN_THOAI,
      slot: EquipmentSlotType.NGOC_BOI,
      element: ElementType.KIM,
      level: 0,
      atk: 18,
      def: 12,
      hp: 60,
      crit: 0.05,
      iconName: "Zap",
      icon: "⚡",
      quantity: daLoiKiepCount,
      stackCount: daLoiKiepCount,
      inLoiLinhPouch: true,
      isLoiLinhItem: true,
    };
    playerProfile.addToLoiLinhInventory(daLoiKiepItem);
    itemsText.push(`⚡ ${daLoiKiepCount}x Đá Lôi Kiếp`);

    // Drops 'Linh Hạch Lôi' from Boss Lôi Kiếp (Guaranteed from Boss 2, with drop rate for Boss 1)
    const linhHachLoiCount = isCuuTieuLoiDe ? (Math.floor(Math.random() * 2) + 2) : 1; // 2-3 viên từ Boss 2
    playerProfile.addLinhHachLoi(linhHachLoiCount);

    const linhHachLoiItem: Item = {
      id: "linh_hach_loi_" + Date.now(),
      name: "Linh Hạch Lôi",
      description: "Linh hạch thuần khiết kết tinh từ sấm sét của Boss Lôi Kiếp, dùng để nâng cấp thêm cấp độ và uy lực của tất cả kỹ năng chủ động hiện có!",
      rarity: Rarity.THAN_THOAI,
      slot: EquipmentSlotType.NGOC_BOI,
      element: ElementType.KIM,
      level: 0,
      atk: 35,
      def: 25,
      hp: 160,
      crit: 0.08,
      iconName: "Zap",
      icon: "⚡💎",
      quantity: linhHachLoiCount,
      stackCount: linhHachLoiCount,
      inLoiLinhPouch: true,
      isLoiLinhItem: true,
    };
    playerProfile.addToLoiLinhInventory(linhHachLoiItem);
    itemsText.push(`⚡💎 ${linhHachLoiCount}x Linh Hạch Lôi (Nâng cấp Kỹ Năng)`);

    if (isCuuTieuLoiDe) {
      const cuuTieuBase = createCatalogEquipment(
        EquipmentSlotType.NGOC_BOI,
        Rarity.THAN_THOAI,
        ElementType.KIM,
        Math.max(15, profile.level || 15),
        "Cửu Tiêu Lôi Đế Ấn"
      );
      const cuuTieuAnItem: Item = {
        ...cuuTieuBase,
        id: "cuu_tieu_loi_de_an_" + Date.now(),
        name: "Cửu Tiêu Lôi Đế Ấn",
        description: "Bảo vật truyền thế của Cửu Tiêu Lôi Đế, tăng vọt 55 Tấn Công, 220 HP và 10% Tỷ Lệ Bạo Kích.",
        atk: Math.max(cuuTieuBase.atk, 55),
        def: Math.max(cuuTieuBase.def, 30),
        hp: Math.max(cuuTieuBase.hp, 220),
        crit: Math.max(cuuTieuBase.crit, 0.1),
        iconName: "Shield",
        icon: "⚡👑",
        inLoiLinhPouch: true,
        isLoiLinhItem: true,
      };
      playerProfile.addToLoiLinhInventory(cuuTieuAnItem);
      itemsText.push(`👑 [Thần Thoại] Cửu Tiêu Lôi Đế Ấn`);
    }

    if (isThienKiepBoss) {
      const loiKhaiBase = createCatalogEquipment(
        EquipmentSlotType.AO,
        Rarity.HUYEN_THOAI,
        ElementType.KIM,
        Math.max(10, profile.level || 10),
        "Cửu Tiêu Lôi Thần Khải"
      );
      const loiKhaiItem: Item = {
        ...loiKhaiBase,
        id: "cuu_tieu_loi_than_khai_" + Date.now(),
        name: "Cửu Tiêu Lôi Thần Khải",
        description: "Chiến giáp thượng cổ rèn từ Cửu Thiên Lôi Vân, kháng thiên kiếp, tăng 180 HP và 45 Giáp, bảo vật rơi ra từ Boss Lôi Kiếp.",
        atk: Math.max(loiKhaiBase.atk, 25),
        def: Math.max(loiKhaiBase.def, 45),
        hp: Math.max(loiKhaiBase.hp, 180),
        crit: Math.max(loiKhaiBase.crit, 0.03),
        iconName: "Shield",
        icon: "🛡️",
        inLoiLinhPouch: true,
        isLoiLinhItem: true,
      };
      playerProfile.addToLoiLinhInventory(loiKhaiItem);

      const thienKiepBase = createCatalogEquipment(
        EquipmentSlotType.NGOC_BOI,
        Rarity.HUYEN_THOAI,
        ElementType.KIM,
        Math.max(10, profile.level || 10),
        "Thiên Kiếp Lôi Tinh Đan"
      );
      const thienKiepDanItem: Item = {
        ...thienKiepBase,
        id: "thien_kiep_dan_" + Date.now(),
        name: "Thiên Kiếp Lôi Tinh Đan",
        description: "Đan dược ngưng tụ lôi kiếp, giúp tôi luyện gân cốt, tăng 120 HP tối đa khi đột phá.",
        atk: Math.max(thienKiepBase.atk, 15),
        def: Math.max(thienKiepBase.def, 15),
        hp: Math.max(thienKiepBase.hp, 120),
        crit: Math.max(thienKiepBase.crit, 0.04),
        iconName: "Pill",
        icon: "💊",
        inLoiLinhPouch: true,
        isLoiLinhItem: true,
      };
      playerProfile.addToLoiLinhInventory(thienKiepDanItem);

      itemsText.push(`⚡ [Huyền Thoại] Cửu Tiêu Lôi Thần Khải`);
      itemsText.push(`💊 Thiên Kiếp Lôi Tinh Đan (+Đột Phá Trúc Cơ)`);
    }

    // Mount drop chance increases with difficulty
    const mountChance = difficulty === "HELL" ? 0.85 : difficulty === "HARD" ? 0.5 : 0.25;
    if (Math.random() < mountChance || isThienKiepBoss) {
      const rareMount = EquipmentGenerator.generateRareBossMount(profile.level || 20);
      rareMount.inLoiLinhPouch = true;
      rareMount.isLoiLinhItem = true;
      playerProfile.addToLoiLinhInventory(rareMount);
      itemsText.push(`🦄 ${rareMount.name} (Hiếm Boss)`);
    }

    // Sync chest rewards cleanly into App.tsx React state & localStorage save
    onAddRewards?.(rewardExp, rewardGold, rewardStones, 0, [rewardItem], dungeon.bossName);

    // Record dungeon clear globally
    combatSyncManager.recordDungeonClear(dungeon.name, difficulty, rewardGold, rewardExp);

    setLog(
      `✨ THẮNG LỢI BÍ CẢNH [${diffConfig.name}]! Mở Rương nhận: ${itemsText.join(
        ", "
      )} + ${rewardGold} Vàng, + ${rewardExp} EXP! ⚡ [TÚI ĐỰNG LÔI LINH]: Đã tự động cất vật phẩm rơi từ Boss vào Túi Đựng Lôi Linh để không làm đầy hòm đồ chính!`
    );
  };

  return (
    <div
      className={`relative w-full flex-1 bg-slate-950 text-slate-100 flex flex-col items-center justify-between p-3 sm:p-5 select-none ${
        ((loiKiepTimer <= 15 || hasLoiPhat) && !isBossDefeated && bossHp > 0)
          ? "animate-lightning-tremor"
          : screenShake
          ? "animate-bounce"
          : ""
      }`}
    >
      {/* Ominous Dark Purple Mood Overlay when Lôi Kiếp countdown is low or penalty active */}
      {((loiKiepTimer <= 20 || hasLoiPhat) && !isBossDefeated && bossHp > 0) && (
        <div className="fixed inset-0 pointer-events-none z-30 transition-all duration-700">
          {/* Deep dark purple vignette & ambient tone shifting */}
          <div className="absolute inset-0 bg-gradient-to-b from-purple-950/75 via-purple-900/40 to-slate-950/85 animate-lightning-pulse-purple" />
          <div className="absolute inset-0 shadow-[inset_0_0_150px_rgba(107,33,168,0.85)] border-4 border-purple-500/40" />

          {/* Ominous Lôi Kiếp Warning Banner */}
          <div className="absolute top-28 sm:top-32 left-1/2 -translate-x-1/2 max-w-[92vw] text-center bg-purple-950/95 border border-purple-400/80 px-4 py-1.5 rounded-full shadow-[0_0_30px_rgba(168,85,247,0.7)] flex items-center gap-2 text-purple-200 text-xs font-mono font-bold z-40">
            <CloudLightning className="w-4 h-4 text-purple-300 shrink-0" />
            <span>⚡ THIÊN LÔI ÁP LỰC: LÔI KIẾP SẮP HẾT HẠN (CÒN {loiKiepTimer}S)!</span>
          </div>
        </div>
      )}

      {/* Impending Lightning Strike SVG Bolt flashing across screen */}
      {impendingLightning && (
        <div className="fixed inset-0 z-40 pointer-events-none overflow-hidden">
          <svg
            className="w-full h-full animate-lightning-bolt"
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
          >
            <defs>
              <filter id="dungeon-lightning-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Outer Purple/Violet Corona */}
            <path
              d={
                impendingLightning.branch === 0
                  ? `M ${impendingLightning.x * 10} 0 L ${impendingLightning.x * 10 - 45} 240 L ${impendingLightning.x * 10 + 40} 430 L ${impendingLightning.x * 10 - 25} 670 L ${impendingLightning.x * 10 + 50} 860 L ${impendingLightning.x * 10} 1000`
                  : impendingLightning.branch === 1
                  ? `M ${impendingLightning.x * 10} 0 L ${impendingLightning.x * 10 + 55} 190 L ${impendingLightning.x * 10 - 35} 390 L ${impendingLightning.x * 10 + 25} 610 L ${impendingLightning.x * 10 - 50} 800 L ${impendingLightning.x * 10 + 15} 1000`
                  : `M ${impendingLightning.x * 10} 0 L ${impendingLightning.x * 10 - 30} 270 L ${impendingLightning.x * 10 + 45} 540 L ${impendingLightning.x * 10 - 40} 760 L ${impendingLightning.x * 10 + 25} 1000`
              }
              stroke="#c084fc"
              strokeWidth="6"
              fill="none"
              filter="url(#dungeon-lightning-glow)"
            />
            {/* Inner Pure White Lightning Core */}
            <path
              d={
                impendingLightning.branch === 0
                  ? `M ${impendingLightning.x * 10} 0 L ${impendingLightning.x * 10 - 45} 240 L ${impendingLightning.x * 10 + 40} 430 L ${impendingLightning.x * 10 - 25} 670 L ${impendingLightning.x * 10 + 50} 860 L ${impendingLightning.x * 10} 1000`
                  : impendingLightning.branch === 1
                  ? `M ${impendingLightning.x * 10} 0 L ${impendingLightning.x * 10 + 55} 190 L ${impendingLightning.x * 10 - 35} 390 L ${impendingLightning.x * 10 + 25} 610 L ${impendingLightning.x * 10 - 50} 800 L ${impendingLightning.x * 10 + 15} 1000`
                  : `M ${impendingLightning.x * 10} 0 L ${impendingLightning.x * 10 - 30} 270 L ${impendingLightning.x * 10 + 45} 540 L ${impendingLightning.x * 10 - 40} 760 L ${impendingLightning.x * 10 + 25} 1000`
              }
              stroke="#ffffff"
              strokeWidth="2.5"
              fill="none"
            />
          </svg>
        </div>
      )}

      {/* Screen flash on lightning strike */}
      {(screenFlash || impendingStrikeFlash) && (
        <div className="fixed inset-0 bg-purple-200/50 z-50 pointer-events-none transition-opacity duration-150 animate-lightning-strike-flash" />
      )}

      {/* FULLSCREEN RESONANCE LIGHTNING EXPLOSION OVERLAY */}
      {resonanceBurstActive && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden">
          {/* Intense screen flash */}
          <div className="absolute inset-0 bg-yellow-200/40 animate-resonance-flash pointer-events-none" />

          {/* Shockwave expanding circles */}
          <div className="w-96 h-96 rounded-full border-4 border-amber-300 animate-resonance-wave pointer-events-none" />
          <div
            className="w-80 h-80 rounded-full border-2 border-purple-400 animate-resonance-wave pointer-events-none"
            style={{ animationDelay: "0.15s" }}
          />

          {/* Radial Lightning Bolts SVG */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 800 800">
            <path d="M 400 400 L 320 280 L 290 310 L 190 170" stroke="#facc15" strokeWidth="4.5" fill="none" className="animate-pulse" />
            <path d="M 400 400 L 490 270 L 530 310 L 630 180" stroke="#c084fc" strokeWidth="4.5" fill="none" className="animate-pulse" />
            <path d="M 400 400 L 340 530 L 310 500 L 230 630" stroke="#38bdf8" strokeWidth="3.5" fill="none" className="animate-pulse" />
            <path d="M 400 400 L 470 520 L 510 490 L 590 640" stroke="#f472b6" strokeWidth="3.5" fill="none" className="animate-pulse" />
          </svg>

          {/* Floating Resonance Banner */}
          <div className="relative z-10 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-purple-700 to-rose-600 text-white font-serif font-black text-sm md:text-base border-2 border-amber-300 shadow-[0_0_50px_rgba(251,191,36,0.95)] animate-resonance-banner flex flex-col items-center gap-1.5 backdrop-blur-md">
            <div className="flex items-center gap-2 text-yellow-200 text-base md:text-lg">
              <Zap className="w-5 h-5 text-yellow-300 animate-bounce" />
              <span>💥 VẠN LÔI BẠO PHÁ! CỘNG HƯỞNG THÀNH CÔNG!</span>
              <Zap className="w-5 h-5 text-yellow-300 animate-bounce" />
            </div>
            <div className="text-xs font-mono tracking-wide text-amber-100">
              Lôi Động Hộ Thể x Lôi Phạt Giáng Thế kích nổ sấm sét lan tỏa diện rộng!
            </div>
            <div className="text-caption font-mono text-emerald-200 bg-black/50 px-2.5 py-0.5 rounded border border-emerald-400/40">
              ⚡ Sát Thương Diện Rộng • Boss Bị Choáng 2.5s • Phá Tan Năng Lượng Lôi Kiếp!
            </div>
          </div>
        </div>
      )}

      {/* Atmospheric Background with Lightning for Thien Kiep */}
      <div className={`absolute inset-0 ${isThienKiepBoss ? "bg-gradient-to-b from-indigo-950 via-purple-950 to-black" : "bg-gradient-to-b from-purple-950/40 via-slate-950 to-black"} opacity-95 pointer-events-none`} />

      {/* Header Bar */}
      <div className="relative z-10 w-full max-w-4xl bg-slate-900/90 border border-purple-500/40 rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onReturnToWorldMap}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-purple-300 font-serif font-bold text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" /> THOÁT BÍ CẢNH
          </button>
          <div>
            <h1 className="text-base font-serif font-black text-purple-300 tracking-wide uppercase flex items-center gap-1.5">
              {isThienKiepBoss ? <CloudLightning className="w-4 h-4 text-amber-300 animate-pulse" /> : <span>🗡️</span>}
              {dungeon.name}
            </h1>
            <p className="text-xs text-slate-400 font-mono">Bí Cảnh Cấp {dungeon.levelReq}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Level 10 Special Boss Selector Switch */}
          {isLevel10Plus && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => {
                  const thienKiepDungeon = dungeons.find((d) => d.bossName.includes("Thiên Kiếp Chi Linh") || d.name.includes("Thiên Kiếp"));
                  if (thienKiepDungeon) {
                    setActiveDungeonId(thienKiepDungeon.id);
                    soundEffects.playThunder();
                  }
                }}
                className={`px-2.5 py-1.5 rounded-xl font-serif font-black text-caption border transition flex items-center gap-1 cursor-pointer ${
                  isThienKiepBoss
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-lg shadow-amber-500/20 ring-2 ring-amber-400"
                    : "bg-indigo-950/80 text-indigo-300 border-indigo-500/40 hover:bg-indigo-900/80"
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                {isThienKiepBoss ? "BOSS 1: THIÊN KIẾP" : "⚡ BOSS 1: THIÊN KIẾP"}
              </button>

              <button
                onClick={() => {
                  const cuuTieuDungeon = dungeons.find((d) => d.bossName.includes("Cửu Tiêu Lôi Đế") || d.name.includes("Cửu Tiêu Lôi Ngục"));
                  if (cuuTieuDungeon) {
                    setActiveDungeonId(cuuTieuDungeon.id);
                    soundEffects.playThunder();
                  }
                }}
                className={`px-2.5 py-1.5 rounded-xl font-serif font-black text-caption border transition flex items-center gap-1 cursor-pointer ${
                  isCuuTieuLoiDe
                    ? "bg-purple-600/30 text-amber-300 border-purple-400 shadow-lg shadow-purple-500/20 ring-2 ring-purple-400"
                    : "bg-slate-950/80 text-purple-300 border-purple-500/40 hover:bg-purple-900/80"
                }`}
              >
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                {isCuuTieuLoiDe ? "BOSS 2: LÔI ĐẾ" : "⚡👑 BOSS 2: LÔI ĐẾ"}
              </button>
            </div>
          )}

          {onOpenInventory && (
            <button
              onClick={onOpenInventory}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-serif font-bold border border-amber-500/30 hover:bg-amber-500/30 transition"
            >
              Túi Đồ
            </button>
          )}
        </div>
      </div>

      {/* Main Boss Encounter Arena */}
      <div className={`relative z-10 w-full max-w-3xl my-auto bg-slate-900/90 border-2 ${isThienKiepBoss ? "border-amber-500/60 shadow-amber-500/15" : "border-purple-500/50"} rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center my-6 backdrop-blur-sm ${isHeavyCritShake ? "animate-heavy-shake" : ""}`}>
        
        {/* Special Banner for Level 10 Lôi Kiếp */}
        {isThienKiepBoss && (
          <div className="w-full bg-gradient-to-r from-amber-950/90 via-indigo-950/90 to-purple-950/90 border border-amber-500/50 rounded-xl p-3 mb-4 flex items-center justify-between text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center text-xl animate-pulse">
                ⚡
              </div>
              <div>
                <div className="font-serif font-black text-amber-300 text-xs flex items-center gap-1.5">
                  <span>THIÊN KIẾP CHI LINH GIÁNG THẾ (LUYỆN KHÍ TẦNG 10)</span>
                  <span className="px-1.5 py-0.2 bg-rose-950 text-rose-300 text-caption rounded border border-rose-500/30">CỰC NGUY HIỂM</span>
                </div>
                <div className="text-caption text-slate-300 font-mono">
                  Sở hữu kỹ năng Lôi Điện Diện Rộng. Chú ý hướng sấm sét và vận Thân Pháp Né Tránh!
                </div>
              </div>
            </div>
            {hasCritBonus && (
              <div className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-400 text-caption font-mono font-bold animate-bounce">
                ⚡ +100% SÁT THƯƠNG PHẢN ĐÒN!
              </div>
            )}
          </div>
        )}

        {/* Special Banner for Boss 2: Cửu Tiêu Lôi Đế */}
        {isCuuTieuLoiDe && (
          <div className="w-full bg-gradient-to-r from-purple-950/95 via-indigo-950/90 to-rose-950/95 border-2 border-purple-400/80 rounded-xl p-3 mb-4 flex items-center justify-between text-left shadow-lg shadow-purple-950/50">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-purple-500/30 border-2 border-amber-400 flex items-center justify-center text-2xl animate-pulse">
                ⚡👑
              </div>
              <div>
                <div className="font-serif font-black text-amber-300 text-xs flex items-center gap-1.5 flex-wrap">
                  <span>BOSS 2: CỬU TIÊU LÔI ĐẾ (CƠ CHẾ LÔI PHẠT ĐỘC NHẤT)</span>
                  <span className="px-1.5 py-0.2 bg-purple-500/30 text-purple-200 text-caption rounded border border-purple-400">RƠI LINH HẠCH LÔI</span>
                  <span className="px-1.5 py-0.2 bg-rose-500/30 text-rose-300 text-caption rounded border border-rose-400">CHÍ TÔN</span>
                </div>
                <div className="text-caption text-slate-300 font-mono mt-0.5">
                  Tích tụ <strong className="text-yellow-300">Năng Lượng Lôi Kiếp</strong> để giáng <strong className="text-rose-400">Cửu Trọng Lôi Phạt</strong>. Kích hoạt <strong className="text-cyan-300">Cộng Hưởng Lôi Động x Lôi Phạt</strong> để phá chiêu!
                </div>
              </div>
            </div>
            <div className="text-right shrink-0 pl-2">
              <span className="text-caption font-mono font-bold text-amber-300 bg-amber-950/80 px-2 py-1 rounded border border-amber-400/60 block">
                💎 Rơi Linh Hạch Lôi
              </span>
            </div>
          </div>
        )}

        {/* Difficulty Selector */}
        <div className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 mb-4 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-xs font-serif font-bold text-slate-300 uppercase tracking-wider">
            <Flame className="w-4 h-4 text-rose-400" /> CHỌN ĐỘ KHÓ BÍ CẢNH:
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {(["NORMAL", "HARD", "HELL"] as DungeonDifficulty[]).map((dKey) => {
              const cfg = DIFFICULTY_CONFIGS[dKey];
              const isSelected = difficulty === dKey;
              return (
                <button
                  key={dKey}
                  onClick={() => handleSelectDifficulty(dKey)}
                  disabled={isBossDefeated}
                  className={`px-3 py-1.5 rounded-lg font-serif font-bold text-xs border transition flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? cfg.badgeColor + " ring-2 ring-amber-400 scale-105 shadow-md"
                      : "bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700"
                  } ${isBossDefeated ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {dKey === "NORMAL" && "🟢"}
                  {dKey === "HARD" && "🟡"}
                  {dKey === "HELL" && "🔥"}
                  <span>
                    {cfg.name} (HP x{cfg.hpMult})
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-caption font-mono text-amber-300/90 mt-1 italic">{diffConfig.desc}</p>
        </div>

        {/* Boss Mini-Radar */}
        <div className="w-full mb-4">
          <BossRadarMiniMap
            dungeonName={dungeon.name}
            bossName={dungeon.bossName}
            bossHp={bossHp}
            maxBossHp={maxBossHp}
            isBossDefeated={isBossDefeated}
            difficultyName={diffConfig.name}
            primaryElement={metadata.primaryElement}
            counterElement={metadata.counterElement}
            onExploreRoom={(room: DungeonRoomNode) => {
              if (room.type === "BOSS_LAIR") {
                setLog(`⚠️ Bạn đã tiến vào [${room.name}]! Khí tức ${dungeon.bossName} rền vang trời đất!`);
              } else if (room.hasChest) {
                setLog(`✨ Bạn tìm thấy [${room.name}]! Khám phá được rương dược thảo ngàn năm.`);
              } else {
                setLog(`👣 Bạn di chuyển tới [${room.name}]: ${room.description}`);
              }
            }}
            onQuickSensePing={() => {
              setLog(`📡 Quét thần thức 360°! Đã định vị chính xác phương hướng và luồng lôi điện của ${dungeon.bossName}.`);
            }}
          />
        </div>

        {/* LIGHTNING SKILL TELEGRAPH & DODGE CONTROLS ZONE */}
        {isThienKiepBoss && !isBossDefeated && (
          <div className="w-full bg-slate-950/90 border-2 border-indigo-500/50 rounded-2xl p-4 mb-4 text-left">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <CloudLightning className={`w-5 h-5 ${lightningState === "CHARGING" ? "text-amber-400 animate-spin" : "text-indigo-400"}`} />
                <span className="font-serif font-black text-amber-300 text-xs uppercase tracking-wide">
                  CHIÊU THỨC: CỬU THIÊN THẦN LÔI DIỆN RỘNG
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded text-caption font-mono font-bold uppercase ${
                lightningState === "CHARGING"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/50 animate-pulse"
                  : lightningState === "DODGED"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50"
                  : "bg-slate-800 text-slate-400"
              }`}>
                {lightningState === "CHARGING"
                  ? `⚡ ĐANG TỤ LÔI (${lightningCountdown}s)`
                  : lightningState === "DODGED"
                  ? "✅ ĐÃ NÉ TRÁNH"
                  : "😴 CHỜ HỒI KHÍ"}
              </span>
            </div>

            {/* Charging Progress / Threat Indicator Bar */}
            {lightningState === "CHARGING" && (
              <div className="w-full bg-slate-900 border border-rose-500/40 rounded-full h-4 overflow-hidden relative mb-3 p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-rose-500 to-red-600 rounded-full transition-all duration-100"
                  style={{ width: `${Math.max(0, Math.min(100, (lightningCountdown / 3.2) * 100))}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-caption font-mono font-bold text-white drop-shadow">
                  ⚠️ SẤM SÉT GIÁNG XUỐNG TRONG {lightningCountdown}S! NÉ NGAY!
                </span>
              </div>
            )}

            {/* 3-Position Safe Zone & Dodge Direction Buttons */}
            <div className="grid grid-cols-3 gap-2 text-center mt-2">
              {(["LEFT", "CENTER", "RIGHT"] as const).map((z) => {
                const isPlayerHere = playerZone === z;
                const isSafe = safeZone === z;
                const isDanger = lightningState === "CHARGING" && !isSafe;

                return (
                  <button
                    key={z}
                    onClick={() => handleDodgeToZone(z)}
                    className={`p-2.5 rounded-xl border font-serif font-bold text-xs flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      isPlayerHere
                        ? "bg-indigo-600/30 border-indigo-400 ring-2 ring-indigo-400 text-white shadow-lg"
                        : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700"
                    } ${
                      lightningState === "CHARGING" && isSafe
                        ? "bg-emerald-950/80 border-emerald-400 text-emerald-300 ring-2 ring-emerald-400 animate-pulse"
                        : ""
                    } ${
                      isDanger
                        ? "border-rose-500/40 bg-rose-950/30"
                        : ""
                    }`}
                  >
                    <div className="text-base">
                      {z === "LEFT" && "⬅️"}
                      {z === "CENTER" && "🛡️"}
                      {z === "RIGHT" && "➡️"}
                    </div>
                    <div className="text-caption font-bold">
                      {z === "LEFT" ? "VÙNG TRÁI" : z === "CENTER" ? "TRUNG TÂM" : "VÙNG PHẢI"}
                    </div>
                    <div className="text-caption font-mono">
                      {isPlayerHere ? "📍 Vị Trí Của Bạn" : "Bấm Để Né Sang"}
                    </div>
                    {lightningState === "CHARGING" && isSafe && (
                      <span className="text-caption font-bold text-emerald-300 bg-emerald-950 px-1 rounded border border-emerald-500/30">
                        ⚡ VÙNG AN TOÀN
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick Trigger Dodge Button */}
            {lightningState === "CHARGING" && (
              <div className="mt-3 flex justify-center">
                <button
                  onClick={() => handleDodgeToZone(safeZone)}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/30 hover:scale-105 active:scale-95 transition flex items-center gap-2 animate-bounce cursor-pointer"
                >
                  <Wind className="w-4 h-4 text-slate-950" />
                  ⚡ THI TRIỂN THÂN PHÁP NÉ VÀO VÙNG AN TOÀN ({safeZone === "LEFT" ? "TRÁI" : safeZone === "RIGHT" ? "PHẢI" : "TRUNG TÂM"})!
                </button>
              </div>
            )}
          </div>
        )}

        {/* ARENA CONFRONTATION: TU SĨ (WITH LÔI ĐỘNG ANIMATION) VS THỦ LĨNH BÍ CẢNH */}
        <div className="w-full max-w-xl bg-slate-950/80 border border-purple-500/30 rounded-2xl p-3 mb-4 shadow-xl backdrop-blur-md relative overflow-hidden">
          {/* Subtle electric background rays */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_50%,rgba(168,85,247,0.12),transparent_60%)] pointer-events-none" />

          <div className="flex items-center justify-around gap-2 relative z-10">
            {/* 1. PLAYER CULTIVATOR WITH 'LÔI ĐỘNG' ANIMATION */}
            <div className="flex flex-col items-center text-center">
              <div className="relative w-28 h-28 flex items-center justify-center my-1 select-none">
                {/* Lôi Động Layer 1: Aura Glow */}
                <div className="absolute -inset-1 rounded-full animate-loi-dong-aura pointer-events-none" />

                {/* Lôi Động Layer 2: Orbiting Electric Arc Ring 1 */}
                <div className="absolute -inset-2.5 rounded-full border border-purple-400/60 border-dashed animate-loi-dong-spin pointer-events-none" />

                {/* Lôi Động Layer 3: Orbiting Plasma Ring 2 */}
                <div className="absolute -inset-1 rounded-full border border-amber-400/70 border-dotted animate-loi-dong-spin-reverse pointer-events-none" />

                {/* Lôi Động Layer 4: SVG Electric Arc */}
                <svg className="absolute -inset-3 w-34 h-34 pointer-events-none animate-loi-dong-spin-fast" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke="#c084fc"
                    strokeWidth="1.5"
                    strokeDasharray="25 60"
                    className="animate-loi-dong-arc"
                  />
                </svg>

                {/* Lôi Động Layer 5: Crackling Lightning Sparks */}
                <span className="absolute -top-2 left-6 text-sm animate-loi-dong-sparkle-1 text-yellow-300 drop-shadow-[0_0_8px_#facc15]">⚡</span>
                <span className="absolute top-4 -right-2 text-xs animate-loi-dong-sparkle-2 text-purple-300 drop-shadow-[0_0_8px_#c084fc]">⚡</span>
                <span className="absolute -bottom-2 right-5 text-sm animate-loi-dong-sparkle-3 text-cyan-300 drop-shadow-[0_0_8px_#38bdf8]">⚡</span>
                <span className="absolute bottom-4 -left-2 text-xs animate-loi-dong-sparkle-4 text-pink-300 drop-shadow-[0_0_8px_#f472b6]">⚡</span>
                <span className="absolute top-1/2 -right-3 -translate-y-1/2 text-xs animate-loi-dong-sparkle-1 text-yellow-200">✨</span>
                <span className="absolute top-1/2 -left-3 -translate-y-1/2 text-xs animate-loi-dong-sparkle-3 text-indigo-300">✨</span>

                {/* Character Core Avatar / Model Frame */}
                <div className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-b from-indigo-950 to-slate-950 border-2 border-amber-400/90 flex items-center justify-center text-3xl shadow-xl shadow-purple-950/60 overflow-hidden group">
                  <span className="transform transition duration-300 group-hover:scale-110">
                    {profile.monPhai === "Thiếu Lâm" ? "🧘" : profile.monPhai === "Võ Đang" ? "🥋" : profile.monPhai === "Hoa Sơn" ? "⚔️" : "🧙‍♂️"}
                  </span>
                  <div className="absolute inset-0 bg-purple-500/10 mix-blend-overlay pointer-events-none" />
                </div>
              </div>

              {/* Character Details & Lôi Động Status */}
              <div className="mt-1">
                <div className="font-serif font-black text-xs text-amber-300 flex items-center justify-center gap-1">
                  <span>{playerStats?.name || "Đạo Hữu"}</span>
                  <span className="text-caption font-mono px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Lv.{profile.level || 1}
                  </span>
                </div>
                <div className="text-caption font-mono text-purple-300/90 mt-0.5">
                  {profile.monPhai || "Tán Tu"} • {playerStats?.title || "Tu Tiên Giả"}
                </div>
                
                {/* Lôi Động Hộ Thể Badge */}
                <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-950/90 border border-purple-400/60 text-caption font-mono font-bold text-purple-200 shadow-sm animate-pulse">
                  <span className="text-yellow-300 animate-spin">⚡</span>
                  <span>Lôi Động Hộ Thể</span>
                </div>
              </div>
            </div>

            {/* VS CLASH DIVIDER */}
            <div className="flex flex-col items-center justify-center shrink-0 px-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-600 via-rose-600 to-amber-500 flex items-center justify-center font-serif font-black text-xs text-white shadow-lg border border-amber-300/60 animate-bounce">
                VS
              </div>
              <span className="text-caption font-mono text-amber-400 font-bold mt-1 tracking-widest uppercase">
                QUYẾT ĐẤU
              </span>
              {bossStunTimer > 0 && (
                <span className="mt-1 px-1.5 py-0.5 rounded bg-yellow-400 text-slate-950 text-caption font-mono font-black animate-pulse shadow">
                  ⚡ CHOÁNG ({bossStunTimer.toFixed(1)}s)
                </span>
              )}
            </div>

            {/* 2. BOSS AVATAR & INFO */}
            <div className="flex flex-col items-center text-center">
              <div className="relative w-28 h-28 flex items-center justify-center my-1 select-none">
                {/* Boss Orbit Aura */}
                <div className={`absolute -inset-2 rounded-full ${isThienKiepBoss ? "border-2 border-amber-400/50 border-dashed animate-spin" : "border border-rose-500/40 border-dotted animate-pulse"} pointer-events-none`} />

                {/* Boss Core */}
                <div className={`relative z-10 w-20 h-20 rounded-full ${isThienKiepBoss ? "bg-amber-500/20 border-3 border-amber-400 shadow-2xl shadow-amber-500/30" : "bg-purple-500/20 border-2 border-purple-400 shadow-xl shadow-purple-500/20"} flex items-center justify-center text-4xl animate-pulse`}>
                  {isBossDefeated ? "👑" : isThienKiepBoss ? "⚡👑" : "👹"}
                </div>
              </div>

              <div className="mt-1">
                <div className="font-serif font-black text-xs text-amber-300 flex items-center justify-center gap-1">
                  <span className="truncate max-w-[120px]">{dungeon.bossName.replace(" (BOSS)", "")}</span>
                </div>
                <div className="text-caption font-mono text-slate-400 mt-0.5">
                  {diffConfig.name} • Cấp {dungeon.levelReq}
                </div>
                <div className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-caption font-mono font-bold ${
                  isBossDefeated 
                    ? "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                    : bossStunTimer > 0
                    ? "bg-yellow-950 text-yellow-300 border border-yellow-400 animate-pulse"
                    : "bg-rose-950/80 text-rose-300 border border-rose-500/40"
                }`}>
                  <span>{isBossDefeated ? "🏆 Đã Hạ Gục" : bossStunTimer > 0 ? "⚡ Bị Choáng" : "⚔️ Thủ Lĩnh Bí Cảnh"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-1">
          <h2 className="text-xl font-serif font-black text-amber-300">{dungeon.bossName}</h2>
          <span className={`px-2 py-0.5 rounded text-caption font-mono font-bold uppercase border ${diffConfig.badgeColor}`}>
            {diffConfig.name}
          </span>
        </div>
        <p className="text-xs text-slate-400 font-mono mb-4 max-w-lg">{dungeon.description}</p>

        {/* LÔI KIẾP 60-SECOND COUNTDOWN & LÔI PHẠT STATUS BANNER */}
        <div className="w-full max-w-md bg-slate-950/85 border border-slate-800 rounded-xl p-2.5 mb-3 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2 text-left">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              hasLoiPhat
                ? "bg-rose-950/80 border border-rose-500 text-rose-300 animate-pulse"
                : loiKiepTimer <= 15
                ? "bg-amber-950/80 border border-amber-500 text-amber-300 animate-bounce"
                : "bg-indigo-950/80 border border-indigo-500/60 text-indigo-300"
            }`}>
              {hasLoiPhat ? <Zap className="w-4 h-4 text-rose-400 animate-pulse" /> : <Timer className="w-4 h-4" />}
            </div>
            <div>
              <div className="text-caption font-serif font-black text-slate-200 flex items-center gap-1.5 flex-wrap">
                <span>HẠN ĐỊNH LÔI KIẾP:</span>
                {hasLoiPhat ? (
                  <span className="px-1.5 py-0.2 rounded text-caption font-mono font-bold bg-rose-500/25 text-rose-300 border border-rose-500/60 animate-pulse">
                    ⚡ LÔI PHẠT (-40% SÁT THƯƠNG)
                  </span>
                ) : (
                  <span className={`px-1.5 py-0.2 rounded text-caption font-mono font-bold ${
                    loiKiepTimer <= 15
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/50 animate-pulse"
                      : "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
                  }`}>
                    {loiKiepTimer}s
                  </span>
                )}
              </div>
              <p className="text-caption font-mono text-slate-400 mt-0.5 leading-snug">
                {hasLoiPhat
                  ? "Đã quá hạn 60s! Đạo hữu phải chịu Lôi Phạt: Sát thương giảm 40%!"
                  : "Cần tiêu diệt Thủ Lĩnh trong 60s để không bị Thiên Kiếp suy yếu linh lực!"}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0 pl-2">
            {!hasLoiPhat ? (
              <div className="flex flex-col items-end">
                <span className={`font-mono text-base font-black tracking-tight ${
                  loiKiepTimer <= 15
                    ? "text-rose-400 animate-pulse"
                    : loiKiepTimer <= 30
                    ? "text-amber-400"
                    : "text-cyan-400"
                }`}>
                  00:{loiKiepTimer < 10 ? `0${loiKiepTimer}` : loiKiepTimer}
                </span>
                <span className="text-caption font-mono text-slate-400 uppercase">Còn Lại</span>
              </div>
            ) : (
              <span className="text-caption font-mono font-black text-rose-400 border border-rose-500/40 px-2 py-0.5 rounded bg-rose-950/40">
                -40% DMG
              </span>
            )}
          </div>
        </div>

        {/* Boss HP Bar */}
        <div className="w-full max-w-md bg-slate-950 border border-slate-800 h-6 rounded-full overflow-hidden relative mb-2 p-0.5 shadow-inner">
          <div
            className={`h-full ${isCuuTieuLoiDe ? "bg-gradient-to-r from-purple-600 via-rose-600 to-amber-400" : isThienKiepBoss ? "bg-gradient-to-r from-amber-500 via-purple-600 to-rose-600" : "bg-gradient-to-r from-purple-600 via-rose-600 to-amber-500"} transition-all duration-300 rounded-full`}
            style={{ width: `${Math.max(0, Math.min(100, (bossHp / maxBossHp) * 100))}%` }}
          />
          <span className="absolute inset-0 flex items-center justify-center text-caption font-mono font-bold text-slate-100 drop-shadow">
            HP BOSS: {bossHp} / {maxBossHp} ({Math.round((bossHp / maxBossHp) * 100)}%)
          </span>
        </div>

        {/* THANH TRẠNG THÁI CẢNH BÁO "NĂNG LƯỢNG LÔI KIẾP" CHO BOSS LÔI KIẾP */}
        {(isCuuTieuLoiDe || isThienKiepBoss) && (
          <div className={`w-full max-w-md rounded-xl p-2.5 mb-3 border transition-all duration-300 ${
            isCastingLoiPhat
              ? "bg-rose-950/95 border-rose-400 animate-loi-kiep-alarm shadow-[0_0_35px_rgba(244,63,94,0.85)]"
              : bossThunderEnergy >= 80
              ? "bg-purple-950/90 border-amber-400/90 shadow-[0_0_22px_rgba(251,191,36,0.65)] animate-pulse"
              : bossThunderEnergy >= 50
              ? "bg-indigo-950/85 border-purple-400/80 shadow-[0_0_15px_rgba(168,85,247,0.4)]"
              : "bg-slate-950/90 border-indigo-900/60"
          }`}>
            <div className="flex items-center justify-between text-caption font-mono font-bold mb-1.5 px-0.5">
              <span className="flex items-center gap-1.5">
                <Zap className={`w-4 h-4 ${
                  isCastingLoiPhat 
                    ? "text-yellow-300 animate-spin" 
                    : bossThunderEnergy >= 80 
                    ? "text-amber-300 animate-bounce" 
                    : "text-purple-400"
                }`} />
                <span className={`${
                  isCastingLoiPhat 
                    ? "text-yellow-200 uppercase font-black tracking-wider" 
                    : bossThunderEnergy >= 80 
                    ? "text-amber-300 font-bold" 
                    : "text-purple-200 font-bold"
                }`}>
                  {isCastingLoiPhat 
                    ? "🚨 BOSS ĐANG TỤ LỰC CỬU TRỌNG LÔI PHẠT!" 
                    : "⚡ NĂNG LƯỢNG LÔI KIẾP:"}
                </span>
              </span>
              <span className={`px-2 py-0.5 rounded text-caption font-mono font-black ${
                isCastingLoiPhat
                  ? "bg-rose-500 text-white animate-pulse border border-yellow-300"
                  : bossThunderEnergy >= 80
                  ? "bg-amber-500/30 text-amber-300 border border-amber-400 animate-pulse"
                  : bossThunderEnergy >= 50
                  ? "bg-purple-500/30 text-purple-300 border border-purple-400"
                  : "bg-slate-800 text-slate-300 border border-slate-700"
              }`}>
                {isCastingLoiPhat ? `TUNG CHIÊU: ${channelingCountdown.toFixed(1)}s` : `${bossThunderEnergy}%`}
              </span>
            </div>

            {/* Animated Energy Gauge Bar with CSS Flow & Glow */}
            <div className="w-full bg-slate-900/90 rounded-full h-4 overflow-hidden relative p-0.5 border border-purple-500/40 shadow-inner">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isCastingLoiPhat
                    ? "bg-gradient-to-r from-rose-600 via-amber-400 to-yellow-300 animate-loi-kiep-flow shadow-[0_0_20px_#facc15]"
                    : bossThunderEnergy >= 80
                    ? "bg-gradient-to-r from-purple-600 via-rose-500 to-amber-400 animate-loi-kiep-flow shadow-[0_0_15px_#fbbf24]"
                    : bossThunderEnergy >= 50
                    ? "bg-gradient-to-r from-indigo-600 via-purple-500 to-amber-500 animate-loi-kiep-flow"
                    : "bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 animate-loi-kiep-flow"
                }`}
                style={{ width: `${Math.max(5, Math.min(100, isCastingLoiPhat ? (channelingCountdown / 3.0) * 100 : bossThunderEnergy))}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-caption font-mono font-black text-white drop-shadow tracking-wide select-none">
                {isCastingLoiPhat
                  ? `🚨 ĐANG TỤ LỰC LÔI PHẠT (${channelingCountdown.toFixed(1)}s) - DÙNG LÔI PHẠT / CỘNG HƯỞNG ĐỂ PHÁ CHIÊU!`
                  : bossThunderEnergy >= 80
                  ? `⚠️ BÁO ĐỘNG: ${bossThunderEnergy}% - SẮP TỤ LỰC TUNG CHIÊU ĐẶC BIỆT!`
                  : bossThunderEnergy >= 50
                  ? `⚡ ${bossThunderEnergy}% - [LÔI GIÁP PHẢN KÍCH]: Phản Chấn Sát Thương Khi Bị Tấn Công`
                  : `⚡ Tích Tụ Lôi Điện: ${bossThunderEnergy}%`}
              </span>
            </div>
          </div>
        )}

        {/* Player In-Dungeon HP Bar */}
        <div className="w-full max-w-md bg-slate-950 border border-slate-800 h-5 rounded-full overflow-hidden relative mb-4 p-0.5 shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-emerald-600 to-teal-500 transition-all duration-300 rounded-full"
            style={{ width: `${Math.max(0, Math.min(100, (playerHp / maxPlayerHp) * 100))}%` }}
          />
          <span className="absolute inset-0 flex items-center justify-center text-caption font-mono font-bold text-slate-100 drop-shadow">
            SINH LỰC ĐẠO HỮU: {playerHp} / {maxPlayerHp} ({Math.round((playerHp / maxPlayerHp) * 100)}%)
          </span>
        </div>

        {/* Scaled Rewards Preview */}
        <div className="w-full max-w-md bg-slate-950/60 border border-slate-800 rounded-lg p-2.5 mb-4 grid grid-cols-3 gap-2 text-center text-caption font-mono">
          <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
            <span className="text-amber-400 font-bold block">💰 Vàng</span>
            <span className="text-slate-200">+{Math.round((isThienKiepBoss ? 600 : 300) * diffConfig.goldMult)}</span>
          </div>
          <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
            <span className="text-emerald-400 font-bold block">⭐ EXP</span>
            <span className="text-slate-200">+{Math.round((isThienKiepBoss ? 450 : 150) * diffConfig.expMult)}</span>
          </div>
          <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
            <span className="text-purple-400 font-bold block">🎁 Rơi Bảo Vật</span>
            <span className="text-slate-200">
              {isThienKiepBoss ? "Lôi Thần Khải (100%)" : diffConfig.dropRarityBoost >= 2 ? "Thần Thoại (100%)" : "Huyền Thoại"}
            </span>
          </div>
        </div>

        {/* BẢNG XẾP HẠNG TOP 3 TỐC CHIẾN DIỆT BOSS (SIMULATED SPEED LEADERBOARD) */}
        <div className="w-full max-w-md bg-slate-900/90 border border-purple-500/40 rounded-xl p-3 mb-4 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-purple-500/20 pb-2 mb-2">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="font-serif font-black text-amber-300 text-xs tracking-wide uppercase">
                BẢNG VÀNG TỐC CHIẾN DIỆT BOSS
              </span>
            </div>
            <span className="text-caption font-mono text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500/30 flex items-center gap-1">
              <Crown className="w-3 h-3 text-amber-400" /> Top 3 Tu Sĩ
            </span>
          </div>

          <div className="space-y-1.5">
            {(isCuuTieuLoiDe
              ? SIMULATED_BOSS_SPEED_LEADERBOARD.cuu_tieu
              : isThienKiepBoss
              ? SIMULATED_BOSS_SPEED_LEADERBOARD.thien_kiep
              : SIMULATED_BOSS_SPEED_LEADERBOARD.default
            ).map((entry) => (
              <div
                key={`lb_${entry.rank}_${entry.playerName}`}
                className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between text-xs font-mono transition ${
                  entry.rank === 1
                    ? "bg-amber-950/30 border-amber-500/50 text-amber-200 shadow-sm"
                    : entry.rank === 2
                    ? "bg-slate-800/60 border-slate-700 text-slate-200"
                    : "bg-purple-950/20 border-purple-900/40 text-purple-200/90"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base shrink-0">
                    {entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : "🥉"}
                  </span>
                  <div className="text-left">
                    <div className="font-serif font-bold text-xs flex items-center gap-1.5">
                      <span className={entry.rank === 1 ? "text-amber-300 font-black" : "text-slate-200"}>
                        {entry.playerName}
                      </span>
                      <span className="text-caption px-1.5 py-0.2 rounded bg-slate-950/80 text-purple-300 border border-purple-500/30">
                        {entry.sect}
                      </span>
                    </div>
                    <div className="text-caption text-slate-400 font-mono">
                      {entry.realm} • Linh Căn {entry.element}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono font-black text-xs text-amber-400 flex items-center justify-end gap-1">
                    <Timer className="w-3 h-3 text-amber-400" />
                    <span>{entry.clearTime.toFixed(1)}s</span>
                  </div>
                  <span className="text-caption text-slate-500 font-mono">Tốc độ hạ</span>
                </div>
              </div>
            ))}

            {/* Player's Best Record Display */}
            <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-caption font-mono px-1">
              <span className="text-slate-400 flex items-center gap-1">
                <span>👤</span> Kỷ lục của đạo hữu:
              </span>
              {playerClearRecord !== null ? (
                <span className="font-bold text-emerald-400 bg-emerald-950/70 border border-emerald-500/50 px-2 py-0.5 rounded flex items-center gap-1">
                  <Timer className="w-3 h-3" /> {playerClearRecord}s
                  {playerClearRecord <= (isThienKiepBoss ? 13.6 : 11.4) && (
                    <span className="text-amber-300 text-caption ml-1">👑 TÂN THỦ BẢNG!</span>
                  )}
                </span>
              ) : (
                <span className="text-slate-500 italic text-caption">
                  Chưa hạ boss (Tiêu diệt để ghi danh)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Combat Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 my-2">
          {!isBossDefeated ? (
            <>
              {onGoToCombat && (
                <button
                  onClick={() => {
                    soundEffects.playClick();
                    onGoToCombat();
                  }}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-rose-600 to-purple-600 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 hover:from-amber-400 transition flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Zap className="w-4 h-4 text-slate-950 animate-bounce" /> VÀO ĐẤU TRƯỜNG CHIẾN ĐẤU VỚI BOSS
                </button>
              )}

              <button
                onClick={handleAttackBoss}
                className={`px-5 py-3 rounded-xl font-serif font-black text-xs uppercase tracking-wider shadow-lg transition flex items-center gap-2 cursor-pointer active:scale-95 ${
                  hasCritBonus
                    ? "bg-gradient-to-r from-amber-400 via-rose-500 to-amber-300 text-slate-950 ring-2 ring-amber-400 shadow-amber-500/30 animate-pulse"
                    : "bg-gradient-to-r from-rose-700 to-purple-700 text-white hover:from-rose-600"
                }`}
              >
                <Sword className="w-4 h-4" />
                {hasCritBonus ? "⚡ TẤN CÔNG BẠO KÍCH PHẢN ĐÒN (x2.2 DMG)!" : "TẤN CÔNG NHANH BOSS BÍ CẢNH"}
              </button>

              {/* RESONANCE ACTION BUTTON: LÔI ĐỘNG X LÔI PHẠT */}
              <button
                onClick={handleTriggerResonance}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-yellow-400 via-purple-600 to-rose-600 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-yellow-500/30 ring-2 ring-yellow-300 hover:from-yellow-300 transition flex items-center gap-2 cursor-pointer active:scale-95 animate-pulse"
                title="Kích hoạt khi nhân vật đang trong hoạt họa Lôi Động để tạo hiệu ứng nổ sét lan tỏa gây sát thương diện rộng!"
              >
                <CloudLightning className="w-4 h-4 text-slate-950 animate-bounce" />
                <span>💥 CỘNG HƯỞNG (LÔI ĐỘNG X LÔI PHẠT)</span>
              </button>

              {/* QUICK SWEEP (CÀN QUÉT OFFLINE) */}
              <button
                onClick={() => {
                  soundEffects.playClick();
                  setShowSweepModal(true);
                }}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 hover:brightness-110 transition flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Zap className="w-4 h-4 fill-current text-slate-950" /> CÀN QUÉT NHANH (OFFLINE SWEEP)
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={handleOpenChest}
                disabled={isChestOpened}
                className={`px-6 py-3 rounded-xl font-serif font-black text-xs uppercase tracking-wider shadow-lg transition flex items-center gap-2 cursor-pointer ${
                  isChestOpened
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 hover:from-amber-400 ring-2 ring-amber-300 shadow-amber-500/30"
                }`}
              >
                <Key className="w-4 h-4" /> {isChestOpened ? "RƯƠNG ĐÃ MỞ" : "MỞ RƯƠNG THƯỞNG THẦN THOẠI BÍ CẢNH"}
              </button>

              <button
                onClick={() => {
                  soundEffects.playClick();
                  setShowSweepModal(true);
                }}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 hover:brightness-110 transition flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Zap className="w-4 h-4 fill-current text-slate-950" /> CÀN QUÉT LẠI
              </button>
            </div>
          )}
        </div>

        {/* Combat Log */}
        <div className="mt-4 w-full bg-slate-950/80 border border-slate-800 p-3 rounded-xl text-xs font-mono text-purple-200">
          {log}
        </div>

        {/* Dungeon Sweep Modal */}
        <DungeonSweepModal
          isOpen={showSweepModal}
          dungeon={dungeon}
          playerLevel={playerStats?.level || profile.level || 1}
          playerGold={playerStats?.gold ?? profile.gold ?? 0}
          onConsumeGold={(amt) => {
            if (onConsumeGold) {
              const ok = onConsumeGold(amt);
              if (ok) playerProfile.addGold(-amt);
              return ok;
            }
            if ((profile.gold || 0) >= amt) {
              playerProfile.addGold(-amt);
              return true;
            }
            return false;
          }}
          onApplySweepRewards={(result) => {
            playerProfile.addGold(result.totalGold);
            playerProfile.addExp(result.totalExp);
            if (result.totalStones > 0) {
              playerProfile.addStones(result.totalStones);
            }
            onAddRewards?.(
              result.totalExp,
              result.totalGold,
              result.totalStones,
              result.totalHerbs,
              result.equipments || []
            );
          }}
          onClose={() => setShowSweepModal(false)}
        />
      </div>
    </div>
  );
};

export default DungeonScreen;


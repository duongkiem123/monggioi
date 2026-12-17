/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Trophy,
  Award,
  Crown,
  Swords,
  Shield,
  Zap,
  Sparkles,
  Search,
  Filter,
  Flame,
  ChevronRight,
  Gift,
  CheckCircle2,
  Lock,
  Compass,
  Coins,
  Gem,
  BookOpen,
  ArrowUpRight,
  X,
  Target,
  Users
} from "lucide-react";
import { PlayerStats, SectName, ElementType, Item } from "../types";
import { getRealmInfo } from "../utils/gameData";
import { soundEffects } from "../utils/SoundEffects";
import { playerProfile } from "../utils/playerProfile";
import {
  LeaderboardEntry,
  SparResult,
  leaderboardManager,
  NPC_MASTERS_SEED
} from "../models/LeaderboardSystem";
import { calculateUnifiedCombatPower } from "../utils/UnifiedCombatPower";
import ArenaScreen from "./ArenaScreen";

interface LeaderboardScreenProps {
  playerStats: PlayerStats;
  equippedItems?: Item[];
  selectedLinhCanElement?: ElementType;
  onRewardGoldAndStones?: (gold: number, stones: number) => void;
  onAddBreakthroughPills?: (count: number) => void;
  onAddExp?: (exp: number) => void;
  onAddMessage?: (message: string) => void;
}

export default function LeaderboardScreen({
  playerStats,
  equippedItems,
  selectedLinhCanElement,
  onRewardGoldAndStones,
  onAddBreakthroughPills,
  onAddExp,
  onAddMessage,
}: LeaderboardScreenProps) {
  const [selectedSectFilter, setSelectedSectFilter] = useState<string>("ALL");
  const [selectedRealmFilter, setSelectedRealmFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeDuelNpc, setActiveDuelNpc] = useState<LeaderboardEntry | null>(null);
  const [duelResult, setDuelResult] = useState<SparResult | null>(null);
  const [isDueling, setIsDueling] = useState<boolean>(false);
  const [stats, setStats] = useState(() => leaderboardManager.getStats());
  const [canClaimDaily, setCanClaimDaily] = useState(() => leaderboardManager.canClaimDailyReward());
  const [viewMode, setViewMode] = useState<"LEADERBOARD" | "ARENA">("LEADERBOARD");

  const playerRowRef = useRef<HTMLDivElement | null>(null);
  const duelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (duelTimerRef.current) {
        clearTimeout(duelTimerRef.current);
      }
    };
  }, []);

  // Compute player's profile & realm name
  const playerSect = (playerProfile.getData().monPhai || "Tán Tu") as SectName | "Tán Tu";
  const playerRealmName = getRealmInfo(playerStats.level).fullName;
  const unifiedPower = calculateUnifiedCombatPower(
    playerStats,
    equippedItems,
    selectedLinhCanElement || playerStats.element
  );
  const playerAtk = unifiedPower.totalAtk;
  const playerDef = unifiedPower.totalDef;
  const playerHp = unifiedPower.totalHp;

  // Generate full sorted leaderboard data
  const { list: fullList, playerRank, playerEntry } = useMemo(() => {
    return leaderboardManager.getFullLeaderboard(
      playerStats.name,
      playerStats.level,
      playerSect,
      selectedLinhCanElement || playerStats.element,
      playerAtk,
      playerDef,
      playerHp,
      playerRealmName,
      playerStats.title,
      unifiedPower.combatPower
    );
  }, [
    playerStats.name,
    playerStats.level,
    playerSect,
    playerStats.element,
    playerAtk,
    playerDef,
    playerHp,
    playerStats.title,
    playerRealmName,
    selectedLinhCanElement,
    unifiedPower.combatPower,
    stats.defeatedCount
  ]);

  // Next rival above player
  const nextRival = useMemo(() => {
    if (playerRank <= 1) return null;
    return fullList[playerRank - 2];
  }, [fullList, playerRank]);

  // Filtered leaderboard
  const filteredList = useMemo(() => {
    return fullList.filter((item) => {
      // Sect filter
      const matchesSect =
        selectedSectFilter === "ALL" ||
        item.sect === selectedSectFilter;

      // Realm filter
      const matchesRealm =
        selectedRealmFilter === "ALL" ||
        item.realmName.toLowerCase().includes(selectedRealmFilter.toLowerCase());

      // Search query
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.specialSkill.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sect.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesSect && matchesRealm && matchesSearch;
    });
  }, [fullList, selectedSectFilter, selectedRealmFilter, searchQuery]);

  // Scroll to player's row
  const handleScrollToPlayer = () => {
    soundEffects.playClick();
    setSelectedSectFilter("ALL");
    setSelectedRealmFilter("ALL");
    setSearchQuery("");
    setTimeout(() => {
      if (playerRowRef.current) {
        playerRowRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 100);
  };

  // Claim daily rank reward
  const handleClaimDailyReward = () => {
    const result = leaderboardManager.claimDailyReward(playerRank);
    if (!result) return;

    soundEffects.playLevelUp();
    if (onRewardGoldAndStones) {
      onRewardGoldAndStones(result.gold, result.stones);
    }
    if (result.breakthroughPills > 0 && onAddBreakthroughPills) {
      onAddBreakthroughPills(result.breakthroughPills);
    }

    setCanClaimDaily(false);
    setStats(leaderboardManager.getStats());

    const pillMsg = result.breakthroughPills > 0 ? `, +${result.breakthroughPills} Phá Cảnh Đan` : "";
    const msg = `🎁 Nhận Bổng Lộc Xếp Hạng (#${playerRank}): +${result.gold} Vàng, +${result.stones} Đá Cường Hóa${pillMsg}!`;
    if (onAddMessage) {
      onAddMessage(msg);
    }
  };

  // Start Sparring Duel
  const handleStartSparring = (npc: LeaderboardEntry) => {
    soundEffects.playClick();
    if (duelTimerRef.current) {
      clearTimeout(duelTimerRef.current);
    }
    setActiveDuelNpc(npc);
    setIsDueling(true);
    setDuelResult(null);

    // Simulate duel delay for dramatic martial effect
    duelTimerRef.current = setTimeout(() => {
      duelTimerRef.current = null;
      const result = leaderboardManager.executeSparringDuel(
        {
          name: playerStats.name,
          level: playerStats.level,
          atk: playerAtk,
          def: playerDef,
          hp: playerHp,
          element: selectedLinhCanElement || playerStats.element,
        },
        npc
      );

      setDuelResult(result);
      setIsDueling(false);
      setStats(leaderboardManager.getStats());

      if (result.won) {
        if (onRewardGoldAndStones) {
          onRewardGoldAndStones(result.rewardGold, 0);
        }
        if (onAddExp) {
          onAddExp(result.rewardExp);
        }
        if (onAddMessage) {
          onAddMessage(`🏆 Thắng so tài với ${npc.name}! Nhận +${result.rewardGold} Vàng, +${result.rewardExp} Tu Vi EXP!`);
        }
      }
    }, 1200);
  };

  // Helper for Element badge styling
  const getElementBadge = (el: ElementType) => {
    switch (el) {
      case ElementType.KIM:
        return { name: "Kim", color: "bg-amber-500/20 text-amber-300 border-amber-500/40" };
      case ElementType.MOC:
        return { name: "Mộc", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" };
      case ElementType.THUY:
        return { name: "Thủy", color: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40" };
      case ElementType.HOA:
        return { name: "Hỏa", color: "bg-rose-500/20 text-rose-300 border-rose-500/40" };
      case ElementType.THO:
        return { name: "Thổ", color: "bg-orange-500/20 text-orange-300 border-orange-500/40" };
      default:
        return { name: "Vô", color: "bg-slate-800 text-slate-400 border-slate-700" };
    }
  };

  return (
    <div className="w-full space-y-6 select-none animate-fade-in">
      {/* 0. MODE SELECTION TABS: LEADERBOARD VS ARENA */}
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 bg-slate-950/80 p-2 rounded-2xl border border-slate-800 backdrop-blur-md shadow-xl">
        <button
          onClick={() => {
            soundEffects.playClick();
            setViewMode("LEADERBOARD");
          }}
          className={`px-4 py-2 rounded-xl text-xs font-serif font-bold transition flex items-center gap-2 cursor-pointer ${
            viewMode === "LEADERBOARD"
              ? "bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/20 font-black"
              : "bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800"
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>🏆 BẢNG PHONG VÂN (XẾP HẠNG)</span>
        </button>

        <button
          onClick={() => {
            soundEffects.playClick();
            setViewMode("ARENA");
          }}
          className={`px-4 py-2 rounded-xl text-xs font-serif font-bold transition flex items-center gap-2 cursor-pointer ${
            viewMode === "ARENA"
              ? "bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-lg shadow-rose-600/30 border border-rose-400/50 font-black"
              : "bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800"
          }`}
        >
          <Swords className="w-4 h-4 text-rose-400" />
          <span>⚔️ ĐẤU TRƯỜNG LÔI ĐÀI (ARENA)</span>
          <span className="px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-200 text-[10px] font-mono animate-pulse border border-rose-400/40">
            MỚI 🔥
          </span>
        </button>
      </div>

      {viewMode === "ARENA" ? (
        <ArenaScreen
          playerStats={playerStats}
          equippedItems={equippedItems}
          selectedLinhCanElement={selectedLinhCanElement}
          onRewardGoldAndStones={onRewardGoldAndStones}
          onAddBreakthroughPills={onAddBreakthroughPills}
          onAddExp={onAddExp}
          onAddMessage={onAddMessage}
        />
      ) : (
        <>
      {/* 1. HERO HEADER BANNER */}
      <div className="relative bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/60 border border-amber-500/40 rounded-3xl p-5 md:p-7 shadow-2xl overflow-hidden">
        {/* Background Aura Glows */}
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-60 h-60 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          {/* Title & Info */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-slate-950 font-black shadow-xl shadow-amber-500/30 border border-yellow-200 shrink-0">
              <Trophy className="w-8 h-8 md:w-9 md:h-9" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold uppercase">
                  Thiên Hạ Phong Vân Bảng
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {fullList.length} Cao Thủ Đương Thời
                </span>
              </div>
              <h1 className="text-xl md:text-2xl lg:text-3xl font-serif font-black text-amber-200 tracking-wide mt-1">
                BẢNG XẾP HẠNG CAO THỦ MÔN PHÁI
              </h1>
              <p className="text-xs md:text-sm text-slate-300 font-serif mt-0.5 max-w-xl leading-relaxed">
                Nơi ghi danh các bậc đại năng tiền bối, chưởng môn chí tôn và thiên kiêu xuất chúng của cửu đại môn phái trong Tu Chân Giới.
              </p>
            </div>
          </div>

          {/* Quick Actions & Rewards */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-start lg:justify-end">
            {/* Daily Rank Reward Claim Button */}
            <button
              onClick={handleClaimDailyReward}
              disabled={!canClaimDaily}
              className={`px-4 py-2.5 rounded-xl font-serif font-bold text-xs flex items-center gap-2 transition cursor-pointer border shadow-lg ${
                canClaimDaily
                  ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 border-yellow-200 shadow-amber-500/25 animate-pulse hover:scale-105"
                  : "bg-slate-900/80 border-slate-800 text-slate-500 cursor-not-allowed"
              }`}
            >
              <Gift className={`w-4 h-4 ${canClaimDaily ? "text-slate-950 animate-bounce" : "text-slate-600"}`} />
              <span>{canClaimDaily ? `Nhận Bổng Lộc Hạng #${playerRank}` : "Đã Nhận Bổng Lộc Hôm Nay"}</span>
            </button>

            {/* Jump to Player Button */}
            <button
              onClick={handleScrollToPlayer}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 text-xs font-serif font-bold flex items-center gap-2 transition cursor-pointer hover:border-amber-400"
            >
              <Target className="w-4 h-4 text-amber-400" />
              <span>Vị Trí Của Ta (#{playerRank})</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. PLAYER STATS SPOTLIGHT & RIVAL TRACKER */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Current Player Rank Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/50 via-slate-900 to-slate-900 border-2 border-amber-400/60 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300/80 font-bold flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              XẾP HẠNG CỦA BẠN
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-serif font-black text-xs shadow-md">
              TOP #{playerRank}
            </span>
          </div>

          <div className="flex items-center gap-3 my-2">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-2xl font-bold text-amber-300">
              👑
            </div>
            <div>
              <div className="font-serif font-black text-amber-200 text-base flex items-center gap-1.5">
                <span>{playerStats.name}</span>
                <span className="text-xs font-mono text-slate-400">({playerSect})</span>
              </div>
              <div className="text-xs text-slate-300 font-mono">
                {playerRealmName} &bull; Cấp {playerStats.level}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-amber-500/20 text-xs font-mono">
            <div>
              <span className="text-slate-400">Lực Chiến:</span>{" "}
              <b className="text-amber-300">{playerEntry.combatPower.toLocaleString()}</b>
            </div>
            <div>
              <span className="text-slate-400">Công Kích:</span>{" "}
              <b className="text-rose-400">{playerAtk}</b>
            </div>
          </div>
        </div>

        {/* Next Rival Goal Card */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl relative flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-rose-400" />
                MỤC TIÊU VƯỢT MẶT
              </span>
              {nextRival ? (
                <span className="px-2 py-0.5 rounded-full bg-slate-800 text-amber-400 font-mono text-xs border border-slate-700">
                  Hạng #{playerRank - 1}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs">
                  Đỉnh Phong
                </span>
              )}
            </div>

            {nextRival ? (
              <div className="space-y-1.5 my-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{nextRival.avatar}</span>
                  <div>
                    <div className="font-serif font-bold text-sm text-slate-200">
                      {nextRival.name}
                    </div>
                    <div className="text-xs text-slate-400 font-mono">
                      {nextRival.realmName} &bull; {nextRival.sect}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-amber-400/90 font-mono pt-1">
                  Cách biệt: +{(nextRival.combatPower - playerEntry.combatPower).toLocaleString()} Lực Chiến
                </div>
              </div>
            ) : (
              <div className="text-xs text-emerald-300 font-serif my-2 leading-relaxed">
                🎉 Đạo hữu đã đạt tới vị trí số 1 thiên hạ! Không còn ai đứng trên đỉnh cao này!
              </div>
            )}
          </div>

          {nextRival && (
            <button
              onClick={() => handleStartSparring(nextRival)}
              className="mt-3 w-full py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 hover:text-rose-200 text-xs font-serif font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Swords className="w-3.5 h-3.5 text-rose-400" />
              <span>Khiêu Chiến Ngay ⚡</span>
            </button>
          )}
        </div>

        {/* Martial Record & Feats */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5 text-amber-400" />
                CHIẾN TÍCH SO TÀI
              </span>
              <span className="text-xs font-mono text-emerald-400">
                {stats.totalDuelsWon}/{stats.totalDuelsFought} Thắng
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 my-2 text-xs font-mono">
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-slate-500 text-[10px]">Đã Đánh Bại</div>
                <div className="text-amber-300 font-bold text-sm">{stats.defeatedCount} / {NPC_MASTERS_SEED.length}</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-slate-500 text-[10px]">Tỉ Lệ Thắng</div>
                <div className="text-emerald-400 font-bold text-sm">
                  {stats.totalDuelsFought > 0
                    ? `${Math.round((stats.totalDuelsWon / stats.totalDuelsFought) * 100)}%`
                    : "0%"}
                </div>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 font-serif italic">
            Mỗi trận thắng so tài mang lại lượng lớn Vàng, Tu Vi EXP và danh tiếng giang hồ.
          </p>
        </div>
      </div>

      {/* 3. TOP 3 PODIUM (TAM ĐẠI CHÍ TÔN) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Crown className="w-4 h-4 text-amber-400" />
          <h3 className="font-serif font-black text-sm md:text-base text-amber-200 uppercase tracking-wide">
            TAM ĐẠI CHÍ TÔN ĐỈNH PHONG THIÊN HẠ
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {fullList.slice(0, 3).map((master, idx) => {
            const isFirst = idx === 0;
            const isSecond = idx === 1;
            const isThird = idx === 2;

            return (
              <div
                key={master.id}
                className={`p-4 rounded-2xl border transition-all relative overflow-hidden flex flex-col justify-between ${
                  isFirst
                    ? "bg-gradient-to-b from-amber-950/60 via-slate-900 to-slate-950 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.25)] ring-1 ring-amber-400/50"
                    : isSecond
                    ? "bg-gradient-to-b from-slate-900/90 via-slate-900 to-slate-950 border-slate-400/60 shadow-lg"
                    : "bg-gradient-to-b from-orange-950/40 via-slate-900 to-slate-950 border-orange-600/50 shadow-lg"
                }`}
              >
                {/* Crown & Rank Badge */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-2xl">
                      {isFirst ? "🥇" : isSecond ? "🥈" : "🥉"}
                    </span>
                    <span className={`font-serif font-black text-xs uppercase tracking-wider ${
                      isFirst ? "text-amber-300" : isSecond ? "text-slate-200" : "text-orange-300"
                    }`}>
                      {isFirst ? "HẠNG 1 CHÍ TÔN" : isSecond ? "HẠNG 2 BÁC ĐẨU" : "HẠNG 3 THẦN TĂNG"}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-amber-400">
                    {master.combatPower.toLocaleString()} LC
                  </span>
                </div>

                {/* Master Avatar & Details */}
                <div className="flex items-start gap-3 my-2">
                  <div className={`w-13 h-13 rounded-2xl flex items-center justify-center text-3xl border shrink-0 ${
                    isFirst
                      ? "bg-amber-500/20 border-amber-400"
                      : isSecond
                      ? "bg-slate-800 border-slate-500"
                      : "bg-orange-900/30 border-orange-500/40"
                  }`}>
                    {master.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-serif font-black text-base text-amber-200 truncate">
                      {master.name}
                    </div>
                    <div className="text-xs text-amber-400/90 font-serif font-semibold truncate">
                      {master.title}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      {master.realmName} &bull; {master.sect}
                    </div>
                  </div>
                </div>

                {/* Motto quote */}
                <p className="text-[11px] text-slate-300 font-serif italic bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 my-2 line-clamp-2">
                  "{master.motto}"
                </p>

                {/* Specialty skill and Spar Button */}
                <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <div className="text-[10px] text-slate-400 truncate">
                    <span className="text-amber-400/90">Tuyệt Kỹ:</span> {master.specialSkill}
                  </div>

                  {!master.isPlayer && (
                    <button
                      onClick={() => handleStartSparring(master)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-serif font-bold text-amber-300 hover:text-amber-200 shrink-0 transition cursor-pointer"
                    >
                      So Tài ⚔️
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. FILTER & SEARCH CONTROLS */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên, danh hiệu, tuyệt kỹ..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/60"
            />
          </div>

          {/* Filter Counts */}
          <div className="text-xs font-mono text-slate-400">
            Hiển thị <b className="text-amber-300">{filteredList.length}</b> / {fullList.length} cao thủ
          </div>
        </div>

        {/* Sect Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/80">
          <span className="text-xs font-mono text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Môn Phái:
          </span>
          {["ALL", "Thiếu Lâm", "Cái Bang", "Đường Môn", "Nga My", "Hoa Sơn", "Võ Đang", "Tán Tu"].map((sect) => (
            <button
              key={sect}
              onClick={() => setSelectedSectFilter(sect)}
              className={`px-2.5 py-1 rounded-lg text-xs font-serif transition cursor-pointer ${
                selectedSectFilter === sect
                  ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                  : "bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {sect === "ALL" ? "Tất Cả" : sect}
            </button>
          ))}
        </div>

        {/* Realm Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/80">
          <span className="text-xs font-mono text-slate-400 mr-1 flex items-center gap-1">
            <Compass className="w-3 h-3" /> Cảnh Giới:
          </span>
          {[
            { key: "ALL", label: "Tất Cả" },
            { key: "Luyện Thể", label: "Luyện Thể" },
            { key: "Luyện Khí", label: "Luyện Khí" },
            { key: "Trúc Cơ", label: "Trúc Cơ" },
            { key: "Kim Đan", label: "Kim Đan" },
            { key: "Nguyên Anh", label: "Nguyên Anh" },
            { key: "Hóa Thần", label: "Hóa Thần" },
            { key: "Luyện Hư", label: "Luyện Hư" },
            { key: "Hợp Thể", label: "Hợp Thể" },
            { key: "Đại Thừa", label: "Đại Thừa" },
          ].map((realm) => (
            <button
              key={realm.key}
              onClick={() => setSelectedRealmFilter(realm.key)}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-serif transition cursor-pointer ${
                selectedRealmFilter === realm.key
                  ? "bg-purple-500 text-slate-950 font-bold shadow-md shadow-purple-500/20"
                  : "bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {realm.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5. FULL LEADERBOARD LIST */}
      <div className="space-y-2.5">
        {filteredList.map((entry, idx) => {
          const isPlayer = entry.isPlayer;
          const isTop3 = entry.combatPower >= (fullList[2]?.combatPower || 999999);
          const rank = fullList.findIndex((item) => item.id === entry.id) + 1;
          const elementInfo = getElementBadge(entry.element);

          return (
            <div
              key={entry.id}
              ref={isPlayer ? playerRowRef : undefined}
              className={`p-3.5 rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                isPlayer
                  ? "bg-gradient-to-r from-amber-950/70 via-slate-900 to-slate-900 border-amber-400 shadow-[0_0_30px_rgba(251,191,36,0.3)] ring-2 ring-amber-400/60"
                  : "bg-slate-900/80 hover:bg-slate-900 border-slate-800/80 hover:border-slate-700"
              }`}
            >
              {/* Left: Rank & Avatar & Identity */}
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                {/* Rank Badge */}
                <div className="flex flex-col items-center justify-center w-10 shrink-0">
                  {rank === 1 ? (
                    <span className="text-2xl" title="Quán Quân Chí Tôn">🥇</span>
                  ) : rank === 2 ? (
                    <span className="text-2xl" title="Á Quân Bác Đẩu">🥈</span>
                  ) : rank === 3 ? (
                    <span className="text-2xl" title="Quý Quân Thần Tăng">🥉</span>
                  ) : (
                    <span className={`font-mono font-black text-sm px-2 py-0.5 rounded-lg border ${
                      isPlayer
                        ? "bg-amber-500 text-slate-950 border-amber-400"
                        : "bg-slate-950 text-slate-400 border-slate-800"
                    }`}>
                      #{rank}
                    </span>
                  )}
                </div>

                {/* Avatar */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl border shrink-0 ${
                  isPlayer
                    ? "bg-amber-500/25 border-amber-400 shadow-md shadow-amber-500/20"
                    : "bg-slate-950 border-slate-800"
                }`}>
                  {entry.avatar}
                </div>

                {/* Name, Title, Sect */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-serif font-black text-sm md:text-base ${
                      isPlayer ? "text-amber-300" : "text-slate-100"
                    }`}>
                      {entry.name}
                    </span>

                    {isPlayer && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-serif font-black tracking-widest uppercase animate-pulse shadow-sm">
                        BẢN THÂN
                      </span>
                    )}

                    {entry.defeatedByPlayer && !isPlayer && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-[10px] font-mono flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Đã Bại
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-amber-400/90 font-serif line-clamp-1 mt-0.5">
                    {entry.title}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400 mt-1">
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300 font-serif">
                      {entry.sect}
                    </span>
                    <span className={`px-1.5 py-0.2 rounded border text-[10px] ${elementInfo.color}`}>
                      {elementInfo.name}
                    </span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-300 font-serif">{entry.realmName}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-amber-400">Cấp {entry.level}</span>
                  </div>
                </div>
              </div>

              {/* Middle: Combat Power & Stats */}
              <div className="flex items-center justify-between md:justify-end gap-5 w-full md:w-auto shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800/60">
                <div className="text-left md:text-right">
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                    Lực Chiến (Power)
                  </div>
                  <div className="font-mono font-black text-sm md:text-base text-amber-300">
                    {entry.combatPower.toLocaleString()}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500">
                    ATK: {entry.atk} | DEF: {entry.def}
                  </div>
                </div>

                {/* Sparring Button */}
                {!isPlayer ? (
                  <button
                    onClick={() => handleStartSparring(entry)}
                    className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-500/50 text-slate-300 hover:text-rose-200 text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 shrink-0"
                    title={`Khiêu chiến so tài với ${entry.name}`}
                  >
                    <Swords className="w-3.5 h-3.5 text-rose-400" />
                    <span>So Tài</span>
                  </button>
                ) : (
                  <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-serif font-bold shrink-0">
                    Đạo Hữu
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filteredList.length === 0 && (
          <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
            <Search className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <h4 className="font-serif font-bold text-slate-300 text-sm">Không tìm thấy cao thủ phù hợp</h4>
            <p className="text-xs text-slate-500 mt-1">Hãy thử xóa bộ lọc môn phái hoặc từ khóa tìm kiếm</p>
          </div>
        )}
      </div>

      {/* 6. SPARRING DUEL MODAL (LÔI ĐÀI TỈ THÍ) */}
      {activeDuelNpc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-950 border border-amber-500/50 rounded-2xl w-full max-w-2xl shadow-[0_0_50px_rgba(244,63,94,0.25)] overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-800 bg-gradient-to-r from-rose-950/60 via-slate-900 to-amber-950/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Swords className="w-5 h-5 text-rose-400" />
                <h3 className="font-serif font-black text-amber-200 text-base uppercase tracking-wider">
                  VÕ ĐÀI SO TÀI QUẦN HÙNG
                </h3>
              </div>
              <button
                onClick={() => {
                  setActiveDuelNpc(null);
                  setDuelResult(null);
                }}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Duelists Stage */}
            <div className="p-4 sm:p-5 bg-gradient-to-b from-slate-900 to-slate-950 border-b border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-5 items-center gap-3 tabular-nums">
                {/* Player side */}
                <div className="sm:col-span-2 flex flex-col items-center text-center p-3 rounded-xl bg-slate-900/90 border border-amber-500/40">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-3xl mb-1.5">
                    👑
                  </div>
                  <div className="font-serif font-bold text-sm text-amber-300 truncate w-full">
                    {playerStats.name}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    Cấp {playerStats.level} &bull; {playerRealmName}
                  </div>
                  <div className="text-[11px] font-mono text-amber-200 mt-1 font-bold">
                    {playerEntry.combatPower.toLocaleString()} LC
                  </div>
                </div>

                {/* VS Center */}
                <div className="sm:col-span-1 flex flex-col items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-rose-500/20 border border-rose-500/50 flex items-center justify-center font-serif font-black text-rose-400 text-sm">
                    VS
                  </div>
                </div>

                {/* Target NPC side */}
                <div className="sm:col-span-2 flex flex-col items-center text-center p-3 rounded-xl bg-slate-900/90 border border-rose-500/40">
                  <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center text-3xl mb-1.5">
                    {activeDuelNpc.avatar}
                  </div>
                  <div className="font-serif font-bold text-sm text-rose-300 truncate w-full">
                    {activeDuelNpc.name}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    Cấp {activeDuelNpc.level} &bull; {activeDuelNpc.realmName}
                  </div>
                  <div className="text-[11px] font-mono text-rose-200 mt-1 font-bold">
                    {activeDuelNpc.combatPower.toLocaleString()} LC
                  </div>
                </div>
              </div>
            </div>

            {/* Combat Logs / Animation Area */}
            <div className="p-4 flex-1 overflow-y-auto max-h-60 space-y-2 font-serif text-xs custom-scrollbar bg-slate-950">
              {isDueling && (
                <div className="flex flex-col items-center justify-center py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
                  <p className="text-xs font-serif text-amber-300 animate-pulse">
                    Hai bên đang thi triển thần thông, chân nguyên cuồn cuộn...
                  </p>
                </div>
              )}

              {duelResult && (
                <div className="space-y-2">
                  {/* Victory or Defeat Banner */}
                  <div className={`p-3 rounded-xl border text-center font-serif font-black tracking-wide text-sm ${
                    duelResult.won
                      ? "bg-amber-500/20 border-amber-400 text-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.3)]"
                      : "bg-rose-950/60 border-rose-500/50 text-rose-300"
                  }`}>
                    {duelResult.won ? "🎉 ĐẠO HỮU ĐẮC THẮNG HOÀNH TRÁNG! 🏆" : "💀 TIẾC NUỐI THẤT BẠI! HÃY TIẾP TỤC TU LUYỆN!"}
                  </div>

                  {/* Logs list */}
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1.5">
                    {duelResult.combatLogs.map((log, lIdx) => (
                      <div key={lIdx} className="text-slate-300 leading-relaxed">
                        {log}
                      </div>
                    ))}
                  </div>

                  {/* Rewards Banner if won */}
                  {duelResult.won && (
                    <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-300">Phần Thưởng So Tài:</span>
                      <div className="flex items-center gap-3 font-mono font-bold">
                        <span className="text-amber-300">+{duelResult.rewardGold} Vàng</span>
                        <span className="text-emerald-300">+{duelResult.rewardExp} Tu Vi EXP</span>
                        <span className="text-purple-300">+{duelResult.rewardSectContribution} Cống Hiến</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <div className="text-[11px] text-slate-400 font-mono">
                Số hiệp: {duelResult ? duelResult.turns : "Đang giao đấu..."}
              </div>

              <button
                onClick={() => {
                  setActiveDuelNpc(null);
                  setDuelResult(null);
                }}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-serif font-bold transition cursor-pointer border border-slate-700"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}

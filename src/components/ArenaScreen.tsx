/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Swords,
  Shield,
  Trophy,
  Flame,
  Award,
  Crown,
  Gift,
  CheckCircle2,
  Lock,
  Sparkles,
  Zap,
  RotateCcw,
  Users,
  ChevronRight,
  AlertCircle,
  X
} from "lucide-react";
import { PlayerStats, ElementType, Item } from "../types";
import { soundEffects } from "../utils/SoundEffects";
import {
  arenaManager,
  ArenaOpponentSnapshot,
  ArenaBattleResult,
  ArenaDailyChest,
  ArenaState
} from "../models/ArenaSystem";
import { calculateUnifiedCombatPower } from "../utils/UnifiedCombatPower";

interface ArenaScreenProps {
  playerStats: PlayerStats;
  equippedItems?: Item[];
  selectedLinhCanElement?: ElementType;
  onRewardGoldAndStones?: (gold: number, stones: number) => void;
  onAddBreakthroughPills?: (count: number) => void;
  onAddExp?: (exp: number) => void;
  onAddMessage?: (message: string) => void;
}

export default function ArenaScreen({
  playerStats,
  equippedItems,
  selectedLinhCanElement,
  onRewardGoldAndStones,
  onAddBreakthroughPills,
  onAddExp,
  onAddMessage,
}: ArenaScreenProps) {
  const [arenaState, setArenaState] = useState<ArenaState>(() => arenaManager.getState());
  const [chests, setChests] = useState<ArenaDailyChest[]>(() => arenaManager.getDailyChests());
  const [opponents, setOpponents] = useState<ArenaOpponentSnapshot[]>([]);
  const [activeOpponent, setActiveOpponent] = useState<ArenaOpponentSnapshot | null>(null);
  const [isBattling, setIsBattling] = useState<boolean>(false);
  const [battleResult, setBattleResult] = useState<ArenaBattleResult | null>(null);
  const [battleLogVisibleIndex, setBattleLogVisibleIndex] = useState<number>(0);
  const battleTimerRef = useRef<number | null>(null);

  const playerPower = calculateUnifiedCombatPower(
    playerStats,
    equippedItems,
    selectedLinhCanElement || playerStats.element
  );

  const refreshState = () => {
    setArenaState(arenaManager.getState());
    setChests(arenaManager.getDailyChests());
  };

  useEffect(() => {
    refreshState();
    const opps = arenaManager.generateDailyOpponents(playerStats.level, playerPower.combatPower);
    setOpponents(opps);
  }, [playerStats.level, playerPower.combatPower]);

  useEffect(() => {
    return () => {
      if (battleTimerRef.current !== null) {
        window.clearTimeout(battleTimerRef.current);
      }
    };
  }, []);

  const handleStartBattle = (opp: ArenaOpponentSnapshot) => {
    if (arenaState.dailyTickets <= 0) {
      if (onAddMessage) onAddMessage("⚠️ Đạo hữu đã hết Lệnh Khiêu Chiến hôm nay! Hãy quay lại vào ngày mai.");
      return;
    }

    if (battleTimerRef.current !== null) {
      window.clearTimeout(battleTimerRef.current);
    }

    soundEffects.playClick();
    setActiveOpponent(opp);
    setIsBattling(true);
    setBattleResult(null);
    setBattleLogVisibleIndex(0);

    // Calculate battle using unified combat stats
    const result = arenaManager.executeArenaDuel(
      {
        name: playerStats.name,
        level: playerStats.level,
        atk: playerPower.totalAtk || playerStats.baseAtk || 30,
        def: playerPower.totalDef || playerStats.baseDef || 15,
        hp: playerPower.totalHp || playerStats.maxHp || 150,
        element: selectedLinhCanElement || playerStats.element || ElementType.KIM,
      },
      opp
    );

    // Stream logs for dramatic martial arts spectacle
    battleTimerRef.current = window.setTimeout(() => {
      battleTimerRef.current = null;
      setBattleResult(result);
      refreshState();

      if (result.won) {
        soundEffects.playSuccess();
        if (onRewardGoldAndStones) {
          onRewardGoldAndStones(result.goldEarned, result.stonesEarned);
        }
        if (onAddExp) {
          onAddExp(result.expEarned);
        }
        if (onAddMessage) {
          onAddMessage(
            `⚔️ CHIẾN THẮNG ĐẤU TRƯỜNG! Đả bại [${opp.name}]: +${result.pointsEarned} Điểm, +${result.goldEarned} Vàng, +${result.stonesEarned} Đá, +${result.expEarned} Tu Vi!`
          );
        }
      } else {
        soundEffects.playDefeat();
        if (onRewardGoldAndStones) {
          onRewardGoldAndStones(result.goldEarned, result.stonesEarned);
        }
        if (onAddMessage) {
          onAddMessage(`💔 Thất bại trước [${opp.name}]. Nhận an ủi: +${result.goldEarned} Vàng.`);
        }
      }
    }, 1200);
  };

  const handleClaimChest = (chestId: string) => {
    soundEffects.playClick();
    const res = arenaManager.claimChest(chestId);
    if (res.success && res.chest) {
      refreshState();
      if (onRewardGoldAndStones) {
        onRewardGoldAndStones(res.chest.gold, res.chest.stones);
      }
      if (res.chest.breakthroughPills > 0 && onAddBreakthroughPills) {
        onAddBreakthroughPills(res.chest.breakthroughPills);
      }
      if (onAddMessage) {
        onAddMessage(res.message);
      }
    } else {
      if (onAddMessage) onAddMessage(res.message);
    }
  };

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case "EASY":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">Dễ (Hạ Đẳng)</span>;
      case "NORMAL":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">Trung Bình</span>;
      case "HARD":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">Khó (Cao Thủ)</span>;
      case "NIGHTMARE":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">Cực Khó (Tông Sư)</span>;
      default:
        return null;
    }
  };

  const getElementBadge = (element: ElementType) => {
    const map: Record<ElementType, { name: string; color: string; icon: string }> = {
      [ElementType.KIM]: { name: "Hệ Kim", color: "text-amber-300 border-amber-500/40 bg-amber-500/10", icon: "⚔️" },
      [ElementType.MOC]: { name: "Hệ Mộc", color: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10", icon: "🌿" },
      [ElementType.THUY]: { name: "Hệ Thủy", color: "text-sky-300 border-sky-500/40 bg-sky-500/10", icon: "💧" },
      [ElementType.HOA]: { name: "Hệ Hỏa", color: "text-rose-300 border-rose-500/40 bg-rose-500/10", icon: "🔥" },
      [ElementType.THO]: { name: "Hệ Thổ", color: "text-amber-600 border-amber-600/40 bg-amber-600/10", icon: "⛰️" },
    };
    const info = map[element] || map[ElementType.KIM];
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border flex items-center gap-1 ${info.color}`}>
        <span>{info.icon}</span>
        <span>{info.name}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6 tabular-nums">
      {/* Top Banner: Arena Status, Rank & Daily Tickets */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-rose-950/40 to-slate-950 border border-rose-500/30 p-5 shadow-2xl">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -top-10 w-48 h-48 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-600 flex items-center justify-center text-2xl shadow-lg shadow-rose-600/30 shrink-0 border border-rose-400/50">
              ⚔️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-serif font-black text-amber-200 tracking-wide">
                  ĐẤU TRƯỜNG LÔI ĐÀI (ARENA)
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 font-serif font-bold text-xs">
                  {arenaState.tierBadge}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-mono mt-1">
                Khiêu chiến các hình chiếu võ giả cao cấp để tích lũy điểm Lôi Đài & thu thập rương thưởng mỗi ngày.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Tickets */}
            <div className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-2">
              <span className="text-lg">🎟️</span>
              <div>
                <div className="text-[10px] text-slate-400 font-mono">Lệnh Khiêu Chiến:</div>
                <div className="text-xs font-mono font-bold text-rose-400">
                  {arenaState.dailyTickets} / {arenaState.maxTickets} lượt
                </div>
              </div>
            </div>

            {/* Arena Points */}
            <div className="px-3 py-2 rounded-xl bg-slate-950/80 border border-amber-500/30 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <div>
                <div className="text-[10px] text-slate-400 font-mono">Điểm Lôi Đài:</div>
                <div className="text-xs font-mono font-bold text-amber-300">
                  {arenaState.arenaPoints} điểm
                </div>
              </div>
            </div>

            {/* Win/Loss record */}
            <div className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" />
              <div>
                <div className="text-[10px] text-slate-400 font-mono">Chiến Tích:</div>
                <div className="text-xs font-mono font-bold text-slate-200">
                  <span className="text-emerald-400">{arenaState.totalWins} Thắng</span> /{" "}
                  <span className="text-rose-400">{arenaState.totalLosses} Bại</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Chests Milestone Progress Bar */}
        <div className="mt-5 pt-4 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs font-mono mb-2">
            <span className="text-slate-300 font-serif font-bold flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-amber-400" />
              <span>Tiến Độ Rương Thưởng Hôm Nay:</span>
              <strong className="text-amber-300">{arenaState.dailyWins}/5 Chiến Thắng</strong>
            </span>
            <span className="text-slate-400 text-[11px]">Làm mới hàng ngày lúc 00:00</span>
          </div>

          {/* Visual Progress Bar with Milestone Checkpoints */}
          <div className="relative w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 mb-4">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-rose-500 to-amber-400 transition-all duration-700"
              style={{ width: `${Math.min(100, (arenaState.dailyWins / 5) * 100)}%` }}
            />
          </div>

          {/* Chest Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {chests.map((chest) => {
              const canClaim = arenaState.dailyWins >= chest.winsRequired && !chest.claimed;
              return (
                <div
                  key={chest.id}
                  className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                    chest.claimed
                      ? "bg-slate-950/40 border-slate-800 opacity-60"
                      : canClaim
                      ? "bg-amber-950/30 border-amber-400/80 shadow-lg shadow-amber-500/10 animate-pulse"
                      : "bg-slate-950/60 border-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl">{chest.claimed ? "📦" : canClaim ? "✨" : "🔒"}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-serif font-bold text-amber-200 truncate">
                        {chest.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 truncate">
                        Cần {chest.winsRequired} Thắng • +{chest.gold} Vàng, +{chest.stones} Đá
                        {chest.breakthroughPills > 0 ? `, +${chest.breakthroughPills} Đan` : ""}
                      </div>
                    </div>
                  </div>

                  {chest.claimed ? (
                    <span className="px-2 py-1 rounded bg-slate-800 text-slate-400 text-[10px] font-mono font-bold shrink-0 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Đã Nhận
                    </span>
                  ) : canClaim ? (
                    <button
                      onClick={() => handleClaimChest(chest.id)}
                      className="px-3 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-serif font-bold text-[11px] shrink-0 shadow-md transition cursor-pointer"
                    >
                      Mở Rương
                    </button>
                  ) : (
                    <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-500 text-[10px] font-mono shrink-0">
                      {arenaState.dailyWins}/{chest.winsRequired}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Opponents Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-serif font-bold text-amber-300 flex items-center gap-2">
            <Swords className="w-4 h-4 text-rose-400" />
            <span>ĐỐI THỦ LÔI ĐÀI HÔM NAY</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            Chọn một hình chiếu cao nhân để bước lên võ đài so tài
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {opponents.map((opp) => {
            return (
              <div
                key={opp.id}
                className="relative overflow-hidden rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 p-4 transition-all duration-300 shadow-xl flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: Difficulty, Sect, Element */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {getDifficultyBadge(opp.difficulty)}
                      {getElementBadge(opp.element)}
                    </div>
                    <span className="text-xs font-serif font-bold text-slate-400">
                      {opp.sect}
                    </span>
                  </div>

                  {/* Cultivator Header */}
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-700 flex items-center justify-center text-2xl shrink-0 shadow-inner group-hover:scale-105 transition">
                      {opp.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-serif font-bold text-amber-200 truncate">
                        {opp.name}
                      </h4>
                      <div className="text-[11px] font-mono text-emerald-400 font-bold">
                        {opp.realmName}
                      </div>
                      <div className="text-[10px] text-slate-400 italic truncate mt-0.5">
                        "{opp.motto}"
                      </div>
                    </div>
                  </div>

                  {/* Opponent Attributes Grid */}
                  <div className="grid grid-cols-3 gap-2 mt-3 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-[11px] font-mono">
                    <div>
                      <span className="text-slate-500 text-[10px] block">Lực Chiến:</span>
                      <strong className="text-amber-300 font-bold">
                        {opp.combatPower.toLocaleString()}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Tấn Công:</span>
                      <strong className="text-rose-300">{opp.atk}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Sinh Lực:</span>
                      <strong className="text-emerald-300">{opp.hp}</strong>
                    </div>
                  </div>

                  {/* Signature Skill */}
                  <div className="mt-2 text-[10.5px] text-slate-300 font-serif flex items-center gap-1">
                    <span className="text-amber-400">⚡ Tuyệt Kỹ:</span>
                    <span className="font-bold text-amber-200">{opp.signatureSkill}</span>
                  </div>
                </div>

                {/* Bottom Rewards & Challenge Action */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                  <div className="text-[10.5px] font-mono text-slate-400">
                    Thưởng: <span className="text-amber-300 font-bold">+{opp.goldReward}V</span> |{" "}
                    <span className="text-sky-300">+{opp.stonesReward} Đá</span> |{" "}
                    <span className="text-purple-300">+{opp.ratingReward} Điểm</span>
                  </div>

                  <button
                    onClick={() => handleStartBattle(opp)}
                    disabled={arenaState.dailyTickets <= 0}
                    className={`px-4 py-1.5 rounded-xl font-serif font-bold text-xs flex items-center gap-1.5 shadow-md transition cursor-pointer shrink-0 ${
                      arenaState.dailyTickets <= 0
                        ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
                        : "bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white border border-rose-400/50 hover:shadow-rose-600/20 active:scale-95"
                    }`}
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span>Lên Đài ⚔️</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Arena Battle Modal */}
      {isBattling && activeOpponent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-900 border border-rose-500/50 shadow-2xl p-5 sm:p-6">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-400 to-rose-500" />

            {/* Duel Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Swords className="w-5 h-5 text-rose-400" />
                <h3 className="text-base font-serif font-bold text-amber-200">
                  LÔI ĐÀI QUYẾT CHIẾN
                </h3>
              </div>
              {battleResult && (
                <button
                  onClick={() => setIsBattling(false)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Fighters VS Display */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 items-center mb-5">
              {/* Player Side */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-emerald-500/40 text-center">
                <div className="text-2xl mb-1">🧘</div>
                <div className="text-xs font-serif font-bold text-emerald-300 truncate">
                  {playerStats.name}
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  Cấp {playerStats.level} • {playerPower.combatPower.toLocaleString()} CP
                </div>
                {battleResult && (
                  <div className="mt-2 w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-700">
                    <div
                      className="bg-emerald-500 h-full transition-all duration-500"
                      style={{ width: `${battleResult.playerHpPercent}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Opponent Side */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-rose-500/40 text-center">
                <div className="text-2xl mb-1">{activeOpponent.avatar}</div>
                <div className="text-xs font-serif font-bold text-rose-300 truncate">
                  {activeOpponent.name}
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  Cấp {activeOpponent.level} • {activeOpponent.combatPower.toLocaleString()} CP
                </div>
                {battleResult && (
                  <div className="mt-2 w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-700">
                    <div
                      className="bg-rose-500 h-full transition-all duration-500"
                      style={{ width: `${battleResult.opponentHpPercent}%` }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Battle Logs Stream */}
            <div className="h-44 overflow-y-auto rounded-xl bg-slate-950 p-3 border border-slate-800 font-mono text-xs space-y-2 mb-4">
              {!battleResult ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                  <div className="animate-spin text-2xl">⚡</div>
                  <p className="text-xs italic font-serif">Đang kích phát kiếm khí giao tranh kịch liệt...</p>
                </div>
              ) : (
                battleResult.logs.map((log, idx) => (
                  <div
                    key={idx}
                    className={`p-1.5 rounded text-[11px] leading-relaxed border-l-2 ${
                      log.attacker === playerStats.name
                        ? "bg-emerald-950/20 border-emerald-500 text-emerald-200"
                        : "bg-rose-950/20 border-rose-500 text-rose-200"
                    }`}
                  >
                    <span className="font-bold">Hồi {log.turn}: </span>
                    {log.action}
                  </div>
                ))
              )}
            </div>

            {/* Victory / Defeat Announcement */}
            {battleResult && (
              <div>
                {battleResult.won ? (
                  <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/60 text-center mb-4">
                    <div className="text-base font-serif font-black text-emerald-300 flex items-center justify-center gap-1.5">
                      <Trophy className="w-5 h-5 text-amber-400" />
                      <span>CHIẾN THẮNG HUY HOÀNG!</span>
                    </div>
                    <div className="text-xs font-mono text-slate-300 mt-1">
                      Nhận thưởng: +{battleResult.pointsEarned} Điểm Lôi Đài, +{battleResult.goldEarned} Vàng, +{battleResult.stonesEarned} Đá Cường Hóa, +{battleResult.expEarned} Tu Vi!
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/60 text-center mb-4">
                    <div className="text-base font-serif font-black text-rose-300">
                      TIẾC NUỐI THẤT BẠI!
                    </div>
                    <div className="text-xs font-mono text-slate-300 mt-1">
                      Đối thủ xuất chiêu quá hiểm hóc! Nhận an ủi: +{battleResult.goldEarned} Vàng.
                    </div>
                  </div>
                )}

                <button
                  onClick={() => setIsBattling(false)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-slate-950 font-serif font-bold text-xs transition cursor-pointer shadow-lg"
                >
                  Xác Nhận & Trở Về Lôi Đài
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

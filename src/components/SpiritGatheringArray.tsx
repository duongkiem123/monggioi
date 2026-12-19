/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { PlayerStats } from "../types";
import {
  spiritGatheringManager,
  SPIRIT_ARRAY_TIERS,
  SpiritArrayTier,
  SpiritBasinReward
} from "../utils/SpiritGatheringManager";
import { soundEffects } from "../utils/SoundEffects";
import {
  Sparkles,
  Zap,
  Shield,
  Heart,
  Flame,
  ArrowUpCircle,
  Coins,
  CheckCircle,
  AlertCircle,
  Clock,
  Gift
} from "lucide-react";

interface SpiritGatheringArrayProps {
  playerStats: PlayerStats;
  onUpgradeArray?: (costGold: number, costStones: number, costHerbs: number) => void;
  onClaimBasinReward?: (exp: number, zhenQi: number, stones: number, herbs: number) => void;
}

export const SpiritGatheringArray: React.FC<SpiritGatheringArrayProps> = ({
  playerStats,
  onUpgradeArray,
  onClaimBasinReward,
}) => {
  const [currentTierLevel, setCurrentTierLevel] = useState<number>(() =>
    spiritGatheringManager.getArrayTierLevel()
  );
  const [basinReward, setBasinReward] = useState<SpiritBasinReward>(() =>
    spiritGatheringManager.getPendingBasinReward()
  );
  const [message, setMessage] = useState<{ text: string; type: "SUCCESS" | "ERROR" } | null>(null);
  const [claimedNotice, setClaimedNotice] = useState<SpiritBasinReward | null>(null);

  const currentTier: SpiritArrayTier =
    SPIRIT_ARRAY_TIERS[currentTierLevel - 1] || SPIRIT_ARRAY_TIERS[0];
  const nextTier: SpiritArrayTier | null =
    currentTierLevel < SPIRIT_ARRAY_TIERS.length
      ? SPIRIT_ARRAY_TIERS[currentTierLevel]
      : null;

  // Poll basin condensation every 10 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setBasinReward(spiritGatheringManager.getPendingBasinReward());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const trigrams = [
    { symbol: "☰", name: "Càn", element: "Trời (Kim)", deg: 0 },
    { symbol: "☱", name: "Đoài", element: "Hồ (Kim)", deg: 45 },
    { symbol: "☲", name: "Ly", element: "Lửa (Hỏa)", deg: 90 },
    { symbol: "☳", name: "Chấn", element: "Sấm (Mộc)", deg: 135 },
    { symbol: "☴", name: "Tốn", element: "Gió (Mộc)", deg: 180 },
    { symbol: "☵", name: "Khảm", element: "Nước (Thủy)", deg: 225 },
    { symbol: "☶", name: "Cấn", element: "Núi (Thổ)", deg: 270 },
    { symbol: "☷", name: "Khôn", element: "Đất (Thổ)", deg: 315 },
  ];

  const handleUpgrade = () => {
    if (!nextTier) return;

    if (playerStats.level < nextTier.minPlayerLevel) {
      setMessage({
        text: `Cần cảnh giới Cấp ${nextTier.minPlayerLevel} để khai mở tầng trận pháp kế tiếp!`,
        type: "ERROR",
      });
      soundEffects.playShield();
      return;
    }

    if (playerStats.gold < nextTier.costGold) {
      setMessage({
        text: `Linh thạch (Vàng) không đủ! Cần ${nextTier.costGold.toLocaleString()} Vàng.`,
        type: "ERROR",
      });
      soundEffects.playShield();
      return;
    }

    if (playerStats.stones < nextTier.costStones) {
      setMessage({
        text: `Đá Cường Hóa không đủ! Cần x${nextTier.costStones} Đá Cường Hóa.`,
        type: "ERROR",
      });
      soundEffects.playShield();
      return;
    }

    if (playerStats.herbs < nextTier.costHerbs) {
      setMessage({
        text: `Linh Thảo không đủ! Cần x${nextTier.costHerbs} Linh Thảo.`,
        type: "ERROR",
      });
      soundEffects.playShield();
      return;
    }

    const nextLvl = currentTierLevel + 1;
    spiritGatheringManager.setArrayTierLevel(nextLvl);
    setCurrentTierLevel(nextLvl);

    if (onUpgradeArray) {
      onUpgradeArray(nextTier.costGold, nextTier.costStones, nextTier.costHerbs);
    }

    soundEffects.playBreakthrough();
    setMessage({
      text: `Đột phá thành công! Tụ Linh Trận thăng cấp lên Tầng ${nextLvl}: ${nextTier.name}!`,
      type: "SUCCESS",
    });

    setTimeout(() => setMessage(null), 4000);
  };

  const handleClaimBasin = () => {
    if (basinReward.hoursCondensed < 0.05 && basinReward.exp === 0) {
      setMessage({
        text: "Linh khí trong hồ chưa đủ đậm đặc để ngưng kết, hãy đợi thêm ít phút!",
        type: "ERROR",
      });
      soundEffects.playShield();
      return;
    }

    const reward = spiritGatheringManager.claimBasin();
    setClaimedNotice(reward);
    setBasinReward(spiritGatheringManager.getPendingBasinReward());

    if (onClaimBasinReward) {
      onClaimBasinReward(reward.exp, reward.zhenQi, reward.stones, reward.herbs);
    }

    soundEffects.playLevelUp();
    setTimeout(() => setClaimedNotice(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/80 via-slate-900 to-amber-950/80 border border-purple-500/40 rounded-2xl p-5 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border-2 border-purple-400/60 flex items-center justify-center text-3xl shadow-lg shadow-purple-500/30 animate-pulse">
              {currentTier.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-caption font-mono font-black uppercase tracking-wider bg-purple-900/90 border border-purple-400 text-purple-200">
                  ĐỘNG PHỦ TRẬN PHÁP • TẦNG {currentTier.tier} / {SPIRIT_ARRAY_TIERS.length}
                </span>
                <span className="text-xs font-mono font-bold text-amber-300">
                  +{currentTier.offlineRateBonusPct}% Tốc Độ Offline
                </span>
              </div>
              <h2 className="text-xl font-serif font-black text-amber-300 uppercase tracking-wide mt-1">
                {currentTier.name} ({currentTier.title})
              </h2>
              <p className="text-xs text-slate-300 font-serif max-w-xl mt-1 leading-relaxed">
                {currentTier.description}
              </p>
            </div>
          </div>

          <div className="bg-slate-950/80 border border-purple-500/30 rounded-xl p-3 font-mono text-xs text-right min-w-[200px]">
            <div className="text-caption text-slate-400 uppercase font-semibold">Tích Hợp Offline Multiplier</div>
            <div className="text-lg font-black text-emerald-300">
              x{spiritGatheringManager.getOfflineMultiplier().toFixed(2)} Lần
            </div>
            <div className="text-caption text-purple-300 mt-0.5">
              +{currentTier.inGameHpPerSec} HP/s • +{currentTier.inGameMpPerSec} MP/s khi thiền
            </div>
          </div>
        </div>

        {/* Ambient Glow */}
        <div className="absolute -right-16 -top-16 w-52 h-52 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Alert / Feedback message */}
      {message && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2.5 transition animate-fade-in ${
            message.type === "SUCCESS"
              ? "bg-emerald-950/80 border-emerald-500 text-emerald-300"
              : "bg-rose-950/80 border-rose-500 text-rose-300"
          }`}
        >
          {message.type === "SUCCESS" ? (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Main Grid: Visual Formation & Upgrade + Spirit Basin */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Interactive Trigrams Formation Canvas Representation */}
        <div className="lg:col-span-5 bg-slate-950/90 border border-slate-800 rounded-2xl p-5 flex flex-col items-center justify-center relative overflow-hidden shadow-xl">
          <div className="text-xs font-serif font-black text-amber-300 uppercase tracking-widest mb-2 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" /> BÁT QUÁI TỤ LINH TRẬN ĐỒ
          </div>
          <p className="text-caption font-mono text-slate-400 mb-6 text-center max-w-xs">
            Trận pháp hấp thu bát quái cửu cung, điều hòa âm dương ngũ hành
          </p>

          {/* Rotating Array Diagram */}
          <div className="relative w-56 h-56 flex items-center justify-center my-3">
            {/* Outer Rotating Energy Ring */}
            <div className="absolute inset-0 rounded-full border border-dashed border-purple-500/40 animate-spin" style={{ animationDuration: "60s" }} />
            <div className="absolute inset-4 rounded-full border border-amber-500/30 animate-spin" style={{ animationDuration: "35s", animationDirection: "reverse" }} />

            {/* Trigram nodes on perimeter */}
            {trigrams.map((tg, idx) => {
              const rad = (tg.deg * Math.PI) / 180;
              const r = 92; // px radius
              const x = Math.round(112 + r * Math.sin(rad) - 16);
              const y = Math.round(112 - r * Math.cos(rad) - 16);

              return (
                <div
                  key={idx}
                  className="absolute w-8 h-8 rounded-full bg-slate-900 border border-purple-400/50 flex flex-col items-center justify-center text-caption shadow-md shadow-purple-900/50 group cursor-default hover:border-amber-400 transition"
                  style={{ left: `${x}px`, top: `${y}px` }}
                  title={`${tg.name} (${tg.element})`}
                >
                  <span className="text-amber-300 font-mono text-xs leading-none">{tg.symbol}</span>
                  <span className="text-caption font-serif text-slate-300 leading-none mt-0.5">{tg.name}</span>
                </div>
              );
            })}

            {/* Core Yin-Yang Centre */}
            <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-purple-950 via-slate-900 to-amber-950 border-2 border-amber-400/80 flex flex-col items-center justify-center shadow-[0_0_25px_rgba(251,191,36,0.4)] animate-pulse">
              <span className="text-3xl select-none animate-spin" style={{ animationDuration: "20s" }}>☯️</span>
              <span className="text-caption font-mono font-bold text-amber-300 mt-1">Tầng {currentTier.tier}</span>
            </div>
          </div>

          <div className="w-full mt-4 bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-caption font-mono space-y-1.5 text-left">
            <div className="flex justify-between text-slate-300">
              <span>Hộ trận đặc tính:</span>
              <span className="text-amber-300 font-bold">{currentTier.title}</span>
            </div>
            <div className="text-caption text-emerald-400 font-serif leading-relaxed">
              ✓ {currentTier.passiveBonusDesc}
            </div>
          </div>
        </div>

        {/* Right: Formation Upgrade & Ambient Basin */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Ambient Spirit Basin (Tụ Khí Linh Hồ) */}
          <div className="bg-gradient-to-br from-cyan-950/50 via-slate-900/90 to-slate-950 border border-cyan-500/40 rounded-2xl p-4 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/60 flex items-center justify-center text-xl shadow">
                  💧
                </div>
                <div>
                  <h3 className="text-sm font-serif font-black text-cyan-300 uppercase tracking-wide">
                    TỤ KHÍ LINH HỒ (AMBIENT SPIRIT BASIN)
                  </h3>
                  <div className="text-caption font-mono text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    Đã ngưng kết: <strong className="text-cyan-300">{basinReward.hoursCondensed} giờ</strong> / tối đa 12 giờ
                  </div>
                </div>
              </div>

              <button
                onClick={handleClaimBasin}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider transition shadow-lg shadow-cyan-600/30 flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <Gift className="w-4 h-4" /> THU HOẠCH LINH LỘC
              </button>
            </div>

            {/* Basin rewards teaser */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono mt-3">
              <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl">
                <span className="text-caption text-slate-400 uppercase block">Tu Vi (EXP)</span>
                <span className="text-emerald-300 font-bold text-sm">+{basinReward.exp.toLocaleString()}</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl">
                <span className="text-caption text-slate-400 uppercase block">Chân Khí</span>
                <span className="text-cyan-300 font-bold text-sm">+{basinReward.zhenQi.toLocaleString()}</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl">
                <span className="text-caption text-slate-400 uppercase block">Đá Cường Hóa</span>
                <span className="text-amber-300 font-bold text-sm">+{basinReward.stones}</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl">
                <span className="text-caption text-slate-400 uppercase block">Linh Thảo</span>
                <span className="text-emerald-400 font-bold text-sm">+{basinReward.herbs}</span>
              </div>
            </div>

            {/* Claimed Toast Notice */}
            {claimedNotice && (
              <div className="mt-3 bg-emerald-950/90 border border-emerald-400 rounded-xl p-2.5 text-xs font-mono text-emerald-300 flex items-center justify-between animate-fade-in">
                <span>
                  ✓ Đã thu hoạch thành công linh lộc {claimedNotice.hoursCondensed} giờ bế quan tĩnh dưỡng!
                </span>
                <span className="font-bold">+{claimedNotice.exp.toLocaleString()} EXP</span>
              </div>
            )}
          </div>

          {/* Upgrade Next Tier Section */}
          <div className="bg-slate-950/90 border border-amber-500/30 rounded-2xl p-4 shadow-xl flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                <h3 className="text-xs font-serif font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <ArrowUpCircle className="w-4 h-4 text-amber-400" /> TIẾN BẬC NÂNG CẤP TRẬN PHÁP
                </h3>
                {nextTier && (
                  <span className="text-caption font-mono text-slate-400">
                    Cần Cảnh Giới: <strong className="text-amber-300">Cấp {nextTier.minPlayerLevel}</strong>
                  </span>
                )}
              </div>

              {nextTier ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{nextTier.icon}</span>
                    <div>
                      <div className="text-sm font-serif font-bold text-amber-300">
                        Tầng {nextTier.tier}: {nextTier.name}
                      </div>
                      <div className="text-xs text-slate-400 font-serif">{nextTier.title}</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 font-serif bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    {nextTier.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                      <div className="text-caption text-slate-400">Offline Tốc Độ:</div>
                      <div className="text-emerald-300 font-bold">
                        +{currentTier.offlineRateBonusPct}% ➔ +{nextTier.offlineRateBonusPct}%
                      </div>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                      <div className="text-caption text-slate-400">Thiền Định Hồi Phục:</div>
                      <div className="text-cyan-300 font-bold">
                        +{nextTier.inGameHpPerSec} HP/s • +{nextTier.inGameMpPerSec} MP/s
                      </div>
                    </div>
                  </div>

                  <div className="text-caption font-mono text-purple-300 bg-purple-950/40 border border-purple-500/30 p-2 rounded-xl">
                    🌟 <span className="font-bold">Đặc tính mới:</span> {nextTier.passiveBonusDesc}
                  </div>

                  {/* Resource Costs */}
                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
                    <div className="text-caption font-mono text-slate-400 uppercase mb-2">Nguyên Liệu Cần Tiêu Hao:</div>
                    <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                      <div className={`p-2 rounded-lg border text-center ${playerStats.gold >= nextTier.costGold ? "border-amber-500/40 bg-amber-950/30 text-amber-300" : "border-rose-500/40 bg-rose-950/30 text-rose-300"}`}>
                        <div className="text-caption text-slate-400">Vàng</div>
                        <div className="font-bold mt-0.5">{nextTier.costGold.toLocaleString()}</div>
                        <div className="text-caption text-slate-500">Có: {playerStats.gold.toLocaleString()}</div>
                      </div>

                      <div className={`p-2 rounded-lg border text-center ${playerStats.stones >= nextTier.costStones ? "border-sky-500/40 bg-sky-950/30 text-sky-300" : "border-rose-500/40 bg-rose-950/30 text-rose-300"}`}>
                        <div className="text-caption text-slate-400">Đá Cường Hóa</div>
                        <div className="font-bold mt-0.5">x{nextTier.costStones}</div>
                        <div className="text-caption text-slate-500">Có: {playerStats.stones}</div>
                      </div>

                      <div className={`p-2 rounded-lg border text-center ${playerStats.herbs >= nextTier.costHerbs ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-300" : "border-rose-500/40 bg-rose-950/30 text-rose-300"}`}>
                        <div className="text-caption text-slate-400">Linh Thảo</div>
                        <div className="font-bold mt-0.5">x{nextTier.costHerbs}</div>
                        <div className="text-caption text-slate-500">Có: {playerStats.herbs}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <span className="text-4xl block mb-2">👑</span>
                  <div className="text-sm font-serif font-bold text-amber-300">
                    CHÍ TÔN TẠO HÓA • TỤ LINH ĐẠI THÀNH!
                  </div>
                  <div className="text-xs text-slate-400 font-mono mt-1">
                    Động phủ đã đạt Tầng 10 cực hạn, linh khí ngút trời không đối thủ!
                  </div>
                </div>
              )}
            </div>

            {nextTier && (
              <button
                onClick={handleUpgrade}
                disabled={
                  playerStats.level < nextTier.minPlayerLevel ||
                  playerStats.gold < nextTier.costGold ||
                  playerStats.stones < nextTier.costStones ||
                  playerStats.herbs < nextTier.costHerbs
                }
                className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 text-slate-950 font-serif font-black text-xs uppercase tracking-widest transition hover:brightness-110 active:scale-95 shadow-xl shadow-amber-600/30 disabled:opacity-40 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2"
              >
                <ArrowUpCircle className="w-4 h-4" />
                NÂNG CẤP TRẬN PHÁP (TẦNG {nextTier.tier})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

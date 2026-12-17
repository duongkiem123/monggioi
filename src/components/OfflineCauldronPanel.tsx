/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  offlineCauldronManager,
  CAULDRON_RECIPES,
  CauldronRecipe,
  CauldronSlot,
  CauldronHarvestResult
} from "../utils/OfflineCauldronManager";
import { soundEffects } from "../utils/SoundEffects";
import {
  Flame,
  Sparkles,
  Clock,
  Gift,
  Zap,
  Lock,
  Unlock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  Package
} from "lucide-react";

interface OfflineCauldronPanelProps {
  playerLevel: number;
  playerGold: number;
  herbsCount: number;
  stonesCount: number;
  onConsumeMaterials: (herbs: number, stones: number, gold: number) => boolean;
  onHarvestPills: (result: CauldronHarvestResult) => void;
  onAddMessage?: (msg: string) => void;
}

export const OfflineCauldronPanel: React.FC<OfflineCauldronPanelProps> = ({
  playerLevel,
  playerGold,
  herbsCount,
  stonesCount,
  onConsumeMaterials,
  onHarvestPills,
  onAddMessage,
}) => {
  const [slots, setSlots] = useState<CauldronSlot[]>(() => offlineCauldronManager.getSlots());
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);
  const [harvestResult, setHarvestResult] = useState<CauldronHarvestResult | null>(null);
  const [notice, setNotice] = useState<{ text: string; type: "SUCCESS" | "ERROR" } | null>(null);
  const [now, setNow] = useState<number>(Date.now());

  // 1-second countdown interval
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
      setSlots([...offlineCauldronManager.getSlots()]);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (targetTs: number) => {
    const diff = Math.max(0, Math.ceil((targetTs - now) / 1000));
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    if (h > 0) {
      return `${h}h ${m.toString().padStart(2, "0")}m`;
    }
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleUnlock = (slotIdx: number) => {
    const res = offlineCauldronManager.unlockSlot(slotIdx, playerLevel, playerGold);
    if (!res.success) {
      setNotice({ text: res.message, type: "ERROR" });
      soundEffects.playShield();
      return;
    }

    if (res.cost > 0 && onConsumeMaterials) {
      onConsumeMaterials(0, 0, res.cost);
    }

    soundEffects.playBreakthrough();
    setNotice({ text: res.message, type: "SUCCESS" });
    setSlots([...offlineCauldronManager.getSlots()]);
    setTimeout(() => setNotice(null), 4000);
  };

  const handleSelectRecipe = (recipe: CauldronRecipe) => {
    if (selectedSlotIndex === null) return;

    if (playerLevel < recipe.levelReq) {
      setNotice({ text: `Cảnh giới chưa đủ! Cần đạt Cấp ${recipe.levelReq} để luyện phương thuốc này.`, type: "ERROR" });
      soundEffects.playShield();
      return;
    }

    if (herbsCount < recipe.costHerbs || stonesCount < recipe.costStones || playerGold < recipe.costGold) {
      setNotice({
        text: `Nguyên liệu không đủ! Cần ${recipe.costHerbs} Thảo Dược, ${recipe.costStones} Đá, ${recipe.costGold.toLocaleString()} Vàng.`,
        type: "ERROR",
      });
      soundEffects.playShield();
      return;
    }

    const consumed = onConsumeMaterials(recipe.costHerbs, recipe.costStones, recipe.costGold);
    if (!consumed) return;

    const res = offlineCauldronManager.startBrew(selectedSlotIndex, recipe.id);
    if (!res.success) {
      setNotice({ text: res.message, type: "ERROR" });
      soundEffects.playShield();
      return;
    }

    soundEffects.playFire();
    setNotice({ text: res.message, type: "SUCCESS" });
    setSlots([...offlineCauldronManager.getSlots()]);
    setSelectedSlotIndex(null);
    setTimeout(() => setNotice(null), 4000);
  };

  const handleBoost = (slotIdx: number) => {
    const res = offlineCauldronManager.boostFire(slotIdx, stonesCount);
    if (!res.success) {
      setNotice({ text: res.message, type: "ERROR" });
      soundEffects.playShield();
      return;
    }

    if (res.stonesUsed > 0) {
      onConsumeMaterials(0, res.stonesUsed, 0);
    }

    soundEffects.playSlash();
    setNotice({ text: res.message, type: "SUCCESS" });
    setSlots([...offlineCauldronManager.getSlots()]);
    setTimeout(() => setNotice(null), 4000);
  };

  const handleHarvest = (slotIdx: number) => {
    const res = offlineCauldronManager.harvestSlot(slotIdx);
    if (!res) return;

    soundEffects.playLevelUp();
    setHarvestResult(res);
    setSlots([...offlineCauldronManager.getSlots()]);

    if (onHarvestPills) {
      onHarvestPills(res);
    }

    if (onAddMessage) {
      onAddMessage(`🎉 Xuất đan thành công: Thu được x${res.outputCount} ${res.outputName}!`);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in tabular-nums">
      {/* Banner info */}
      <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-rose-950/70 border border-amber-500/40 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border-2 border-amber-400/60 flex items-center justify-center text-3xl shadow-lg shadow-amber-500/30">
            🔥
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-serif font-black text-amber-300 uppercase tracking-wide">
                LÒ ĐAN BẾ QUAN NGOẠI TUYẾN
              </h3>
              <span className="px-2 py-0.2 rounded-full text-[9px] font-mono font-bold bg-amber-500/20 border border-amber-400/60 text-amber-300">
                AUTO CAULDRON
              </span>
            </div>
            <p className="text-xs text-slate-300 font-serif mt-0.5">
              Thiết lập công thức đun lửa chậm (Văn Hỏa Chưng Cất). Khi đạo hữu rời game, lò vẫn liên tục luyện đan!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-slate-950/80 px-3.5 py-2 rounded-xl border border-slate-800 text-xs font-mono">
          <span className="text-emerald-400 font-bold">🌿 {herbsCount}</span>
          <span className="text-slate-600">|</span>
          <span className="text-sky-400 font-bold">🔷 {stonesCount}</span>
          <span className="text-slate-600">|</span>
          <span className="text-amber-300 font-bold">🪙 {playerGold.toLocaleString()}</span>
        </div>
      </div>

      {/* Notice Message */}
      {notice && (
        <div
          className={`p-3 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 animate-fade-in ${
            notice.type === "SUCCESS"
              ? "bg-emerald-950/80 border-emerald-500 text-emerald-300"
              : "bg-rose-950/80 border-rose-500 text-rose-300"
          }`}
        >
          {notice.type === "SUCCESS" ? (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* 3 Cauldron Slots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {slots.map((slot) => {
          const isDone = slot.targetFinishAt ? now >= slot.targetFinishAt : false;
          const recipe = slot.activeRecipeId
            ? CAULDRON_RECIPES.find((r) => r.id === slot.activeRecipeId)
            : null;

          return (
            <div
              key={slot.slotIndex}
              className={`rounded-2xl border p-4 flex flex-col justify-between transition-all duration-300 relative overflow-hidden backdrop-blur-md shadow-xl min-h-[260px] ${
                !slot.isUnlocked
                  ? "bg-slate-950/80 border-slate-800 opacity-70"
                  : slot.activeRecipeId
                  ? isDone
                    ? "bg-emerald-950/30 border-emerald-500 shadow-emerald-500/20"
                    : "bg-gradient-to-b from-amber-950/40 via-slate-900 to-slate-950 border-amber-500/60 shadow-amber-500/20"
                  : "bg-slate-950/90 border-slate-800 hover:border-slate-700"
              }`}
            >
              {/* Slot Header */}
              <div>
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-3">
                  <span className="text-xs font-serif font-black text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                    {slot.isUnlocked ? (
                      <Flame className={`w-4 h-4 ${slot.activeRecipeId ? "text-amber-400 animate-pulse" : "text-slate-500"}`} />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-500" />
                    )}
                    {slot.name}
                  </span>
                  {slot.isUnlocked && (
                    <span
                      className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        slot.activeRecipeId
                          ? isDone
                            ? "bg-emerald-500 text-slate-950"
                            : "bg-amber-500/20 border border-amber-400 text-amber-300"
                          : "bg-slate-900 text-slate-400 border border-slate-800"
                      }`}
                    >
                      {slot.activeRecipeId ? (isDone ? "✓ XUẤT ĐAN" : "🔥 ĐANG NẤU") : "TRỐNG"}
                    </span>
                  )}
                </div>

                {/* Cauldron Center Display */}
                {!slot.isUnlocked ? (
                  <div className="flex flex-col items-center justify-center text-center py-6 space-y-2">
                    <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-2xl text-slate-500">
                      🔒
                    </div>
                    <div className="text-xs font-serif font-bold text-slate-400">Đan Lô Chưa Khai Mở</div>
                    <div className="text-[10px] font-mono text-slate-500">
                      Yêu cầu: Cấp {slot.unlockLevelReq} hoặc {slot.unlockGoldCost.toLocaleString()} Vàng
                    </div>
                  </div>
                ) : slot.activeRecipeId && recipe ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                      <div className="text-3xl bg-slate-950 p-2 rounded-xl border border-slate-800 relative">
                        {recipe.icon}
                        <span className="absolute -bottom-1 -right-1 text-[8.5px] font-mono font-bold bg-amber-500 text-slate-950 px-1 rounded-full">
                          x{recipe.outputCount}
                        </span>
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs font-serif font-bold text-amber-200 truncate">
                          {recipe.name}
                        </div>
                        <div className="text-[10px] font-mono text-emerald-400 font-bold mt-0.5">
                          Thu được: {recipe.outputName}
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar & Countdown */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-cyan-400" /> Thời gian:
                        </span>
                        <span className={`font-bold ${isDone ? "text-emerald-300" : "text-amber-300"}`}>
                          {isDone ? "Đã Xong!" : formatCountdown(slot.targetFinishAt!)}
                        </span>
                      </div>

                      <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isDone
                              ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                              : "bg-gradient-to-r from-amber-500 via-rose-500 to-amber-400 animate-pulse"
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(
                                0,
                                ((now - slot.startedAt!) / (slot.durationMinutes * 60 * 1000)) * 100
                              )
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Speed Boost Badge */}
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 bg-slate-950/60 p-2 rounded-lg">
                      <span>Gia cố hỏa lực:</span>
                      <span className="text-amber-300 font-bold">{slot.speedBoostCount} / 2 lần</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-6 space-y-2">
                    <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-3xl">
                      ⚗️
                    </div>
                    <div className="text-xs font-serif font-bold text-amber-300">Đan Lô Đang Trống</div>
                    <p className="text-[10px] text-slate-400 font-mono">
                      Chọn công thức để đốt lửa chưng cất đan dược ngoại tuyến
                    </p>
                  </div>
                )}
              </div>

              {/* Slot Actions */}
              <div className="pt-3 border-t border-slate-800/80 mt-3">
                {!slot.isUnlocked ? (
                  <button
                    onClick={() => handleUnlock(slot.slotIndex)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider transition shadow-lg shadow-amber-600/20 active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Unlock className="w-4 h-4" />
                    {playerLevel >= slot.unlockLevelReq
                      ? "MỞ KHÓA MIỄN PHÍ (Đủ Cấp)"
                      : `MỞ KHÓA (${slot.unlockGoldCost.toLocaleString()}v)`}
                  </button>
                ) : slot.activeRecipeId ? (
                  isDone ? (
                    <button
                      onClick={() => handleHarvest(slot.slotIndex)}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-110 text-slate-950 font-serif font-black text-xs uppercase tracking-wider transition shadow-lg shadow-emerald-600/30 active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Gift className="w-4 h-4" /> THU HOẠCH ĐAN DƯỢC
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBoost(slot.slotIndex)}
                      disabled={slot.speedBoostCount >= 2 || stonesCount < 2}
                      className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold transition disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-yellow-400" />
                      <span>THÚC HỎA (-35% Time)</span>
                      <span className="text-[10px] text-slate-400">(2 Đá)</span>
                    </button>
                  )
                ) : (
                  <button
                    onClick={() => setSelectedSlotIndex(slot.slotIndex)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider transition shadow-lg shadow-amber-600/20 active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Flame className="w-4 h-4" /> CHỌN ĐAN PHƯƠNG
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recipe Selection Modal */}
      {selectedSlotIndex !== null && (
        <div className="fixed inset-0 z-[150] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="relative max-w-xl w-full bg-slate-900/95 border-2 border-amber-500/80 rounded-3xl p-5 shadow-2xl flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">📜</span>
                <div>
                  <h3 className="text-base font-serif font-black text-amber-300 uppercase tracking-wide">
                    CHỌN ĐAN PHƯƠNG KHAI HỎA (ĐAN LÔ {selectedSlotIndex + 1})
                  </h3>
                  <div className="text-[10px] font-mono text-slate-400">
                    Nguyên liệu sẽ tự động chuyển hóa thành linh đan theo thời gian thực
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedSlotIndex(null)}
                className="p-1 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5">
              {CAULDRON_RECIPES.map((recipe) => {
                const canAfford =
                  playerLevel >= recipe.levelReq &&
                  herbsCount >= recipe.costHerbs &&
                  stonesCount >= recipe.costStones &&
                  playerGold >= recipe.costGold;

                return (
                  <div
                    key={recipe.id}
                    className={`p-3.5 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      canAfford
                        ? "bg-slate-950/90 border-slate-800 hover:border-amber-400/80"
                        : "bg-slate-950/50 border-slate-850 opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-3xl shrink-0">
                        {recipe.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-serif font-black ${recipe.color}`}>
                            {recipe.name}
                          </span>
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
                            Cấp {recipe.levelReq}+
                          </span>
                        </div>
                        <div className="text-[10px] text-emerald-400 font-bold font-mono mt-0.5">
                          ✓ Sản lượng: x{recipe.outputCount} {recipe.outputName}
                        </div>
                        <div className="text-[9px] font-mono text-slate-400 mt-1 flex flex-wrap gap-2">
                          <span>⏱️ {recipe.durationMinutes} phút</span>
                          <span>•</span>
                          <span>🌿 {recipe.costHerbs} Thảo Dược</span>
                          <span>•</span>
                          <span>🔷 {recipe.costStones} Đá</span>
                          <span>•</span>
                          <span>🪙 {recipe.costGold} Vàng</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSelectRecipe(recipe)}
                      disabled={!canAfford}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider transition shadow-md disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      Khai Hỏa
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Harvest Celebration Modal */}
      {harvestResult && (
        <div className="fixed inset-0 z-[160] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="relative max-w-md w-full bg-slate-900/95 border-2 border-emerald-400 rounded-3xl p-6 shadow-[0_0_50px_rgba(16,185,129,0.3)] flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 border-2 border-emerald-300 flex items-center justify-center text-3xl mb-2 shadow-xl shadow-emerald-500/40">
              ⚗️
            </div>

            <h2 className="text-xl font-serif font-black text-emerald-300 uppercase tracking-wide">
              XUẤT ĐAN ĐẠI THÀNH!
            </h2>
            <div className="text-xs font-mono font-bold text-amber-300 mt-0.5">
              {harvestResult.recipeName}
            </div>

            <p className="text-xs text-slate-300 font-mono mt-2 mb-4">
              Lò luyện chưng cất thành công trọn vẹn tinh hoa dược liệu, linh đan rực sáng hào quang!
            </p>

            <div className="w-full bg-slate-950/90 border border-emerald-500/30 rounded-2xl p-4 mb-4 text-left font-mono text-xs space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Thu Hoạch Đan Hoàn:</span>
                <span className="text-emerald-300 font-bold text-sm">
                  x{harvestResult.outputCount} {harvestResult.outputName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Tu Vi Đan Đạo (EXP):</span>
                <span className="text-emerald-400 font-bold">+{harvestResult.expGained.toLocaleString()} EXP</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Linh Thạch Kèm Theo:</span>
                <span className="text-amber-300 font-bold">+{harvestResult.goldGained.toLocaleString()} Vàng</span>
              </div>
              {harvestResult.zhenQiGained > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Chân Khí Ngưng Kết:</span>
                  <span className="text-teal-300 font-bold">+{harvestResult.zhenQiGained} Chân Khí</span>
                </div>
              )}
              {harvestResult.petExpGained > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Linh Thú Thức Tỉnh:</span>
                  <span className="text-lime-300 font-bold">+{harvestResult.petExpGained.toLocaleString()} Pet EXP</span>
                </div>
              )}
              {(harvestResult.hpPills > 0 || harvestResult.mpPills > 0 || harvestResult.breakthroughPills > 0) && (
                <div className="flex items-center justify-between border-t border-slate-800/80 pt-1.5">
                  <span className="text-slate-400">Đan Dược Nhập Túi:</span>
                  <span className="text-cyan-300 font-bold">
                    {[
                      harvestResult.hpPills > 0 ? `+${harvestResult.hpPills} HP` : "",
                      harvestResult.mpPills > 0 ? `+${harvestResult.mpPills} MP` : "",
                      harvestResult.breakthroughPills > 0 ? `+${harvestResult.breakthroughPills} Phá Cảnh` : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => setHarvestResult(null)}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-serif font-black text-xs uppercase tracking-widest transition hover:brightness-110 active:scale-95 shadow-xl shadow-emerald-500/30 cursor-pointer"
            >
              THU NHẬN TẤT CẢ VÀ ĐÓNG
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Sprout,
  Droplets,
  Sparkles,
  Lock,
  ArrowRight,
  Flame,
  CheckCircle2,
  Clock,
  Coins,
  Package,
  Layers,
  ChevronRight,
  Info
} from "lucide-react";
import {
  spiritGardenManager,
  HERB_SEEDS,
  GardenPlot,
  HerbSeedConfig,
  GardenHarvestResult
} from "../utils/SpiritGardenManager";
import { soundEffects } from "../utils/SoundEffects";

interface SpiritGardenScreenProps {
  playerLevel: number;
  playerGold: number;
  herbsCount: number;
  stonesCount: number;
  onConsumeGold: (amount: number) => boolean;
  onHarvestRewards: (result: GardenHarvestResult) => void;
  onNavigateToAlchemy?: () => void;
  onClose?: () => void;
}

export const SpiritGardenScreen: React.FC<SpiritGardenScreenProps> = ({
  playerLevel,
  playerGold,
  herbsCount,
  stonesCount,
  onConsumeGold,
  onHarvestRewards,
  onNavigateToAlchemy,
  onClose
}) => {
  const [plots, setPlots] = useState<GardenPlot[]>(() => spiritGardenManager.getPlots(playerLevel));
  const [selectedPlotForPlanting, setSelectedPlotForPlanting] = useState<number | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(Date.now());

  // 1-second interval to update remaining timers live in UI
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Subscribe to garden state updates
  useEffect(() => {
    const unsub = spiritGardenManager.subscribe(() => {
      setPlots(spiritGardenManager.getPlots(playerLevel));
    });
    return unsub;
  }, [playerLevel]);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const handlePlantSeed = (plotIndex: number, seedId: string) => {
    soundEffects.playClick();
    const res = spiritGardenManager.plantSeed(plotIndex, seedId, playerLevel);
    if (res.success) {
      soundEffects.playChime();
      showToast(`🌱 ${res.message}`);
      setSelectedPlotForPlanting(null);
    } else {
      showToast(`❌ ${res.message}`);
    }
  };

  const handleAutoPlant = () => {
    soundEffects.playClick();
    const res = spiritGardenManager.autoPlantAll(playerLevel);
    if (res.plantedCount > 0) {
      soundEffects.playChime();
      showToast(`🌱 ${res.message}`);
    } else {
      showToast(`⚠️ ${res.message}`);
    }
  };

  const handleWaterPlot = (plotIndex: number) => {
    soundEffects.playClick();
    const res = spiritGardenManager.waterPlot(plotIndex);
    if (res.success) {
      soundEffects.playChime();
      showToast(`💧 ${res.message}`);
    } else {
      showToast(`⚠️ ${res.message}`);
    }
  };

  const handleWaterAll = () => {
    soundEffects.playClick();
    const res = spiritGardenManager.waterAll();
    if (res.successCount > 0) {
      soundEffects.playChime();
      showToast(`💧 ${res.message}`);
    } else {
      showToast(`⚠️ ${res.message}`);
    }
  };

  const handleHarvestPlot = (plotIndex: number) => {
    soundEffects.playBreakthrough();
    const res = spiritGardenManager.harvestPlot(plotIndex);
    if (res.success && res.result) {
      onHarvestRewards(res.result);
      showToast(`🎉 ${res.message}`);
    } else {
      showToast(`⚠️ ${res.message}`);
    }
  };

  const handleHarvestAll = () => {
    soundEffects.playBreakthrough();
    const res = spiritGardenManager.harvestAll();
    if (res.success && res.result) {
      onHarvestRewards(res.result);
      showToast(`🎉 ${res.message}`);
    } else {
      showToast(`⚠️ ${res.message}`);
    }
  };

  const handleUnlockPlot = (plotIndex: number, cost: number) => {
    if (playerGold < cost) {
      showToast(`❌ Không đủ Vàng! Cần ${cost} Vàng.`);
      return;
    }
    if (onConsumeGold(cost)) {
      const res = spiritGardenManager.unlockPlotWithGold(plotIndex, playerGold);
      if (res.success) {
        soundEffects.playLevelUp();
        showToast(`✨ ${res.message}`);
      }
    }
  };

  const matureCount = plots.filter((p) => p.isUnlocked && p.seedId && currentTime >= p.targetFinishAt).length;
  const growingCount = plots.filter((p) => p.isUnlocked && p.seedId && currentTime < p.targetFinishAt).length;
  const emptyCount = plots.filter((p) => p.isUnlocked && !p.seedId).length;

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 animate-fade-in select-none tabular-nums">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[85] max-w-[92vw] bg-slate-900/95 border-2 border-emerald-400 text-emerald-300 px-4 py-2 rounded-2xl shadow-2xl backdrop-blur-md text-xs font-serif font-black flex items-center gap-2 animate-fade-in">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900/90 to-teal-950/80 border-2 border-emerald-500/40 rounded-2xl p-4 sm:p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/30 to-teal-600/30 border border-emerald-400/50 flex items-center justify-center text-2xl shadow-lg shadow-emerald-500/20 shrink-0">
              🌿
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-100 to-emerald-400 uppercase tracking-wide">
                  Dược Điền Thần Nông • Động Phủ
                </h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                  Offline Real-Time
                </span>
              </div>
              <p className="text-xs text-slate-300 font-serif mt-0.5">
                Linh thảo tiếp tục sinh trưởng ngay cả khi tắt trò chơi. Thu hoạch để làm nguyên liệu Luyện Đan và Đột Phá!
              </p>
            </div>
          </div>

          {/* Current Resources & Quick Links */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 flex-wrap">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs font-mono">
              <span className="text-emerald-400 font-bold">🌿 {herbsCount}</span>
              <span className="text-slate-600">|</span>
              <span className="text-sky-400 font-bold">💎 {stonesCount}</span>
              <span className="text-slate-600">|</span>
              <span className="text-amber-400 font-bold">🪙 {playerGold}</span>
            </div>

            {onNavigateToAlchemy && (
              <button
                onClick={onNavigateToAlchemy}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-400/50 text-indigo-200 text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Flame className="w-3.5 h-3.5 text-indigo-300" /> Đến Lò Luyện Đan <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Global Action Bar */}
        <div className="mt-4 pt-3 border-t border-emerald-500/20 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
            <span>🌾 Đang trồng: <strong className="text-emerald-400">{growingCount}</strong></span>
            <span>•</span>
            <span>✨ Chín mùi: <strong className="text-amber-400 font-black">{matureCount}</strong></span>
            <span>•</span>
            <span>🟫 Đất trống: <strong className="text-slate-400">{emptyCount}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleAutoPlant}
              disabled={emptyCount === 0}
              className={`px-3 py-1.5 rounded-xl text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer ${
                emptyCount > 0
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
              }`}
            >
              <Sprout className="w-3.5 h-3.5" /> Gieo Hạt Tự Động
            </button>

            <button
              onClick={handleWaterAll}
              disabled={growingCount === 0}
              className={`px-3 py-1.5 rounded-xl text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer ${
                growingCount > 0
                  ? "bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/20"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
              }`}
            >
              <Droplets className="w-3.5 h-3.5" /> Tưới Linh Tuyền
            </button>

            <button
              onClick={handleHarvestAll}
              disabled={matureCount === 0}
              className={`px-4 py-1.5 rounded-xl text-xs font-serif font-black transition flex items-center gap-1.5 cursor-pointer ${
                matureCount > 0
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-slate-950 shadow-lg shadow-amber-500/30"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Thu Hoạch Tất Cả ({matureCount})
            </button>
          </div>
        </div>
      </div>

      {/* 6 Spiritual Soil Plots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {plots.map((plot) => {
          const seed = plot.seedId ? HERB_SEEDS.find((s) => s.id === plot.seedId) : null;
          const isMature = plot.isUnlocked && plot.seedId && currentTime >= plot.targetFinishAt;
          const isGrowing = plot.isUnlocked && plot.seedId && !isMature;
          const totalDuration = seed ? seed.durationMs : 1;
          const elapsed = seed ? Math.max(0, currentTime - plot.plantedAt) : 0;
          const progressPct = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));
          const remainingSec = seed ? Math.max(0, Math.ceil((plot.targetFinishAt - currentTime) / 1000)) : 0;
          const remainingMinutes = Math.floor(remainingSec / 60);
          const remainingSeconds = remainingSec % 60;

          // Locked Plot View
          if (!plot.isUnlocked) {
            return (
              <div
                key={plot.plotIndex}
                className="bg-slate-950/60 border-2 border-slate-800/80 rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[220px] relative overflow-hidden"
              >
                <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mb-1">
                  <Lock className="w-5 h-5 text-slate-500" />
                </div>
                <div className="text-xs font-serif font-bold text-slate-300">
                  Dược Điền Số {plot.plotIndex + 1}
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Mở khóa khi đạt <strong className="text-emerald-400">Cấp {plot.unlockLevel}</strong>
                </div>
                <button
                  onClick={() => handleUnlockPlot(plot.plotIndex, plot.unlockCostGold)}
                  className="mt-2 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Coins className="w-3.5 h-3.5 text-amber-400" /> Khai Hoang Ngay ({plot.unlockCostGold} Vàng)
                </button>
              </div>
            );
          }

          // Empty Plot View
          if (!plot.seedId) {
            return (
              <div
                key={plot.plotIndex}
                className="bg-slate-900/60 hover:bg-slate-900/90 border-2 border-dashed border-emerald-500/30 hover:border-emerald-500/60 rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[220px] transition group relative"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center text-2xl group-hover:scale-110 transition shadow-inner">
                  🟫
                </div>
                <div>
                  <div className="text-xs font-serif font-bold text-slate-300">
                    Dược Điền Số {plot.plotIndex + 1} • Đất Trống
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    Linh thổ màu mỡ sẵn sàng gieo hạt
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPlotForPlanting(plot.plotIndex)}
                  className="mt-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-serif font-bold text-xs uppercase tracking-wider transition shadow-md shadow-emerald-600/20 cursor-pointer flex items-center gap-1.5 active:scale-95"
                >
                  <Sprout className="w-3.5 h-3.5" /> Gieo Trồng Linh Thảo
                </button>
              </div>
            );
          }

          // Mature Plot View (Ready to Harvest!)
          if (isMature && seed) {
            return (
              <div
                key={plot.plotIndex}
                className="bg-gradient-to-b from-amber-950/40 via-slate-900 to-amber-950/30 border-2 border-amber-400/80 rounded-2xl p-4 flex flex-col justify-between min-h-[220px] shadow-xl shadow-amber-500/10 animate-pulse relative overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{seed.icon}</span>
                    <div>
                      <div className="text-xs font-serif font-bold text-amber-300">{seed.name}</div>
                      <div className="text-[10px] font-mono text-amber-400/80">Dược Điền Số {plot.plotIndex + 1}</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/25 border border-amber-400 text-amber-300 text-[10px] font-mono font-black animate-bounce">
                    ✨ CHÍN MÙI!
                  </span>
                </div>

                {/* Yield details */}
                <div className="my-2 bg-slate-950/60 p-2.5 rounded-xl border border-amber-500/20 text-[11px] font-mono space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>Thu hoạch:</span>
                    <span className="text-emerald-400 font-bold">+{seed.yieldHerbs} Linh Thảo</span>
                  </div>
                  {seed.yieldStones > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>Đá Cường Hóa:</span>
                      <span className="text-sky-400 font-bold">+{seed.yieldStones} Viên</span>
                    </div>
                  )}
                  {seed.yieldBreakthroughPills > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>Phá Cảnh Đan:</span>
                      <span className="text-purple-400 font-bold">+{seed.yieldBreakthroughPills} Viên</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-300">
                    <span>Tu vi nhận:</span>
                    <span className="text-amber-300 font-bold">+{seed.yieldExp} EXP • +{seed.yieldZhenQi} Khí</span>
                  </div>
                </div>

                <button
                  onClick={() => handleHarvestPlot(plot.plotIndex)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:brightness-110 text-slate-950 font-serif font-black text-xs uppercase tracking-wider transition shadow-lg shadow-amber-400/30 cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <Sparkles className="w-4 h-4 text-slate-950 fill-current" /> THU HOẠCH NGAY
                </button>
              </div>
            );
          }

          // Growing Plot View
          if (isGrowing && seed) {
            return (
              <div
                key={plot.plotIndex}
                className="bg-slate-900/80 border-2 border-emerald-500/40 rounded-2xl p-4 flex flex-col justify-between min-h-[220px] shadow-lg relative"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl animate-pulse">{seed.icon}</span>
                    <div>
                      <div className="text-xs font-serif font-bold text-emerald-300">{seed.name}</div>
                      <div className="text-[10px] font-mono text-slate-400">Dược Điền Số {plot.plotIndex + 1}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-300 bg-cyan-950/50 px-2 py-0.5 rounded-full border border-cyan-500/30">
                    <Clock className="w-3 h-3" />
                    <span>
                      {remainingMinutes > 0 ? `${remainingMinutes}m ` : ""}
                      {remainingSeconds}s
                    </span>
                  </div>
                </div>

                {/* Progress Bar & Growth Stage */}
                <div className="my-2 space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-slate-300">
                    <span>Tiến độ sinh trưởng:</span>
                    <span className="text-emerald-400 font-bold">{progressPct}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full border border-slate-800 overflow-hidden relative">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400 transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono pt-1">
                    <span>Tưới Linh Tuyền:</span>
                    <span className="text-cyan-400 font-bold">{plot.waterCount}/3 lần</span>
                  </div>
                </div>

                {/* Water action */}
                <button
                  onClick={() => handleWaterPlot(plot.plotIndex)}
                  disabled={plot.waterCount >= 3}
                  className={`w-full py-2 rounded-xl text-xs font-serif font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    plot.waterCount < 3
                      ? "bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-400/50 text-cyan-200 active:scale-95"
                      : "bg-slate-950/60 border border-slate-800 text-slate-600 cursor-not-allowed"
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                  {plot.waterCount < 3 ? "Tưới Linh Tuyền (-25% Thời Gian)" : "Đã Đạt Giới Hạn Tưới"}
                </button>
              </div>
            );
          }

          return null;
        })}
      </div>

      {/* Seed Selection Modal Popup */}
      {selectedPlotForPlanting !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-md animate-fade-in"
          onClick={() => setSelectedPlotForPlanting(null)}
        >
          <div
            className="w-full max-w-lg bg-slate-900 border-2 border-emerald-500/50 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-3 relative text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xl">🌱</span>
                <div>
                  <h3 className="text-sm font-serif font-black text-emerald-300 uppercase">
                    Chọn Linh Chủng Gieo Trồng
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Gieo vào Dược Điền số {selectedPlotForPlanting + 1}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPlotForPlanting(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* List Seeds */}
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {HERB_SEEDS.map((seed) => {
                const canPlant = playerLevel >= seed.minLevel;
                return (
                  <div
                    key={seed.id}
                    className={`p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                      canPlant
                        ? "bg-slate-950/70 border-emerald-500/30 hover:border-emerald-400 cursor-pointer"
                        : "bg-slate-950/40 border-slate-800 opacity-60 cursor-not-allowed"
                    }`}
                    onClick={() => {
                      if (canPlant) handlePlantSeed(selectedPlotForPlanting, seed.id);
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-3xl bg-slate-900 p-2 rounded-xl border border-slate-800 shrink-0">
                        {seed.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-serif font-bold text-slate-200 flex items-center gap-1.5 flex-wrap">
                          <span>{seed.name}</span>
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300">
                            ⏱️ {seed.durationLabel}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-serif line-clamp-1 mt-0.5">
                          {seed.description}
                        </p>
                        <div className="text-[10px] font-mono text-emerald-400 font-bold mt-0.5">
                          Thu hoạch: +{seed.yieldHerbs} Linh Thảo
                          {seed.yieldStones > 0 ? ` • +${seed.yieldStones} Đá` : ""}
                          {seed.yieldBreakthroughPills > 0 ? ` • +${seed.yieldBreakthroughPills} Phá Cảnh` : ""}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {canPlant ? (
                        <button className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-serif font-bold text-xs uppercase transition shadow-md shadow-emerald-600/20">
                          Gieo
                        </button>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-500">
                          Cần Cấp {seed.minLevel}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

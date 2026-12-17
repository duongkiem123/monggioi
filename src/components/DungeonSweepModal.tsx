/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Zap,
  Clock,
  Sparkles,
  Coins,
  Shield,
  Award,
  Layers,
  X,
  Plus,
  Package,
  CheckCircle2,
  AlertCircle,
  Play
} from "lucide-react";
import {
  dungeonSweepManager,
  SweepExecutionResult,
  SweepRoundResult
} from "../utils/DungeonSweepManager";
import { DungeonInfo } from "../utils/DungeonManager";
import { soundEffects } from "../utils/SoundEffects";

interface DungeonSweepModalProps {
  isOpen: boolean;
  dungeon: DungeonInfo | null;
  playerLevel: number;
  playerGold: number;
  onConsumeGold: (amt: number) => boolean;
  onApplySweepRewards: (result: SweepExecutionResult) => void;
  onClose: () => void;
}

export const DungeonSweepModal: React.FC<DungeonSweepModalProps> = ({
  isOpen,
  dungeon,
  playerLevel,
  playerGold,
  onConsumeGold,
  onApplySweepRewards,
  onClose
}) => {
  const [tokens, setTokens] = useState<number>(() => dungeonSweepManager.getTokens());
  const [selectedCount, setSelectedCount] = useState<1 | 3 | 5>(1);
  const [sweepResult, setSweepResult] = useState<SweepExecutionResult | null>(null);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);
  const [timeUntilNextSec, setTimeUntilNextSec] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync token state & countdown
  useEffect(() => {
    if (!isOpen) return;

    const updateTimer = () => {
      setTokens(dungeonSweepManager.getTokens());
      const ms = dungeonSweepManager.getTimeUntilNextTokenMs();
      setTimeUntilNextSec(Math.ceil(ms / 1000));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen || !dungeon) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((c) => (c === msg ? null : c)), 3000);
  };

  const handleBuyTokens = () => {
    soundEffects.playClick();
    const res = dungeonSweepManager.buyTokensWithGold(playerGold);
    if (res.success) {
      if (onConsumeGold(res.cost)) {
        soundEffects.playChime();
        setTokens(dungeonSweepManager.getTokens());
        showToast(res.message);
      }
    } else {
      showToast(res.message);
    }
  };

  const handleStartSweep = () => {
    const check = dungeonSweepManager.canSweep(dungeon, playerLevel, selectedCount);
    if (!check.can) {
      showToast(check.reason || "Không thể càn quét!");
      return;
    }

    soundEffects.playSlash();
    setIsSweeping(true);
    setSweepResult(null);

    // Rapid simulated sweep animation sequence
    setTimeout(() => {
      soundEffects.playBreakthrough();
      const result = dungeonSweepManager.executeSweep(dungeon, selectedCount);
      setIsSweeping(false);
      setSweepResult(result);
      setTokens(dungeonSweepManager.getTokens());
      onApplySweepRewards(result);
    }, 800);
  };

  const remMinutes = Math.floor(timeUntilNextSec / 60);
  const remSec = timeUntilNextSec % 60;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-md select-none animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-500/50 rounded-2xl shadow-2xl p-4 sm:p-5 text-slate-100 flex flex-col max-h-[90vh] overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toast */}
        {toastMessage && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-amber-400 text-amber-300 px-3 py-1 rounded-xl text-xs font-mono font-bold shadow-lg animate-bounce">
            {toastMessage}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 uppercase tracking-wide">
                Càn Quét Nhanh Bí Cảnh
              </h2>
              <p className="text-[11px] font-mono text-slate-400">
                Vượt ải tức thời, thu hoạch toàn bộ sản vật mà không cần đánh lại
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target Dungeon Banner */}
        <div className="bg-slate-900/90 border border-amber-500/30 p-3 rounded-xl flex items-center justify-between gap-3 mb-3">
          <div>
            <div className="text-xs font-serif font-black text-amber-300 flex items-center gap-2">
              <span>🏰 {dungeon.name}</span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200">
                Cấp {dungeon.levelReq}+
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-serif mt-0.5">
              Thủ Lĩnh Trấn Giữ: <strong className="text-rose-400">{dungeon.bossName}</strong> (HP {dungeon.bossHp})
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-bold">
              ✓ Đã Vượt Ải
            </span>
          </div>
        </div>

        {/* Tokens & Offline Recharge Info */}
        <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-mono mb-3">
          <div className="flex items-center gap-2">
            <span className="text-base">🎟️</span>
            <div>
              <div className="text-slate-200 font-bold">
                Lệnh Bài Càn Quét: <span className="text-amber-400 font-black">{tokens}</span>
                <span className="text-slate-500">/12</span>
              </div>
              {tokens < 12 && (
                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-cyan-400" />
                  <span>Hồi +1 sau: {remMinutes}:{remSec < 10 ? `0${remSec}` : remSec}</span>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleBuyTokens}
            className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-[11px] font-serif font-bold transition flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3 text-amber-400" /> Mua +5 (250 Vàng)
          </button>
        </div>

        {/* Sweep Selection & Actions */}
        {!sweepResult ? (
          <div className="space-y-3.5 my-auto py-2">
            <div>
              <div className="text-xs font-serif text-slate-300 mb-1.5 font-bold">
                Chọn số lần Càn Quét:
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([1, 3, 5] as const).map((cnt) => (
                  <button
                    key={cnt}
                    onClick={() => {
                      soundEffects.playClick();
                      setSelectedCount(cnt);
                    }}
                    className={`py-2 rounded-xl font-serif text-xs font-bold border transition cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                      selectedCount === cnt
                        ? "bg-amber-500 text-slate-950 border-amber-300 font-black shadow-lg shadow-amber-500/25 scale-102"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <span>Càn Quét x{cnt}</span>
                    <span className="text-[9px] font-mono opacity-80">{cnt} Lệnh Bài</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStartSweep}
              disabled={isSweeping || tokens < selectedCount}
              className={`w-full py-3 rounded-xl font-serif font-black text-xs uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
                tokens >= selectedCount && !isSweeping
                  ? "bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:brightness-110 text-slate-950 shadow-amber-500/30 active:scale-98"
                  : "bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed"
              }`}
            >
              {isSweeping ? (
                <>
                  <Zap className="w-4 h-4 animate-spin text-slate-950" /> ĐANG CÀN QUÉT PHÓ BẢN...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current text-slate-950" /> BẮT ĐẦU CÀN QUÉT x{selectedCount}
                </>
              )}
            </button>
          </div>
        ) : (
          /* Sweep Results View */
          <div className="flex-1 overflow-y-auto pr-1 space-y-3 py-1">
            <div className="text-center space-y-0.5">
              <span className="text-2xl inline-block animate-bounce">⚡</span>
              <div className="text-xs font-serif font-black text-amber-300 uppercase">
                CÀN QUÉT HOÀN TẤT ({sweepResult.roundsCount} LẦN)
              </div>
            </div>

            {/* Total Yields Grid */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-3 grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">🪙 Tổng Vàng:</span>
                <span className="text-amber-300 font-bold">+{sweepResult.totalGold.toLocaleString("vi-VN")}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">✨ Tổng EXP:</span>
                <span className="text-purple-300 font-bold">+{sweepResult.totalExp.toLocaleString("vi-VN")}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">💎 Đá Cường Hóa:</span>
                <span className="text-sky-300 font-bold">+{sweepResult.totalStones}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">🌿 Thảo Dược:</span>
                <span className="text-emerald-300 font-bold">+{sweepResult.totalHerbs}</span>
              </div>
            </div>

            {/* Dropped Equipment */}
            {sweepResult.equipments.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono text-amber-300 uppercase font-bold flex items-center gap-1">
                  <Package className="w-3 h-3 text-amber-400" /> Trang Bị Rơi Được ({sweepResult.equipments.length}):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {sweepResult.equipments.map((eq, i) => (
                    <div
                      key={i}
                      className="p-2 rounded-lg bg-amber-950/30 border border-amber-500/40 flex items-center gap-2 text-xs"
                    >
                      <span className="text-lg">{eq.icon || "🎁"}</span>
                      <div className="min-w-0">
                        <div className="font-serif font-bold text-amber-200 truncate">{eq.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">Công +{eq.atk} Thủ +{eq.def}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Round Breakdown */}
            <div className="space-y-1">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Chi tiết từng lượt:</div>
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 max-h-28 overflow-y-auto space-y-1 text-[10px] font-mono text-slate-300">
                {sweepResult.rounds.map((r) => (
                  <div key={r.round} className="flex justify-between items-center py-0.5 border-b border-slate-900 last:border-0">
                    <span className="text-amber-400 font-bold">Lượt #{r.round}:</span>
                    <span>+{r.gold} Vàng • +{r.exp} EXP • +{r.stones} Đá</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setSweepResult(null)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-serif font-black text-xs uppercase tracking-wider transition shadow-lg shadow-amber-400/20 hover:brightness-110 cursor-pointer"
            >
              TIẾP TỤC CÀN QUÉT
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>Lệnh bài tự động hồi phục khi Offline (+1/20m)</span>
          <button
            onClick={onClose}
            className="px-4 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-serif font-bold transition cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

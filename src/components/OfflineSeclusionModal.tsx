/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { OfflineRewards, SECLUSION_FOCUSES, SeclusionFocus, offlineSeclusionManager } from "../utils/OfflineSeclusionManager";
import { soundEffects } from "../utils/SoundEffects";
import {
  Sparkles,
  Clock,
  Award,
  Coins,
  Zap,
  Shield,
  Layers,
  CheckCircle2,
  X,
  Flame,
  ArrowRight
} from "lucide-react";

interface OfflineSeclusionModalProps {
  rewards: OfflineRewards;
  onClaim: (useMultiplier: boolean) => void;
  onClose: () => void;
}

export const OfflineSeclusionModal: React.FC<OfflineSeclusionModalProps> = ({
  rewards,
  onClaim,
  onClose,
}) => {
  const [currentFocus, setCurrentFocus] = useState<SeclusionFocus>(rewards.focus);
  const [claimed, setClaimed] = useState<boolean>(false);

  const handleSelectFocus = (f: SeclusionFocus) => {
    setCurrentFocus(f);
    offlineSeclusionManager.setFocus(f);
    soundEffects.playClick();
  };

  const handleClaimReward = (multiplier: boolean) => {
    setClaimed(true);
    soundEffects.playBreakthrough();
    setTimeout(() => {
      onClaim(multiplier);
    }, 400);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
      <div className="relative max-w-xl w-full bg-slate-900 border-2 border-amber-500/60 rounded-3xl p-6 shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[92vh]">
        {/* Mystic background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="relative flex items-center justify-between border-b border-amber-500/30 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl shadow-inner">
              🧘
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-serif font-black text-amber-300 uppercase tracking-wide">
                  BẾ QUAN TU LUYỆN NGOẠI TUYẾN
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-bold">
                  OFFLINE YIELD
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Thời Gian Bế Quan: <strong className="text-cyan-300">{rewards.timeFormatted}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* Buff multipliers notification */}
          {(rewards.meridianBonusPct > 0 || rewards.danDienBonusPct > 0 || (rewards.spiritArrayBonusPct && rewards.spiritArrayBonusPct > 0)) && (
            <div className="bg-slate-950/70 border border-amber-500/30 rounded-xl p-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between text-[11px] font-mono gap-1">
              <span className="text-slate-400">
                Gia trì Kinh Mạch & Đan Điền: <strong className="text-amber-300">+{rewards.meridianBonusPct + rewards.danDienBonusPct}%</strong>
              </span>
              {rewards.spiritArrayBonusPct && rewards.spiritArrayBonusPct > 0 && (
                <span className="text-cyan-300 font-bold flex items-center gap-1">
                  🔮 {rewards.spiritArrayTierName || "Tụ Linh Trận"}: +{rewards.spiritArrayBonusPct}%
                </span>
              )}
            </div>
          )}

          {/* Reward Summary Grid */}
          <div className="bg-slate-950/90 border border-amber-500/40 rounded-2xl p-4 shadow-inner">
            <h3 className="text-xs font-serif font-bold text-amber-200 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" /> TỔNG KẾT LINH LỘC THU HOẠCH
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
              <div className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase">Tu Vi (EXP)</div>
                <div className="text-emerald-300 font-bold text-sm mt-0.5">
                  +{rewards.exp.toLocaleString()}
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase">Vàng (Linh Thạch)</div>
                <div className="text-amber-300 font-bold text-sm mt-0.5">
                  +{rewards.gold.toLocaleString()}
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase">Chân Khí Kinh Mạch</div>
                <div className="text-cyan-300 font-bold text-sm mt-0.5">
                  +{rewards.zhenQi.toLocaleString()}
                </div>
              </div>

              {rewards.stones > 0 && (
                <div className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl">
                  <div className="text-[10px] text-slate-400 uppercase">Đá Cường Hóa</div>
                  <div className="text-sky-300 font-bold text-sm mt-0.5">
                    +{rewards.stones}
                  </div>
                </div>
              )}

              {rewards.herbs > 0 && (
                <div className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl">
                  <div className="text-[10px] text-slate-400 uppercase">Linh Thảo Tiên Dược</div>
                  <div className="text-teal-300 font-bold text-sm mt-0.5">
                    +{rewards.herbs}
                  </div>
                </div>
              )}

              {(rewards.hpPills > 0 || rewards.mpPills > 0) && (
                <div className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl">
                  <div className="text-[10px] text-slate-400 uppercase">Linh Đan Dược</div>
                  <div className="text-rose-300 font-bold text-sm mt-0.5">
                    +{rewards.hpPills + rewards.mpPills} Viên
                  </div>
                </div>
              )}
            </div>

            {/* Rare Breakthrough Pills */}
            {rewards.breakthroughPills > 0 && (
              <div className="mt-2.5 bg-gradient-to-r from-purple-950/80 to-slate-900 border border-purple-500/50 p-2.5 rounded-xl flex items-center justify-between text-xs">
                <span className="text-purple-200 font-serif font-bold flex items-center gap-1.5">
                  ✨ Cơ Duyên Nhặt Được:
                </span>
                <span className="text-purple-300 font-mono font-black">
                  +{rewards.breakthroughPills} Đan Phá Cảnh
                </span>
              </div>
            )}

            {/* Dropped items preview */}
            {rewards.droppedItems.length > 0 && (
              <div className="mt-2.5 border-t border-slate-800 pt-2.5">
                <div className="text-[10px] text-amber-300 font-serif font-bold uppercase mb-1.5">
                  🎁 Trang Bị Thám Hiểm Đoạt Được ({rewards.droppedItems.length}):
                </div>
                <div className="flex flex-wrap gap-2">
                  {rewards.droppedItems.map((item) => (
                    <div
                      key={item.id}
                      className="px-2 py-1 bg-slate-900 border border-amber-500/30 rounded-lg text-[10px] font-mono text-amber-200 flex items-center gap-1"
                    >
                      <span>⚔️</span>
                      <span>{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Seclusion Focus Direction Selector for next offline session */}
          <div className="space-y-2">
            <div className="text-xs font-serif font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Phương Hướng Bế Quan Lần Tới</span>
              <span className="text-[10px] text-slate-500 font-mono">(Tự động lưu khi chọn)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {SECLUSION_FOCUSES.map((focus) => {
                const isSelected = currentFocus === focus.id;
                return (
                  <button
                    key={focus.id}
                    onClick={() => handleSelectFocus(focus.id)}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "bg-amber-950/40 border-amber-400 shadow-md shadow-amber-500/10 text-amber-200"
                        : "bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-serif font-bold text-xs mb-1">
                        <span>{focus.icon}</span>
                        <span>{focus.name}</span>
                      </div>
                      <p className="text-[10px] font-mono line-clamp-2 leading-tight opacity-80 mb-2">
                        {focus.description}
                      </p>
                    </div>
                    <div className="space-y-0.5 border-t border-slate-800/80 pt-1.5">
                      {focus.bonuses.map((b, idx) => (
                        <div key={idx} className="text-[9px] font-mono text-amber-400/90 font-semibold">
                          &bull; {b}
                        </div>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="relative border-t border-slate-800 pt-4 mt-3 flex flex-col sm:flex-row items-center gap-3">
          <button
            disabled={claimed}
            onClick={() => handleClaimReward(false)}
            className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-serif font-bold text-xs border border-slate-700 transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Thu Nhận Tiên Lộc</span>
          </button>

          <button
            disabled={claimed}
            onClick={() => handleClaimReward(true)}
            className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:brightness-110 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 border border-amber-400 transition cursor-pointer flex items-center justify-center gap-1.5 animate-pulse"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Lĩnh Ngộ Cơ Duyên (x1.5 Linh Khí)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

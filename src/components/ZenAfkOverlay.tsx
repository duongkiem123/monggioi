/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { soundEffects } from "../utils/SoundEffects";
import { soundscapeManager } from "../utils/SoundscapeManager";
import { Sparkles, Heart, Zap, Shield, Moon, Sun, Lock, Unlock, Volume2, VolumeX } from "lucide-react";

interface ZenAfkOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  pHP: number;
  maxHP: number;
  pMP: number;
  maxMP: number;
  isAutoCombat: boolean;
  onToggleAutoCombat: () => void;
  slainCount?: number;
  sessionExpGained?: number;
  sessionGoldGained?: number;
}

export const ZenAfkOverlay: React.FC<ZenAfkOverlayProps> = ({
  isOpen,
  onClose,
  pHP,
  maxHP,
  pMP,
  maxMP,
  isAutoCombat,
  onToggleAutoCombat,
  slainCount = 0,
  sessionExpGained = 0,
  sessionGoldGained = 0,
}) => {
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [brightness, setBrightness] = useState<number>(15); // 15% dimming default
  const [isWakingUp, setIsWakingUp] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => !soundEffects.getIsEnabled());

  const handleToggleAudio = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEffects.toggle(!nextMuted);
    soundscapeManager.setMuted(nextMuted);
    if (!nextMuted) {
      soundEffects.playClick();
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setElapsedSec(0);
      return;
    }
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const formatStopwatch = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleWakeUp = () => {
    setIsWakingUp(true);
    soundEffects.playLevelUp();
    setTimeout(() => {
      setIsWakingUp(false);
      onClose();
    }, 300);
  };

  const hpPct = Math.max(0, Math.min(100, Math.round((pHP / Math.max(1, maxHP)) * 100)));
  const mpPct = Math.max(0, Math.min(100, Math.round((pMP / Math.max(1, maxMP)) * 100)));

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col justify-between p-4 sm:p-6 overflow-y-auto select-none transition-all duration-500 backdrop-blur-md tabular-nums"
      style={{
        backgroundColor: `rgba(2, 6, 23, ${1 - brightness / 100})`,
      }}
      onDoubleClick={handleWakeUp}
    >
      {/* Top Bar: AFK Status & Dimmer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-400/40 flex items-center justify-center text-xl shadow-lg shadow-amber-500/20">
            ☯️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-serif font-black text-amber-300 uppercase tracking-wider">
                CHẾ ĐỘ BẾ QUAN TIẾT KIỆM PIN
              </h2>
              <span className="px-2 py-0.2 rounded-full text-caption font-mono font-bold bg-emerald-950/90 text-emerald-300 border border-emerald-500/50">
                ECO AFK
              </span>
            </div>
            <p className="text-caption text-slate-400 font-mono">
              Auto Combat đang chạy ngầm • Giảm tải đồ họa và tiết kiệm năng lượng
            </p>
          </div>
        </div>

        {/* Dimmer slider & mute */}
        <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-1.5">
          <Moon className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="range"
            min="5"
            max="60"
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            className="w-20 accent-amber-400 cursor-pointer"
            title="Độ mờ màn hình"
          />
          <Sun className="w-3.5 h-3.5 text-amber-400" />
          <button
            onClick={handleToggleAudio}
            aria-label={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
            className="p-1 text-slate-400 hover:text-white transition cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* Center: Respiration Pulse Animation & Stopwatch */}
      <div className="flex flex-col items-center justify-center text-center my-auto z-10 space-y-4">
        {/* Breathing Circle */}
        <div className="relative w-40 h-40 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-amber-500/20 animate-ping" style={{ animationDuration: "4s" }} />
          <div className="absolute inset-3 rounded-full border-2 border-dashed border-amber-400/40 animate-spin" style={{ animationDuration: "25s" }} />
          <div className="w-24 h-24 rounded-full bg-slate-950 border-2 border-amber-400/80 flex flex-col items-center justify-center shadow-[0_0_35px_rgba(251,191,36,0.3)] animate-pulse">
            <span className="text-4xl animate-spin select-none" style={{ animationDuration: "16s" }}>☯️</span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-caption font-mono uppercase tracking-widest text-slate-400">
            THỜI GIAN NHẬP ĐỊNH BẾ QUAN
          </div>
          <div className="text-3xl sm:text-4xl font-mono font-black text-amber-300 tracking-wider">
            {formatStopwatch(elapsedSec)}
          </div>
        </div>

        {/* Live Session Yields Card */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 w-full max-w-sm grid grid-cols-3 gap-2 font-mono text-center shadow-xl">
          <div className="bg-slate-900/90 p-2 rounded-xl border border-slate-800">
            <div className="text-caption text-slate-400 uppercase">Yêu Quái Đã Trảm</div>
            <div className="text-sm font-black text-rose-300 mt-0.5">+{slainCount}</div>
          </div>
          <div className="bg-slate-900/90 p-2 rounded-xl border border-slate-800">
            <div className="text-caption text-slate-400 uppercase">Tu Vi (EXP)</div>
            <div className="text-sm font-black text-emerald-300 mt-0.5">+{sessionExpGained.toLocaleString()}</div>
          </div>
          <div className="bg-slate-900/90 p-2 rounded-xl border border-slate-800">
            <div className="text-caption text-slate-400 uppercase">Vàng Tích Lũy</div>
            <div className="text-sm font-black text-amber-300 mt-0.5">+{sessionGoldGained.toLocaleString()}</div>
          </div>
        </div>

        {/* Vital HP / MP Status */}
        <div className="w-full max-w-sm space-y-2">
          <div>
            <div className="flex justify-between text-caption font-mono text-slate-300 mb-0.5">
              <span className="flex items-center gap-1 text-rose-400 font-bold">
                <Heart className="w-3 h-3" /> KHÍ HUYẾT (HP)
              </span>
              <span className="font-bold">{pHP} / {maxHP} ({hpPct}%)</span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-rose-950">
              <div
                className="h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-300"
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-caption font-mono text-slate-300 mb-0.5">
              <span className="flex items-center gap-1 text-cyan-400 font-bold">
                <Zap className="w-3 h-3" /> LINH LỰC (MP)
              </span>
              <span className="font-bold">{pMP} / {maxMP} ({mpPct}%)</span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-cyan-950">
              <div
                className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-300"
                style={{ width: `${mpPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Wake Up Action & Unlock Button */}
      <div className="flex flex-col items-center gap-2 z-10">
        <button
          onClick={handleWakeUp}
          className="px-8 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:brightness-110 text-slate-950 font-serif font-black text-xs uppercase tracking-widest transition shadow-2xl shadow-amber-500/30 flex items-center gap-2 active:scale-95 cursor-pointer"
        >
          <Unlock className="w-4 h-4" /> THỨC TỈNH XUẤT QUAN
        </button>
        <span className="text-caption font-mono text-slate-500">
          (Nhấp đúp chuột hoặc chạm 2 lần vào màn hình để xuất quan)
        </span>
      </div>
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { danDienSystem, DANDIEN_LEVELS } from "../models/DanDienSystem";
import { meridianSystem } from "../models/MeridianSystem";
import { Zap, Sparkles, Flame, RefreshCw, Award, HeartHandshake } from "lucide-react";
import { TermTooltip } from "./ui/TermTooltip";

interface DanDienScreenProps {
  onAddMessage?: (msg: string) => void;
}

export default function DanDienScreen({ onAddMessage }: DanDienScreenProps) {
  const [, setTick] = useState<number>(0);
  const [isMeditating, setIsMeditating] = useState<boolean>(false);
  const [auraPulse, setAuraPulse] = useState<number>(1);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = danDienSystem.subscribe(() => setTick((t) => t + 1));
    return () => unsub();
  }, []);

  // Meditation timer ticker
  useEffect(() => {
    let timer: any;
    if (isMeditating) {
      timer = setInterval(() => {
        if (meridianSystem.zhenQi >= 5) {
          meridianSystem.zhenQi -= 5;
          const { leveledUp, newLevel } = danDienSystem.addProgress(15);
          setAuraPulse((p) => (p === 1 ? 1.15 : 1));

          if (leveledUp) {
            const msg = `🎉 ĐAN ĐIỀN ĐỘT PHÁ! Đạt cấp ${newLevel} (${DANDIEN_LEVELS[newLevel - 1].title})!`;
            setStatusMsg(msg);
            if (onAddMessage) onAddMessage(msg);
          }
        } else {
          setIsMeditating(false);
          setStatusMsg("❌ Không đủ Chân Khí để tiếp tục ngồi thiền!");
        }
      }, 500);
    }
    return () => clearInterval(timer);
  }, [isMeditating, onAddMessage]);

  const curInfo = danDienSystem.getCurrentLevelInfo();
  const reqProg = curInfo.reqProgress;
  const curProg = danDienSystem.progress;
  const pct = Math.min(100, Math.round((curProg / reqProg) * 100));

  const handleUsePill = (amount: number, pillName: string) => {
    const { leveledUp, newLevel } = danDienSystem.addProgress(amount);
    const msg = `✨ Đã dùng ${pillName}: +${amount} Tiến Trình Đan Điền!`;
    setStatusMsg(msg);
    if (onAddMessage) onAddMessage(msg);

    if (leveledUp) {
      const breakMsg = `🎉 ĐAN ĐIỀN ĐỘT PHÁ! Đạt cấp ${newLevel} (${DANDIEN_LEVELS[newLevel - 1].title})!`;
      setStatusMsg(breakMsg);
      if (onAddMessage) onAddMessage(breakMsg);
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-4 sm:p-6 shadow-2xl max-w-4xl mx-auto flex flex-col gap-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-sky-500/10 border border-sky-500/30 rounded-2xl text-sky-400">
            <Zap className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-sky-300 tracking-wide flex items-center gap-2 flex-wrap">
              <span>ĐAN ĐIỀN KHÍ HẢI TU LUYỆN</span>
              <TermTooltip termId="dan_dien" />
            </h2>
            <p className="text-xs text-slate-400">
              Càng mở rộng Đan Điền, Dung Lượng Nội Lực MP tối đa & Tốc Độ Hồi MP càng gia tăng mạnh mẽ!
            </p>
          </div>
        </div>

        {/* Level Badge */}
        <div className="bg-slate-900 border border-sky-500/40 px-4 py-2 rounded-xl text-center">
          <div className="text-caption text-slate-400 font-mono">Cấp Đan Điền</div>
          <div className="text-lg font-black text-sky-300 font-mono">
            Level {danDienSystem.level} / 10
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 bg-slate-900 border border-sky-500/30 rounded-xl text-xs text-sky-300 font-mono">
          {statusMsg}
        </div>
      )}

      {/* Main Dantian Orb & Cultivation Visual Area */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center gap-5 relative overflow-hidden">
        {/* Animated Background Aura Ring */}
        <div
          className="w-40 h-40 rounded-full bg-gradient-to-tr from-sky-500/30 via-indigo-500/30 to-purple-500/30 blur-xl absolute transition-all duration-300"
          style={{ transform: `scale(${auraPulse})` }}
        ></div>

        {/* Center Dantian Orb */}
        <div className="relative z-10 w-28 h-28 rounded-full bg-slate-950 border-2 border-sky-400/60 flex flex-col items-center justify-center shadow-2xl p-2 text-center ring-4 ring-sky-500/20">
          <Zap className="w-8 h-8 text-sky-300 animate-pulse" />
          <div className="text-caption font-mono text-sky-200 font-bold mt-1">{curInfo.title}</div>
        </div>

        {/* Stats Granted */}
        <div className="relative z-10 grid grid-cols-2 gap-4 w-full max-w-md font-mono text-xs">
          <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 text-center">
            <div className="text-slate-400 text-caption">Thưởng Nội Lực MP</div>
            <div className="text-sky-300 font-bold text-sm mt-0.5">+{curInfo.maxMpBonus} MP Max</div>
          </div>
          <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 text-center">
            <div className="text-slate-400 text-caption">Tốc Độ Hồi MP / Giây</div>
            <div className="text-emerald-400 font-bold text-sm mt-0.5">+{curInfo.mpRegenPerSec} MP/giây</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative z-10 w-full max-w-lg space-y-1.5 font-mono text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Tiến Trình Đan Điền:</span>
            <span className="text-sky-300 font-bold">
              {curProg.toLocaleString()} / {reqProg.toLocaleString()} ({pct}%)
            </span>
          </div>
          <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-sky-500 via-indigo-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            ></div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 w-full max-w-md">
          <button
            onClick={() => setIsMeditating(!isMeditating)}
            className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg ${
              isMeditating
                ? "bg-rose-500 hover:bg-rose-600 text-white"
                : "bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-slate-950 font-black"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            {isMeditating ? "Dừng Ngồi Thiền" : "Ngồi Thiền Vận Công (-5 Chân Khí/0.5s)"}
          </button>

          <button
            onClick={() => handleUsePill(100, "Bổ Nội Đan")}
            className="px-3.5 py-3 bg-slate-950 hover:bg-slate-800 border border-sky-500/40 text-sky-300 text-xs font-bold rounded-xl transition"
          >
            💊 Dùng Bổ Nội Đan (+100)
          </button>
        </div>
      </div>
    </div>
  );
}

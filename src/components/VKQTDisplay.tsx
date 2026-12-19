/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import {
  Swords,
  Sparkles,
  Zap,
  RotateCcw,
  Shield,
  Layers,
  ChevronRight,
  Flame,
  Award,
  Crosshair,
  ExternalLink,
} from "lucide-react";
import {
  Tier,
  TIER_COLORS,
  TIER_ROT_SPEED,
  TIER_SIZE_MULT,
  getTier,
  getSkillStats,
  SkillStats,
} from "../core/skills/kiem-tong/VanKiemQuyTongTypes";
import {
  MasteryData,
  addMasteryHit,
  masteryCost,
  totalCumulativeCost,
} from "../core/skills/kiem-tong/MasterySystem";
import { soundEffects } from "../utils/SoundEffects";

export interface VKQTDisplayProps {
  /** Optional external mastery data. If omitted, uses local storage / internal state */
  mastery?: MasteryData;
  /** Callback fired when mastery data changes */
  onMasteryChange?: (next: MasteryData) => void;
  /** Callback fired when user clicks to open the full Van Kiem Quy Tong screen / arena */
  onOpenScreen?: () => void;
  /** Whether to show in compact HUD / bar mode */
  compact?: boolean;
  /** Additional custom class names */
  className?: string;
  /** Show interactive hit simulator buttons (default: true) */
  showTestControls?: boolean;
}

const STORAGE_KEY = "tutien_vkqt_mastery_state";

export function VKQTDisplay({
  mastery: controlledMastery,
  onMasteryChange,
  onOpenScreen,
  compact = false,
  className = "",
  showTestControls = true,
}: VKQTDisplayProps) {
  // Local state if not controlled
  const [localMastery, setLocalMastery] = useState<MasteryData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.level === "number") {
          return {
            level: Math.max(1, Math.min(20, parsed.level)),
            points: Math.max(0, Number(parsed.points) || 0),
            totalHits: Math.max(0, Number(parsed.totalHits) || 0),
          };
        }
      }
    } catch {
      // fallback
    }
    return { level: 1, points: 0, totalHits: 0 };
  });

  const currentMastery = controlledMastery || localMastery;

  const updateMastery = (next: MasteryData) => {
    if (!controlledMastery) {
      setLocalMastery(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
    if (onMasteryChange) {
      onMasteryChange(next);
    }
  };

  const activeTier: Tier = getTier(currentMastery.level);
  const tierConfig = TIER_COLORS[activeTier];
  const skillStats: SkillStats = useMemo(
    () => getSkillStats(currentMastery.level),
    [currentMastery.level]
  );

  const isMaxLevel = currentMastery.level >= 20;
  const currentLevelCost = masteryCost(currentMastery.level);
  const progressPercent = isMaxLevel
    ? 100
    : Math.min(100, Math.max(0, (currentMastery.points / currentLevelCost) * 100));

  // Max total hits to reach level 20 is ~2,090
  const maxCumulativeHits = 2090;
  const totalProgressPercent = Math.min(
    100,
    Math.round((currentMastery.totalHits / maxCumulativeHits) * 100)
  );

  const handleSimulateHits = (hits: number) => {
    soundEffects.playSlash();
    const prevLevel = currentMastery.level;
    const next = addMasteryHit(currentMastery, false, hits);
    if (next.level > prevLevel) {
      soundEffects.playBreakthrough();
    }
    updateMastery(next);
  };

  const handleMaxMastery = () => {
    soundEffects.playBreakthrough();
    updateMastery({
      level: 20,
      points: 0,
      totalHits: maxCumulativeHits,
    });
  };

  const handleResetMastery = () => {
    soundEffects.playClick();
    updateMastery({
      level: 1,
      points: 0,
      totalHits: 0,
    });
  };

  // ================= COMPACT MODE =================
  if (compact) {
    return (
      <div
        className={`bg-slate-950/90 border border-slate-800 rounded-xl p-2.5 shadow-lg backdrop-blur select-none flex flex-col gap-2 tabular-nums ${className}`}
        style={{ borderColor: `${tierConfig.main}55` }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shadow"
              style={{
                backgroundColor: `${tierConfig.main}20`,
                border: `1px solid ${tierConfig.main}80`,
                color: tierConfig.main,
              }}
            >
              <Swords className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-serif font-black tracking-wide text-white">
                  VẠN KIẾM QUY TÔNG
                </span>
                <span
                  className="text-caption font-mono px-1.5 py-0.2 rounded font-bold"
                  style={{
                    backgroundColor: `${tierConfig.main}25`,
                    color: tierConfig.main,
                    border: `1px solid ${tierConfig.main}60`,
                  }}
                >
                  TẦNG {activeTier}
                </span>
              </div>
              <div className="text-caption font-mono text-slate-400">
                Cấp {currentMastery.level}/20 &bull; {skillStats.swords} Kiếm &bull;{" "}
                {(skillStats.dmgPerSword * 100).toFixed(0)}% ST
              </div>
            </div>
          </div>

          {onOpenScreen && (
            <button
              onClick={() => {
                soundEffects.playClick();
                onOpenScreen();
              }}
              className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-caption font-mono font-bold text-slate-300 hover:text-white border border-slate-700 flex items-center gap-1 transition"
            >
              <span>Xem Chi Tiết</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Progress bar */}
        <div className="w-full">
          <div className="flex justify-between items-center text-caption font-mono text-slate-400 mb-1">
            <span>
              {isMaxLevel ? (
                <strong style={{ color: tierConfig.main }}>ĐẠT CẤP ĐỘ TỐI ĐA</strong>
              ) : (
                <>
                  Tiến độ:{" "}
                  <strong className="text-white">
                    {currentMastery.points} / {currentLevelCost} điểm
                  </strong>
                </>
              )}
            </span>
            <span className="font-bold" style={{ color: tierConfig.main }}>
              {isMaxLevel ? "100%" : `${progressPercent.toFixed(1)}%`}
            </span>
          </div>

          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800 relative">
            <div
              className="h-full transition-all duration-300 rounded-full relative overflow-hidden"
              style={{
                width: `${progressPercent}%`,
                background: `linear-gradient(90deg, ${tierConfig.sub}, ${tierConfig.main})`,
                boxShadow: `0 0 10px ${tierConfig.glow}`,
              }}
            >
              <div className="absolute inset-0 bg-white/15 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= EXPANDED FULL CARD MODE =================
  return (
    <div
      className={`bg-slate-950/95 border rounded-2xl p-4 md:p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-slate-200 tabular-nums ${className}`}
      style={{
        borderColor: `${tierConfig.main}60`,
        boxShadow: `0 0 35px ${tierConfig.glow}`,
      }}
    >
      {/* Background glow radial */}
      <div
        className="absolute -top-24 -right-24 w-64 h-64 rounded-full pointer-events-none blur-3xl opacity-20"
        style={{ backgroundColor: tierConfig.main }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3 mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center font-bold shadow-lg shrink-0 relative overflow-hidden"
            style={{
              backgroundColor: `${tierConfig.main}18`,
              border: `1.5px solid ${tierConfig.main}90`,
              color: tierConfig.main,
            }}
          >
            <Swords className="w-6 h-6" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base md:text-lg font-serif font-black tracking-wide text-white uppercase flex items-center gap-1.5">
                VẠN KIẾM QUY TÔNG
              </h3>
              <span
                className="text-xs font-mono font-bold px-2 py-0.5 rounded-full uppercase"
                style={{
                  backgroundColor: `${tierConfig.main}20`,
                  color: tierConfig.main,
                  border: `1px solid ${tierConfig.main}70`,
                }}
              >
                Tier {activeTier} &bull; {tierConfig.name}
              </span>
              <span className="text-caption font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 font-bold">
                Level 100 Ultimate Bí Tịch
              </span>
            </div>

            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Hoa Sơn &bull; Hệ Thổ &bull; {tierConfig.title} (Loaded Attack: Channel &rarr; Orbit &rarr; Launch)
            </p>
          </div>
        </div>

        {onOpenScreen && (
          <button
            onClick={() => {
              soundEffects.playClick();
              onOpenScreen();
            }}
            className="w-full sm:w-auto px-4 py-2 rounded-xl font-serif font-bold text-xs flex items-center justify-center gap-2 text-slate-950 transition hover:brightness-110 active:scale-95 shadow-lg shrink-0 cursor-pointer"
            style={{
              background: `linear-gradient(135deg, ${tierConfig.main}, ${tierConfig.sub})`,
            }}
          >
            <ExternalLink className="w-4 h-4" />
            <span>Mở Đấu Trường Vạn Kiếm</span>
          </button>
        )}
      </div>

      {/* Mastery Level & Main Progress Bar */}
      <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3.5 mb-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-serif font-bold text-slate-300">
              Đẳng Cấp Ma Luyện (Mastery Level):
            </span>
            <span
              className="text-base font-mono font-black px-2 py-0.5 rounded shadow"
              style={{
                backgroundColor: `${tierConfig.main}25`,
                color: tierConfig.main,
                border: `1px solid ${tierConfig.main}70`,
              }}
            >
              CẤP {currentMastery.level} / 20
            </span>
          </div>

          <div className="text-xs font-mono text-slate-400">
            Tổng số Hit đã tích lũy:{" "}
            <strong className="text-amber-300">{currentMastery.totalHits.toLocaleString()}</strong> /{" "}
            {maxCumulativeHits.toLocaleString()} hits
          </div>
        </div>

        {/* Level Progress Bar */}
        <div>
          <div className="flex justify-between items-center text-xs font-mono text-slate-400 mb-1.5">
            <span>
              {isMaxLevel ? (
                <span className="font-bold" style={{ color: tierConfig.main }}>
                  🎉 ĐÃ ĐẠT CẤP ĐỘ VIÊN MÃN (MAX 20)
                </span>
              ) : (
                <>
                  Tiến độ thăng cấp:{" "}
                  <strong className="text-white">
                    {currentMastery.points} / {currentLevelCost} điểm
                  </strong>{" "}
                  <span className="text-slate-500">
                    (+1 điểm mỗi đòn đánh/skill khác trúng)
                  </span>
                </>
              )}
            </span>
            <span className="font-bold text-sm" style={{ color: tierConfig.main }}>
              {isMaxLevel ? "100%" : `${progressPercent.toFixed(1)}%`}
            </span>
          </div>

          <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 relative p-0.5">
            <div
              className="h-full rounded-full transition-all duration-300 relative overflow-hidden"
              style={{
                width: `${progressPercent}%`,
                background: `linear-gradient(90deg, ${tierConfig.sub}, ${tierConfig.main})`,
                boxShadow: `0 0 12px ${tierConfig.glow}`,
              }}
            >
              <div className="absolute inset-0 bg-white/15 pointer-events-none" />
            </div>

            {/* Tier threshold markers */}
            <div className="absolute inset-0 pointer-events-none flex justify-between px-1 items-center">
              {[25, 50, 75].map((pct) => (
                <div
                  key={pct}
                  className="w-0.5 h-full bg-slate-700/60"
                  style={{ left: `${pct}%`, position: "absolute" }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Total Hits Global Progress Bar */}
        <div>
          <div className="flex justify-between items-center text-caption font-mono text-slate-400 mb-1">
            <span>Tiến độ tổng thể 20 Cấp ({currentMastery.totalHits} / 2,090 hits):</span>
            <span className="text-amber-400 font-bold">{totalProgressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-amber-400 to-rose-500 rounded-full transition-all duration-300"
              style={{ width: `${totalProgressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Dynamic Skill Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4 text-xs font-mono">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-2.5 text-center">
          <div className="text-slate-400 text-caption mb-1">Số Kiếm Bay Quanh</div>
          <div className="text-base font-black text-amber-300">{skillStats.swords} Kiếm</div>
          <div className="text-caption text-slate-500 mt-0.5">Niệm chú sinh kiếm</div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-2.5 text-center">
          <div className="text-slate-400 text-caption mb-1">Sát Thương / Kiếm</div>
          <div className="text-base font-black text-rose-400">
            {(skillStats.dmgPerSword * 100).toFixed(1)}% ATK
          </div>
          <div className="text-caption text-slate-500 mt-0.5">Dồn sát thương burst</div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-2.5 text-center">
          <div className="text-slate-400 text-caption mb-1">Thời Gian Hồi Chiêu</div>
          <div className="text-base font-black text-sky-400">
            {skillStats.cooldown.toFixed(1)} giây
          </div>
          <div className="text-caption text-slate-500 mt-0.5">Giảm dần theo cấp</div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-2.5 text-center">
          <div className="text-slate-400 text-caption mb-1">Bán Kính Kiếm Trận</div>
          <div className="text-base font-black text-emerald-400">
            {skillStats.radius.toFixed(0)} px
          </div>
          <div className="text-caption text-slate-500 mt-0.5">
            Xoay {TIER_ROT_SPEED[activeTier]}°/s ({TIER_SIZE_MULT[activeTier]}x)
          </div>
        </div>
      </div>

      {/* 4 Tiers Roadmap Visualizer */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-3 mb-4">
        <div className="text-xs font-serif font-bold text-slate-300 mb-2 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-amber-400" />
          <span>4 Giai Đoạn Thức Tỉnh Kiếm Khí (4 Tiers)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {[1, 2, 3, 4].map((t) => {
            const conf = TIER_COLORS[t as Tier];
            const isActive = activeTier === t;
            const isUnlocked = activeTier >= t;

            return (
              <div
                key={t}
                className={`p-2 rounded-lg border text-center transition ${
                  isActive
                    ? "bg-slate-800/90 shadow"
                    : isUnlocked
                    ? "bg-slate-950/60 opacity-80"
                    : "bg-slate-950/30 opacity-40 border-slate-800"
                }`}
                style={{
                  borderColor: isActive ? conf.main : `${conf.main}40`,
                }}
              >
                <div
                  className="font-serif font-bold text-caption uppercase truncate"
                  style={{ color: conf.main }}
                >
                  {t === 1 && "T1: Lam Nhạt"}
                  {t === 2 && "T2: Lục Bảo"}
                  {t === 3 && "T3: Vàng Kim"}
                  {t === 4 && "T4: Chu Sa"}
                </div>
                <div className="text-caption text-slate-400 font-mono mt-0.5">
                  {t === 1 && "Cấp 1–4"}
                  {t === 2 && "Cấp 5–9"}
                  {t === 3 && "Cấp 10–14"}
                  {t === 4 && "Cấp 15–20"}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Test & Simulation Controls */}
      {showTestControls && (
        <div className="border-t border-slate-800/80 pt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-caption font-mono text-slate-400 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Thao tác thử nghiệm tích lũy:</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => handleSimulateHits(1)}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono font-bold text-slate-200 border border-slate-700 transition cursor-pointer active:scale-95"
            >
              +1 Hit
            </button>
            <button
              onClick={() => handleSimulateHits(10)}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono font-bold text-slate-200 border border-slate-700 transition cursor-pointer active:scale-95"
            >
              +10 Hits
            </button>
            <button
              onClick={() => handleSimulateHits(50)}
              className="px-2.5 py-1 rounded bg-amber-900/40 hover:bg-amber-800/60 text-xs font-mono font-bold text-amber-300 border border-amber-600/40 transition cursor-pointer active:scale-95"
            >
              +50 Hits
            </button>
            <button
              onClick={handleMaxMastery}
              className="px-2.5 py-1 rounded bg-rose-900/50 hover:bg-rose-800/60 text-xs font-mono font-bold text-rose-300 border border-rose-500/40 transition cursor-pointer active:scale-95"
            >
              Max Cấp 20
            </button>
            <button
              onClick={handleResetMastery}
              className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition cursor-pointer active:scale-95"
              title="Đặt lại Cấp 1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default VKQTDisplay;

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from "recharts";
import { ElementType } from "../types";
import { playerProfileManager } from "../utils/playerProfile";
import { Sparkles, Shield, Flame, Swords, Zap, Info } from "lucide-react";

interface ElementalMasteryChartProps {
  customElementPoints?: Record<ElementType, number>;
  activeElement?: ElementType;
}

const ELEMENT_CONFIG: Record<
  ElementType,
  {
    name: string;
    fullName: string;
    icon: string;
    color: string;
    fillColor: string;
    textColor: string;
    borderColor: string;
    bgBadge: string;
    statFocus: string;
    counters: string;
    counteredBy: string;
    generates: string;
  }
> = {
  [ElementType.KIM]: {
    name: "Kim",
    fullName: "Kim (Kiếm Ý / Sát Khí)",
    icon: "🗡️",
    color: "#f59e0b",
    fillColor: "rgba(245, 158, 11, 0.45)",
    textColor: "text-amber-400",
    borderColor: "border-amber-500/40",
    bgBadge: "bg-amber-950/60 text-amber-300",
    statFocus: "+Bạo Kích (CRIT) & Sát Thương Kim",
    counters: "Khắc chế Mộc (+35% DMG)",
    counteredBy: "Bị Hỏa khắc chế",
    generates: "Sinh Thủy (Tăng công Thủy)",
  },
  [ElementType.MOC]: {
    name: "Mộc",
    fullName: "Mộc (Sinh Mệnh / Độc Tố)",
    icon: "🌿",
    color: "#10b981",
    fillColor: "rgba(16, 185, 129, 0.45)",
    textColor: "text-emerald-400",
    borderColor: "border-emerald-500/40",
    bgBadge: "bg-emerald-950/60 text-emerald-300",
    statFocus: "+Khí Huyết (HP) & Hồi Máu / Độc",
    counters: "Khắc chế Thổ (+35% DMG)",
    counteredBy: "Bị Kim khắc chế",
    generates: "Sinh Hỏa (Tăng bạo Hỏa)",
  },
  [ElementType.THUY]: {
    name: "Thủy",
    fullName: "Thủy (Hàn Băng / Linh Lực)",
    icon: "💧",
    color: "#06b6d4",
    fillColor: "rgba(6, 182, 212, 0.45)",
    textColor: "text-cyan-400",
    borderColor: "border-cyan-500/40",
    bgBadge: "bg-cyan-950/60 text-cyan-300",
    statFocus: "+Nội Lực (MP) & Khống Chế Hàn Băng",
    counters: "Khắc chế Hỏa (+35% DMG)",
    counteredBy: "Bị Thổ khắc chế",
    generates: "Sinh Mộc (Tăng phục hồi Mộc)",
  },
  [ElementType.HOA]: {
    name: "Hỏa",
    fullName: "Hỏa (Liệt Diễm / Bộc Phá)",
    icon: "🔥",
    color: "#f43f5e",
    fillColor: "rgba(244, 63, 94, 0.45)",
    textColor: "text-rose-400",
    borderColor: "border-rose-500/40",
    bgBadge: "bg-rose-950/60 text-rose-300",
    statFocus: "+Công Kích (ATK) & Bỏng Rát DoT",
    counters: "Khắc chế Kim (+35% DMG)",
    counteredBy: "Bị Thủy khắc chế",
    generates: "Sinh Thổ (Tăng hộ giáp Thổ)",
  },
  [ElementType.THO]: {
    name: "Thổ",
    fullName: "Thổ (Kiên Nham / Hộ Thể)",
    icon: "⛰️",
    color: "#d97706",
    fillColor: "rgba(217, 119, 6, 0.45)",
    textColor: "text-orange-400",
    borderColor: "border-orange-500/40",
    bgBadge: "bg-orange-950/60 text-orange-300",
    statFocus: "+Phòng Ngự (DEF) & Miễn Choáng",
    counters: "Khắc chế Thủy (+35% DMG)",
    counteredBy: "Bị Mộc khắc chế",
    generates: "Sinh Kim (Tăng xuyên giáp Kim)",
  },
};

export const ElementalMasteryChart: React.FC<ElementalMasteryChartProps> = ({
  customElementPoints,
  activeElement,
}) => {
  const profile = playerProfileManager.getData();
  const profilePoints = profile.elementPoints || {
    [ElementType.KIM]: 0,
    [ElementType.MOC]: 0,
    [ElementType.THUY]: 0,
    [ElementType.HOA]: 0,
    [ElementType.THO]: 0,
  };

  const points = customElementPoints || profilePoints;

  // Make sure each element has at least a visual baseline (e.g. 15 base + actual gear points)
  const chartData = useMemo(() => {
    const elements: ElementType[] = [
      ElementType.KIM,
      ElementType.MOC,
      ElementType.THUY,
      ElementType.HOA,
      ElementType.THO,
    ];

    return elements.map((el) => {
      const cfg = ELEMENT_CONFIG[el];
      const actualVal = points[el] || 0;
      // Add a modest base floor so radar looks balanced even for new players
      const displayVal = Math.max(10, actualVal);

      return {
        subject: `${cfg.icon} ${cfg.name}`,
        elementKey: el,
        fullName: cfg.fullName,
        actualPoints: actualVal,
        score: displayVal,
        color: cfg.color,
      };
    });
  }, [points]);

  const maxPoints = Math.max(50, ...chartData.map((d) => d.actualPoints), 40);

  // Identify dominant element
  const dominant = useMemo(() => {
    let best = chartData[0];
    for (const item of chartData) {
      if (item.actualPoints > best.actualPoints) {
        best = item;
      }
    }
    return best;
  }, [chartData]);

  const totalPoints = Object.values(points).reduce((sum: number, v: number) => sum + (v || 0), 0);

  const dominantCfg = ELEMENT_CONFIG[dominant.elementKey];

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-amber-500/30 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif font-black text-amber-300 text-sm sm:text-base uppercase tracking-wide flex items-center gap-2">
              Biểu Đồ Tinh Thông Ngũ Hành (Elemental Radar)
            </h3>
            <p className="text-xs text-slate-400 font-serif">
              Phân bổ 5 nguồn linh lực Kim - Mộc - Thủy - Hỏa - Thổ từ Linh Căn & Trang Bị.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-caption font-mono text-slate-400">Tổng Điểm:</span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono font-bold text-xs border border-amber-500/40">
            {totalPoints} Điểm
          </span>
        </div>
      </div>

      {/* Main Grid: Radar Chart + Elemental Breakdown Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Left: Recharts Radar Spider Chart */}
        <div className="md:col-span-6 w-full h-[260px] sm:h-[280px] relative flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
              <PolarGrid stroke="#334155" strokeDasharray="3 3" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: "#cbd5e1", fontSize: 11, fontFamily: "serif", fontWeight: 700 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, maxPoints]}
                tick={{ fill: "#64748b", fontSize: 9 }}
                stroke="#334155"
              />
              <Radar
                name="Linh Lực"
                dataKey="score"
                stroke="#f59e0b"
                fill="#f59e0b"
                fillOpacity={0.4}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    const cfg = ELEMENT_CONFIG[data.elementKey as ElementType];
                    return (
                      <div className="bg-slate-950/95 border border-amber-500/50 p-2.5 rounded-xl shadow-2xl text-xs font-mono text-slate-200 min-w-[170px] space-y-1">
                        <div className="font-serif font-bold text-amber-300 text-sm flex items-center gap-1">
                          <span>{cfg.icon}</span>
                          <span>Hệ {cfg.name}</span>
                        </div>
                        <div className="text-emerald-400 font-black">
                          {data.actualPoints} Điểm Ngũ Hành
                        </div>
                        <div className="text-caption text-slate-400 border-t border-slate-800 pt-1">
                          {cfg.statFocus}
                        </div>
                        <div className="text-caption text-amber-400">
                          {cfg.counters}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Right: 5 Element Status Breakdown Cards */}
        <div className="md:col-span-6 space-y-2">
          {/* Dominant Resonance Highlight */}
          <div className="bg-slate-900/90 border border-amber-500/40 rounded-xl p-3 flex items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="text-2xl">{dominantCfg.icon}</div>
              <div>
                <span className="text-caption font-serif text-slate-400 block uppercase">
                  Ngũ Hành Chủ Đạo (Dominant)
                </span>
                <span className="text-sm font-serif font-black text-amber-300">
                  Hệ {dominantCfg.name} ({dominant.actualPoints} Điểm)
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className={`text-caption px-2 py-0.5 rounded border font-bold ${dominantCfg.bgBadge} ${dominantCfg.borderColor}`}>
                {dominantCfg.counters}
              </span>
            </div>
          </div>

          {/* 5 Elements Quick Indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {chartData.map((item) => {
              const cfg = ELEMENT_CONFIG[item.elementKey];
              const pct = maxPoints > 0 ? Math.min(100, Math.round((item.actualPoints / maxPoints) * 100)) : 0;
              const hasHiddenLine2 = item.actualPoints >= 20;
              const hasHiddenLine4 = item.actualPoints >= 30;

              return (
                <div
                  key={item.elementKey}
                  className="bg-slate-950/80 p-2 rounded-xl border border-slate-800/80 hover:border-slate-700 flex flex-col justify-between gap-1.5 transition"
                >
                  <div className="flex items-center justify-between text-xs font-serif">
                    <div className="flex items-center gap-1.5 font-bold text-slate-200">
                      <span>{cfg.icon}</span>
                      <span>{cfg.name}</span>
                    </div>
                    <span className={`font-mono font-black ${cfg.textColor}`}>
                      {item.actualPoints}đ
                    </span>
                  </div>

                  {/* Progress Line */}
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(8, pct)}%`,
                        backgroundColor: cfg.color,
                      }}
                    />
                  </div>

                  {/* Hidden Line Trigger Status */}
                  <div className="flex items-center justify-between text-caption font-mono text-slate-400 pt-0.5">
                    <span className={hasHiddenLine2 ? "text-emerald-400 font-bold" : "text-slate-600"}>
                      Dòng 2: 20đ {hasHiddenLine2 ? "✓" : "✗"}
                    </span>
                    <span className={hasHiddenLine4 ? "text-emerald-400 font-bold" : "text-slate-600"}>
                      Dòng 4: 30đ {hasHiddenLine4 ? "✓" : "✗"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

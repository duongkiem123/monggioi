/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import { PlayerStats, ElementType, Item, LinhCanConfig } from "../types";
import { soundEffects } from "../utils/SoundEffects";
import {
  Target,
  Zap,
  Flame,
  Shield,
  Activity,
  Award,
  RotateCcw,
  Play,
  Square,
  Sparkles,
  TrendingUp,
  Clock,
  Swords,
  Layers,
  BarChart3,
  Heart,
  ChevronRight,
  RefreshCw
} from "lucide-react";
import { calculateElementalResonance } from "../utils/ElementalResonance";
import { getPetSynergy } from "../utils/petSynergy";
import { SPIRIT_PETS } from "../utils/gameData";

interface TrainingDummyScreenProps {
  playerStats: PlayerStats;
  currentLinhCan: LinhCanConfig;
  equippedItems?: Item[];
  onSwitchElement?: (element: ElementType) => void;
}

interface DummyTarget {
  id: string;
  name: string;
  icon: string;
  desc: string;
  defense: number;
  elementResist: number; // percentage reduction (0 - 100)
  tierLabel: string;
}

const DUMMY_TARGETS: DummyTarget[] = [
  {
    id: "RAW",
    name: "Mộc Nhân Cơ Bản (0 Giáp)",
    icon: "🪵",
    desc: "Mộc nhân gỗ mềm không giáp, đo lường toàn bộ sát thương lý thuyết gốc.",
    defense: 0,
    elementResist: 0,
    tierLabel: "Luyện Khí",
  },
  {
    id: "BRONZE",
    name: "Thanh Đồng Cổ Khôi",
    icon: "🛡️",
    desc: "Mộc nhân giáp đồng mô phỏng quái tinh anh bí cảnh thông thường.",
    defense: 120,
    elementResist: 10,
    tierLabel: "Trúc Cơ",
  },
  {
    id: "IRON",
    name: "Huyền Thiết Ma Khôi",
    icon: "⚔️",
    desc: "Khôi giáp huyền thiết kiên cố mô phỏng Yêu Vương hoặc Boss phụ bản.",
    defense: 450,
    elementResist: 25,
    tierLabel: "Kim Đan",
  },
  {
    id: "MYTHIC",
    name: "Thần Thạch Bất Hoại Khôi",
    icon: "🗿",
    desc: "Vật liệu Thần Thạch Thái Cổ mô phỏng Boss Thần Thú hoặc Thiên Kiếp Cực Hạn.",
    defense: 1200,
    elementResist: 45,
    tierLabel: "Hóa Thần",
  },
];

interface HitLogItem {
  id: string;
  timestamp: string;
  damage: number;
  isCrit: boolean;
  type: "BASIC" | "SKILL_1" | "SKILL_2" | "SKILL_3" | "ULTIMATE";
  typeName: string;
  color: string;
}

export const TrainingDummyScreen: React.FC<TrainingDummyScreenProps> = ({
  playerStats,
  currentLinhCan,
  equippedItems = [],
  onSwitchElement,
}) => {
  const [selectedTarget, setSelectedTarget] = useState<DummyTarget>(DUMMY_TARGETS[0]);
  const [durationPreset, setDurationPreset] = useState<number>(30); // 10, 30, 60, 0 = infinite
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isAutoAttacking, setIsAutoAttacking] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Cumulative Metrics
  const [totalDamage, setTotalDamage] = useState<number>(0);
  const [totalHits, setTotalHits] = useState<number>(0);
  const [critHits, setCritHits] = useState<number>(0);
  const [peakDamage, setPeakDamage] = useState<number>(0);

  // Damage categories breakdown
  const [physicalDamage, setPhysicalDamage] = useState<number>(0);
  const [elementalDamage, setElementalDamage] = useState<number>(0);
  const [skillDamage, setSkillDamage] = useState<number>(0);
  const [petDamage, setPetDamage] = useState<number>(0);

  // Recent Hit Logs
  const [hitLogs, setHitLogs] = useState<HitLogItem[]>([]);
  const [dummyHurtAnim, setDummyHurtAnim] = useState<boolean>(false);
  const [isHeavyShake, setIsHeavyShake] = useState<boolean>(false);
  const [floatingDamageNumbers, setFloatingDamageNumbers] = useState<Array<{ id: number; damage: number; isCrit: boolean; x: number; y: number; color: string }>>([]);

  // Active Linh Can testing override
  const [overrideElement, setOverrideElement] = useState<ElementType>(currentLinhCan.element);

  // Equipment & Resonance computed stats
  const itemAtk = equippedItems.reduce((acc, it) => acc + it.atk + it.level * Math.round(it.atk * 0.15), 0);
  const itemCrit = equippedItems.reduce((acc, it) => acc + it.crit + it.level * 0.01, 0);
  const resonance = calculateElementalResonance(equippedItems);
  const petSynergy = getPetSynergy(playerStats.equippedPetId, overrideElement);

  const effectiveBaseAtk = Math.round((playerStats.baseAtk + itemAtk) * resonance.totalAtkMultiplier * (1 + petSynergy.bonusAtkPct));
  const effectiveCritRate = Math.min(1.0, playerStats.baseCrit + itemCrit + resonance.totalCritBonus + petSynergy.bonusCritPct);

  const currentDps = elapsedSeconds > 0 ? Math.round(totalDamage / elapsedSeconds) : 0;

  // Real-time Power Evaluation Tier
  const powerEvaluation = useMemo(() => {
    if (currentDps >= 350000) return { tier: "SSS+", title: "Độ Kiếp Tiên Tôn", color: "text-amber-300 border-amber-400 bg-amber-950/80 shadow-[0_0_25px_rgba(251,191,36,0.6)]" };
    if (currentDps >= 150000) return { tier: "S", title: "Hóa Thần Đỉnh Phong", color: "text-purple-300 border-purple-400 bg-purple-950/80 shadow-[0_0_20px_rgba(192,132,252,0.5)]" };
    if (currentDps >= 60000) return { tier: "A", title: "Nguyên Anh Đại Viên Mãn", color: "text-rose-300 border-rose-400 bg-rose-950/80 shadow-[0_0_15px_rgba(244,63,94,0.4)]" };
    if (currentDps >= 20000) return { tier: "B", title: "Kim Đan Cường Giả", color: "text-cyan-300 border-cyan-400 bg-cyan-950/80" };
    if (currentDps >= 5000) return { tier: "C", title: "Trúc Cơ Tu Sĩ", color: "text-emerald-300 border-emerald-400 bg-emerald-950/80" };
    return { tier: "D", title: "Luyện Khí Mới Nhập Môn", color: "text-slate-300 border-slate-700 bg-slate-900/80" };
  }, [currentDps]);

  // Main Timer Tick Loop
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (durationPreset > 0 && next >= durationPreset) {
          setIsRunning(false);
          setIsAutoAttacking(false);
          soundEffects.playBreakthrough();
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, durationPreset]);

  // Auto-Attack loop when enabled
  useEffect(() => {
    if (!isRunning || !isAutoAttacking) return;

    const atkInterval = setInterval(() => {
      executeAttack("BASIC");
    }, 450); // ~2.2 attacks per second

    return () => clearInterval(atkInterval);
  }, [isRunning, isAutoAttacking, effectiveBaseAtk, effectiveCritRate, selectedTarget, overrideElement]);

  const executeAttack = (type: "BASIC" | "SKILL_1" | "SKILL_2" | "SKILL_3" | "ULTIMATE") => {
    if (!isRunning) {
      setIsRunning(true);
    }

    // 1. Calculate Base Multipliers
    let skillMult = 1.0;
    let typeName = "Đánh Thường";
    let color = "#e2e8f0";

    if (type === "BASIC") {
      skillMult = 1.0;
      typeName = "Kiếm Khí Thường";
      color = "#fef08a";
      soundEffects.playAttack();
    } else if (type === "SKILL_1") {
      skillMult = 2.4;
      typeName = "Chiêu 1: Linh Quang Trảm";
      color = "#38bdf8";
      soundEffects.playSkill(overrideElement);
    } else if (type === "SKILL_2") {
      skillMult = 3.6;
      typeName = "Chiêu 2: Bạo Liệt Trận";
      color = "#34d399";
      soundEffects.playSkill(overrideElement);
    } else if (type === "SKILL_3") {
      skillMult = 5.2;
      typeName = "Chiêu 3: Diệt Tuyệt Kiếm";
      color = "#fb923c";
      soundEffects.playBreakthrough();
    } else if (type === "ULTIMATE") {
      skillMult = 12.5;
      typeName = "NỘ CHIÊU: DIỆT THẾ THẦN THÔNG";
      color = "#f43f5e";
      soundEffects.playBreakthrough();
    }

    // 2. Element & Pet Synergy bonuses
    let elementMult = 1.25; // Linh Can base bonus
    if (petSynergy.synergyType === "SAME_ELEMENT") elementMult += 0.35;
    else if (petSynergy.synergyType === "GENERATING_ELEMENT") elementMult += 0.2;

    // 3. Roll Critical Strike
    const isCrit = Math.random() < effectiveCritRate;
    const critMult = isCrit ? 2.0 + (playerStats.congPhapLevels?.crit || 0) * 0.05 : 1.0;

    // 4. Target Defense & Resistance Reduction
    const defReduction = selectedTarget.defense / (selectedTarget.defense + 300);
    const resistReduction = selectedTarget.elementResist / 100;

    const rawPhysical = effectiveBaseAtk * skillMult * (1 - defReduction);
    const rawElemental = effectiveBaseAtk * skillMult * elementMult * (1 - resistReduction) * 0.5;
    const totalHitDmg = Math.max(1, Math.round((rawPhysical + rawElemental) * critMult * (0.95 + Math.random() * 0.1)));

    // 5. Update Metrics
    setTotalDamage((prev) => prev + totalHitDmg);
    setTotalHits((prev) => prev + 1);
    if (isCrit) setCritHits((prev) => prev + 1);
    setPeakDamage((prev) => Math.max(prev, totalHitDmg));

    setPhysicalDamage((prev) => prev + Math.round(rawPhysical * critMult));
    setElementalDamage((prev) => prev + Math.round(rawElemental * critMult));
    if (type !== "BASIC") setSkillDamage((prev) => prev + Math.round(totalHitDmg * 0.6));
    if (petSynergy.synergyType !== "NONE") setPetDamage((prev) => prev + Math.round(totalHitDmg * 0.15));

    // 6. Visual Animations & Feedback
    setDummyHurtAnim(true);
    setTimeout(() => setDummyHurtAnim(false), 120);

    if (isCrit) {
      setIsHeavyShake(true);
      setTimeout(() => setIsHeavyShake(false), 380);
    }

    const randX = (Math.random() - 0.5) * 60;
    const randY = (Math.random() - 0.5) * 40;
    setFloatingDamageNumbers((prev) => [
      ...prev.slice(-6),
      { id: Date.now() + Math.random(), damage: totalHitDmg, isCrit, x: randX, y: randY, color },
    ]);

    // 7. Hit Logs
    const now = new Date();
    const timeStr = `${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}.${Math.floor(now.getMilliseconds() / 100)}`;
    setHitLogs((prev) => [
      {
        id: `${Date.now()}_${Math.random()}`,
        timestamp: timeStr,
        damage: totalHitDmg,
        isCrit,
        type,
        typeName,
        color,
      },
      ...prev.slice(0, 19),
    ]);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsAutoAttacking(false);
    setElapsedSeconds(0);
    setTotalDamage(0);
    setTotalHits(0);
    setCritHits(0);
    setPeakDamage(0);
    setPhysicalDamage(0);
    setElementalDamage(0);
    setSkillDamage(0);
    setPetDamage(0);
    setHitLogs([]);
    setFloatingDamageNumbers([]);
    soundEffects.playClick();
  };

  const handleToggleAutoAttack = () => {
    if (!isRunning && !isAutoAttacking) {
      setIsRunning(true);
    }
    setIsAutoAttacking(!isAutoAttacking);
    soundEffects.playClick();
  };

  return (
    <div className="space-y-4 font-sans select-none">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-4 rounded-xl border border-amber-500/20 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/20 border border-amber-400 text-amber-300">
              <Target className="w-5 h-5 animate-pulse" />
            </span>
            <h3 className="text-lg font-serif font-black text-amber-300 uppercase tracking-wide">
              Mộc Nhân Thung • Thí Luyện Chiến Lực (DPS Parser)
            </h3>
          </div>
          <p className="text-xs text-slate-400 font-serif mt-1 max-w-xl">
            Thử nghiệm công kích lên bia đỡ đòn bất tử để phân tích chính xác tốc độ dồn sát thương (DPS), tỷ lệ bạo kích thực chiến và phân bổ uy lực ngũ hành.
          </p>
        </div>

        {/* Combat Power Evaluation Badge */}
        <div className={`p-3 rounded-xl border flex items-center gap-3 shrink-0 ${powerEvaluation.color}`}>
          <div className="text-center">
            <div className="text-caption font-mono uppercase tracking-widest text-slate-400">Đánh Giá Chiến Lực</div>
            <div className="text-2xl font-mono font-black">{powerEvaluation.tier}</div>
          </div>
          <div className="border-l border-white/20 pl-3">
            <div className="text-xs font-serif font-bold">{powerEvaluation.title}</div>
            <div className="text-sm font-mono font-black text-amber-300">
              {currentDps.toLocaleString("vi-VN")} <span className="text-caption text-slate-400 font-normal">DPS</span>
            </div>
          </div>
        </div>
      </div>

      {/* Target Selector & Duration Configuration */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* 1. Target Selector */}
        <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-serif font-bold text-slate-300 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-cyan-400" /> Chọn Bia Thí Luyện (Giáp & Kháng)
            </span>
            <span className="text-caption font-mono text-cyan-400 font-bold">
              Giáp: {selectedTarget.defense} • Kháng: {selectedTarget.elementResist}%
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {DUMMY_TARGETS.map((tgt) => (
              <button
                key={tgt.id}
                onClick={() => {
                  setSelectedTarget(tgt);
                  soundEffects.playClick();
                }}
                className={`p-2 rounded-lg border text-left transition cursor-pointer flex flex-col justify-between ${
                  selectedTarget.id === tgt.id
                    ? "bg-amber-500/15 border-amber-400 text-amber-300 shadow-md shadow-amber-500/10"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">{tgt.icon}</span>
                  <span className="text-caption font-mono px-1 rounded bg-slate-800 text-slate-300">{tgt.tierLabel}</span>
                </div>
                <div className="text-caption font-serif font-bold truncate mt-1">{tgt.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Duration Preset & Linh Can Override Switcher */}
        <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-serif font-bold text-slate-300 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" /> Thời Gian Kiểm Thử
            </span>
            <div className="flex items-center gap-1">
              {[10, 30, 60, 0].map((dur) => (
                <button
                  key={dur}
                  disabled={isRunning}
                  onClick={() => {
                    setDurationPreset(dur);
                    soundEffects.playClick();
                  }}
                  className={`px-2 py-0.5 rounded text-caption font-mono font-bold border transition cursor-pointer ${
                    durationPreset === dur
                      ? "bg-amber-500/20 border-amber-400 text-amber-300"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {dur === 0 ? "Vô Hạn" : `${dur}s`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-900 pt-2">
            <span className="text-xs font-serif font-bold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-400" /> Thử Nghiệm Linh Căn
            </span>
            <div className="flex items-center gap-1">
              {[ElementType.KIM, ElementType.MOC, ElementType.THUY, ElementType.HOA, ElementType.THO].map((el) => (
                <button
                  key={el}
                  onClick={() => {
                    setOverrideElement(el);
                    if (onSwitchElement) onSwitchElement(el);
                    soundEffects.playClick();
                  }}
                  className={`px-2 py-0.5 rounded text-caption font-mono font-bold border transition cursor-pointer ${
                    overrideElement === el
                      ? "bg-emerald-500/20 border-emerald-400 text-emerald-300 font-black"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {el}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Combat Arena & Real-Time Dummy Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column: Interactive Dummy Stage */}
        <div className="lg:col-span-1 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-4 rounded-xl border border-amber-500/30 flex flex-col items-center justify-between relative min-h-[340px] shadow-2xl overflow-hidden">
          {/* Top Stage Timer & Status */}
          <div className="w-full flex items-center justify-between z-10">
            <span className="text-xs font-mono font-bold text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              {elapsedSeconds}s {durationPreset > 0 ? `/ ${durationPreset}s` : ""}
            </span>

            <span
              className={`text-caption font-mono px-2 py-0.5 rounded-full border flex items-center gap-1 font-bold ${
                isRunning
                  ? "bg-rose-500/20 border-rose-400 text-rose-300 animate-pulse"
                  : "bg-slate-900 border-slate-800 text-slate-400"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? "bg-rose-400 animate-ping" : "bg-slate-500"}`} />
              {isRunning ? "ĐANG THÍ LUYỆN" : "TĨNH LẶNG"}
            </span>
          </div>

          {/* Center Dummy Graphic with Floating Hits */}
          <div className="relative my-auto flex flex-col items-center justify-center">
            {/* Floating Damage Numbers */}
            {floatingDamageNumbers.map((num) => (
              <div
                key={num.id}
                className="absolute z-20 pointer-events-none animate-floating-up font-mono font-black whitespace-nowrap"
                style={{
                  transform: `translate(${num.x}px, ${num.y - 40}px)`,
                  color: num.color,
                  fontSize: num.isCrit ? "1.25rem" : "0.95rem",
                  textShadow: num.isCrit ? "0 0 10px rgba(244,63,94,0.8)" : "0 0 6px rgba(0,0,0,0.9)",
                }}
              >
                {num.isCrit ? `⚡ CRIT! ${num.damage.toLocaleString("vi-VN")}` : `-${num.damage.toLocaleString("vi-VN")}`}
              </div>
            ))}

            {/* Dummy Avatar */}
            <div
              className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full border-4 flex flex-col items-center justify-center relative transition-transform duration-75 select-none ${
                isHeavyShake
                  ? "animate-heavy-shake border-rose-500 bg-rose-950/50 shadow-[0_0_40px_rgba(244,63,94,0.8)]"
                  : dummyHurtAnim
                  ? "scale-95 border-rose-500 bg-rose-950/40 shadow-[0_0_35px_rgba(244,63,94,0.6)]"
                  : "border-slate-700 bg-slate-950/80 shadow-2xl"
              }`}
            >
              <span className="text-5xl sm:text-6xl animate-bounce leading-none">{selectedTarget.icon}</span>
              <span className="text-caption font-serif font-bold text-amber-300 mt-1 uppercase tracking-wider">
                {selectedTarget.name.split(" ")[0]}
              </span>
            </div>

            <div className="text-center mt-2">
              <span className="text-caption font-mono text-slate-400 block">
                Tổng sát thương hấp thụ
              </span>
              <span className="text-lg font-mono font-black text-rose-400">
                {totalDamage.toLocaleString("vi-VN")} ST
              </span>
            </div>
          </div>

          {/* Interactive Skill Action Buttons */}
          <div className="w-full flex flex-col gap-2 z-10 mt-2">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={handleToggleAutoAttack}
                className={`py-2 px-3 rounded-lg font-serif text-xs font-black uppercase tracking-wide border transition cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 shadow-lg ${
                  isAutoAttacking
                    ? "bg-rose-600 hover:bg-rose-500 border-rose-400 text-white animate-pulse"
                    : "bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-slate-950"
                }`}
              >
                {isAutoAttacking ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isAutoAttacking ? "Dừng Tự Động" : "Tự Động Đánh"}
              </button>

              <button
                onClick={handleReset}
                className="py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-serif text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                Làm Mới
              </button>
            </div>

            {/* Quick Skill Tap Row */}
            <div className="grid grid-cols-4 gap-1">
              <button
                onClick={() => executeAttack("BASIC")}
                className="py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-mono text-caption font-bold active:scale-95 transition cursor-pointer"
                title="Tung đòn đánh thường"
              >
                Đánh (1x)
              </button>

              <button
                onClick={() => executeAttack("SKILL_1")}
                className="py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 font-mono text-caption font-bold active:scale-95 transition cursor-pointer"
                title="Thi triển Chiêu 1: Linh Quang Trảm"
              >
                Chiêu 1
              </button>

              <button
                onClick={() => executeAttack("SKILL_2")}
                className="py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 font-mono text-caption font-bold active:scale-95 transition cursor-pointer"
                title="Thi triển Chiêu 2: Bạo Liệt Trận"
              >
                Chiêu 2
              </button>

              <button
                onClick={() => executeAttack("ULTIMATE")}
                className="py-1.5 rounded bg-rose-950/80 hover:bg-rose-900 border border-rose-500 text-rose-300 font-mono text-caption font-black active:scale-95 transition cursor-pointer animate-pulse"
                title="Kích hoạt Nộ Chiêu Diệt Thế"
              >
                NỘ CHIÊU
              </button>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Real-Time Performance Analytics */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          {/* Top 4 Key Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* Card 1: DPS */}
            <div className="bg-slate-950/80 p-3 rounded-xl border border-amber-500/30 flex flex-col justify-between shadow-md">
              <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-amber-400" /> Sát Thương/Giây (DPS)
              </span>
              <div className="text-xl font-mono font-black text-amber-300 mt-1">
                {currentDps.toLocaleString("vi-VN")}
              </div>
              <span className="text-caption font-mono text-emerald-400 font-bold">
                Đỉnh: {peakDamage.toLocaleString("vi-VN")} ST
              </span>
            </div>

            {/* Card 2: Total Damage */}
            <div className="bg-slate-950/80 p-3 rounded-xl border border-rose-500/30 flex flex-col justify-between shadow-md">
              <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-rose-400" /> Tổng Sát Thương
              </span>
              <div className="text-xl font-mono font-black text-rose-300 mt-1">
                {totalDamage.toLocaleString("vi-VN")}
              </div>
              <span className="text-caption font-mono text-slate-400">
                {totalHits} đòn đã tung
              </span>
            </div>

            {/* Card 3: Crit Rate */}
            <div className="bg-slate-950/80 p-3 rounded-xl border border-cyan-500/30 flex flex-col justify-between shadow-md">
              <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-cyan-400" /> Tỉ Lệ Bạo Thực Chiến
              </span>
              <div className="text-xl font-mono font-black text-cyan-300 mt-1">
                {totalHits > 0 ? `${((critHits / totalHits) * 100).toFixed(1)}%` : "0%"}
              </div>
              <span className="text-caption font-mono text-slate-400">
                Lý thuyết: {(effectiveCritRate * 100).toFixed(1)}%
              </span>
            </div>

            {/* Card 4: Base Power Base */}
            <div className="bg-slate-950/80 p-3 rounded-xl border border-emerald-500/30 flex flex-col justify-between shadow-md">
              <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                <Swords className="w-3.5 h-3.5 text-emerald-400" /> Sức Công Thực Tế
              </span>
              <div className="text-xl font-mono font-black text-emerald-300 mt-1">
                {effectiveBaseAtk.toLocaleString("vi-VN")}
              </div>
              <span className="text-caption font-mono text-emerald-400">
                x{resonance.totalAtkMultiplier.toFixed(2)} từ Cộng Hưởng
              </span>
            </div>
          </div>

          {/* Middle: Damage Distribution Breakdown Bars */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 flex flex-col gap-2.5 shadow-lg">
            <span className="text-xs font-serif font-bold text-slate-300 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-amber-400" /> Phân Bổ Nguồn Sát Thương
            </span>

            {totalDamage === 0 ? (
              <div className="text-xs font-mono text-slate-500 text-center py-4 italic">
                Chưa có dữ liệu công kích. Hãy nhấn "Tự Động Đánh" hoặc xuất chiêu để xem biểu đồ phân bổ.
              </div>
            ) : (
              <div className="space-y-2">
                {/* Physical / Base */}
                <div>
                  <div className="flex justify-between text-caption font-mono text-slate-400 mb-0.5">
                    <span>Sát Thương Cơ Bản (Vật Lý)</span>
                    <span className="text-amber-300 font-bold">
                      {physicalDamage.toLocaleString("vi-VN")} ({Math.round((physicalDamage / totalDamage) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (physicalDamage / totalDamage) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Elemental */}
                <div>
                  <div className="flex justify-between text-caption font-mono text-slate-400 mb-0.5">
                    <span>Sát Thương Thuộc Tính Ngũ Hành ({overrideElement})</span>
                    <span className="text-cyan-300 font-bold">
                      {elementalDamage.toLocaleString("vi-VN")} ({Math.round((elementalDamage / totalDamage) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-cyan-400 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (elementalDamage / totalDamage) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Skills & Ultimate */}
                <div>
                  <div className="flex justify-between text-caption font-mono text-slate-400 mb-0.5">
                    <span>Sát Thương Thần Thông & Kỹ Năng</span>
                    <span className="text-rose-400 font-bold">
                      {skillDamage.toLocaleString("vi-VN")} ({Math.round((skillDamage / totalDamage) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-rose-500 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (skillDamage / totalDamage) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom: Real-Time Combat Log */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 flex flex-col gap-2 shadow-lg max-h-[160px] overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-slate-300 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-rose-400" /> Nhật Ký Đòn Đánh Thời Gian Thực
              </span>
              <span className="text-caption font-mono text-slate-500">20 đòn gần nhất</span>
            </div>

            <div className="flex flex-col gap-1 overflow-y-auto no-scrollbar pr-1">
              {hitLogs.length === 0 ? (
                <div className="text-caption font-mono text-slate-600 italic py-2 text-center">
                  Nhật ký trống...
                </div>
              ) : (
                hitLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between py-0.5 px-2 rounded bg-slate-900/60 text-caption font-mono border border-slate-850"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">{log.timestamp}</span>
                      <span className="font-serif font-bold" style={{ color: log.color }}>
                        {log.typeName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {log.isCrit && <span className="text-rose-400 font-bold">CRIT</span>}
                      <span className={`font-bold ${log.isCrit ? "text-rose-300" : "text-amber-300"}`}>
                        +{log.damage.toLocaleString("vi-VN")} ST
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

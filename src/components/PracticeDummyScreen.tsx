/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Item, PlayerStats, ElementType } from "../types";
import { calculateCharacterSheet, CompleteCharacterSheet } from "../utils/CharacterSheetEngine";
import { soundEffects } from "../utils/SoundEffects";
import {
  Swords,
  Shield,
  Activity,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  Flame,
  Zap,
  Crosshair,
  TrendingUp,
  Target
} from "lucide-react";

interface PracticeDummyScreenProps {
  playerStats: PlayerStats;
  equippedItems: Item[];
  onReturn: () => void;
}

interface DamageHit {
  damage: number;
  isCrit: boolean;
  element: ElementType;
  timestamp: number;
}

export const PracticeDummyScreen: React.FC<PracticeDummyScreenProps> = ({
  playerStats,
  equippedItems,
  onReturn,
}) => {
  const sheet = calculateCharacterSheet(playerStats, equippedItems);

  // Dummy Defense Presets
  const [dummyArmor, setDummyArmor] = useState<number>(50); // Defense
  const [dummyResist, setDummyResist] = useState<number>(10); // % Resist

  // Combat Stats Tracking
  const [hits, setHits] = useState<DamageHit[]>([]);
  const [totalDamage, setTotalDamage] = useState<number>(0);
  const [maxCritHit, setMaxCritHit] = useState<number>(0);
  const [lastHitDmg, setLastHitDmg] = useState<number | null>(null);
  const [isHitAnim, setIsHitAnim] = useState<boolean>(false);
  const [floatingTexts, setFloatingTexts] = useState<{ id: string; text: string; color: string; isCrit: boolean }[]>([]);

  // Calculate live DPS based on hits in the last 5 seconds
  const [dps, setDps] = useState<number>(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const recentHits = hits.filter((h) => now - h.timestamp <= 5000);
      const recentDamage = recentHits.reduce((acc, h) => acc + h.damage, 0);
      setDps(Math.round(recentDamage / 5));
    }, 500);

    return () => clearInterval(timer);
  }, [hits]);

  const addFloatingText = (text: string, color: string, isCrit: boolean = false) => {
    const id = `ft_${Date.now()}_${Math.random()}`;
    setFloatingTexts((prev) => [...prev.slice(-6), { id, text, color, isCrit }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
    }, 1200);
  };

  const executeAttack = (type: "NORMAL" | "HEAVY" | "SKILL") => {
    if (!startTimeRef.current) startTimeRef.current = Date.now();

    const minAtk = sheet.general.ngoaiCong.min;
    const maxAtk = sheet.general.ngoaiCong.max;
    const baseDamage = Math.floor(minAtk + Math.random() * (maxAtk - minAtk + 1));

    let multiplier = 1.0;
    if (type === "HEAVY") multiplier = 1.6;
    if (type === "SKILL") multiplier = 2.4;

    // Check Accuracy vs Evasion
    const hitRoll = Math.random() * 100;
    if (hitRoll > sheet.general.accuracyPct) {
      addFloatingText("MISS", "#94a3b8");
      soundEffects.playDodge();
      return;
    }

    // Check Critical
    const isCrit = Math.random() < (sheet.potential.thanPhap * 0.003 + 0.1);
    const critMult = isCrit ? 2.0 : 1.0;

    // Armor reduction formula
    const rawDmg = baseDamage * multiplier * critMult;
    const armorReduction = Math.max(0.1, 1 - dummyArmor / (dummyArmor + 350));
    const resistReduction = Math.max(0.1, 1 - dummyResist / 100);

    // Add elemental options damage
    const elemExtra = sheet.specialOptions.satThuongHoa.damage +
      sheet.specialOptions.satThuongBang.damage +
      sheet.specialOptions.satThuongLoi.damage +
      sheet.specialOptions.satThuongDoc.damage;

    const finalDamage = Math.max(1, Math.round(rawDmg * armorReduction * resistReduction + elemExtra));

    // Update hits
    const hitRecord: DamageHit = {
      damage: finalDamage,
      isCrit,
      element: playerStats.element,
      timestamp: Date.now()
    };

    setHits((prev) => [...prev.slice(-50), hitRecord]);
    setTotalDamage((prev) => prev + finalDamage);
    if (isCrit && finalDamage > maxCritHit) {
      setMaxCritHit(finalDamage);
    }
    setLastHitDmg(finalDamage);

    // Visual Shake
    setIsHitAnim(true);
    setTimeout(() => setIsHitAnim(false), 150);

    // Sounds
    if (isCrit) {
      soundEffects.playSlash();
      addFloatingText(`💥 BẠO KÍCH! -${finalDamage.toLocaleString()}`, "#f59e0b", true);
    } else {
      soundEffects.playHit();
      addFloatingText(`-${finalDamage.toLocaleString()}`, "#ef4444", false);
    }
  };

  const handleResetMeter = () => {
    soundEffects.playClick();
    setHits([]);
    setTotalDamage(0);
    setMaxCritHit(0);
    setDps(0);
    setLastHitDmg(null);
    startTimeRef.current = null;
    setFloatingTexts([]);
  };

  const totalHitsCount = hits.length;
  const critHitsCount = hits.filter((h) => h.isCrit).length;
  const actualCritRate = totalHitsCount > 0 ? Math.round((critHitsCount / totalHitsCount) * 100) : 0;

  return (
    <div className="relative w-full flex-1 bg-slate-950 text-slate-100 flex flex-col justify-between overflow-x-hidden font-sans select-none">
      {/* Top Header */}
      <div className="relative z-10 w-full bg-slate-900/90 border-b border-amber-500/30 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onReturn}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-serif font-bold text-xs border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> QUAY LẠI
          </button>
          <div>
            <h1 className="text-xs md:text-sm font-serif font-black text-amber-300 uppercase tracking-wide flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-amber-400" /> MỘC NHÂN THÍ LUYỆN &bull; ĐO LƯỜNG SÁT THƯƠNG (DPS)
            </h1>
            <p className="text-caption text-slate-400 font-mono">
              Thử nghiệm đòn đánh, kiểm tra bạo kích và đo sát thương thực tế
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetMeter}
            className="px-3 py-1.5 rounded-xl bg-rose-950/70 hover:bg-rose-900/90 text-rose-300 font-serif font-bold text-xs border border-rose-500/40 flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> LÀM MỚI CHỈ SỐ
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 max-w-6xl w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Left Column: Live DPS & Combat Statistics */}
        <div className="lg:col-span-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-xs font-serif font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-400" /> ĐO LƯỜNG SÁT THƯƠNG
            </h3>
            <span className="text-caption font-mono text-slate-400">Thời gian thực</span>
          </div>

          {/* Big DPS Display */}
          <div className="bg-slate-950/90 border border-amber-500/30 rounded-2xl p-4 text-center">
            <div className="text-caption font-mono text-slate-400 uppercase tracking-widest">
              Sát Thương Mỗi Giây (DPS)
            </div>
            <div className="text-3xl font-serif font-black text-amber-400 tracking-wider my-1 drop-shadow">
              {dps.toLocaleString()}
            </div>
            <div className="text-caption font-mono text-emerald-400">
              Tổng Sát Thương: {totalDamage.toLocaleString()}
            </div>
          </div>

          {/* Detail metrics */}
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-xl">
              <div className="text-caption text-slate-500">Bạo Kích Cao Nhất</div>
              <div className="text-amber-300 font-bold mt-0.5">
                {maxCritHit > 0 ? maxCritHit.toLocaleString() : "--"}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-xl">
              <div className="text-caption text-slate-500">Tỷ Lệ Bạo Kích Thực</div>
              <div className="text-cyan-300 font-bold mt-0.5">
                {actualCritRate}% ({critHitsCount}/{totalHitsCount})
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-xl">
              <div className="text-caption text-slate-500">Ngoại Công Bảng C</div>
              <div className="text-slate-200 font-bold mt-0.5">
                {sheet.general.ngoaiCong.min} - {sheet.general.ngoaiCong.max}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-xl">
              <div className="text-caption text-slate-500">Nội Công Bảng C</div>
              <div className="text-slate-200 font-bold mt-0.5">
                {sheet.general.noiCong.min} - {sheet.general.noiCong.max}
              </div>
            </div>
          </div>

          {/* Dummy Defense Setup */}
          <div className="border-t border-slate-800 pt-3 space-y-2">
            <div className="text-caption font-serif font-bold text-slate-300 flex items-center justify-between">
              <span>Độ Cứng Cáp Của Mộc Nhân</span>
              <span className="text-amber-400 font-mono text-caption">Giáp: {dummyArmor} | Kháng: {dummyResist}%</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => { setDummyArmor(0); setDummyResist(0); soundEffects.playClick(); }}
                className={`py-1.5 px-2 rounded-lg text-caption font-mono border cursor-pointer transition ${
                  dummyArmor === 0 ? "bg-amber-500/20 border-amber-400 text-amber-200 font-bold" : "bg-slate-950 border-slate-800 text-slate-400"
                }`}
              >
                Bao Cát (0 Giáp)
              </button>
              <button
                onClick={() => { setDummyArmor(100); setDummyResist(15); soundEffects.playClick(); }}
                className={`py-1.5 px-2 rounded-lg text-caption font-mono border cursor-pointer transition ${
                  dummyArmor === 100 ? "bg-amber-500/20 border-amber-400 text-amber-200 font-bold" : "bg-slate-950 border-slate-800 text-slate-400"
                }`}
              >
                Trúc Cơ (Giáp 100)
              </button>
              <button
                onClick={() => { setDummyArmor(300); setDummyResist(40); soundEffects.playClick(); }}
                className={`py-1.5 px-2 rounded-lg text-caption font-mono border cursor-pointer transition ${
                  dummyArmor === 300 ? "bg-amber-500/20 border-amber-400 text-amber-200 font-bold" : "bg-slate-950 border-slate-800 text-slate-400"
                }`}
              >
                Kim Đan (Giáp 300)
              </button>
            </div>
          </div>
        </div>

        {/* Center Column: Interactive Practice Dummy */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 bg-slate-900/40 border border-slate-800 rounded-3xl relative min-h-[380px]">
          {/* Floating damage text area */}
          <div className="absolute top-10 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-30">
            {floatingTexts.map((ft) => (
              <div
                key={ft.id}
                className={`text-lg font-serif font-black animate-bounce drop-shadow-md ${
                  ft.isCrit ? "text-amber-400 scale-125" : "text-rose-400"
                }`}
                style={{ color: ft.color }}
              >
                {ft.text}
              </div>
            ))}
          </div>

          {/* Wooden Dummy Sprite / Visual */}
          <div
            className={`relative w-44 h-64 flex flex-col items-center justify-center transition-transform duration-100 ${
              isHitAnim ? "scale-95 translate-y-1 rotate-1" : "scale-100"
            }`}
          >
            {/* Aura ground pedestal */}
            <div className="absolute bottom-2 w-36 h-12 bg-amber-500/10 rounded-full blur-md border border-amber-500/20" />

            {/* Dummy head */}
            <div className="w-20 h-20 bg-amber-800 border-4 border-amber-900 rounded-full flex items-center justify-center shadow-2xl relative z-10">
              <span className="text-3xl">🎯</span>
            </div>

            {/* Dummy crossbar arms */}
            <div className="w-40 h-6 bg-amber-900 border-2 border-amber-950 rounded-full -mt-2 shadow-lg flex items-center justify-between px-3 text-caption font-mono text-amber-300 font-bold">
              <span>⚔️</span>
              <span>MỘC NHÂN</span>
              <span>⚔️</span>
            </div>

            {/* Dummy body pole */}
            <div className="w-12 h-32 bg-amber-950 border-4 border-stone-900 rounded-b-xl shadow-2xl flex flex-col items-center justify-center text-xs font-mono text-amber-400">
              <div className="w-full border-b border-amber-900/50 my-1" />
              <div className="w-full border-b border-amber-900/50 my-1" />
            </div>
          </div>

          {/* Hit animation glow */}
          {isHitAnim && (
            <div className="absolute inset-0 bg-rose-500/10 rounded-3xl pointer-events-none animate-ping" />
          )}

          {/* Last hit readout */}
          <div className="mt-4 text-xs font-mono text-slate-400">
            Đòn Đánh Vừa Tung: <span className="text-amber-300 font-bold">{lastHitDmg ? `${lastHitDmg.toLocaleString()} ST` : "--"}</span>
          </div>
        </div>

        {/* Right Column: Attack Controls & Skill Testing */}
        <div className="lg:col-span-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
          <h3 className="text-xs font-serif font-bold text-amber-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
            <Swords className="w-4 h-4 text-amber-400" /> THI TRIỂN ĐÒN THẾ
          </h3>
          <p className="text-caption font-mono text-slate-400">
            Nhấn các đòn thế để thử nghiệm sát thương và ghi nhận dữ liệu:
          </p>

          <div className="space-y-2 pt-1">
            <button
              onClick={() => executeAttack("NORMAL")}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-serif font-bold text-xs flex items-center justify-between transition cursor-pointer shadow-sm active:scale-95"
            >
              <span className="flex items-center gap-1.5">
                <span>🗡️</span> Đòn Đánh Cơ Bản
              </span>
              <span className="text-caption font-mono text-amber-400 font-normal">100% Sát Thương</span>
            </button>

            <button
              onClick={() => executeAttack("HEAVY")}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-amber-100 border border-amber-500/50 font-serif font-bold text-xs flex items-center justify-between transition cursor-pointer shadow-md active:scale-95"
            >
              <span className="flex items-center gap-1.5">
                <span>⚡</span> Tuyệt Kỹ Kích Phát
              </span>
              <span className="text-caption font-mono text-amber-200 font-bold">160% Uy Lực</span>
            </button>

            <button
              onClick={() => executeAttack("SKILL")}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white border border-rose-400 font-serif font-black text-xs flex items-center justify-between transition cursor-pointer shadow-lg shadow-rose-950/60 active:scale-95"
            >
              <span className="flex items-center gap-1.5">
                <span>🔥</span> Thần Thông Trấn Phái
              </span>
              <span className="text-caption font-mono text-yellow-300 font-black">240% Uy Lực</span>
            </button>
          </div>

          {/* Quick tips */}
          <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-xl text-caption font-mono text-slate-400 space-y-1">
            <div className="text-amber-400 font-bold">💡 Mẹo thử nghiệm:</div>
            <div>&bull; Thân Pháp tăng độ chính xác & tỷ lệ chí mạng.</div>
            <div>&bull; Tăng cấp chiêu thức tại Môn Phái để tăng uy lực.</div>
          </div>
        </div>
      </div>
    </div>
  );
};

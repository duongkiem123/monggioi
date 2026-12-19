/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import {
  playerLevelManager,
  ATTRIBUTE_DEFS,
  AttributeKey,
} from "../models/PlayerLevelManager";
import { playerProfileManager } from "../utils/playerProfile";
import { calculateElementalResonance } from "../utils/ElementalResonance";
import { ElementType, EquipmentSlotType, Item, PlayerStats } from "../types";
import { calculateUnifiedCombatPower } from "../utils/UnifiedCombatPower";
import { getRealmInfo } from "../utils/gameData";
import { playerStoryState } from "../utils/playerStoryState";
import { getSectBuff } from "../utils/SectBuffs";
import { companionManager } from "../models/CompanionSystem";
import { bossJournalManager } from "../utils/BossJournalManager";
import { ElementalMasteryChart } from "./ElementalMasteryChart";
import {
  Shield,
  Zap,
  Flame,
  Heart,
  RefreshCw,
  Award,
  Plus,
  Check,
  Sparkles,
  HelpCircle,
  Crosshair,
  Footprints,
  Droplets,
  Activity,
  Layers,
  Compass,
  ChevronRight,
  ShieldAlert,
  Swords,
  Timer,
  Eye,
  Clover,
} from "lucide-react";
import {
  TALENT_MILESTONES,
  ALL_FREE_TALENTS,
  getUnclaimedMilestones,
} from "../utils/freeTalentsSystem";
import VKQTDisplay from "./VKQTDisplay";
import {
  calculateCharacterSheet,
  CompleteCharacterSheet,
} from "../utils/CharacterSheetEngine";
import { soundEffects } from "../utils/SoundEffects";

interface CharacterStatsScreenProps {
  onAddMessage?: (msg: string) => void;
  resetPillCount?: number;
  onConsumeResetPill?: () => boolean;
  playerStats?: PlayerStats;
  equippedItems?: Partial<Record<EquipmentSlotType, Item>>;
  onOpenFreeTalentsModal?: () => void;
  onOpenVkqtScreen?: () => void;
  onBoostToLevel100?: () => void;
}

type AttributeTabKey =
  | "ALL"
  | "POTENTIAL"
  | "GENERAL"
  | "RESISTS"
  | "SPECIAL";

export default function CharacterStatsScreen({
  onAddMessage,
  resetPillCount = 1,
  onConsumeResetPill,
  playerStats: externalStats,
  equippedItems,
  onOpenFreeTalentsModal,
  onOpenVkqtScreen,
  onBoostToLevel100,
}: CharacterStatsScreenProps) {
  const [, setTick] = useState<number>(0);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AttributeTabKey>("ALL");

  useEffect(() => {
    playerLevelManager.ensurePointsMatchLevel();
    const unsubLevel = playerLevelManager.subscribe(() => setTick((t) => t + 1));
    const unsubComp = companionManager.subscribe(() => setTick((t) => t + 1));
    const unsubBoss = bossJournalManager.subscribe(() => setTick((t) => t + 1));
    const unsubStory = playerStoryState.subscribe(() => setTick((t) => t + 1));
    return () => {
      unsubLevel();
      unsubComp();
      unsubBoss();
      unsubStory();
    };
  }, []);

  const attrs = playerLevelManager.attributes;
  const level = playerLevelManager.level;
  const rebirth = playerLevelManager.rebirthCount;
  const exp = playerLevelManager.exp;
  const reqExp = playerLevelManager.getReqExp();
  const expPercent = Math.min(100, Math.round((exp / reqExp) * 100));

  // Compute full 4-group character sheet
  const fallbackStats: PlayerStats = useMemo(() => {
    if (externalStats) return externalStats;
    return {
      name: "Hoa Sơn Kiếm Tôn",
      element: ElementType.THO,
      title: "Độ Kiếp Kỳ Viên Mãn (Cấp 100)",
      level,
      exp,
      maxExp: reqExp,
      hp: 12500,
      maxHp: 12500,
      mp: 4800,
      maxMp: 4800,
      gold: 50000,
      stones: 100,
      herbs: 50,
      elementPoints: { KIM: 50, MOC: 50, THUY: 50, HOA: 50, THO: 300 },
      baseAtk: 1200,
      baseDef: 600,
      baseCrit: 0.35,
      unassignedPoints: attrs.unassignedPoints,
      congPhapLevels: { atk: 10, hp: 10, def: 10, crit: 10 },
      thanThucCapacity: 1000,
    };
  }, [externalStats, level, exp, reqExp, attrs.unassignedPoints]);

  const equippedItemsList = useMemo(() => {
    if (!equippedItems) return [];
    return Object.values(equippedItems).filter((it): it is Item => Boolean(it));
  }, [equippedItems]);

  const sheet: CompleteCharacterSheet = useMemo(() => {
    return calculateCharacterSheet(fallbackStats, equippedItemsList);
  }, [fallbackStats, equippedItemsList, attrs, level]);

  const unifiedPower = useMemo(() => {
    return calculateUnifiedCombatPower(fallbackStats, equippedItemsList, fallbackStats.element);
  }, [fallbackStats, equippedItemsList, attrs, level]);

  const imprintedItems = useMemo(() => {
    return equippedItemsList.filter((it) => Boolean(it.imprint));
  }, [equippedItemsList]);

  const handleAllocate = (key: AttributeKey, amount: number = 1) => {
    if (attrs.unassignedPoints < amount) return;
    soundEffects.playClick();
    playerLevelManager.allocatePoints(key, amount);
    if (onAddMessage) {
      onAddMessage(`➕ Đã cộng +${amount} điểm vào ${ATTRIBUTE_DEFS[key].name}!`);
    }
  };

  const handleAllocateAll = (key: AttributeKey) => {
    const pts = attrs.unassignedPoints;
    if (pts <= 0) return;
    soundEffects.playBreakthrough();
    playerLevelManager.allocatePoints(key, pts);
    if (onAddMessage) {
      onAddMessage(`⚡ Đã phân phối tất cả ${pts} điểm vào ${ATTRIBUTE_DEFS[key].name}!`);
    }
  };

  const handleReset = () => {
    const hasPill = resetPillCount > 0;
    if (!hasPill) {
      soundEffects.playShield();
      const err = "❌ Không đủ Đá Cường Hóa! Cần 5 Đá Cường Hóa cho mỗi lần Tẩy Điểm thuộc tính.";
      setResetMessage(err);
      if (onAddMessage) onAddMessage(err);
      return;
    }

    if (onConsumeResetPill && !onConsumeResetPill()) {
      soundEffects.playShield();
      setResetMessage("❌ Không đủ 5 Đá Cường Hóa để Tẩy Điểm!");
      return;
    }

    soundEffects.playBreakthrough();
    const res = playerLevelManager.resetAttributes(true);
    setResetMessage(res.message);
    if (onAddMessage) onAddMessage(res.message);
  };

  const handleRebirth = () => {
    if (!playerLevelManager.canRebirth()) {
      soundEffects.playShield();
      if (onAddMessage) onAddMessage("❌ Bạn chưa đạt cấp tối đa 200 để Chuyển Sinh!");
      return;
    }

    soundEffects.playLevelUp();
    const ok = playerLevelManager.rebirth();
    if (ok) {
      const msg = `🎉 CHUYỂN SINH THÀNH CÔNG! Đạt Chuyển Sinh Cấp ${playerLevelManager.rebirthCount}! Nhận +10 Tất Cả Thuộc Tính Vĩnh Viễn.`;
      setResetMessage(msg);
      if (onAddMessage) onAddMessage(msg);
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-4 sm:p-6 shadow-2xl max-w-5xl mx-auto flex flex-col gap-5 animate-fade-in select-none tabular-nums">
      {/* ================= HEADER BẢNG C ================= */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3.5 bg-gradient-to-br from-amber-500/20 to-amber-700/10 border border-amber-500/40 rounded-2xl text-amber-400 font-serif text-2xl font-bold shadow-lg">
            📜
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-serif font-black text-amber-300 tracking-wide uppercase">
                BẢNG THUỘC TÍNH NHÂN VẬT (BẢNG C)
              </h2>
              {rebirth > 0 && (
                <span className="bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-black text-caption px-2 py-0.5 rounded-full font-mono">
                  Chuyển Sinh [{rebirth}]
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                Cấp {level} / {playerLevelManager.maxLevel} ({getRealmInfo(level).fullName})
              </span>
              <span>&bull;</span>
              <span>
                Môn Phái:{" "}
                <strong className="text-amber-200">
                  {playerProfileManager.getData().monPhai || "Hoa Sơn (Thổ)"}
                </strong>
              </span>
              <span>&bull;</span>
              <span>
                Lực Chiến:{" "}
                <strong className="text-rose-400 font-mono">
                  {unifiedPower.combatPower.toLocaleString("vi-VN")}
                </strong>
              </span>
              <span>&bull;</span>
              <span className={`px-2 py-0.5 rounded border text-caption font-bold ${unifiedPower.breakdown.daoTamAlignment.badgeColor}`}>
                Đạo Tâm {unifiedPower.breakdown.daoTamScore > 0 ? `+${unifiedPower.breakdown.daoTamScore}` : unifiedPower.breakdown.daoTamScore} ({unifiedPower.breakdown.daoTamAlignment.label})
              </span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {import.meta.env.DEV && onBoostToLevel100 && (
            <button
              onClick={() => {
                playerLevelManager.setLevel100();
                onBoostToLevel100();
                soundEffects.playBreakthrough();
                if (onAddMessage) {
                  onAddMessage("⚡ Đã khởi tạo/đồng bộ nhân vật đạt Cấp 100 (Độ Kiếp Viên Mãn) để thử nghiệm bí tịch!");
                }
              }}
              className="px-3 py-2 bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-slate-950 font-serif font-black rounded-xl text-xs transition flex items-center gap-1.5 shadow-md active:scale-95 cursor-pointer"
              title="Khởi tạo/Đồng bộ nhân vật đạt Cấp 100 (Dev)"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Cấp 100 (Test Skills)</span>
            </button>
          )}

          <button
            onClick={handleReset}
            className="px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
            title="Tiêu hao 5 Đá Cường Hóa để hoàn trả toàn bộ điểm tiềm năng"
          >
            <RefreshCw className="w-3.5 h-3.5 text-rose-400" /> Tẩy Điểm ({resetPillCount} lượt)
          </button>
        </div>
      </div>

      {/* EXP Progress Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-1.5 shadow-inner">
        <div className="flex justify-between items-center text-xs font-mono">
          <span className="text-slate-300 font-bold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Căn Cơ Tu Vi & Tiến Trình EXP:
          </span>
          <span className="text-amber-300 font-bold">
            {exp.toLocaleString()} / {reqExp.toLocaleString()} ({expPercent}%)
          </span>
        </div>
        <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-emerald-400 to-cyan-400 transition-all duration-300 rounded-full"
            style={{ width: `${expPercent}%` }}
          />
        </div>
      </div>

      {resetMessage && (
        <div className="p-3 bg-slate-900 border border-amber-500/30 rounded-xl text-xs text-amber-300 font-mono">
          {resetMessage}
        </div>
      )}

      {/* ================= TAB NAVIGATION (4 NHÓM CHÍNH) ================= */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2 overflow-x-auto text-xs font-serif font-bold">
        <button
          onClick={() => {
            soundEffects.playClick();
            setActiveTab("ALL");
          }}
          className={`px-3 py-2 rounded-xl transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "ALL"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
          }`}
        >
          <Layers className="w-4 h-4 text-amber-400" />
          <span>TẤT CẢ (BẢNG C TỔNG HỢP)</span>
        </button>

        <button
          onClick={() => {
            soundEffects.playClick();
            setActiveTab("POTENTIAL");
          }}
          className={`px-3 py-2 rounded-xl transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "POTENTIAL"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
          }`}
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>1. ĐIỂM TIỀM NĂNG</span>
          {attrs.unassignedPoints > 0 && (
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          )}
        </button>

        <button
          onClick={() => {
            soundEffects.playClick();
            setActiveTab("GENERAL");
          }}
          className={`px-3 py-2 rounded-xl transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "GENERAL"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
          }`}
        >
          <Activity className="w-4 h-4 text-sky-400" />
          <span>2. CHỈ SỐ TỔNG QUAN</span>
        </button>

        <button
          onClick={() => {
            soundEffects.playClick();
            setActiveTab("RESISTS");
          }}
          className={`px-3 py-2 rounded-xl transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "RESISTS"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
          }`}
        >
          <Shield className="w-4 h-4 text-emerald-400" />
          <span>3. KHÁNG NGŨ HÀNH</span>
        </button>

        <button
          onClick={() => {
            soundEffects.playClick();
            setActiveTab("SPECIAL");
          }}
          className={`px-3 py-2 rounded-xl transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "SPECIAL"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span>4. THUỘC TÍNH ĐẶC BIỆT</span>
        </button>
      </div>

      {/* ================= NHÓM 1: ĐIỂM TIỀM NĂNG CƠ BẢN ================= */}
      {(activeTab === "ALL" || activeTab === "POTENTIAL") && (
        <div className="bg-slate-900/80 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">⚔️</span>
                <h3 className="font-serif font-black text-amber-300 text-sm sm:text-base tracking-wide uppercase">
                  NHÓM 1: ĐIỂM TIỀM NĂNG CƠ BẢN (4 CHỈ SỐ)
                </h3>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Khi lên cấp, người chơi nhận <strong className="text-amber-300">5 điểm tiềm năng</strong> để phân phối vào Sức Mạnh, Thân Pháp, Sinh Khí và Nội Lực.
              </p>
            </div>

            {/* Unassigned Points Badge */}
            <div className="flex items-center gap-2 bg-slate-950 border border-amber-500/50 px-3.5 py-1.5 rounded-xl shadow">
              <span className="text-xs text-slate-400 font-mono">Điểm Chưa Phân Phối:</span>
              <span className="text-base sm:text-lg font-black text-amber-400 font-mono">
                +{attrs.unassignedPoints}
              </span>
            </div>
          </div>

          {/* 4 Potential Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {(Object.keys(ATTRIBUTE_DEFS) as AttributeKey[]).map((key) => {
              const def = ATTRIBUTE_DEFS[key];
              let currentVal = attrs.sucManh;
              let bonusVal = sheet.potential.bonusSucManh;
              let effectDesc = `+${(attrs.sucManh * 2.5).toFixed(1)} Sát thương Ngoại công`;

              if (key === "THAN_PHAP") {
                currentVal = attrs.thanPhap;
                bonusVal = sheet.potential.bonusThanPhap;
                effectDesc = `+${attrs.thanPhap * 4} Độ chính xác, +${(attrs.thanPhap * 0.2).toFixed(1)}% Né tránh, +${(attrs.thanPhap * 0.15).toFixed(1)}% Tốc đánh`;
              } else if (key === "SINH_LUC") {
                currentVal = attrs.sinhLuc;
                bonusVal = sheet.potential.bonusSinhKhi;
                effectDesc = `+${attrs.sinhLuc * 20} Sinh Lực (HP) tối đa, +${attrs.sinhLuc * 5} Thể Lực (Stamina)`;
              } else if (key === "NOI_CONG") {
                currentVal = attrs.noiCong;
                bonusVal = sheet.potential.bonusNoiLuc;
                effectDesc = `+${attrs.noiCong * 15} Nội Lực (MP) tối đa, +${(attrs.noiCong * 2.5).toFixed(1)} Sát thương Nội công`;
              }

              const totalVal = currentVal + bonusVal;

              return (
                <div
                  key={key}
                  className="bg-slate-950/80 border border-slate-800 hover:border-amber-500/40 rounded-xl p-4 flex flex-col justify-between gap-3 transition shadow-md"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{def.icon}</span>
                        <div>
                          <span className="font-bold text-amber-300 text-sm">{def.name}</span>
                          <span className="text-caption text-slate-500 font-mono ml-2">
                            (Gốc {currentVal} {bonusVal > 0 && <span className="text-emerald-400">+{bonusVal} Trang bị</span>})
                          </span>
                        </div>
                      </div>
                      <span className="font-mono font-black text-xl text-white">
                        {totalVal}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 leading-snug">{def.description}</p>

                    <div className="text-caption text-emerald-400 font-mono bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                      ⚡ <strong>Hiệu quả hiện tại:</strong> {effectDesc}
                    </div>
                  </div>

                  {/* Allocation buttons */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      onClick={() => handleAllocate(key, 1)}
                      disabled={attrs.unassignedPoints < 1}
                      className="flex-1 bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-500/40 text-amber-300 font-bold py-1.5 rounded-lg text-xs transition flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> +1
                    </button>
                    <button
                      onClick={() => handleAllocate(key, 5)}
                      disabled={attrs.unassignedPoints < 5}
                      className="px-3 bg-amber-500/10 hover:bg-amber-500/20 disabled:opacity-40 border border-amber-500/30 text-amber-400 font-mono font-bold py-1.5 rounded-lg text-xs transition active:scale-95 cursor-pointer"
                    >
                      +5
                    </button>
                    <button
                      onClick={() => handleAllocate(key, 10)}
                      disabled={attrs.unassignedPoints < 10}
                      className="px-3 bg-amber-500/10 hover:bg-amber-500/20 disabled:opacity-40 border border-amber-500/30 text-amber-400 font-mono font-bold py-1.5 rounded-lg text-xs transition active:scale-95 cursor-pointer"
                    >
                      +10
                    </button>
                    <button
                      onClick={() => handleAllocateAll(key)}
                      disabled={attrs.unassignedPoints < 1}
                      className="px-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-300 font-mono text-xs py-1.5 rounded-lg transition active:scale-95 cursor-pointer font-bold"
                    >
                      Max
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= NHÓM 2: CHỈ SỐ NHÂN VẬT TỔNG QUAN (BẢNG C) ================= */}
      {(activeTab === "ALL" || activeTab === "GENERAL") && (
        <div className="bg-slate-900/80 border border-sky-500/30 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
          <div className="border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="text-xl">📊</span>
              <h3 className="font-serif font-black text-sky-300 text-sm sm:text-base tracking-wide uppercase">
                NHÓM 2: CHỈ SỐ NHÂN VẬT TỔNG QUAN (BẢNG C)
              </h3>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Toàn bộ chỉ số chiến đấu thực tế sau khi tính toán Sinh Lực, Nội Lực, Thể Lực, Lực Đánh, Độ Chính Xác, Né Tránh và Tốc Độ.
            </p>
          </div>

          {/* Vitals Gauges (HP, MP, Stamina) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Sinh Lực (HP) */}
            <div className="bg-slate-950 p-3 rounded-xl border border-rose-500/30 space-y-1.5">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-rose-400 font-bold flex items-center gap-1.5">
                  <Heart className="w-4 h-4 fill-rose-500 text-rose-500" /> Sinh Lực (HP):
                </span>
                <span className="text-slate-100 font-black">
                  {sheet.general.hp.current.toLocaleString()} / {sheet.general.hp.max.toLocaleString()}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-rose-600 to-rose-400 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((sheet.general.hp.current / (sheet.general.hp.max || 1)) * 100))}%`,
                  }}
                />
              </div>
              <div className="text-caption text-slate-500 font-mono">
                Tăng từ Sinh Khí &bull; Đạo Bào &bull; Mũ Bảo Quan
              </div>
            </div>

            {/* Nội Lực (MP) */}
            <div className="bg-slate-950 p-3 rounded-xl border border-sky-500/30 space-y-1.5">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-sky-400 font-bold flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 fill-sky-400 text-sky-400" /> Nội Lực (MP):
                </span>
                <span className="text-slate-100 font-black">
                  {sheet.general.mp.current.toLocaleString()} / {sheet.general.mp.max.toLocaleString()}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-sky-600 to-cyan-400 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((sheet.general.mp.current / (sheet.general.mp.max || 1)) * 100))}%`,
                  }}
                />
              </div>
              <div className="text-caption text-slate-500 font-mono">
                Tăng từ Nội Lực &bull; Ngọc Bội &bull; Pháp Bảo
              </div>
            </div>

            {/* Thể Lực (Stamina) */}
            <div className="bg-slate-950 p-3 rounded-xl border border-emerald-500/30 space-y-1.5">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-400" /> Thể Lực (Stamina):
                </span>
                <span className="text-slate-100 font-black">
                  {sheet.general.stamina.current.toLocaleString()} / {sheet.general.stamina.max.toLocaleString()}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-600 to-teal-400 rounded-full transition-all duration-300"
                  style={{ width: "100%" }}
                />
              </div>
              <div className="text-caption text-slate-500 font-mono">
                Dùng chạy nhanh &bull; Khinh công &bull; Đòn thể lực
              </div>
            </div>
          </div>

          {/* Combat Ratings Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            {/* Ngoại Công */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-caption flex items-center gap-1">
                <Swords className="w-3.5 h-3.5 text-amber-400" /> Tấn Công Ngoại Công
              </div>
              <div className="text-amber-300 font-black text-sm mt-1">
                {sheet.general.ngoaiCong.min.toLocaleString()} - {sheet.general.ngoaiCong.max.toLocaleString()}
              </div>
              <div className="text-caption text-slate-500 mt-0.5">Sức Mạnh + Vũ khí</div>
            </div>

            {/* Nội Công */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-caption flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-purple-400" /> Tấn Công Nội Công
              </div>
              <div className="text-purple-300 font-black text-sm mt-1">
                {sheet.general.noiCong.min.toLocaleString()} - {sheet.general.noiCong.max.toLocaleString()}
              </div>
              <div className="text-caption text-slate-500 mt-0.5">Nội Lực + Pháp bảo</div>
            </div>

            {/* Độ Chính Xác */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-caption flex items-center gap-1">
                <Crosshair className="w-3.5 h-3.5 text-cyan-400" /> Độ Chính Xác
              </div>
              <div className="text-cyan-300 font-black text-sm mt-1">
                {sheet.general.doChinhXac.toLocaleString()} <span className="text-caption text-slate-400">(~{sheet.general.accuracyPct}%)</span>
              </div>
              <div className="text-caption text-slate-500 mt-0.5">Quyết định tỷ lệ trúng</div>
            </div>

            {/* Né Tránh */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-caption flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-emerald-400" /> Tỷ Lệ Né Tránh
              </div>
              <div className="text-emerald-300 font-black text-sm mt-1">
                {sheet.general.neTranh.toLocaleString()} <span className="text-caption text-slate-400">(+{sheet.general.dodgePct}%)</span>
              </div>
              <div className="text-caption text-slate-500 mt-0.5">Giảm khả năng trúng đòn</div>
            </div>

            {/* Tốc Độ Đánh */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-caption flex items-center gap-1">
                <Timer className="w-3.5 h-3.5 text-amber-400" /> Tốc Độ Đánh
              </div>
              <div className="text-amber-200 font-black text-sm mt-1">
                {sheet.general.tocDoDanh}%
              </div>
              <div className="text-caption text-slate-500 mt-0.5">Nhịp độ ra đòn ngoại</div>
            </div>

            {/* Tốc Độ Xuất Chiêu */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-caption flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-sky-400" /> Tốc Độ Xuất Chiêu
              </div>
              <div className="text-sky-300 font-black text-sm mt-1">
                {sheet.general.tocDoXuatChieu}%
              </div>
              <div className="text-caption text-slate-500 mt-0.5">Nhịp độ niệm chú nội</div>
            </div>

            {/* Tốc Độ Di Chuyển */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-caption flex items-center gap-1">
                <Footprints className="w-3.5 h-3.5 text-emerald-400" /> Tốc Độ Di Chuyển
              </div>
              <div className="text-emerald-300 font-black text-sm mt-1">
                {sheet.general.tocDoDiChuyen}%
              </div>
              <div className="text-caption text-slate-500 mt-0.5">Chạy / Cưỡi ngựa</div>
            </div>

            {/* Thời Gian Phục Hồi */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-caption flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-rose-400" /> Thời Gian Phục Hồi (FHR)
              </div>
              <div className="text-rose-300 font-black text-sm mt-1">
                -{sheet.general.thoiGianPhucHoi}% <span className="text-caption text-slate-400">({sheet.general.fhrMs}ms)</span>
              </div>
              <div className="text-caption text-slate-500 mt-0.5">Giảm khựng khi dính đòn</div>
            </div>
          </div>
        </div>
      )}

      {/* ================= NHÓM 3: KHÁNG TÍNH NGŨ HÀNH (PHÒNG THỦ) ================= */}
      {(activeTab === "ALL" || activeTab === "RESISTS") && (
        <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">🛡️</span>
                <h3 className="font-serif font-black text-emerald-300 text-sm sm:text-base tracking-wide uppercase">
                  NHÓM 3: KHÁNG TÍNH NGŨ HÀNH (PHÒNG THỦ)
                </h3>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Khả năng chống chịu sát thương và hiệu ứng tương khắc từ 5 hệ Kim, Mộc, Thủy, Hỏa, Thổ.
              </p>
            </div>

            <div className="px-3 py-1 bg-slate-950 border border-emerald-500/40 rounded-xl text-xs font-mono text-emerald-300 font-bold">
              Trần Kháng Tối Đa: {sheet.resists.maxResistCap}%
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 text-xs font-mono">
            {/* Kháng Kim */}
            <div className="bg-slate-950 p-3 rounded-xl border border-amber-500/40 text-center space-y-1">
              <div className="text-amber-400 text-caption font-bold">⚔️ Kháng Kim</div>
              <div className="text-lg font-black text-amber-300">{sheet.resists.khangKim}%</div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full"
                  style={{ width: `${(sheet.resists.khangKim / sheet.resists.maxResistCap) * 100}%` }}
                />
              </div>
              <div className="text-caption text-slate-500">Giảm choáng/sát thương Kim</div>
            </div>

            {/* Kháng Mộc */}
            <div className="bg-slate-950 p-3 rounded-xl border border-emerald-500/40 text-center space-y-1">
              <div className="text-emerald-400 text-caption font-bold">🍃 Kháng Mộc</div>
              <div className="text-lg font-black text-emerald-300">{sheet.resists.khangMoc}%</div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full"
                  style={{ width: `${(sheet.resists.khangMoc / sheet.resists.maxResistCap) * 100}%` }}
                />
              </div>
              <div className="text-caption text-slate-500">Giảm thời gian trúng độc</div>
            </div>

            {/* Kháng Thủy */}
            <div className="bg-slate-950 p-3 rounded-xl border border-sky-500/40 text-center space-y-1">
              <div className="text-sky-400 text-caption font-bold">💧 Kháng Thủy</div>
              <div className="text-lg font-black text-sky-300">{sheet.resists.khangThuy}%</div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-400 rounded-full"
                  style={{ width: `${(sheet.resists.khangThuy / sheet.resists.maxResistCap) * 100}%` }}
                />
              </div>
              <div className="text-caption text-slate-500">Giảm thời gian làm chậm</div>
            </div>

            {/* Kháng Hỏa */}
            <div className="bg-slate-950 p-3 rounded-xl border border-rose-500/40 text-center space-y-1">
              <div className="text-rose-400 text-caption font-bold">🔥 Kháng Hỏa</div>
              <div className="text-lg font-black text-rose-300">{sheet.resists.khangHoa}%</div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-400 rounded-full"
                  style={{ width: `${(sheet.resists.khangHoa / sheet.resists.maxResistCap) * 100}%` }}
                />
              </div>
              <div className="text-caption text-slate-500">Giảm sát thương thiêu đốt</div>
            </div>

            {/* Kháng Thổ */}
            <div className="bg-slate-950 p-3 rounded-xl border border-orange-500/40 text-center space-y-1">
              <div className="text-orange-400 text-caption font-bold">🛡️ Kháng Thổ</div>
              <div className="text-lg font-black text-orange-300">{sheet.resists.khangTho}%</div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-400 rounded-full"
                  style={{ width: `${(sheet.resists.khangTho / sheet.resists.maxResistCap) * 100}%` }}
                />
              </div>
              <div className="text-caption text-slate-500">Giảm choáng/sát thương Thổ</div>
            </div>

            {/* Kháng Tất Cả */}
            <div className="bg-slate-950 p-3 rounded-xl border border-purple-500/40 text-center space-y-1">
              <div className="text-purple-400 text-caption font-bold">✨ Kháng Tất Cả</div>
              <div className="text-lg font-black text-purple-300">+{sheet.resists.khangTatCa}%</div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-400 rounded-full"
                  style={{ width: `${(sheet.resists.khangTatCa / sheet.resists.maxResistCap) * 100}%` }}
                />
              </div>
              <div className="text-caption text-slate-500">Cộng đều cho cả 5 hệ</div>
            </div>
          </div>
        </div>
      )}

      {/* ================= NHÓM 4: CÁC THUỘC TÍNH ĐẶC BIỆT TRÊN TRANG BỊ ================= */}
      {(activeTab === "ALL" || activeTab === "SPECIAL") && (
        <div className="bg-slate-900/80 border border-purple-500/30 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
          <div className="border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="text-xl">✨</span>
              <h3 className="font-serif font-black text-purple-300 text-sm sm:text-base tracking-wide uppercase">
                NHÓM 4: CÁC THUỘC TÍNH ĐẶC BIỆT TRÊN TRANG BỊ (OPTION DÒNG ẨN/HIỆN)
              </h3>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Tổng hợp dòng option kích hoạt từ trang bị: sát thương nguyên tố, hút máu/mana, hiệu ứng khống chế, phản đòn và may mắn.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs font-mono">
            {/* Sát thương vật lý */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400 text-caption">⚔️ Sát Thương Vật Lý (Ngoại/Nội)</div>
              <div className="text-amber-300 font-bold text-sm">
                +{sheet.specialOptions.satThuongVatLyFlat} điểm (+{sheet.specialOptions.satThuongVatLyPct}%)
              </div>
              <p className="text-caption text-slate-500">Tăng trực tiếp vào uy lực đòn đánh</p>
            </div>

            {/* Sát thương Băng / Độc / Hỏa / Lôi */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400 text-caption">❄️ Sát Thương Nguyên Tố Kèm Hiệu Ứng</div>
              <div className="text-sky-300 font-bold text-xs space-y-0.5">
                <div>Băng Sát: +{sheet.specialOptions.satThuongBang.damage} (Làm chậm {sheet.specialOptions.satThuongBang.durationSec}s)</div>
                <div>Độc Sát: +{sheet.specialOptions.satThuongDoc.damage} (Rút máu {sheet.specialOptions.satThuongDoc.durationSec}s)</div>
                <div>Hỏa Sát: +{sheet.specialOptions.satThuongHoa.damage} &bull; Lôi: +{sheet.specialOptions.satThuongLoi.damage}</div>
              </div>
            </div>

            {/* Hút Sinh Lực & Nội Lực */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400 text-caption">🩸 Hút Sinh Lực & Hút Nội Lực</div>
              <div className="text-rose-300 font-bold text-sm">
                Hút Máu: +{sheet.specialOptions.hutSinhLucPct}% &bull; Hút MP: +{sheet.specialOptions.hutNoiLucPct}%
              </div>
              <p className="text-caption text-slate-500">Hồi phục máu/mana mỗi khi gây sát thương</p>
            </div>

            {/* Làm Chậm & Làm Choáng */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400 text-caption">🌀 Làm Chậm & Làm Choáng</div>
              <div className="text-cyan-300 font-bold text-sm">
                Làm Chậm: +{sheet.specialOptions.lamChamPct}% &bull; Choáng: +{sheet.specialOptions.lamChoang.percent}%
              </div>
              <p className="text-caption text-slate-500">Giảm tốc đối phương và khiến địch đứng hình</p>
            </div>

            {/* Bật Lui & Định Thân */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400 text-caption">⚡ Bật Lui & Định Thân (Khống Chế)</div>
              <div className="text-emerald-300 font-bold text-sm">
                Bật Lui: +{sheet.specialOptions.batLuiPct}% &bull; Định Thân: +{sheet.specialOptions.dinhThanPct}%
              </div>
              <p className="text-caption text-slate-500">Hiệu ứng khống chế từ kỹ năng và trang bị</p>
            </div>

            {/* Phản Đòn Cận Chiến & Tầm Xa */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400 text-caption">🛡️ Phản Đòn Cận Chiến & Tầm Xa</div>
              <div className="text-amber-200 font-bold text-sm">
                Cận: +{sheet.specialOptions.phanDonCanChienPct}% &bull; Xa: +{sheet.specialOptions.phanDonTamXaPct}%
              </div>
              <p className="text-caption text-slate-500">Phản lại một phần sát thương nhận từ kẻ địch</p>
            </div>

            {/* Giảm Phục Hồi & Giảm Choáng */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400 text-caption">⏱️ Giảm Phục Hồi & Giảm Choáng</div>
              <div className="text-purple-300 font-bold text-sm">
                FHR: -{sheet.specialOptions.giamThoiGianPhucHoiPct}% &bull; Choáng: -{sheet.specialOptions.giamThoiGianChoangPct}%
              </div>
              <p className="text-caption text-slate-500">Giảm thời gian bất động khi bị tấn công</p>
            </div>

            {/* May Mắn Rơi Đồ */}
            <div className="bg-slate-950 p-3 rounded-xl border border-amber-500/40 space-y-1">
              <div className="text-amber-400 text-caption flex items-center gap-1">
                <Clover className="w-3.5 h-3.5" /> May Mắn Săn Boss & Rơi Đồ
              </div>
              <div className="text-amber-300 font-black text-sm">
                +{sheet.specialOptions.mayMan} Điểm May Mắn
              </div>
              <p className="text-caption text-slate-500">Tăng tỷ lệ rơi đồ ngon khi diệt quái/Boss</p>
            </div>

            {/* Xuyên Giáp & Miễn Sát Thương */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400 text-caption">🎯 Xuyên Giáp & Miễn Sát Thương</div>
              <div className="text-emerald-300 font-bold text-sm">
                Xuyên Giáp: +{sheet.specialOptions.xuyenGiapPct}% &bull; Miễn ST: +{sheet.specialOptions.mienSatThuongPct}%
              </div>
              <p className="text-caption text-slate-500">Bỏ qua phòng thủ địch & triệt tiêu sát thương</p>
            </div>
          </div>
        </div>
      )}

      {/* ================= HỆ THỐNG PHỤ TRỢ: BIỂU ĐỒ & BUFF MÔN PHÁI ================= */}
      {/* ELEMENTAL MASTERY RADAR CHART (BIỂU ĐỒ TINH THÔNG NGŨ HÀNH) */}
      <ElementalMasteryChart />

      {/* PERMANENT SECT BUFF INDICATOR (BẢO HỘ THUỘC TÍNH MÔN PHÁI VĨNH VIỄN) */}
      {(() => {
        const profile = playerProfileManager.getData();
        const buff = getSectBuff(profile.monPhai);
        return (
          <div className="bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-amber-500/30 rounded-xl p-4 space-y-2 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <h3 className="font-serif font-bold text-amber-300 text-sm uppercase tracking-wide">
                  BUFF MÔN PHÁI VĨNH VIỄN: {buff.sectName} ({buff.element})
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold border border-emerald-500/40">
                KÍCH HOẠT VĨNH VIỄN
              </span>
            </div>

            <p className="text-xs text-slate-300">
              ✨ <strong>Truyền Thừa Môn Phái:</strong> {buff.title} —{" "}
              <span className="text-amber-300 font-bold">{buff.scalingDesc}</span>
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs pt-1">
              {buff.atkBonusPct > 0 && (
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 flex justify-between items-center">
                  <span className="text-slate-400">⚔️ ATK Buff:</span>
                  <span className="text-amber-300 font-bold">+{(buff.atkBonusPct * 100).toFixed(0)}%</span>
                </div>
              )}
              {buff.hpBonusPct > 0 && (
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 flex justify-between items-center">
                  <span className="text-slate-400">❤️ HP Buff:</span>
                  <span className="text-emerald-400 font-bold">+{(buff.hpBonusPct * 100).toFixed(0)}%</span>
                </div>
              )}
              {buff.defBonusPct > 0 && (
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 flex justify-between items-center">
                  <span className="text-slate-400">🛡️ DEF Buff:</span>
                  <span className="text-cyan-400 font-bold">+{(buff.defBonusPct * 100).toFixed(0)}%</span>
                </div>
              )}
              {buff.critBonusPct > 0 && (
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 flex justify-between items-center">
                  <span className="text-slate-400">⚡ CRIT Buff:</span>
                  <span className="text-purple-400 font-bold">+{(buff.critBonusPct * 100).toFixed(0)}%</span>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ACHIEVEMENT & TITLE PERMANENT BUFF + ACTIVE SECT SET BONUSES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/70 border border-amber-500/30 rounded-xl p-4 space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="font-serif font-bold text-amber-300 text-xs uppercase tracking-wide">
                THÀNH TỰU & DANH HIỆU ĐANG KÍCH HOẠT
              </h3>
            </div>
            <span className="text-caption font-mono tabular-nums px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
              {sheet.achievementBonuses.claimedCount}/{sheet.achievementBonuses.totalCount} Mốc
            </span>
          </div>
          <div className="text-xs text-slate-300 font-mono">
            Danh hiệu:{" "}
            <span className="text-amber-200 font-bold">
              {sheet.achievementBonuses.equippedTitle || "Chưa đeo danh hiệu"}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs tabular-nums">
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">Công:</span>
              <span className="text-amber-300 font-bold">+{sheet.achievementBonuses.atkBonusPct}%</span>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">Thủ / HP:</span>
              <span className="text-emerald-300 font-bold">+{sheet.achievementBonuses.defBonusPct}% / +{sheet.achievementBonuses.hpBonusPct}%</span>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">Bạo Kích:</span>
              <span className="text-rose-300 font-bold">+{sheet.achievementBonuses.critBonusPct}%</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/70 border border-indigo-500/30 rounded-xl p-4 space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-400" />
              <h3 className="font-serif font-bold text-indigo-300 text-xs uppercase tracking-wide">
                HIỆU ỨNG BỘ TRANG BỊ TÔNG MÔN ({sheet.sectSetDescriptions.length + sheet.activeSets.length})
              </h3>
            </div>
          </div>
          {sheet.sectSetDescriptions.length === 0 && sheet.activeSets.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-2">
              Trang bị đủ 2, 3, 5 hoặc 7 món cùng bộ môn phái/thần binh để kích hoạt thuộc tính ẩn.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1 text-xs">
              {sheet.sectSetDescriptions.map((desc, idx) => (
                <div key={`sect-${idx}`} className="bg-slate-950/90 border border-indigo-500/25 rounded-lg px-2.5 py-1.5 text-indigo-200">
                  {desc}
                </div>
              ))}
              {sheet.activeSets.map((st, idx) => (
                <div key={`named-${idx}`} className="bg-slate-950/90 border border-amber-500/25 rounded-lg px-2.5 py-1.5 text-amber-200">
                  <span className="font-bold">[{st.setName}] ({st.equippedCount} món):</span>{" "}
                  {st.activeBonuses.map((b) => `${b.title}: ${b.summary}`).join(" • ")}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* UNIFIED COMBAT POWER & LINH ẤN NGŨ HÀNH SUMMARY */}
      <div className="bg-slate-900/75 border border-cyan-500/30 rounded-xl p-4 space-y-2.5 shadow-lg tabular-nums">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <h3 className="font-serif font-bold text-cyan-300 text-xs uppercase tracking-wide">
              CHIẾN LỰC THỰC CHIẾN &amp; LINH ẤN / BẢO NGỌC ({imprintedItems.length} Ấn · {sheet.socketedGemCount} Ngọc)
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/35 text-cyan-200 font-mono text-xs font-black">
            Chiến Lực: {unifiedPower.combatPower.toLocaleString("vi-VN")}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between">
            <span className="text-slate-400">Tổng Công:</span>
            <span className="text-amber-300 font-bold">{unifiedPower.totalAtk.toLocaleString("vi-VN")}</span>
          </div>
          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between">
            <span className="text-slate-400">Tổng Thủ:</span>
            <span className="text-cyan-300 font-bold">{unifiedPower.totalDef.toLocaleString("vi-VN")}</span>
          </div>
          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between">
            <span className="text-slate-400">Sinh Lực:</span>
            <span className="text-emerald-300 font-bold">{unifiedPower.totalHp.toLocaleString("vi-VN")}</span>
          </div>
          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex justify-between">
            <span className="text-slate-400">Bạo Kích:</span>
            <span className="text-rose-300 font-bold">{unifiedPower.totalCrit.toFixed(1)}%</span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-caption">
          <div className="bg-slate-950/90 border border-emerald-500/25 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-emerald-300 font-bold">
              🤝 Đồng Hành ({sheet.companionSynergy.partyCount}/2):
            </span>
            <span className="text-slate-200">
              +{sheet.companionSynergy.atkBonus} Công · +{sheet.companionSynergy.defBonus} Thủ · +{sheet.companionSynergy.hpBonus} HP
            </span>
          </div>
          <div className="bg-slate-950/90 border border-rose-500/25 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-rose-300 font-bold">
              📖 Đồ Giám Trảm Yêu ({sheet.bossMastery.defeatedUniqueBosses} Boss):
            </span>
            <span className="text-slate-200">
              +{sheet.bossMastery.bossDmgBonusPct}% ST Boss · +{sheet.bossMastery.allStatBonusPct}% Toàn Chỉ Số
            </span>
          </div>
        </div>
        {imprintedItems.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1 text-caption font-mono">
            {imprintedItems.map((it) => (
              <span
                key={`imp_${it.id}`}
                className="px-2 py-0.5 rounded bg-slate-950 border border-cyan-500/30 text-cyan-200"
              >
                {it.imprint?.icon} {it.imprint?.name} ({it.name})
              </span>
            ))}
          </div>
        )}

        {/* Nguồn Sức Mạnh & Quy Ước Cộng / Nhân */}
        <div className="mt-3 pt-3 border-t border-slate-800 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-serif font-bold text-amber-300 uppercase tracking-wide">
              Nguồn Sức Mạnh &amp; Quy Ước Cộng / Nhân
            </h4>
            <span className="text-caption font-mono text-slate-400">
              Hệ số nhân: ATK ×{unifiedPower.breakdown.atkMult} · DEF ×{unifiedPower.breakdown.defMult} · HP ×{unifiedPower.breakdown.hpMult}
            </span>
          </div>
          <p className="text-caption text-slate-300 bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-2">
            {unifiedPower.breakdown.ruleText}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-caption font-mono">
            {unifiedPower.breakdown.sources.map((src) => (
              <div
                key={src.label}
                className="bg-slate-950/90 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
              >
                <span className="text-slate-300 font-semibold">{src.label}</span>
                {src.note ? (
                  <span className="text-amber-300 text-right">{src.note}</span>
                ) : (
                  <span className="text-slate-200">
                    +{src.flatAtk.toLocaleString("vi-VN")} Công · +{src.flatDef.toLocaleString("vi-VN")} Thủ · +{src.flatHp.toLocaleString("vi-VN")} HP
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="text-caption font-mono text-emerald-300 bg-emerald-950/25 border border-emerald-500/30 rounded-lg px-3 py-2">
            {unifiedPower.breakdown.daoTamAlignment.desc}
          </div>
        </div>
      </div>

      {/* Free Talents (Thiên Phú Tự Tại) Section */}
      <div className="bg-slate-900/60 border border-amber-500/30 p-4 rounded-xl shadow-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">✨</span>
              <h3 className="font-bold text-amber-300 text-sm tracking-wide">
                HỆ THỐNG THIÊN PHÚ TỰ TẠI
              </h3>
              {externalStats && getUnclaimedMilestones(externalStats.level, externalStats.selectedTalents).length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-caption bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold">
                  Có thể chọn mới!
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Các cột mốc Cấp 5, 10, 15... cho phép ngộ đạo 1 trong 3 kỹ năng bị động cực phẩm, định hình phong cách chiến đấu.
            </p>
          </div>
          {onOpenFreeTalentsModal && (
            <button
              onClick={onOpenFreeTalentsModal}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-md transition transform active:scale-95 flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Thiết Lập Thiên Phú</span>
            </button>
          )}
        </div>

        {/* Milestone Slots */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {TALENT_MILESTONES.map((milestone) => {
            const isUnlocked = externalStats ? externalStats.level >= milestone.level : level >= milestone.level;
            const selectedTalentId = externalStats?.selectedTalents?.[milestone.level];
            const talent = selectedTalentId ? ALL_FREE_TALENTS.find((t) => t.id === selectedTalentId) : null;

            return (
              <div
                key={milestone.level}
                onClick={onOpenFreeTalentsModal}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  !isUnlocked
                    ? "bg-slate-950/40 border-slate-800/60 opacity-60"
                    : talent
                    ? "bg-amber-950/20 border-amber-500/40 hover:border-amber-400/70 shadow-sm"
                    : "bg-slate-950/80 border-dashed border-rose-500/60 hover:border-rose-400"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono font-bold text-amber-400">
                    Cột Mốc Cấp {milestone.level}
                  </span>
                  <span
                    className={`text-caption px-1.5 py-0.5 rounded font-bold ${
                      !isUnlocked
                        ? "bg-slate-800 text-slate-400"
                        : talent
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                    }`}
                  >
                    {!isUnlocked ? "Chưa mở" : talent ? "Đã Chọn" : "Chưa Chọn"}
                  </span>
                </div>

                {talent ? (
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-amber-200 text-xs mb-1">
                      <span>{talent.icon}</span>
                      <span className="truncate">{talent.name}</span>
                    </div>
                    <p className="text-caption text-slate-300 leading-snug line-clamp-2">
                      {talent.description}
                    </p>
                  </div>
                ) : isUnlocked ? (
                  <div className="text-center py-2 text-xs text-rose-300 font-medium">
                    👉 Nhấn để chọn 1 trong 3 kỹ năng
                  </div>
                ) : (
                  <div className="text-center py-2 text-xs text-slate-500">
                    🔒 Đạt Cấp {milestone.level} để kích hoạt
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Vạn Kiếm Quy Tông (Level 100 Ultimate Bí Tịch) Mastery Section */}
      <VKQTDisplay onOpenScreen={onOpenVkqtScreen} />

      {/* Rebirth (Chuyển Sinh) Action */}
      {level >= playerLevelManager.maxLevel && (
        <div className="bg-gradient-to-r from-amber-500/20 via-rose-500/20 to-purple-500/20 border border-amber-500/50 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-amber-300 text-sm">🌟 CHUYỂN SINH CẢNH GIỚI (Cấp 200 Max)</h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Reset cấp độ về 1, nhận vĩnh viễn +10 Tất Cả Thuộc Tính & +10 Điểm Kỹ Năng!
            </p>
          </div>
          <button
            onClick={handleRebirth}
            className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-600 hover:to-rose-700 text-slate-950 font-black text-xs rounded-xl shadow-lg transition transform active:scale-95 cursor-pointer"
          >
            Tiến Hành Chuyển Sinh
          </button>
        </div>
      )}
    </div>
  );
}

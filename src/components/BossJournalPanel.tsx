/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { bossJournalManager, BossRecord } from "../utils/BossJournalManager";
import { ElementType } from "../types";
import { getBossDialogue } from "../utils/storyEngine";
import {
  BookOpen,
  Trophy,
  Zap,
  Timer,
  Skull,
  Shield,
  Swords,
  Flame,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Award,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Target
} from "lucide-react";

interface BossJournalPanelProps {
  onAddMessage?: (msg: string) => void;
}

export const BossJournalPanel: React.FC<BossJournalPanelProps> = ({ onAddMessage }) => {
  const [records, setRecords] = useState<BossRecord[]>(bossJournalManager.getAllRecords());
  const [selectedBossId, setSelectedBossId] = useState<string>(records[0]?.bossId || "boss_id_99");
  const [elementFilter, setElementFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const unsub = bossJournalManager.subscribe(() => {
      setRecords(bossJournalManager.getAllRecords());
    });
    return unsub;
  }, []);

  const totalKills = bossJournalManager.getTotalKills();
  const totalEncounters = bossJournalManager.getTotalEncountered();
  const totalBossTypes = records.length;
  const defeatedBossTypes = records.filter((r) => r.totalKills > 0).length;
  const mastery = bossJournalManager.getMasteryBonuses();

  // Best fastest kill across all bosses
  const allFastestTimes = records
    .map((r) => r.fastestKillSeconds)
    .filter((t): t is number => t !== null);
  const bestOverallKillTime = allFastestTimes.length > 0 ? Math.min(...allFastestTimes) : null;

  const filteredRecords = records.filter((r) => {
    const matchElement = elementFilter === "ALL" || r.element === elementFilter;
    const matchSearch = r.bossName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchElement && matchSearch;
  });

  const activeRecord = records.find((r) => r.bossId === selectedBossId) || records[0];

  const getElementBadge = (el: ElementType) => {
    switch (el) {
      case ElementType.KIM:
        return { name: "Kim", color: "text-amber-300 bg-amber-950/60 border-amber-500/40", icon: "🗡️" };
      case ElementType.MOC:
        return { name: "Mộc", color: "text-emerald-300 bg-emerald-950/60 border-emerald-500/40", icon: "🌿" };
      case ElementType.THUY:
        return { name: "Thủy", color: "text-cyan-300 bg-cyan-950/60 border-cyan-500/40", icon: "💧" };
      case ElementType.HOA:
        return { name: "Hỏa", color: "text-rose-300 bg-rose-950/60 border-rose-500/40", icon: "🔥" };
      case ElementType.THO:
        return { name: "Thổ", color: "text-orange-300 bg-orange-950/60 border-orange-500/40", icon: "⛰️" };
    }
  };

  const getDifficultyBadge = (diff: BossRecord["highestDifficultyCleared"]) => {
    switch (diff) {
      case "NORMAL":
        return { name: "Thường", color: "text-slate-300 border-slate-700 bg-slate-900" };
      case "HARD":
        return { name: "Khó", color: "text-amber-300 border-amber-500/50 bg-amber-950/50" };
      case "NIGHTMARE":
        return { name: "Ác Mộng", color: "text-rose-400 border-rose-500/50 bg-rose-950/50" };
      case "HELL":
        return { name: "Địa Ngục", color: "text-purple-400 border-purple-500/50 bg-purple-950/50" };
      case "CHALLENGE":
        return { name: "Thách Thức", color: "text-yellow-300 border-yellow-400 bg-yellow-950/60" };
      default:
        return { name: "Chưa Vượt", color: "text-slate-500 border-slate-800 bg-slate-950" };
    }
  };

  return (
    <div className="w-full space-y-4 animate-fade-in select-none text-slate-200 tabular-nums">
      {/* Top Banner Overview Metrics */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 p-4 rounded-2xl border border-amber-500/30 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-inner">
                <BookOpen className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-base font-serif font-black text-amber-300 uppercase tracking-wide flex items-center gap-2">
                  Yêu Ma Ký Sự (Boss Journal)
                </h3>
                <p className="text-xs text-slate-400 font-serif">
                  Hồ sơ chiến tích đối đầu các Yêu Vương &amp; Lôi Kiếp trong tam giới.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex flex-col items-center">
              <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                <Skull className="w-3 h-3 text-rose-400" /> Tổng Trảm Diệt
              </span>
              <span className="text-lg font-mono font-black text-rose-400 mt-0.5">
                {totalKills} <span className="text-caption font-serif text-slate-500 font-normal">lần</span>
              </span>
            </div>

            <div className="bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex flex-col items-center">
              <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                <Target className="w-3 h-3 text-amber-400" /> Loại Đã Trảm
              </span>
              <span className="text-lg font-mono font-black text-amber-300 mt-0.5">
                {defeatedBossTypes}/{totalBossTypes}
              </span>
            </div>

            <div className="bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex flex-col items-center">
              <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                <Timer className="w-3 h-3 text-cyan-400" /> Trảm Nhanh Nhất
              </span>
              <span className="text-lg font-mono font-black text-cyan-300 mt-0.5">
                {bossJournalManager.formatTime(bestOverallKillTime)}
              </span>
            </div>

            <div className="bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex flex-col items-center">
              <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-400" /> Tỷ Lệ Thắng
              </span>
              <span className="text-lg font-mono font-black text-emerald-300 mt-0.5">
                {totalEncounters > 0 ? Math.round((totalKills / totalEncounters) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>

        {/* Permanent Đồ Giám Trảm Yêu Buff Strip */}
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs font-mono relative z-10">
          <div className="flex items-center gap-1.5 text-amber-300 font-bold">
            <Award className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Hào Quang Đồ Giám (Vĩnh Viễn):</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-slate-200">
            <span>⚔️ Sát Thương Boss: <strong className="text-rose-300">+{mastery.bossDmgBonusPct}%</strong></span>
            <span className="text-slate-600">·</span>
            <span>🛡️ Toàn Thuộc Tính: <strong className="text-emerald-300">+{mastery.allStatBonusPct}%</strong></span>
            <span className="text-slate-600">·</span>
            <span>🪙 Vàng Săn Boss: <strong className="text-amber-300">+{mastery.goldDropBonusPct}%</strong></span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Element Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 max-w-full">
          <button
            id="filter-element-all"
            onClick={() => setElementFilter("ALL")}
            aria-label="Lọc tất cả hệ"
            className={`px-3 py-1 rounded-lg text-xs font-serif font-bold transition cursor-pointer border shrink-0 ${
              elementFilter === "ALL"
                ? "bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
            }`}
          >
            Tất Cả Hệ ({records.length})
          </button>
          {[ElementType.KIM, ElementType.MOC, ElementType.THUY, ElementType.HOA, ElementType.THO].map((el) => {
            const badge = getElementBadge(el);
            const count = records.filter((r) => r.element === el).length;
            const isAct = elementFilter === el;
            return (
              <button
                key={el}
                id={`filter-element-${el}`}
                onClick={() => setElementFilter(el)}
                aria-label={`Lọc hệ ${badge.name}`}
                className={`px-2.5 py-1 rounded-lg text-xs font-serif font-bold transition cursor-pointer border flex items-center gap-1 shrink-0 ${
                  isAct
                    ? `${badge.color} shadow-md`
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}
              >
                <span>{badge.icon}</span>
                <span>Hệ {badge.name}</span>
                <span className="text-caption opacity-70">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[200px] flex-1 sm:flex-none">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="input-search-boss-journal"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tên Yêu Vương..."
            aria-label="Tìm tên Yêu Vương"
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* Main Journal Layout: Left List + Right Detailed Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Boss Selection Cards List */}
        <div className="lg:col-span-5 space-y-2 max-h-[520px] overflow-y-auto pr-1">
          {filteredRecords.length === 0 ? (
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-8 text-center text-slate-500 font-serif">
              Không tìm thấy hồ sơ Yêu Vương phù hợp.
            </div>
          ) : (
            filteredRecords.map((boss) => {
              const isSelected = boss.bossId === selectedBossId;
              const elBadge = getElementBadge(boss.element);
              const isKilled = boss.totalKills > 0;

              return (
                <div
                  key={boss.bossId}
                  onClick={() => setSelectedBossId(boss.bossId)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-slate-900/90 border-amber-500/70 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/30"
                      : "bg-slate-950/80 border-slate-800/90 hover:border-slate-700 hover:bg-slate-900/50"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-2xl shadow-inner shrink-0 relative">
                      {boss.icon}
                      {isKilled && (
                        <div className="absolute -bottom-1 -right-1 bg-emerald-600 rounded-full p-0.5 border border-slate-950" title="Đã từng trảm diệt">
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-sm font-serif font-black text-slate-100 truncate">
                          {boss.bossName}
                        </h4>
                        <span className={`text-caption px-1.5 py-0.2 rounded border font-bold ${elBadge.color}`}>
                          {elBadge.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-caption font-mono text-slate-400 mt-1">
                        <span className="flex items-center gap-0.5 text-rose-300">
                          <Skull className="w-2.5 h-2.5" /> Trảm: {boss.totalKills}
                        </span>
                        <span className="flex items-center gap-0.5 text-cyan-300">
                          <Timer className="w-2.5 h-2.5" /> {bossJournalManager.formatTime(boss.fastestKillSeconds)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <ChevronRight className={`w-4 h-4 transition ${isSelected ? "text-amber-400 translate-x-0.5" : "text-slate-600"}`} />
                </div>
              );
            })
          )}
        </div>

        {/* Right: Detailed Selected Boss Dossier */}
        <div className="lg:col-span-7">
          {activeRecord ? (
            <div className="bg-slate-950/90 border border-amber-500/30 rounded-2xl p-4.5 space-y-4 shadow-2xl relative overflow-hidden">
              {/* Header with Title and Element */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/40 flex items-center justify-center text-3xl shadow-lg">
                    {activeRecord.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-serif font-black text-amber-300">
                        {activeRecord.bossName}
                      </h3>
                      <span className={`text-caption px-2 py-0.5 rounded-full border font-bold ${getElementBadge(activeRecord.element).color}`}>
                        Hệ {getElementBadge(activeRecord.element).name}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-serif mt-0.5">
                      Khắc chế: <span className="text-amber-400 font-bold">Hệ {getElementBadge(activeRecord.weakness).name}</span> (Gây thêm 35% sát thương)
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-caption font-serif text-slate-400 block">Độ Khó Đỉnh Cao</span>
                  <span className={`text-xs px-2 py-0.5 rounded border font-mono font-bold inline-block mt-0.5 ${getDifficultyBadge(activeRecord.highestDifficultyCleared).color}`}>
                    {getDifficultyBadge(activeRecord.highestDifficultyCleared).name}
                  </span>
                </div>
              </div>

              {/* 4 Stat Breakdown Blocks */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {/* 1. Fastest Kill */}
                <div className="bg-slate-900/80 p-2.5 rounded-xl border border-cyan-500/30 flex flex-col justify-between">
                  <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                    <Timer className="w-3 h-3 text-cyan-400" /> Trảm Nhanh Nhất
                  </span>
                  <div className="text-base font-mono font-black text-cyan-300 mt-1">
                    {bossJournalManager.formatTime(activeRecord.fastestKillSeconds)}
                  </div>
                  <span className="text-caption font-serif text-slate-500">
                    {activeRecord.fastestKillSeconds ? "Kỷ lục hoàn hảo" : "Chưa lập kỷ lục"}
                  </span>
                </div>

                {/* 2. Total Kills */}
                <div className="bg-slate-900/80 p-2.5 rounded-xl border border-rose-500/30 flex flex-col justify-between">
                  <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                    <Skull className="w-3 h-3 text-rose-400" /> Số Lần Trảm
                  </span>
                  <div className="text-base font-mono font-black text-rose-300 mt-1">
                    {activeRecord.totalKills} <span className="text-xs font-normal text-slate-400">/ {activeRecord.totalEncountered}</span>
                  </div>
                  <span className="text-caption font-serif text-emerald-400 font-bold">
                    Tỷ lệ thắng: {activeRecord.totalEncountered > 0 ? Math.round((activeRecord.totalKills / activeRecord.totalEncountered) * 100) : 0}%
                  </span>
                </div>

                {/* 3. Max Damage Single Hit */}
                <div className="bg-slate-900/80 p-2.5 rounded-xl border border-amber-500/30 flex flex-col justify-between">
                  <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-400" /> Bạo Kích Đỉnh
                  </span>
                  <div className="text-base font-mono font-black text-amber-300 mt-1">
                    {(activeRecord.highestDamageSingleHit || 0).toLocaleString("vi-VN")}
                  </div>
                  <span className="text-caption font-serif text-slate-500">
                    Sát thương 1 đòn
                  </span>
                </div>

                {/* 4. First Kill Date */}
                <div className="bg-slate-900/80 p-2.5 rounded-xl border border-emerald-500/30 flex flex-col justify-between">
                  <span className="text-caption font-serif text-slate-400 flex items-center gap-1">
                    <Award className="w-3 h-3 text-emerald-400" /> Lần Đầu Trảm
                  </span>
                  <div className="text-xs font-mono font-bold text-emerald-300 mt-1 truncate">
                    {activeRecord.firstKilledAt || "Chưa trảm"}
                  </div>
                  <span className="text-caption font-serif text-slate-500">
                    Gần nhất: {activeRecord.lastEncounteredAt || "--"}
                  </span>
                </div>
              </div>

              {/* Lore & Strategy Advice */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-caption font-serif font-bold text-amber-300 uppercase tracking-wide">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Yêu Ma Ký Sự &amp; Động Cơ Nhân Vật
                </div>
                {(() => {
                  const bDialogue = getBossDialogue(activeRecord.bossId);
                  return (
                    <div className="space-y-2">
                      {bDialogue && (
                        <div className="text-body font-serif font-bold text-amber-200">
                          {bDialogue.personalName}
                        </div>
                      )}
                      <p className="text-body font-serif text-slate-300 leading-relaxed italic">
                        "{activeRecord.description}"
                      </p>
                      {bDialogue && (
                        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 space-y-1 text-caption text-slate-300">
                          <div>
                            <strong className="text-rose-300">Động cơ:</strong> {bDialogue.motive}
                          </div>
                          <div className="italic text-amber-200/90">
                            "{bDialogue.preBattleLines[0]}"
                          </div>
                          {activeRecord.totalKills > 0 && bDialogue.postBattleLines[0] && (
                            <div className="italic text-emerald-300/90">
                              "{bDialogue.postBattleLines[0]}"
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-caption font-serif">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-cyan-400" /> Khuyên dùng: Ngũ Hành Tương Khắc ({getElementBadge(activeRecord.weakness).name})
                  </span>
                  <button
                    id="btn-remember-strategy"
                    onClick={() => {
                      if (onAddMessage) onAddMessage(`Đã đánh dấu chiến thuật đối đầu ${activeRecord.bossName}!`);
                    }}
                    className="text-amber-400 hover:text-amber-300 text-caption font-bold underline cursor-pointer"
                  >
                    Ghi nhớ chiến thuật
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 font-serif">
              Chọn một Yêu Vương bên trái để xem chiến tích chi tiết.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

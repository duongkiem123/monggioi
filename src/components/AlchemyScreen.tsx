/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Flame, Sparkles, Clock, Zap, Sprout, Backpack } from "lucide-react";
import { OfflineCauldronPanel } from "./OfflineCauldronPanel";
import { offlineCauldronManager, CauldronHarvestResult } from "../utils/OfflineCauldronManager";
import { ELIXIR_CATALOG, ElixirDefinition, getRarityVietnameseTag } from "../utils/EquipmentCatalog";
import { Rarity } from "../types";

interface AlchemyScreenProps {
  onClose?: () => void;
  onAddMessage?: (msg: string) => void;
  playerLevel?: number;
  playerGold?: number;
  herbsCount: number;
  stonesCount: number;
  onConsumeMaterials: (herbs: number, stones: number, gold?: number) => boolean;
  onAddHpPills: (count: number) => void;
  onAddMpPills: (count: number) => void;
  onAddBreakthroughPills: (count: number) => void;
  onAddZhenQi?: (amount: number) => void;
  onAddExp?: (amount: number) => void;
  onAddPetExp?: (amount: number) => void;
  onFullRestore?: () => void;
  onHarvestPills?: (result: CauldronHarvestResult) => void;
  hpPillCount?: number;
  mpPillCount?: number;
  breakthroughPillCount?: number;
  onNavigateToGarden?: () => void;
  onNavigateToInventory?: () => void;
}

type ElixirFilter = "ALL" | "RESTORE" | "CULTIVATION" | "PET_BREAKTHROUGH";

const getElixirRarityClass = (rarity: Rarity) => {
  switch (rarity) {
    case Rarity.THAN_THOAI:
      return "text-rose-300 border-rose-500/60 bg-rose-950/40";
    case Rarity.HUYEN_THOAI:
      return "text-amber-300 border-amber-500/50 bg-amber-950/30";
    case Rarity.HIEM:
      return "text-cyan-300 border-cyan-500/50 bg-cyan-950/30";
    case Rarity.TOT:
      return "text-emerald-300 border-emerald-500/50 bg-emerald-950/30";
    default:
      return "text-slate-300 border-slate-700 bg-slate-900/60";
  }
};

export default function AlchemyScreen({
  onAddMessage,
  playerLevel = 1,
  playerGold = 0,
  herbsCount,
  stonesCount,
  onConsumeMaterials,
  onAddHpPills,
  onAddMpPills,
  onAddBreakthroughPills,
  onAddZhenQi,
  onAddExp,
  onAddPetExp,
  onFullRestore,
  onHarvestPills,
  hpPillCount = 0,
  mpPillCount = 0,
  breakthroughPillCount = 0,
  onNavigateToGarden,
  onNavigateToInventory,
}: AlchemyScreenProps) {
  const [activeTab, setActiveTab] = useState<"OFFLINE_CAULDRON" | "INSTANT">("OFFLINE_CAULDRON");
  const [filterCat, setFilterCat] = useState<ElixirFilter>("ALL");
  const [selectedPill, setSelectedPill] = useState<ElixirDefinition>(ELIXIR_CATALOG[0]);
  const [isBrewing, setIsBrewing] = useState<boolean>(false);
  const [heatTemp, setHeatTemp] = useState<number>(55); // 0 - 100
  const [brewMessage, setBrewMessage] = useState<string | null>(null);

  const heatTempRef = useRef<number>(55);
  const brewTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const readyCauldronCount = offlineCauldronManager
    .getSlots()
    .filter((_, idx) => offlineCauldronManager.isSlotFinished(idx)).length;

  useEffect(() => {
    return () => {
      if (brewTimeoutRef.current) {
        clearTimeout(brewTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isBrewing) return;
    const timer = setInterval(() => {
      setHeatTemp((prev) => {
        const delta = (Math.random() - 0.5) * 16;
        const next = Math.max(15, Math.min(90, prev + delta));
        heatTempRef.current = next;
        return next;
      });
    }, 200);
    return () => clearInterval(timer);
  }, [isBrewing]);

  const filteredElixirs = ELIXIR_CATALOG.filter((pill) => {
    if (filterCat === "ALL") return true;
    if (filterCat === "RESTORE") {
      return pill.category === "HP" || pill.category === "MP" || pill.category === "FULL_RESTORE";
    }
    if (filterCat === "CULTIVATION") {
      return pill.category === "ZHENQI" || pill.category === "EXP";
    }
    return pill.category === "BREAKTHROUGH" || pill.category === "PET";
  });

  const applyElixirResult = (elixir: ElixirDefinition) => {
    if (elixir.fullRestore) onFullRestore?.();
    if (elixir.hpPillsCount && elixir.hpPillsCount > 0) onAddHpPills(elixir.hpPillsCount);
    if (elixir.mpPillsCount && elixir.mpPillsCount > 0) onAddMpPills(elixir.mpPillsCount);
    if (elixir.breakthroughPillsCount && elixir.breakthroughPillsCount > 0) {
      onAddBreakthroughPills(elixir.breakthroughPillsCount);
    }
    if (elixir.zhenQiGain && elixir.zhenQiGain > 0) onAddZhenQi?.(elixir.zhenQiGain);
    if (elixir.expGain && elixir.expGain > 0) onAddExp?.(elixir.expGain);
    if (elixir.petExpGain && elixir.petExpGain > 0) onAddPetExp?.(elixir.petExpGain);
  };

  const handleStabilizeHeat = () => {
    if (!isBrewing) return;
    setHeatTemp((prev) => {
      const next = prev + (55 - prev) * 0.65;
      heatTempRef.current = next;
      return next;
    });
  };

  const handleStartBrew = () => {
    if (isBrewing) return;

    if (selectedPill.levelReq && playerLevel < selectedPill.levelReq) {
      const msg = `❌ Cảnh giới chưa đủ! Cần đạt Cấp ${selectedPill.levelReq} để luyện [${selectedPill.name}].`;
      setBrewMessage(msg);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    if (herbsCount < selectedPill.reqHerbs || stonesCount < selectedPill.reqStones) {
      const msg = "❌ Không đủ Thảo Dược hoặc Đá Cường Hóa để Luyện Đan!";
      setBrewMessage(msg);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    if (!onConsumeMaterials(selectedPill.reqHerbs, selectedPill.reqStones)) {
      const msg = "❌ Thất bại khi tiêu hao nguyên liệu!";
      setBrewMessage(msg);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    setIsBrewing(true);
    heatTempRef.current = 55;
    setHeatTemp(55);
    setBrewMessage("🔮 Lò Luyện Đan đang rực cháy linh hỏa...");

    if (brewTimeoutRef.current) {
      clearTimeout(brewTimeoutRef.current);
    }

    brewTimeoutRef.current = setTimeout(() => {
      setIsBrewing(false);
      const currentTemp = heatTempRef.current;
      const isOptimal = currentTemp >= 25 && currentTemp <= 85;

      if (isOptimal) {
        applyElixirResult(selectedPill);
        const msg = `🎉 LUYỆN ĐAN THÀNH CÔNG: ${selectedPill.name} (${selectedPill.effectSummary})!`;
        setBrewMessage(msg);
        if (onAddMessage) onAddMessage(msg);
      } else {
        setBrewMessage("💥 Lò Luyện Đan hỏa lực bất ổn, linh đan biến thành tro!");
        if (onAddMessage) onAddMessage("💥 Luyện Đan thất bại! Lò luyện bị nổ.");
      }
    }, 2500);
  };

  const levelTooLow = Boolean(selectedPill.levelReq && playerLevel < selectedPill.levelReq);

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-5 shadow-2xl max-w-4xl mx-auto flex flex-col gap-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-400">
            <Flame className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-indigo-300 tracking-wide">THÁI ẤT ĐAN ĐƯỜNG & LÒ BẾ QUAN</h2>
            <p className="text-xs text-slate-400">
              Chưng cất {ELIXIR_CATALOG.length} loại Tiên Đan từ Bách Thảo Linh Sơn hoặc ủ đan ngoại tuyến tự động!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono tabular-nums">
            <span className="text-emerald-400">🌿 Dược: {herbsCount}</span>
            <span className="text-slate-600">|</span>
            <span className="text-sky-400">💎 Đá: {stonesCount}</span>
          </div>
          {onNavigateToGarden && (
            <button
              type="button"
              onClick={onNavigateToGarden}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 text-xs font-serif font-bold transition cursor-pointer"
            >
              <Sprout className="w-3.5 h-3.5" /> Linh Điền
            </button>
          )}
          {onNavigateToInventory && (
            <button
              type="button"
              onClick={onNavigateToInventory}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-serif font-bold transition cursor-pointer"
            >
              <Backpack className="w-3.5 h-3.5" /> Túi Đồ
            </button>
          )}
        </div>
      </div>

      {/* Current Pill Stockpile Bar */}
      <div className="grid grid-cols-3 gap-2 bg-slate-900/70 border border-slate-800 rounded-xl p-2.5 text-xs font-mono tabular-nums">
        <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-950/80 border border-rose-500/20">
          <span className="text-rose-300">❤️ Đan HP</span>
          <strong className="text-rose-200">{hpPillCount}</strong>
        </div>
        <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-950/80 border border-sky-500/20">
          <span className="text-sky-300">💧 Đan MP</span>
          <strong className="text-sky-200">{mpPillCount}</strong>
        </div>
        <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-950/80 border border-amber-500/20">
          <span className="text-amber-300">⚡ Phá Cảnh</span>
          <strong className="text-amber-200">{breakthroughPillCount}</strong>
        </div>
      </div>

      {/* Mode Subtabs */}
      <div className="flex border-b border-slate-800/80 -mt-2 gap-2">
        <button
          onClick={() => setActiveTab("OFFLINE_CAULDRON")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-xl transition relative border-t border-x cursor-pointer ${
            activeTab === "OFFLINE_CAULDRON"
              ? "bg-slate-900 text-indigo-300 border-slate-700 border-b-slate-900"
              : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/40"
          }`}
        >
          <Clock className="w-4 h-4 text-amber-400" />
          <span>🔥 Lò Đan Bế Quan (Ngoại Tuyến)</span>
          {readyCauldronCount > 0 && (
            <span className="px-1.5 py-0.5 text-caption font-bold rounded-full bg-emerald-500 text-slate-950">
              {readyCauldronCount} xong
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("INSTANT")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-xl transition border-t border-x cursor-pointer ${
            activeTab === "INSTANT"
              ? "bg-slate-900 text-indigo-300 border-slate-700 border-b-slate-900"
              : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/40"
          }`}
        >
          <Zap className="w-4 h-4 text-cyan-400" />
          <span>⚡ Đan Phương Thủ Công ({ELIXIR_CATALOG.length} Loại Đan)</span>
        </button>
      </div>

      {/* Subtab Content */}
      {activeTab === "OFFLINE_CAULDRON" ? (
        <OfflineCauldronPanel
          playerLevel={playerLevel}
          playerGold={playerGold}
          herbsCount={herbsCount}
          stonesCount={stonesCount}
          onConsumeMaterials={(h, s, g) => onConsumeMaterials(h, s, g)}
          onHarvestPills={(res) => {
            if (onHarvestPills) {
              onHarvestPills(res);
            } else {
              if (res.hpPills > 0) onAddHpPills(res.hpPills);
              if (res.mpPills > 0) onAddMpPills(res.mpPills);
              if (res.breakthroughPills > 0) onAddBreakthroughPills(res.breakthroughPills);
            }
          }}
          onAddMessage={onAddMessage}
        />
      ) : (
        <div className="space-y-3">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "ALL", label: `Tất Cả (${ELIXIR_CATALOG.length})` },
                { key: "RESTORE", label: "Hồi Phục HP/MP" },
                { key: "CULTIVATION", label: "Tu Vi & Chân Khí" },
                { key: "PET_BREAKTHROUGH", label: "Linh Thú & Đột Phá" },
              ] as const
            ).map((cat) => (
              <button
                key={cat.key}
                onClick={() => setFilterCat(cat.key)}
                className={`px-3 py-1.5 rounded-lg border text-caption font-mono font-bold transition cursor-pointer whitespace-nowrap ${
                  filterCat === cat.key
                    ? "bg-indigo-500/25 border-indigo-400 text-indigo-200"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Recipe Selection */}
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Chọn Đan Phương Luyện Chế ({filteredElixirs.length})
              </div>
              {filteredElixirs.map((pill) => {
                const isSelected = selectedPill.id === pill.id;
                const locked = Boolean(pill.levelReq && playerLevel < pill.levelReq);
                return (
                  <div
                    key={pill.id}
                    onClick={() => setSelectedPill(pill)}
                    className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? "bg-slate-900 border-indigo-500/70 ring-1 ring-indigo-500/50"
                        : locked
                        ? "bg-slate-950/50 border-slate-800/80 opacity-65 hover:border-slate-700"
                        : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl bg-slate-950 p-2 rounded-xl border border-slate-800 shrink-0">
                        {pill.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-slate-100 truncate">{pill.name}</span>
                          <span className={`text-caption font-mono px-1.5 py-0.2 rounded border ${getElixirRarityClass(pill.rarity)}`}>
                            {getRarityVietnameseTag(pill.rarity)}
                          </span>
                          {pill.levelReq && (
                            <span className="text-caption font-mono text-amber-300">
                              · Cấp {pill.levelReq}+
                            </span>
                          )}
                        </div>
                        <div className="text-caption text-emerald-300 font-mono mt-0.5">{pill.effectSummary}</div>
                        <div className="text-caption text-indigo-300 font-mono">
                          Cần: {pill.reqHerbs} Dược Thảo · {pill.reqStones} Linh Thạch
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Alchemy Furnace Display */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                  <span className="text-4xl bg-slate-950 p-2 rounded-2xl border border-slate-800">
                    {selectedPill.icon}
                  </span>
                  <div>
                    <h3 className="font-bold text-indigo-300 text-base">{selectedPill.name}</h3>
                    <p className="text-xs text-emerald-300 font-mono font-bold">{selectedPill.effectSummary}</p>
                    <p className="text-xs text-slate-400 mt-1">{selectedPill.description}</p>
                  </div>
                </div>

                {/* Temperature Gauge */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Nhiệt Độ Lò Luyện</span>
                    <span className={`font-bold tabular-nums ${heatTemp >= 25 && heatTemp <= 85 ? "text-emerald-400" : "text-rose-400"}`}>
                      {Math.round(heatTemp * 10)} °C
                    </span>
                  </div>

                  <div className="relative w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div className="absolute top-0 bottom-0 left-[25%] right-[15%] bg-emerald-500/30 border-x border-emerald-400" />
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-500 transition-all duration-150"
                      style={{ width: `${heatTemp}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-caption text-slate-400 font-mono gap-2">
                    <span>Vùng an toàn hỏa lực: 250°C - 850°C</span>
                    {isBrewing && (
                      <button
                        type="button"
                        onClick={handleStabilizeHeat}
                        className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-bold hover:bg-emerald-500/30 cursor-pointer"
                      >
                        Điều Hòa Linh Hỏa
                      </button>
                    )}
                  </div>
                </div>

                {brewMessage && (
                  <div className="p-3 rounded-xl bg-slate-950 border border-indigo-500/30 text-xs text-indigo-300 font-mono">
                    {brewMessage}
                  </div>
                )}
              </div>

              <button
                onClick={handleStartBrew}
                disabled={
                  isBrewing ||
                  levelTooLow ||
                  herbsCount < selectedPill.reqHerbs ||
                  stonesCount < selectedPill.reqStones
                }
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 text-slate-100 font-bold py-3 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                {isBrewing
                  ? "Đang Luyện Đan..."
                  : levelTooLow
                  ? `Cần Đạt Cấp ${selectedPill.levelReq}`
                  : `Khai Mở Lò Luyện (${selectedPill.reqHerbs} Thảo Dược + ${selectedPill.reqStones} Đá)`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

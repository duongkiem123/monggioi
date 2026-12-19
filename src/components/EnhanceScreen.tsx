/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { enhanceManager } from "../models/EnhanceManager";
import { EquipmentSlotType, Item, Rarity } from "../types";
import { getRarityVietnameseTag } from "../utils/EquipmentCatalog";
import { IMPRINT_CATALOG, ImprintCatalogEntry } from "../utils/EquipmentImprint";
import {
  GEM_CATALOG,
  GemCatalogEntry,
  MAX_GEM_TIER,
  buildSocketedGem,
  getGemSocketCost,
} from "../utils/GemSystem";
import { soundEffects } from "../utils/SoundEffects";
import { Shield, Sparkles, Flame, RefreshCw, AlertTriangle, ArrowUpRight, CheckCircle2, Backpack, Hammer, Stamp, Gem } from "lucide-react";

const getSlotIcon = (item: Item): string => {
  if (item.icon) return item.icon;
  switch (item.slot) {
    case EquipmentSlotType.VU_KHI:
      return "⚔️";
    case EquipmentSlotType.AO:
      return "🥋";
    case EquipmentSlotType.MU:
      return "👑";
    case EquipmentSlotType.DAI_LUNG:
      return "🪢";
    case EquipmentSlotType.GIAY:
      return "🥾";
    case EquipmentSlotType.BAO_TAY:
      return "🥊";
    case EquipmentSlotType.DAY_CHUYEN:
      return "📿";
    case EquipmentSlotType.NHAN:
    case EquipmentSlotType.NHAN_2:
      return "💍";
    case EquipmentSlotType.NGOC_BOI:
      return "🧿";
    case EquipmentSlotType.PHI_PHONG:
      return "🧣";
    case EquipmentSlotType.QUAN_AN:
      return "📜";
    case EquipmentSlotType.PHAP_BAO_1:
    case EquipmentSlotType.PHAP_BAO_2:
      return "🔮";
    case EquipmentSlotType.THU_CUOI:
      return "🐎";
    default:
      return "🛡️";
  }
};

const getRarityColorClass = (rarity: Rarity): string => {
  switch (rarity) {
    case Rarity.THAN_THOAI:
      return "text-rose-300 border-rose-500/40 bg-rose-950/50";
    case Rarity.HUYEN_THOAI:
      return "text-amber-300 border-amber-500/40 bg-amber-950/50";
    case Rarity.HIEM:
      return "text-cyan-300 border-cyan-500/40 bg-cyan-950/50";
    case Rarity.TOT:
      return "text-emerald-300 border-emerald-500/40 bg-emerald-950/50";
    default:
      return "text-slate-300 border-slate-700 bg-slate-900";
  }
};

interface EnhanceScreenProps {
  onAddMessage?: (msg: string) => void;
  inventoryItems: Item[];
  equippedItems: Item[];
  stonesCount: number;
  goldCount: number;
  onConsumeMaterials: (stones: number, gold: number) => boolean;
  onUpdateItem: (item: Item) => void;
  onNavigateForge?: (target: "INVENTORY" | "CRAFTING" | "REFORGE") => void;
}

export default function EnhanceScreen({
  onAddMessage,
  inventoryItems,
  equippedItems,
  stonesCount,
  goldCount,
  onConsumeMaterials,
  onUpdateItem,
  onNavigateForge,
}: EnhanceScreenProps) {
  const equippedIdSet = new Set(equippedItems.filter(Boolean).map((i) => i.id));
  const allItems = [...equippedItems.filter(Boolean), ...inventoryItems];
  const [selectedItemId, setSelectedItemId] = useState<string>(allItems[0]?.id || "");
  const selectedItem = allItems.find((i) => i.id === selectedItemId) || allItems[0];
  const [logs, setLogs] = useState<string[]>([]);
  const [targetAutoLevel, setTargetAutoLevel] = useState<number>(4);
  const [anvilMode, setAnvilMode] = useState<"ENHANCE" | "IMPRINT" | "GEM">("ENHANCE");

  if (!selectedItem) {
    return (
      <div id="enhance-empty-screen" className="bg-slate-950 text-slate-100 p-8 rounded-2xl border border-slate-800 text-center font-mono space-y-4">
        <p>❌ Không có trang bị nào trong túi đồ hoặc trên người để cường hóa!</p>
        {onNavigateForge && (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => onNavigateForge("CRAFTING")}
              className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-serif font-bold text-xs cursor-pointer"
            >
              Vào Xưởng Rèn Tạo Trang Bị
            </button>
            <button
              onClick={() => onNavigateForge("INVENTORY")}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 font-serif font-bold text-xs cursor-pointer"
            >
              Mở Túi Đồ
            </button>
          </div>
        )}
      </div>
    );
  }

  const currentLevel = Math.max(0, Number(selectedItem.level || 0));
  const nextLevel = Math.min(12, currentLevel + 1);
  const reqStones = enhanceManager.getReqStones(nextLevel);
  const reqGold = enhanceManager.getReqGold(nextLevel);
  const successChance = enhanceManager.getSuccessChance(nextLevel);
  const safeFloor = enhanceManager.getSafeFloorLevel(currentLevel);

  const handleEnhanceOnce = () => {
    if (currentLevel >= 12) {
      const msg = "✨ Trang bị này đã đạt cấp tối đa (+12)!";
      setLogs((prev) => [msg, ...prev]);
      return;
    }

    if (stonesCount < reqStones || goldCount < reqGold) {
      const msg = `❌ Không đủ nguyên liệu! Cần ${reqStones} Đá & ${reqGold} Vàng.`;
      setLogs((prev) => [msg, ...prev]);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    if (!onConsumeMaterials(reqStones, reqGold)) return;

    const res = enhanceManager.enhanceItem(selectedItem, stonesCount, goldCount);
    onUpdateItem(res.item);

    setLogs((prev) => [res.message, ...prev.slice(0, 15)]);
    if (onAddMessage) onAddMessage(res.message);
  };

  const handleAutoEnhance = () => {
    if (currentLevel >= targetAutoLevel) {
      const msg = `⚠️ Trang bị đã đạt hoặc vượt mốc mục tiêu (+${targetAutoLevel})!`;
      setLogs((prev) => [msg, ...prev]);
      return;
    }

    const res = enhanceManager.autoEnhance(selectedItem, targetAutoLevel, stonesCount, goldCount);
    if (res.totalStonesUsed > 0 || res.totalGoldUsed > 0) {
      if (!onConsumeMaterials(res.totalStonesUsed, res.totalGoldUsed)) {
        const msg = "❌ Không đủ nguyên liệu để hoàn tất cường hóa nhanh!";
        setLogs((prev) => [msg, ...prev]);
        return;
      }
    }

    if (res.results.length === 0) {
      const msg = "❌ Không đủ nguyên liệu cho lượt cường hóa đầu tiên!";
      setLogs((prev) => [msg, ...prev.slice(0, 15)]);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    onUpdateItem(res.finalItem);

    const newLogs = res.results.map((r) => r.message);
    setLogs((prev) => [...newLogs, res.summaryMessage, ...prev.slice(0, 15)]);
    if (onAddMessage) onAddMessage(res.summaryMessage);
  };

  const handleEngraveImprint = (entry: ImprintCatalogEntry) => {
    if (!selectedItem) return;
    if (selectedItem.imprint?.id === entry.id) {
      const msg = `⚠️ ${selectedItem.name} đã khắc sẵn ${entry.name}!`;
      setLogs((prev) => [msg, ...prev.slice(0, 15)]);
      return;
    }
    if (stonesCount < entry.stoneCost || goldCount < entry.goldCost) {
      const msg = `❌ Không đủ nguyên liệu! Cần ${entry.stoneCost} Đá & ${entry.goldCost} Vàng để khắc ${entry.name}.`;
      setLogs((prev) => [msg, ...prev.slice(0, 15)]);
      if (onAddMessage) onAddMessage(msg);
      return;
    }
    if (!onConsumeMaterials(entry.stoneCost, entry.goldCost)) return;

    soundEffects.playBreakthrough();
    const updatedItem: Item = {
      ...selectedItem,
      imprint: {
        id: entry.id,
        name: entry.name,
        element: entry.element,
        statType: entry.statType,
        value: entry.value,
        secondaryType: entry.secondaryType,
        secondaryValue: entry.secondaryValue,
        icon: entry.icon,
        desc: entry.desc,
      },
    };
    onUpdateItem(updatedItem);
    const msg = `🔮 Khắc thành công [${entry.icon} ${entry.name}] lên ${selectedItem.name}!`;
    setLogs((prev) => [msg, ...prev.slice(0, 15)]);
    if (onAddMessage) onAddMessage(msg);
  };

  const handleSocketGem = (entry: GemCatalogEntry) => {
    if (!selectedItem) return;
    const cost = getGemSocketCost(1);
    if (stonesCount < cost.stones || goldCount < cost.gold) {
      const msg = `❌ Không đủ nguyên liệu! Cần ${cost.stones} Đá & ${cost.gold} Vàng để khảm ${entry.baseName}.`;
      setLogs((prev) => [msg, ...prev.slice(0, 15)]);
      if (onAddMessage) onAddMessage(msg);
      return;
    }
    if (!onConsumeMaterials(cost.stones, cost.gold)) return;
    soundEffects.playBreakthrough();
    const gem = buildSocketedGem(entry.gemType, 1);
    onUpdateItem({ ...selectedItem, socketedGem: gem });
    const msg = `💎 Đã khảm [${gem.icon} ${gem.name}] vào ${selectedItem.name}!`;
    setLogs((prev) => [msg, ...prev.slice(0, 15)]);
    if (onAddMessage) onAddMessage(msg);
  };

  const handleUpgradeGem = () => {
    if (!selectedItem?.socketedGem) return;
    const curGem = selectedItem.socketedGem;
    if (curGem.tier >= MAX_GEM_TIER) {
      const msg = `✨ ${curGem.name} đã đạt Phẩm tối đa (Cực Phẩm V)!`;
      setLogs((prev) => [msg, ...prev.slice(0, 15)]);
      return;
    }
    const nextTier = curGem.tier + 1;
    const cost = getGemSocketCost(nextTier);
    if (stonesCount < cost.stones || goldCount < cost.gold) {
      const msg = `❌ Cần ${cost.stones} Đá & ${cost.gold} Vàng để nâng cấp lên Phẩm ${nextTier}!`;
      setLogs((prev) => [msg, ...prev.slice(0, 15)]);
      if (onAddMessage) onAddMessage(msg);
      return;
    }
    if (!onConsumeMaterials(cost.stones, cost.gold)) return;
    soundEffects.playLevelUp();
    const upgraded = buildSocketedGem(curGem.gemType, nextTier);
    onUpdateItem({ ...selectedItem, socketedGem: upgraded });
    const msg = `🌟 Thăng phẩm thành công: [${upgraded.icon} ${upgraded.name}] trên ${selectedItem.name}!`;
    setLogs((prev) => [msg, ...prev.slice(0, 15)]);
    if (onAddMessage) onAddMessage(msg);
  };

  const handleRemoveGem = () => {
    if (!selectedItem?.socketedGem) return;
    const removedName = selectedItem.socketedGem.name;
    soundEffects.playClick();
    onUpdateItem({ ...selectedItem, socketedGem: undefined });
    const msg = `🔧 Đã tháo [${removedName}] khỏi ${selectedItem.name}.`;
    setLogs((prev) => [msg, ...prev.slice(0, 15)]);
    if (onAddMessage) onAddMessage(msg);
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-4 sm:p-6 shadow-2xl max-w-5xl mx-auto flex flex-col gap-5 animate-fade-in tabular-nums">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-400">
            <Flame className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-amber-300 tracking-wide">
              CƯỜNG HÓA TRANG BỊ (+1 ĐẾN +12)
            </h2>
            <p className="text-xs text-slate-400">
              Sử dụng Đá Ngũ Hành & Vàng. Có cơ chế Mốc Bảo Hộ An Toàn VL1 (+4, +8, +12)!
            </p>
          </div>
        </div>

        {/* Materials & Quick Forge Navigation */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-3 bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800 text-xs font-mono">
            <span className="text-emerald-400">💎 Đá: {stonesCount}</span>
            <span className="text-slate-600">|</span>
            <span className="text-amber-400">🪙 Vàng: {goldCount.toLocaleString()}</span>
          </div>
          {onNavigateForge && (
            <>
              <button
                onClick={() => onNavigateForge("INVENTORY")}
                className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-serif font-bold flex items-center gap-1 cursor-pointer"
              >
                <Backpack className="w-3.5 h-3.5" /> Túi Đồ
              </button>
              <button
                onClick={() => onNavigateForge("CRAFTING")}
                className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-serif font-bold flex items-center gap-1 cursor-pointer"
              >
                <Hammer className="w-3.5 h-3.5" /> Rèn
              </button>
              <button
                onClick={() => onNavigateForge("REFORGE")}
                className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 text-xs font-serif font-bold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Tẩy Luyện
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left: Item Selection Carousel / List */}
        <div className="md:col-span-5 space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Chọn Trang Bị Cường Hóa:
          </div>
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {allItems.map((item, idx) => {
              const isSelected = selectedItem === item || selectedItem?.id === item.id;
              const isEquipped = equippedIdSet.has(item.id);
              return (
                <div
                  key={`${item.id}_${idx}`}
                  id={`enhance-item-card-${item.id}`}
                  onClick={() => setSelectedItemId(item.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-slate-900 border-amber-500 ring-1 ring-amber-500/50"
                      : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xl shrink-0">
                      {getSlotIcon(item)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5 flex-wrap">
                        <span className="truncate">{item.name}</span>
                        {item.level > 0 && (
                          <span className="text-emerald-400 font-mono font-black">+{item.level}</span>
                        )}
                        {isEquipped && (
                          <span className="text-caption px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                            Đang Mặc
                          </span>
                        )}
                      </div>
                      <div className="text-caption text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                        <span className={`text-caption px-1.5 py-0.2 rounded border font-mono ${getRarityColorClass(item.rarity)}`}>
                          {getRarityVietnameseTag(item.rarity)}
                        </span>
                        {item.imprint && (
                          <span className="text-caption px-1.5 py-0.2 rounded border border-purple-500/40 bg-purple-950/50 text-purple-200 font-mono">
                            {item.imprint.icon} {item.imprint.name}
                          </span>
                        )}
                        {item.socketedGem && (
                          <span className="text-caption px-1.5 py-0.2 rounded border border-cyan-500/40 bg-cyan-950/50 text-cyan-200 font-mono">
                            {item.socketedGem.icon} Ngọc T{item.socketedGem.tier}
                          </span>
                        )}
                        <span>ATK:{item.atk} DEF:{item.def} HP:{item.hp}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Enhancement Anvil & Controls */}
        <div className="md:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Selected Item Preview Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-amber-300 text-base flex items-center gap-2 flex-wrap">
                  <span>{getSlotIcon(selectedItem)}</span>
                  <span>{selectedItem.name}</span>
                  <span className="text-emerald-400 font-black font-mono">+{selectedItem.level}</span>
                  {equippedIdSet.has(selectedItem.id) && (
                    <span className="text-caption px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                      Đang Mặc
                    </span>
                  )}
                </h3>
                {selectedItem.setName && (
                  <div className="text-caption font-mono text-amber-400 mt-1">
                    ✦ Thuộc Thần Bộ: {selectedItem.setName}
                  </div>
                )}
                <p className="text-caption text-slate-400 mt-0.5">{selectedItem.description}</p>
                {selectedItem.imprint && (
                  <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-purple-950/60 border border-purple-500/40 text-purple-200 text-caption font-mono">
                    <span>{selectedItem.imprint.icon}</span>
                    <span className="font-bold">{selectedItem.imprint.name}:</span>
                    <span>{selectedItem.imprint.desc}</span>
                  </div>
                )}
                {selectedItem.socketedGem && (
                  <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-cyan-950/60 border border-cyan-500/40 text-cyan-200 text-caption font-mono ml-1.5">
                    <span>{selectedItem.socketedGem.icon}</span>
                    <span className="font-bold">{selectedItem.socketedGem.name}:</span>
                    <span>
                      +{selectedItem.socketedGem.atkBonus} Công, +{selectedItem.socketedGem.hpBonus} HP, +{selectedItem.socketedGem.specialStatValue}% {selectedItem.socketedGem.specialStatLabel}
                    </span>
                  </div>
                )}
              </div>
              {selectedItem.level >= 12 && (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-caption font-mono font-bold px-2.5 py-1 rounded-lg shrink-0">
                  ✨ Hào Quang +12
                </span>
              )}
            </div>

            {/* Anvil Mode Segmented Switch */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => setAnvilMode("ENHANCE")}
                className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-serif font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  anvilMode === "ENHANCE"
                    ? "bg-amber-500 text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Cường Hóa</span>
              </button>
              <button
                type="button"
                onClick={() => setAnvilMode("IMPRINT")}
                className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-serif font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  anvilMode === "IMPRINT"
                    ? "bg-purple-500 text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Stamp className="w-3.5 h-3.5" />
                <span>Khắc Linh Ấn</span>
              </button>
              <button
                type="button"
                onClick={() => setAnvilMode("GEM")}
                className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-serif font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  anvilMode === "GEM"
                    ? "bg-cyan-500 text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Gem className="w-3.5 h-3.5" />
                <span>Khảm Bảo Ngọc</span>
              </button>
            </div>

            {anvilMode === "ENHANCE" ? (
              <>
                {/* Current vs Next Level Comparison */}
                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-caption text-slate-400 uppercase font-bold">Hiện Tại (+{selectedItem.level})</div>
                    <div className="text-slate-200">Sát Thương: {selectedItem.atk}</div>
                    <div className="text-slate-200">Phòng Thủ: {selectedItem.def}</div>
                    <div className="text-slate-200">Máu HP: {selectedItem.hp}</div>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-xl border border-amber-500/30 space-y-1">
                    <div className="text-caption text-amber-400 uppercase font-bold">
                      {currentLevel >= 12 ? "Đã Đạt Đỉnh (+12)" : `Mục Tiêu (+${nextLevel})`}
                    </div>
                    <div className="text-amber-300 font-bold">
                      Sát Thương: {currentLevel >= 12 ? selectedItem.atk : Math.round(selectedItem.atk * 1.05)} {currentLevel < 12 && "(+5%)"}
                    </div>
                    <div className="text-amber-300 font-bold">
                      Phòng Thủ: {currentLevel >= 12 ? selectedItem.def : Math.round(selectedItem.def * 1.05)} {currentLevel < 12 && "(+5%)"}
                    </div>
                    <div className="text-amber-300 font-bold">
                      Máu HP: {currentLevel >= 12 ? selectedItem.hp : Math.round(selectedItem.hp * 1.05)} {currentLevel < 12 && "(+5%)"}
                    </div>
                  </div>
                </div>

                {selectedItem.lines && selectedItem.lines.length > 0 && (
                  <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 space-y-1 font-mono text-caption">
                    <div className="text-caption text-slate-400 uppercase font-bold mb-1">Dòng Thuộc Tính Trang Bị:</div>
                    {selectedItem.lines.map((line) => (
                      <div
                        key={line.id}
                        className={`flex items-center justify-between ${
                          line.tier === "XUAT_SAC"
                            ? "text-amber-300"
                            : line.tier === "TOT"
                            ? "text-cyan-300"
                            : "text-slate-300"
                        }`}
                      >
                        <span className="truncate">{line.label}</span>
                        {line.isHidden && (
                          <span className="text-caption text-purple-300 ml-2 shrink-0">Ẩn</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Rates & Safety Milestone Info */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2 font-mono text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Tỷ Lệ Thành Công:</span>
                    <span className={`font-bold ${successChance >= 50 ? "text-emerald-400" : "text-amber-400"}`}>
                      {successChance}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Chi Phí Cường Hóa:</span>
                    <span className="text-slate-200 font-bold">
                      {reqStones} Đá Ngũ Hành | {reqGold} Vàng
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-800 text-caption">
                    <span className="text-slate-500">Mốc An Toàn VL1 Bảo Hộ:</span>
                    <span className="text-sky-400 font-bold">
                      +{safeFloor} (Không bao giờ giảm dưới +{safeFloor})
                    </span>
                  </div>
                </div>

                {/* Auto Enhance Level Selector */}
                <div className="flex flex-wrap items-center gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                  <span className="text-slate-400 font-mono font-bold">Chọn Mốc Cường Hóa Nhanh:</span>
                  <div className="flex gap-2 font-mono">
                    {[4, 8, 12].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setTargetAutoLevel(lvl)}
                        className={`px-3 py-1 rounded-lg border font-bold transition ${
                          targetAutoLevel === lvl
                            ? "bg-amber-500 text-slate-950 border-amber-400"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        +{lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    id="btn-enhance-single"
                    onClick={handleEnhanceOnce}
                    disabled={currentLevel >= 12}
                    aria-label="Cường hóa 1 cấp"
                    className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 disabled:opacity-40 text-slate-950 font-black py-3 rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" /> Cường Hóa (+1)
                  </button>
                  <button
                    id="btn-enhance-auto"
                    onClick={handleAutoEnhance}
                    disabled={currentLevel >= targetAutoLevel}
                    aria-label="Cường hóa nhanh đến mốc mục tiêu"
                    className="px-4 bg-slate-950 hover:bg-slate-800 disabled:opacity-40 border border-amber-500/40 text-amber-300 font-bold py-3 rounded-xl text-xs transition cursor-pointer"
                  >
                    ⚡ Cường Hóa Nhanh
                  </button>
                </div>
              </>
            ) : anvilMode === "IMPRINT" ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Khắc Linh Ấn Ngũ Hành vĩnh viễn lên trang bị đang chọn để bổ sung các dòng chiến đấu chuyên sâu (Xuyên Giáp, Hút Máu, Bạo Kích, Khắc Chế Boss, Kim Cang).
                </p>
                <div className="space-y-2">
                  {IMPRINT_CATALOG.map((entry) => {
                    const isCurrent = selectedItem.imprint?.id === entry.id;
                    const canAfford = stonesCount >= entry.stoneCost && goldCount >= entry.goldCost;
                    return (
                      <div
                        key={entry.id}
                        className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                          isCurrent
                            ? "bg-purple-950/35 border-purple-400/70"
                            : "bg-slate-950 border-slate-800"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{entry.icon}</span>
                            <span className="text-xs font-serif font-bold text-slate-100">{entry.name}</span>
                            <span className={`text-caption px-1.5 py-0.2 rounded border font-mono ${entry.badgeColor}`}>
                              Hệ {entry.element}
                            </span>
                          </div>
                          <div className="text-caption font-mono text-amber-300 mt-1">{entry.desc}</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleEngraveImprint(entry)}
                          disabled={isCurrent || !canAfford}
                          className={`px-3 py-2 rounded-lg text-caption font-mono font-bold transition shrink-0 cursor-pointer ${
                            isCurrent
                              ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 cursor-default"
                              : canAfford
                              ? "bg-purple-500 hover:bg-purple-400 text-slate-950"
                              : "bg-slate-800 text-slate-500 cursor-not-allowed"
                          }`}
                        >
                          {isCurrent ? "Đang Khắc" : `Khắc (${entry.stoneCost} Đá · ${entry.goldCost} V)`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Khảm Bảo Ngọc Ngũ Hành vào lỗ ngọc trang bị và Thăng Phẩm tối đa lên Phẩm V để cộng thêm Công/Thủ/HP và dòng chiến đấu đặc biệt.
                </p>

                {/* Active Socketed Gem Panel */}
                {selectedItem.socketedGem && (
                  <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{selectedItem.socketedGem.icon}</span>
                        <div>
                          <div className="text-xs font-serif font-bold text-cyan-200">
                            {selectedItem.socketedGem.name}
                          </div>
                          <div className="text-caption font-mono text-slate-300">
                            +{selectedItem.socketedGem.atkBonus} Công · +{selectedItem.socketedGem.defBonus} Thủ · +{selectedItem.socketedGem.hpBonus} HP · +{selectedItem.socketedGem.critPctBonus}% Bạo · +{selectedItem.socketedGem.specialStatValue}% {selectedItem.socketedGem.specialStatLabel}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {selectedItem.socketedGem.tier < MAX_GEM_TIER && (
                          <button
                            type="button"
                            onClick={handleUpgradeGem}
                            className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-caption font-mono font-bold transition whitespace-nowrap cursor-pointer"
                          >
                            Nâng Phẩm {selectedItem.socketedGem.tier + 1} ({getGemSocketCost(selectedItem.socketedGem.tier + 1).stones} Đá · {getGemSocketCost(selectedItem.socketedGem.tier + 1).gold} V)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleRemoveGem}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-caption font-mono transition whitespace-nowrap cursor-pointer"
                        >
                          Tháo Ngọc
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Gem Catalog to Socket / Replace */}
                <div className="space-y-2">
                  {GEM_CATALOG.map((entry) => {
                    const isSameType = selectedItem.socketedGem?.gemType === entry.gemType;
                    const cost1 = getGemSocketCost(1);
                    const canAfford = stonesCount >= cost1.stones && goldCount >= cost1.gold;
                    return (
                      <div
                        key={entry.gemType}
                        className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                          isSameType
                            ? "bg-cyan-950/30 border-cyan-400/60"
                            : "bg-slate-950 border-slate-800"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{entry.icon}</span>
                            <span className="text-xs font-serif font-bold text-slate-100">{entry.baseName}</span>
                            <span className={`text-caption px-1.5 py-0.2 rounded border font-mono ${entry.badgeColor}`}>
                              Hệ {entry.element}
                            </span>
                          </div>
                          <div className="text-caption font-mono text-slate-300 mt-1">
                            Phẩm I: +{entry.baseAtk} Công · +{entry.baseDef} Thủ · +{entry.baseHp} HP · +{entry.baseCritPct}% Bạo · +{entry.baseSpecialValue}% {entry.specialLabel}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSocketGem(entry)}
                          disabled={isSameType || !canAfford}
                          className={`px-3 py-2 rounded-lg text-caption font-mono font-bold transition shrink-0 whitespace-nowrap cursor-pointer ${
                            isSameType
                              ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 cursor-default"
                              : canAfford
                              ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950"
                              : "bg-slate-800 text-slate-500 cursor-not-allowed"
                          }`}
                        >
                          {isSameType
                            ? "Đang Khảm"
                            : selectedItem.socketedGem
                            ? `Thay Ngọc (${cost1.stones} Đá · ${cost1.gold} V)`
                            : `Khảm (${cost1.stones} Đá · ${cost1.gold} V)`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Log Messages Output */}
          {logs.length > 0 && (
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 max-h-[100px] overflow-y-auto font-mono text-caption space-y-1 text-slate-300">
              {logs.map((log, idx) => (
                <div key={idx} className="border-b border-slate-800/50 pb-0.5">
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

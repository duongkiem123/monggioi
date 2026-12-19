/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { reforgeManager } from "../models/ReforgeManager";
import { EquipmentSlotType, Item, Rarity } from "../types";
import { getRarityVietnameseTag } from "../utils/EquipmentCatalog";
import { RefreshCw, Lock, Unlock, Sparkles, Backpack, Hammer, Flame, ArrowUpCircle, ArrowRight } from "lucide-react";
import { soundEffects } from "../utils/SoundEffects";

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

interface ReforgeScreenProps {
  onAddMessage?: (msg: string) => void;
  inventoryItems: Item[];
  equippedItems: Item[];
  reforgeStonesCount: number;
  lockStonesCount: number;
  goldCount: number;
  onConsumeMaterials: (reforgeStones: number, lockStones: number, gold: number) => boolean;
  onUpdateItem: (item: Item) => void;
  onNavigateForge?: (target: "INVENTORY" | "CRAFTING" | "ENHANCE") => void;
}

export default function ReforgeScreen({
  onAddMessage,
  inventoryItems,
  equippedItems,
  reforgeStonesCount,
  lockStonesCount,
  goldCount,
  onConsumeMaterials,
  onUpdateItem,
  onNavigateForge,
}: ReforgeScreenProps) {
  const equippedIdSet = new Set(equippedItems.filter(Boolean).map((i) => i.id));
  const allItems = [...equippedItems.filter(Boolean), ...inventoryItems].filter(Boolean);

  const [forgeMode, setForgeMode] = useState<"REFORGE" | "ASCEND">("REFORGE");
  const [selectedItemId, setSelectedItemId] = useState<string>(allItems[0]?.id || "");
  const selectedItem = allItems.find((i) => i.id === selectedItemId) || allItems[0];
  const [lockedLineIds, setLockedLineIds] = useState<number[]>([]);
  const [reforgeMsg, setReforgeMsg] = useState<string | null>(null);

  if (!selectedItem) {
    return (
      <div id="reforge-empty-screen" className="bg-slate-950 text-slate-100 p-8 rounded-2xl border border-slate-800 text-center font-mono space-y-4">
        <p>❌ Không tìm thấy trang bị nào trong hành trang hoặc trên người!</p>
        {onNavigateForge && (
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateForge("CRAFTING")}
              className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-serif font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              Vào Xưởng Rèn Tạo Trang Bị
            </button>
            <button
              type="button"
              onClick={() => onNavigateForge("INVENTORY")}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 font-serif font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              Mở Túi Đồ
            </button>
          </div>
        )}
      </div>
    );
  }

  const subLinesCount = Math.max(0, (selectedItem.lines?.length || 1) - 1);
  const maxLockableLines = Math.max(0, subLinesCount - 1);
  const cost = reforgeManager.getReforgeCost(lockedLineIds.length);
  const ascensionCost = reforgeManager.getAscensionCost(selectedItem.rarity);
  const canAscend = ascensionCost.nextRarity !== null;

  const toggleLockLine = (lineId: number) => {
    soundEffects.playClick();
    if (lockedLineIds.includes(lineId)) {
      setLockedLineIds((prev) => prev.filter((id) => id !== lineId));
    } else {
      if (lockedLineIds.length >= maxLockableLines) {
        setReforgeMsg("⚠️ Phải chừa ít nhất 1 dòng phụ không khóa để tiến hành tẩy luyện!");
        return;
      }
      setLockedLineIds((prev) => [...prev, lineId]);
    }
  };

  const handleReforge = () => {
    if (subLinesCount <= 0) {
      const msg = "⚠️ Trang bị chưa có dòng phụ! Hãy dùng tab [Thăng Phẩm Thần Binh] để mở khóa dòng thuộc tính mới.";
      setReforgeMsg(msg);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    if (lockedLineIds.length >= subLinesCount) {
      const msg = "⚠️ Toàn bộ dòng phụ đang bị khóa! Hãy mở khóa ít nhất 1 dòng trước khi tẩy luyện.";
      setReforgeMsg(msg);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    const totalStonesNeeded = cost.stones + cost.lockStones;
    if (reforgeStonesCount < cost.stones || lockStonesCount < cost.lockStones || reforgeStonesCount < totalStonesNeeded) {
      const msg = `❌ Không đủ Đá Ngũ Hành! Cần ${cost.stones} Đá Tẩy + ${cost.lockStones} Đá Khóa (Tổng ${totalStonesNeeded} Đá).`;
      setReforgeMsg(msg);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    if (goldCount < cost.gold) {
      const msg = `❌ Không đủ Vàng! Cần ${cost.gold} Vàng.`;
      setReforgeMsg(msg);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    if (!onConsumeMaterials(cost.stones, cost.lockStones, cost.gold)) {
      const msg = `❌ Không đủ nguyên liệu để tẩy luyện (Cần ${totalStonesNeeded} Đá & ${cost.gold} Vàng).`;
      setReforgeMsg(msg);
      return;
    }

    const res = reforgeManager.reforgeItem(
      selectedItem,
      lockedLineIds,
      reforgeStonesCount,
      goldCount,
      lockStonesCount
    );

    if (res.success) {
      soundEffects.playSuccess();
      onUpdateItem(res.item);
      setReforgeMsg(res.message);
      if (onAddMessage) onAddMessage(res.message);
    } else {
      setReforgeMsg(res.message);
    }
  };

  const handleAscendRarity = () => {
    if (!canAscend) {
      setReforgeMsg("✨ Trang bị đã đạt phẩm chất tối thượng [Thần Thoại]!");
      return;
    }

    if (reforgeStonesCount < ascensionCost.stones) {
      const msg = `❌ Không đủ Đá Ngũ Hành! Cần ${ascensionCost.stones} Đá để Thăng Phẩm.`;
      setReforgeMsg(msg);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    if (goldCount < ascensionCost.gold) {
      const msg = `❌ Không đủ Vàng! Cần ${ascensionCost.gold.toLocaleString()} Vàng để Thăng Phẩm.`;
      setReforgeMsg(msg);
      if (onAddMessage) onAddMessage(msg);
      return;
    }

    if (!onConsumeMaterials(ascensionCost.stones, 0, ascensionCost.gold)) {
      setReforgeMsg("❌ Không đủ nguyên liệu để Thăng Phẩm trang bị!");
      return;
    }

    const res = reforgeManager.ascendItemRarity(selectedItem, reforgeStonesCount, goldCount);
    if (res.success) {
      soundEffects.playBreakthrough();
      onUpdateItem(res.item);
      setReforgeMsg(res.message);
      if (onAddMessage) onAddMessage(res.message);
    } else {
      setReforgeMsg(res.message);
    }
  };

  // Preview scaled base stats for ascension mode
  const previewScale =
    ascensionCost.nextRarity === Rarity.THAN_THOAI
      ? 1.28
      : ascensionCost.nextRarity === Rarity.HUYEN_THOAI
      ? 1.24
      : 1.2;
  const previewAtk = selectedItem.atk > 0 ? Math.max(selectedItem.atk + 3, Math.round(selectedItem.atk * previewScale)) : 0;
  const previewDef = selectedItem.def > 0 ? Math.max(selectedItem.def + 2, Math.round(selectedItem.def * previewScale)) : 0;
  const previewHp = selectedItem.hp > 0 ? Math.max(selectedItem.hp + 15, Math.round(selectedItem.hp * previewScale)) : 0;
  const previewCrit = Number(Math.min(0.45, (selectedItem.crit || 0) + (ascensionCost.nextRarity === Rarity.THAN_THOAI ? 0.025 : 0.015)).toFixed(3));

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-4 sm:p-6 shadow-2xl max-w-5xl mx-auto flex flex-col gap-5 animate-fade-in tabular-nums">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl text-cyan-400">
            {forgeMode === "REFORGE" ? <RefreshCw className="w-7 h-7" /> : <ArrowUpCircle className="w-7 h-7 text-amber-400" />}
          </div>
          <div>
            <h2 className="text-xl font-bold text-cyan-300 tracking-wide">
              {forgeMode === "REFORGE" ? "TẨY LUYỆN TRANG BỊ & KHÓA DÒNG" : "THĂNG PHẨM THẦN BINH (ĐỘT PHÁ PHẨM CHẤT)"}
            </h2>
            <p className="text-xs text-slate-400">
              {forgeMode === "REFORGE"
                ? `Thay đổi ngẫu nhiên các dòng thuộc tính phụ. Tối đa khóa ${maxLockableLines} dòng.`
                : "Tiêu hao Đá Ngũ Hành & Vàng để tiến giai phẩm chất Thường → Tốt → Hiếm → Huyền Thoại → Thần Thoại, tăng chỉ số gốc & mở thêm dòng ẩn!"}
            </p>
          </div>
        </div>

        {/* Materials & Quick Forge Navigation */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-3 bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800 text-xs font-mono">
            <span className="text-cyan-300">💎 Đá: {reforgeStonesCount}</span>
            <span className="text-slate-600">|</span>
            <span className="text-amber-400">🪙 Vàng: {goldCount.toLocaleString()}</span>
          </div>
          {onNavigateForge && (
            <>
              <button
                type="button"
                onClick={() => onNavigateForge("INVENTORY")}
                className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-serif font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Backpack className="w-3.5 h-3.5" /> Túi Đồ
              </button>
              <button
                type="button"
                onClick={() => onNavigateForge("CRAFTING")}
                className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-serif font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Hammer className="w-3.5 h-3.5" /> Rèn
              </button>
              <button
                type="button"
                onClick={() => onNavigateForge("ENHANCE")}
                className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 text-xs font-serif font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Flame className="w-3.5 h-3.5" /> Cường Hóa
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => {
            soundEffects.playClick();
            setForgeMode("REFORGE");
            setReforgeMsg(null);
          }}
          className={`px-4 py-2 rounded-xl border text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            forgeMode === "REFORGE"
              ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-md"
              : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Tẩy Luyện Dòng Phụ</span>
        </button>
        <button
          type="button"
          onClick={() => {
            soundEffects.playClick();
            setForgeMode("ASCEND");
            setReforgeMsg(null);
          }}
          className={`px-4 py-2 rounded-xl border text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            forgeMode === "ASCEND"
              ? "bg-amber-500/20 border-amber-400 text-amber-200 shadow-md"
              : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
          }`}
        >
          <ArrowUpCircle className="w-3.5 h-3.5" />
          <span>Thăng Phẩm Thần Binh</span>
        </button>
      </div>

      {reforgeMsg && (
        <div className="p-3 bg-slate-900 border border-cyan-500/30 rounded-xl text-xs text-cyan-300 font-mono">
          {reforgeMsg}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left: Item Selector */}
        <div className="md:col-span-5 space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Chọn Trang Bị ({allItems.length}):
          </div>
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {allItems.map((item, idx) => {
              const isSelected = selectedItem === item || selectedItem?.id === item.id;
              const isEquipped = equippedIdSet.has(item.id);
              return (
                <div
                  key={`${item.id}_${idx}`}
                  id={`reforge-item-card-${item.id}`}
                  onClick={() => {
                    soundEffects.playClick();
                    setSelectedItemId(item.id);
                    setLockedLineIds([]);
                    setReforgeMsg(null);
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                    isSelected
                      ? forgeMode === "ASCEND"
                        ? "bg-slate-900 border-amber-500 ring-1 ring-amber-500/50"
                        : "bg-slate-900 border-cyan-500 ring-1 ring-cyan-500/50"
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
                        <span>Số dòng: {item.lines?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Mode Content */}
        <div className="md:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="font-bold text-cyan-300 text-base flex items-center gap-2 flex-wrap">
                <span>{getSlotIcon(selectedItem)}</span>
                <span>{selectedItem.name}</span>
                {selectedItem.level > 0 && (
                  <span className="text-emerald-400 font-mono font-black">+{selectedItem.level}</span>
                )}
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
            </div>

            {forgeMode === "REFORGE" ? (
              <>
                {/* Lines List */}
                <div className="space-y-2 font-mono text-xs">
                  <div className="text-caption text-slate-400 uppercase font-bold tracking-wider">
                    Danh Sách Dòng Thuộc Tính (Bấm nút Khóa để giữ nguyên dòng):
                  </div>

                  {subLinesCount === 0 && (
                    <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-950/20 text-amber-200 text-xs flex items-center justify-between gap-2">
                      <span>Trang bị phẩm chất [{getRarityVietnameseTag(selectedItem.rarity)}] chưa có dòng phụ.</span>
                      <button
                        type="button"
                        onClick={() => setForgeMode("ASCEND")}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-caption shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        Thăng Phẩm Ngay
                      </button>
                    </div>
                  )}

                  {selectedItem.lines?.map((line, idx) => {
                    const isBaseLine = idx === 0;
                    const isLocked = lockedLineIds.includes(line.id);

                    return (
                      <div
                        key={line.id}
                        className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2.5 transition ${
                          isBaseLine
                            ? "bg-slate-950 border-slate-800/80 text-slate-400 opacity-70"
                            : isLocked
                            ? "bg-amber-500/10 border-amber-500/40 text-amber-300"
                            : "bg-slate-950 border-slate-800 text-slate-200"
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <div className="font-bold flex items-center gap-2 flex-wrap">
                            <span>{line.label}</span>
                            {line.tier === "XUAT_SAC" && (
                              <span className="text-caption bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded border border-amber-500/30">
                                Xuất Sắc
                              </span>
                            )}
                          </div>
                          <div className="text-caption text-slate-500">
                            {isBaseLine ? "Dòng Cơ Bản (Cố Định)" : `Dòng phụ #${idx + 1}`}
                          </div>
                        </div>

                        {!isBaseLine && (
                          <button
                            type="button"
                            id={`btn-lock-line-${line.id}`}
                            onClick={() => toggleLockLine(line.id)}
                            aria-label={isLocked ? "Mở khóa dòng thuộc tính" : "Khóa dòng thuộc tính"}
                            className={`px-3 py-1.5 rounded-lg border text-caption font-bold transition flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap ${
                              isLocked
                                ? "bg-amber-500 text-slate-950 border-amber-400 shadow"
                                : "bg-slate-900 border-slate-700 text-slate-300 hover:text-slate-100"
                            }`}
                          >
                            {isLocked ? (
                              <>
                                <Lock className="w-3 h-3" /> Đã Khóa
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3 h-3" /> Khóa Dòng
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Cost Summary */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Chi Phí Tẩy Luyện:</span>
                    <span className="text-cyan-300 font-bold">{cost.stones} Đá Tẩy | {cost.gold} Vàng</span>
                  </div>
                  {lockedLineIds.length > 0 && (
                    <div className="flex justify-between text-amber-400 text-caption pt-1 border-t border-slate-800">
                      <span>Cần Đá Khóa Dòng:</span>
                      <span className="font-bold">{cost.lockStones} Đá Khóa (Cho {lockedLineIds.length} dòng)</span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* ASCEND MODE UI */
              <div className="space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between gap-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-lg border font-bold ${getRarityColorClass(selectedItem.rarity)}`}>
                      {getRarityVietnameseTag(selectedItem.rarity)}
                    </span>
                    <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
                    {canAscend && ascensionCost.nextRarity ? (
                      <span className={`px-2.5 py-1 rounded-lg border font-bold ${getRarityColorClass(ascensionCost.nextRarity)}`}>
                        {getRarityVietnameseTag(ascensionCost.nextRarity)}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg border border-rose-500/40 bg-rose-950/40 text-rose-300 font-bold">
                        ĐẠT ĐỈNH THẦN THOẠI
                      </span>
                    )}
                  </div>
                  <span className="text-caption text-slate-400">Bảo toàn +{selectedItem.level} & Linh Ấn</span>
                </div>

                {canAscend ? (
                  <>
                    <div className="grid grid-cols-2 gap-2.5">
                      {selectedItem.atk > 0 && (
                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                          <span className="text-slate-400">⚔️ Công Gốc:</span>
                          <span className="font-bold text-amber-300">
                            {selectedItem.atk} → <span className="text-emerald-400">{previewAtk}</span>
                          </span>
                        </div>
                      )}
                      {selectedItem.def > 0 && (
                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                          <span className="text-slate-400">🛡️ Thủ Gốc:</span>
                          <span className="font-bold text-cyan-300">
                            {selectedItem.def} → <span className="text-emerald-400">{previewDef}</span>
                          </span>
                        </div>
                      )}
                      {selectedItem.hp > 0 && (
                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                          <span className="text-slate-400">❤️ Sinh Lực:</span>
                          <span className="font-bold text-rose-300">
                            {selectedItem.hp} → <span className="text-emerald-400">{previewHp}</span>
                          </span>
                        </div>
                      )}
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                        <span className="text-slate-400">💥 Bạo Kích:</span>
                        <span className="font-bold text-purple-300">
                          {(selectedItem.crit * 100).toFixed(1)}% → <span className="text-emerald-400">{(previewCrit * 100).toFixed(1)}%</span>
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 text-emerald-200 text-xs">
                      ✦ Khi tiến giai lên <strong>{getRarityVietnameseTag(ascensionCost.nextRarity!)}</strong>, trang bị sẽ tự động khai mở thêm <strong>1 dòng thuộc tính phụ mới</strong> (nếu chưa chạm giới hạn dòng của phẩm chất).
                    </div>

                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex justify-between items-center">
                      <span className="text-slate-400">Chi Phí Thăng Phẩm:</span>
                      <span className="text-amber-300 font-bold">
                        {ascensionCost.stones} Đá Ngũ Hành • {ascensionCost.gold.toLocaleString()} Vàng
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="p-5 rounded-xl border border-rose-500/30 bg-rose-950/20 text-center text-rose-200">
                    🌟 Trang bị này đã đạt phẩm chất tối cao <strong>Thần Thoại</strong>. Bạn có thể chuyển sang tab <strong>Tẩy Luyện Dòng Phụ</strong> để tối ưu hóa từng chỉ số!
                  </div>
                )}
              </div>
            )}
          </div>

          {forgeMode === "REFORGE" ? (
            <button
              type="button"
              id="btn-reforge-execute"
              onClick={handleReforge}
              aria-label="Tiến hành tẩy luyện trang bị"
              className="w-full bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-black py-3 rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-amber-300" /> Tiến Hành Tẩy Luyện Trang Bị ({cost.stones + cost.lockStones} Đá • {cost.gold} Vàng)
            </button>
          ) : (
            <button
              type="button"
              id="btn-ascend-rarity-execute"
              onClick={handleAscendRarity}
              disabled={!canAscend}
              className={`w-full py-3 rounded-xl text-xs font-black transition shadow-lg flex items-center justify-center gap-2 whitespace-nowrap ${
                canAscend
                  ? "bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-slate-950 cursor-pointer"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed"
              }`}
            >
              <ArrowUpCircle className="w-4 h-4" />
              {canAscend
                ? `Thăng Phẩm Lên [${getRarityVietnameseTag(ascensionCost.nextRarity!)}] (${ascensionCost.stones} Đá • ${ascensionCost.gold.toLocaleString()} Vàng)`
                : "Đã Đạt Phẩm Chất Tối Đa"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


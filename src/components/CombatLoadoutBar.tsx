/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Item, PlayerStats } from "../types";
import { soundEffects } from "../utils/SoundEffects";
import {
  CombatLoadout,
  CombatLoadoutManager,
  LoadoutSummaryStats,
} from "../utils/CombatLoadoutManager";
import {
  Shield,
  Sword,
  Sparkles,
  Save,
  RefreshCw,
  Edit2,
  Check,
  Zap,
  ArrowRightLeft,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Award,
} from "lucide-react";

interface CombatLoadoutBarProps {
  playerStats: PlayerStats;
  equippedItems: Item[];
  inventory: Item[];
  onQuickSwapSets: (nextEquipped: Item[], nextInventory: Item[]) => void;
  compact?: boolean;
}

export const CombatLoadoutBar: React.FC<CombatLoadoutBarProps> = ({
  playerStats,
  equippedItems,
  inventory,
  onQuickSwapSets,
  compact = false,
}) => {
  const [loadouts, setLoadouts] = useState<CombatLoadout[]>(() =>
    CombatLoadoutManager.getLoadouts()
  );
  const [activeSlot, setActiveSlot] = useState<number>(() =>
    CombatLoadoutManager.getActiveLoadoutIndex()
  );
  const [notification, setNotification] = useState<string | null>(null);
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [editingSlot, setEditingSlot] = useState<number | null>(null);
  const [editName, setEditName] = useState<string>("");

  useEffect(() => {
    setLoadouts(CombatLoadoutManager.getLoadouts());
  }, [equippedItems]);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const handleSwap = (slotIdx: 0 | 1) => {
    soundEffects.playClick();
    const res = CombatLoadoutManager.swapLoadout(
      slotIdx,
      equippedItems,
      inventory
    );

    if (res.success) {
      setActiveSlot(slotIdx);
      onQuickSwapSets(res.nextEquipped, res.nextInventory);
      notify(res.message);
    } else {
      notify(res.message);
    }
  };

  const handleSaveCurrent = (slotIdx: 0 | 1) => {
    soundEffects.playLevelUp();
    const res = CombatLoadoutManager.saveLoadout(
      slotIdx,
      equippedItems,
      loadouts[slotIdx]?.name
    );
    setLoadouts(CombatLoadoutManager.getLoadouts());
    setActiveSlot(slotIdx);
    notify(res.message);
  };

  const handleStartEditName = (slotIdx: number) => {
    setEditingSlot(slotIdx);
    setEditName(loadouts[slotIdx]?.name || "");
  };

  const handleSaveEditName = (slotIdx: 0 | 1) => {
    if (!editName.trim()) {
      setEditingSlot(null);
      return;
    }
    const current = loadouts[slotIdx];
    CombatLoadoutManager.saveLoadout(
      slotIdx,
      current.items.length > 0 ? current.items : equippedItems,
      editName.trim()
    );
    setLoadouts(CombatLoadoutManager.getLoadouts());
    setEditingSlot(null);
    notify(`Đã cập nhật tên Bộ Trang Bị thành: "${editName.trim()}"`);
  };

  // Calculate stats for current gear and both saved sets
  const currentStats = CombatLoadoutManager.calculateStats(
    equippedItems,
    playerStats
  );
  const set1Stats = CombatLoadoutManager.calculateStats(
    loadouts[0]?.items || [],
    playerStats
  );
  const set2Stats = CombatLoadoutManager.calculateStats(
    loadouts[1]?.items || [],
    playerStats
  );

  return (
    <div
      id="combat-loadout-panel"
      className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-amber-500/30 rounded-xl p-3 shadow-xl backdrop-blur-md relative"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300">
            <ArrowRightLeft className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-serif font-bold text-amber-300 uppercase tracking-wider">
                BỘ TRANG BỊ CHIẾN ĐẤU (COMBAT LOADOUT)
              </h3>
              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-caption font-mono font-bold">
                1-CLICK SWAP
              </span>
            </div>
            <p className="text-caption text-slate-400">
              Lưu & chuyển đổi tức thì giữa 2 bộ trang bị chuyên biệt (Công Phá vs Sinh Tồn)
            </p>
          </div>
        </div>

        {/* Action Toggle / Compare */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowStatsModal(!showStatsModal)}
            className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400/60 text-slate-300 hover:text-amber-300 text-caption font-mono transition flex items-center gap-1 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>So Sánh Thuộc Tính</span>
            {showStatsModal ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Notification banner */}
      {notification && (
        <div className="mb-2 bg-gradient-to-r from-amber-950/80 to-slate-900 border border-amber-500/50 text-amber-200 px-3 py-1.5 rounded-lg text-xs font-mono flex items-center justify-between shadow">
          <span>{notification}</span>
          <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* 2 Sets Switcher Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* Set 1 (Power) */}
        {(() => {
          const set = loadouts[0] || { name: "Sức Mạnh (Power)", items: [] };
          const isActive = activeSlot === 0;
          const hasSavedItems = set.items.length > 0;
          const stats = set1Stats;

          return (
            <div
              className={`rounded-xl border p-2.5 flex flex-col justify-between transition-all ${
                isActive
                  ? "border-amber-400/80 bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-950 ring-1 ring-amber-400/50 shadow-lg shadow-amber-500/10"
                  : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="text-base">{set.icon || "⚔️"}</span>
                  {editingSlot === 0 ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bg-slate-950 border border-amber-400 px-1.5 py-0.5 rounded text-xs font-serif text-amber-200 w-28"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveEditName(0)}
                        className="p-1 rounded bg-amber-500 text-slate-950 text-caption"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-serif font-bold text-amber-300 truncate">
                      {set.name}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {isActive && (
                    <span className="px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-black text-caption font-mono tracking-tight shadow">
                      ĐANG TRANG BỊ
                    </span>
                  )}
                  <button
                    onClick={() => handleStartEditName(0)}
                    title="Đổi tên bộ"
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-300 transition"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Set summary badges */}
              <div className="grid grid-cols-3 gap-1 text-center font-mono text-caption mb-2 bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <div>
                  <span className="block text-slate-400 text-caption">SỐ MÓN</span>
                  <strong className={hasSavedItems ? "text-amber-300" : "text-slate-500"}>
                    {set.items.length}/13
                  </strong>
                </div>
                <div>
                  <span className="block text-slate-400 text-caption">CÔNG (ATK)</span>
                  <strong className="text-rose-400">+{stats.totalAtk}</strong>
                </div>
                <div>
                  <span className="block text-slate-400 text-caption">LỰC CHIẾN</span>
                  <strong className="text-amber-400">{stats.combatPower}</strong>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleSwap(0)}
                  disabled={!hasSavedItems}
                  className={`flex-1 py-1.5 rounded-lg text-caption font-mono font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                    hasSavedItems
                      ? "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-md active:scale-98"
                      : "bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed"
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {isActive ? "ĐỒNG BỘ SET 1" : "⚡ KÍCH HOẠT SET 1"}
                </button>

                <button
                  onClick={() => handleSaveCurrent(0)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-amber-500/40 hover:border-amber-400 hover:bg-slate-800 text-amber-300 text-caption font-mono transition flex items-center gap-1 cursor-pointer"
                  title="Lưu tất cả đồ đang mặc vào Set 1"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu Đồ</span>
                </button>
              </div>
            </div>
          );
        })()}

        {/* Set 2 (Survival) */}
        {(() => {
          const set = loadouts[1] || { name: "Sinh Tồn (Survival)", items: [] };
          const isActive = activeSlot === 1;
          const hasSavedItems = set.items.length > 0;
          const stats = set2Stats;

          return (
            <div
              className={`rounded-xl border p-2.5 flex flex-col justify-between transition-all ${
                isActive
                  ? "border-cyan-400/80 bg-gradient-to-br from-cyan-950/40 via-slate-900 to-slate-950 ring-1 ring-cyan-400/50 shadow-lg shadow-cyan-500/10"
                  : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="text-base">{set.icon || "🛡️"}</span>
                  {editingSlot === 1 ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bg-slate-950 border border-cyan-400 px-1.5 py-0.5 rounded text-xs font-serif text-cyan-200 w-28"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveEditName(1)}
                        className="p-1 rounded bg-cyan-500 text-slate-950 text-caption"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-serif font-bold text-cyan-300 truncate">
                      {set.name}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {isActive && (
                    <span className="px-1.5 py-0.2 rounded bg-cyan-400 text-slate-950 font-black text-caption font-mono tracking-tight shadow">
                      ĐANG TRANG BỊ
                    </span>
                  )}
                  <button
                    onClick={() => handleStartEditName(1)}
                    title="Đổi tên bộ"
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Set summary badges */}
              <div className="grid grid-cols-3 gap-1 text-center font-mono text-caption mb-2 bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <div>
                  <span className="block text-slate-400 text-caption">SỐ MÓN</span>
                  <strong className={hasSavedItems ? "text-cyan-300" : "text-slate-500"}>
                    {set.items.length}/13
                  </strong>
                </div>
                <div>
                  <span className="block text-slate-400 text-caption">HP / GIÁP</span>
                  <strong className="text-emerald-400">
                    +{stats.totalHp} / +{stats.totalDef}
                  </strong>
                </div>
                <div>
                  <span className="block text-slate-400 text-caption">LỰC CHIẾN</span>
                  <strong className="text-cyan-300">{stats.combatPower}</strong>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleSwap(1)}
                  disabled={!hasSavedItems}
                  className={`flex-1 py-1.5 rounded-lg text-caption font-mono font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                    hasSavedItems
                      ? "bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 shadow-md active:scale-98"
                      : "bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed"
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {isActive ? "ĐỒNG BỘ SET 2" : "⚡ KÍCH HOẠT SET 2"}
                </button>

                <button
                  onClick={() => handleSaveCurrent(1)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/40 hover:border-cyan-400 hover:bg-slate-800 text-cyan-300 text-caption font-mono transition flex items-center gap-1 cursor-pointer"
                  title="Lưu tất cả đồ đang mặc vào Set 2"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu Đồ</span>
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Expanded Stats Comparison Modal */}
      {showStatsModal && (
        <div className="mt-3 pt-3 border-t border-slate-800 bg-slate-950/90 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-serif font-bold text-amber-300 flex items-center gap-1.5 uppercase">
              <Award className="w-4 h-4 text-amber-400" />
              BẢNG SO SÁNH THUỘC TÍNH 2 BỘ TRANG BỊ
            </h4>
            <span className="text-caption font-mono text-slate-400">
              Đang mặc: <strong className="text-amber-300">{equippedItems.length}/15 món</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-caption font-mono text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-caption">
                  <th className="py-1">Chỉ Số</th>
                  <th className="py-1 text-amber-300 text-center">
                    {loadouts[0]?.name || "Set 1 (Power)"}
                  </th>
                  <th className="py-1 text-cyan-300 text-center">
                    {loadouts[1]?.name || "Set 2 (Survival)"}
                  </th>
                  <th className="py-1 text-slate-300 text-center">Chênh Lệch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                <tr>
                  <td className="py-1 text-slate-300">⚔️ Sát Thương (ATK)</td>
                  <td className="py-1 text-center font-bold text-amber-300">
                    {set1Stats.totalAtk}
                  </td>
                  <td className="py-1 text-center font-bold text-cyan-300">
                    {set2Stats.totalAtk}
                  </td>
                  <td className="py-1 text-center">
                    {set1Stats.totalAtk >= set2Stats.totalAtk ? (
                      <span className="text-emerald-400">
                        +{(set1Stats.totalAtk - set2Stats.totalAtk)} (Set 1)
                      </span>
                    ) : (
                      <span className="text-cyan-400">
                        +{(set2Stats.totalAtk - set1Stats.totalAtk)} (Set 2)
                      </span>
                    )}
                  </td>
                </tr>

                <tr>
                  <td className="py-1 text-slate-300">❤️ Sinh Lực (HP)</td>
                  <td className="py-1 text-center font-bold text-amber-300">
                    {set1Stats.totalHp}
                  </td>
                  <td className="py-1 text-center font-bold text-cyan-300">
                    {set2Stats.totalHp}
                  </td>
                  <td className="py-1 text-center">
                    {set2Stats.totalHp >= set1Stats.totalHp ? (
                      <span className="text-cyan-400">
                        +{(set2Stats.totalHp - set1Stats.totalHp)} (Set 2)
                      </span>
                    ) : (
                      <span className="text-emerald-400">
                        +{(set1Stats.totalHp - set2Stats.totalHp)} (Set 1)
                      </span>
                    )}
                  </td>
                </tr>

                <tr>
                  <td className="py-1 text-slate-300">🛡️ Phòng Ngự (DEF)</td>
                  <td className="py-1 text-center font-bold text-amber-300">
                    {set1Stats.totalDef}
                  </td>
                  <td className="py-1 text-center font-bold text-cyan-300">
                    {set2Stats.totalDef}
                  </td>
                  <td className="py-1 text-center">
                    {set2Stats.totalDef >= set1Stats.totalDef ? (
                      <span className="text-cyan-400">
                        +{(set2Stats.totalDef - set1Stats.totalDef)} (Set 2)
                      </span>
                    ) : (
                      <span className="text-emerald-400">
                        +{(set1Stats.totalDef - set2Stats.totalDef)} (Set 1)
                      </span>
                    )}
                  </td>
                </tr>

                <tr>
                  <td className="py-1 text-slate-300">⚡ Chí Mạng (CRIT)</td>
                  <td className="py-1 text-center font-bold text-amber-300">
                    {Math.round(set1Stats.totalCrit * 100)}%
                  </td>
                  <td className="py-1 text-center font-bold text-cyan-300">
                    {Math.round(set2Stats.totalCrit * 100)}%
                  </td>
                  <td className="py-1 text-center">
                    <span className="text-amber-400">
                      {Math.round((set1Stats.totalCrit - set2Stats.totalCrit) * 100)}%
                    </span>
                  </td>
                </tr>

                <tr>
                  <td className="py-1 text-slate-300">👑 Tổng Lực Chiến</td>
                  <td className="py-1 text-center font-bold text-amber-400">
                    {set1Stats.combatPower}
                  </td>
                  <td className="py-1 text-center font-bold text-cyan-400">
                    {set2Stats.combatPower}
                  </td>
                  <td className="py-1 text-center font-bold">
                    {set1Stats.combatPower >= set2Stats.combatPower ? (
                      <span className="text-amber-300">
                        Set 1 (+{(set1Stats.combatPower - set2Stats.combatPower)})
                      </span>
                    ) : (
                      <span className="text-cyan-300">
                        Set 2 (+{(set2Stats.combatPower - set1Stats.combatPower)})
                      </span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

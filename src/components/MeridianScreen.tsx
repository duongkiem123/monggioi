/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { meridianSystem, MeridianNode, JadeItem } from "../models/MeridianSystem";
import { Flame, Sparkles, Lock, CheckCircle2, PlusCircle, X, Shield, Award } from "lucide-react";
import { Modal } from "./ui/Modal";
import { TermTooltip } from "./ui/TermTooltip";

interface MeridianScreenProps {
  onAddMessage?: (msg: string) => void;
}

export default function MeridianScreen({ onAddMessage }: MeridianScreenProps) {
  const [, setTick] = useState<number>(0);
  const [selectedNode, setSelectedNode] = useState<MeridianNode>(meridianSystem.meridians[0]);
  const [showJadeModal, setShowJadeModal] = useState<boolean>(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = meridianSystem.subscribe(() => setTick((t) => t + 1));
    return () => unsub();
  }, []);

  const totalStats = meridianSystem.getTotatMeridianStats();

  const handleUnlockOrUpgrade = (nodeId: string) => {
    const res = meridianSystem.unlockOrUpgradeMeridian(nodeId);
    setActionMsg(res.message);
    if (onAddMessage) onAddMessage(res.message);
  };

  const handleEquipJade = (jadeId: string) => {
    const res = meridianSystem.equipJade(selectedNode.id, jadeId);
    setActionMsg(res.message);
    setShowJadeModal(false);
    if (onAddMessage) onAddMessage(res.message);
  };

  const handleUnequipJade = () => {
    const ok = meridianSystem.unequipJade(selectedNode.id);
    if (ok) {
      const msg = `💎 Đã tháo Ngọc Bội khỏi kinh mạch ${selectedNode.name}!`;
      setActionMsg(msg);
      if (onAddMessage) onAddMessage(msg);
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-4 sm:p-6 shadow-2xl max-w-5xl mx-auto flex flex-col gap-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-2xl text-purple-400">
            <Flame className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-purple-300 tracking-wide flex items-center gap-2 flex-wrap">
              <span>ĐẢ THÔNG 12 KINH MẠCH & KHẢM NGỌC BỘI</span>
              <TermTooltip termId="kinh_mach" />
            </h2>
            <p className="text-xs text-slate-400">
              Tiêu hao Chân Khí để mở rộng đường dẫn linh lực, khai mở ô Ngọc Bội vĩnh viễn!
            </p>
          </div>
        </div>

        {/* Zhen Qi Counter */}
        <div className="bg-slate-900 border border-purple-500/40 px-4 py-2 rounded-xl text-center flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <div>
            <div className="text-caption text-slate-400 font-mono flex items-center justify-center gap-1">
              <span>Chân Khí Tích Lũy</span>
              <TermTooltip termId="chan_khi" />
            </div>
            <div className="text-lg font-black text-purple-300 font-mono">
              {meridianSystem.zhenQi.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {actionMsg && (
        <div className="p-3 bg-slate-900 border border-purple-500/30 rounded-xl text-xs text-purple-300 font-mono">
          {actionMsg}
        </div>
      )}

      {/* Stats Summary Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-400 text-caption">Tăng Sát Thương</span>
          <div className="text-purple-300 font-bold mt-0.5">+{totalStats.totalAtk} ATK</div>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-400 text-caption">Tăng HP Sinh Lực</span>
          <div className="text-emerald-400 font-bold mt-0.5">+{totalStats.totalHp} HP</div>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-400 text-caption">Tăng Phòng Thủ</span>
          <div className="text-sky-400 font-bold mt-0.5">+{totalStats.totalDef} DEF</div>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-400 text-caption">Ngọc Bội Cộng Thêm</span>
          <div className="text-amber-300 font-bold mt-0.5">
            +{totalStats.bonusStr + totalStats.bonusAgi + totalStats.bonusInt + totalStats.bonusVit} Thuộc Tính
          </div>
        </div>
      </div>

      {/* Main Grid: 12 Meridians List + Selected Meridian Details */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left: 12 Meridian Nodes Grid */}
        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
          {meridianSystem.meridians.map((m) => {
            const isSelected = selectedNode.id === m.id;
            return (
              <div
                key={m.id}
                onClick={() => setSelectedNode(m)}
                className={`p-3 rounded-xl border cursor-pointer transition flex flex-col justify-between gap-2 ${
                  isSelected
                    ? "bg-slate-900 border-purple-500 ring-1 ring-purple-500/50"
                    : m.isUnlocked
                    ? "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                    : "bg-slate-950/80 border-slate-800/60 opacity-60 hover:opacity-80"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">{m.name}</span>
                  {m.isUnlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-500" />
                  )}
                </div>

                <div className="text-caption font-mono text-purple-300 flex justify-between">
                  <span>{m.chineseName}</span>
                  <span>{m.isUnlocked ? `Cấp ${m.level}` : "Chưa Mở"}</span>
                </div>

                {/* Jade Slot Indicator */}
                <div className="pt-1 border-t border-slate-800/80 flex items-center justify-between text-caption font-mono">
                  <span className="text-slate-500">Ô Ngọc:</span>
                  {m.equippedJade ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      {m.equippedJade.icon} {m.equippedJade.name}
                    </span>
                  ) : (
                    <span className="text-slate-600">
                      {m.isUnlocked ? "Trống" : "Khóa"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Selected Meridian Detail Card */}
        <div className="md:col-span-5 bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-purple-300 text-base flex items-center gap-2">
                  {selectedNode.name} ({selectedNode.chineseName})
                </h3>
                <span className="text-caption text-amber-400 font-mono">{selectedNode.elementTag}</span>
              </div>
              <span className="text-xs font-bold font-mono bg-purple-500/20 text-purple-300 px-3 py-1 rounded-lg border border-purple-500/30">
                {selectedNode.isUnlocked ? `Cấp ${selectedNode.level}` : "Chưa Đả Thông"}
              </span>
            </div>

            <p className="text-xs text-slate-300 italic leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
              "{selectedNode.description}"
            </p>

            {/* Granted Stats */}
            <div className="space-y-1.5 text-xs font-mono">
              <div className="text-caption text-slate-400 font-bold uppercase tracking-wider">Chỉ Số Đạt Được:</div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Sát Thương (ATK):</span>
                  <span className="text-purple-300 font-bold">+{selectedNode.bonusAtk}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Máu Tối Đa (HP):</span>
                  <span className="text-emerald-400 font-bold">+{selectedNode.bonusHp}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Phòng Thủ (DEF):</span>
                  <span className="text-sky-400 font-bold">+{selectedNode.bonusDef}</span>
                </div>
              </div>
            </div>

            {/* Jade Pendant Slot Container */}
            <div className="space-y-1.5">
              <div className="text-caption text-slate-400 font-bold uppercase tracking-wider">
                Khảm Ô Ngọc Bội Kinh Mạch:
              </div>

              {selectedNode.isUnlocked ? (
                selectedNode.equippedJade ? (
                  <div className="bg-slate-950 p-3 rounded-xl border border-purple-500/40 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{selectedNode.equippedJade.icon}</span>
                      <div>
                        <div className="text-xs font-bold text-amber-300">{selectedNode.equippedJade.name}</div>
                        <div className="text-caption text-slate-400">{selectedNode.equippedJade.description}</div>
                      </div>
                    </div>
                    <button
                      onClick={handleUnequipJade}
                      className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-caption font-bold rounded-lg transition"
                    >
                      Tháo
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowJadeModal(true)}
                    className="w-full bg-slate-950 hover:bg-slate-800 border border-dashed border-purple-500/50 p-3 rounded-xl text-xs font-bold text-purple-300 transition flex items-center justify-center gap-2"
                  >
                    <PlusCircle className="w-4 h-4 text-purple-400" /> Khảm Ngọc Bội Từ Túi Đồ
                  </button>
                )
              ) : (
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-caption text-slate-500 text-center font-mono">
                  🔒 Cần đả thông kinh mạch này để mở ô Ngọc Bội.
                </div>
              )}
            </div>
          </div>

          {/* Unlock/Upgrade Action Button */}
          <button
            onClick={() => handleUnlockOrUpgrade(selectedNode.id)}
            disabled={meridianSystem.zhenQi < selectedNode.reqZhenQi}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-40 text-slate-100 font-bold py-3 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            {selectedNode.isUnlocked
              ? `Thăng Cấp Kinh Mạch (Cần ${selectedNode.reqZhenQi} Chân Khí)`
              : `Đả Thông Kinh Mạch (Cần ${selectedNode.reqZhenQi} Chân Khí)`}
          </button>
        </div>
      </div>

      {/* Jade Inventory Selection Modal */}
      <Modal
        isOpen={showJadeModal}
        onClose={() => setShowJadeModal(false)}
        size="lg"
        panelClassName="bg-slate-950 border border-purple-500/50 rounded-2xl text-slate-100"
        title={<span className="font-bold text-purple-300 text-title">Chọn Ngọc Bội Để Khảm</span>}
      >
        <div className="p-5 space-y-2 max-h-[60vh] overflow-y-auto">
          {meridianSystem.jadeInventory.length === 0 ? (
            <p className="text-body text-slate-500 font-mono text-center py-6">
              Túi đồ hiện chưa có Ngọc Bội! Tham gia săn Boss hoặc vượt Phó Bản để nhận Ngọc Bội.
            </p>
          ) : (
            meridianSystem.jadeInventory.map((j) => (
              <div
                key={j.id}
                onClick={() => handleEquipJade(j.id)}
                className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/50 rounded-xl cursor-pointer transition flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{j.icon}</span>
                  <div>
                    <div className="text-xs font-bold text-amber-300">{j.name}</div>
                    <div className="text-caption text-slate-400">{j.description}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="px-3 py-1.5 min-h-[36px] bg-purple-500/20 text-purple-300 text-caption font-bold rounded-lg border border-purple-500/30"
                >
                  Khảm
                </button>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}

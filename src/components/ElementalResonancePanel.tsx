/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Item, ElementType } from "../types";
import { calculateElementalResonance, ElementalResonanceInfo, ElementalTierBonus } from "../utils/ElementalResonance";
import { Sparkles, Shield, Zap, Heart, Target, ChevronRight, Info, Award, Flame } from "lucide-react";
import { soundEffects } from "../utils/SoundEffects";

interface ElementalResonancePanelProps {
  equippedItems: Item[];
  playerElement?: ElementType;
}

export default function ElementalResonancePanel({
  equippedItems,
  playerElement,
}: ElementalResonancePanelProps) {
  const [selectedElement, setSelectedElement] = useState<ElementType | null>(null);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);

  const resonanceData = calculateElementalResonance(equippedItems);
  const { resList, dominantResonance, totalResonanceMultiplier, totalAtkMultiplier, totalDefMultiplier, totalHpMultiplier, totalCritBonus } = resonanceData;

  const activeResonances = resList.filter((r) => r.activeTier !== null);

  const currentDisplayRes = selectedElement
    ? resList.find((r) => r.element === selectedElement) || resList[0]
    : dominantResonance || resList[0];

  return (
    <div className="bg-slate-950/90 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-2xl relative overflow-hidden backdrop-blur-md">
      {/* Background ambient element glow */}
      {dominantResonance?.activeTier && (
        <div
          className="absolute -right-24 -top-24 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-700 animate-pulse"
          style={{ backgroundColor: dominantResonance.color }}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/40 flex items-center justify-center text-xl shadow-lg shrink-0">
            ☯️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-black text-sm sm:text-base text-amber-300 tracking-wide uppercase flex items-center gap-1.5">
                Cộng Hưởng Ngũ Hành Trang Bị
              </h3>
              <span className="px-2 py-0.5 rounded-full text-xxs font-mono font-bold bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400 animate-spin" />
                Elemental Resonance
              </span>
            </div>
            <p className="text-xs text-slate-400 font-serif mt-0.5">
              Mặc đồng bộ trang bị cùng Ngũ Hành (2 / 4 / 6 / 8 món) để khai mở Pháp Trận Hào Quang & Bội Số Thuộc Tính!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={() => {
              setShowHelpModal(!showHelpModal);
              soundEffects.playClick();
            }}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1.5 transition cursor-pointer hover:bg-slate-850"
            title="Quy tắc Cộng Hưởng"
          >
            <Info className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Quy Tắc</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Multiplier Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
        <div className="bg-slate-900/80 border border-amber-500/20 p-2.5 rounded-xl flex items-center gap-2.5 shadow-sm">
          <div className="p-2 rounded-lg bg-amber-950/60 border border-amber-500/30 text-amber-400 shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-serif text-slate-400">Bội Số Tấn Công</div>
            <div className="text-sm font-mono font-black text-amber-300">
              +{Math.round((totalAtkMultiplier - 1) * 100)}% ATK
            </div>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-emerald-500/20 p-2.5 rounded-xl flex items-center gap-2.5 shadow-sm">
          <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 shrink-0">
            <Heart className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-serif text-slate-400">Bội Số Khí Huyết</div>
            <div className="text-sm font-mono font-black text-emerald-300">
              +{Math.round((totalHpMultiplier - 1) * 100)}% HP
            </div>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-cyan-500/20 p-2.5 rounded-xl flex items-center gap-2.5 shadow-sm">
          <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-serif text-slate-400">Bội Số Phòng Thủ</div>
            <div className="text-sm font-mono font-black text-cyan-300">
              +{Math.round((totalDefMultiplier - 1) * 100)}% DEF
            </div>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-rose-500/20 p-2.5 rounded-xl flex items-center gap-2.5 shadow-sm">
          <div className="p-2 rounded-lg bg-rose-950/60 border border-rose-500/30 text-rose-400 shrink-0">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-serif text-slate-400">Bạo Kích Cộng Thêm</div>
            <div className="text-sm font-mono font-black text-rose-300">
              +{(totalCritBonus * 100).toFixed(1)}% CRIT
            </div>
          </div>
        </div>
      </div>

      {/* 5 Elements Selection Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-serif font-bold text-slate-300 flex items-center gap-1.5">
            <span>⚔️ Bộ Trang Bị Ngũ Hành Đang Mặc ({equippedItems.length} món)</span>
          </span>
          <span className="text-xxs font-mono text-slate-400">
            {activeResonances.length > 0
              ? `Kích hoạt ${activeResonances.length} loại Cộng Hưởng`
              : "Chưa kích hoạt bộ 2/4/6/8 món"}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {resList.map((res) => {
            const isSelected = (selectedElement || dominantResonance?.element || ElementType.KIM) === res.element;
            const hasActive = res.activeTier !== null;

            return (
              <button
                key={res.element}
                onClick={() => {
                  setSelectedElement(res.element);
                  soundEffects.playClick();
                }}
                className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all duration-200 cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? "bg-slate-900 border-amber-400 shadow-md ring-1 ring-amber-400/50 scale-[1.02]"
                    : "bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50"
                }`}
              >
                {/* Active resonance top badge */}
                {hasActive && (
                  <div
                    className="absolute top-0 right-0 w-2.5 h-2.5 rounded-bl-lg"
                    style={{ backgroundColor: res.color }}
                  />
                )}

                <div className="text-lg leading-none">{res.symbol}</div>
                <div className="text-xs font-serif font-bold" style={{ color: res.color }}>
                  {res.element}
                </div>

                <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-slate-300">
                  <span className={hasActive ? "text-amber-300 font-black" : "text-slate-400"}>
                    {res.equippedCount} món
                  </span>
                </div>

                {hasActive ? (
                  <span
                    className="text-[9px] font-mono px-1 py-0.2 rounded font-black whitespace-nowrap"
                    style={{
                      backgroundColor: `${res.color}22`,
                      color: res.color,
                      borderColor: `${res.color}55`,
                    }}
                  >
                    Tầng {res.activeTier?.pieceCount}
                  </span>
                ) : (
                  <span className="text-[9px] font-mono text-slate-600">0/2</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Element Detailed Resonance Card & Aura Display */}
      {currentDisplayRes && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 relative overflow-hidden transition-all duration-300">
          {/* Active Aura Visual Banner */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-3">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl border shadow-inner shrink-0 relative"
                style={{
                  backgroundColor: `${currentDisplayRes.color}15`,
                  borderColor: `${currentDisplayRes.color}40`,
                }}
              >
                {currentDisplayRes.symbol}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-serif font-bold text-sm text-slate-100 flex items-center gap-1.5">
                    {currentDisplayRes.elementName}
                  </h4>
                  <span
                    className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border"
                    style={{
                      color: currentDisplayRes.color,
                      borderColor: `${currentDisplayRes.color}40`,
                      backgroundColor: `${currentDisplayRes.color}15`,
                    }}
                  >
                    Đang mặc: {currentDisplayRes.equippedCount} món
                  </span>
                </div>

                {currentDisplayRes.activeTier ? (
                  <div className="text-xs font-serif text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Hào Quang Hoạt Động: </span>
                    <span className="text-amber-300 underline underline-offset-2">
                      {currentDisplayRes.activeTier.auraName} ({currentDisplayRes.activeTier.tierName})
                    </span>
                  </div>
                ) : (
                  <div className="text-xs font-serif text-slate-400 mt-0.5">
                    Cần mặc tối thiểu 2 món hệ {currentDisplayRes.element} để kích hoạt Hào Quang tầng 1.
                  </div>
                )}
              </div>
            </div>

            {/* Active Aura Badge */}
            {currentDisplayRes.activeTier && (
              <div
                className="px-3 py-1.5 rounded-lg border flex items-center gap-2 shrink-0"
                style={{
                  backgroundColor: `${currentDisplayRes.color}15`,
                  borderColor: `${currentDisplayRes.color}50`,
                }}
              >
                <div
                  className="w-2.5 h-2.5 rounded-full shadow-lg"
                  style={{ backgroundColor: currentDisplayRes.color }}
                />
                <div className="text-right">
                  <div className="text-[9px] font-serif uppercase tracking-wider text-slate-400 leading-none">
                    Hào Quang Pháp Trận
                  </div>
                  <div className="text-xs font-mono font-black" style={{ color: currentDisplayRes.color }}>
                    x{currentDisplayRes.activeTier.statMultiplier.toFixed(2)} Sức Mạnh
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Current Aura description if active */}
          {currentDisplayRes.activeTier && (
            <div
              className="p-3 rounded-lg border mb-4 font-serif text-xs leading-relaxed"
              style={{
                backgroundColor: `${currentDisplayRes.color}0a`,
                borderColor: `${currentDisplayRes.color}25`,
                color: "#e2e8f0",
              }}
            >
              <div className="font-bold mb-1 flex items-center gap-1.5" style={{ color: currentDisplayRes.color }}>
                <Flame className="w-3.5 h-3.5" />
                <span>Hiệu ứng Hào Quang: {currentDisplayRes.activeTier.auraName}</span>
              </div>
              <p className="text-slate-300 text-xs">{currentDisplayRes.activeTier.auraDesc}</p>
            </div>
          )}

          {/* Resonance Tier Milestones (2, 4, 6, 8 pieces) */}
          <div className="space-y-2.5">
            <div className="text-xs font-serif font-bold text-slate-300">
              Các Mốc Kích Hoạt Bộ Trang Bị ({currentDisplayRes.element}):
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {currentDisplayRes.allTiers.map((tier) => {
                const isReached = currentDisplayRes.equippedCount >= tier.pieceCount;
                const isCurrentActive = currentDisplayRes.activeTier?.pieceCount === tier.pieceCount;

                return (
                  <div
                    key={tier.pieceCount}
                    className={`p-3 rounded-xl border transition-all duration-300 flex flex-col justify-between relative overflow-hidden ${
                      isCurrentActive
                        ? "bg-slate-950 border-amber-400/90 shadow-lg ring-1 ring-amber-400/60"
                        : isReached
                        ? "bg-slate-950/90 border-emerald-500/40"
                        : "bg-slate-950/40 border-slate-800/80 opacity-60"
                    }`}
                  >
                    {/* Status Badge */}
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`text-xs font-serif font-black px-2 py-0.5 rounded-full border ${
                          isReached
                            ? "bg-emerald-950 text-emerald-300 border-emerald-500/40"
                            : "bg-slate-900 text-slate-500 border-slate-800"
                        }`}
                      >
                        Bộ {tier.pieceCount} món
                      </span>

                      {isCurrentActive && (
                        <span className="text-[9px] font-mono font-black text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-400/50">
                          ĐANG KÍCH HOẠT
                        </span>
                      )}
                    </div>

                    <div className="font-serif text-xs font-bold text-slate-200 mt-1">{tier.tierName}</div>

                    {/* Stats List */}
                    <div className="my-2 bg-slate-900/80 p-2 rounded-lg border border-slate-800/70 font-mono text-[10px] space-y-0.5">
                      {tier.atkBonusPct > 0 && (
                        <div className="text-amber-300 font-bold">
                          • Sát thương: +{(tier.atkBonusPct * 100).toFixed(0)}%
                        </div>
                      )}
                      {tier.hpBonusPct > 0 && (
                        <div className="text-emerald-300 font-bold">
                          • Sinh mệnh: +{(tier.hpBonusPct * 100).toFixed(0)}%
                        </div>
                      )}
                      {tier.defBonusPct > 0 && (
                        <div className="text-cyan-300 font-bold">
                          • Phòng ngự: +{(tier.defBonusPct * 100).toFixed(0)}%
                        </div>
                      )}
                      {tier.critBonusPct > 0 && (
                        <div className="text-rose-300 font-bold">
                          • Bạo kích: +{(tier.critBonusPct * 100).toFixed(0)}%
                        </div>
                      )}
                    </div>

                    <div className="text-[10px] font-serif text-slate-400 italic">
                      ✨ {tier.auraName}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-950 border border-amber-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="font-serif font-black text-base text-amber-300 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                Quy Tắc Cộng Hưởng Ngũ Hành (Elemental Resonance)
              </h4>
              <button
                onClick={() => setShowHelpModal(false)}
                className="text-slate-400 hover:text-white text-lg font-mono cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-serif text-xs text-slate-300 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
              <p>
                Trang bị trong giới tu tiên đều sở hữu linh tính nguyên tố Ngũ Hành (<strong className="text-amber-300">Kim</strong>, <strong className="text-emerald-300">Mộc</strong>, <strong className="text-cyan-300">Thủy</strong>, <strong className="text-rose-300">Hỏa</strong>, <strong className="text-orange-300">Thổ</strong>).
              </p>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1.5 font-mono text-[11px]">
                <div className="text-amber-400 font-bold">⚡ Các Mốc Kích Hoạt Bộ Đồng Nguyên Tố:</div>
                <div className="text-slate-300">• <strong className="text-amber-300">Bộ 2 Món</strong>: Kích hoạt Hào Quang Sơ Phát (+8% Thuộc tính đặc thù).</div>
                <div className="text-slate-300">• <strong className="text-amber-300">Bộ 4 Món</strong>: Kích hoạt Hào Quang Tinh Hoa (+18% Bội số Công/Thủ).</div>
                <div className="text-slate-300">• <strong className="text-amber-300">Bộ 6 Món</strong>: Kích hoạt Pháp Trận Thần Tông (+30% Sát thương toàn phần).</div>
                <div className="text-slate-300">• <strong className="text-amber-300">Bộ 8 Món (Thần Cảnh)</strong>: Khai mở Thể Phách Vô Thượng (+50% đến +65% Sát thương/Khí Huyết).</div>
              </div>
              <p>
                Đạo hữu có thể kết hợp đa nguyên tố (ví dụ 4 món Hỏa + 4 món Kim) để kích hoạt song song 2 hiệu ứng Hào Quang cùng một lúc!
              </p>
            </div>

            <button
              onClick={() => setShowHelpModal(false)}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider transition cursor-pointer"
            >
              Đã Rõ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

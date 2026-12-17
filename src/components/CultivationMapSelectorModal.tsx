/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from "react";
import { ElementType } from "../types";
import { BOSSES_LIST, BossData } from "../utils/gameData";
import { CULTIVATION_MAPS, CultivationMapConfig } from "../utils/CultivationMapSystem";

interface CultivationMapSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocationId: string;
  playerLevel: number;
  bossSpawned: boolean;
  onSelectLocation: (mapId: string) => void;
  onSummonMapBoss: (mapId: string, bossId: string) => void;
}

const ELEMENT_LABEL: Record<ElementType | "ALL", string> = {
  ALL: "Ngũ Hành Cân Bằng",
  [ElementType.KIM]: "Hệ Kim",
  [ElementType.MOC]: "Hệ Mộc",
  [ElementType.THUY]: "Hệ Thủy",
  [ElementType.HOA]: "Hệ Hỏa",
  [ElementType.THO]: "Hệ Thổ",
};

const ELEMENT_COLOR_CLASS: Record<ElementType | "ALL", string> = {
  ALL: "text-amber-300",
  [ElementType.KIM]: "text-yellow-300",
  [ElementType.MOC]: "text-emerald-300",
  [ElementType.THUY]: "text-cyan-300",
  [ElementType.HOA]: "text-rose-300",
  [ElementType.THO]: "text-orange-300",
};

export const CultivationMapSelectorModal: React.FC<CultivationMapSelectorModalProps> = ({
  isOpen,
  onClose,
  currentLocationId,
  playerLevel,
  bossSpawned,
  onSelectLocation,
  onSummonMapBoss,
}) => {
  const [inspectedMapId, setInspectedMapId] = useState<string>(currentLocationId);

  useEffect(() => {
    if (isOpen) {
      setInspectedMapId(currentLocationId);
    }
  }, [isOpen, currentLocationId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const selectedMap: CultivationMapConfig = useMemo(
    () => CULTIVATION_MAPS.find((m) => m.id === inspectedMapId) || CULTIVATION_MAPS[0],
    [inspectedMapId]
  );

  const guardianBoss: BossData | undefined = useMemo(
    () => BOSSES_LIST.find((b) => b.id === selectedMap.guardianBossId),
    [selectedMap]
  );

  if (!isOpen) return null;

  const isCurrentMap = selectedMap.id === currentLocationId;
  const isOverLevelWarning = playerLevel < selectedMap.recommendedLevel;

  const activeCombatBonuses: Array<{ label: string; value: string; tone: string }> = [
    { label: "Kinh Nghiệm", value: `×${selectedMap.bonuses.expMult.toFixed(2)}`, tone: "text-emerald-300" },
    { label: "Vàng Rơi", value: `×${selectedMap.bonuses.goldMult.toFixed(2)}`, tone: "text-amber-300" },
    { label: "Độ Mạnh Quái", value: `×${selectedMap.monsterPowerMult.toFixed(2)}`, tone: "text-rose-300" },
    {
      label: "Tỷ Lệ Hiếm",
      value: selectedMap.bonuses.rareDropBonusPct > 0 ? `+${selectedMap.bonuses.rareDropBonusPct}%` : "Chuẩn",
      tone: "text-purple-300",
    },
  ];

  const tacticalBonuses: string[] = [];
  if (selectedMap.bonuses.atkBonusPct > 0) tacticalBonuses.push(`+${selectedMap.bonuses.atkBonusPct}% Công Kích`);
  if (selectedMap.bonuses.critBonusPct > 0) tacticalBonuses.push(`+${selectedMap.bonuses.critBonusPct}% Bạo Kích`);
  if (selectedMap.bonuses.cdrBonusPct > 0) tacticalBonuses.push(`-${selectedMap.bonuses.cdrBonusPct}% Hồi Chiêu`);
  if (selectedMap.bonuses.penetrationBonusPct > 0) tacticalBonuses.push(`+${selectedMap.bonuses.penetrationBonusPct}% Xuyên Giáp`);
  if (selectedMap.bonuses.allStatBonusPct > 0) tacticalBonuses.push(`+${selectedMap.bonuses.allStatBonusPct}% Toàn Chỉ Số`);
  if (selectedMap.bonuses.stoneDropBonusPct > 0) tacticalBonuses.push(`+${selectedMap.bonuses.stoneDropBonusPct}% Đá Cường Hóa`);
  if (selectedMap.bonuses.herbDropBonusPct > 0) tacticalBonuses.push(`+${selectedMap.bonuses.herbDropBonusPct}% Linh Dược`);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cultivation-map-modal-title"
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="text-xl" aria-hidden="true">🗺️</span>
              <h2 id="cultivation-map-modal-title" className="text-base sm:text-lg font-bold tracking-tight text-amber-200 truncate">
                Bản Đồ Tu Luyện &amp; Bí Cảnh Ngũ Hành
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              8 vùng địa linh nhân kiệt · Cấp độ hiện tại: <span className="text-amber-300 font-semibold">Cấp {playerLevel}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            Đóng (Esc)
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Map Roster Left Rail */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-800 overflow-y-auto p-3 space-y-1.5 bg-slate-950/40 max-h-60 lg:max-h-none">
            {CULTIVATION_MAPS.map((mapItem) => {
              const selected = mapItem.id === selectedMap.id;
              const activeHere = mapItem.id === currentLocationId;
              const aboveRec = playerLevel < mapItem.recommendedLevel;

              return (
                <button
                  key={mapItem.id}
                  type="button"
                  onClick={() => setInspectedMapId(mapItem.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-start gap-3 ${
                    selected
                      ? "bg-slate-800/95 border-amber-500/70 shadow-lg shadow-amber-950/20"
                      : "bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg bg-gradient-to-br ${mapItem.color} flex items-center justify-center text-lg shrink-0 shadow-inner`}
                  >
                    {mapItem.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-100 truncate">
                        {mapItem.name}
                      </span>
                      {activeHere && (
                        <span className="text-[10px] font-bold text-emerald-300 whitespace-nowrap shrink-0">
                          Đang Tu Luyện
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-1.5 tabular-nums">
                      <span className={ELEMENT_COLOR_CLASS[mapItem.dominantElement]}>
                        {ELEMENT_LABEL[mapItem.dominantElement]}
                      </span>
                      <span>·</span>
                      <span>{mapItem.realmLabel}</span>
                      <span>·</span>
                      <span className={aboveRec ? "text-amber-300 font-semibold" : "text-slate-400"}>
                        Đề xuất Cấp {mapItem.recommendedLevel}+
                      </span>
                    </div>
                    <div className="text-[11px] text-sky-300/90 mt-1 truncate">
                      {mapItem.auraSummary}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Inspected Map Details Right Pane */}
          <div className="lg:col-span-7 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Hero Banner */}
            <div className="relative rounded-xl border border-slate-800 overflow-hidden bg-slate-950 p-4 sm:p-5">
              <div
                className="absolute inset-0 opacity-25 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 85% 20%, ${selectedMap.accentHex}, transparent 62%)`,
                }}
              />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${selectedMap.color} flex items-center justify-center text-2xl shrink-0 shadow-lg`}
                  >
                    {selectedMap.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h3 className="text-lg font-bold text-white">{selectedMap.name}</h3>
                      <span className="text-xs font-semibold text-slate-400">· {selectedMap.badge}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                      <span className={ELEMENT_COLOR_CLASS[selectedMap.dominantElement]}>
                        {ELEMENT_LABEL[selectedMap.dominantElement]}
                      </span>
                      {" · "}
                      {selectedMap.realmLabel}
                      {" · "}
                      Đề xuất Cấp {selectedMap.recommendedLevel}+
                    </p>
                  </div>
                </div>
              </div>
              <p className="relative text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
                {selectedMap.desc}
              </p>

              {isOverLevelWarning && (
                <div className="relative mt-3 px-3 py-2 rounded-lg bg-amber-950/50 border border-amber-500/40 text-xs text-amber-200 leading-relaxed">
                  <strong>Cảnh báo vượt cấp:</strong> Bản đồ này đề xuất tu vi từ Cấp {selectedMap.recommendedLevel} trở lên (quái mạnh ×{selectedMap.monsterPowerMult.toFixed(2)}). Bạn vẫn có thể tự do tiến vào khiêu chiến nếu tự tin vào trang bị và chiến thuật!
                </div>
              )}
            </div>

            {/* Key Multipliers */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {activeCombatBonuses.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2.5"
                >
                  <div className="text-[11px] text-slate-400">{stat.label}</div>
                  <div className={`text-base font-bold mt-0.5 tabular-nums ${stat.tone}`}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Địa Lợi Mechanics */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  Địa Lợi &amp; Hiệu Ứng Chiến Trường
                </span>
                <span className="text-xs font-semibold text-amber-300">{selectedMap.fieldMechanicTitle}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedMap.fieldMechanicDesc}
              </p>
              {tacticalBonuses.length > 0 && (
                <div className="pt-1.5 border-t border-slate-800/80 text-xs text-emerald-300/90 tabular-nums">
                  Chỉ số gia trì trực tiếp: {tacticalBonuses.join(" · ")}
                </div>
              )}
            </div>

            {/* Native Monsters & Guardian Boss */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Quần Thể Yêu Thú Bản Địa
                </div>
                <div className="space-y-2">
                  {selectedMap.monsters.map((mob) => (
                    <div
                      key={mob.name}
                      className="flex items-center justify-between gap-2 text-xs border-b border-slate-800/60 pb-1.5 last:border-b-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-200 truncate">{mob.name}</div>
                        <div className={`text-[11px] ${ELEMENT_COLOR_CLASS[mob.element]}`}>
                          {ELEMENT_LABEL[mob.element]}
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                        HP ×{mob.hpMult.toFixed(2)} · Công ×{mob.atkMult.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-rose-300 mb-2">
                    Bá Chủ Trấn Thủ Khu Vực
                  </div>
                  {guardianBoss ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{guardianBoss.icon}</span>
                        <span className="font-bold text-sm text-rose-200">{guardianBoss.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 tabular-nums">
                        <span className={ELEMENT_COLOR_CLASS[guardianBoss.element]}>
                          {ELEMENT_LABEL[guardianBoss.element]}
                        </span>
                        {" · "}
                        Khắc tinh: <span className={ELEMENT_COLOR_CLASS[guardianBoss.weakness]}>{ELEMENT_LABEL[guardianBoss.weakness]}</span>
                      </div>
                      <div className="text-xs text-slate-300 tabular-nums">
                        Sinh Lực: <span className="text-rose-300 font-semibold">{guardianBoss.hp.toLocaleString("vi-VN")}</span> · Công:{" "}
                        <span className="text-amber-300 font-semibold">{guardianBoss.atk.toLocaleString("vi-VN")}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                        {guardianBoss.description}
                      </p>
                      <div className="text-[11px] text-emerald-300/90 leading-snug pt-1">
                        Chiến lợi phẩm: {guardianBoss.rewards}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Không có thông tin Bá Chủ cho khu vực này.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-800 bg-slate-950/80">
          <div className="text-xs text-slate-400">
            Khi chuyển bản đồ, quần thể quái thường sẽ được làm mới theo địa danh mới.
          </div>
          <div className="flex items-center gap-2.5">
            {guardianBoss && (
              <button
                type="button"
                disabled={bossSpawned}
                onClick={() => {
                  onSummonMapBoss(selectedMap.id, guardianBoss.id);
                  onClose();
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all whitespace-nowrap shrink-0 ${
                  bossSpawned
                    ? "bg-slate-800/70 border-slate-700 text-slate-500 cursor-not-allowed"
                    : "bg-rose-900/70 hover:bg-rose-800 border-rose-500/60 text-rose-100 shadow-lg shadow-rose-950/30"
                }`}
              >
                {bossSpawned ? "Đang Giao Chiến Boss" : `👹 Triệu Hồi ${guardianBoss.name.replace(" (BOSS)", "")}`}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (!isCurrentMap) {
                  onSelectLocation(selectedMap.id);
                }
                onClose();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                isCurrentMap
                  ? "bg-emerald-700/80 border border-emerald-500/60 text-emerald-100"
                  : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-lg shadow-amber-950/30"
              }`}
            >
              {isCurrentMap ? "✓ Đang Ở Bản Đồ Này" : `🚀 Dịch Chuyển Đến ${selectedMap.name}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

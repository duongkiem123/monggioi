/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from "react";
import { ElementType, EquipmentSlotType, Item, Rarity } from "../types";
import {
  ELIXIR_CATALOG,
  NAMED_SET_DEFINITIONS,
  SLOT_NAME_TEMPLATES,
  UNIQUE_EQUIPMENT_CATALOG,
  UniqueEquipmentCategory,
  evaluateNamedSetBonuses,
  getRarityVietnameseTag,
} from "../utils/EquipmentCatalog";
import { CAULDRON_RECIPES } from "../utils/OfflineCauldronManager";
import { COOKING_RECIPES } from "./CookingScreen";
import { EQUIPMENT_SETS } from "../models/SetBonusManager";
import { BookOpen, Crown, FlaskConical, Shield, Sparkles, Utensils, X, CheckCircle2, Compass } from "lucide-react";

interface EquipmentCompendiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  equippedItems: Item[];
  inventory: Item[];
  playerElement: ElementType;
}

const SLOT_ORDER: { slot: EquipmentSlotType; label: string; group: string }[] = [
  { slot: EquipmentSlotType.VU_KHI, label: "Vũ Khí (Binh Khí)", group: "Công Kích" },
  { slot: EquipmentSlotType.AO, label: "Chiến Giáp / Đạo Bào", group: "Phòng Cụ" },
  { slot: EquipmentSlotType.MU, label: "Tiên Quan / Chiến Khôi", group: "Phòng Cụ" },
  { slot: EquipmentSlotType.DAI_LUNG, label: "Yêu Đới / Đai Lưng", group: "Phòng Cụ" },
  { slot: EquipmentSlotType.GIAY, label: "Thần Hài / Bộ Ngoa", group: "Phòng Cụ" },
  { slot: EquipmentSlotType.BAO_TAY, label: "Hộ Uyển / Bao Tay", group: "Phòng Cụ" },
  { slot: EquipmentSlotType.PHI_PHONG, label: "Phi Phong / Tiên Bào", group: "Phòng Cụ" },
  { slot: EquipmentSlotType.DAY_CHUYEN, label: "Hạng Liên / Dây Chuyền", group: "Trang Sức" },
  { slot: EquipmentSlotType.NHAN, label: "Linh Giới Trái", group: "Trang Sức" },
  { slot: EquipmentSlotType.NHAN_2, label: "Huyết Giới Phải", group: "Trang Sức" },
  { slot: EquipmentSlotType.NGOC_BOI, label: "Ngọc Bội Hộ Mệnh", group: "Trang Sức" },
  { slot: EquipmentSlotType.QUAN_AN, label: "Quan Ấn / Lệnh Bài", group: "Bảo Vật" },
  { slot: EquipmentSlotType.PHAP_BAO_1, label: "Pháp Bảo Công", group: "Bảo Vật" },
  { slot: EquipmentSlotType.PHAP_BAO_2, label: "Pháp Bảo Thủ", group: "Bảo Vật" },
  { slot: EquipmentSlotType.THU_CUOI, label: "Linh Thú / Tọa Kỵ", group: "Bảo Vật" },
];

const TIER_RARITIES: { rarity: Rarity; badge: string; border: string; text: string }[] = [
  {
    rarity: Rarity.THUONG,
    badge: "Phẩm 1 • Phàm Phẩm",
    border: "border-slate-700 bg-slate-900/80",
    text: "text-slate-300",
  },
  {
    rarity: Rarity.TOT,
    badge: "Phẩm 2 • Ưu Tú",
    border: "border-emerald-500/50 bg-emerald-950/30",
    text: "text-emerald-300",
  },
  {
    rarity: Rarity.HIEM,
    badge: "Phẩm 3 • Trân Phẩm",
    border: "border-cyan-500/50 bg-cyan-950/30",
    text: "text-cyan-300",
  },
  {
    rarity: Rarity.HUYEN_THOAI,
    badge: "Phẩm 4 • Huyền Thoại",
    border: "border-amber-500/60 bg-amber-950/30",
    text: "text-amber-300",
  },
  {
    rarity: Rarity.THAN_THOAI,
    badge: "Phẩm 5 • Thần Thoại",
    border: "border-rose-500/70 bg-rose-950/30",
    text: "text-rose-300",
  },
];

const ELEMENTS: ElementType[] = [
  ElementType.KIM,
  ElementType.MOC,
  ElementType.THUY,
  ElementType.HOA,
  ElementType.THO,
];

export const EquipmentCompendiumModal: React.FC<EquipmentCompendiumModalProps> = ({
  isOpen,
  onClose,
  equippedItems,
  inventory,
  playerElement,
}) => {
  const [activeTab, setActiveTab] = useState<"EQUIPMENT" | "SETS" | "UNIQUES" | "ELIXIRS">("EQUIPMENT");
  const [uniqueFilter, setUniqueFilter] = useState<"ALL" | UniqueEquipmentCategory>("ALL");
  const [setElementFilter, setSetElementFilter] = useState<"ALL" | ElementType>("ALL");
  const [setOnlyOwned, setSetOnlyOwned] = useState<boolean>(false);
  const [selectedElement, setSelectedElement] = useState<ElementType>(playerElement || ElementType.KIM);
  const [selectedSlot, setSelectedSlot] = useState<EquipmentSlotType>(EquipmentSlotType.VU_KHI);

  const ownedNames = useMemo(() => {
    const eqNames = new Set(equippedItems.filter(Boolean).map((i) => i.name));
    const bagNames = new Set(inventory.filter(Boolean).map((i) => i.name));
    return { eqNames, bagNames };
  }, [equippedItems, inventory]);

  const setEvaluation = useMemo(() => evaluateNamedSetBonuses(equippedItems), [equippedItems]);

  if (!isOpen) return null;

  const activeTemplate = SLOT_NAME_TEMPLATES[selectedSlot]?.[selectedElement];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="bg-slate-950 border-2 border-amber-500/60 rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-[0_0_40px_rgba(245,158,11,0.25)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-800 bg-gradient-to-r from-amber-950/40 via-slate-950 to-emerald-950/30">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-serif font-black text-amber-300 uppercase tracking-wide">
                ĐỒ GIÁM VẠN BẢO — BÁCH KHOA TRANG BỊ & TỌA KỴ
              </h3>
              <p className="text-[11px] font-mono text-slate-400">
                15 Ô × 5 Ngũ Hành · {NAMED_SET_DEFINITIONS.length} Thần Bộ Danh Môn · {UNIQUE_EQUIPMENT_CATALOG.length} Kỳ Bảo & Tọa Kỵ · {ELIXIR_CATALOG.length} Linh Đan
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
            aria-label="Đóng Đồ Giám"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 px-5 pt-3 pb-2 bg-slate-950 border-b border-slate-800/80 text-xs font-serif font-bold">
          <button
            onClick={() => setActiveTab("EQUIPMENT")}
            className={`py-2 px-3 rounded-xl border transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "EQUIPMENT"
                ? "bg-amber-500/20 border-amber-400 text-amber-300"
                : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Shield className="w-4 h-4" /> Kho Ngũ Hành (375)
          </button>
          <button
            onClick={() => setActiveTab("SETS")}
            className={`py-2 px-3 rounded-xl border transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "SETS"
                ? "bg-amber-500/20 border-amber-400 text-amber-300"
                : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Crown className="w-4 h-4" /> {NAMED_SET_DEFINITIONS.length} Thần Bộ Danh Môn
          </button>
          <button
            onClick={() => setActiveTab("UNIQUES")}
            className={`py-2 px-3 rounded-xl border transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "UNIQUES"
                ? "bg-rose-500/20 border-rose-400 text-rose-300"
                : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Compass className="w-4 h-4" /> Kỳ Bảo & Tọa Kỵ ({UNIQUE_EQUIPMENT_CATALOG.length})
          </button>
          <button
            onClick={() => setActiveTab("ELIXIRS")}
            className={`py-2 px-3 rounded-xl border transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "ELIXIRS"
                ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <FlaskConical className="w-4 h-4" /> Đan Dược & Mỹ Thực
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* TAB 1: EQUIPMENT CATALOG */}
          {activeTab === "EQUIPMENT" && (
            <div className="space-y-4">
              {/* Element Selector */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-slate-400 mr-1">Chọn Hệ Ngũ Hành:</span>
                {ELEMENTS.map((el) => (
                  <button
                    key={el}
                    onClick={() => setSelectedElement(el)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition cursor-pointer ${
                      selectedElement === el
                        ? "bg-amber-500 text-slate-950 border-amber-300"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    Hệ {el} {el === playerElement ? "(Bản Mệnh)" : ""}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Slot List */}
                <div className="md:col-span-4 space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
                  {SLOT_ORDER.map((s) => {
                    const tpl = SLOT_NAME_TEMPLATES[s.slot]?.[selectedElement];
                    return (
                      <button
                        key={s.slot}
                        onClick={() => setSelectedSlot(s.slot)}
                        className={`w-full text-left p-2.5 rounded-xl border transition flex items-center justify-between gap-2 cursor-pointer ${
                          selectedSlot === s.slot
                            ? "bg-slate-900 border-amber-400 text-amber-300"
                            : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-lg shrink-0">{tpl?.icon || "🛡️"}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{s.label}</div>
                            <div className="text-[10px] font-mono text-slate-500">{s.group}</div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 5 Tiers for Selected Slot & Element */}
                <div className="md:col-span-8 space-y-3">
                  {activeTemplate ? (
                    <>
                      <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-3">
                        <div className="text-3xl bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                          {activeTemplate.icon}
                        </div>
                        <div>
                          <h4 className="text-sm font-serif font-black text-amber-300">
                            {SLOT_ORDER.find((s) => s.slot === selectedSlot)?.label} — Hệ {selectedElement}
                          </h4>
                          <p className="text-xs text-slate-400 mt-1">{activeTemplate.desc}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {TIER_RARITIES.map((tier, idx) => {
                          const itemName = activeTemplate.names[idx];
                          const isEquipped = ownedNames.eqNames.has(itemName);
                          const isInBag = ownedNames.bagNames.has(itemName);

                          return (
                            <div
                              key={tier.rarity}
                              className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${tier.border}`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-xl shrink-0">{activeTemplate.icon}</span>
                                <div className="min-w-0">
                                  <div className={`text-sm font-serif font-bold truncate ${tier.text}`}>
                                    {itemName}
                                  </div>
                                  <div className="text-[11px] font-mono text-slate-400">
                                    {tier.badge} • {getRarityVietnameseTag(tier.rarity)}
                                  </div>
                                </div>
                              </div>

                              <div className="shrink-0 font-mono text-[10px]">
                                {isEquipped ? (
                                  <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                                    ✓ Đang Mặc
                                  </span>
                                ) : isInBag ? (
                                  <span className="px-2 py-1 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                                    Trong Túi
                                  </span>
                                ) : (
                                  <span className="text-slate-500">Chưa sở hữu</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-500 font-mono">Không có dữ liệu mẫu.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: NAMED IMMORTAL SETS & SECT SETS */}
          {activeTab === "SETS" && (
            <div className="space-y-4">
              {setEvaluation.activeSets.length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/40 space-y-2">
                  <div className="text-xs font-serif font-black text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" /> HIỆU ỨNG BỘ ĐANG KÍCH HOẠT:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {setEvaluation.activeSets.map((s) => (
                      <div
                        key={s.setId}
                        className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-amber-500/30 text-[11px] font-mono text-amber-200 tabular-nums"
                      >
                        {s.icon} {s.setName} ({s.equippedCount}/{s.totalPieces})
                      </div>
                    ))}
                  </div>
                  {setEvaluation.activeKeystones.length > 0 && (
                    <div className="pt-1.5 border-t border-amber-500/25 space-y-1">
                      {setEvaluation.activeKeystones.map((ks) => (
                        <div key={ks.id} className="text-[11px] font-mono text-emerald-300">
                          {ks.icon} <strong className="text-amber-200">[{ks.name}]</strong> — {ks.desc}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Set Filters */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSetElementFilter("ALL")}
                    className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold transition cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                      setElementFilter === "ALL"
                        ? "bg-amber-500 text-slate-950 border-amber-300"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    Tất Cả ({NAMED_SET_DEFINITIONS.length})
                  </button>
                  {ELEMENTS.map((el) => (
                    <button
                      key={el}
                      type="button"
                      onClick={() => setSetElementFilter(el)}
                      className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold transition cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        setElementFilter === el
                          ? "bg-amber-500 text-slate-950 border-amber-300"
                          : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      Hệ {el} ({NAMED_SET_DEFINITIONS.filter((s) => s.element === el).length})
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setSetOnlyOwned((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                    setOnlyOwned
                      ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {setOnlyOwned ? "✓ Chỉ Hiện Bộ Đang Có" : "Hiện Bộ Đang Có"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {NAMED_SET_DEFINITIONS.filter((setDef) => {
                  if (setElementFilter !== "ALL" && setDef.element !== setElementFilter) return false;
                  if (setOnlyOwned) {
                    const hasAny = setDef.pieces.some(
                      (p) =>
                        equippedItems.some((item) => item && (item.name === p.name || (item.setId === setDef.id && item.slot === p.slot))) ||
                        inventory.some((item) => item && (item.name === p.name || (item.setId === setDef.id && item.slot === p.slot)))
                    );
                    if (!hasAny) return false;
                  }
                  return true;
                }).map((setDef) => {
                  const activeSummary = setEvaluation.activeSets.find((s) => s.setId === setDef.id);
                  const equippedCount = activeSummary?.equippedCount || 0;
                  const hasKeystone = setDef.bonuses.some((b) => Boolean(b.keystoneId));

                  return (
                    <div
                      key={setDef.id}
                      className={`p-4 rounded-xl border space-y-3 ${setDef.themeColor}`}
                    >
                      <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{setDef.icon}</span>
                          <div>
                            <h4 className="font-serif font-black text-sm">{setDef.name}</h4>
                            <div className="text-[10px] font-mono text-slate-400">
                              Hệ {setDef.element} · {hasKeystone ? "Tuyệt Kỹ 6/6" : "Săn Boss / Rèn / Thương Thành"}
                            </div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-950/90 border border-slate-700 font-mono text-[11px] font-bold tabular-nums shrink-0">
                          {equippedCount}/6 Món
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 italic">{setDef.lore}</p>

                      {/* 6 Pieces Checklist */}
                      <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                        {setDef.pieces.map((p) => {
                          const isEq = equippedItems.some(
                            (item) => item && (item.name === p.name || (item.setId === setDef.id && item.slot === p.slot))
                          );
                          const isBag = inventory.some(
                            (item) => item && (item.name === p.name || (item.setId === setDef.id && item.slot === p.slot))
                          );
                          return (
                            <div
                              key={`${setDef.id}_${p.slot}`}
                              className={`p-1.5 rounded-lg border truncate flex items-center gap-1.5 ${
                                isEq
                                  ? "bg-emerald-950/50 border-emerald-500/50 text-emerald-200 font-bold"
                                  : isBag
                                  ? "bg-cyan-950/40 border-cyan-500/40 text-cyan-200"
                                  : "bg-slate-950/70 border-slate-800 text-slate-400"
                              }`}
                              title={p.name}
                            >
                              {isEq ? <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" /> : <span className="text-[9px] shrink-0">•</span>}
                              <span className="truncate">{p.name}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Tier Bonuses */}
                      <div className="space-y-1 pt-2 border-t border-slate-800/80 font-mono text-[11px]">
                        {setDef.bonuses.map((b) => {
                          const unlocked = equippedCount >= b.requiredPieces;
                          return (
                            <div
                              key={b.requiredPieces}
                              className={`p-2 rounded-lg border ${
                                unlocked
                                  ? "bg-amber-500/15 border-amber-400/50 text-amber-200 font-bold"
                                  : "bg-slate-950/60 border-slate-800 text-slate-500"
                              }`}
                            >
                              <div>{b.title}:</div>
                              <div className={unlocked ? "text-emerald-300" : "text-slate-500"}>{b.summary}</div>
                              {b.keystoneDesc && (
                                <div className={`mt-1 text-[10px] ${unlocked ? "text-amber-300" : "text-slate-500"}`}>
                                  Tuyệt Kỹ [{b.keystoneName}]: {b.keystoneDesc}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Sect Equipment Sets Overview */}
              <div className="pt-3 border-t border-slate-800 space-y-2.5">
                <h4 className="text-xs font-serif font-black text-cyan-300 uppercase tracking-wider">
                  {EQUIPMENT_SETS.length} Thần Bộ Môn Phái (3 / 5 / 7 Món)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {EQUIPMENT_SETS.map((sectSet) => (
                    <div key={sectSet.id} className="p-3.5 rounded-xl bg-slate-900/75 border border-slate-800 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{sectSet.icon}</span>
                        <div>
                          <div className="text-sm font-serif font-bold text-slate-100">{sectSet.setName}</div>
                          <div className="text-[11px] text-slate-400">{sectSet.description}</div>
                        </div>
                      </div>
                      <div className="space-y-1 text-[11px] font-mono text-slate-300">
                        {sectSet.tiers.map((t) => (
                          <div key={t.pieceCount} className="px-2 py-1 rounded bg-slate-950/80 border border-slate-800/90">
                            {t.description}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2B: UNIQUE ICONIC GEAR & MOUNTS */}
          {activeTab === "UNIQUES" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-slate-400 mr-1">Phân loại Kỳ Bảo:</span>
                {(
                  [
                    { key: "ALL", label: `Tất Cả (${UNIQUE_EQUIPMENT_CATALOG.length})` },
                    {
                      key: "WEAPON",
                      label: `Vũ Khí (${UNIQUE_EQUIPMENT_CATALOG.filter((u) => u.category === "WEAPON").length})`,
                    },
                    {
                      key: "ARMOR",
                      label: `Quần Áo / Giáp (${UNIQUE_EQUIPMENT_CATALOG.filter((u) => u.category === "ARMOR").length})`,
                    },
                    {
                      key: "JEWELRY",
                      label: `Trang Sức & Pháp Bảo (${UNIQUE_EQUIPMENT_CATALOG.filter((u) => u.category === "JEWELRY").length})`,
                    },
                    {
                      key: "MOUNT",
                      label: `Thú Cưỡi (${UNIQUE_EQUIPMENT_CATALOG.filter((u) => u.category === "MOUNT").length})`,
                    },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.key}
                    onClick={() => setUniqueFilter(cat.key)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition cursor-pointer ${
                      uniqueFilter === cat.key
                        ? "bg-rose-500 text-white border-rose-300"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {UNIQUE_EQUIPMENT_CATALOG.filter(
                  (u) => uniqueFilter === "ALL" || u.category === uniqueFilter
                ).map((u) => {
                  const tierInfo = TIER_RARITIES.find((t) => t.rarity === u.rarity) || TIER_RARITIES[2];
                  const isEq = ownedNames.eqNames.has(u.name);
                  const isBag = ownedNames.bagNames.has(u.name);
                  const bonusParts: string[] = [];
                  if (u.bonusAtk) bonusParts.push(`+${u.bonusAtk} Công`);
                  if (u.bonusDef) bonusParts.push(`+${u.bonusDef} Thủ`);
                  if (u.bonusHp) bonusParts.push(`+${u.bonusHp} HP`);
                  if (u.bonusCrit) bonusParts.push(`+${Math.round(u.bonusCrit * 100)}% Bạo`);

                  return (
                    <div
                      key={u.id}
                      className={`p-3.5 rounded-xl border flex items-start gap-3 ${tierInfo.border}`}
                    >
                      <span className="text-2xl bg-slate-950 p-2 rounded-xl border border-slate-800 shrink-0">
                        {u.icon}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className={`text-sm font-serif font-bold truncate ${tierInfo.text}`}>
                            {u.name}
                          </h4>
                          <span className="shrink-0 font-mono text-[10px]">
                            {isEq ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                                ✓ Đang Mặc
                              </span>
                            ) : isBag ? (
                              <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                                Trong Túi
                              </span>
                            ) : (
                              <span className="text-slate-500">{getRarityVietnameseTag(u.rarity)}</span>
                            )}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-amber-300/90">
                          Hệ {u.element} · Yêu cầu Cấp {u.recommendedLevel}+ · {bonusParts.join(" · ")}
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">{u.lore}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: ELIXIRS, CAULDRON & DISHES */}
          {activeTab === "ELIXIRS" && (
            <div className="space-y-6">
              {/* Elixirs */}
              <div className="space-y-2.5">
                <h4 className="text-sm font-serif font-black text-emerald-300 flex items-center gap-2">
                  <FlaskConical className="w-4 h-4" /> {ELIXIR_CATALOG.length} Loại Đan Dược Đan Đường
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {ELIXIR_CATALOG.map((el) => (
                    <div
                      key={el.id}
                      className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-3"
                    >
                      <span className="text-2xl bg-slate-950 p-2 rounded-xl border border-slate-800 shrink-0">
                        {el.icon}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif font-bold text-xs text-amber-200 truncate">{el.name}</span>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
                            {getRarityVietnameseTag(el.rarity)}
                            {el.levelReq ? ` · Cấp ${el.levelReq}+` : ""}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-emerald-300 font-bold">{el.effectSummary}</div>
                        <p className="text-[10px] text-slate-400">{el.description}</p>
                        <div className="text-[10px] font-mono text-slate-500">
                          Luyện: {el.reqHerbs} Thảo Dược + {el.reqStones} Đá · Mua: {el.priceGold} Vàng
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Offline Cauldron Recipes */}
              <div className="space-y-2.5">
                <h4 className="text-sm font-serif font-black text-amber-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> {CAULDRON_RECIPES.length} Đan Phương Lò Luyện Ngoại Tuyến (Offline Cauldron)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {CAULDRON_RECIPES.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-3"
                    >
                      <span className="text-2xl bg-slate-950 p-2 rounded-xl border border-slate-800 shrink-0">
                        {rec.icon}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-serif font-bold text-xs truncate ${rec.color}`}>{rec.name}</span>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
                            Cấp {rec.levelReq}+ · {rec.durationMinutes} phút
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-cyan-300 font-bold">
                          Sản lượng: {rec.outputCount}x {rec.outputName}
                        </div>
                        <p className="text-[10px] text-slate-400">{rec.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cooking Dishes */}
              <div className="space-y-2.5">
                <h4 className="text-sm font-serif font-black text-orange-300 flex items-center gap-2">
                  <Utensils className="w-4 h-4" /> {COOKING_RECIPES.length} Món Mỹ Thực Bếp Giang Hồ
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {COOKING_RECIPES.map((dish) => (
                    <div
                      key={dish.id}
                      className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-3"
                    >
                      <span className="text-2xl bg-slate-950 p-2 rounded-xl border border-slate-800 shrink-0">
                        {dish.icon}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif font-bold text-xs text-amber-200 truncate">{dish.name}</span>
                          <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                            {dish.successRatePct}% thành công
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-300">{dish.effectDesc}</div>
                        <div className="text-[10px] font-mono text-slate-500">
                          Nguyên liệu: {dish.reqHerbs} Thảo Dược{dish.reqFish > 0 ? ` + ${dish.reqFish} Cá` : ""}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EquipmentCompendiumModal;

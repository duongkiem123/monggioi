/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { CityNPC, ShopItem, CITIES, REGIONS } from "../utils/CityData";
import { createCatalogEquipment, createSetEquipment, createUniqueEquipment, getRarityVietnameseTag } from "../utils/EquipmentCatalog";
import { playerProfile } from "../utils/playerProfile";
import { playerStoryState } from "../utils/playerStoryState";
import { soundEffects } from "../utils/SoundEffects";
import { timeWeatherManager } from "../utils/TimeWeatherManager";
import { Rarity } from "../types";
import { ShoppingBag, ArrowLeft, Check, DollarSign, Shield, Sparkles } from "lucide-react";

interface CityScreenProps {
  cityId: string;
  playerGold?: number;
  playerLevel?: number;
  onPurchaseShopItem?: (item: ShopItem) => { success: boolean; message: string };
  onReturnToWorldMap: () => void;
  onOpenInventory?: () => void;
  onOpenFeature?: (feature: "FISHING" | "CHESS" | "COOKING" | "ALCHEMY" | "COMPANIONS" | "PETS") => void;
}

const getShopRarityBadge = (rarity?: Rarity) => {
  switch (rarity) {
    case Rarity.THAN_THOAI:
      return "bg-rose-950/90 text-rose-300 border-rose-500/70";
    case Rarity.HUYEN_THOAI:
      return "bg-amber-950/90 text-amber-300 border-amber-500/60";
    case Rarity.HIEM:
      return "bg-cyan-950/90 text-cyan-300 border-cyan-500/60";
    case Rarity.TOT:
      return "bg-emerald-950/90 text-emerald-300 border-emerald-500/60";
    default:
      return "bg-slate-800 text-slate-300 border-slate-700";
  }
};

export const CityScreen: React.FC<CityScreenProps> = ({
  cityId,
  playerGold,
  playerLevel,
  onPurchaseShopItem,
  onReturnToWorldMap,
  onOpenInventory,
  onOpenFeature,
}) => {
  const city = CITIES.find((c) => c.id === cityId) || CITIES[0];
  const region = REGIONS[city.regionId] || REGIONS.TRUNG_NGUYEN;

  const [profile, setProfile] = useState(playerProfile.getData());
  const [twState, setTwState] = useState(timeWeatherManager.getState());
  const [shopDiscountPct, setShopDiscountPct] = useState<number>(() => playerStoryState.getState().shopDiscountPct);
  const [selectedNPC, setSelectedNPC] = useState<CityNPC | null>(city.npcs[0] || null);
  const [activeTab, setActiveTab] = useState<"DIALOG" | "SHOP">("DIALOG");
  const [message, setMessage] = useState<string | null>(null);
  const messageTimerRef = useRef<number | null>(null);

  const showTimedMessage = (msg: string) => {
    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current);
    }
    setMessage(msg);
    messageTimerRef.current = window.setTimeout(() => {
      setMessage(null);
      messageTimerRef.current = null;
    }, 4000);
  };

  useEffect(() => {
    const firstNpc = city.npcs[0] || null;
    setSelectedNPC(firstNpc);
    setActiveTab(firstNpc?.shopItems && firstNpc.shopItems.length > 0 ? "SHOP" : "DIALOG");
  }, [city.id]);

  useEffect(() => {
    const unsub1 = playerProfile.subscribe(() => setProfile({ ...playerProfile.getData() }));
    const unsub2 = timeWeatherManager.subscribe(() => setTwState(timeWeatherManager.getState()));
    const unsub3 = playerStoryState.subscribe(() => setShopDiscountPct(playerStoryState.getState().shopDiscountPct));
    return () => {
      unsub1();
      unsub2();
      unsub3();
      if (messageTimerRef.current !== null) {
        window.clearTimeout(messageTimerRef.current);
      }
    };
  }, []);

  const displayedGold = playerGold ?? profile.gold;
  const displayedLevel = playerLevel ?? profile.level;

  // Filter NPCs based on night / weather conditions
  const visibleNPCs = city.npcs.filter((npc) => {
    if (npc.role === "NIGHT_MERCHANT") {
      return twState.isNightMerchantActive;
    }
    return true;
  });

  useEffect(() => {
    if (selectedNPC && !visibleNPCs.some((npc) => npc.id === selectedNPC.id)) {
      const fallback = visibleNPCs[0] || null;
      setSelectedNPC(fallback);
      setActiveTab(fallback?.shopItems && fallback.shopItems.length > 0 ? "SHOP" : "DIALOG");
    }
  }, [twState.isNightMerchantActive, city.id]);

  const getEffectivePrice = (rawPrice: number) =>
    shopDiscountPct > 0 ? Math.max(1, Math.round(rawPrice * (1 - shopDiscountPct / 100))) : rawPrice;

  const handleBuyItem = (item: ShopItem) => {
    if (onPurchaseShopItem) {
      const result = onPurchaseShopItem(item);
      if (result.success) {
        soundEffects.playCoin();
      } else {
        soundEffects.playHit();
      }
      showTimedMessage(result.message);
      return;
    }

    const effectivePrice = getEffectivePrice(item.priceGold);

    // Fallback to playerProfile when standalone
    if (profile.gold < effectivePrice) {
      soundEffects.playHit();
      showTimedMessage("Không đủ Vàng để mua mặt hàng này!");
      return;
    }

    soundEffects.playCoin();
    playerProfile.addGold(-effectivePrice);

    if (item.type === "BOAT") {
      showTimedMessage("Mua thành công Thuyền Gỗ! Bạn đã có thể vượt sông khi tiếp xúc mặt nước!");
    } else if (item.type === "PILL") {
      showTimedMessage(`Mua thành công ${item.name}! Đã thêm vào hành trang.`);
    } else if (item.type === "EQUIPMENT" || item.type === "MOUNT") {
      const freshItem = item.equipTemplate
        ? item.equipTemplate.uniqueId
          ? createUniqueEquipment(item.equipTemplate.uniqueId, item.equipTemplate.itemLevel)
          : item.equipTemplate.setId
          ? createSetEquipment(
              item.equipTemplate.setId,
              item.equipTemplate.slot,
              item.equipTemplate.rarity,
              item.equipTemplate.itemLevel
            )
          : createCatalogEquipment(
              item.equipTemplate.slot,
              item.equipTemplate.rarity,
              item.equipTemplate.element,
              item.equipTemplate.itemLevel,
              item.equipTemplate.customName
            )
        : item.itemData
        ? { ...item.itemData, id: `${item.itemData.id}_${Date.now()}` }
        : undefined;
      if (freshItem) {
        playerProfile.addToInventory(freshItem);
      }
      showTimedMessage(`Mua thành công ${freshItem?.name || item.name}! Đã thêm vào Túi Đồ.`);
    } else {
      showTimedMessage(`Mua thành công ${item.name}!`);
    }
  };

  return (
    <div className={`relative w-full flex-1 bg-slate-950 text-slate-100 flex flex-col justify-between p-3 sm:p-5 select-none bg-gradient-to-b tabular-nums ${region.bgStyle}`}>
      {/* Background visual atmosphere */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none backdrop-blur-sm" />

      {/* Header Bar */}
      <div className="relative z-10 w-full max-w-6xl mx-auto bg-slate-900/90 border border-amber-500/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onReturnToWorldMap}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-serif font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> RỜI THÀNH PHỐ
          </button>
          <div>
            <h1 className="text-lg font-serif font-black text-amber-300 uppercase tracking-wide flex flex-wrap items-center gap-2">
              <span>🏰 {city.name} ({city.regionName})</span>
              {shopDiscountPct > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-caption font-mono font-bold normal-case">
                  Ưư Đãi Thương Hội -{shopDiscountPct}%
                </span>
              )}
            </h1>
            <p className="text-caption text-slate-400 font-mono">
              Vàng: <span className="text-amber-400 font-bold">{displayedGold.toLocaleString()}</span> • Cấp: {displayedLevel} • Thời Tiết: {twState.weatherName} ({twState.timeLabel})
            </p>
          </div>
        </div>

        {onOpenInventory && (
          <button
            onClick={onOpenInventory}
            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-serif font-bold text-xs flex items-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" /> TÚI ĐỒ & TRANG BỊ
          </button>
        )}
      </div>

      {/* City Mini-games & Features Bar */}
      {onOpenFeature && (
        <div className="relative z-10 w-full max-w-6xl mx-auto my-2 flex flex-wrap items-center justify-center gap-2 bg-slate-900/80 p-2 rounded-xl border border-slate-800 backdrop-blur-md">
          <button
            onClick={() => onOpenFeature("COMPANIONS")}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold text-xs transition cursor-pointer"
          >
            👥 Tuyển Mộ Đồng Đội
          </button>
          <button
            onClick={() => onOpenFeature("PETS")}
            className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold text-xs transition cursor-pointer"
          >
            🐾 Thú Cưỡi & Linh Thú
          </button>
          <button
            onClick={() => onOpenFeature("FISHING")}
            className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 font-bold text-xs transition cursor-pointer"
          >
            🎣 Câu Cá Giải Đấu
          </button>
          <button
            onClick={() => onOpenFeature("CHESS")}
            className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-bold text-xs transition cursor-pointer"
          >
            ♟️ Đánh Cờ Tướng
          </button>
          <button
            onClick={() => onOpenFeature("COOKING")}
            className="px-3 py-1.5 rounded-lg bg-yellow-500/15 hover:bg-yellow-500/25 border border-yellow-500/30 text-yellow-300 font-bold text-xs transition cursor-pointer"
          >
            🍲 Bếp Lò Nấu Ăn
          </button>
          <button
            onClick={() => onOpenFeature("ALCHEMY")}
            className="px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 font-bold text-xs transition cursor-pointer"
          >
            🔮 Luyện Đan Đường
          </button>
        </div>
      )}

      {/* Main City Content Grid */}
      <div className="relative z-10 w-full max-w-6xl mx-auto my-auto grid grid-cols-1 md:grid-cols-12 gap-6 p-2">
        {/* Left NPC Selection List */}
        <div className="md:col-span-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-2xl flex flex-col gap-3">
          <h3 className="text-xs font-serif font-bold text-amber-400 uppercase tracking-wider border-b border-slate-800 pb-2">
            NHÂN VẬT TƯƠNG TÁC ({visibleNPCs.length})
          </h3>

          <div className="flex flex-col gap-2 max-h-[420px] overflow-y-auto pr-1">
            {visibleNPCs.map((npc) => {
              const isSelected = selectedNPC?.id === npc.id;
              return (
                <button
                  key={npc.id}
                  onClick={() => {
                    setSelectedNPC(npc);
                    setActiveTab(npc.shopItems && npc.shopItems.length > 0 ? "SHOP" : "DIALOG");
                    soundEffects.playClick();
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? "bg-amber-500/20 border-amber-500/60 text-amber-200 shadow-md"
                      : "bg-slate-950/80 border-slate-800 hover:border-slate-700 text-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-lg">
                      {npc.role === "SHOPKEEPER"
                        ? "🛍️"
                        : npc.role === "DOCTOR"
                        ? "💊"
                        : npc.role === "BLACKSMITH"
                        ? "⚒️"
                        : npc.role === "SECT_MASTER"
                        ? "⚔️"
                        : "🧙‍♂️"}
                    </div>
                    <div>
                      <h4 className="text-xs font-serif font-bold">{npc.name}</h4>
                      <p className="text-caption text-slate-400 font-mono">{npc.title}</p>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Interaction & Shop Area */}
        <div className="md:col-span-8 bg-slate-900/90 border-2 border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col justify-between min-h-[440px]">
          {selectedNPC ? (
            <div>
              {/* NPC Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 gap-2 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl">
                    {selectedNPC.role === "BLACKSMITH"
                      ? "⚒️"
                      : selectedNPC.role === "DOCTOR"
                      ? "💊"
                      : selectedNPC.role === "SECT_MASTER"
                      ? "⚔️"
                      : "🧙‍♂️"}
                  </div>
                  <div>
                    <h2 className="text-base font-serif font-black text-amber-300">{selectedNPC.name}</h2>
                    <p className="text-xs text-slate-400 font-mono">{selectedNPC.title}</p>
                  </div>
                </div>

                {selectedNPC.shopItems && selectedNPC.shopItems.length > 0 && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveTab("DIALOG")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-serif font-bold transition cursor-pointer ${
                        activeTab === "DIALOG"
                          ? "bg-amber-500 text-slate-950 font-black"
                          : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      Hội Thoại
                    </button>
                    <button
                      onClick={() => setActiveTab("SHOP")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-serif font-bold transition flex items-center gap-1 cursor-pointer ${
                        activeTab === "SHOP"
                          ? "bg-amber-500 text-slate-950 font-black"
                          : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Chợ Cửa Hàng ({selectedNPC.shopItems.length})
                    </button>
                  </div>
                )}
              </div>

              {/* Dialog View */}
              {activeTab === "DIALOG" && (
                <div className="bg-slate-950/80 border border-slate-800/80 p-5 rounded-xl font-serif text-xs md:text-sm text-slate-200 leading-relaxed min-h-[160px] flex items-center">
                  "{selectedNPC.dialog}"
                </div>
              )}

              {/* Shop Items View */}
              {activeTab === "SHOP" && selectedNPC.shopItems && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                  {selectedNPC.shopItems.map((item, idx) => {
                    const eq = item.itemData;
                    const effectivePrice = getEffectivePrice(item.priceGold);
                    const isDiscounted = effectivePrice < item.priceGold;
                    return (
                      <div
                        key={`${item.id}_${idx}`}
                        className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between gap-2 shadow-lg hover:border-amber-500/40 transition"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <span className="text-body font-serif font-bold text-amber-300 leading-snug">{item.name}</span>
                            <div className="text-right shrink-0">
                              {isDiscounted && (
                                <div className="text-caption font-mono text-slate-500 line-through">
                                  {item.priceGold.toLocaleString()}
                                </div>
                              )}
                              <span className={`text-caption font-mono font-bold ${isDiscounted ? "text-emerald-300" : "text-amber-400"}`}>
                                {effectivePrice.toLocaleString()} Vàng
                              </span>
                            </div>
                          </div>

                          {eq && (
                            <div className="flex flex-wrap items-center gap-1.5 my-1.5">
                              <span className={`text-caption font-mono px-1.5 py-0.5 rounded border font-bold ${getShopRarityBadge(eq.rarity)}`}>
                                {getRarityVietnameseTag(eq.rarity)}
                              </span>
                              <span className="text-caption font-mono px-1.5 py-0.5 rounded border border-slate-700 bg-slate-900 text-slate-300">
                                Hệ {eq.element}
                              </span>
                              {eq.atk > 0 && <span className="text-caption font-mono text-amber-300">+{eq.atk} Công</span>}
                              {eq.def > 0 && <span className="text-caption font-mono text-cyan-300">+{eq.def} Thủ</span>}
                              {eq.hp > 0 && <span className="text-caption font-mono text-rose-300">+{eq.hp} HP</span>}
                              {eq.crit > 0 && <span className="text-caption font-mono text-yellow-300">+{Math.round(eq.crit * 100)}% Bạo</span>}
                            </div>
                          )}

                          <p className="text-caption text-slate-400 font-mono leading-tight">{item.description}</p>
                        </div>

                        <button
                          onClick={() => handleBuyItem(item)}
                          disabled={displayedGold < effectivePrice}
                          className={`w-full min-h-[44px] py-2 rounded-lg font-serif font-black text-caption uppercase tracking-wider transition flex items-center justify-center gap-1 mt-2 shadow-md ${
                            displayedGold >= effectivePrice
                              ? "bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 hover:from-amber-400 cursor-pointer"
                              : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                          }`}
                        >
                          <DollarSign className="w-3.5 h-3.5" /> Mua Ngay ({effectivePrice.toLocaleString()} Vàng)
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-slate-500 font-serif my-auto">Chọn một NPC để tương tác.</div>
          )}

          {/* Toast Notification */}
          {message && (
            <div className="mt-4 p-3 rounded-xl bg-amber-950/90 border border-amber-400 text-center text-xs font-serif font-bold text-amber-200 shadow-xl animate-fade-in">
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CityScreen;

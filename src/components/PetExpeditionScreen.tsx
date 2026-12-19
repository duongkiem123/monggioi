/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  petExpeditionManager,
  PET_EXPEDITION_DESTINATIONS,
  PetExpeditionDestination,
  ActivePetExpedition,
  PetExpeditionClaimResult
} from "../utils/PetExpeditionManager";
import { petManager, Pet } from "../models/PetSystem";
import { soundEffects } from "../utils/SoundEffects";
import { Modal } from "./ui/Modal";
import {
  Sparkles,
  MapPin,
  Clock,
  Gift,
  CheckCircle,
  AlertCircle,
  Heart,
  Zap,
  RotateCcw,
  Compass,
  ArrowRight
} from "lucide-react";

interface PetExpeditionScreenProps {
  playerLevel: number;
  onAddRewards?: (exp: number, gold: number, stones: number, herbs: number, items: any[]) => void;
  onAddMessage?: (msg: string) => void;
}

export const PetExpeditionScreen: React.FC<PetExpeditionScreenProps> = ({
  playerLevel,
  onAddRewards,
  onAddMessage,
}) => {
  const [pets, setPets] = useState<Pet[]>(() => petManager.getPets().filter((p) => p.unlocked));
  const [activeExpeditions, setActiveExpeditions] = useState<ActivePetExpedition[]>(() =>
    petExpeditionManager.getAllActiveExpeditions()
  );
  const [selectedPetId, setSelectedPetId] = useState<string>(pets[0]?.id || "");
  const [claimModalData, setClaimModalData] = useState<PetExpeditionClaimResult | null>(null);
  const [notice, setNotice] = useState<{ text: string; type: "SUCCESS" | "ERROR" } | null>(null);
  const [now, setNow] = useState<number>(Date.now());

  // Tick every second for countdowns
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
      setActiveExpeditions(petExpeditionManager.getAllActiveExpeditions());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (targetTs: number) => {
    const diff = Math.max(0, Math.ceil((targetTs - now) / 1000));
    const m = Math.floor(diff / 60);
    const s = diff % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleDeploy = (dest: PetExpeditionDestination) => {
    const pet = pets.find((p) => p.id === selectedPetId);
    if (!pet) {
      setNotice({ text: "Vui lòng chọn 1 linh thú trước khi xuất hành!", type: "ERROR" });
      soundEffects.playShield();
      return;
    }

    if (playerLevel < dest.levelReq) {
      setNotice({ text: `Cần cảnh giới Cấp ${dest.levelReq} để khai mở khu vực này!`, type: "ERROR" });
      soundEffects.playShield();
      return;
    }

    const res = petExpeditionManager.startExpedition(dest.id, pet);
    if (!res.success) {
      setNotice({ text: res.message, type: "ERROR" });
      soundEffects.playShield();
      return;
    }

    soundEffects.playQuestComplete();
    setNotice({ text: res.message, type: "SUCCESS" });
    setActiveExpeditions(petExpeditionManager.getAllActiveExpeditions());
    setTimeout(() => setNotice(null), 4000);
  };

  const handleClaim = (destId: string) => {
    const res = petExpeditionManager.claimExpedition(destId);
    if (!res) return;

    soundEffects.playLevelUp();
    setClaimModalData(res);
    setActiveExpeditions(petExpeditionManager.getAllActiveExpeditions());
    setPets(petManager.getPets().filter((p) => p.unlocked));

    if (onAddRewards) {
      const items = res.droppedItem ? [res.droppedItem] : [];
      onAddRewards(res.exp, res.gold, res.stones, res.herbs, items);
    }

    if (onAddMessage) {
      onAddMessage(`Linh thú [${res.petName}] đã mang về chiến lợi phẩm từ [${res.destinationName}]!`);
    }
  };

  const handleCancel = (destId: string) => {
    petExpeditionManager.cancelExpedition(destId);
    setActiveExpeditions(petExpeditionManager.getAllActiveExpeditions());
    soundEffects.playClick();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-emerald-950/70 border border-amber-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border-2 border-amber-400/60 flex items-center justify-center text-3xl shadow-lg shadow-amber-500/20 animate-pulse">
              🗺️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-caption font-mono font-black uppercase tracking-wider bg-amber-500/20 border border-amber-400 text-amber-300">
                  NGOẠI TUYẾN • LINH THÚ DU NGOẠN
                </span>
                <span className="text-xs font-mono font-bold text-emerald-300">
                  Tự Động Tích Lũy 24/7
                </span>
              </div>
              <h2 className="text-xl font-serif font-black text-amber-300 uppercase tracking-wide mt-1">
                Linh Thú Tầm Bảo Ngoại Tuyến
              </h2>
              <p className="text-xs text-slate-300 font-serif max-w-xl mt-1 leading-relaxed">
                Phái các Linh Thú đã thuần hóa xuất hành thám hiểm các cổ động, hải đảo linh cảnh. Dù đạo hữu rời trò chơi, linh thú vẫn liên tục đánh hơi bảo vật, tăng độ thân thiết và thu thập dược thảo!
              </p>
            </div>
          </div>

          {/* Quick Pet Selection Box */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 min-w-[220px]">
            <span className="text-caption text-slate-400 uppercase font-mono block mb-1 font-bold">
              Linh Thú Đang Chọn:
            </span>
            <div className="flex items-center gap-2">
              <select
                value={selectedPetId}
                onChange={(e) => setSelectedPetId(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-amber-300 text-xs font-serif font-bold rounded-lg px-2.5 py-1.5 w-full cursor-pointer focus:outline-none focus:border-amber-400"
              >
                {pets.map((p) => {
                  const busy = petExpeditionManager.isPetBusy(p.id);
                  return (
                    <option key={p.id} value={p.id}>
                      {p.icon} {p.name} ({p.element}) {busy ? "• [Đang Đi]" : "• [Sẵn Sàng]"}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Notice Message */}
      {notice && (
        <div
          className={`p-3 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 animate-fade-in ${
            notice.type === "SUCCESS"
              ? "bg-emerald-950/80 border-emerald-500 text-emerald-300"
              : "bg-rose-950/80 border-rose-500 text-rose-300"
          }`}
        >
          {notice.type === "SUCCESS" ? (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Destinations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PET_EXPEDITION_DESTINATIONS.map((dest) => {
          const activeExp = activeExpeditions.find((e) => e.destinationId === dest.id);
          const isDone = activeExp ? now >= activeExp.targetFinishAt : false;
          const isLocked = playerLevel < dest.levelReq;
          const selectedPet = pets.find((p) => p.id === selectedPetId);
          const isFavoredMatch = selectedPet?.element === dest.favoredElement;

          return (
            <div
              key={dest.id}
              className={`bg-slate-900/90 border rounded-2xl p-4 flex flex-col justify-between transition relative overflow-hidden backdrop-blur-md shadow-xl ${
                activeExp
                  ? isDone
                    ? "border-emerald-500/80 bg-emerald-950/20 shadow-emerald-500/20"
                    : "border-cyan-500/60 bg-cyan-950/20"
                  : isLocked
                  ? "border-slate-800 opacity-60"
                  : `${dest.border} hover:border-amber-400/70`
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-2xl shadow">
                      {dest.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className={`text-sm font-serif font-black uppercase ${dest.color}`}>
                          {dest.name}
                        </h3>
                        {activeExp && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-caption font-mono font-bold ${
                              isDone
                                ? "bg-emerald-500 text-slate-950 animate-bounce"
                                : "bg-cyan-950 text-cyan-300 border border-cyan-500/50 animate-pulse"
                            }`}
                          >
                            {isDone ? "✓ HOÀN TẤT" : "ĐANG TẦM BẢO"}
                          </span>
                        )}
                      </div>
                      <div className="text-caption font-mono text-slate-400">
                        {dest.realmName} • Thời gian: <strong className="text-amber-300">{dest.durationMinutes} phút</strong>
                      </div>
                    </div>
                  </div>

                  <span className="text-caption font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                    Cấp {dest.levelReq}+
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-serif mb-3 leading-relaxed">
                  {dest.description}
                </p>

                {/* Favored Element Synergy Indicator */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 text-caption font-mono mb-3 flex items-center justify-between">
                  <span className="text-slate-400">Hệ Tương Hợp Ưu Thế:</span>
                  <span className="text-amber-300 font-bold flex items-center gap-1">
                    {dest.favoredElement} (+30% Sản Lượng)
                  </span>
                </div>

                {/* Potential Rewards */}
                <div className="text-caption font-mono text-slate-400 space-y-0.5 mb-3 bg-slate-950/50 p-2 rounded-lg border border-slate-850">
                  <span className="text-slate-300 font-bold block mb-1">🎁 Cơ Hội Thu Được:</span>
                  {dest.potentialRewards.map((r, i) => (
                    <div key={i} className="text-emerald-400/90 truncate">
                      • {r}
                    </div>
                  ))}
                </div>
              </div>

              {/* Action or Progress Section */}
              <div className="pt-2 border-t border-slate-800/80">
                {activeExp ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <span className="text-base">{activeExp.petIcon}</span>
                        <strong className="text-slate-200">{activeExp.petName}</strong>
                        {activeExp.elementMatchBonus && (
                          <span className="text-caption text-yellow-300 font-bold bg-yellow-950/80 px-1.5 py-0.5 rounded border border-yellow-500/40">
                            ⚡ +30% Hệ
                          </span>
                        )}
                      </span>
                      <span className={`font-bold ${isDone ? "text-emerald-300" : "text-cyan-300"}`}>
                        {isDone ? "Đã Xong!" : formatCountdown(activeExp.targetFinishAt)}
                      </span>
                    </div>

                    {isDone ? (
                      <button
                        onClick={() => handleClaim(dest.id)}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-110 text-slate-950 font-serif font-black text-xs uppercase tracking-wider transition shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                      >
                        <Gift className="w-4 h-4" /> THU HOẠCH CHIẾN LỢI PHẨM
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-600 to-emerald-500 transition-all duration-300 animate-pulse"
                            style={{
                              width: `${Math.min(
                                100,
                                ((now - activeExp.startedAt) / (activeExp.durationMinutes * 60 * 1000)) * 100
                              )}%`,
                            }}
                          />
                        </div>
                        <button
                          onClick={() => handleCancel(dest.id)}
                          className="px-2 py-1 rounded bg-slate-800 text-slate-400 hover:text-rose-400 text-caption font-mono transition cursor-pointer"
                          title="Triệu hồi linh thú về sớm"
                        >
                          Hủy
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => handleDeploy(dest)}
                    disabled={isLocked}
                    className={`w-full py-2.5 rounded-xl font-serif font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-1.5 shadow-md active:scale-95 cursor-pointer ${
                      isLocked
                        ? "bg-slate-950 text-slate-600 border border-slate-800 pointer-events-none"
                        : "bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 shadow-amber-600/20"
                    }`}
                  >
                    <span>XUẤT HÀNH TẦM BẢO</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Claim Rewards Modal */}
      <Modal
        isOpen={Boolean(claimModalData)}
        onClose={() => setClaimModalData(null)}
        size="md"
        zIndexClass="z-[150]"
        panelClassName="bg-slate-900/95 border-2 border-emerald-400 rounded-3xl shadow-[0_0_50px_rgba(16,185,129,0.3)]"
        title={claimModalData ? `Linh Thú Trở Về • ${claimModalData.petName}` : undefined}
      >
        {claimModalData && (
          <div className="p-5 sm:p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 border-2 border-emerald-300 flex items-center justify-center text-3xl mb-2 shadow-xl shadow-emerald-500/40">
              🎁
            </div>

            <div className="text-body font-serif font-black text-emerald-300 uppercase tracking-wide">
              Toàn Thắng Trở Về
            </div>
            <div className="text-caption font-mono font-bold text-slate-300 mt-0.5">
              {claimModalData.destinationName}
            </div>

            {claimModalData.elementMatchBonus && (
              <span className="mt-2 px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400 text-caption font-mono text-amber-300 font-bold">
                ⚡ Kích hoạt tương hợp ngũ hành (+30% Sản Lượng)
              </span>
            )}

            <div className="w-full grid grid-cols-2 gap-2 text-xs font-mono my-4">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <div className="text-caption text-slate-400">VÀNG (LINH THẠCH)</div>
                <div className="text-amber-300 font-bold text-sm mt-0.5">+{claimModalData.gold.toLocaleString()}</div>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <div className="text-caption text-slate-400">TU VI (EXP)</div>
                <div className="text-emerald-300 font-bold text-sm mt-0.5">+{claimModalData.exp.toLocaleString()}</div>
              </div>
              {claimModalData.stones > 0 && (
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <div className="text-caption text-slate-400">ĐÁ CƯỜNG HÓA</div>
                  <div className="text-sky-300 font-bold text-sm mt-0.5">+{claimModalData.stones}</div>
                </div>
              )}
              {claimModalData.herbs > 0 && (
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <div className="text-caption text-slate-400">LINH THẢO</div>
                  <div className="text-emerald-400 font-bold text-sm mt-0.5">+{claimModalData.herbs}</div>
                </div>
              )}
            </div>

            {/* Pet Growth */}
            <div className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 mb-4 text-xs font-mono space-y-1 text-left">
              <div className="flex justify-between text-slate-300">
                <span>Kinh nghiệm Linh Thú:</span>
                <span className="text-amber-300 font-bold">+{claimModalData.petExpGained} Pet EXP</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Độ thân thiết (Affection):</span>
                <span className="text-rose-300 font-bold">+{claimModalData.affectionGained} Tim ❤️</span>
              </div>
              {claimModalData.specialItemName && (
                <div className="text-cyan-300 font-bold pt-1 border-t border-slate-800">
                  ✨ Tìm thấy: {claimModalData.specialItemName}
                </div>
              )}
            </div>

            {claimModalData.droppedItem && (
              <div className="w-full bg-amber-950/40 border border-amber-500/40 rounded-xl p-2.5 mb-4 text-left flex items-center gap-2.5">
                <span className="text-2xl">{claimModalData.droppedItem.icon || "🔮"}</span>
                <div>
                  <div className="text-xs font-serif font-bold text-amber-200">
                    {claimModalData.droppedItem.name}
                  </div>
                  <div className="text-caption font-mono text-slate-400">
                    {claimModalData.droppedItem.rarity} • Cấp {claimModalData.droppedItem.level}
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={() => setClaimModalData(null)}
              className="w-full py-3 min-h-[44px] rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-serif font-black text-xs uppercase tracking-widest transition hover:brightness-110 active:scale-95 shadow-xl shadow-emerald-500/30 cursor-pointer"
            >
              Thu Nhận &amp; Đóng
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

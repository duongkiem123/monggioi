/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Compass,
  MapPin,
  Clock,
  Sparkles,
  Award,
  Users,
  Coins,
  Shield,
  Layers,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Undo2,
  Package,
  Scroll,
  ChevronRight,
  Zap
} from "lucide-react";
import { Modal } from "./ui/Modal";
import {
  offlineExpeditionManager,
  EXPEDITION_DESTINATIONS,
  ExpeditionDestination,
  ActiveExpedition,
  ExpeditionClaimResult
} from "../utils/OfflineExpeditionManager";
import { companionManager, Companion } from "../models/CompanionSystem";
import { soundEffects } from "../utils/SoundEffects";

interface OfflineExpeditionScreenProps {
  playerLevel: number;
  onApplyRewards: (rewards: {
    gold: number;
    stones: number;
    herbs: number;
    exp: number;
    zhenQi: number;
    breakthroughPills: number;
    equipment?: any;
  }) => void;
  onClose?: () => void;
}

export const OfflineExpeditionScreen: React.FC<OfflineExpeditionScreenProps> = ({
  playerLevel,
  onApplyRewards,
  onClose
}) => {
  const [activeExpedition, setActiveExpedition] = useState<ActiveExpedition | null>(() =>
    offlineExpeditionManager.getActiveExpedition()
  );
  const [unlockedCompanions, setUnlockedCompanions] = useState<Companion[]>([]);
  const [selectedCompanionId, setSelectedCompanionId] = useState<string>("");
  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  const [claimResultModal, setClaimResultModal] = useState<ExpeditionClaimResult | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Update timer every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync expedition state
  useEffect(() => {
    const unsub = offlineExpeditionManager.subscribe(() => {
      setActiveExpedition(offlineExpeditionManager.getActiveExpedition());
    });
    return unsub;
  }, []);

  // Fetch unlocked companions
  useEffect(() => {
    const comps = companionManager.getCompanions().filter((c) => c.unlocked);
    setUnlockedCompanions(comps);
    if (comps.length > 0 && !selectedCompanionId) {
      setSelectedCompanionId(comps[0].id);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((c) => (c === msg ? null : c)), 3500);
  };

  const handleStart = (destId: string) => {
    soundEffects.playClick();
    const res = offlineExpeditionManager.startExpedition(destId, playerLevel, selectedCompanionId || undefined);
    if (res.success) {
      soundEffects.playLevelUp();
      showToast(`🧭 ${res.message}`);
    } else {
      showToast(`⚠️ ${res.message}`);
    }
  };

  const handleRecall = () => {
    soundEffects.playClick();
    const res = offlineExpeditionManager.recallExpedition();
    showToast(res.message);
  };

  const handleClaim = () => {
    soundEffects.playBreakthrough();
    const res = offlineExpeditionManager.claimRewards();
    if (res.success && res.result) {
      setClaimResultModal(res.result);
      onApplyRewards({
        gold: res.result.gold,
        stones: res.result.stones,
        herbs: res.result.herbs,
        exp: res.result.exp,
        zhenQi: res.result.zhenQi,
        breakthroughPills: res.result.breakthroughPills,
        equipment: res.result.equipment
      });
      showToast(`🎉 ${res.message}`);
    } else {
      showToast(`⚠️ ${res.message}`);
    }
  };

  const activeDest = activeExpedition
    ? EXPEDITION_DESTINATIONS.find((d) => d.id === activeExpedition.destinationId)
    : null;
  const isFinished = activeExpedition && currentTime >= activeExpedition.finishAt;
  const totalDuration = activeExpedition ? activeExpedition.finishAt - activeExpedition.departedAt : 1;
  const elapsed = activeExpedition ? Math.max(0, currentTime - activeExpedition.departedAt) : 0;
  const progressPct = activeExpedition ? Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100))) : 0;
  const remainingSec = activeExpedition ? Math.max(0, Math.ceil((activeExpedition.finishAt - currentTime) / 1000)) : 0;
  const remHours = Math.floor(remainingSec / 3600);
  const remMinutes = Math.floor((remainingSec % 3600) / 60);
  const remSeconds = remainingSec % 60;

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 animate-fade-in select-none tabular-nums">
      {/* Toast popup */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[85] max-w-[92vw] bg-slate-900/95 border-2 border-amber-400 text-amber-300 px-4 py-2 rounded-2xl shadow-2xl backdrop-blur-md text-xs font-serif font-black flex items-center gap-2 animate-fade-in">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/80 via-slate-900/95 to-indigo-950/80 border-2 border-purple-500/40 rounded-2xl p-4 sm:p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-36 h-36 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500/30 to-indigo-600/30 border border-purple-400/50 flex items-center justify-center text-2xl shadow-lg shadow-purple-500/20 shrink-0">
              🧭
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-pink-100 to-indigo-300 uppercase tracking-wide">
                  Du Ngoạn Ngoại Giới • Thám Hiểm Bí Cảnh
                </h1>
                <span className="text-caption font-mono px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold">
                  Offline Real-Time
                </span>
              </div>
              <p className="text-xs text-slate-300 font-serif mt-0.5">
                Cử phân thân hoặc phái đồng đội thám hiểm di tích thượng cổ. Quá trình tiếp diễn liên tục kể cả khi bạn tắt máy!
              </p>
            </div>
          </div>

          {/* Companion assignment selector */}
          <div className="flex items-center gap-2 bg-slate-950/80 p-2 rounded-xl border border-purple-500/30 text-xs">
            <span className="text-slate-400 font-serif flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-amber-400" /> Đồng đội:
            </span>
            <select
              value={selectedCompanionId}
              onChange={(e) => setSelectedCompanionId(e.target.value)}
              disabled={Boolean(activeExpedition)}
              className="bg-slate-900 border border-slate-700 text-amber-300 rounded-lg px-2.5 py-1 text-xs outline-none cursor-pointer font-serif disabled:opacity-50"
            >
              <option value="">👤 Tự thân xuất chiến (+0% Bonus)</option>
              {unlockedCompanions.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  {comp.portrait} {comp.name} (+25% Sản Vật)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Active Expedition Status Banner */}
      {activeExpedition && activeDest && (
        <div
          className={`p-4 sm:p-5 rounded-2xl border-2 transition-all ${
            isFinished
              ? "bg-gradient-to-r from-amber-950/70 via-slate-900 to-amber-950/50 border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.2)]"
              : "bg-slate-900/90 border-purple-500/40 shadow-xl"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{activeDest.icon}</span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm sm:text-base font-serif font-black text-amber-300 uppercase">
                    {activeDest.name}
                  </h3>
                  <span
                    className={`text-caption font-mono px-2 py-0.5 rounded-full font-bold ${
                      isFinished
                        ? "bg-amber-500 text-slate-950 font-black"
                        : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                    }`}
                  >
                    {isFinished ? "✨ HOÀN THÀNH!" : "ĐANG KHẢO SÁT"}
                  </span>
                </div>
                <div className="text-caption text-slate-400 font-mono mt-0.5">
                  Đồng hành: {activeExpedition.companionPortrait || "👤"}{" "}
                  <strong className="text-slate-200">
                    {activeExpedition.companionName || "Nhập Định Phân Thân"}
                  </strong>
                  {activeExpedition.companionId && (
                    <span className="ml-2 text-emerald-400 font-bold">(+25% Sản Vật)</span>
                  )}
                </div>
              </div>
            </div>

            {/* Timer countdown */}
            <div className="text-right">
              <div className="text-caption font-mono text-slate-400">Thời gian còn lại</div>
              <div className="text-base sm:text-lg font-mono font-black text-cyan-300 flex items-center justify-end gap-1">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>
                  {isFinished
                    ? "00:00:00 (Sẵn Sàng)"
                    : `${remHours > 0 ? `${remHours}h ` : ""}${remMinutes}m ${remSeconds}s`}
                </span>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="my-3 space-y-1">
            <div className="flex justify-between text-caption font-mono text-slate-300">
              <span>Tiến độ khảo sát di tích:</span>
              <span className="text-amber-400 font-bold">{progressPct}%</span>
            </div>
            <div className="w-full h-3 bg-slate-950 rounded-full border border-slate-800 overflow-hidden relative">
              <div
                className={`h-full transition-all duration-300 ${
                  isFinished
                    ? "bg-gradient-to-r from-amber-400 to-yellow-300"
                    : "bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-400"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2 pt-1">
            {!isFinished && (
              <button
                onClick={handleRecall}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" /> Triệu Hồi Về Sớm
              </button>
            )}

            {isFinished && (
              <button
                onClick={handleClaim}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:brightness-110 text-slate-950 font-serif font-black text-xs uppercase tracking-wider transition shadow-lg shadow-amber-400/40 cursor-pointer flex items-center gap-2 active:scale-95"
              >
                <Sparkles className="w-4 h-4 fill-current text-slate-950" /> THU HOẠCH CHIẾN LỢI PHẨM THÁM HIỂM
              </button>
            )}
          </div>
        </div>
      )}

      {/* Destinations List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {EXPEDITION_DESTINATIONS.map((dest) => {
          const isLevelLocked = playerLevel < dest.minLevel;
          const isCurrentActive = activeExpedition?.destinationId === dest.id;

          return (
            <div
              key={dest.id}
              className={`p-4 rounded-2xl border-2 transition-all flex flex-col justify-between min-h-[220px] relative overflow-hidden ${
                isCurrentActive
                  ? "bg-slate-900 border-amber-400/80 shadow-lg"
                  : isLevelLocked
                  ? "bg-slate-950/60 border-slate-800/80 opacity-60"
                  : `bg-gradient-to-br ${dest.bannerGradient} ${dest.borderColor} hover:border-purple-400/60 shadow-md`
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl">{dest.icon}</span>
                    <div>
                      <h3 className="text-sm font-serif font-bold text-slate-100 flex items-center gap-1.5">
                        <span>{dest.name}</span>
                        {isLevelLocked && (
                          <span className="text-caption font-mono px-1.5 py-0.2 rounded bg-rose-950 border border-rose-500/40 text-rose-300 font-bold">
                            Cần Cấp {dest.minLevel}
                          </span>
                        )}
                      </h3>
                      <div className="text-caption text-slate-400 font-serif">{dest.subtitle}</div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-caption font-mono px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-bold flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {dest.durationLabel}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-caption text-slate-300 font-serif my-2.5 line-clamp-2">
                  {dest.description}
                </p>

                {/* Expected Yields Preview */}
                <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 text-caption font-mono space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>🪙 Vàng ước tính:</span>
                    <span className="text-amber-400 font-bold">{dest.goldMin} ~ {dest.goldMax}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>💎 Đá & Thảo Dược:</span>
                    <span className="text-sky-300 font-bold">
                      {dest.stonesMin}~{dest.stonesMax} Đá • {dest.herbsMin}~{dest.herbsMax} Dược
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>✨ Tu vi & Chân khí:</span>
                    <span className="text-purple-300 font-bold">
                      +{dest.exp} EXP • +{dest.zhenQi} Khí
                    </span>
                  </div>
                  {dest.breakthroughPills > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>🔮 Phá Cảnh Đan:</span>
                      <span className="text-pink-400 font-bold">+{dest.breakthroughPills} Viên</span>
                    </div>
                  )}
                  {dest.dropEquipmentRarity && (
                    <div className="flex justify-between text-slate-300">
                      <span>🎁 Rơi trang bị:</span>
                      <span className="text-amber-300 font-bold">
                        {dest.dropEquipmentRarity === "HUYEN_THOAI" ? "Huyền Thoại (Vàng)" : "Hiếm (Lam)"}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-3 pt-2">
                {isCurrentActive ? (
                  <div className="w-full py-2 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-300 font-serif font-black text-xs uppercase tracking-wider text-center">
                    ĐANG THÁM HIỂM TẠI ĐÂY
                  </div>
                ) : isLevelLocked ? (
                  <button
                    disabled
                    className="w-full py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-600 font-serif font-bold text-xs uppercase cursor-not-allowed"
                  >
                    Chưa Đủ Cảnh Giới (Cần Cấp {dest.minLevel})
                  </button>
                ) : (
                  <button
                    onClick={() => handleStart(dest.id)}
                    disabled={Boolean(activeExpedition)}
                    className={`w-full py-2.5 rounded-xl text-xs font-serif font-bold uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      !activeExpedition
                        ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-600/30 active:scale-95"
                        : "bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    <Compass className="w-4 h-4" /> Xuất Phát Thám Hiểm
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Claim Result Celebration Modal */}
      <Modal
        isOpen={Boolean(claimResultModal)}
        onClose={() => setClaimResultModal(null)}
        size="md"
        panelClassName="bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-400/80 rounded-3xl text-slate-100"
        title={claimResultModal ? `Thám Hiểm • ${claimResultModal.destinationName}` : undefined}
      >
        {claimResultModal && (
          <div className="p-5 space-y-3.5">
            <div className="text-center space-y-1">
              <span className="text-3xl inline-block" aria-hidden="true">🎉</span>
              <div className="text-caption font-mono text-amber-400 uppercase tracking-widest font-black">
                Thám Hiểm Thành Công
              </div>
              <div className="text-title font-serif font-black text-amber-200">
                {claimResultModal.destinationName}
              </div>
            </div>

            {/* Yields Grid */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-3 grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">🪙 Vàng:</span>
                <span className="text-amber-300 font-bold">+{claimResultModal.gold.toLocaleString("vi-VN")}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">✨ EXP:</span>
                <span className="text-purple-300 font-bold">+{claimResultModal.exp.toLocaleString("vi-VN")}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">💎 Đá Cường Hóa:</span>
                <span className="text-sky-300 font-bold">+{claimResultModal.stones}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">🌿 Thảo Dược:</span>
                <span className="text-emerald-300 font-bold">+{claimResultModal.herbs}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">⚡ Chân Khí:</span>
                <span className="text-cyan-300 font-bold">+{claimResultModal.zhenQi}</span>
              </div>
              {claimResultModal.breakthroughPills > 0 && (
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-400">🔮 Phá Cảnh Đan:</span>
                  <span className="text-pink-400 font-bold">+{claimResultModal.breakthroughPills}</span>
                </div>
              )}
            </div>

            {/* Equipment loot if found */}
            {claimResultModal.equipment && (
              <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-400 flex items-center gap-2.5">
                <span className="text-2xl">{claimResultModal.equipment.icon || "🎁"}</span>
                <div>
                  <div className="text-xs font-serif font-black text-amber-300">
                    Phát hiện: {claimResultModal.equipment.name}
                  </div>
                  <div className="text-caption text-slate-300 font-mono">
                    Công +{claimResultModal.equipment.atk} • Thủ +{claimResultModal.equipment.def}
                  </div>
                </div>
              </div>
            )}

            {/* Adventure Logs */}
            <div className="space-y-1">
              <div className="text-caption font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Scroll className="w-3 h-3 text-purple-400" /> Nhật ký hành trình:
              </div>
              <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 max-h-28 overflow-y-auto space-y-1 text-caption text-slate-300 font-serif leading-relaxed">
                {claimResultModal.logEntries.map((log, i) => (
                  <div key={i} className="flex items-start gap-1">
                    <span className="text-amber-400 shrink-0">•</span>
                    <span>{log}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setClaimResultModal(null)}
              className="w-full py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-400/30 hover:brightness-110 transition cursor-pointer"
            >
              Thu Nạp Vào Túi Đồ
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

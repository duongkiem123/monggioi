/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  martialEnlightenmentManager,
  ENLIGHTENMENT_INSIGHTS,
  DaisState,
  EnlightenmentInsight
} from "../utils/MartialEnlightenmentManager";
import { ALL_MARTIAL_SECRETS, MartialArtSecret } from "../models/MartialLibrary";
import { soundEffects } from "../utils/SoundEffects";
import { Rarity } from "../types";
import {
  Sparkles,
  BookOpen,
  Award,
  CheckCircle2,
  Clock,
  Zap,
  ArrowRight,
  TrendingUp,
  XCircle,
  Eye,
  ShieldAlert
} from "lucide-react";

interface EnlightenmentDaisPanelProps {
  unlockedSecrets: MartialArtSecret[];
  onAddMessage?: (msg: string) => void;
}

export const EnlightenmentDaisPanel: React.FC<EnlightenmentDaisPanelProps> = ({
  unlockedSecrets,
  onAddMessage,
}) => {
  const [state, setState] = useState<DaisState>(() => martialEnlightenmentManager.getState());
  const [pendingPoints, setPendingPoints] = useState<number>(() => martialEnlightenmentManager.getPendingPoints());
  const [showSelectModal, setShowSelectModal] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setState(martialEnlightenmentManager.getState());
      setPendingPoints(martialEnlightenmentManager.getPendingPoints());
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const activeSecret = state.activeSecretId
    ? ALL_MARTIAL_SECRETS.find((s) => s.id === state.activeSecretId)
    : null;

  const handleClaimPoints = () => {
    martialEnlightenmentManager.reconcileOfflineTime();
    const updated = martialEnlightenmentManager.getState();
    setState(updated);
    setPendingPoints(0);
    soundEffects.playLevelUp();
    setFeedbackMsg({ text: `✨ Đã cập nhật Ngộ Tính! Hiện có: ${updated.enlightenmentPoints} Điểm Ngộ Đạo.` });
    if (onAddMessage) onAddMessage(`✨ Cập nhật Điểm Ngộ Đạo: ${updated.enlightenmentPoints} điểm.`);
  };

  const handlePlaceSecret = (secretId: string) => {
    const res = martialEnlightenmentManager.placeScripture(secretId);
    if (res.success) {
      soundEffects.playLevelUp();
      setState(martialEnlightenmentManager.getState());
      setShowSelectModal(false);
      setFeedbackMsg({ text: res.message });
      if (onAddMessage) onAddMessage(res.message);
    } else {
      soundEffects.playDefeat();
      setFeedbackMsg({ text: res.message, isError: true });
    }
  };

  const handleRemoveSecret = () => {
    const res = martialEnlightenmentManager.removeScripture();
    soundEffects.playClick();
    setState(martialEnlightenmentManager.getState());
    setFeedbackMsg({ text: res.message });
    if (onAddMessage) onAddMessage(res.message);
  };

  const handleUnlockInsight = (insight: EnlightenmentInsight) => {
    const res = martialEnlightenmentManager.unlockInsight(insight.id);
    if (res.success) {
      soundEffects.playBreakthrough();
      setState(martialEnlightenmentManager.getState());
      setFeedbackMsg({ text: res.message });
      if (onAddMessage) onAddMessage(res.message);
    } else {
      soundEffects.playDefeat();
      setFeedbackMsg({ text: res.message, isError: true });
    }
  };

  const activeBuffs = martialEnlightenmentManager.getActiveBuffs();

  return (
    <div className="space-y-4">
      {/* Dais Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/50 border border-purple-500/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/20 border border-purple-400/40 rounded-2xl text-purple-300 shadow-lg shadow-purple-500/10">
            <span className="text-3xl">🧘</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-black text-purple-200 text-base">
                BỒ ĐOÀN NGỘ ĐẠO (OFFLINE COMPREHENSION)
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-xxs font-mono font-bold border border-purple-400/30">
                Tự Động 24/7
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Đặt một bộ bí kíp võ học lên bồ đoàn, khi bế quan hoặc tắt máy vẫn hấp thu thiên địa ngộ tính (+1 Điểm/phút)!
            </p>
          </div>
        </div>

        {/* Current Points Counter */}
        <div className="flex items-center gap-3 bg-slate-950/90 px-4 py-2.5 rounded-xl border border-purple-500/30">
          <div>
            <div className="text-xxs text-slate-400 font-mono">Điểm Ngộ Đạo Tích Lũy</div>
            <div className="text-lg font-mono font-bold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
              <span>{state.enlightenmentPoints}</span>
              <span className="text-xxs text-slate-500 font-normal">/ 1,440 điểm</span>
            </div>
          </div>
          <button
            onClick={handleClaimPoints}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-xs font-bold text-slate-100 transition shadow-md shadow-purple-600/20"
          >
            Đồng Bộ
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div
          className={`p-3 rounded-xl text-xs font-mono border transition ${
            feedbackMsg.isError
              ? "bg-rose-950/50 border-rose-500/50 text-rose-300"
              : "bg-emerald-950/50 border-emerald-500/50 text-emerald-300"
          }`}
        >
          {feedbackMsg.text}
        </div>
      )}

      {/* Dais Platform Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Dais Seat Card */}
        <div className="md:col-span-1 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-purple-400" /> Vị Trí Bồ Đoàn
            </div>

            {activeSecret ? (
              <div className="p-4 rounded-xl bg-slate-950 border border-purple-500/40 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="text-2xl">📜</div>
                  <span className="px-2 py-0.5 rounded-md text-xxs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {activeSecret.rarity}
                  </span>
                </div>
                <div>
                  <div className="font-bold text-sm text-purple-200">{activeSecret.name}</div>
                  <div className="text-xxs text-slate-400 font-mono mt-0.5">
                    Môn phái: {activeSecret.sect} | Hệ: {activeSecret.element}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-xxs text-amber-300 font-mono flex items-center justify-between">
                  <span>Tốc độ ngộ tính:</span>
                  <span className="font-bold">
                    {activeSecret.rarity === Rarity.THAN_THOAI
                      ? "+2.0x (Nhanh)"
                      : activeSecret.rarity === Rarity.HUYEN_THOAI
                      ? "+1.5x"
                      : activeSecret.rarity === Rarity.HIEM
                      ? "+1.25x"
                      : "+1.0x"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center space-y-2">
                <div className="text-4xl opacity-50">🪑</div>
                <div className="text-xs text-slate-400 font-semibold">Bồ Đoàn Trống</div>
                <p className="text-xxs text-slate-500">
                  Hãy thỉnh một cuốn bí kíp đã thu thập để bắt đầu ngộ đạo ngoại tuyến!
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setShowSelectModal(true)}
              className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-slate-100 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-purple-600/20"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {activeSecret ? "Đổi Bí Kíp" : "Thỉnh Bí Kíp"}
            </button>
            {activeSecret && (
              <button
                onClick={handleRemoveSecret}
                className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition"
                title="Thu hồi bí kíp"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* 4 Insights Breakthrough Grid */}
        <div className="md:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Award className="w-3.5 h-3.5 text-amber-400" /> Tứ Đại Tâm Pháp Ngộ Đạo (Vĩnh Viễn)
            </div>
            <div className="text-xxs font-mono text-purple-300">
              Đã ngộ: {state.unlockedInsightIds.length}/4 Tầng
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ENLIGHTENMENT_INSIGHTS.map((insight) => {
              const isUnlocked = state.unlockedInsightIds.includes(insight.id);
              const canAfford = state.enlightenmentPoints >= insight.costPoints;

              return (
                <div
                  key={insight.id}
                  className={`p-3.5 rounded-xl border transition flex flex-col justify-between gap-3 ${
                    isUnlocked
                      ? "bg-purple-950/30 border-purple-500/50 shadow-sm"
                      : "bg-slate-950 border-slate-800"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{insight.icon}</span>
                        <div className="font-bold text-xs text-slate-200">{insight.name}</div>
                      </div>
                      {isUnlocked ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" /> Đã Ngộ
                        </span>
                      ) : (
                        <span className="text-xxs font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                          {insight.costPoints} Điểm
                        </span>
                      )}
                    </div>
                    <p className="text-xxs text-slate-400 leading-relaxed">{insight.bonusDescription}</p>
                  </div>

                  {!isUnlocked && (
                    <button
                      onClick={() => handleUnlockInsight(insight)}
                      disabled={!canAfford}
                      className="w-full py-2 rounded-lg bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Zap className="w-3.5 h-3.5" /> Lĩnh Ngộ ({insight.costPoints} Điểm)
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Buff Summary */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex flex-wrap gap-3 text-xxs font-mono text-slate-300">
            <span className="text-slate-400 font-bold">Tổng Lực Ngộ Đạo:</span>
            {activeBuffs.dmgBonusPct > 0 && <span className="text-rose-400">⚔️ +{activeBuffs.dmgBonusPct}% Sát Thương</span>}
            {activeBuffs.critBonusPct > 0 && <span className="text-amber-400">💥 +{activeBuffs.critBonusPct}% Bạo Kích</span>}
            {activeBuffs.regenBonusPct > 0 && <span className="text-emerald-400">🌿 +{activeBuffs.regenBonusPct}% Hồi Phục</span>}
            {activeBuffs.offlineYieldBonusPct > 0 && <span className="text-purple-400">🌌 +{activeBuffs.offlineYieldBonusPct}% Offline Yield</span>}
            {state.unlockedInsightIds.length === 0 && <span className="text-slate-500">Chưa kích hoạt tầng nào</span>}
          </div>
        </div>
      </div>

      {/* Select Scripture Modal */}
      {showSelectModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-5 space-y-4 max-h-[85vh] flex flex-col shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-400" />
                <h4 className="font-bold text-sm text-slate-100">Chọn Bí Kíp Đặt Lên Bồ Đoàn</h4>
              </div>
              <button
                onClick={() => setShowSelectModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 flex-1 pr-1 custom-scrollbar">
              {unlockedSecrets.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 font-mono">
                  Chưa thu thập bí kíp nào. Hãy khám phá giang hồ để tìm kiếm võ học!
                </div>
              ) : (
                unlockedSecrets.map((s) => {
                  const isCurrent = state.activeSecretId === s.id;
                  return (
                    <div
                      key={s.id}
                      onClick={() => handlePlaceSecret(s.id)}
                      className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                        isCurrent
                          ? "bg-purple-950/40 border-purple-500 text-purple-200 ring-1 ring-purple-500/50"
                          : "bg-slate-950 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">📜</span>
                        <div>
                          <div className="text-xs font-bold text-slate-200">{s.name}</div>
                          <div className="text-xxs text-slate-400 font-mono mt-0.5">
                            Phái {s.sect} | Hệ {s.element} | {s.rarity}
                          </div>
                        </div>
                      </div>
                      <button className="px-3 py-1.5 rounded-lg bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-slate-100 text-xxs font-bold transition">
                        {isCurrent ? "Đang Ngộ" : "Chọn"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

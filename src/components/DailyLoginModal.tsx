/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  X,
  Coins,
  Check,
  Lock,
  Gift,
  Sparkles,
  Clock,
  Award,
  Flame,
  Shield,
  Trophy,
  CheckCircle2,
  ChevronRight
} from "lucide-react";
import { Item, Rarity } from "../types";
import { DAILY_REWARDS } from "../App";

export interface StreakMilestoneDef {
  days: number;
  title: string;
  badge: string;
  gold: number;
  stones: number;
  breakthroughPills: number;
  rarity?: Rarity;
  desc: string;
}

export const STREAK_MILESTONES: StreakMilestoneDef[] = [
  {
    days: 3,
    title: "Sơ Khởi Đạo Tâm",
    badge: "🥉 3 Ngày",
    gold: 500,
    stones: 5,
    breakthroughPills: 0,
    desc: "Kiên trì tu luyện 3 ngày liên tục"
  },
  {
    days: 7,
    title: "Nhất Tâm Hướng Đạo",
    badge: "🥈 7 Ngày",
    gold: 1500,
    stones: 15,
    breakthroughPills: 1,
    rarity: Rarity.HIEM,
    desc: "Hoàn thành trọn vẹn chu kỳ 7 ngày sơ nhập"
  },
  {
    days: 14,
    title: "Kiên Trì Bất Diệt",
    badge: "🥇 14 Ngày",
    gold: 3500,
    stones: 30,
    breakthroughPills: 2,
    rarity: Rarity.HUYEN_THOAI,
    desc: "Duy trì đạo tâm vững chãi suốt 14 ngày"
  },
  {
    days: 21,
    title: "Vạn Cổ Đạo Tâm",
    badge: "👑 21 Ngày",
    gold: 8000,
    stones: 60,
    breakthroughPills: 4,
    rarity: Rarity.HUYEN_THOAI,
    desc: "Bất biến giữa phong ba, hoàn thành 21 ngày tu hành"
  }
];

export function getStreakBonusMultiplier(streak: number): number {
  if (streak <= 1) return 1.0;
  if (streak === 2) return 1.15;
  if (streak === 3) return 1.30;
  if (streak === 4) return 1.45;
  if (streak === 5) return 1.60;
  if (streak === 6) return 1.80;
  return 2.0; // Day 7+ gives double gold & stones!
}

export interface DailyLoginModalProps {
  lastDailyClaim: number;
  dailyStreak: number;
  onClaim: () => { success: boolean; message: string; rewardItem?: Item };
  onClaimStreakMilestone?: (days: number, gold: number, stones: number, pills: number, rarity?: Rarity) => { success: boolean; message: string };
  onClose: () => void;
}

const STORAGE_KEY_CLAIMED_MILESTONES = "tutien_claimed_streak_milestones";

export function DailyLoginModal({
  lastDailyClaim,
  dailyStreak,
  onClaim,
  onClaimStreakMilestone,
  onClose,
}: DailyLoginModalProps) {
  const [claimStatus, setClaimStatus] = useState<{
    success: boolean;
    message: string;
    item?: Item;
  } | null>(null);

  const [timeRemaining, setTimeRemaining] = useState<string>("");
  const [claimedMilestones, setClaimedMilestones] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CLAIMED_MILESTONES);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const isClaimable = !lastDailyClaim || Date.now() - lastDailyClaim >= 20 * 60 * 60 * 1000;
  const currentMultiplier = getStreakBonusMultiplier(dailyStreak);
  const bonusPct = Math.round((currentMultiplier - 1) * 100);

  // Countdown timer for next claim
  useEffect(() => {
    const updateTimer = () => {
      if (!lastDailyClaim) {
        setTimeRemaining("");
        return;
      }
      const targetTime = lastDailyClaim + 20 * 60 * 60 * 1000;
      const diff = targetTime - Date.now();
      if (diff <= 0) {
        setTimeRemaining("");
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeRemaining(
          `${hours.toString().padStart(2, "0")}:${minutes
            .toString()
            .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
        );
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [lastDailyClaim]);

  const handleClaimClick = () => {
    const result = onClaim();
    if (result.success) {
      setClaimStatus({
        success: true,
        message: result.message,
        item: result.rewardItem,
      });
    } else {
      setClaimStatus({
        success: false,
        message: result.message,
      });
    }
  };

  const handleClaimMilestoneClick = (ms: StreakMilestoneDef) => {
    if (dailyStreak < ms.days || claimedMilestones.includes(ms.days)) return;

    if (onClaimStreakMilestone) {
      const res = onClaimStreakMilestone(ms.days, ms.gold, ms.stones, ms.breakthroughPills, ms.rarity);
      if (res.success) {
        const updated = [...claimedMilestones, ms.days];
        setClaimedMilestones(updated);
        try {
          localStorage.setItem(STORAGE_KEY_CLAIMED_MILESTONES, JSON.stringify(updated));
        } catch {
          // Ignore
        }
        setClaimStatus({
          success: true,
          message: res.message,
        });
      }
    } else {
      const updated = [...claimedMilestones, ms.days];
      setClaimedMilestones(updated);
      try {
        localStorage.setItem(STORAGE_KEY_CLAIMED_MILESTONES, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      setClaimStatus({
        success: true,
        message: `🎉 Đã nhận mốc thành tựu ${ms.title}!`,
      });
    }
  };

  // Next milestone calculation
  const nextMilestone = STREAK_MILESTONES.find((m) => m.days > dailyStreak) || STREAK_MILESTONES[STREAK_MILESTONES.length - 1];
  const maxMilestoneDays = 21;
  const progressPercent = Math.min(100, Math.round((dailyStreak / maxMilestoneDays) * 100));

  return (
    <div className="fixed inset-0 bg-slate-950/90 flex items-center justify-center p-4 z-[999] select-none backdrop-blur-sm animate-fade-in tabular-nums">
      <div className="max-w-4xl w-full bg-slate-900 border border-amber-500/30 rounded-2xl relative overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Background Ambient Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <header className="px-6 py-4 border-b border-slate-800 flex items-center justify-between relative z-10 shrink-0 bg-slate-950/60">
          <div>
            <h3 className="text-xl font-serif font-bold text-amber-300 flex items-center gap-2">
              <Gift className="w-5 h-5 text-amber-400 shrink-0" />
              <span>ĐIỂM DANH TU HÀNH &bull; THƯỞNG CHUỖI LIÊN TỤC</span>
            </h3>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Duy trì chuỗi đăng nhập liên tục để nhận hệ số nhân thưởng (lên đến x2.0) & mở khóa mốc thành tựu!
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Modal Body / Scroll Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Status, Multiplier & Countdown Card */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 border border-amber-500/40 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-5 shadow-xl">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-3xl shadow-lg shadow-amber-500/30 border border-amber-300 shrink-0">
                🔥
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">Chuỗi Ngày Hiện Tại:</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono font-bold text-xs border border-amber-500/40">
                    {dailyStreak} Ngày
                  </span>
                </div>
                <h4 className="text-lg font-serif font-bold text-amber-200 mt-0.5 flex items-center gap-2">
                  <span>Hệ Số Thưởng Chuỗi:</span>
                  <span className="text-emerald-400 font-mono font-black text-xl">
                    x{currentMultiplier.toFixed(2)}
                  </span>
                  {bonusPct > 0 && (
                    <span className="text-xs font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      +{bonusPct}% Vàng & Đá
                    </span>
                  )}
                </h4>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  Mỗi ngày liên tiếp tiếp theo đều gia tăng lượng tài nguyên nhận được!
                </p>
              </div>
            </div>

            <div className="w-full md:w-auto flex flex-col items-center md:items-end">
              {isClaimable ? (
                <button
                  onClick={handleClaimClick}
                  className="w-full md:w-auto bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 px-8 py-3 rounded-xl font-serif font-black text-sm tracking-wider shadow-lg shadow-amber-500/30 hover:scale-105 active:scale-95 transition cursor-pointer border border-amber-300"
                >
                  NHẬN QUÀ HÔM NAY 🎁
                </button>
              ) : (
                <div className="text-center md:text-right bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10.5px] font-mono text-slate-400 uppercase tracking-widest block">
                    Điểm Danh Kế Tiếp Sau
                  </span>
                  <div className="text-lg font-mono font-bold text-amber-400 flex items-center justify-center md:justify-end gap-1.5 mt-0.5">
                    <Clock className="w-4 h-4 text-amber-400/80" />
                    <span>{timeRemaining || "00:00:00"}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* VISUAL PROGRESS BAR & MILESTONE ACHIEVEMENTS */}
          <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                <h4 className="text-sm font-serif font-bold text-amber-200">
                  TIẾN TRÌNH THÀNH TỰU CHUỖI NGÀY
                </h4>
              </div>
              <span className="text-xs font-mono text-slate-400">
                Mục tiêu tiếp theo: <strong className="text-amber-300">{nextMilestone.title} ({nextMilestone.days} Ngày)</strong>
              </span>
            </div>

            {/* Progress Bar Container */}
            <div className="relative pt-2 pb-1">
              <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 transition-all duration-700"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Milestone Checkpoint Nodes on the Bar */}
              <div className="relative flex justify-between mt-3">
                {STREAK_MILESTONES.map((ms) => {
                  const isReached = dailyStreak >= ms.days;
                  const isClaimed = claimedMilestones.includes(ms.days);

                  return (
                    <div key={ms.days} className="flex flex-col items-center text-center">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold border transition ${
                          isClaimed
                            ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm"
                            : isReached
                            ? "bg-amber-400 text-slate-950 border-amber-300 animate-pulse shadow-md"
                            : "bg-slate-900 text-slate-500 border-slate-700"
                        }`}
                      >
                        {isClaimed ? "✓" : ms.days}
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 mt-1">
                        {ms.days} Ngày
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Achievement Milestones Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {STREAK_MILESTONES.map((ms) => {
                const isReached = dailyStreak >= ms.days;
                const isClaimed = claimedMilestones.includes(ms.days);

                return (
                  <div
                    key={ms.days}
                    className={`p-3 rounded-xl border transition flex flex-col justify-between ${
                      isClaimed
                        ? "bg-slate-950/50 border-slate-800/80 opacity-60"
                        : isReached
                        ? "bg-amber-950/25 border-amber-400/70 shadow-lg shadow-amber-500/10"
                        : "bg-slate-950/60 border-slate-850"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs font-serif font-bold text-amber-200">
                          {ms.title}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-amber-400">
                          {ms.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono leading-tight mb-2">
                        {ms.desc}
                      </p>
                      <div className="text-[10.5px] font-mono text-slate-300 space-y-0.5">
                        <div className="text-amber-300">💰 +{ms.gold} Vàng</div>
                        <div className="text-sky-300">💎 +{ms.stones} Đá Cường Hóa</div>
                        {ms.breakthroughPills > 0 && (
                          <div className="text-emerald-300">💊 +{ms.breakthroughPills} Phá Cảnh Đan</div>
                        )}
                        {ms.rarity && (
                          <div className="text-purple-300">⚔️ Rương Thần Binh</div>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-800/80">
                      {isClaimed ? (
                        <div className="text-[10.5px] font-mono text-emerald-400 flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Đã Nhận Thưởng</span>
                        </div>
                      ) : isReached ? (
                        <button
                          onClick={() => handleClaimMilestoneClick(ms)}
                          className="w-full py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-serif font-bold text-xs shadow-md transition cursor-pointer"
                        >
                          Nhận Thưởng 🎁
                        </button>
                      ) : (
                        <div className="text-[10.5px] font-mono text-slate-500 text-center flex items-center justify-center gap-1">
                          <Lock className="w-3 h-3" />
                          <span>Còn {ms.days - dailyStreak} Ngày Nữa</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 7-DAY CALENDAR GRID */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-serif font-bold text-amber-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>LỊCH TU LUYỆN 7 NGÀY (CƠ CHẾ XOAY VÒNG)</span>
              </h4>
              <span className="text-xs text-slate-400 font-mono">
                Chu kỳ tự động làm mới sau khi chạm mốc Ngày 7
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {DAILY_REWARDS.map((reward, idx) => {
                const dayNum = idx + 1;
                const isClaimed = dayNum < dailyStreak;
                const isActive = dayNum === dailyStreak && isClaimable;
                const isLocked = dayNum > dailyStreak || (dayNum === dailyStreak && !isClaimable);

                // Calculate boosted values
                const dayMultiplier = getStreakBonusMultiplier(dayNum);
                const dayBonusPct = Math.round((dayMultiplier - 1) * 100);

                let cardStyle = "bg-slate-950/40 border-slate-800 text-slate-500";
                let badgeStyle = "bg-slate-800 text-slate-500";

                if (isClaimed) {
                  cardStyle = "bg-emerald-950/15 border-emerald-500/20 text-slate-400 opacity-65";
                  badgeStyle = "bg-emerald-500/20 text-emerald-400";
                } else if (isActive) {
                  cardStyle = "bg-amber-500/10 border-amber-400 shadow-lg shadow-amber-500/20 text-slate-100 scale-102 ring-2 ring-amber-500/40";
                  badgeStyle = "bg-amber-500 text-slate-950 font-black animate-pulse";
                } else if (isLocked && dayNum === dailyStreak) {
                  cardStyle = "bg-slate-950/80 border-slate-700 text-slate-300";
                  badgeStyle = "bg-slate-700 text-slate-400";
                }

                return (
                  <div
                    key={reward.day}
                    className={`relative p-3.5 rounded-xl border flex flex-col justify-between transition-all duration-300 min-h-[170px] ${cardStyle}`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${badgeStyle}`}>
                          Ngày {reward.day}
                        </span>
                        {isClaimed ? (
                          <span className="p-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        ) : isLocked ? (
                          <Lock className="w-3.5 h-3.5 text-slate-600" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                        )}
                      </div>

                      <div className="text-xs font-serif font-bold text-slate-200 line-clamp-1 mb-1">
                        {reward.title}
                      </div>

                      {/* Currency Rewards with Streak Multiplier preview */}
                      <div className="space-y-1 text-[11px] font-mono">
                        <div className="flex items-center gap-1 text-amber-300">
                          <Coins className="w-3 h-3 shrink-0" />
                          <span>+{Math.round(reward.gold * dayMultiplier)} V</span>
                        </div>
                        <div className="flex items-center gap-1 text-sky-300">
                          <Award className="w-3 h-3 shrink-0" />
                          <span>+{Math.round(reward.stones * dayMultiplier)} Đá</span>
                        </div>

                        {reward.pills.breakthrough > 0 && (
                          <div className="text-[10px] text-emerald-400 font-bold">
                            +{reward.pills.breakthrough} Phá Cảnh Đan
                          </div>
                        )}

                        {reward.item && (
                          <div className="text-[10px] text-purple-300 font-bold">
                            🎁 Trang Bị {reward.itemRarity}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Multiplier tag */}
                    <div className="mt-2 pt-1 border-t border-slate-800/80 text-[9.5px] font-mono text-center">
                      {dayBonusPct > 0 ? (
                        <span className="text-emerald-400 font-bold">+{dayBonusPct}% Thưởng</span>
                      ) : (
                        <span className="text-slate-500">Cơ Bản</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feedback message banner if claim just happened */}
          {claimStatus && (
            <div
              className={`p-4 rounded-xl border flex items-center justify-between text-xs font-serif ${
                claimStatus.success
                  ? "bg-emerald-950/50 border-emerald-500/50 text-emerald-200"
                  : "bg-rose-950/50 border-rose-500/50 text-rose-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>{claimStatus.message}</span>
              </div>
              <button
                onClick={() => setClaimStatus(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

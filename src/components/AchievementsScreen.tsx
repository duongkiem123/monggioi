import React, { useState, useEffect } from "react";
import {
  Trophy,
  Award,
  Sparkles,
  Zap,
  Clock,
  CheckCircle2,
  Lock,
  Swords,
  Hammer,
  Compass,
  Coins,
  Gem,
  Flame,
  UserCheck,
  ShieldAlert,
  ChevronRight,
  Gift
} from "lucide-react";
import {
  ACHIEVEMENTS_LIST,
  AchievementCategory,
  AchievementItem,
  AchievementProgressStats,
  ActiveTempBuff,
  achievementManager
} from "../models/AchievementSystem";
import { PlayerStats } from "../types";
import { soundEffects } from "../utils/SoundEffects";

interface AchievementsScreenProps {
  playerStats: PlayerStats;
  onRewardGoldAndStones: (gold: number, stones: number) => void;
  onUpdateTitle?: (title: string) => void;
}

export default function AchievementsScreen({
  playerStats,
  onRewardGoldAndStones,
  onUpdateTitle,
}: AchievementsScreenProps) {
  const [stats, setStats] = useState<AchievementProgressStats>(() => achievementManager.getStats());
  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory | "ALL">("ALL");
  const [nowTime, setNowTime] = useState<number>(Date.now());

  // Ticker for real-time countdown of active temporary buffs
  useEffect(() => {
    const timer = setInterval(() => {
      setNowTime(Date.now());
      // Re-fetch stats to filter out expired buffs automatically
      setStats(achievementManager.getStats());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync current player stats into achievement progress stats
  useEffect(() => {
    achievementManager.syncCultivationStats(
      playerStats.level,
      playerStats.congPhapLevels ? Object.values(playerStats.congPhapLevels).reduce((a, b) => a + b, 0) : 0,
      playerStats.level >= 12 ? 12 : Math.floor(playerStats.level / 2)
    );
    setStats(achievementManager.getStats());
  }, [playerStats.level]);

  const handleClaimReward = (item: AchievementItem) => {
    soundEffects.playLevelUp();

    const currentCount = item.getCurrentCount(stats);
    if (currentCount < item.targetCount || stats.claimedAchievementIds.includes(item.id)) return;

    // Award Gold & Stones
    const goldBonus = item.reward.gold || 0;
    const stoneBonus = item.reward.stones || 0;
    if (goldBonus > 0 || stoneBonus > 0) {
      onRewardGoldAndStones(goldBonus, stoneBonus);
    }

    // Award Buff if present
    let newBuffs = [...stats.activeBuffs];
    if (item.reward.buffAwarded) {
      const buff = item.reward.buffAwarded;
      const expiresAt = Date.now() + buff.durationMinutes * 60 * 1000;
      const activeBuff: ActiveTempBuff = {
        id: buff.id,
        name: buff.name,
        statBonusText: buff.statBonusText,
        expiresAt,
        atkPct: buff.atkPct,
        defPct: buff.defPct,
        critPct: buff.critPct,
        hpPct: buff.hpPct,
        goldPct: buff.goldPct,
      };
      newBuffs = newBuffs.filter((b) => b.id !== buff.id);
      newBuffs.push(activeBuff);
    }

    // Automatically equip title if awarded and player has no title equipped
    let titleToEquip = stats.equippedTitle;
    if (item.reward.titleAwarded) {
      if (!titleToEquip) {
        titleToEquip = item.reward.titleAwarded;
        if (onUpdateTitle) onUpdateTitle(titleToEquip);
      }
    }

    const updated = achievementManager.updateStats((prev) => ({
      ...prev,
      claimedAchievementIds: [...prev.claimedAchievementIds, item.id],
      equippedTitle: titleToEquip,
      activeBuffs: newBuffs,
    }));

    setStats(updated);
  };

  const handleEquipTitle = (title: string | null) => {
    soundEffects.playClick();
    const updated = achievementManager.equipTitle(title);
    setStats(updated);
    if (onUpdateTitle) {
      onUpdateTitle(title || "Tu Sĩ Luyện Khí");
    }
  };

  // Filter achievements
  const filteredAchievements = ACHIEVEMENTS_LIST.filter(
    (item) => selectedCategory === "ALL" || item.category === selectedCategory
  );

  const claimedCount = ACHIEVEMENTS_LIST.filter((item) =>
    stats.claimedAchievementIds.includes(item.id)
  ).length;

  const totalCount = ACHIEVEMENTS_LIST.length;
  const progressPercent = Math.round((claimedCount / totalCount) * 100);

  // Available titles from claimed achievements
  const unlockedTitles = Array.from(
    new Set(
      ACHIEVEMENTS_LIST.filter(
        (item) => stats.claimedAchievementIds.includes(item.id) && item.reward.titleAwarded
      ).map((item) => item.reward.titleAwarded!)
    )
  );

  // Calculate remaining seconds for active buffs
  const formatCountdown = (expiresAt: number) => {
    const diff = Math.max(0, Math.floor((expiresAt - nowTime) / 1000));
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return `${mins}m ${secs < 10 ? "0" : ""}${secs}s`;
  };

  const activeBuffMultipliers = achievementManager.getActiveBuffMultipliers();
  const permanentSummary = achievementManager.getPermanentMilestoneSummary();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner & Title Status */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 border-2 border-amber-500/40 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-amber-500/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold text-amber-200 flex flex-wrap items-center gap-2">
                <span>THÀNH TỰU & DANH HIỆU GIANG HỒ</span>
                <span className="text-xs font-mono tabular-nums px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  {claimedCount}/{totalCount} Đạt Được ({progressPercent}%)
                </span>
              </h1>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Mỗi thành tựu nhận vĩnh viễn +1.5% Công/Thủ/HP & +0.5% Bạo; đeo Danh Hiệu cộng thêm +5% Công, +3% Bạo
              </p>
            </div>
          </div>

          {/* Title Selector Badge */}
          <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-3 flex flex-wrap items-center gap-3 shrink-0">
            <div>
              <div className="text-caption text-slate-400 font-mono uppercase">Danh Hiệu Đang Đeo</div>
              <div className="text-sm font-serif font-bold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>{stats.equippedTitle || "Chưa Đeo Danh Hiệu"}</span>
              </div>
            </div>

            {unlockedTitles.length > 0 && (
              <select
                value={stats.equippedTitle || ""}
                onChange={(e) => handleEquipTitle(e.target.value || null)}
                className="bg-slate-900 border border-amber-500/40 text-xs text-amber-200 rounded-lg px-2.5 py-1.5 font-serif focus:outline-none cursor-pointer"
              >
                <option value="">-- Mặc Định --</option>
                {unlockedTitles.map((t) => (
                  <option key={t} value={t}>
                    👑 {t} (+5% Công, +3% Bạo)
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Permanent Milestones & Active Bonus Totals */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono tabular-nums">
          <div className="bg-slate-950/80 border border-amber-500/25 rounded-xl px-3 py-2">
            <div className="text-caption text-slate-400 uppercase">Vĩnh Viễn ({permanentSummary.claimedCount} mốc)</div>
            <div className="text-xs font-bold text-amber-300">+{permanentSummary.atkPct}% Công/Thủ/HP</div>
          </div>
          <div className="bg-slate-950/80 border border-emerald-500/25 rounded-xl px-3 py-2">
            <div className="text-caption text-slate-400 uppercase">Tổng Công Buff</div>
            <div className="text-xs font-bold text-emerald-300">+{((activeBuffMultipliers.atkMultiplier - 1) * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-slate-950/80 border border-cyan-500/25 rounded-xl px-3 py-2">
            <div className="text-caption text-slate-400 uppercase">Tổng Thủ / HP</div>
            <div className="text-xs font-bold text-cyan-300">
              +{((activeBuffMultipliers.defMultiplier - 1) * 100).toFixed(1)}% / +{((activeBuffMultipliers.hpMultiplier - 1) * 100).toFixed(1)}%
            </div>
          </div>
          <div className="bg-slate-950/80 border border-rose-500/25 rounded-xl px-3 py-2">
            <div className="text-caption text-slate-400 uppercase">Tổng Bạo Kích</div>
            <div className="text-xs font-bold text-rose-300">+{activeBuffMultipliers.critBonusPct.toFixed(1)}%</div>
          </div>
          <div className="bg-slate-950/80 border border-yellow-500/25 rounded-xl px-3 py-2">
            <div className="text-caption text-slate-400 uppercase">Thưởng Vàng</div>
            <div className="text-xs font-bold text-yellow-300">+{((activeBuffMultipliers.goldMultiplier - 1) * 100).toFixed(0)}%</div>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex justify-between text-xs font-mono tabular-nums text-slate-400">
            <span>Tiến Độ Khai Mở Cột Mốc Giang Hồ</span>
            <span className="text-amber-400 font-bold">{progressPercent}% Hoàn Thành</span>
          </div>
          <div className="w-full bg-slate-950 rounded-full h-2.5 p-0.5 border border-slate-800">
            <div
              className="bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 h-full rounded-full transition-all duration-500 shadow-md shadow-amber-500/30"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Active Buffs Row */}
        {stats.activeBuffs.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-800/80">
            <div className="flex items-center gap-2 text-xs font-serif font-bold text-amber-300 mb-2">
              <Zap className="w-4 h-4 text-amber-400 animate-bounce" />
              <span>Dược Lực Buff Tạm Thời Đang Kích Hoạt ({stats.activeBuffs.length}):</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {stats.activeBuffs.map((buff) => (
                <div
                  key={buff.id}
                  className="bg-slate-950/80 border border-amber-500/30 rounded-xl p-2.5 flex items-center justify-between text-xs font-mono"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-amber-400">⚡</span>
                    <div>
                      <div className="font-serif font-bold text-slate-200">{buff.name}</div>
                      <div className="text-caption text-emerald-400">{buff.statBonusText}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-amber-300 font-bold bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20 shrink-0">
                    <Clock className="w-3 h-3 animate-spin" />
                    <span>{formatCountdown(buff.expiresAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-950/80 p-2 border border-slate-800 rounded-xl">
        {[
          { key: "ALL", label: "Tất Cả", icon: Trophy, color: "text-amber-400" },
          { key: "COMBAT", label: "Trảm Yêu & Boss", icon: Swords, color: "text-rose-400" },
          { key: "FORGING", label: "Lò Rèn Cường Hóa", icon: Hammer, color: "text-orange-400" },
          { key: "CULTIVATION", label: "Căn Cơ Tu Luyện", icon: Compass, color: "text-purple-400" },
          { key: "PROFESSION", label: "Bách Nghệ Nghề Nghiệp", icon: Sparkles, color: "text-cyan-400" },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = selectedCategory === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                soundEffects.playClick();
                setSelectedCategory(tab.key as any);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-serif font-bold flex items-center gap-2 transition cursor-pointer ${
                isActive
                  ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                  : "bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-slate-800"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-slate-950" : tab.color}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Achievement List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAchievements.map((item, idx) => {
          const isClaimed = stats.claimedAchievementIds.includes(item.id);
          const currentCount = item.getCurrentCount(stats);
          const isCompleted = currentCount >= item.targetCount;
          const progressPct = Math.min(100, Math.floor((currentCount / item.targetCount) * 100));

          return (
            <div
              key={`achieve_${item.id}_${idx}`}
              className={`bg-slate-900/90 border rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${
                isClaimed
                  ? "border-emerald-500/30 opacity-80"
                  : isCompleted
                  ? "border-amber-400 shadow-lg shadow-amber-500/10 bg-gradient-to-br from-slate-900 via-amber-950/20 to-slate-950 animate-pulse-subtle"
                  : "border-slate-800 hover:border-slate-700"
              }`}
            >
              {/* Top Row: Icon & Titles */}
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-xl shrink-0 shadow">
                      {item.iconName}
                    </div>
                    <div>
                      <h3 className="text-sm font-serif font-bold text-amber-200 flex items-center gap-1.5">
                        {item.title}
                        {isClaimed && (
                          <span className="text-caption font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            Đã Đạt
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-slate-400 font-serif mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 space-y-1">
                  <div className="flex justify-between text-caption font-mono text-slate-400">
                    <span>Tiến độ cột mốc</span>
                    <span className={isCompleted ? "text-emerald-400 font-bold" : "text-amber-300"}>
                      {currentCount} / {item.targetCount} ({progressPct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-2 p-0.5 border border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isClaimed
                          ? "bg-emerald-500"
                          : isCompleted
                          ? "bg-gradient-to-r from-amber-400 to-emerald-400"
                          : "bg-amber-500/60"
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Reward Row */}
                <div className="mt-3.5 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center gap-2.5 text-xs font-mono">
                  {item.reward.gold && (
                    <span className="flex items-center gap-1 text-amber-400">
                      <Coins className="w-3.5 h-3.5" />+{item.reward.gold} Vàng
                    </span>
                  )}
                  {item.reward.stones && (
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Gem className="w-3.5 h-3.5" />+{item.reward.stones} Đá Cường Hóa
                    </span>
                  )}
                  {item.reward.titleAwarded && (
                    <span className="text-amber-300 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      👑 {item.reward.titleAwarded}
                    </span>
                  )}
                  {item.reward.buffAwarded && (
                    <span className="text-cyan-300 font-bold bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20 flex items-center gap-1">
                      <Zap className="w-3 h-3 text-cyan-400" />
                      {item.reward.buffAwarded.statBonusText}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-4">
                {isClaimed ? (
                  <div className="w-full bg-slate-950/80 border border-slate-800 py-2 rounded-xl text-center text-xs text-slate-500 font-serif font-bold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>ĐÃ THÀNH TỰU LĨNH THƯỞNG</span>
                  </div>
                ) : isCompleted ? (
                  <button
                    onClick={() => handleClaimReward(item)}
                    className="w-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 hover:from-amber-400 hover:to-emerald-300 text-slate-950 font-serif font-black py-2.5 rounded-xl transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                  >
                    <Gift className="w-4 h-4 animate-bounce" />
                    <span>NGOẠN THƯỞNG THÀNH TỰU</span>
                  </button>
                ) : (
                  <div className="w-full bg-slate-950/50 border border-slate-800/80 py-2 rounded-xl text-center text-xs text-slate-500 font-serif flex items-center justify-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-600" />
                    <span>ĐANG TU LUYỆN ({progressPct}%)</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

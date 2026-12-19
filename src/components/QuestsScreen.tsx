import React, { useState } from "react";
import { Quest, QuestCategory, PlayerStats } from "../types";
import {
  BookOpen,
  Sparkles,
  CheckCircle2,
  Gift,
  Award,
  Swords,
  Crosshair,
  TrendingUp,
  Coins,
  Gem,
} from "lucide-react";
import { soundEffects } from "../utils/SoundEffects";
import { getRealmInfo } from "../utils/gameData";

interface QuestsScreenProps {
  quests: Quest[];
  playerStats: PlayerStats;
  onClaimQuestReward: (questId: string) => void;
  onGenerateAIQuests: () => void;
  isGeneratingQuests: boolean;
  onAddQuest?: (newQuest: Quest) => void;
  onGoToCombat?: () => void;
}

export default function QuestsScreen({
  quests,
  playerStats,
  onClaimQuestReward,
  onGenerateAIQuests,
  isGeneratingQuests,
  onAddQuest,
  onGoToCombat,
}: QuestsScreenProps) {
  const [filter, setFilter] = useState<"ALL" | "IN_PROGRESS" | "COMPLETED" | "CLAIMED">("ALL");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | QuestCategory>("ALL");

  const currentRealm = getRealmInfo(playerStats.level).fullName;

  const completedCount = quests.filter((q) => q.status === "COMPLETED").length;
  const claimedCount = quests.filter((q) => q.status === "CLAIMED").length;

  const filteredQuests = quests.filter((q) => {
    const statusMatch =
      filter === "ALL" ||
      (filter === "IN_PROGRESS" && q.status === "IN_PROGRESS") ||
      (filter === "COMPLETED" && q.status === "COMPLETED") ||
      (filter === "CLAIMED" && q.status === "CLAIMED");
    if (!statusMatch) return false;
    if (categoryFilter !== "ALL") {
      const cat = q.category || (q.elementRequirement ? "SECT" : "DAILY");
      return cat === categoryFilter;
    }
    return true;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 p-5 rounded-xl border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 font-black">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-serif font-bold text-amber-200 flex items-center gap-2">
              NHIỆM VỤ TU TIÊN AI
              {completedCount > 0 && (
                <span className="text-xs font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2.5 py-0.5 rounded-full tabular-nums">
                  {completedCount} Có Thể Nhận
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Cảnh giới {currentRealm} (Cấp {playerStats.level}) • Tự động tạo nhiệm vụ & phần thưởng tương đương cấp độ nhân vật
            </p>
          </div>
        </div>

        {/* AI Quest Generation & Combat Shortcut Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onGoToCombat && (
            <button
              onClick={() => {
                soundEffects.playClick();
                onGoToCombat();
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-500 hover:from-rose-500 hover:to-amber-400 text-slate-950 font-serif font-black text-xs rounded-xl shadow-lg shadow-rose-500/20 flex items-center gap-2 transition cursor-pointer active:scale-95"
            >
              <Swords className="w-4 h-4 text-slate-950" />
              <span>ĐẤU TRƯỜNG CHIẾN ĐẤU</span>
            </button>
          )}

          <button
            onClick={() => {
              soundEffects.playClick();
              onGenerateAIQuests();
            }}
            disabled={isGeneratingQuests}
            className="px-4 py-2.5 bg-gradient-to-r from-amber-500 via-purple-600 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-serif font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition cursor-pointer active:scale-95 disabled:opacity-50 shrink-0"
          >
            <Sparkles className={`w-4 h-4 ${isGeneratingQuests ? "animate-spin text-amber-300" : ""}`} />
            <span>{isGeneratingQuests ? "AI ĐANG TẠO..." : `🤖 AI TẠO NHIỆM VỤ CẤP ${playerStats.level}`}</span>
          </button>
        </div>
      </div>

      {/* Stats Summary & Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Crosshair className="w-4 h-4" />
          </div>
          <div>
            <div className="text-caption text-slate-500 font-mono uppercase">Đang Thực Hiện</div>
            <div className="text-sm font-bold text-amber-300 font-mono">
              {quests.filter((q) => q.status === "IN_PROGRESS").length}
            </div>
          </div>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Gift className="w-4 h-4" />
          </div>
          <div>
            <div className="text-caption text-slate-500 font-mono uppercase">Chờ Nhận Thưởng</div>
            <div className="text-sm font-bold text-emerald-400 font-mono">{completedCount}</div>
          </div>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-caption text-slate-500 font-mono uppercase">Đã Hoàn Thành</div>
            <div className="text-sm font-bold text-blue-300 font-mono">{claimedCount}</div>
          </div>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <div className="text-caption text-slate-500 font-mono uppercase">Tổng Nhiệm Vụ</div>
            <div className="text-sm font-bold text-purple-300 font-mono">{quests.length}</div>
          </div>
        </div>
      </div>

      {/* Category & Status Filters */}
      <div className="space-y-2 border-b border-slate-800 pb-3">
        <div className="flex gap-2 overflow-x-auto">
          {(
            [
              { id: "ALL", label: "Tất Cả Nhóm" },
              { id: "MAIN", label: "Chính Tuyến" },
              { id: "SECT", label: "Môn Phái" },
              { id: "DAILY", label: "Hằng Ngày" },
              { id: "ENCOUNTER", label: "Kỳ Ngộ" },
            ] as const
          ).map((cat) => {
            const isActive = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  soundEffects.playClick();
                  setCategoryFilter(cat.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-caption font-serif font-bold transition cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm"
                    : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {(["ALL", "IN_PROGRESS", "COMPLETED", "CLAIMED"] as const).map((tabKey) => {
            const labels = {
              ALL: "Tất Cả Trạng Thái",
              IN_PROGRESS: "Đang Làm",
              COMPLETED: "Có Thể Nhận",
              CLAIMED: "Đã Nhận",
            };
            const isActive = filter === tabKey;
            return (
              <button
                key={tabKey}
                onClick={() => {
                  soundEffects.playClick();
                  setFilter(tabKey);
                }}
                className={`px-3 py-1.5 rounded-lg text-caption font-serif font-bold transition cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                    : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
                }`}
              >
                {labels[tabKey]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quest Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredQuests.length > 0 ? (
          filteredQuests.map((q, idx) => {
            const isCompleted = q.status === "COMPLETED";
            const isClaimed = q.status === "CLAIMED";
            const percent = Math.min(100, Math.round((q.currentCount / q.targetCount) * 100));

            return (
              <div
                key={`${q.id}_${idx}`}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${
                  isClaimed
                    ? "bg-slate-950/50 border-slate-800/80 opacity-60"
                    : isCompleted
                    ? "bg-gradient-to-br from-emerald-950/40 to-slate-900 border-emerald-500/50 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/30"
                    : "bg-slate-950 border-slate-800 hover:border-amber-500/40"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3
                      className={`font-serif font-bold text-sm ${
                        isClaimed
                          ? "text-slate-400 line-through"
                          : isCompleted
                          ? "text-emerald-300"
                          : "text-amber-200"
                      }`}
                    >
                      {q.title}
                    </h3>

                    <span
                      className={`text-caption font-mono px-2 py-0.5 rounded-full border shrink-0 ${
                        isClaimed
                          ? "bg-slate-900 text-slate-500 border-slate-800"
                          : isCompleted
                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 font-bold"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      }`}
                    >
                      {isClaimed ? "Đã xong" : isCompleted ? "Xong ✨" : "Đang làm"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 font-sans leading-relaxed mb-4">
                    {q.description}
                  </p>
                </div>

                <div>
                  {/* Category Badge & Progress Meter */}
                  <div className="mb-2 flex items-center gap-2 text-caption font-mono text-slate-400">
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                      {(q.category || (q.elementRequirement ? "SECT" : "DAILY")) === "MAIN"
                        ? "Chính Tuyến"
                        : (q.category || (q.elementRequirement ? "SECT" : "DAILY")) === "SECT"
                        ? "Môn Phái"
                        : (q.category || "DAILY") === "ENCOUNTER"
                        ? "Kỳ Ngộ"
                        : "Hằng Ngày"}
                    </span>
                    <span>Mục tiêu: {q.targetName}</span>
                  </div>
                  {!isClaimed && (
                    <div className="mb-3 space-y-1.5">
                      <div className="flex justify-between text-caption font-mono tabular-nums">
                        <span className="text-slate-500">Tiến độ:</span>
                        <span className={isCompleted ? "text-emerald-400 font-bold" : "text-amber-300 font-bold"}>
                          {q.currentCount}/{q.targetCount} ({percent}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className={`h-full transition-all duration-500 ease-out rounded-full ${
                            isCompleted
                              ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                              : "bg-gradient-to-r from-amber-500 to-emerald-400"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Level-scaled Rewards Row */}
                  <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-slate-800/80 text-xs font-mono">
                    <span className="flex items-center gap-1 text-amber-400">
                      <Coins className="w-3.5 h-3.5" />+{q.rewardGold} Vàng
                    </span>
                    <span className="flex items-center gap-1 text-cyan-400">
                      <TrendingUp className="w-3.5 h-3.5" />+{q.rewardExp} EXP
                    </span>
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Gem className="w-3.5 h-3.5" />+{q.rewardStones} Đá
                    </span>
                    {q.rewardItem && <span className="text-purple-400 font-bold">🎁 Bảo Vật Cấp {playerStats.level}</span>}
                  </div>

                  {/* Action Buttons */}
                  {isCompleted ? (
                    <button
                      onClick={() => {
                        soundEffects.playLevelUp();
                        onClaimQuestReward(q.id);
                      }}
                      className="w-full mt-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-serif font-black py-2 rounded-lg transition text-center text-xs cursor-pointer shadow-lg shadow-emerald-500/20 active:scale-98 flex items-center justify-center gap-1.5"
                    >
                      <Gift className="w-4 h-4" />
                      NHẬN THƯỞNG NHIỆM VỤ (CẤP {playerStats.level})
                    </button>
                  ) : !isClaimed && onGoToCombat ? (
                    <button
                      onClick={() => {
                        soundEffects.playClick();
                        onGoToCombat();
                      }}
                      className="w-full mt-3 bg-gradient-to-r from-rose-600 via-amber-600 to-yellow-500 hover:from-rose-500 hover:to-amber-500 text-slate-950 font-serif font-black py-2 rounded-lg transition text-center text-xs cursor-pointer shadow-lg shadow-rose-500/20 active:scale-98 flex items-center justify-center gap-1.5"
                    >
                      <Swords className="w-4 h-4 text-slate-950 animate-pulse" />
                      <span>CHIẾN ĐẤU THỰC HIỆN NHIỆM VỤ</span>
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-12 text-center text-slate-500 font-serif">
            Không tìm thấy nhiệm vụ nào ở trạng thái này.
          </div>
        )}
      </div>
    </div>
  );
}


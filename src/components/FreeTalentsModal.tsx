import React, { useState } from "react";
import {
  Sparkles,
  Zap,
  Lock,
  CheckCircle2,
  X,
  Swords,
  Shield,
  Compass,
  ArrowRight,
  Flame,
  Info,
  Layers,
  Award
} from "lucide-react";
import {
  TALENT_MILESTONES,
  PassiveTalent,
  calculateTalentBonuses,
  getUnclaimedMilestones
} from "../utils/freeTalentsSystem";
import { soundEffects } from "../utils/SoundEffects";

interface FreeTalentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerLevel: number;
  selectedTalents: Record<number, string>;
  onSelectTalent: (milestoneLevel: number, talentId: string) => void;
}

export const FreeTalentsModal: React.FC<FreeTalentsModalProps> = ({
  isOpen,
  onClose,
  playerLevel,
  selectedTalents,
  onSelectTalent,
}) => {
  const [activeTabLevel, setActiveTabLevel] = useState<number>(() => {
    // Default to first unclaimed unlocked milestone or highest unlocked
    const unclaimed = getUnclaimedMilestones(playerLevel, selectedTalents);
    if (unclaimed.length > 0) return unclaimed[0];
    if (playerLevel >= 30) return 30;
    if (playerLevel >= 20) return 20;
    if (playerLevel >= 15) return 15;
    if (playerLevel >= 10) return 10;
    return 5;
  });

  if (!isOpen) return null;

  const currentBonuses = calculateTalentBonuses(selectedTalents);
  const unclaimedList = getUnclaimedMilestones(playerLevel, selectedTalents);

  const handleChoose = (milestoneLevel: number, talentId: string) => {
    onSelectTalent(milestoneLevel, talentId);
    soundEffects.playSuccess();
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "OFFENSIVE":
        return <Swords className="w-3.5 h-3.5 text-rose-400" />;
      case "DEFENSIVE":
        return <Shield className="w-3.5 h-3.5 text-emerald-400" />;
      default:
        return <Compass className="w-3.5 h-3.5 text-sky-400" />;
    }
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case "OFFENSIVE":
        return "bg-rose-950/60 text-rose-300 border-rose-700/50";
      case "DEFENSIVE":
        return "bg-emerald-950/60 text-emerald-300 border-emerald-700/50";
      default:
        return "bg-sky-950/60 text-sky-300 border-sky-700/50";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div
        id="free-talents-modal"
        className="relative w-full max-w-4xl bg-slate-900/95 border border-amber-500/30 rounded-2xl shadow-2xl shadow-black/80 flex flex-col max-h-[92vh] overflow-hidden text-slate-200 font-sans"
      >
        {/* ================= MODAL HEADER ================= */}
        <div className="relative px-5 py-4 md:px-7 md:py-5 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg md:text-xl font-bold font-serif text-amber-300 tracking-wide">
                  Thiên Phú Tự Tại
                </h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                  Bị Động Cột Mốc
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Khai mở 1 trong 3 thần thông bị động tại các mốc{" "}
                <strong className="text-amber-300 font-mono">Lv 5</strong>,{" "}
                <strong className="text-amber-300 font-mono">10</strong>,{" "}
                <strong className="text-amber-300 font-mono">15</strong>,{" "}
                <strong className="text-amber-300 font-mono">20</strong>,{" "}
                <strong className="text-amber-300 font-mono">30</strong> để định hình đạo pháp.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex flex-col items-end mr-2 text-right">
              <span className="text-xxs text-slate-400 uppercase tracking-wider font-mono">Đẳng Cấp Tu Vi</span>
              <span className="text-sm font-bold text-amber-400 font-mono tabular-nums">
                Cấp {playerLevel}
              </span>
            </div>
            <button
              id="close-free-talents-btn"
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors border border-slate-700"
              title="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================= MILESTONE NAVIGATION TABS ================= */}
        <div className="px-4 py-3 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2 w-full">
            {TALENT_MILESTONES.map((milestone) => {
              const isUnlocked = playerLevel >= milestone.level;
              const isSelected = selectedTalents[milestone.level];
              const selectedTalentObj = isSelected
                ? milestone.talents.find((t) => t.id === isSelected)
                : null;
              const isActiveTab = activeTabLevel === milestone.level;
              const isUnclaimed = isUnlocked && !isSelected;

              return (
                <button
                  key={milestone.level}
                  id={`milestone-tab-${milestone.level}`}
                  onClick={() => {
                    setActiveTabLevel(milestone.level);
                    soundEffects.playClick();
                  }}
                  className={`shrink-0 min-w-[148px] py-2 px-3 rounded-xl border text-left transition-all relative ${
                    isActiveTab
                      ? "bg-slate-800 border-amber-500/70 shadow-md shadow-amber-950/20"
                      : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50"
                  }`}
                >
                  {/* Notification dot if unlocked but not chosen */}
                  {isUnclaimed && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                    </span>
                  )}

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200 flex items-center gap-1.5 font-serif">
                      {isUnlocked ? (
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      Cột Mốc Cấp {milestone.level}
                    </span>
                    <span
                      className={`text-xxs px-1.5 py-0.5 rounded font-mono ${
                        isUnlocked
                          ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800/40"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {isUnlocked ? "Đã Mở" : `Khóa`}
                    </span>
                  </div>

                  <div className="mt-1 text-xxs truncate text-slate-400">
                    {selectedTalentObj ? (
                      <span className="text-amber-300 font-medium flex items-center gap-1">
                        <span>{selectedTalentObj.icon}</span> {selectedTalentObj.name}
                      </span>
                    ) : isUnlocked ? (
                      <span className="text-rose-400 font-medium animate-pulse">
                        ⚡ Chọn 1 Thiên Phú!
                      </span>
                    ) : (
                      <span>Cần Luyện Khí Tầng {milestone.level}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ================= ACTIVE TAB CONTENT & TALENT CARDS ================= */}
        <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-6">
          {TALENT_MILESTONES.filter((m) => m.level === activeTabLevel).map((milestone) => {
            const isUnlocked = playerLevel >= milestone.level;
            const currentSelectedId = selectedTalents[milestone.level];

            return (
              <div key={milestone.level} className="space-y-4">
                {/* Milestone Info Banner */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-amber-300 font-serif">
                        {milestone.tierName}
                      </h3>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {milestone.tierTitle}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 max-w-xl">
                      {milestone.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isUnlocked ? (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Đã Đạt Yêu Cầu Cấp Độ
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-medium">
                        <Lock className="w-4 h-4 text-rose-400" />
                        Cần Cấp {milestone.level} (Hiện tại: Cấp {playerLevel})
                      </div>
                    )}
                  </div>
                </div>

                {/* 3 Talent Choice Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {milestone.talents.map((talent) => {
                    const isSelected = currentSelectedId === talent.id;

                    return (
                      <div
                        key={talent.id}
                        id={`talent-card-${talent.id}`}
                        className={`rounded-xl border p-4 flex flex-col justify-between transition-all relative overflow-hidden ${
                          isSelected
                            ? "bg-gradient-to-b from-amber-950/40 via-slate-900 to-slate-900 border-amber-400 shadow-lg shadow-amber-950/40 ring-1 ring-amber-400/50"
                            : isUnlocked
                            ? "bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-850/80"
                            : "bg-slate-900/40 border-slate-850 opacity-60"
                        }`}
                      >
                        {/* Top glow if selected */}
                        {isSelected && (
                          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500" />
                        )}

                        <div>
                          {/* Card Header */}
                          <div className="flex items-start justify-between gap-2 mb-2.5">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl p-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
                                {talent.icon}
                              </span>
                              <div>
                                <h4 className="text-sm font-bold text-slate-100 font-serif leading-tight">
                                  {talent.name}
                                </h4>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span
                                    className={`text-xxs px-2 py-0.5 rounded-full border flex items-center gap-1 font-medium ${getCategoryBadgeClass(
                                      talent.category
                                    )}`}
                                  >
                                    {getCategoryIcon(talent.category)}
                                    {talent.categoryLabel}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {isSelected && (
                              <span className="flex items-center gap-1 text-xxs font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 uppercase tracking-wider font-mono">
                                <CheckCircle2 className="w-3 h-3 text-amber-400" />
                                Đã Chọn
                              </span>
                            )}
                          </div>

                          {/* Quick Summary Pill */}
                          <div className="mb-3 p-2 rounded-lg bg-slate-950/60 border border-slate-800 text-xs font-semibold text-amber-300">
                            ⚡ {talent.summary}
                          </div>

                          {/* Full Detailed Description */}
                          <p className="text-xs text-slate-300 leading-relaxed mb-3">
                            {talent.description}
                          </p>

                          {/* Combat Lore */}
                          <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-850 text-xxs italic text-slate-400 mb-3 border-l-2 border-l-amber-500/60">
                            "{talent.combatLore}"
                          </div>

                          {/* Tag Chips */}
                          <div className="flex flex-wrap gap-1 mb-4">
                            {talent.tags.map((tag, idx) => (
                              <span
                                key={idx}
                                className="text-xxs px-2 py-0.5 rounded bg-slate-800/80 text-slate-400 border border-slate-750"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Action Button */}
                        <div className="mt-2 pt-3 border-t border-slate-800/80">
                          {isSelected ? (
                            <div className="w-full py-2 px-3 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-bold text-center flex items-center justify-center gap-1.5 shadow-sm">
                              <CheckCircle2 className="w-4 h-4 text-amber-400" />
                              Đang Kích Hoạt Trong Thực Chiến
                            </div>
                          ) : isUnlocked ? (
                            <button
                              id={`select-talent-${talent.id}`}
                              onClick={() => handleChoose(milestone.level, talent.id)}
                              className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-xs tracking-wide transition-all shadow-md shadow-amber-950/30 active:scale-95 flex items-center justify-center gap-1.5"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              {currentSelectedId ? "Đổi Sang Thiên Phú Này" : "Lựa Chọn Thiên Phú"}
                            </button>
                          ) : (
                            <div className="w-full py-2 px-3 rounded-lg bg-slate-800/50 border border-slate-800 text-slate-500 text-xs font-medium text-center flex items-center justify-center gap-1.5 cursor-not-allowed">
                              <Lock className="w-3.5 h-3.5" />
                              Khóa (Cần Cấp {milestone.level})
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* ================= SUMMARY OF EQUIPPED TALENTS ================= */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-4 h-4 text-amber-400" />
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
                Tổng Hợp Lực Lượng Thiên Phú Đang Kích Hoạt
              </h4>
            </div>

            {currentBonuses.activeTalents.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                Chưa lựa chọn thiên phú nào. Đạt các mốc Cấp 5, 10, 15 để kích hoạt các kỹ năng bị động độc nhất!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {currentBonuses.activeTalents.map((t) => (
                  <div
                    key={t.id}
                    className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-2.5"
                  >
                    <span className="text-xl p-1 rounded bg-slate-800 border border-slate-700">
                      {t.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-200 truncate font-serif">
                        {t.name}
                      </div>
                      <div className="text-xxs text-amber-400 font-mono truncate">
                        {t.summary}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ================= MODAL FOOTER ================= */}
        <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Info className="w-4 h-4 text-amber-400/80 shrink-0" />
            <span>
              Có thể tự do thay đổi thiên phú bất kỳ lúc nào để phù hợp với từng trận đánh yêu ma.
            </span>
          </div>

          <button
            id="free-talents-confirm-close-btn"
            onClick={onClose}
            className="px-5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-colors border border-slate-700"
          >
            Xác Nhận & Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default FreeTalentsModal;

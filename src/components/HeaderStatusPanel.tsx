import React, { useEffect, useRef, useState } from "react";
import { PlayerStats, LinhCanConfig, ElementType, Item } from "../types";
import { Coins, Heart, Zap, Sparkles, Bell, ScrollText, CheckCircle2 } from "lucide-react";
import { getRealmInfo } from "../utils/gameData";
import { getUnclaimedMilestones } from "../utils/freeTalentsSystem";
import { parseTitleComponents } from "../utils/titleUtils";
import { playerLevelManager } from "../models/PlayerLevelManager";
import { useUiSettings } from "../utils/uiSettings";
import { Modal } from "./ui/Modal";
import { TermTooltip } from "./ui/TermTooltip";

export interface CultivationRealmDef {
  id: string;
  name: string;
  levelRange: string;
  minLevel: number;
  maxLevel: number;
  icon: string;
  desc: string;
  perks: string;
  color: string;
  textColor: string;
  badgeBorder: string;
}

export const CULTIVATION_REALMS: CultivationRealmDef[] = [
  {
    id: "luyen_the",
    name: "Luyện Thể Kỳ",
    levelRange: "Cấp 0 (Phàm Nhân)",
    minLevel: 0,
    maxLevel: 0,
    icon: "🧘‍♂️",
    desc: "Căn bản phàm trần, tôi luyện gân cốt huyết khí, chuẩn bị dẫn khí nhập thể.",
    perks: "Mở đầu hành trình tu đạo.",
    color: "from-stone-700 to-stone-500",
    textColor: "text-stone-300",
    badgeBorder: "border-stone-500/50",
  },
  {
    id: "luyen_khi",
    name: "Luyện Khí Kỳ",
    levelRange: "Cấp 1 - 10 (Tầng 1 - 10)",
    minLevel: 1,
    maxLevel: 10,
    icon: "🌱",
    desc: "Dẫn linh khí thiên địa nhập vào kinh mạch đan điền, thức tỉnh linh căn ngũ hành.",
    perks: "+5 Điểm thuộc tính/cấp, mở khóa Kỹ năng Ngũ Hành Cơ Bản.",
    color: "from-emerald-700 to-teal-500",
    textColor: "text-emerald-300",
    badgeBorder: "border-emerald-500/50",
  },
  {
    id: "truc_co",
    name: "Trúc Cơ Kỳ",
    levelRange: "Cấp 11 - 20 (Tầng 1 - 10)",
    minLevel: 11,
    maxLevel: 20,
    icon: "🏛️",
    desc: "Đúc thành Đạo Đài vạn trượng, chân nguyên hóa dịch lỏng dồi dào, thọ nguyên 200 năm.",
    perks: "Mở khóa Linh Thú Chiến Sủng, Khí Huyết & Chân Nguyên tăng mạnh.",
    color: "from-sky-700 to-blue-500",
    textColor: "text-sky-300",
    badgeBorder: "border-sky-500/50",
  },
  {
    id: "kim_dan",
    name: "Kim Đan Kỳ",
    levelRange: "Cấp 21 - 30 (Tầng 1 - 10)",
    minLevel: 21,
    maxLevel: 30,
    icon: "✨",
    desc: "Ngưng kết Bất Hoại Kim Đan, đan hỏa rực cháy, thọ nguyên 500 năm ngạo thị quần hùng.",
    perks: "Mở khóa Thần Thông Chủ Động & Luyện Khí Tẩy Tủy cao cấp.",
    color: "from-amber-600 to-yellow-400",
    textColor: "text-amber-300",
    badgeBorder: "border-amber-400/60",
  },
  {
    id: "nguyen_anh",
    name: "Nguyên Anh Kỳ",
    levelRange: "Cấp 31 - 40 (Tầng 1 - 10)",
    minLevel: 31,
    maxLevel: 40,
    icon: "🔮",
    desc: "Phá đan hóa Nguyên Anh, thần thông tự sinh, di sơn đảo hải, thọ nguyên ngàn năm.",
    perks: "Thần thức khuếch đại, mở khóa Tiên Duyên Kỳ Ngộ cao cấp.",
    color: "from-purple-700 to-indigo-500",
    textColor: "text-purple-300",
    badgeBorder: "border-purple-400/50",
  },
  {
    id: "hoa_than",
    name: "Hóa Thần Kỳ",
    levelRange: "Cấp 41 - 50 (Tầng 1 - 10)",
    minLevel: 41,
    maxLevel: 50,
    icon: "🔥",
    desc: "Thần thức bao trùm vạn dặm, nguyên thần xuất khiếu du ngoạn cửu thiên thập địa.",
    perks: "Sát thương bùng nổ, mở khóa Bí Kíp Công Pháp Tông Môn Đỉnh Phong.",
    color: "from-rose-700 to-orange-500",
    textColor: "text-rose-300",
    badgeBorder: "border-rose-400/50",
  },
  {
    id: "luyen_hu",
    name: "Luyện Hư Kỳ",
    levelRange: "Cấp 51 - 60 (Tầng 1 - 10)",
    minLevel: 51,
    maxLevel: 60,
    icon: "🌌",
    desc: "Phản phác quy chân, chưởng khống pháp tắc không gian, hòa nhập thiên địa chi lực.",
    perks: "Kháng sát thương nguyên tố toàn diện, tăng tỷ lệ bạo kích cực hạn.",
    color: "from-cyan-700 to-teal-400",
    textColor: "text-cyan-300",
    badgeBorder: "border-cyan-400/50",
  },
  {
    id: "hop_the",
    name: "Hợp Thể Kỳ",
    levelRange: "Cấp 61 - 70 (Tầng 1 - 10)",
    minLevel: 61,
    maxLevel: 70,
    icon: "⚡",
    desc: "Nhục thân cùng Nguyên Anh dung hợp nhất thể viên mãn, thân hóa hư vô bất tử bất diệt.",
    perks: "Tăng mạnh toàn bộ thuộc tính cơ bản và công lực chiêu thức.",
    color: "from-violet-700 to-fuchsia-500",
    textColor: "text-violet-300",
    badgeBorder: "border-violet-400/50",
  },
  {
    id: "dai_thua",
    name: "Đại Thừa Kỳ",
    levelRange: "Cấp 71 - 80 (Tầng 1 - 10)",
    minLevel: 71,
    maxLevel: 80,
    icon: "👑",
    desc: "Đỉnh phong nhân giới, chuẩn bị tinh thần nghênh đón Cửu Trọng Thiên Kiếp.",
    perks: "Đạt cực hạn uy lực trang bị Huyền Thoại và Đan Dược Thượng Phẩm.",
    color: "from-amber-500 to-orange-600",
    textColor: "text-amber-200",
    badgeBorder: "border-amber-400/60",
  },
  {
    id: "do_kiep",
    name: "Độ Kiếp / Phi Thăng",
    levelRange: "Cấp 81 - 200 (Chân Tiên)",
    minLevel: 81,
    maxLevel: 200,
    icon: "☀️",
    desc: "Vượt qua Lôi Kiếp tẩy lễ, vũ hóa phi thăng Tiên Giới, thành tựu Tiên Nhân trường sinh!",
    perks: "Mở khóa Chuyển Sinh, nhận +10 Tất Cả Thuộc Tính Vĩnh Viễn.",
    color: "from-yellow-400 via-amber-500 to-red-600",
    textColor: "text-yellow-200",
    badgeBorder: "border-yellow-300/80",
  },
];

interface HeaderStatusPanelProps {
  playerStats: PlayerStats;
  equippedItems?: Item[];
  selectedLinhCan?: LinhCanConfig | null;
  elementColorName: string;
  breakthroughPillCount?: number;
  onOpenBreakthroughModal: () => void;
  isDailyRewardAvailable: boolean;
  onOpenDailyLoginModal: () => void;
  onOpenFreeTalentsModal?: () => void;
  onOpenStory?: () => void;
  onOpenToastHistory?: () => void;
  toastLogCount?: number;
}

const ELEMENT_SYMBOLS: Record<string, { symbol: string; gradient: string; text: string }> = {
  KIM: { symbol: "⚔️", gradient: "from-amber-500 to-yellow-400", text: "text-amber-300" },
  MOC: { symbol: "🍃", gradient: "from-emerald-500 to-teal-400", text: "text-emerald-300" },
  THUY: { symbol: "💧", gradient: "from-cyan-500 to-blue-400", text: "text-cyan-300" },
  HOA: { symbol: "🔥", gradient: "from-rose-500 to-orange-400", text: "text-rose-300" },
  THO: { symbol: "⛰️", gradient: "from-amber-700 to-yellow-600", text: "text-amber-300" },
};

export default function HeaderStatusPanel({
  playerStats,
  selectedLinhCan,
  breakthroughPillCount,
  onOpenBreakthroughModal,
  isDailyRewardAvailable,
  onOpenDailyLoginModal,
  onOpenFreeTalentsModal,
  onOpenStory,
  onOpenToastHistory,
  toastLogCount = 0,
}: HeaderStatusPanelProps) {
  const [uiSettings] = useUiSettings();
  const [, setLevelManagerTick] = useState<number>(0);
  const [showRealmRoadmapModal, setShowRealmRoadmapModal] = useState<boolean>(false);
  const [isExpPulsing, setIsExpPulsing] = useState<boolean>(false);
  const prevExpRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const unsub = playerLevelManager.subscribe(() => setLevelManagerTick((t) => t + 1));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (prevExpRef.current !== undefined && prevExpRef.current !== playerStats.exp) {
      setIsExpPulsing(true);
      const t = window.setTimeout(() => setIsExpPulsing(false), 600);
      prevExpRef.current = playerStats.exp;
      return () => window.clearTimeout(t);
    }
    prevExpRef.current = playerStats.exp;
  }, [playerStats.exp]);

  if (!uiSettings.showCombatHud) {
    return null;
  }

  const hpPercent = Math.max(0, Math.min(100, Math.round((playerStats.hp / (playerStats.maxHp || 1)) * 100)));
  const mpPercent = Math.max(0, Math.min(100, Math.round((playerStats.mp / (playerStats.maxMp || 1)) * 100)));
  const expPercent = Math.max(0, Math.min(100, Math.round((playerStats.exp / (playerStats.maxExp || 1)) * 100)));
  const elemKey = (selectedLinhCan?.element || playerStats.element || "KIM") as keyof typeof ELEMENT_SYMBOLS;
  const elemTheme = ELEMENT_SYMBOLS[elemKey] || ELEMENT_SYMBOLS.KIM;
  const titleComponents = parseTitleComponents(playerStats.title, playerStats.level);
  const unclaimedTalents = getUnclaimedMilestones(playerStats.level, playerStats.selectedTalents);
  const hasUnclaimedTalents = unclaimedTalents.length > 0;
  const canBreakthrough = playerStats.exp >= playerStats.maxExp;

  return (
    <header className="w-full bg-slate-950/92 backdrop-blur-xl border-b border-slate-800/90 relative z-30 px-2.5 sm:px-4 py-2">
      <div className="max-w-7xl mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5">
        {/* Identity & Currency */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-full bg-slate-900 border border-amber-400/50 flex items-center justify-center text-base shrink-0">
            {elemTheme.symbol}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-body font-serif font-bold text-amber-200 truncate max-w-[130px] sm:max-w-[180px]">
                {playerStats.name || "Tu Sĩ"}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/40 text-amber-300 text-caption font-mono font-bold tabular-nums whitespace-nowrap">
                Lv.{playerStats.level} · {titleComponents.realmPrefix}
              </span>
              <TermTooltip termId="linh_can" />
            </div>
            <div className="flex items-center gap-2 text-caption text-slate-300 font-mono tabular-nums mt-0.5">
              <span className="flex items-center gap-1 text-amber-300 font-bold">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                {playerStats.gold.toLocaleString("vi-VN")}
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-cyan-300">Đá: {playerStats.stones}</span>
            </div>
          </div>
        </div>

        {/* Vital Bars: HP, MP, EXP */}
        <div className="flex-1 min-w-[240px] max-w-2xl grid grid-cols-3 gap-2 sm:gap-3 items-center">
          {/* HP */}
          <div className="min-w-0">
            <div className="flex items-center justify-between text-caption font-mono tabular-nums mb-0.5">
              <span className="flex items-center gap-1 text-rose-300 font-bold">
                <Heart className="w-3 h-3 text-rose-400 fill-rose-400 shrink-0" />
                <span className="hidden sm:inline">HP</span>
              </span>
              <span className={hpPercent < 30 ? "text-rose-300 font-bold" : "text-slate-200"}>
                {playerStats.hp}/{playerStats.maxHp}
              </span>
            </div>
            <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-rose-500/30">
              <div
                className="h-full bg-gradient-to-r from-rose-600 to-red-400 transition-all duration-300"
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>

          {/* MP */}
          <div className="min-w-0">
            <div className="flex items-center justify-between text-caption font-mono tabular-nums mb-0.5">
              <span className="flex items-center gap-1 text-sky-300 font-bold">
                <Zap className="w-3 h-3 text-sky-400 fill-sky-400 shrink-0" />
                <span className="hidden sm:inline">MP</span>
              </span>
              <span className="text-slate-200">
                {playerStats.mp}/{playerStats.maxMp}
              </span>
            </div>
            <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-sky-500/30">
              <div
                className="h-full bg-gradient-to-r from-sky-600 to-cyan-400 transition-all duration-300"
                style={{ width: `${mpPercent}%` }}
              />
            </div>
          </div>

          {/* EXP */}
          <div className="min-w-0">
            <div className="flex items-center justify-between text-caption font-mono tabular-nums mb-0.5">
              <span className="flex items-center gap-1 text-amber-300 font-bold">
                <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="hidden sm:inline">Tu Vi</span>
              </span>
              <span className={isExpPulsing ? "text-amber-200 font-bold" : "text-slate-200"}>
                {expPercent}%
              </span>
            </div>
            <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-amber-500/30">
              <div
                className={`h-full bg-gradient-to-r ${elemTheme.gradient} transition-all duration-300`}
                style={{ width: `${expPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Compact Action Triggers */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto lg:ml-0">
          {canBreakthrough && (
            <button
              type="button"
              onClick={onOpenBreakthroughModal}
              className="px-3 py-1.5 min-h-[40px] rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-serif font-black text-caption uppercase tracking-wide shadow-lg shadow-amber-500/30 cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Đột Phá</span>
            </button>
          )}

          {isDailyRewardAvailable && (
            <button
              type="button"
              onClick={onOpenDailyLoginModal}
              aria-label="Mở quà điểm danh hằng ngày"
              className="px-2.5 py-1.5 min-h-[40px] rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-caption font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <span>🎁</span>
              <span className="hidden sm:inline">Điểm Danh</span>
            </button>
          )}

          {playerStats.level >= 5 && hasUnclaimedTalents && onOpenFreeTalentsModal && (
            <button
              type="button"
              onClick={onOpenFreeTalentsModal}
              aria-label="Chọn Thiên Phú Tự Tại mới"
              className="px-2.5 py-1.5 min-h-[40px] rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-caption font-bold cursor-pointer whitespace-nowrap"
            >
              Thiên Phú
            </button>
          )}

          {onOpenStory && (
            <button
              type="button"
              onClick={onOpenStory}
              aria-label="Mở cốt truyện Chương I"
              title="Cốt Truyện Chương I"
              className="px-2.5 py-1.5 min-h-[40px] rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 text-caption font-bold transition cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <span>📖</span>
              <span className="hidden md:inline">Cốt Truyện</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowRealmRoadmapModal(true)}
            aria-label="Xem lộ trình cảnh giới tu tiên"
            title="Lộ trình Cảnh Giới"
            className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 transition cursor-pointer"
          >
            <ScrollText className="w-4 h-4" />
          </button>

          {onOpenToastHistory && (
            <button
              type="button"
              onClick={onOpenToastHistory}
              aria-label="Mở nhật ký thông báo"
              title="Nhật ký thông báo"
              className="relative inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {toastLogCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-amber-500 text-slate-950 text-caption font-mono font-black flex items-center justify-center leading-none">
                  {toastLogCount > 9 ? "9+" : toastLogCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Realm Roadmap Modal */}
      <Modal
        isOpen={showRealmRoadmapModal}
        onClose={() => setShowRealmRoadmapModal(false)}
        size="3xl"
        title={
          <span className="flex items-center gap-2 text-amber-300 font-serif">
            <span>🌌</span>
            <span>Lộ Trình Cảnh Giới Tu Tiên</span>
            <TermTooltip termId="canh_gioi" />
          </span>
        }
      >
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/30">
              <div className="text-caption text-slate-400">Cảnh Giới Hiện Tại</div>
              <div className="text-body font-serif font-bold text-amber-300 mt-0.5">
                {getRealmInfo(playerStats.level).fullName}
              </div>
              <div className="text-caption text-slate-400 font-mono">Cấp {playerStats.level}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/30">
              <div className="text-caption text-slate-400">Linh Khí (EXP)</div>
              <div className="text-body font-mono font-bold text-amber-200 mt-0.5 tabular-nums">
                {playerStats.exp} / {playerStats.maxExp} ({expPercent}%)
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30">
              <div className="text-caption text-slate-400">Phá Cảnh Đan</div>
              <div className="text-body font-serif font-bold text-emerald-300 mt-0.5">
                {breakthroughPillCount ?? 0} Viên
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {CULTIVATION_REALMS.map((realm) => {
              const isCurrent =
                playerStats.level >= realm.minLevel &&
                (realm.maxLevel === 0 ? playerStats.level === 0 : playerStats.level <= realm.maxLevel);
              const isPassed = realm.maxLevel > 0 && playerStats.level > realm.maxLevel;

              return (
                <div
                  key={realm.id}
                  className={`p-3 rounded-xl border flex items-start gap-3 ${
                    isCurrent
                      ? "bg-amber-950/40 border-amber-400"
                      : isPassed
                      ? "bg-slate-950/80 border-slate-800"
                      : "bg-slate-950/40 border-slate-900 opacity-70"
                  }`}
                >
                  <div className="text-2xl shrink-0">{realm.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-body font-serif font-bold text-amber-200">{realm.name}</span>
                      <span className="text-caption font-mono text-slate-400">{realm.levelRange}</span>
                    </div>
                    <p className="text-caption text-slate-300 mt-1">{realm.desc}</p>
                    <p className="text-caption text-emerald-300 mt-1">Đặc quyền: {realm.perks}</p>
                  </div>
                  {isPassed && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            {canBreakthrough && (
              <button
                type="button"
                onClick={() => {
                  setShowRealmRoadmapModal(false);
                  onOpenBreakthroughModal();
                }}
                className="px-4 py-2 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-body cursor-pointer"
              >
                Tiến Hành Đột Phá
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowRealmRoadmapModal(false)}
              className="px-4 py-2 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-body font-semibold cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      </Modal>
    </header>
  );
}

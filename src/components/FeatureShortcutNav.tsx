import React, { useState } from "react";
import {
  Castle,
  Globe,
  Swords,
  Sparkles,
  User,
  Compass,
  Zap,
  Briefcase,
  Hammer,
  RefreshCw,
  BookOpen,
  Users,
  PawPrint,
  FlaskConical,
  Soup,
  Fish,
  Trophy,
  Crown,
  Layers,
  Grid,
  ChevronRight,
  Award,
  Skull,
  Landmark,
  Target,
  HardDrive,
  Sprout
} from "lucide-react";
import { soundEffects } from "../utils/SoundEffects";

interface FeatureShortcutNavProps {
  gameState: string;
  activeNavTab: string;
  setGameState: (state: string) => void;
  setActiveNavTab: (tab: string) => void;
  onOpenAllFeaturesModal?: () => void;
  onOpenFreeTalentsModal?: () => void;
  onOpenBackupModal?: () => void;
}

export type FeatureCategory = "ALL" | "WORLD" | "CULTIVATION" | "FORGE" | "MARTIAL" | "PROFESSION";

export interface ShortcutItem {
  id: string;
  name: string;
  shortDesc: string;
  category: "WORLD" | "CULTIVATION" | "FORGE" | "MARTIAL" | "PROFESSION";
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  activeColor: string;
  type: "GAME_STATE" | "NAV_TAB";
  targetState?: string;
  targetTab?: string;
  badge?: string;
}

export const SHORTCUT_ITEMS: ShortcutItem[] = [
  // WORLD
  {
    id: "leaderboard",
    name: "Bảng Xếp Hạng",
    shortDesc: "Phong Vân Thiên Kiêu",
    category: "WORLD",
    icon: Crown,
    iconBg: "bg-amber-500/20 border-amber-400/50",
    iconColor: "text-amber-300",
    activeColor: "from-amber-500 via-yellow-400 to-amber-600 text-slate-950 border-yellow-200 shadow-amber-500/30",
    type: "NAV_TAB",
    targetTab: "LEADERBOARD",
    badge: "HOT",
  },
  {
    id: "quests",
    name: "Nhiệm Vụ",
    shortDesc: "Thử thách tu tiên",
    category: "WORLD",
    icon: BookOpen,
    iconBg: "bg-emerald-500/15 border-emerald-500/30",
    iconColor: "text-emerald-400",
    activeColor: "from-emerald-500 to-teal-600 text-slate-950 border-emerald-400 shadow-emerald-500/20",
    type: "NAV_TAB",
    targetTab: "QUESTS",
    badge: "Mới",
  },
  {
    id: "achievements",
    name: "Thành Tựu",
    shortDesc: "Danh hiệu & Milestone",
    category: "WORLD",
    icon: Trophy,
    iconBg: "bg-amber-500/15 border-amber-500/30",
    iconColor: "text-amber-300",
    activeColor: "from-amber-500 to-yellow-500 text-slate-950 border-amber-300 shadow-amber-500/20",
    type: "NAV_TAB",
    targetTab: "ACHIEVEMENTS",
    badge: "HOT",
  },
  {
    id: "monphai",
    name: "Môn Phái",
    shortDesc: "Tôn môn sư phụ",
    category: "WORLD",
    icon: Castle,
    iconBg: "bg-amber-500/15 border-amber-500/30",
    iconColor: "text-amber-400",
    activeColor: "from-amber-500 to-yellow-600 text-slate-950 border-amber-400 shadow-amber-500/20",
    type: "GAME_STATE",
    targetState: "MONPHAI",
  },
  {
    id: "world_map",
    name: "Thế Giới",
    shortDesc: "Bản đồ đại lục",
    category: "WORLD",
    icon: Globe,
    iconBg: "bg-cyan-500/15 border-cyan-500/30",
    iconColor: "text-cyan-400",
    activeColor: "from-cyan-500 to-blue-600 text-slate-950 border-cyan-400 shadow-cyan-500/20",
    type: "GAME_STATE",
    targetState: "WORLD_MAP",
  },
  {
    id: "forest",
    name: "Hắc Phong Lâm",
    shortDesc: "Dã ngoại trảm quái",
    category: "WORLD",
    icon: Skull,
    iconBg: "bg-rose-500/15 border-rose-500/30",
    iconColor: "text-rose-400",
    activeColor: "from-rose-500 to-red-600 text-slate-950 border-rose-400 shadow-rose-500/20",
    type: "GAME_STATE",
    targetState: "FOREST",
  },
  {
    id: "boss_rush",
    name: "Khiêu Chiến Boss",
    shortDesc: "Thách đấu Yêu Vương",
    category: "WORLD",
    icon: Swords,
    iconBg: "bg-red-500/20 border-red-400/50",
    iconColor: "text-red-400",
    activeColor: "from-red-600 to-amber-600 text-slate-950 border-red-300 shadow-red-500/30",
    type: "GAME_STATE",
    targetState: "BOSS_RUSH",
    badge: "BOSS",
  },
  {
    id: "dungeon",
    name: "Bí Cảnh Phó Bản",
    shortDesc: "Ngũ Hành Mê Cung 5 Tầng",
    category: "WORLD",
    icon: Compass,
    iconBg: "bg-purple-500/20 border-purple-400/40",
    iconColor: "text-purple-300",
    activeColor: "from-purple-600 to-indigo-600 text-slate-950 border-purple-300 shadow-purple-500/20",
    type: "GAME_STATE",
    targetState: "DUNGEON",
    badge: "5 TẦNG",
  },
  {
    id: "city",
    name: "Lâm An Thành",
    shortDesc: "Phố xá giao thương",
    category: "WORLD",
    icon: Landmark,
    iconBg: "bg-teal-500/15 border-teal-500/30",
    iconColor: "text-teal-300",
    activeColor: "from-teal-500 to-emerald-600 text-slate-950 border-teal-400 shadow-teal-500/20",
    type: "GAME_STATE",
    targetState: "CITY",
  },
  {
    id: "expeditions",
    name: "Thám Hiểm Bí Cảnh",
    shortDesc: "Du ngoạn sơn hà Offline",
    category: "WORLD",
    icon: Compass,
    iconBg: "bg-purple-500/20 border-purple-400/40",
    iconColor: "text-purple-300",
    activeColor: "from-purple-600 to-indigo-600 text-slate-950 border-purple-300 shadow-purple-500/20",
    type: "NAV_TAB",
    targetTab: "EXPEDITIONS",
    badge: "OFFLINE",
  },

  // CULTIVATION
  {
    id: "combat",
    name: "Chiến Đấu",
    shortDesc: "Trảm yêu trừ ma",
    category: "CULTIVATION",
    icon: Swords,
    iconBg: "bg-rose-500/15 border-rose-500/30",
    iconColor: "text-rose-400",
    activeColor: "from-rose-500 to-red-600 text-slate-950 border-rose-400 shadow-rose-500/20",
    type: "NAV_TAB",
    targetTab: "COMBAT",
  },
  {
    id: "tower_spire",
    name: "Thông Thiên Tháp",
    shortDesc: "Leo tháp vô tận & Đạo Ấn",
    category: "WORLD",
    icon: Trophy,
    iconBg: "bg-indigo-500/20 border-indigo-400/50",
    iconColor: "text-indigo-300",
    activeColor: "from-indigo-500 to-amber-500 text-slate-950 border-indigo-300 shadow-indigo-500/30",
    type: "NAV_TAB",
    targetTab: "TOWER",
    badge: "MỚI",
  },
  {
    id: "arena_pvp",
    name: "Lôi Đài Đấu Trường",
    shortDesc: "Khiêu chiến & Rương ngày",
    category: "WORLD",
    icon: Swords,
    iconBg: "bg-rose-500/20 border-rose-400/50",
    iconColor: "text-rose-300",
    activeColor: "from-rose-500 to-amber-500 text-slate-950 border-rose-300 shadow-rose-500/30",
    type: "NAV_TAB",
    targetTab: "ARENA",
    badge: "PVP",
  },
  {
    id: "meditation",
    name: "Thiền Định",
    shortDesc: "Luyện khí ngộ đạo",
    category: "CULTIVATION",
    icon: Sparkles,
    iconBg: "bg-amber-500/15 border-amber-500/30",
    iconColor: "text-amber-300",
    activeColor: "from-amber-500 to-yellow-500 text-slate-950 border-amber-300 shadow-amber-500/20",
    type: "NAV_TAB",
    targetTab: "MEDITATION",
  },
  {
    id: "bang_c_attributes",
    name: "Bảng C Thuộc Tính",
    shortDesc: "4 Nhóm Chỉ Số VLTK",
    category: "CULTIVATION",
    icon: Award,
    iconBg: "bg-emerald-500/15 border-emerald-500/30",
    iconColor: "text-emerald-300",
    activeColor: "from-emerald-500 to-teal-600 text-slate-950 border-emerald-300 shadow-emerald-500/20",
    type: "NAV_TAB",
    targetTab: "CHAR_STATS",
    badge: "BẢNG C",
  },
  {
    id: "dandien",
    name: "Đan Điền",
    shortDesc: "Khai mở đan điền",
    category: "CULTIVATION",
    icon: Compass,
    iconBg: "bg-sky-500/15 border-sky-500/30",
    iconColor: "text-sky-400",
    activeColor: "from-sky-500 to-blue-600 text-slate-950 border-sky-400 shadow-sky-500/20",
    type: "NAV_TAB",
    targetTab: "DANDIEN",
  },
  {
    id: "meridian",
    name: "Kinh Mạch",
    shortDesc: "Đả thông mạch máu",
    category: "CULTIVATION",
    icon: Zap,
    iconBg: "bg-purple-500/15 border-purple-500/30",
    iconColor: "text-purple-400",
    activeColor: "from-purple-500 to-indigo-600 text-slate-950 border-purple-400 shadow-purple-500/20",
    type: "NAV_TAB",
    targetTab: "MERIDIAN",
  },
  {
    id: "free_talents",
    name: "Thiên Phú Tự Tại",
    shortDesc: "Bị động cột mốc Lv 5, 10, 15",
    category: "CULTIVATION",
    icon: Sparkles,
    iconBg: "bg-amber-500/15 border-amber-500/30",
    iconColor: "text-amber-400",
    activeColor: "from-amber-500 to-yellow-500 text-slate-950 border-amber-300 shadow-amber-500/20",
    type: "NAV_TAB",
    targetTab: "FREE_TALENTS",
    badge: "Mới",
  },
  {
    id: "practice_dummy",
    name: "Mộc Nhân Thí Luyện",
    shortDesc: "Đo lường DPS thực tế",
    category: "CULTIVATION",
    icon: Target,
    iconBg: "bg-amber-500/20 border-amber-400/40",
    iconColor: "text-amber-300",
    activeColor: "from-amber-600 to-yellow-600 text-slate-950 border-amber-300 shadow-amber-500/20",
    type: "GAME_STATE",
    targetState: "PRACTICE_DUMMY",
    badge: "DPS",
  },

  // FORGE
  {
    id: "inventory",
    name: "Trang Bị & Túi Đồ",
    shortDesc: "15 Ô Trang Bị & Hành trang 36 ô",
    category: "FORGE",
    icon: Briefcase,
    iconBg: "bg-amber-500/15 border-amber-500/30",
    iconColor: "text-amber-300",
    activeColor: "from-amber-500 to-orange-500 text-slate-950 border-amber-400 shadow-amber-500/20",
    type: "NAV_TAB",
    targetTab: "INVENTORY",
    badge: "15 Ô",
  },
  {
    id: "crafting",
    name: "Chế Tạo Trang Bị",
    shortDesc: "Lò rèn Thần Binh Các",
    category: "FORGE",
    icon: Hammer,
    iconBg: "bg-yellow-500/15 border-yellow-500/30",
    iconColor: "text-yellow-400",
    activeColor: "from-yellow-500 to-amber-600 text-slate-950 border-yellow-400 shadow-yellow-500/20",
    type: "GAME_STATE",
    targetState: "CRAFTING",
  },
  {
    id: "enhance",
    name: "Cường Hóa",
    shortDesc: "Đúc lò rèn +12",
    category: "FORGE",
    icon: Hammer,
    iconBg: "bg-orange-500/15 border-orange-500/30",
    iconColor: "text-orange-400",
    activeColor: "from-orange-500 to-amber-600 text-slate-950 border-orange-400 shadow-orange-500/20",
    type: "NAV_TAB",
    targetTab: "ENHANCE",
    badge: "+12",
  },
  {
    id: "reforge",
    name: "Tẩy Luyện",
    shortDesc: "Tẩy dòng ngũ hành",
    category: "FORGE",
    icon: RefreshCw,
    iconBg: "bg-cyan-500/15 border-cyan-500/30",
    iconColor: "text-cyan-400",
    activeColor: "from-cyan-500 to-teal-600 text-slate-950 border-cyan-400 shadow-cyan-500/20",
    type: "NAV_TAB",
    targetTab: "REFORGE",
  },

  // MARTIAL
  {
    id: "library",
    name: "Võ Học",
    shortDesc: "Thư viện bí tịch",
    category: "MARTIAL",
    icon: BookOpen,
    iconBg: "bg-purple-500/15 border-purple-500/30",
    iconColor: "text-purple-300",
    activeColor: "from-purple-500 to-pink-600 text-slate-950 border-purple-400 shadow-purple-500/20",
    type: "NAV_TAB",
    targetTab: "LIBRARY",
  },
  {
    id: "vkqt",
    name: "Vạn Kiếm Quy Tông",
    shortDesc: "Bí tịch Ultimate Lv 100",
    category: "MARTIAL",
    icon: Swords,
    iconBg: "bg-orange-500/20 border-amber-400/50",
    iconColor: "text-amber-300",
    activeColor: "from-amber-500 via-orange-500 to-rose-600 text-slate-950 border-amber-300 shadow-amber-500/30",
    type: "NAV_TAB",
    targetTab: "VKQT",
    badge: "ULTIMATE",
  },
  {
    id: "companions",
    name: "Đồng Đội",
    shortDesc: "Hiệp khách hỗ trợ",
    category: "MARTIAL",
    icon: Users,
    iconBg: "bg-emerald-500/15 border-emerald-500/30",
    iconColor: "text-emerald-400",
    activeColor: "from-emerald-500 to-green-600 text-slate-950 border-emerald-400 shadow-emerald-500/20",
    type: "NAV_TAB",
    targetTab: "COMPANIONS",
  },
  {
    id: "pets",
    name: "Linh Thú",
    shortDesc: "Thú cưỡi & sủng vật",
    category: "MARTIAL",
    icon: PawPrint,
    iconBg: "bg-amber-500/15 border-amber-500/30",
    iconColor: "text-amber-400",
    activeColor: "from-amber-500 to-yellow-600 text-slate-950 border-amber-400 shadow-amber-500/20",
    type: "NAV_TAB",
    targetTab: "PETS",
  },

  // PROFESSION
  {
    id: "spirit_garden",
    name: "Dược Điền Thần Nông",
    shortDesc: "Trồng thảo dược Offline",
    category: "PROFESSION",
    icon: Sprout,
    iconBg: "bg-emerald-500/15 border-emerald-500/30",
    iconColor: "text-emerald-400",
    activeColor: "from-emerald-500 to-teal-600 text-slate-950 border-emerald-400 shadow-emerald-500/20",
    type: "NAV_TAB",
    targetTab: "GARDEN",
    badge: "OFFLINE",
  },
  {
    id: "alchemy",
    name: "Luyện Đan",
    shortDesc: "Lò luyện tiên đan",
    category: "PROFESSION",
    icon: FlaskConical,
    iconBg: "bg-indigo-500/15 border-indigo-500/30",
    iconColor: "text-indigo-400",
    activeColor: "from-indigo-500 to-purple-600 text-slate-950 border-indigo-400 shadow-indigo-500/20",
    type: "NAV_TAB",
    targetTab: "ALCHEMY",
  },
  {
    id: "cooking",
    name: "Nấu Ăn",
    shortDesc: "Linh thực bồi bổ",
    category: "PROFESSION",
    icon: Soup,
    iconBg: "bg-yellow-500/15 border-yellow-500/30",
    iconColor: "text-yellow-400",
    activeColor: "from-yellow-500 to-amber-600 text-slate-950 border-yellow-400 shadow-yellow-500/20",
    type: "NAV_TAB",
    targetTab: "COOKING",
  },
  {
    id: "fishing",
    name: "Câu Cá",
    shortDesc: "Thư giãn sông suối",
    category: "PROFESSION",
    icon: Fish,
    iconBg: "bg-sky-500/15 border-sky-500/30",
    iconColor: "text-sky-400",
    activeColor: "from-sky-500 to-cyan-600 text-slate-950 border-sky-400 shadow-sky-500/20",
    type: "NAV_TAB",
    targetTab: "FISHING",
  },
  {
    id: "chess",
    name: "Cờ Tướng",
    shortDesc: "Đấu trí thiền kỳ",
    category: "PROFESSION",
    icon: Trophy,
    iconBg: "bg-rose-500/15 border-rose-500/30",
    iconColor: "text-rose-400",
    activeColor: "from-rose-500 to-pink-600 text-slate-950 border-rose-400 shadow-rose-500/20",
    type: "NAV_TAB",
    targetTab: "CHESS",
  },
];

const CATEGORIES: { key: FeatureCategory; name: string; icon: string }[] = [
  { key: "ALL", name: "Tất Cả", icon: "✨" },
  { key: "WORLD", name: "Thế Giới", icon: "🗺️" },
  { key: "CULTIVATION", name: "Tu Luyện", icon: "☯️" },
  { key: "FORGE", name: "Rèn & Đồ", icon: "⚒️" },
  { key: "MARTIAL", name: "Võ & Sủng", icon: "📚" },
  { key: "PROFESSION", name: "Bách Nghệ", icon: "🔮" },
];

export default function FeatureShortcutNav({
  gameState,
  activeNavTab,
  setGameState,
  setActiveNavTab,
  onOpenAllFeaturesModal,
  onOpenFreeTalentsModal,
  onOpenBackupModal,
}: FeatureShortcutNavProps) {
  const [selectedCategory, setSelectedCategory] = useState<FeatureCategory>("ALL");
  const [isCompactMode, setIsCompactMode] = useState<boolean>(false);

  const handleShortcutClick = (item: ShortcutItem) => {
    soundEffects.playClick();
    if (item.id === "free_talents") {
      if (onOpenFreeTalentsModal) {
        onOpenFreeTalentsModal();
      } else {
        setGameState("GAME_WORLD");
        setActiveNavTab("CHAR_STATS");
      }
      return;
    }
    if (item.type === "GAME_STATE" && item.targetState) {
      setGameState(item.targetState);
    } else if (item.type === "NAV_TAB" && item.targetTab) {
      setGameState("GAME_WORLD");
      setActiveNavTab(item.targetTab);
    }
  };

  const isItemActive = (item: ShortcutItem): boolean => {
    if (item.type === "GAME_STATE") {
      return gameState === item.targetState;
    }
    return gameState === "GAME_WORLD" && activeNavTab === item.targetTab;
  };

  const filteredItems = SHORTCUT_ITEMS.filter((item) =>
    selectedCategory === "ALL" ? true : item.category === selectedCategory
  );

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 md:p-4 backdrop-blur-md shadow-xl select-none space-y-3">
      {/* Category Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-serif font-bold text-amber-200 tracking-wide flex items-center gap-1.5">
              HỆ THỐNG PHÍM TẮT TÍNH NĂNG TU TIÊN
            </h3>
            <p className="text-caption text-slate-400 font-mono">
              Tổng hợp {SHORTCUT_ITEMS.length} phím tắt truy cập nhanh các sảnh game
            </p>
          </div>
        </div>

        {/* View mode toggle & Category Selector */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none max-w-full">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => {
                  setSelectedCategory(cat.key);
                  soundEffects.playClick();
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-serif font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                  selectedCategory === cat.key
                    ? "bg-amber-500/25 text-amber-300 border border-amber-500/50 shadow-sm shadow-amber-500/20"
                    : "bg-slate-950/60 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700"
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          {onOpenBackupModal && (
            <button
              onClick={() => {
                soundEffects.playClick();
                onOpenBackupModal();
              }}
              title="Sao Lưu & Khôi Phục Dữ Liệu Offline"
              className="px-2.5 py-1.5 rounded-lg bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-500/40 text-cyan-300 font-serif text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-1 shadow-sm"
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sao Lưu</span>
            </button>
          )}

          {onOpenAllFeaturesModal && (
            <button
              onClick={() => {
                soundEffects.playClick();
                onOpenAllFeaturesModal();
              }}
              title="Mở Bảng Tất Cả Phím Tắt Tính Năng"
              className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-serif text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-1 shadow-sm"
            >
              <span>⚡ Tất Cả</span>
            </button>
          )}

          <button
            onClick={() => setIsCompactMode(!isCompactMode)}
            title={isCompactMode ? "Chuyển sang Chế độ Thẻ Rộng" : "Chuyển sang Thanh Icon Thu Gọn"}
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-amber-300 transition cursor-pointer shrink-0"
          >
            <Grid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid of Shortcuts */}
      {isCompactMode ? (
        /* Compact Icon Bar Mode */
        <div className="flex flex-wrap gap-2 pt-1">
          {filteredItems.map((item, idx) => {
            const active = isItemActive(item);
            const IconComponent = item.icon;
            return (
              <button
                key={`fav_item_${item.id}_${idx}`}
                onClick={() => handleShortcutClick(item)}
                className={`group relative flex items-center gap-2 px-3 py-2 rounded-xl border font-serif text-xs font-bold transition cursor-pointer active:scale-95 ${
                  active
                    ? `bg-gradient-to-r ${item.activeColor} shadow-lg font-black`
                    : "bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-850"
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                    active ? "bg-slate-950/40 border-transparent text-slate-950" : `${item.iconBg} ${item.iconColor}`
                  }`}
                >
                  <IconComponent className="w-3.5 h-3.5" />
                </div>
                <span>{item.name}</span>
                {item.badge && (
                  <span className="text-caption font-mono px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 leading-none">
                    {item.badge}
                  </span>
                )}
                {active && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ml-0.5" />}
              </button>
            );
          })}
        </div>
      ) : (
        /* Full Grid Visual Mode */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6 gap-2 pt-1">
          {filteredItems.map((item, idx) => {
            const active = isItemActive(item);
            const IconComponent = item.icon;
            return (
              <button
                key={`cat_item_${item.id}_${idx}`}
                onClick={() => handleShortcutClick(item)}
                className={`group relative p-2.5 rounded-xl border flex flex-col justify-between items-start transition duration-200 cursor-pointer text-left active:scale-[0.98] ${
                  active
                    ? `bg-gradient-to-br ${item.activeColor} shadow-lg ring-1 ring-amber-400/50`
                    : "bg-slate-950/70 border-slate-800/80 hover:border-amber-500/40 hover:bg-slate-900/90"
                }`}
              >
                <div className="w-full flex items-center justify-between mb-2">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center border transition group-hover:scale-110 ${
                      active
                        ? "bg-slate-950/40 border-slate-900/40 text-slate-950"
                        : `${item.iconBg} ${item.iconColor}`
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>
                  {item.badge ? (
                    <span className="text-caption font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      {item.badge}
                    </span>
                  ) : active ? (
                    <span className="text-caption font-mono font-black px-1.5 py-0.5 rounded bg-slate-950/30 text-slate-950">
                      Đang mở
                    </span>
                  ) : null}
                </div>

                <div>
                  <h4
                    className={`text-xs font-serif font-bold leading-tight ${
                      active ? "text-slate-950" : "text-slate-200 group-hover:text-amber-300"
                    }`}
                  >
                    {item.name}
                  </h4>
                  <p
                    className={`text-caption font-mono leading-snug mt-0.5 ${
                      active ? "text-slate-900 font-medium" : "text-slate-500 group-hover:text-slate-400"
                    }`}
                  >
                    {item.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

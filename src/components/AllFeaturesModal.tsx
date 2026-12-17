import React, { useState } from "react";
import {
  X,
  Search,
  Sparkles,
  Castle,
  Globe,
  Swords,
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
  Layers,
  ChevronRight
} from "lucide-react";
import { SHORTCUT_ITEMS, ShortcutItem, FeatureCategory } from "./FeatureShortcutNav";
import { soundEffects } from "../utils/SoundEffects";

interface AllFeaturesModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: string;
  activeNavTab: string;
  setGameState: (state: string) => void;
  setActiveNavTab: (tab: string) => void;
  onOpenFreeTalentsModal?: () => void;
  onOpenBackupModal?: () => void;
}

const CATEGORIES: { key: FeatureCategory; name: string; icon: string }[] = [
  { key: "ALL", name: "Tất Cả", icon: "✨" },
  { key: "WORLD", name: "Thế Giới", icon: "🗺️" },
  { key: "CULTIVATION", name: "Tu Luyện", icon: "☯️" },
  { key: "FORGE", name: "Rèn & Đồ", icon: "⚒️" },
  { key: "MARTIAL", name: "Võ & Sủng", icon: "📚" },
  { key: "PROFESSION", name: "Bách Nghệ", icon: "🔮" },
];

export default function AllFeaturesModal({
  isOpen,
  onClose,
  gameState,
  activeNavTab,
  setGameState,
  setActiveNavTab,
  onOpenFreeTalentsModal,
  onOpenBackupModal,
}: AllFeaturesModalProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<FeatureCategory>("ALL");

  if (!isOpen) return null;

  const handleSelectFeature = (item: ShortcutItem) => {
    soundEffects.playClick();
    if (item.id === "free_talents" && onOpenFreeTalentsModal) {
      onOpenFreeTalentsModal();
      onClose();
      return;
    }
    if (item.type === "GAME_STATE" && item.targetState) {
      setGameState(item.targetState);
    } else if (item.type === "NAV_TAB" && item.targetTab) {
      setGameState("GAME_WORLD");
      setActiveNavTab(item.targetTab);
    }
    onClose();
  };

  const isItemActive = (item: ShortcutItem): boolean => {
    if (item.type === "GAME_STATE") {
      return gameState === item.targetState;
    }
    return gameState === "GAME_WORLD" && activeNavTab === item.targetTab;
  };

  const filteredItems = SHORTCUT_ITEMS.filter((item) => {
    const matchesCategory = selectedCategory === "ALL" || item.category === selectedCategory;
    const matchesQuery =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.shortDesc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-amber-200 flex items-center gap-2">
                DANH MỤC PHÍM TẮT TẤT CẢ TÍNH NĂNG
                <span className="text-[10px] font-mono font-normal bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full">
                  {SHORTCUT_ITEMS.length} Phím Tắt
                </span>
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Truy cập nhanh tức thì tới bất kỳ sảnh tu tiên hoặc nghề nghiệp nào
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenBackupModal && (
              <button
                onClick={() => {
                  soundEffects.playClick();
                  onClose();
                  onOpenBackupModal();
                }}
                className="px-3 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 font-serif font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <span>💾 Sao Lưu Offline</span>
              </button>
            )}
            <button
              onClick={() => {
                soundEffects.playClick();
                onClose();
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-3 bg-slate-900/90 border-b border-slate-800 flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Tìm phím tắt tính năng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none transition"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none w-full sm:w-auto">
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
                    : "bg-slate-950/60 text-slate-400 border border-slate-800 hover:text-slate-200"
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Shortcut Cards Grid */}
        <div className="p-4 overflow-y-auto max-h-[60vh] grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filteredItems.length > 0 ? (
            filteredItems.map((item, idx) => {
              const active = isItemActive(item);
              const IconComponent = item.icon;
              return (
                <button
                  key={`feat_${item.id}_${idx}`}
                  onClick={() => handleSelectFeature(item)}
                  className={`group p-3 rounded-xl border flex flex-col justify-between items-start transition duration-200 cursor-pointer text-left active:scale-[0.98] ${
                    active
                      ? `bg-gradient-to-br ${item.activeColor} shadow-lg ring-1 ring-amber-400/50`
                      : "bg-slate-950/80 border-slate-800 hover:border-amber-500/50 hover:bg-slate-900"
                  }`}
                >
                  <div className="w-full flex items-center justify-between mb-2">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center border transition group-hover:scale-110 ${
                        active
                          ? "bg-slate-950/40 border-slate-900/40 text-slate-950"
                          : `${item.iconBg} ${item.iconColor}`
                      }`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                    {item.badge ? (
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        {item.badge}
                      </span>
                    ) : active ? (
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-950/30 text-slate-950 border border-slate-950/30">
                        Đang mở
                      </span>
                    ) : null}
                  </div>

                  <div className="w-full">
                    <h4
                      className={`text-xs font-serif font-bold leading-tight flex items-center justify-between ${
                        active ? "text-slate-950 font-black" : "text-slate-200 group-hover:text-amber-300"
                      }`}
                    >
                      <span>{item.name}</span>
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 ${active ? "text-slate-950" : "text-slate-500"}`} />
                    </h4>
                    <p
                      className={`text-[10px] font-mono leading-snug mt-1 ${
                        active ? "text-slate-900 font-medium" : "text-slate-400"
                      }`}
                    >
                      {item.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="col-span-full py-12 text-center text-slate-500 font-serif">
              Không tìm thấy tính năng nào phù hợp với từ khóa "{searchQuery}"
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-950 p-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>Mẹo: Bạn có thể bấm nút "Danh Mục" trên thanh điều hướng mọi lúc</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-serif font-bold hover:bg-amber-400 transition cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

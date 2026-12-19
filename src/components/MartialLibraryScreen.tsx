import React, { useState } from "react";
import { martialLibraryManager, MartialArtSecret, LIBRARY_MILESTONES } from "../models/MartialLibrary";
import { BookOpen, Award, Sparkles, CheckCircle2, Lock, Filter, Swords, Clock } from "lucide-react";
import { ElementType, Rarity } from "../types";
import VanKiemQuyTongScreen from "./VanKiemQuyTongScreen";
import { EnlightenmentDaisPanel } from "./EnlightenmentDaisPanel";
import { martialEnlightenmentManager } from "../utils/MartialEnlightenmentManager";
import { Modal } from "./ui/Modal";

interface MartialLibraryScreenProps {
  onClose?: () => void;
  onAddMessage?: (msg: string) => void;
}

export default function MartialLibraryScreen({ onClose, onAddMessage }: MartialLibraryScreenProps) {
  const [activeTab, setActiveTab] = useState<"SECRETS" | "ENLIGHTENMENT">("SECRETS");
  const [secrets, setSecrets] = useState<MartialArtSecret[]>(martialLibraryManager.getSecrets());
  const [selectedElement, setSelectedElement] = useState<string>("ALL");
  const [selectedRarity, setSelectedRarity] = useState<string>("ALL");
  const [showVkqtScreen, setShowVkqtScreen] = useState<boolean>(false);

  const enlightenmentPoints = martialEnlightenmentManager.getState().enlightenmentPoints;

  const refreshData = () => {
    setSecrets([...martialLibraryManager.getSecrets()]);
  };

  const stats = martialLibraryManager.getCollectionStats();
  const milestoneBonus = martialLibraryManager.getActiveMilestoneBonus();

  const filteredSecrets = secrets.filter((s) => {
    if (selectedElement !== "ALL" && s.element !== selectedElement) return false;
    if (selectedRarity !== "ALL" && s.rarity !== selectedRarity) return false;
    return true;
  });

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-4 sm:p-6 shadow-2xl max-w-5xl mx-auto flex flex-col gap-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
            <BookOpen className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-amber-300 tracking-wide flex items-center gap-2">
              THƯ VIỆN VÕ HỌC TỤ BẢO
            </h2>
            <p className="text-xs text-slate-400">
              Sưu tầm 50 bộ bí kíp võ học giang hồ để nhận danh hiệu truyền thuyết & vĩnh viễn gia tăng sức mạnh!
            </p>
          </div>
        </div>

        {/* Milestone Badge */}
        <div className="bg-slate-900 px-4 py-2 rounded-xl border border-amber-500/30 text-xs font-mono flex items-center gap-3">
          <Award className="w-5 h-5 text-amber-400" />
          <div>
            <div className="text-caption text-slate-400">Danh Hiệu Thu Thập</div>
            <div className="text-amber-300 font-bold">{milestoneBonus.title}</div>
          </div>
        </div>
      </div>

      {/* Subtab Navigation */}
      <div className="flex border-b border-slate-800 -mt-2 gap-2">
        <button
          onClick={() => setActiveTab("SECRETS")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-xl transition border-t border-x ${
            activeTab === "SECRETS"
              ? "bg-slate-900 text-amber-300 border-slate-700 border-b-slate-900"
              : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/40"
          }`}
        >
          <BookOpen className="w-4 h-4 text-amber-400" />
          <span>📚 Toàn Bộ Võ Học ({stats.unlockedCount}/{stats.total})</span>
        </button>

        <button
          onClick={() => setActiveTab("ENLIGHTENMENT")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-xl transition border-t border-x ${
            activeTab === "ENLIGHTENMENT"
              ? "bg-slate-900 text-purple-300 border-slate-700 border-b-slate-900"
              : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/40"
          }`}
        >
          <Clock className="w-4 h-4 text-purple-400" />
          <span>🧘 Bồ Đoàn Ngộ Đạo (Ngoại Tuyến)</span>
          {enlightenmentPoints > 0 && (
            <span className="px-1.5 py-0.5 text-caption font-bold rounded-full bg-purple-500 text-slate-950 font-mono">
              {enlightenmentPoints} đ
            </span>
          )}
        </button>
      </div>

      {activeTab === "ENLIGHTENMENT" ? (
        <EnlightenmentDaisPanel
          unlockedSecrets={secrets.filter((s) => s.unlocked)}
          onAddMessage={onAddMessage}
        />
      ) : (
        <>
          {/* Progress Bar & Stat Boost Summary */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex justify-between items-center text-xs font-mono">
          <span className="text-slate-300 font-bold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" /> Tiến Trình Bộ Sưu Tầm Võ Học:
          </span>
          <span className="text-amber-300 font-bold">
            {stats.unlockedCount} / {stats.total} Bí Kiếp ({stats.percentage}%)
          </span>
        </div>

        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-emerald-400 to-sky-400 transition-all duration-300"
            style={{ width: `${stats.percentage}%` }}
          ></div>
        </div>

        {/* Milestone Milestones List */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
          {LIBRARY_MILESTONES.map((ms, idx) => {
            const isUnlocked = stats.percentage >= ms.reqPct;
            return (
              <div
                key={idx}
                className={`p-2 rounded-lg border text-center font-mono ${
                  isUnlocked
                    ? "bg-amber-500/10 border-amber-500/40 text-amber-300"
                    : "bg-slate-950/60 border-slate-800/80 text-slate-500 opacity-70"
                }`}
              >
                <div className="text-caption font-bold">{ms.reqPct}% - {ms.title}</div>
                <div className="text-caption text-slate-400 mt-0.5">+{ms.bonusAtk} ATK | +{ms.bonusHp} HP</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SPECIAL SPOTLIGHT: BÍ TỊCH VẠN KIẾM QUY TÔNG (LEVEL 100 ULTIMATE) */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/50 via-slate-900 to-orange-950/40 border-2 border-amber-500/60 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500 to-rose-600 text-slate-950 shadow-lg shadow-amber-500/30">
            <Swords className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-serif font-black text-amber-300 uppercase tracking-wide">
                BÍ TỊCH TRẤN PHÁI: VẠN KIẾM QUY TÔNG
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-caption font-mono font-bold border border-amber-400/50">
                LEVEL 100 ULTIMATE
              </span>
              <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-caption font-mono font-bold border border-orange-400/50">
                HOA SƠN (THỔ)
              </span>
            </div>
            <p className="text-xs text-slate-300 font-mono mt-1">
              Tuyệt kỹ trấn phái tối thượng Hoa Sơn: Tụ kiếm từ lòng đất thành Kiếm Trận bay quanh, phóng kiếm dồn sát thương bạo liệt. 4 Tier hình ảnh, 20 cấp độ Mastery.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowVkqtScreen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-slate-950 font-serif font-black text-xs uppercase tracking-wide shadow-lg shadow-amber-500/30 hover:brightness-110 active:scale-95 transition cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          <Swords className="w-4 h-4" />
          <span>Vào Đấu Trường Thử Nghiệm</span>
        </button>
      </div>

      {/* Modal View when showVkqtScreen is true */}
      <Modal
        isOpen={showVkqtScreen}
        onClose={() => setShowVkqtScreen(false)}
        size="full"
        title="Vạn Kiếm Quy Tông — Đấu Trường Thử Nghiệm"
      >
        <div className="p-2 sm:p-4">
          <VanKiemQuyTongScreen onClose={() => setShowVkqtScreen(false)} />
        </div>
      </Modal>

      {/* Filter Options */}
      <div className="flex flex-wrap items-center gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5 text-amber-400" /> Lọc Theo:
        </div>

        {/* Element Filter */}
        <select
          value={selectedElement}
          onChange={(e) => setSelectedElement(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-xs text-slate-200 px-3 py-1.5 rounded-lg font-mono focus:outline-none focus:border-amber-500"
        >
          <option value="ALL">Tất Cả Hệ Ngũ Hành</option>
          <option value={ElementType.KIM}>Hệ Kim 🟡</option>
          <option value={ElementType.MOC}>Hệ Mộc 🟢</option>
          <option value={ElementType.THUY}>Hệ Thủy 🔵</option>
          <option value={ElementType.HOA}>Hệ Hỏa 🔴</option>
          <option value={ElementType.THO}>Hệ Thổ 🟤</option>
        </select>

        {/* Rarity Filter */}
        <select
          value={selectedRarity}
          onChange={(e) => setSelectedRarity(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-xs text-slate-200 px-3 py-1.5 rounded-lg font-mono focus:outline-none focus:border-amber-500"
        >
          <option value="ALL">Tất Cả Phẩm Cấp</option>
          <option value={Rarity.THUONG}>Phẩm Thường</option>
          <option value={Rarity.HIEM}>Phẩm Hiếm</option>
          <option value={Rarity.HUYEN_THOAI}>Phẩm Huyền Thoại</option>
        </select>
      </div>

      {/* Secrets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[480px] overflow-y-auto pr-1">
        {filteredSecrets.map((sec) => (
          <div
            key={sec.id}
            className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 transition ${
              sec.unlocked
                ? "bg-slate-900 border-amber-500/40 shadow-md"
                : "bg-slate-950/60 border-slate-800/80 opacity-60"
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 font-mono">
                  {sec.unlocked ? sec.name : "??? (Chưa Sưu Tầm)"}
                </span>
                {sec.unlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-500" />
                )}
              </div>
              <p className="text-caption text-slate-400 mt-1 leading-relaxed">
                {sec.unlocked ? sec.description : "Tham gia các nhiệm vụ, kỳ ngộ hoặc đánh boss để thu thập cuốn bí kíp này."}
              </p>
            </div>

            <div className="flex items-center justify-between text-caption font-mono text-slate-500 border-t border-slate-800/80 pt-2">
              <span>{sec.sect}</span>
              <span>Hệ {sec.element}</span>
            </div>
          </div>
        ))}
      </div>
      </>
      )}
    </div>
  );
}

import React, { useState, useEffect, useRef } from "react";
import { Utensils, Flame } from "lucide-react";

export interface CookingRecipeInfo {
  id: string;
  name: string;
  icon: string;
  reqHerbs: number;
  reqFish: number;
  pillYield: number;
  mpPillYield?: number;
  effectDesc: string;
  successRatePct: number;
}

export const COOKING_RECIPES: CookingRecipeInfo[] = [
  {
    id: "cook_ca_nuong",
    name: "Món Cá Nướng Linh Khí",
    icon: "🐟",
    reqHerbs: 1,
    reqFish: 1,
    pillYield: 1,
    effectDesc: "Thu được x1 Linh Đan Bồi Nguyên (Hồi đầy HP khi chiến đấu).",
    successRatePct: 92,
  },
  {
    id: "cook_sup_nam",
    name: "Súp Dược Cốt Linh Nấm",
    icon: "🍲",
    reqHerbs: 2,
    reqFish: 0,
    pillYield: 2,
    effectDesc: "Nước dùng cô đặc linh thảo, thu được x2 Linh Đan Bồi Nguyên.",
    successRatePct: 88,
  },
  {
    id: "cook_tra_tuyet_lien",
    name: "Trà Tuyết Liên Băng Tâm",
    icon: "🍵",
    reqHerbs: 3,
    reqFish: 0,
    pillYield: 2,
    mpPillYield: 2,
    effectDesc: "Hãm từ hoa tuyết liên Bắc Địa, thu được x2 Linh Đan HP & x2 Linh Đan MP.",
    successRatePct: 86,
  },
  {
    id: "cook_lau_tuyet",
    name: "Túp Lẩu Báo Tuyết Mỹ Thao",
    icon: "🥘",
    reqHerbs: 3,
    reqFish: 2,
    pillYield: 3,
    effectDesc: "Đại tiệc giữ ấm kinh mạch vùng Bắc Cương, thu được x3 Linh Đan Hồi Huyết.",
    successRatePct: 80,
  },
  {
    id: "cook_banh_chung",
    name: "Bánh Chưng Linh Gạo Ngũ Sắc",
    icon: "🍙",
    reqHerbs: 4,
    reqFish: 0,
    pillYield: 3,
    effectDesc: "Nấu từ gạo tiên ngũ hành ủ lá dong ngàn năm, thu được x3 Linh Đan (+25% tỉ lệ ra gấp đôi).",
    successRatePct: 82,
  },
  {
    id: "cook_tien_qua",
    name: "Tiên Quả Ngũ Hành Cao",
    icon: "🍑",
    reqHerbs: 5,
    reqFish: 0,
    pillYield: 4,
    effectDesc: "Mứt tiên đào hầm sâm rừng Bách Thảo, thu được x4 Linh Đan Thượng Phẩm.",
    successRatePct: 78,
  },
  {
    id: "cook_linh_chi_ga",
    name: "Linh Chi Nhân Sâm Kê Thang",
    icon: "🍜",
    reqHerbs: 6,
    reqFish: 2,
    pillYield: 4,
    mpPillYield: 3,
    effectDesc: "Đại bổ nguyên khí y tông, thu được x4 Linh Đan HP & x3 Linh Đan MP.",
    successRatePct: 76,
  },
  {
    id: "cook_long_ho",
    name: "Long Hổ Đại Bổ Thang",
    icon: "🫖",
    reqHerbs: 7,
    reqFish: 3,
    pillYield: 6,
    mpPillYield: 2,
    effectDesc: "Thượng phẩm dược thiện hoàng cung, thành công thu về x6 Linh Đan HP & x2 Linh Đan MP (x2 nếu Hoàn Mỹ).",
    successRatePct: 72,
  },
];

interface CookingScreenProps {
  onClose?: () => void;
  onAddMessage?: (msg: string) => void;
  herbsCount: number;
  onConsumeHerbs: (amount: number) => boolean;
  onAddHpPills: (count: number) => void;
  onAddMpPills?: (count: number) => void;
}

export default function CookingScreen({
  onAddMessage,
  herbsCount,
  onConsumeHerbs,
  onAddHpPills,
  onAddMpPills,
}: CookingScreenProps) {
  const [selectedRecipe, setSelectedRecipe] = useState<CookingRecipeInfo>(COOKING_RECIPES[0]);
  const [isCooking, setIsCooking] = useState<boolean>(false);
  const [cookMessage, setCookMessage] = useState<string | null>(null);
  const cookTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (cookTimeoutRef.current) {
        clearTimeout(cookTimeoutRef.current);
      }
    };
  }, []);

  const handleCook = () => {
    if (isCooking) return;
    if (herbsCount < selectedRecipe.reqHerbs) {
      if (onAddMessage) onAddMessage("❌ Không đủ Thảo Dược để nấu ăn!");
      return;
    }

    if (!onConsumeHerbs(selectedRecipe.reqHerbs)) {
      if (onAddMessage) onAddMessage("❌ Thất bại khi sử dụng nguyên liệu.");
      return;
    }

    setIsCooking(true);
    setCookMessage("🔥 Đang nhóm bếp lò nấu ăn...");

    if (cookTimeoutRef.current) {
      clearTimeout(cookTimeoutRef.current);
    }

    cookTimeoutRef.current = setTimeout(() => {
      setIsCooking(false);
      const isSuccess = Math.random() * 100 <= selectedRecipe.successRatePct;
      const isPerfect = isSuccess && Math.random() < 0.25;

      if (isSuccess) {
        const mult = isPerfect ? 2 : 1;
        const gainedHp = selectedRecipe.pillYield * mult;
        const gainedMp = (selectedRecipe.mpPillYield || 0) * mult;
        onAddHpPills(gainedHp);
        if (gainedMp > 0 && onAddMpPills) {
          onAddMpPills(gainedMp);
        }
        const mpText = gainedMp > 0 ? ` & +${gainedMp} Linh Đan MP` : "";
        const msg = isPerfect
          ? `🎉 CHẾ BIẾN THÀNH CÔNG RỰC RỠ: ${selectedRecipe.name} HOÀN MỸ! (+${gainedHp} Linh Đan HP${mpText})`
          : `✅ Nấu thành công ${selectedRecipe.name}! (+${gainedHp} Linh Đan HP${mpText})`;
        setCookMessage(msg);
        if (onAddMessage) onAddMessage(msg);
      } else {
        setCookMessage("❌ Nấu hỏng nguyên liệu do quá lửa!");
        if (onAddMessage) onAddMessage("❌ Nấu ăn thất bại, món ăn bị cháy!");
      }
    }, 1500);
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-5 shadow-2xl max-w-3xl mx-auto flex flex-col gap-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
            <Utensils className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-amber-300 tracking-wide">BẾP LÒ NẤU ĂN GIANG HỒ</h2>
            <p className="text-xs text-slate-400">Kết hợp linh thảo chế biến {COOKING_RECIPES.length} món dược thiện hồi phục sinh lực & nội lực!</p>
          </div>
        </div>

        <div className="bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono text-emerald-400">
          🌿 Thảo Dược Có Sẵn: <strong>{herbsCount}</strong>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Recipe Selection List */}
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Danh Sách Công Thức Nấu ({COOKING_RECIPES.length})</div>
          {COOKING_RECIPES.map((recipe) => {
            const isSelected = selectedRecipe.id === recipe.id;
            return (
              <div
                key={recipe.id}
                onClick={() => setSelectedRecipe(recipe)}
                className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? "bg-slate-900 border-amber-500/60 ring-1 ring-amber-500/40"
                    : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl bg-slate-950 p-2 rounded-xl border border-slate-800">{recipe.icon}</span>
                  <div>
                    <div className="text-xs font-bold text-slate-100">{recipe.name}</div>
                    <div className="text-caption text-amber-400 font-mono mt-0.5">Yêu cầu: {recipe.reqHerbs} Thảo Dược</div>
                  </div>
                </div>
                <span className="text-caption px-2 py-1 rounded bg-slate-900 text-emerald-400 font-bold tabular-nums">
                  {recipe.successRatePct}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Selected Recipe Cooking Cauldron */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <span className="text-4xl bg-slate-950 p-2 rounded-2xl border border-slate-800">{selectedRecipe.icon}</span>
              <div>
                <h3 className="font-bold text-amber-300 text-base">{selectedRecipe.name}</h3>
                <div className="text-xs text-slate-400">Tỉ lệ thành công: {selectedRecipe.successRatePct}%</div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
              {selectedRecipe.effectDesc}
            </p>

            {cookMessage && (
              <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/30 text-xs text-amber-300 font-mono">
                {cookMessage}
              </div>
            )}
          </div>

          <button
            onClick={handleCook}
            disabled={isCooking || herbsCount < selectedRecipe.reqHerbs}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:opacity-50 text-slate-950 font-bold py-3 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <Flame className="w-4 h-4" /> {isCooking ? "Đang Nhóm Bếp Lò..." : "Bắt Đầu Chế Biến"}
          </button>
        </div>
      </div>
    </div>
  );
}

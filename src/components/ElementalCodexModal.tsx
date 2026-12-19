import React from "react";
import { Modal } from "./ui/Modal";
import { Sparkles, Flame, Snowflake, Zap, Droplets, Shield } from "lucide-react";

interface ElementalCodexModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const REACTIONS = [
  {
    name: "Băng Hỏa",
    combo: "Thủy + Hỏa",
    icon: "💥",
    effect: "Chấn nổ dung hòa (+75% ST cộng thêm) & tan chảy giáp địch.",
    color: "border-amber-500/40 bg-amber-950/20 text-amber-200",
  },
  {
    name: "Hỏa Thiêu",
    combo: "Mộc + Hỏa",
    icon: "🔥",
    effect: "Thiêu đốt lan diện rộng & rút máu liên tục theo giây.",
    color: "border-rose-500/40 bg-rose-950/20 text-rose-200",
  },
  {
    name: "Lôi Băng",
    combo: "Kim + Thủy",
    icon: "❄️",
    effect: "Dẫn điện xuyên thấu, đóng băng & giảm mạnh phòng thủ mục tiêu.",
    color: "border-cyan-500/40 bg-cyan-950/20 text-cyan-200",
  },
  {
    name: "Quá Tải",
    combo: "Kim + Hỏa",
    icon: "⚡",
    effect: "Phát nổ xung kích phá vỡ khiên hộ thân & hất lùi yêu quái.",
    color: "border-yellow-500/40 bg-yellow-950/20 text-yellow-200",
  },
  {
    name: "Hấp Huyết",
    combo: "Mộc + Thổ",
    icon: "🌿",
    effect: "Ngưng tụ linh khí đại địa, hồi phục sinh lực cho bản thân khi đánh trúng.",
    color: "border-emerald-500/40 bg-emerald-950/20 text-emerald-200",
  },
];

export const ElementalCodexModal: React.FC<ElementalCodexModalProps> = ({
  isOpen,
  onClose,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      panelClassName="bg-slate-900 border border-cyan-500/40 rounded-2xl text-slate-200"
      title={
        <span className="flex items-center gap-2 text-cyan-300 font-serif font-bold">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          Từ Điển Ngũ Hành &amp; Phản Ứng Nguyên Tố
        </span>
      }
    >
      <div className="p-4 sm:p-5 space-y-4 text-xs">
        <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
          <h4 className="font-serif font-bold text-amber-300 flex items-center gap-1.5 text-sm">
            <Shield className="w-4 h-4 text-amber-400" />
            Vòng Tuần Hoàn Ngũ Hành Tương Khắc
          </h4>
          <p className="text-slate-300 leading-relaxed">
            <strong>Kim ⚔️ → Mộc 🌿 → Thổ 🪨 → Thủy 💧 → Hỏa 🔥 → Kim ⚔️</strong>. Đánh đúng hệ
            tương khắc gây <strong>135%</strong> sát thương (lên tới <strong>165%</strong> với
            Thiên Phú Ngũ Hành Quy Nhất); bị khắc chế chỉ còn <strong>75%</strong>.
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="font-serif font-bold text-cyan-300 text-sm">
            5 Phản Ứng Nguyên Tố Thực Chiến
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {REACTIONS.map((r) => (
              <div key={r.name} className={`p-3 rounded-xl border space-y-1 ${r.color}`}>
                <div className="flex items-center justify-between gap-2 font-bold text-sm">
                  <span>
                    {r.icon} {r.name}
                  </span>
                  <span className="text-caption font-mono px-2 py-0.5 rounded bg-slate-950/60 border border-current/30">
                    {r.combo}
                  </span>
                </div>
                <p className="text-caption text-slate-200 leading-snug">{r.effect}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/30 text-caption text-indigo-200 flex items-start gap-2">
          <Flame className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>Mẹo Thực Chiến:</strong> Kết hợp đòn đánh tay, trang bị có thuộc tính nguyên tố
            hoặc đồng đội khác hệ để liên tục kích hoạt Phản Ứng! Khi đánh Thủ Công và Phản Đòn (Space/Guard),
            bạn nhận <strong>+25% phẩm chất rớt Boss</strong> và <strong>2 Ấn Ký Yêu Vương</strong> mỗi lần hạ Boss.
          </span>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold cursor-pointer"
          >
            Đã Hiểu
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ElementalCodexModal;

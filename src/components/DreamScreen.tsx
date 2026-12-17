/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ElementType, SectName } from "../types";
import { playerProfile } from "../utils/playerProfile";
import { soundEffects } from "../utils/SoundEffects";
import { Sparkles, Shield, Flame, Zap, Compass, CheckCircle2, X } from "lucide-react";

interface DreamScreenProps {
  onSectConfirmed: (name: string, sect: SectName) => void;
  initialName?: string;
}

interface GateConfig {
  sect: SectName;
  element: ElementType;
  elementName: string;
  colorName: string;
  borderColor: string;
  glowClass: string;
  bgGradient: string;
  textColor: string;
  badgeBg: string;
  icon: React.ReactNode;
  weapon: string;
  description: string;
}

const GATES: GateConfig[] = [
  {
    sect: "Thiếu Lâm",
    element: ElementType.KIM,
    elementName: "Hành Kim (Trắng / Vàng)",
    colorName: "Màu Trắng / Vàng",
    borderColor: "border-amber-200/80 hover:border-amber-100",
    glowClass: "shadow-[0_0_25px_rgba(254,240,138,0.28)] hover:shadow-[0_0_32px_rgba(254,240,138,0.45)]",
    bgGradient: "from-amber-950/60 via-slate-900/90 to-amber-900/40",
    textColor: "text-amber-200",
    badgeBg: "bg-amber-400/20 text-amber-300 border-amber-400/40",
    icon: <Sparkles className="w-8 h-8 text-amber-300" />,
    weapon: "Cổ Kiếm / Trượng",
    description: "Thiếu Lâm Kim Môn - Sức mạnh vật lý vô song, chí mạng xuyên phá giáp kẻ địch.",
  },
  {
    sect: "Cái Bang",
    element: ElementType.HOA,
    elementName: "Hành Hỏa (Đỏ / Cam)",
    colorName: "Màu Đỏ Hỏa",
    borderColor: "border-rose-400/80 hover:border-rose-300",
    glowClass: "shadow-[0_0_25px_rgba(251,113,133,0.28)] hover:shadow-[0_0_32px_rgba(251,113,133,0.45)]",
    bgGradient: "from-rose-950/60 via-slate-900/90 to-rose-900/40",
    textColor: "text-rose-300",
    badgeBg: "bg-rose-400/20 text-rose-300 border-rose-400/40",
    icon: <Flame className="w-8 h-8 text-rose-400" />,
    weapon: "Đả Cẩu Bổng / Bổng Pháp",
    description: "Cái Bang Hỏa Môn - Sát thương cuồng bạo, thiêu đốt kẻ địch bằng giáng long chưởng pháp bùng nổ.",
  },
  {
    sect: "Đường Môn",
    element: ElementType.MOC,
    elementName: "Hành Mộc (Xanh Lá)",
    colorName: "Màu Xanh Lá",
    borderColor: "border-emerald-400/80 hover:border-emerald-300",
    glowClass: "shadow-[0_0_25px_rgba(52,211,153,0.28)] hover:shadow-[0_0_32px_rgba(52,211,153,0.45)]",
    bgGradient: "from-emerald-950/60 via-slate-900/90 to-emerald-900/40",
    textColor: "text-emerald-300",
    badgeBg: "bg-emerald-400/20 text-emerald-300 border-emerald-400/40",
    icon: <Shield className="w-8 h-8 text-emerald-400" />,
    weapon: "Ám Khí / Đáo Nỏ",
    description: "Đường Môn Mộc Môn - Ám khí tẩm kịch độc, rút máu kẻ địch liên tục từ khoảng cách xa.",
  },
  {
    sect: "Nga My",
    element: ElementType.THUY,
    elementName: "Hành Thủy (Đen / Lam)",
    colorName: "Màu Lam Thủy",
    borderColor: "border-cyan-400/80 hover:border-cyan-300",
    glowClass: "shadow-[0_0_25px_rgba(34,211,238,0.28)] hover:shadow-[0_0_32px_rgba(34,211,238,0.45)]",
    bgGradient: "from-cyan-950/60 via-slate-900/90 to-cyan-900/40",
    textColor: "text-cyan-300",
    badgeBg: "bg-cyan-400/20 text-cyan-300 border-cyan-400/40",
    icon: <Zap className="w-8 h-8 text-cyan-400" />,
    weapon: "Băng Tinh Kiếm / Cầm",
    description: "Nga My Thủy Môn - Điều khiển dòng nước và băng giá, chữa lành thương thế và khống chế kẻ địch.",
  },
  {
    sect: "Hoa Sơn",
    element: ElementType.THO,
    elementName: "Hành Thổ (Vàng / Cam)",
    colorName: "Màu Vàng Thổ",
    borderColor: "border-orange-400/80 hover:border-orange-300",
    glowClass: "shadow-[0_0_25px_rgba(251,146,60,0.28)] hover:shadow-[0_0_32px_rgba(251,146,60,0.45)]",
    bgGradient: "from-orange-950/60 via-slate-900/90 to-orange-900/40",
    textColor: "text-orange-300",
    badgeBg: "bg-orange-400/20 text-orange-300 border-orange-400/40",
    icon: <Compass className="w-8 h-8 text-orange-400" />,
    weapon: "Hoa Sơn Kiếm / Thổ Ấn",
    description: "Hoa Sơn Thổ Môn - Kiên cố như đá vách núi, phòng thủ phản sát thương vĩnh cửu.",
  },
];

export const DreamScreen: React.FC<DreamScreenProps> = ({ onSectConfirmed, initialName = "" }) => {
  const [playerName, setPlayerName] = useState<string>(initialName);
  const [nameError, setNameError] = useState<string>("");
  const [selectedGate, setSelectedGate] = useState<GateConfig | null>(null);

  // Generate random cool classical cultivator name
  const generateRandomName = () => {
    const ho = ["Tiêu", "Lâm", "Hàn", "Trương", "Lục", "Diệp", "Sở", "Đường", "Tạ", "Thẩm", "Bạch", "Vũ"];
    const dem = ["Lập", "Phàm", "Hạo", "Vô", "Thiên", "Tuyết", "Thanh", "Nhược", "Chí", "Dật", "Cảnh", "Mộc"];
    const ten = ["Thần", "Phong", "Vũ", "Dao", "Cơ", "Khuyết", "Tôn", "Đông", "Trần", "Kinh", "Tiêu", "Nguyên"];

    const randomName = `${ho[Math.floor(Math.random() * ho.length)]} ${dem[Math.floor(Math.random() * dem.length)]} ${ten[Math.floor(Math.random() * ten.length)]}`;
    setPlayerName(randomName);
    setNameError("");
    soundEffects.playClick();
  };

  const handleSelectGate = (gate: GateConfig) => {
    if (!playerName.trim()) {
      setNameError("Đạo hữu vui lòng nhập Tiên Danh trước khi chọn Môn phái!");
      soundEffects.playShield();
      return;
    }
    if (playerName.trim().length > 16) {
      setNameError("Tiên Danh không được vượt quá 16 ký tự!");
      soundEffects.playShield();
      return;
    }
    setNameError("");
    soundEffects.playClick();
    setSelectedGate(gate);
  };

  const handleConfirmJoin = () => {
    if (!selectedGate) return;
    if (!playerName.trim()) {
      setNameError("Đạo hữu vui lòng nhập Tiên Danh!");
      return;
    }
    soundEffects.playLevelUp();
    playerProfile.setSect(selectedGate.sect);
    onSectConfirmed(playerName.trim(), selectedGate.sect);
  };

  return (
    <div className="relative w-full min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 py-8 overflow-x-hidden select-none">
      {/* Background stars & particle atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black opacity-90 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.06),transparent_60%)] pointer-events-none" />

      {/* Title Banner */}
      <div className="relative z-10 text-center max-w-2xl mb-6 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-serif font-bold uppercase tracking-widest mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          GIẤC MƠ 5 CÁNH CỔNG
        </div>
        <h1 className="text-2xl md:text-4xl font-serif font-black bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100 bg-clip-text text-transparent drop-shadow-md tracking-wide">
          ĐẶT TÊN & CHỌN MÔN PHÁI
        </h1>
        <p className="text-xs md:text-sm text-slate-400 mt-2 font-serif leading-relaxed">
          Ngũ hành khai mở, 5 cánh cổng thần bí tỏa sáng trong hư vô. Đạo hữu hãy lập Tiên Danh và bước vào Môn phái định mệnh để bắt đầu hành trình tu tiên!
        </p>
      </div>

      {/* Character Naming Input Card */}
      <div className="relative z-10 w-full max-w-md bg-slate-900/90 border-2 border-amber-500/40 rounded-2xl p-4 md:p-5 mb-6 shadow-xl backdrop-blur-md">
        <label className="block text-xs font-serif font-bold text-amber-300 uppercase tracking-wider mb-2 flex items-center justify-between">
          <span>👤 Đặt Tiên Danh Nhân Vật</span>
          <span className="text-[10px] text-slate-400 font-mono font-normal">Tối đa 16 ký tự</span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Nhập tên nhân vật (Ví dụ: Hàn Lập)..."
            value={playerName}
            onChange={(e) => {
              setPlayerName(e.target.value);
              if (nameError) setNameError("");
            }}
            className="flex-1 bg-slate-950 border border-amber-500/30 focus:border-amber-400 text-amber-100 rounded-xl px-3.5 py-2 text-sm font-serif outline-none transition"
          />
          <button
            onClick={generateRandomName}
            className="bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-serif font-bold text-xs px-3 py-2 rounded-xl transition cursor-pointer active:scale-95 whitespace-nowrap flex items-center gap-1"
            title="Đề xuất tên ngẫu nhiên"
          >
            🎲 Ngẫu Nhiên
          </button>
        </div>
        {nameError && (
          <p className="text-rose-400 text-xs font-serif mt-2 animate-pulse flex items-center gap-1">
            ⚠️ {nameError}
          </p>
        )}
      </div>

      {/* 5 Glowing Gates Container */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 w-full max-w-6xl px-2">
        {GATES.map((gate) => (
          <div
            key={gate.sect}
            onClick={() => handleSelectGate(gate)}
            className={`relative group cursor-pointer bg-gradient-to-b ${gate.bgGradient} border-2 ${gate.borderColor} rounded-2xl p-5 flex flex-col items-center justify-between text-center transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 ${gate.glowClass}`}
          >
            {/* Top Light Arch placeholder */}
            <div className="w-16 h-24 rounded-t-full border-2 border-white/20 bg-slate-950/60 flex items-center justify-center my-2 relative overflow-hidden group-hover:border-white/50 transition">
              <div className="absolute inset-0 bg-white/5 group-hover:bg-white/10 transition" />
              {gate.icon}
            </div>

            {/* Gate Name */}
            <div className="mt-2">
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${gate.badgeBg} font-bold inline-block mb-1`}>
                {gate.elementName}
              </span>
              <h3 className={`text-lg font-serif font-black ${gate.textColor} tracking-wide`}>
                {gate.sect}
              </h3>
              <p className="text-[11px] text-slate-400 font-serif mt-1 line-clamp-2">
                {gate.weapon}
              </p>
            </div>

            {/* Bottom Button */}
            <button className="mt-4 w-full py-1.5 px-3 rounded-lg bg-slate-900/80 border border-slate-700 text-xs font-serif font-bold text-slate-200 group-hover:bg-amber-500 group-hover:text-slate-950 transition uppercase tracking-wider">
              BƯỚC VÀO
            </button>
          </div>
        ))}
      </div>

      {/* Confirmation Modal */}
      {selectedGate && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border-2 border-amber-500/50 rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl relative text-center text-slate-100 animate-scale-up">
            <button
              onClick={() => setSelectedGate(null)}
              className="absolute top-3 right-3 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mx-auto mb-3">
              {selectedGate.icon}
            </div>

            <h3 className="text-xl font-serif font-black text-amber-300 uppercase tracking-wide">
              Gia nhập môn phái {selectedGate.sect}?
            </h3>

            <div className="my-3 p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-left space-y-1.5">
              <p className="text-xs font-serif text-slate-300">
                👤 Tiên Danh: <span className="text-amber-400 font-bold">{playerName}</span>
              </p>
              <p className="text-xs font-serif text-slate-300">
                ☯️ Ngũ Hành: <span className={selectedGate.textColor + " font-bold"}>{selectedGate.elementName}</span>
              </p>
              <p className="text-xs text-slate-400 font-serif mt-2 pt-2 border-t border-slate-800/80 leading-relaxed">
                {selectedGate.description}
              </p>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <button
                onClick={() => setSelectedGate(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-serif font-bold text-slate-300 transition cursor-pointer"
              >
                HỦY BỎ
              </button>
              <button
                onClick={handleConfirmJoin}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-serif font-black uppercase tracking-wider transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-slate-950" />
                ĐỒNG Ý GIA NHẬP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DreamScreen;

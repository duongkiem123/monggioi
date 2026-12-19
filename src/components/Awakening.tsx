/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { LINH_CAN_LIST } from "../utils/gameData";
import { LinhCanConfig } from "../types";
import { soundEffects } from "../utils/SoundEffects";
import { Sparkles, Sword, Flame, Shield, Droplets, Leaf, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";

interface AwakeningProps {
  onAwakenComplete: (name: string, selectedLinhCan: LinhCanConfig) => void;
}

const ELEMENT_ICONS: Record<string, any> = {
  KIM: Sword,
  MOC: Leaf,
  THUY: Droplets,
  HOA: Flame,
  THO: Shield,
};

export default function Awakening({ onAwakenComplete }: AwakeningProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [playerName, setPlayerName] = useState<string>("");
  const [isAwakening, setIsAwakening] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const currentLinhCan = LINH_CAN_LIST[selectedIdx];
  const IconComponent = ELEMENT_ICONS[currentLinhCan.element];

  const handleSelect = (idx: number) => {
    setSelectedIdx(idx);
    soundEffects.playClick();
  };

  const handleAwaken = () => {
    if (!playerName.trim()) {
      setErrorMsg("Đạo hữu xin hãy nhập Tiên Danh!");
      soundEffects.playShield();
      return;
    }
    if (playerName.length > 14) {
      setErrorMsg("Tiên Danh không được vượt quá 14 ký tự!");
      soundEffects.playShield();
      return;
    }

    setErrorMsg("");
    setIsAwakening(true);
    soundEffects.playBreakthrough();

    // Play a 2-second epic awakening animation then call callback
    setTimeout(() => {
      onAwakenComplete(playerName.trim(), currentLinhCan);
    }, 2200);
  };

  // Generate random cool classical cultivator name
  const generateRandomName = () => {
    const ho = ["Tiêu", "Lâm", "Hàn", "Trương", "Lục", "Diệp", "Sở", "Đường", "Tạ", "Thẩm"];
    const dem = ["Lập", "Phàm", "Hạo", "Vô", "Thiên", "Tuyết", "Thanh", "Nhược", "Chí", "Dật"];
    const ten = ["Thần", "Phong", "Vũ", "Dao", "Cơ", "Khuyết", "Tôn", "Đông", "Trần", "Kinh"];

    const randomName = `${ho[Math.floor(Math.random() * ho.length)]} ${dem[Math.floor(Math.random() * dem.length)]} ${ten[Math.floor(Math.random() * ten.length)]}`;
    setPlayerName(randomName);
    soundEffects.playClick();
  };

  if (isAwakening) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center text-white overflow-hidden p-6">
        {/* Background stars / dust */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.1)_0%,transparent_70%)] animate-pulse" />
        
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: [1, 1.2, 3], opacity: [0.8, 1, 0] }}
          transition={{ duration: 2, ease: "easeOut" }}
          style={{ boxShadow: `0 0 100px 30px ${currentLinhCan.glowColor}` }}
          className="w-32 h-32 rounded-full flex items-center justify-center bg-slate-900 border border-amber-500/30 z-10"
        >
          <IconComponent className="w-16 h-16 text-amber-400 animate-spin" />
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-2xl md:text-3xl font-serif text-amber-300 tracking-widest text-center mt-12 z-10 uppercase"
        >
          Linh Căn {currentLinhCan.element} Đang Thức Tỉnh...
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-slate-400 font-mono text-center mt-3 z-10 max-w-md"
        >
          Đất trời rung chuyển, lôi kiếp ngưng tụ. Chúc mừng đạo hữu <span className="text-amber-400 font-bold">{playerName}</span> bước chân vào con đường tu tiên đắc đạo!
        </motion.p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-4 md:p-8 font-sans selection:bg-amber-500 selection:text-slate-950 relative overflow-x-hidden">
      {/* Decorative top header */}
      <header className="text-center py-4 flex flex-col items-center border-b border-amber-500/10 z-10">
        <div className="flex items-center gap-2 text-amber-400 text-sm font-mono uppercase tracking-widest">
          <Sparkles className="w-4 h-4" />
          ARPG TU TIÊN KHÁNH NGŨ HÀNH
          <Sparkles className="w-4 h-4" />
        </div>
        <h1 className="text-4xl md:text-5xl font-serif font-black tracking-wider text-amber-300 mt-1 uppercase drop-shadow-[0_2px_10px_rgba(245,158,11,0.2)]">
          Thức Tỉnh Linh Căn
        </h1>
        <p className="text-xs md:text-sm text-slate-400 mt-2 italic max-w-lg">
          Trời đất vô biên, phàm nhân như kiến cỏ. Thức tỉnh linh căn phong tiên thâu ấn, tu đạo bước kề trời cao.
        </p>
      </header>

      {/* Main setup area */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center max-w-7xl mx-auto w-full my-6 z-10">
        {/* Left column: Name Entry & 5 Elements Selector */}
        <div className="lg:col-span-5 flex flex-col gap-6 w-full">
          {/* Player Name Card */}
          <div className="bg-slate-900/80 border border-amber-500/20 rounded-xl p-5 shadow-lg relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
            <h2 className="text-lg font-serif text-amber-400 mb-3 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-amber-500 rounded-sm" /> Nhập Tiên Danh
            </h2>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Nhập tên đạo hữu..."
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 text-amber-100 rounded-lg py-2.5 px-4 font-mono text-base outline-none transition"
                />
              </div>
              <button
                onClick={generateRandomName}
                className="bg-slate-800 hover:bg-slate-700 border border-amber-500/20 hover:border-amber-500/40 text-amber-400 px-4 rounded-lg font-serif text-sm transition shrink-0 active:scale-95"
              >
                Ngẫu Nhiên
              </button>
            </div>
            {errorMsg && (
              <p className="text-rose-400 text-xs mt-2 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> {errorMsg}
              </p>
            )}
          </div>

          {/* Elemental Grid */}
          <div className="bg-slate-900/80 border border-amber-500/10 rounded-xl p-5 shadow-lg backdrop-blur-md">
            <h2 className="text-lg font-serif text-amber-400 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-amber-500 rounded-sm" /> Ngũ Hành Tiên Căn
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 md:gap-3">
              {LINH_CAN_LIST.map((lc, index) => {
                const Icon = ELEMENT_ICONS[lc.element];
                const isSelected = selectedIdx === index;
                const elementLabel = {
                  KIM: "Hệ Kim",
                  MOC: "Hệ Mộc",
                  THUY: "Hệ Thủy",
                  HOA: "Hệ Hỏa",
                  THO: "Hệ Thổ",
                }[lc.element];

                const colorClasses = {
                  KIM: isSelected ? "border-amber-400 bg-amber-950/40 text-amber-300" : "border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400",
                  MOC: isSelected ? "border-emerald-400 bg-emerald-950/40 text-emerald-300" : "border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400",
                  THUY: isSelected ? "border-cyan-400 bg-cyan-950/40 text-cyan-300" : "border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400",
                  HOA: isSelected ? "border-rose-400 bg-rose-950/40 text-rose-300" : "border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400",
                  THO: isSelected ? "border-orange-400 bg-orange-950/40 text-orange-300" : "border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400",
                }[lc.element];

                return (
                  <button
                    key={lc.element}
                    onClick={() => handleSelect(index)}
                    className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-lg border transition duration-200 cursor-pointer text-center relative ${colorClasses} ${isSelected ? "shadow-md ring-1 ring-amber-400/50" : ""}`}
                    style={isSelected ? { boxShadow: `0 0 12px ${lc.glowColor}` } : {}}
                  >
                    <Icon className="w-6 h-6 mb-1" />
                    <span className="text-xs font-serif font-bold whitespace-nowrap">{elementLabel}</span>
                    {isSelected && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full border border-slate-950" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 text-xs text-slate-400 leading-relaxed font-mono bg-slate-950/60 p-3 rounded-lg border border-slate-800/60">
              <span className="text-amber-500 font-bold font-serif">Ngũ Hành Tương Khắc:</span> Kim ➔ Mộc ➔ Thổ ➔ Thủy ➔ Hỏa ➔ Kim. Sát thương khắc chế tăng <span className="text-emerald-400 font-bold font-serif">+35%</span>, bị quái khắc nhận thêm <span className="text-rose-400 font-bold font-serif">+20%</span> sát thương. Chọn linh căn khởi đầu sẽ tăng tối đa điểm ngộ tính hệ đó!
            </div>
          </div>
        </div>

        {/* Right column: Linh Căn Details Display */}
        <div className="lg:col-span-7 w-full h-full">
          <div className="bg-slate-900/80 border border-amber-500/20 rounded-xl p-5 sm:p-6 shadow-xl relative overflow-hidden flex flex-col justify-between h-full md:min-h-[420px] backdrop-blur-md">
            {/* Header detail */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4 mb-4">
                <div className="flex items-center gap-3">
                  <div
                    style={{ boxShadow: `0 0 20px ${currentLinhCan.glowColor}` }}
                    className="w-12 h-12 rounded-full bg-slate-950 border border-amber-500/30 flex items-center justify-center text-amber-300"
                  >
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-amber-200">
                      Linh Căn {currentLinhCan.element}
                    </h3>
                    <p className="text-xs font-mono text-slate-400">
                      Vai trò: <span className="text-amber-400 font-serif">{currentLinhCan.className}</span> | Vũ khí: <span className="text-amber-400">{currentLinhCan.weapon}</span>
                    </p>
                  </div>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-full px-3 py-1 text-xs text-amber-300 font-serif">
                  Danh hiệu: {currentLinhCan.title}
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-300 leading-relaxed font-serif bg-slate-950/40 p-4 rounded-lg border border-slate-800/40 mb-4">
                {currentLinhCan.description}
              </p>

              {/* Skills breakdown */}
              <h4 className="text-xs font-mono text-amber-400 uppercase tracking-widest mb-3">
                Tuyệt Kỹ Linh Căn Truyền Thừa
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Starting Skill */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div className="text-xs font-serif font-bold text-amber-400 mb-1 flex items-center gap-1">
                    <span className="w-1 h-3 bg-amber-400 rounded-sm" />
                    Sơ Cấp {currentLinhCan.startingSkill.name}
                  </div>
                  <p className="text-caption font-mono text-slate-500 mb-1.5 uppercase">Kỹ Năng Chủ Động (Tầng 1)</p>
                  <p className="text-xs text-slate-400 leading-normal line-clamp-3">
                    {currentLinhCan.startingSkill.description}
                  </p>
                </div>

                {/* Passive */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div className="text-xs font-serif font-bold text-emerald-400 mb-1 flex items-center gap-1">
                    <span className="w-1 h-3 bg-emerald-400 rounded-sm" />
                    Thần Thông {currentLinhCan.passiveSkill.name}
                  </div>
                  <p className="text-caption font-mono text-slate-500 mb-1.5 uppercase">Bị Động Nội Tại (Tầng 5)</p>
                  <p className="text-xs text-slate-400 leading-normal line-clamp-3">
                    {currentLinhCan.passiveSkill.description}
                  </p>
                </div>

                {/* Ultimate */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div className="text-xs font-serif font-bold text-rose-400 mb-1 flex items-center gap-1">
                    <span className="w-1 h-3 bg-rose-400 rounded-sm" />
                    Tối Thượng {currentLinhCan.ultimateSkill.name}
                  </div>
                  <p className="text-caption font-mono text-slate-500 mb-1.5 uppercase">Đại Tuyệt Chiêu (Tầng 10)</p>
                  <p className="text-xs text-slate-400 leading-normal line-clamp-3">
                    {currentLinhCan.ultimateSkill.description}
                  </p>
                </div>
              </div>

              {/* Initial attribute points radar simulation */}
              <div className="mt-5">
                <h4 className="text-xs font-mono text-amber-400 uppercase tracking-widest mb-2">
                  Ngũ Hành Thức Tỉnh Điểm (Tổng: 130)
                </h4>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 tabular-nums">
                  {Object.entries(currentLinhCan.initialPoints).map(([el, pt]) => {
                    const pct = Math.round((pt / 100) * 100);
                    const elColor = {
                      KIM: "bg-amber-400",
                      MOC: "bg-emerald-400",
                      THUY: "bg-cyan-400",
                      HOA: "bg-rose-400",
                      THO: "bg-orange-400",
                    }[el];

                    return (
                      <div key={el} className="bg-slate-950 p-2 rounded border border-slate-800 flex flex-col items-center">
                        <span className="text-xs font-serif text-slate-400">{el}</span>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full my-1 overflow-hidden">
                          <div className={`h-full ${elColor}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs font-mono text-amber-300 font-bold">{pt}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom button */}
            <div className="border-t border-slate-800 pt-4 mt-4">
              <button
                onClick={handleAwaken}
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 border border-amber-400/30 text-slate-950 hover:text-black font-serif text-lg font-black tracking-widest py-3 rounded-lg shadow-lg shadow-amber-500/10 cursor-pointer select-none text-center block transition hover:shadow-amber-500/20 active:scale-98"
              >
                THỨC TỈNH LINH CĂN
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-2 text-caption font-mono text-slate-500 border-t border-slate-800/20 z-10">
        Kiếm Hiệp Ngũ Hành Truyền Kỳ &bull; Thiết kế chuẩn 2D ARPG Tu Tiên &bull; 2026
      </footer>
    </div>
  );
}

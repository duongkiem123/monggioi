/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { soundEffects } from "../utils/SoundEffects";
import { Sparkles, HelpCircle, ShieldCheck, AlertTriangle } from "lucide-react";
import { getRealmInfo } from "../utils/gameData";

interface BreakthroughGameProps {
  currentLevel: number;
  onSuccess: () => void;
  onFailure: (expPenalty: number) => void;
  onClose: () => void;
  hasPill: boolean;
  onUsePill: () => void;
}

export default function BreakthroughGame({
  currentLevel,
  onSuccess,
  onFailure,
  onClose,
  hasPill,
  onUsePill
}: BreakthroughGameProps) {
  const currentRealm = getRealmInfo(currentLevel);
  const nextRealm = getRealmInfo(currentLevel + 1);

  // Configured success rate base on level
  // Lower level is easier, high level is harder
  const baseRate = Math.max(15, 95 - (currentLevel % 10) * 8); // Tầng 1: 87%, Tầng 9: 23%
  const [usingPill, setUsingPill] = useState<boolean>(false);
  const totalSuccessChance = baseRate + (usingPill ? 25 : 0);

  // Slider timing states
  const [sliderPos, setSliderPos] = useState<number>(0);
  const sliderDirRef = useRef<number>(1);
  const [status, setStatus] = useState<"IDLE" | "SUCCESS" | "FAILED">("IDLE");
  const requestRef = useRef<number | null>(null);

  // Speed increases with level
  const speed = 2 + ((currentLevel % 10) * 0.4);

  // Sweet spot segment in percent (e.g. 40% to 60%)
  const sweetSpotStart = 40;
  const sweetSpotEnd = 60;

  // Update slider loop
  useEffect(() => {
    if (status !== "IDLE") return;

    const tick = () => {
      setSliderPos((prev) => {
        let next = prev + sliderDirRef.current * speed;
        if (next >= 100) {
          next = 100;
          sliderDirRef.current = -1;
        } else if (next <= 0) {
          next = 0;
          sliderDirRef.current = 1;
        }
        return next;
      });
      requestRef.current = requestAnimationFrame(tick);
    };

    requestRef.current = requestAnimationFrame(tick);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [status, speed]);

  const handleApplyPill = () => {
    if (!hasPill || usingPill) return;
    setUsingPill(true);
    onUsePill();
    soundEffects.playHeal();
  };

  const handleTriggerBreakthrough = () => {
    if (status !== "IDLE") return;

    // Check if slider is inside sweet spot segment
    const isSliderInSweetSpot = sliderPos >= sweetSpotStart && sliderPos <= sweetSpotEnd;

    // Roll probability
    const roll = Math.random() * 100;
    const isSuccessRoll = roll <= totalSuccessChance;

    // Combine both: if slider is in sweet spot, increase success rate significantly!
    // Or if roll is successful
    if (isSliderInSweetSpot || isSuccessRoll) {
      // Success!
      setStatus("SUCCESS");
      soundEffects.playBreakthrough();
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } else {
      // Failure
      setStatus("FAILED");
      soundEffects.playDefeat();
      
      // Calculate small experience penalty (e.g., 15% of max)
      const penalty = Math.round(50 + currentLevel * 15);
      setTimeout(() => {
        onFailure(penalty);
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none font-sans text-slate-100 animate-fade-in">
      <div className="bg-slate-900 border border-amber-500/20 rounded-2xl p-6 md:p-8 max-w-lg w-full shadow-2xl relative overflow-hidden">
        {/* Background glow orb */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center">
          <span className="text-xxs font-mono text-amber-400 uppercase tracking-widest block mb-1">
            Thiên Kiếp Chi Lộ &bull; Lôi Đình Phong Ấn
          </span>
          <h3 className="text-2xl font-serif font-black tracking-wider text-amber-300 uppercase">
            Cảnh Giới Đột Phá {nextRealm.realmName}
          </h3>
          <p className="text-xs text-slate-400 mt-2 italic font-serif">
            Linh khí nén tụ chuyển phàm hoàn nguyên. Hãy căn chỉnh luồng chân khí hòa nhập lôi kiếp thành công!
          </p>
        </div>

        {status === "IDLE" && (
          <div className="mt-6 space-y-6">
            {/* Success chance stats */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4 font-mono text-xs">
              <div>
                <span className="text-slate-500 block">Đột phá từ cấp:</span>
                <span className="text-amber-400 font-bold font-serif text-sm">
                  {currentRealm.fullName} ➔ {nextRealm.fullName}
                </span>
              </div>

              <div className="text-right">
                <span className="text-slate-500 block">Tỉ lệ Đột Phá:</span>
                <span className="text-emerald-400 font-black text-base">
                  {totalSuccessChance}%
                </span>
              </div>
            </div>

            {/* Pill enhancer activator */}
            {hasPill && !usingPill && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex items-center justify-between gap-4">
                <div className="flex-1">
                  <span className="text-xs font-bold text-amber-300 font-serif block">Phá Cảnh Đan có sẵn!</span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Sử dụng để gia tăng trực tiếp +25% tỉ lệ vượt kiếp an toàn.
                  </span>
                </div>
                <button
                  onClick={handleApplyPill}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold text-xs px-3.5 py-1.5 rounded-lg cursor-pointer transition active:scale-95 shrink-0"
                >
                  SỬ DỤNG ĐAN
                </button>
              </div>
            )}

            {usingPill && (
              <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3 text-center text-xs text-emerald-400 font-mono flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Đã dùng Phá Cảnh Đan! Gia tăng tỷ lệ an toàn hoàn hảo.
              </div>
            )}

            {/* Timing mini-game slider widget */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xxs font-mono text-slate-500 px-1">
                <span>Vận khí (0%)</span>
                <span className="text-amber-400 font-bold font-serif">THIÊN ĐIỂM (CĂN CHUẨN GIỮA)</span>
                <span>Hợp nhất (100%)</span>
              </div>

              {/* Slider Track */}
              <div className="h-10 bg-slate-950 rounded-xl border border-slate-800 relative overflow-hidden flex items-center">
                {/* Safe segment zone */}
                <div
                  className="absolute h-full bg-gradient-to-r from-amber-500/20 via-amber-500/40 to-amber-500/20 border-l border-r border-amber-500/30"
                  style={{ left: `${sweetSpotStart}%`, width: `${sweetSpotEnd - sweetSpotStart}%` }}
                />

                {/* Glowing moving slider pointer */}
                <div
                  className="absolute w-3 h-8 bg-amber-400 rounded-sm shadow-lg shadow-amber-400/50 transition-all duration-[16ms] z-10"
                  style={{ left: `calc(${sliderPos}% - 6px)` }}
                />
              </div>

              <p className="text-[10px] text-slate-500 leading-normal text-center font-mono">
                💡 <span className="text-amber-300 font-bold">Mẹo Tu Tiên:</span> Căn chỉnh bấm nút Đột Phá khi vạch vàng nằm chính giữa vùng sáng màu hổ phách để nắm chắc cơ duyên vượt kiếp thành công tuyệt đối!
              </p>
            </div>

            {/* CTA action trigger */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-400 font-serif text-sm font-bold py-3 rounded-xl transition cursor-pointer"
              >
                Hủy Vượt Kiếp
              </button>
              <button
                onClick={handleTriggerBreakthrough}
                className="flex-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-serif text-sm font-black tracking-widest py-3 rounded-xl shadow-lg cursor-pointer transition active:scale-95"
              >
                ⚡ TIẾN HÀNH ĐỘT PHÁ ⚡
              </button>
            </div>
          </div>
        )}

        {status === "SUCCESS" && (
          <div className="mt-8 text-center py-6 space-y-4 animate-scale-up">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 animate-bounce">
              <Sparkles className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-serif font-black text-emerald-400 tracking-widest uppercase">
              ĐỘT PHÁ THÀNH CÔNG!
            </h4>
            <p className="text-sm text-slate-300 font-serif leading-relaxed max-w-sm mx-auto">
              Chân khí hội tụ thông suốt kinh mạch! Chúc mừng đạo hữu tu vi thăng tiến vượt trội, mở rộng linh hải đan điền!
            </p>
          </div>
        )}

        {status === "FAILED" && (
          <div className="mt-8 text-center py-6 space-y-4 animate-scale-up">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-400 animate-pulse">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-serif font-black text-rose-400 tracking-widest uppercase">
              ĐỘT PHÁ THẤT BẠI!
            </h4>
            <p className="text-sm text-slate-300 font-serif leading-relaxed max-w-sm mx-auto">
              Lôi kiếp chấn động dồn ép chân khí nội thương! May mắn nguyên thần vẫn an ổn, hãy tiếp tục tích lũy Linh khí để tìm kiếm cơ hội sau.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

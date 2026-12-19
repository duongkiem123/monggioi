/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { ElementType } from "../types";
import { soundEffects } from "../utils/SoundEffects";

export interface ElementalUltimateConfig {
  element: ElementType;
  skillName: string;
  skillSubTitle: string;
  runeLetter: string;
  colorTheme: {
    primary: string;
    secondary: string;
    glow: string;
    border: string;
    textColor: string;
    bgGradient: string;
  };
  quote: string;
}

export const ELEMENTAL_ULTIMATES: Record<ElementType, ElementalUltimateConfig> = {
  [ElementType.KIM]: {
    element: ElementType.KIM,
    skillName: "VẠN KIẾM QUY TÔNG",
    skillSubTitle: "KIM QUANG TUYỆT DIỆT TRẬN",
    runeLetter: "金",
    colorTheme: {
      primary: "#fbbf24",
      secondary: "#f59e0b",
      glow: "rgba(251, 191, 36, 0.9)",
      border: "border-amber-400",
      textColor: "text-amber-300",
      bgGradient: "from-amber-950/80 via-slate-950/90 to-yellow-950/80",
    },
    quote: "Kiếm khí tung hoành tam vạn dặm, nhất kiếm quang hàn thập cửu châu!",
  },
  [ElementType.MOC]: {
    element: ElementType.MOC,
    skillName: "VẠN MỘC HÓA LONG",
    skillSubTitle: "THANH ĐẾ BẤT DIỆT THẦN VỰC",
    runeLetter: "木",
    colorTheme: {
      primary: "#34d399",
      secondary: "#10b981",
      glow: "rgba(52, 211, 153, 0.9)",
      border: "border-emerald-400",
      textColor: "text-emerald-300",
      bgGradient: "from-emerald-950/80 via-slate-950/90 to-teal-950/80",
    },
    quote: "Sinh sinh bất tức, vạn mộc quy phục, đằng long xuất thế tễ thiên hạ!",
  },
  [ElementType.THUY]: {
    element: ElementType.THUY,
    skillName: "BĂNG HÀ TUYỆT VỰC",
    skillSubTitle: "HUYỀN BĂNG PHÁ GIỚI THẦN THÔNG",
    runeLetter: "水",
    colorTheme: {
      primary: "#38bdf8",
      secondary: "#06b6d4",
      glow: "rgba(56, 189, 248, 0.9)",
      border: "border-cyan-400",
      textColor: "text-cyan-300",
      bgGradient: "from-cyan-950/80 via-slate-950/90 to-sky-950/80",
    },
    quote: "Cửu tiêu hàn băng phong vạn lý, tuyệt vực tịch diệt trảm ma thần!",
  },
  [ElementType.HOA]: {
    element: ElementType.HOA,
    skillName: "CỬU U PHẦN THIÊN",
    skillSubTitle: "PHƯỢNG HOÀNG LÂM THẾ DIỆT THẾ HỎA",
    runeLetter: "火",
    colorTheme: {
      primary: "#f43f5e",
      secondary: "#ef4444",
      glow: "rgba(244, 63, 94, 0.95)",
      border: "border-rose-500",
      textColor: "text-rose-300",
      bgGradient: "from-rose-950/85 via-slate-950/90 to-red-950/85",
    },
    quote: "Chân hỏa Phần Thiên liên bất tận, dục hỏa Phượng Hoàng tái sinh phong!",
  },
  [ElementType.THO]: {
    element: ElementType.THO,
    skillName: "THIÊN BĂNG ĐỊA LIỆT",
    skillSubTitle: "BÀN CỔ TRẤN NHẠC CỰ LINH CHƯỞNG",
    runeLetter: "土",
    colorTheme: {
      primary: "#fb923c",
      secondary: "#f97316",
      glow: "rgba(251, 146, 60, 0.9)",
      border: "border-orange-500",
      textColor: "text-orange-300",
      bgGradient: "from-orange-950/80 via-slate-950/90 to-amber-950/80",
    },
    quote: "Đại địa chi linh thính ngô triệu, trấn sát vạn tà định càn khôn!",
  },
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  rot: number;
  vRot: number;
  type: "sword" | "leaf" | "ice" | "fire" | "rock" | "spark" | "ring";
}

interface ElementalUltimateVFXProps {
  element: ElementType;
  damageTotal: number;
  onComplete: () => void;
}

export const ElementalUltimateVFX: React.FC<ElementalUltimateVFXProps> = ({
  element,
  damageTotal,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const [phase, setPhase] = useState<"GATHERING" | "BURST" | "FINISH">("GATHERING");
  const [screenFlash, setScreenFlash] = useState<boolean>(false);
  const [shake, setShake] = useState<boolean>(false);

  const config = ELEMENTAL_ULTIMATES[element] || ELEMENTAL_ULTIMATES[ElementType.KIM];

  useEffect(() => {
    soundEffects.playBreakthrough();
    setTimeout(() => soundEffects.playAttack(), 500);
    setTimeout(() => soundEffects.playSkill(element), 1200);

    const timer1 = setTimeout(() => {
      setPhase("BURST");
      setScreenFlash(true);
      setShake(true);
      setTimeout(() => setScreenFlash(false), 250);
      setTimeout(() => setShake(false), 800);
    }, 1100);

    const timer2 = setTimeout(() => {
      setPhase("FINISH");
    }, 2500);

    const timer3 = setTimeout(() => {
      onComplete();
    }, 3200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [element, onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const particles: Particle[] = [];
    const startTime = Date.now();

    const spawnParticles = (type: Particle["type"], count: number, startX: number, startY: number, spread: number, speedMult: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 8 + 3) * speedMult;
        particles.push({
          x: startX + (Math.random() - 0.5) * spread,
          y: startY + (Math.random() - 0.5) * spread,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 12 + 6,
          life: 1.0,
          maxLife: Math.random() * 60 + 40,
          color: config.colorTheme.primary,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          type,
        });
      }
    };

    const loop = () => {
      ctx.clearRect(0, 0, width, height);
      const elapsed = Date.now() - startTime;
      const cx = width / 2;
      const cy = height / 2;

      // 1. Gathering phase (0ms - 1100ms): Inward swirling particles
      if (elapsed < 1100) {
        if (Math.random() < 0.8) {
          const spawnAngle = Math.random() * Math.PI * 2;
          const dist = Math.random() * 300 + 200;
          const px = cx + Math.cos(spawnAngle) * dist;
          const py = cy + Math.sin(spawnAngle) * dist;
          const toAngle = Math.atan2(cy - py, cx - px);
          const speed = 7 + Math.random() * 6;

          particles.push({
            x: px,
            y: py,
            vx: Math.cos(toAngle) * speed,
            vy: Math.sin(toAngle) * speed,
            size: Math.random() * 8 + 3,
            life: 1.0,
            maxLife: 30,
            color: config.colorTheme.primary,
            rot: spawnAngle,
            vRot: 0.1,
            type: "spark",
          });
        }

        // Draw Inward Energy Vortex
        ctx.save();
        ctx.strokeStyle = config.colorTheme.primary;
        ctx.lineWidth = 2;
        ctx.globalAlpha = Math.min(1, elapsed / 800);
        const radius = Math.max(20, 240 - (elapsed / 1100) * 180);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Pulsing sacred center seal
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Burst Phase (1100ms - 2500ms): Massive Outward Shockwave & Thematic Projectiles
      if (elapsed >= 1100 && elapsed < 1180) {
        // Spawn huge burst wave
        if (element === ElementType.KIM) {
          spawnParticles("sword", 90, cx, cy, 50, 1.8);
          spawnParticles("spark", 150, cx, cy, 30, 2.5);
        } else if (element === ElementType.MOC) {
          spawnParticles("leaf", 120, cx, cy, 60, 1.5);
          spawnParticles("spark", 100, cx, cy, 40, 2.0);
        } else if (element === ElementType.THUY) {
          spawnParticles("ice", 110, cx, cy, 50, 1.7);
          spawnParticles("spark", 120, cx, cy, 40, 2.2);
        } else if (element === ElementType.HOA) {
          spawnParticles("fire", 140, cx, cy, 70, 2.0);
          spawnParticles("spark", 160, cx, cy, 50, 2.8);
        } else {
          spawnParticles("rock", 100, cx, cy, 60, 1.6);
          spawnParticles("spark", 130, cx, cy, 40, 2.2);
        }
      }

      // Ongoing ambient elemental rain during burst
      if (elapsed >= 1100 && elapsed < 2600 && Math.random() < 0.6) {
        const dropX = Math.random() * width;
        const pType: Particle["type"] =
          element === ElementType.KIM ? "sword" :
          element === ElementType.MOC ? "leaf" :
          element === ElementType.THUY ? "ice" :
          element === ElementType.HOA ? "fire" : "rock";

        particles.push({
          x: dropX,
          y: -20,
          vx: (Math.random() - 0.5) * 4,
          vy: Math.random() * 12 + 8,
          size: Math.random() * 14 + 8,
          life: 1.0,
          maxLife: 60,
          color: config.colorTheme.primary,
          rot: Math.PI / 2 + (Math.random() - 0.5) * 0.4,
          vRot: 0.05,
          type: pType,
        });
      }

      // 3. Render and Update Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        p.life -= 1 / p.maxLife;

        if (p.life <= 0 || p.y > height + 50) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));

        if (p.type === "sword") {
          // Draw Glowing Golden Flying Sword
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = config.colorTheme.primary;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.5);
          ctx.lineTo(p.size * 0.4, p.size);
          ctx.lineTo(-p.size * 0.4, p.size);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Sword crossguard & hilt
          ctx.fillStyle = config.colorTheme.secondary;
          ctx.fillRect(-p.size * 0.6, p.size, p.size * 1.2, p.size * 0.3);
        } else if (p.type === "leaf") {
          // Draw Jade Green Leaf
          ctx.fillStyle = config.colorTheme.primary;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.6, Math.PI / 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === "ice") {
          // Draw Sharp Cyan Ice Crystal Spear
          ctx.fillStyle = "rgba(224, 242, 254, 0.95)";
          ctx.strokeStyle = config.colorTheme.primary;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.4);
          ctx.lineTo(p.size * 0.5, 0);
          ctx.lineTo(0, p.size * 1.4);
          ctx.lineTo(-p.size * 0.5, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (p.type === "fire") {
          // Draw Flickering Crimson Fire Embers
          ctx.fillStyle = config.colorTheme.primary;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === "rock") {
          // Draw Earth Monolith Shard
          ctx.fillStyle = config.colorTheme.primary;
          ctx.beginPath();
          ctx.moveTo(-p.size * 0.8, -p.size * 0.5);
          ctx.lineTo(p.size * 0.8, -p.size * 0.7);
          ctx.lineTo(p.size * 0.6, p.size * 0.8);
          ctx.lineTo(-p.size * 0.7, p.size * 0.6);
          ctx.closePath();
          ctx.fill();
        } else {
          // Glowing particle spark
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [config, element]);

  return (
    <div
      className={`fixed inset-0 z-50 pointer-events-none flex flex-col justify-between overflow-hidden select-none transition-all duration-300 ${
        shake ? "animate-heavy-shake" : ""
      }`}
    >
      {/* 1. Cinematic Black Letterbox Bars */}
      <div className="w-full h-16 sm:h-20 bg-black/95 border-b border-amber-500/30 z-20 flex items-center justify-between px-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
          <span className="text-xs font-mono font-black text-amber-400 uppercase tracking-widest">
            THẦN THÔNG TUYỆT KỸ KHỞI ĐỘNG
          </span>
        </div>
        <div className="text-caption font-mono text-slate-400 italic hidden sm:block">
          {config.quote}
        </div>
      </div>

      {/* 2. Fullscreen Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-10" />

      {/* 3. Screen Flash Overlay on Burst */}
      {screenFlash && (
        <div className="absolute inset-0 bg-white mix-blend-screen z-30 animate-slash-flash" />
      )}

      {/* 4. Ambient Colored Glow Overlay */}
      <div
        className={`absolute inset-0 bg-gradient-to-b ${config.colorTheme.bgGradient} opacity-60 mix-blend-color-dodge z-5`}
      />

      {/* 5. Center Calligraphy Banner & Elemental Seal */}
      <div className="relative z-20 flex flex-col items-center justify-center my-auto text-center px-4 animate-scale-up">
        {/* Sacred Element Rune Circle */}
        <div
          className={`w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 ${config.colorTheme.border} bg-slate-950/90 backdrop-blur-md flex items-center justify-center relative shadow-[0_0_50px_${config.colorTheme.glow}] animate-resonance-spin mb-4`}
        >
          <span
            className="text-4xl sm:text-5xl font-serif font-black"
            style={{ color: config.colorTheme.primary }}
          >
            {config.runeLetter}
          </span>
          <div className="absolute -inset-2 rounded-full border-2 border-dashed border-white/40 animate-spin" />
        </div>

        {/* Ultimate Skill Title */}
        <h1
          className={`text-3xl sm:text-5xl md:text-6xl font-serif font-black tracking-widest uppercase drop-shadow-[0_0_25px_${config.colorTheme.glow}] ${config.colorTheme.textColor} animate-pulse`}
        >
          {config.skillName}
        </h1>

        <h2 className="text-sm sm:text-base md:text-lg font-serif font-bold text-slate-200 tracking-wider mt-1 uppercase opacity-90">
          {config.skillSubTitle}
        </h2>

        {/* Dynamic Massive Damage Tag */}
        {phase === "BURST" && (
          <div className="mt-4 px-6 py-2 rounded-full bg-slate-950/90 border-2 border-amber-400 shadow-[0_0_30px_rgba(251,191,36,0.8)] animate-bounce">
            <span className="text-xs sm:text-sm font-serif text-amber-300 font-bold uppercase tracking-wider mr-2">
              Sát Thương Diệt Thế:
            </span>
            <span className="text-2xl sm:text-3xl font-mono font-black text-rose-400">
              {damageTotal.toLocaleString("vi-VN")} ST
            </span>
          </div>
        )}
      </div>

      {/* 6. Cinematic Bottom Letterbox Bar */}
      <div className="w-full h-16 sm:h-20 bg-black/95 border-t border-amber-500/30 z-20 flex items-center justify-between px-6 shadow-2xl">
        <div className="text-xs font-serif text-amber-300 font-bold">
          ☯️ LINH HẠCH TOÀN CẢNH PHÁT ĐỘNG
        </div>
        <div className="text-caption font-mono text-emerald-400 animate-pulse">
          ⚡ 100% CÔNG THÀNH TRẢM DIỆT YÊU MA ⚡
        </div>
      </div>
    </div>
  );
};

import React, { useMemo } from "react";
import { ElementType } from "../types";

export interface ElementalSoulResonanceProps {
  element: ElementType;
  x: number;
  y: number;
  playerWidth?: number;
  playerHeight?: number;
  isMeditating?: boolean;
  isActiveCombat?: boolean;
  className?: string;
  isHighIntensityResonance?: boolean;
  resonanceReason?: "CRIT" | "THAN_THONG" | null;
  logicalWidth?: number;
  logicalHeight?: number;
}

interface ElementAuraConfig {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
  speedMultiplier: number; // relative rotation/pulse speed
  particleCount: number;
  symbol: string;
  elementName: string;
  motes: string[];
}

const ELEMENT_CONFIGS: Record<ElementType, ElementAuraConfig> = {
  [ElementType.KIM]: {
    primaryColor: "#eab308", // Golden amber
    secondaryColor: "#fef08a",
    accentColor: "#ffffff",
    glowColor: "rgba(234, 179, 8, 0.45)",
    speedMultiplier: 0.85, // Fast, sharp
    particleCount: 12,
    symbol: "🗡️",
    elementName: "Kim Linh Phách",
    motes: ["✦", "✧", "⚡", "🗡️", "⋆"],
  },
  [ElementType.MOC]: {
    primaryColor: "#10b981", // Emerald green
    secondaryColor: "#6ee7b7",
    accentColor: "#34d399",
    glowColor: "rgba(16, 185, 129, 0.45)",
    speedMultiplier: 1.8, // Flowing, organic breath
    particleCount: 10,
    symbol: "🌱",
    elementName: "Mộc Linh Phách",
    motes: ["🍃", "🌸", "☘️", "✨", "❊"],
  },
  [ElementType.THUY]: {
    primaryColor: "#06b6d4", // Azure cyan
    secondaryColor: "#67e8f9",
    accentColor: "#a5f3fc",
    glowColor: "rgba(6, 182, 212, 0.45)",
    speedMultiplier: 1.4, // Undulating wave
    particleCount: 11,
    symbol: "❄️",
    elementName: "Thủy Linh Phách",
    motes: ["❄️", "💧", "🫧", "💠", "❅"],
  },
  [ElementType.HOA]: {
    primaryColor: "#f43f5e", // Crimson flame
    secondaryColor: "#fb7185",
    accentColor: "#f97316",
    glowColor: "rgba(244, 63, 94, 0.55)",
    speedMultiplier: 0.65, // Rapid, fiery flicker
    particleCount: 14,
    symbol: "🔥",
    elementName: "Hỏa Linh Phách",
    motes: ["🔥", "✨", "☄️", "💥", "▲"],
  },
  [ElementType.THO]: {
    primaryColor: "#f97316", // Amber ochre earth
    secondaryColor: "#fdba74",
    accentColor: "#e2e8f0",
    glowColor: "rgba(249, 115, 22, 0.45)",
    speedMultiplier: 2.5, // Heavy, grounded hum
    particleCount: 9,
    symbol: "🪨",
    elementName: "Thổ Linh Phách",
    motes: ["🪨", "⛰️", "🛡️", "⬡", "✦"],
  },
};

export const ElementalSoulResonance: React.FC<ElementalSoulResonanceProps> = ({
  element,
  x,
  y,
  playerWidth = 32,
  playerHeight = 48,
  isMeditating = false,
  isActiveCombat = true,
  className = "",
  isHighIntensityResonance = false,
  resonanceReason = null,
  logicalWidth,
  logicalHeight,
}) => {
  const config = ELEMENT_CONFIGS[element] || ELEMENT_CONFIGS[ElementType.KIM];

  // Pre-generate stable radial particles for this element
  const particles = useMemo(() => {
    const count = isHighIntensityResonance ? config.particleCount + 6 : config.particleCount;
    return Array.from({ length: count }).map((_, i) => {
      const angle = (i / count) * 2 * Math.PI;
      const radius = (isHighIntensityResonance ? 34 : 26) + (i % 3) * (isHighIntensityResonance ? 14 : 10);
      const mote = config.motes[i % config.motes.length];
      const delay = (i * (isHighIntensityResonance ? 0.1 : 0.2)).toFixed(2);
      const size = (isHighIntensityResonance ? 11 : 8) + (i % 3) * 3;
      return { angle, radius, mote, delay, size, id: i };
    });
  }, [element, config, isHighIntensityResonance]);

  const centerX = x + playerWidth / 2;
  const centerY = y + playerHeight / 2;

  // Animation duration computed from speedMultiplier (sped up during high-intensity resonance)
  const speedMult = isHighIntensityResonance ? config.speedMultiplier * 0.45 : config.speedMultiplier;
  const rotDuration = `${(4 * speedMult).toFixed(2)}s`;
  const pulseDuration = `${(2.2 * speedMult).toFixed(2)}s`;
  const counterRotDuration = `${(6 * speedMult).toFixed(2)}s`;

  return (
    <div
      id="elemental-soul-resonance-aura"
      className={`absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 z-[8] select-none transition-all duration-300 ${
        isHighIntensityResonance ? "scale-125 md:scale-135" : ""
      } ${className}`}
      style={{
        left: logicalWidth ? `${(centerX / logicalWidth) * 100}%` : `${centerX}px`,
        top: logicalHeight ? `${(centerY / logicalHeight) * 100}%` : `${centerY}px`,
        width: "120px",
        height: "120px",
      }}
    >
      {/* 0. High-Intensity Expanding Shockwave Rings */}
      {isHighIntensityResonance && (
        <>
          <div
            className="absolute inset-0 rounded-full border-2 animate-resonance-outer-ripple"
            style={{
              borderColor: config.primaryColor,
              boxShadow: `0 0 25px ${config.glowColor}`,
            }}
          />
          <div
            className="absolute inset-0 rounded-full border border-dashed animate-resonance-outer-ripple"
            style={{
              borderColor: config.secondaryColor,
              animationDelay: "0.45s",
              boxShadow: `0 0 35px ${config.secondaryColor}`,
            }}
          />
        </>
      )}

      {/* 1. Deep Radial Ambient Glow Background */}
      <div
        className={`absolute inset-0 rounded-full blur-xl transition-all duration-500 ${
          isHighIntensityResonance ? "animate-resonance-hyper-pulse" : ""
        }`}
        style={{
          background: `radial-gradient(circle, ${
            isHighIntensityResonance ? config.primaryColor : config.glowColor
          } 0%, rgba(0,0,0,0) 70%)`,
          transform: isHighIntensityResonance ? "scale(1.65)" : isMeditating ? "scale(1.4)" : "scale(1.1)",
          animation: isHighIntensityResonance
            ? "elemental-resonance-hyper-pulse 0.75s ease-in-out infinite"
            : `pulse ${pulseDuration} ease-in-out infinite`,
        }}
      />

      {/* 2. Outer Rotating Sacred Spirit Ring */}
      <div
        className={`absolute inset-1 rounded-full transition-all duration-300 ${
          isHighIntensityResonance ? "border-2 animate-resonance-fast-spin" : "border border-dashed"
        }`}
        style={{
          borderColor: config.secondaryColor,
          opacity: isHighIntensityResonance ? 1 : isMeditating ? 0.8 : 0.5,
          animation: isHighIntensityResonance
            ? "elemental-resonance-fast-spin 1.2s linear infinite"
            : `spin ${rotDuration} linear infinite`,
          boxShadow: isHighIntensityResonance
            ? `0 0 25px ${config.secondaryColor}, 0 0 45px ${config.primaryColor}`
            : `0 0 16px ${config.glowColor}`,
        }}
      />

      {/* 3. Inner Counter-Rotating Hexagram/Runic Ring */}
      <div
        className={`absolute inset-4 rounded-full border-dotted transition-all duration-300 ${
          isHighIntensityResonance ? "border-2 animate-resonance-counter-fast-spin" : "border"
        }`}
        style={{
          borderColor: config.primaryColor,
          opacity: isHighIntensityResonance ? 0.95 : 0.7,
          animation: isHighIntensityResonance
            ? "elemental-resonance-counter-fast-spin 1.5s linear infinite"
            : `spin ${counterRotDuration} linear infinite reverse`,
          boxShadow: isHighIntensityResonance ? `0 0 20px ${config.primaryColor}` : undefined,
        }}
      />

      {/* 4. Core Soul Lotus / Jewel Core */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300"
        style={{
          background: `radial-gradient(circle, #ffffff 15%, ${config.secondaryColor} 45%, ${config.primaryColor} 80%, transparent 100%)`,
          boxShadow: isHighIntensityResonance
            ? `0 0 30px #ffffff, 0 0 55px ${config.primaryColor}`
            : `0 0 20px ${config.primaryColor}, 0 0 40px ${config.glowColor}`,
          animation: `ping ${isHighIntensityResonance ? "0.9s" : pulseDuration} cubic-bezier(0, 0, 0.2, 1) infinite`,
          opacity: isHighIntensityResonance ? 0.85 : 0.4,
        }}
      />

      {/* 5. Persistent Orbiting Elemental Particle Motes */}
      {particles.map((p) => {
        const px = Math.cos(p.angle) * p.radius;
        const py = Math.sin(p.angle) * p.radius;

        return (
          <div
            key={`mote_${p.id}`}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-500 pointer-events-none"
            style={{
              transform: `translate(${px}px, ${py}px)`,
              animationName: "bounce",
              animationDuration: pulseDuration,
              animationTimingFunction: "ease-in-out",
              animationIterationCount: "infinite",
              animationDelay: `${p.delay}s`,
            }}
          >
            <span
              className={`inline-block drop-shadow-lg font-mono select-none ${
                isHighIntensityResonance ? "scale-125" : ""
              }`}
              style={{
                fontSize: `${p.size}px`,
                color: isHighIntensityResonance ? "#ffffff" : config.accentColor,
                textShadow: isHighIntensityResonance
                  ? `0 0 12px #ffffff, 0 0 20px ${config.primaryColor}`
                  : `0 0 8px ${config.primaryColor}`,
                opacity: isHighIntensityResonance ? 1 : isMeditating ? 0.95 : 0.75,
              }}
            >
              {p.mote}
            </span>
          </div>
        );
      })}

      {/* 6. High-Intensity Elemental Resonance Overhead Banner */}
      {isHighIntensityResonance && (
        <div
          className="absolute -top-7 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-caption font-black tracking-wide uppercase whitespace-nowrap border shadow-xl backdrop-blur-md animate-resonance-hyper-pulse flex items-center gap-1 z-20"
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.94)",
            borderColor: config.secondaryColor,
            color: config.secondaryColor,
            boxShadow: `0 0 16px ${config.primaryColor}, 0 0 28px ${config.glowColor}`,
          }}
        >
          <span>{config.symbol}</span>
          <span>CỘNG HƯỞNG {config.elementName.toUpperCase()}</span>
          <span className="text-amber-300 font-extrabold">
            [{resonanceReason === "THAN_THONG" ? "THẦN THÔNG" : "BẠO KÍCH"}]
          </span>
        </div>
      )}

      {/* 7. Subtle Resonance Tag for Player Confirmation during Meditation */}
      {isMeditating && !isHighIntensityResonance && (
        <div
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-caption font-serif font-black tracking-wider uppercase whitespace-nowrap border shadow-lg backdrop-blur-md"
          style={{
            backgroundColor: "rgba(2, 6, 23, 0.85)",
            borderColor: config.primaryColor,
            color: config.secondaryColor,
            boxShadow: `0 0 10px ${config.glowColor}`,
          }}
        >
          {config.elementName}
        </div>
      )}
    </div>
  );
};

export default ElementalSoulResonance;

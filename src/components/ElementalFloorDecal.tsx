import React from "react";
import { ElementType } from "../types";

export interface ElementalFloorDecalProps {
  element: ElementType;
  isInCombat: boolean;
  isMeditating?: boolean;
  showDecal?: boolean;
}

export const ElementalFloorDecal: React.FC<ElementalFloorDecalProps> = ({
  element,
  isInCombat,
  isMeditating = false,
  showDecal = true,
}) => {
  if (!showDecal || isMeditating || !isInCombat) return null;

  return (
    <div className="relative flex items-center justify-center select-none pointer-events-none animate-floor-entry">
      {/* 3D Perspective Projected Floor Decal Disk */}
      <div className="floor-decal-disk relative w-64 h-64 flex items-center justify-center">

        {/* =========================================================================
            1. KIM (METAL / GOLDEN BLADE ARRAY - VẠN KIẾM CƯƠNG TRẬN)
            ========================================================================= */}
        {element === ElementType.KIM && (
          <div className="relative w-full h-full flex items-center justify-center animate-floor-decal-pulse">
            {/* Ground Radial Light Pool */}
            <div
              className="absolute w-60 h-60 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(251, 191, 36, 0.45) 0%, rgba(245, 158, 11, 0.2) 55%, transparent 75%)",
                filter: "blur(4px)",
              }}
            />

            {/* Expanding Ground Shockwave Rings */}
            <div className="absolute w-64 h-64 rounded-full border-2 border-amber-400/80 animate-floor-wave-1" />
            <div className="absolute w-64 h-64 rounded-full border border-yellow-300/60 animate-floor-wave-2" />

            {/* Outer Spinning Golden Trigram Bagua Array */}
            <div className="absolute w-56 h-56 rounded-full border-2 border-dashed border-amber-400/90 animate-floor-spin-cw-slow flex items-center justify-center">
              <span className="absolute -top-3 text-caption font-bold text-amber-300">☰</span>
              <span className="absolute top-4 right-4 text-caption font-bold text-amber-300">☱</span>
              <span className="absolute -right-3 text-caption font-bold text-amber-300">☲</span>
              <span className="absolute bottom-4 right-4 text-caption font-bold text-amber-300">☳</span>
              <span className="absolute -bottom-3 text-caption font-bold text-amber-300">☴</span>
              <span className="absolute bottom-4 left-4 text-caption font-bold text-amber-300">☵</span>
              <span className="absolute -left-3 text-caption font-bold text-amber-300">☶</span>
              <span className="absolute top-4 left-4 text-caption font-bold text-amber-300">☷</span>
            </div>

            {/* Mid Radiating 8 Golden Spirit Swords Pointer Ring */}
            <div className="absolute w-44 h-44 rounded-full border border-amber-300/80 animate-floor-spin-ccw-mid flex items-center justify-center">
              <div className="absolute top-0 text-sm -translate-y-1/2 drop-shadow-[0_0_8px_#fde047]">🗡️</div>
              <div className="absolute bottom-0 text-sm translate-y-1/2 drop-shadow-[0_0_8px_#fde047]">🗡️</div>
              <div className="absolute left-0 text-sm -translate-x-1/2 drop-shadow-[0_0_8px_#fde047]">🗡️</div>
              <div className="absolute right-0 text-sm translate-x-1/2 drop-shadow-[0_0_8px_#fde047]">🗡️</div>
              <div className="absolute top-4 right-4 text-xs text-amber-300 font-bold">✦</div>
              <div className="absolute bottom-4 right-4 text-xs text-amber-300 font-bold">✦</div>
              <div className="absolute bottom-4 left-4 text-xs text-amber-300 font-bold">✦</div>
              <div className="absolute top-4 left-4 text-xs text-amber-300 font-bold">✦</div>
            </div>

            {/* Inner Metallic Crosshair & Sacred Octagram */}
            <div className="absolute w-32 h-32 rounded-full border-2 border-yellow-200/90 animate-floor-spin-cw-fast flex items-center justify-center shadow-[0_0_15px_rgba(251,191,36,0.8)]">
              <div className="w-24 h-24 rotate-45 border border-amber-300/70" />
              <div className="w-24 h-24 border border-amber-300/70" />
              <div className="absolute text-base text-yellow-100 animate-pulse font-serif font-black">
                ⚔️
              </div>
            </div>

            {/* Radiant Ground Sparkles */}
            <div className="absolute top-2 left-6 text-xs text-amber-200 animate-ping">✧</div>
            <div className="absolute bottom-3 right-8 text-xs text-yellow-300 animate-ping" style={{ animationDelay: "0.5s" }}>✦</div>
            <div className="absolute -top-2 right-10 text-caption text-amber-400 animate-ping" style={{ animationDelay: "1s" }}>⋆</div>
          </div>
        )}

        {/* =========================================================================
            2. MỘC (WOOD / VERDANT LOTUS LIFE ARRAY - SINH MỆNH LIÊN HOA TRẬN)
            ========================================================================= */}
        {element === ElementType.MOC && (
          <div className="relative w-full h-full flex items-center justify-center animate-floor-decal-pulse">
            {/* Ground Radial Light Pool */}
            <div
              className="absolute w-60 h-60 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(16, 185, 129, 0.45) 0%, rgba(5, 150, 105, 0.2) 55%, transparent 75%)",
                filter: "blur(4px)",
              }}
            />

            {/* Expanding Ground Vitality Rings */}
            <div className="absolute w-64 h-64 rounded-full border-2 border-emerald-400/80 animate-floor-wave-1" />
            <div className="absolute w-64 h-64 rounded-full border border-teal-300/60 animate-floor-wave-2" />

            {/* Outer Spiraling Ivy & Leaf Runes Ring */}
            <div className="absolute w-56 h-56 rounded-full border-2 border-dashed border-emerald-400/90 animate-floor-spin-cw-slow flex items-center justify-center">
              <span className="absolute -top-3 text-sm">🍃</span>
              <span className="absolute top-4 right-4 text-xs text-emerald-300">🌿</span>
              <span className="absolute -right-3 text-sm">🌸</span>
              <span className="absolute bottom-4 right-4 text-xs text-emerald-300">🌱</span>
              <span className="absolute -bottom-3 text-sm">🍃</span>
              <span className="absolute bottom-4 left-4 text-xs text-emerald-300">🌿</span>
              <span className="absolute -left-3 text-sm">🌸</span>
              <span className="absolute top-4 left-4 text-xs text-emerald-300">🌱</span>
            </div>

            {/* Mid Blossoming 8-Petal Jade Lotus Array */}
            <div className="absolute w-44 h-44 rounded-full border border-emerald-300/80 animate-floor-spin-ccw-mid flex items-center justify-center shadow-[0_0_15px_rgba(52,211,153,0.6)]">
              <div className="absolute w-36 h-36 border border-emerald-400/60 rounded-full rotate-45 border-dashed" />
              <div className="absolute top-1 text-xs text-emerald-200">☘️</div>
              <div className="absolute bottom-1 text-xs text-emerald-200">☘️</div>
              <div className="absolute left-1 text-xs text-emerald-200">☘️</div>
              <div className="absolute right-1 text-xs text-emerald-200">☘️</div>
            </div>

            {/* Inner Sacred Life Core Seed */}
            <div className="absolute w-28 h-28 rounded-full border-2 border-teal-200/90 animate-floor-spin-cw-fast flex items-center justify-center shadow-[0_0_18px_rgba(16,185,129,0.85)]">
              <div className="w-18 h-18 rounded-full border border-dashed border-emerald-300 animate-spin" />
              <div className="absolute text-base text-emerald-100 animate-pulse font-serif">
                🌺
              </div>
            </div>

            {/* Ascending Spore Sparks */}
            <div className="absolute top-3 left-8 text-xs text-emerald-200 animate-ping">❊</div>
            <div className="absolute bottom-4 right-10 text-xs text-teal-300 animate-ping" style={{ animationDelay: "0.6s" }}>✨</div>
            <div className="absolute top-8 right-6 text-caption text-green-300 animate-ping" style={{ animationDelay: "1.1s" }}>✧</div>
          </div>
        )}

        {/* =========================================================================
            3. THỦY (WATER / GLACIAL FROST ICE MATRIX - CỬU HÀN BĂNG PHÁCH TRẬN)
            ========================================================================= */}
        {element === ElementType.THUY && (
          <div className="relative w-full h-full flex items-center justify-center animate-floor-decal-pulse">
            {/* Ground Radial Glacial Pool */}
            <div
              className="absolute w-60 h-60 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(6, 182, 212, 0.45) 0%, rgba(14, 116, 144, 0.2) 55%, transparent 75%)",
                filter: "blur(4px)",
              }}
            />

            {/* Expanding Glacial Shockwave Rings */}
            <div className="absolute w-64 h-64 rounded-full border-2 border-cyan-400/80 animate-floor-wave-1" />
            <div className="absolute w-64 h-64 rounded-full border border-sky-300/60 animate-floor-wave-2" />

            {/* Outer 6-Pointed Snowflake Crystalline Ring */}
            <div className="absolute w-56 h-56 rounded-full border-2 border-dashed border-cyan-400/90 animate-floor-spin-cw-slow flex items-center justify-center">
              <span className="absolute -top-3 text-sm drop-shadow-[0_0_8px_#67e8f9]">❄️</span>
              <span className="absolute top-6 right-6 text-xs text-cyan-200">💠</span>
              <span className="absolute -right-3 text-sm drop-shadow-[0_0_8px_#67e8f9]">❄️</span>
              <span className="absolute bottom-6 right-6 text-xs text-cyan-200">💠</span>
              <span className="absolute -bottom-3 text-sm drop-shadow-[0_0_8px_#67e8f9]">❄️</span>
              <span className="absolute bottom-6 left-6 text-xs text-cyan-200">💠</span>
              <span className="absolute -left-3 text-sm drop-shadow-[0_0_8px_#67e8f9]">❄️</span>
              <span className="absolute top-6 left-6 text-xs text-cyan-200">💠</span>
            </div>

            {/* Mid Frost Rime & Ice Needle Array */}
            <div className="absolute w-44 h-44 rounded-full border border-sky-300/80 animate-floor-spin-ccw-mid flex items-center justify-center shadow-[0_0_16px_rgba(6,182,212,0.75)]">
              <div className="absolute w-36 h-36 border border-cyan-300/50 rotate-30" />
              <div className="absolute w-36 h-36 border border-cyan-300/50 rotate-60" />
              <div className="absolute top-1 text-xs text-cyan-200">💧</div>
              <div className="absolute bottom-1 text-xs text-cyan-200">💧</div>
              <div className="absolute left-1 text-xs text-cyan-200">🫧</div>
              <div className="absolute right-1 text-xs text-cyan-200">🫧</div>
            </div>

            {/* Inner Glacial Hexagram Heart */}
            <div className="absolute w-28 h-28 rounded-full border-2 border-cyan-200/90 animate-floor-spin-cw-fast flex items-center justify-center shadow-[0_0_20px_rgba(103,232,249,0.9)]">
              <div className="w-18 h-18 rotate-45 border border-sky-200 animate-pulse" />
              <div className="absolute text-base text-cyan-100 animate-pulse font-serif">
                💎
              </div>
            </div>

            {/* Drifting Frost Vapor Sparks */}
            <div className="absolute top-4 left-6 text-xs text-cyan-100 animate-ping">❅</div>
            <div className="absolute bottom-5 right-8 text-xs text-sky-200 animate-ping" style={{ animationDelay: "0.45s" }}>❄️</div>
            <div className="absolute top-9 right-8 text-caption text-cyan-300 animate-ping" style={{ animationDelay: "0.9s" }}>✧</div>
          </div>
        )}

        {/* =========================================================================
            4. HỎA (FIRE / MOLTEN MAGMA VOLCANO ARRAY - LIỆT DIỄM MA VỰC TRẬN)
            ========================================================================= */}
        {element === ElementType.HOA && (
          <div className="relative w-full h-full flex items-center justify-center animate-floor-decal-pulse">
            {/* Ground Radial Molten Core Pool */}
            <div
              className="absolute w-60 h-60 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(239, 68, 68, 0.5) 0%, rgba(249, 115, 22, 0.25) 55%, transparent 75%)",
                filter: "blur(4px)",
              }}
            />

            {/* Expanding Plasma Heat Shockwave Rings */}
            <div className="absolute w-64 h-64 rounded-full border-2 border-rose-500/85 animate-floor-wave-1" />
            <div className="absolute w-64 h-64 rounded-full border border-amber-400/65 animate-floor-wave-2" />

            {/* Outer Flaming Solar Wheel Ring */}
            <div className="absolute w-56 h-56 rounded-full border-2 border-dashed border-rose-500/90 animate-floor-spin-cw-slow flex items-center justify-center">
              <span className="absolute -top-3 text-sm drop-shadow-[0_0_8px_#f43f5e]">🔥</span>
              <span className="absolute top-5 right-5 text-xs text-amber-300">💥</span>
              <span className="absolute -right-3 text-sm drop-shadow-[0_0_8px_#f43f5e]">☄️</span>
              <span className="absolute bottom-5 right-5 text-xs text-amber-300">💥</span>
              <span className="absolute -bottom-3 text-sm drop-shadow-[0_0_8px_#f43f5e]">🔥</span>
              <span className="absolute bottom-5 left-5 text-xs text-amber-300">💥</span>
              <span className="absolute -left-3 text-sm drop-shadow-[0_0_8px_#f43f5e]">☄️</span>
              <span className="absolute top-5 left-5 text-xs text-amber-300">💥</span>
            </div>

            {/* Mid Molten Lava Fissure Star */}
            <div className="absolute w-44 h-44 rounded-full border border-orange-400/80 animate-floor-spin-ccw-mid flex items-center justify-center shadow-[0_0_18px_rgba(244,63,94,0.8)]">
              <div className="absolute w-36 h-36 border border-rose-400/60 rotate-45 border-dotted" />
              <div className="absolute top-1 text-xs text-amber-300">▲</div>
              <div className="absolute bottom-1 text-xs text-amber-300">▲</div>
              <div className="absolute left-1 text-xs text-amber-300">▲</div>
              <div className="absolute right-1 text-xs text-amber-300">▲</div>
            </div>

            {/* Inner Incandescent Core Cauldron */}
            <div className="absolute w-28 h-28 rounded-full border-2 border-amber-300/90 animate-floor-spin-cw-fast flex items-center justify-center shadow-[0_0_22px_rgba(239,68,68,1)]">
              <div className="w-18 h-18 rounded-full bg-gradient-to-t from-rose-600/40 to-amber-400/40 animate-pulse blur-xs" />
              <div className="absolute text-base text-yellow-100 animate-pulse font-serif">
                🌋
              </div>
            </div>

            {/* Sputtering Volcano Sparks */}
            <div className="absolute top-3 left-6 text-xs text-rose-300 animate-ping">🔥</div>
            <div className="absolute bottom-4 right-7 text-xs text-amber-300 animate-ping" style={{ animationDelay: "0.4s" }}>⚡</div>
            <div className="absolute top-7 right-8 text-caption text-orange-400 animate-ping" style={{ animationDelay: "0.8s" }}>✧</div>
          </div>
        )}

        {/* =========================================================================
            5. THỔ (EARTH / BASTION MONOLITH AEGIS ARRAY - BÀN THẠCH HỘ THỂ TRẬN)
            ========================================================================= */}
        {element === ElementType.THO && (
          <div className="relative w-full h-full flex items-center justify-center animate-floor-decal-pulse">
            {/* Ground Radial Earth Core Pool */}
            <div
              className="absolute w-60 h-60 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(249, 115, 22, 0.45) 0%, rgba(194, 65, 12, 0.2) 55%, transparent 75%)",
                filter: "blur(4px)",
              }}
            />

            {/* Expanding Tectonic Bastion Shockwave Rings */}
            <div className="absolute w-64 h-64 rounded-full border-2 border-orange-500/85 animate-floor-wave-1" />
            <div className="absolute w-64 h-64 rounded-full border border-amber-400/65 animate-floor-wave-2" />

            {/* Outer Octagonal Bastion Monolith Plate */}
            <div className="absolute w-56 h-56 rounded-full border-2 border-dashed border-orange-500/90 animate-floor-spin-cw-slow flex items-center justify-center">
              <span className="absolute -top-3 text-sm drop-shadow-[0_0_8px_#f97316]">🪨</span>
              <span className="absolute top-5 right-5 text-xs text-amber-300">⬡</span>
              <span className="absolute -right-3 text-sm drop-shadow-[0_0_8px_#f97316]">🛡️</span>
              <span className="absolute bottom-5 right-5 text-xs text-amber-300">⬡</span>
              <span className="absolute -bottom-3 text-sm drop-shadow-[0_0_8px_#f97316]">⛰️</span>
              <span className="absolute bottom-5 left-5 text-xs text-amber-300">⬡</span>
              <span className="absolute -left-3 text-sm drop-shadow-[0_0_8px_#f97316]">🪨</span>
              <span className="absolute top-5 left-5 text-xs text-amber-300">⬡</span>
            </div>

            {/* Mid Geomantic Interlocking Stone Slabs */}
            <div className="absolute w-44 h-44 rounded-full border border-amber-400/80 animate-floor-spin-ccw-mid flex items-center justify-center shadow-[0_0_16px_rgba(249,115,22,0.75)]">
              <div className="absolute w-36 h-36 border-2 border-amber-300/50 rotate-45" />
              <div className="absolute w-36 h-36 border border-orange-400/50" />
              <div className="absolute top-1 text-xs text-amber-200">⬢</div>
              <div className="absolute bottom-1 text-xs text-amber-200">⬢</div>
              <div className="absolute left-1 text-xs text-amber-200">⬢</div>
              <div className="absolute right-1 text-xs text-amber-200">⬢</div>
            </div>

            {/* Inner Ancient Tectonic Core */}
            <div className="absolute w-28 h-28 rounded-full border-2 border-amber-200/90 animate-floor-spin-cw-fast flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.85)]">
              <div className="w-18 h-18 rotate-45 border-2 border-orange-400 animate-pulse" />
              <div className="absolute text-base text-amber-100 animate-pulse font-serif">
                🏰
              </div>
            </div>

            {/* Rising Mineral Dust Particles */}
            <div className="absolute top-4 left-6 text-xs text-amber-300 animate-ping">✦</div>
            <div className="absolute bottom-5 right-8 text-xs text-orange-200 animate-ping" style={{ animationDelay: "0.5s" }}>✧</div>
            <div className="absolute top-8 right-6 text-caption text-amber-400 animate-ping" style={{ animationDelay: "1s" }}>⋆</div>
          </div>
        )}
      </div>

      {/* Floating Floor Decal Realm Name Tag / Indicator beneath player */}
      <div className="absolute -bottom-4 z-20 flex items-center justify-center pointer-events-none">
        <div
          className={`px-2.5 py-0.5 rounded-full backdrop-blur-md border text-caption font-serif font-black tracking-wider flex items-center gap-1.5 shadow-lg animate-pulse ${
            element === ElementType.KIM
              ? "bg-amber-950/85 border-amber-400/80 text-amber-300 shadow-amber-500/30"
              : element === ElementType.MOC
              ? "bg-emerald-950/85 border-emerald-400/80 text-emerald-300 shadow-emerald-500/30"
              : element === ElementType.THUY
              ? "bg-cyan-950/85 border-cyan-400/80 text-cyan-300 shadow-cyan-500/30"
              : element === ElementType.HOA
              ? "bg-rose-950/85 border-rose-500/80 text-rose-300 shadow-rose-500/30"
              : "bg-orange-950/85 border-orange-500/80 text-orange-300 shadow-orange-500/30"
          }`}
        >
          <span>
            {element === ElementType.KIM ? "🗡️" :
             element === ElementType.MOC ? "🍃" :
             element === ElementType.THUY ? "❄️" :
             element === ElementType.HOA ? "🔥" : "🛡️"}
          </span>
          <span>
            {element === ElementType.KIM ? "VẠN KIẾM CƯƠNG TRẬN" :
             element === ElementType.MOC ? "SINH MỆNH LIÊN HOA TRẬN" :
             element === ElementType.THUY ? "CỬU HÀN BĂNG PHÁCH TRẬN" :
             element === ElementType.HOA ? "LIỆT DIỄM MA VỰC TRẬN" : "BÀN THẠCH HỘ THỂ TRẬN"}
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Navigation,
  Radio,
  Eye,
  Target,
  Activity,
  Sparkles,
  Layers,
} from "lucide-react";
import { ElementType } from "../types";
import { soundEffects } from "../utils/SoundEffects";

export interface RadarTarget {
  id: string;
  name: string;
  type: "BOSS" | "ELITE" | "MINION" | "TREASURE" | "SHRINE";
  x: number; // local dungeon coords (-100 to 100)
  y: number; // local dungeon coords (-100 to 100)
  element?: ElementType;
  discovered: boolean;
  defeated?: boolean;
}

export interface DungeonRoomNode {
  id: string;
  name: string;
  description: string;
  x: number;
  y: number;
  type: "ENTRANCE" | "CORRIDOR" | "CHAMBER" | "TREASURE_ROOM" | "BOSS_LAIR";
  isCleared: boolean;
  enemiesCount: number;
  hasChest?: boolean;
}

interface BossRadarMiniMapProps {
  dungeonName: string;
  bossName: string;
  bossHp: number;
  maxBossHp: number;
  isBossDefeated: boolean;
  difficultyName: string;
  primaryElement: ElementType;
  counterElement?: ElementType;
  onExploreRoom?: (room: DungeonRoomNode) => void;
  onQuickSensePing?: () => void;
}

export const BossRadarMiniMap: React.FC<BossRadarMiniMapProps> = ({
  dungeonName,
  bossName,
  bossHp,
  maxBossHp,
  isBossDefeated,
  difficultyName,
  primaryElement,
  counterElement,
  onExploreRoom,
  onQuickSensePing,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Player position in local dungeon coordinates (-80 to 80)
  const [playerPos, setPlayerPos] = useState<{ x: number; y: number }>({ x: -45, y: 50 });
  const [activeTab, setActiveTab] = useState<"RADAR" | "ROOMS_GRID">("RADAR");
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [radarPulseCount, setRadarPulseCount] = useState<number>(0);
  const [selectedTarget, setSelectedTarget] = useState<RadarTarget | null>(null);
  const [radarZoom, setRadarZoom] = useState<number>(1.0);

  // Dungeon Room Nodes for spatial chamber exploration
  const [rooms, setRooms] = useState<DungeonRoomNode[]>([
    {
      id: "room_1",
      name: "Cổng Vào Bí Cảnh",
      description: "Cửa động linh khí hỗn loạn, sương mù che phủ tầm nhìn.",
      x: -45,
      y: 50,
      type: "ENTRANCE",
      isCleared: true,
      enemiesCount: 0,
    },
    {
      id: "room_2",
      name: "Hành Lang Âm Phong",
      description: "Hành lang đá u tối rải rác xương tàn của tu sĩ cổ đại.",
      x: -15,
      y: 20,
      type: "CORRIDOR",
      isCleared: false,
      enemiesCount: 3,
    },
    {
      id: "room_3",
      name: "Tàng Dược Mật Thất",
      description: "Một góc động phủ ẩn giấu rương linh thảo ngàn năm.",
      x: 35,
      y: 35,
      type: "TREASURE_ROOM",
      isCleared: false,
      enemiesCount: 1,
      hasChest: true,
    },
    {
      id: "room_4",
      name: "Tế Đàn Huyết Lôi Trận",
      description: "Cấm chế đại trận tụ tập oán khí nồng đậm canh giữ.",
      x: 10,
      y: -25,
      type: "CHAMBER",
      isCleared: false,
      enemiesCount: 2,
    },
    {
      id: "room_5",
      name: `Sào Huyệt ${bossName}`,
      description: "Tâm điểm yêu khí ngút trời, nơi trùm bí cảnh đang trấn thủ!",
      x: 48,
      y: -60,
      type: "BOSS_LAIR",
      isCleared: isBossDefeated,
      enemiesCount: isBossDefeated ? 0 : 1,
    },
  ]);

  const [currentRoomId, setCurrentRoomId] = useState<string>("room_1");

  // Dynamic targets inside dungeon map
  const [targets, setTargets] = useState<RadarTarget[]>([
    {
      id: "target_boss",
      name: bossName,
      type: "BOSS",
      x: 48,
      y: -60,
      element: primaryElement,
      discovered: true,
      defeated: isBossDefeated,
    },
    {
      id: "target_elite",
      name: "Hộ Trận Quỷ Tướng",
      type: "ELITE",
      x: 10,
      y: -25,
      element: primaryElement,
      discovered: true,
      defeated: false,
    },
    {
      id: "target_mob1",
      name: "U Hồn Tuần Thú",
      type: "MINION",
      x: -15,
      y: 20,
      discovered: true,
      defeated: false,
    },
    {
      id: "target_mob2",
      name: "U Hồn Huyết Tốt",
      type: "MINION",
      x: -8,
      y: 10,
      discovered: false,
      defeated: false,
    },
    {
      id: "target_chest",
      name: "Rương Bí Bảo Ẩn",
      type: "TREASURE",
      x: 35,
      y: 35,
      discovered: false,
      defeated: false,
    },
  ]);

  // Sync defeated state
  useEffect(() => {
    setTargets((prev) =>
      prev.map((t) => (t.type === "BOSS" ? { ...t, defeated: isBossDefeated } : t))
    );
    setRooms((prev) =>
      prev.map((r) => (r.type === "BOSS_LAIR" ? { ...r, isCleared: isBossDefeated } : r))
    );
  }, [isBossDefeated]);

  // Find boss target
  const bossTarget = useMemo(() => targets.find((t) => t.type === "BOSS") || targets[0], [targets]);

  // Calculate distance & bearing angle from player to Boss
  const { distanceTruong, distanceMeters, bearingDeg, directionText, threatLevel } = useMemo(() => {
    const dx = bossTarget.x - playerPos.x;
    const dy = bossTarget.y - playerPos.y; // Cartesian Y (up is negative in screen, positive in math)
    const rawDist = Math.sqrt(dx * dx + dy * dy);

    // Scaling: 1 unit ~ 0.8 Trượng (~ 2.5 meters)
    const dTruong = Math.max(1, Math.round(rawDist * 0.8 * 10) / 10);
    const dMeters = Math.max(3, Math.round(rawDist * 2.4));

    // Bearing angle: 0 deg = North (up, -y), 90 deg = East (+x), 180 deg = South (+y), 270 deg = West (-x)
    let rad = Math.atan2(dx, -dy);
    let deg = (rad * 180) / Math.PI;
    if (deg < 0) deg += 360;

    let dirLabel = "Bắc";
    if (deg >= 22.5 && deg < 67.5) dirLabel = "Đông Bắc";
    else if (deg >= 67.5 && deg < 112.5) dirLabel = "Đông";
    else if (deg >= 112.5 && deg < 157.5) dirLabel = "Đông Nam";
    else if (deg >= 157.5 && deg < 202.5) dirLabel = "Nam";
    else if (deg >= 202.5 && deg < 247.5) dirLabel = "Tây Nam";
    else if (deg >= 247.5 && deg < 292.5) dirLabel = "Tây";
    else if (deg >= 292.5 && deg < 337.5) dirLabel = "Tây Bắc";

    let threat: "SAFE" | "ALERT" | "DANGER" = "SAFE";
    if (isBossDefeated) {
      threat = "SAFE";
    } else if (dMeters <= 35) {
      threat = "DANGER";
    } else if (dMeters <= 85) {
      threat = "ALERT";
    }

    return {
      distanceTruong: dTruong,
      distanceMeters: dMeters,
      bearingDeg: Math.round(deg),
      directionText: dirLabel,
      threatLevel: threat,
    };
  }, [playerPos, bossTarget, isBossDefeated]);

  // Radar sweep animation angle
  const sweepAngleRef = useRef<number>(0);
  const rippleWavesRef = useRef<Array<{ radius: number; maxRadius: number; alpha: number }>>([]);

  // Trigger Sense Ping
  const handlePingSense = () => {
    soundEffects.playClick();
    setRadarPulseCount((prev) => prev + 1);

    // Reveal hidden targets within sensing range
    setTargets((prev) =>
      prev.map((t) => {
        const d = Math.hypot(t.x - playerPos.x, t.y - playerPos.y);
        if (d < 120) return { ...t, discovered: true };
        return t;
      })
    );

    rippleWavesRef.current.push({
      radius: 5,
      maxRadius: 110,
      alpha: 1.0,
    });

    if (onQuickSensePing) onQuickSensePing();
  };

  // Switch / Move to room
  const handleMoveToRoom = (room: DungeonRoomNode) => {
    soundEffects.playClick();
    setPlayerPos({ x: room.x, y: room.y });
    setCurrentRoomId(room.id);
    if (onExploreRoom) onExploreRoom(room);
  };

  // Canvas radar animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const maxRadius = Math.min(centerX, centerY) - 8;

      ctx.clearRect(0, 0, width, height);

      // Background radar screen
      const bgGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, maxRadius);
      bgGrad.addColorStop(0, "#090d16");
      bgGrad.addColorStop(0.7, "#050811");
      bgGrad.addColorStop(1, "#020408");
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, maxRadius, 0, Math.PI * 2);
      ctx.fill();

      // Outer Bezel Ring
      ctx.strokeStyle = "#4c1d95";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.strokeStyle = "rgba(168, 85, 247, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(centerX, centerY, maxRadius - 2, 0, Math.PI * 2);
      ctx.stroke();

      // Concentric Radar Distance Rings
      const ringSteps = [0.25, 0.5, 0.75, 1.0];
      ringSteps.forEach((step, idx) => {
        const r = maxRadius * step;
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.strokeStyle = idx === 3 ? "rgba(192, 132, 252, 0.4)" : "rgba(139, 92, 246, 0.15)";
        ctx.lineWidth = 1;
        ctx.setLineDash(idx % 2 === 0 ? [3, 4] : []);
        ctx.stroke();
        ctx.setLineDash([]);

        // Ring distance labels (Trượng)
        const distVal = Math.round(step * 100 * 0.8);
        ctx.fillStyle = "rgba(168, 85, 247, 0.45)";
        ctx.font = "8px monospace";
        ctx.fillText(`${distVal}t`, centerX + 4, centerY - r + 9);
      });

      // Crosshair Axes (N, S, E, W)
      ctx.strokeStyle = "rgba(168, 85, 247, 0.2)";
      ctx.lineWidth = 1;

      // Vertical
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - maxRadius);
      ctx.lineTo(centerX, centerY + maxRadius);
      ctx.stroke();

      // Horizontal
      ctx.beginPath();
      ctx.moveTo(centerX - maxRadius, centerY);
      ctx.lineTo(centerX + maxRadius, centerY);
      ctx.stroke();

      // Cardinal Labels on Radar Rim
      ctx.font = "bold 9px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillStyle = "#e9d5ff";
      ctx.fillText("BẮC (N)", centerX, centerY - maxRadius + 10);
      ctx.fillText("NAM (S)", centerX, centerY + maxRadius - 10);
      ctx.fillText("TÂY (W)", centerX - maxRadius + 14, centerY);
      ctx.fillText("ĐÔNG (E)", centerX + maxRadius - 14, centerY);

      // Rotating Radar Beam Sweep (Clockwise)
      sweepAngleRef.current = (sweepAngleRef.current + 0.035) % (Math.PI * 2);
      const sweepAngle = sweepAngleRef.current;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, maxRadius, sweepAngle - 0.45, sweepAngle);
      ctx.closePath();

      const sweepGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, maxRadius);
      sweepGrad.addColorStop(0, "rgba(192, 132, 252, 0.45)");
      sweepGrad.addColorStop(0.5, "rgba(168, 85, 247, 0.25)");
      sweepGrad.addColorStop(1, "rgba(147, 51, 234, 0.02)");
      ctx.fillStyle = sweepGrad;
      ctx.fill();

      // Lead sweep line
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(
        centerX + Math.cos(sweepAngle) * maxRadius,
        centerY + Math.sin(sweepAngle) * maxRadius
      );
      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#e879f9";
      ctx.shadowBlur = 8;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Sonar Ripple Waves from ping
      for (let i = rippleWavesRef.current.length - 1; i >= 0; i--) {
        const wave = rippleWavesRef.current[i];
        wave.radius += 2.2;
        wave.alpha -= 0.02;

        if (wave.alpha <= 0 || wave.radius >= maxRadius) {
          rippleWavesRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, wave.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(234, 179, 8, ${wave.alpha})`;
        ctx.lineWidth = 2;
        ctx.shadowColor = "#facc15";
        ctx.shadowBlur = 6;
        ctx.stroke();
        ctx.restore();
      }

      // Render Targets relative to player position (Radar is player-centered)
      const scale = (maxRadius * 0.85) / 100; // coordinate scaling

      targets.forEach((target) => {
        if (!target.discovered && target.type !== "BOSS") return;

        const relX = (target.x - playerPos.x) * scale;
        const relY = (target.y - playerPos.y) * scale;

        // Clip to radar circle if outside
        const distFromCenter = Math.hypot(relX, relY);
        let screenX = centerX + relX;
        let screenY = centerY + relY;

        const isClipped = distFromCenter > maxRadius - 12;
        if (isClipped) {
          const angle = Math.atan2(relY, relX);
          screenX = centerX + Math.cos(angle) * (maxRadius - 12);
          screenY = centerY + Math.sin(angle) * (maxRadius - 12);
        }

        // Check if radar sweep just passed over target to brighten
        const targetAngle = (Math.atan2(relY, relX) + Math.PI * 2) % (Math.PI * 2);
        const angleDiff = Math.abs(sweepAngle - targetAngle);
        const isSwept = angleDiff < 0.35 || angleDiff > Math.PI * 2 - 0.35;

        ctx.save();

        if (target.type === "BOSS") {
          // BOSS BLIP: Glowing pulsating skull marker
          const pulse = target.defeated ? 0 : Math.sin(Date.now() / 180) * 2;
          const bossRadius = 7 + pulse;

          // Glowing aura
          ctx.beginPath();
          ctx.arc(screenX, screenY, bossRadius + 4, 0, Math.PI * 2);
          ctx.fillStyle = target.defeated
            ? "rgba(100, 116, 139, 0.3)"
            : isSwept
            ? "rgba(239, 68, 68, 0.6)"
            : "rgba(220, 38, 38, 0.35)";
          ctx.shadowColor = target.defeated ? "#64748b" : "#ef4444";
          ctx.shadowBlur = target.defeated ? 2 : 14;
          ctx.fill();

          // Core Boss Blip
          ctx.beginPath();
          ctx.arc(screenX, screenY, bossRadius, 0, Math.PI * 2);
          ctx.fillStyle = target.defeated ? "#64748b" : "#f43f5e";
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Boss Label
          ctx.fillStyle = target.defeated ? "#94a3b8" : "#fda4af";
          ctx.font = "bold 9px serif";
          ctx.textAlign = "center";
          ctx.fillText(
            target.defeated ? "👑 ĐÃ DIỆT" : `👹 ${target.name}`,
            screenX,
            screenY - bossRadius - 4
          );

          // Line to boss if in danger zone
          if (!target.defeated && threatLevel === "DANGER") {
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(screenX, screenY);
            ctx.strokeStyle = "rgba(239, 68, 68, 0.3)";
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 2]);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        } else if (target.type === "ELITE") {
          // ELITE Guardian
          ctx.beginPath();
          ctx.arc(screenX, screenY, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#f59e0b";
          ctx.shadowColor = "#fbbf24";
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = "#fde68a";
          ctx.font = "8px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("⚔️ Hộ Trận", screenX, screenY - 8);
        } else if (target.type === "TREASURE") {
          // Treasure Chest blip
          ctx.beginPath();
          ctx.arc(screenX, screenY, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = "#38bdf8";
          ctx.shadowColor = "#38bdf8";
          ctx.shadowBlur = 6;
          ctx.fill();

          ctx.fillStyle = "#bae6fd";
          ctx.font = "8px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("🎁 Rương", screenX, screenY - 7);
        } else {
          // Minion Blip
          ctx.beginPath();
          ctx.arc(screenX, screenY, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = "#a855f7";
          ctx.fill();
        }

        ctx.restore();
      });

      // CENTER PLAYER INDICATOR (Daoist / Spiritual Avatar)
      ctx.save();
      ctx.translate(centerX, centerY);

      // Player directional halo
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#06b6d4";
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Inner Lotus Core
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      // Heading orientation pointer
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(3.5, -4);
      ctx.lineTo(-3.5, -4);
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [playerPos, targets, threatLevel]);

  return (
    <div
      id="boss-radar-container"
      className="w-full bg-slate-950/90 border border-purple-500/40 rounded-2xl p-4 shadow-2xl backdrop-blur-md flex flex-col gap-3 transition-all duration-300 relative overflow-hidden"
    >
      {/* Ambient background glow matching dungeon danger level */}
      <div
        className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
          isBossDefeated
            ? "bg-emerald-500/10"
            : threatLevel === "DANGER"
            ? "bg-rose-600/25 animate-pulse"
            : threatLevel === "ALERT"
            ? "bg-amber-500/15"
            : "bg-purple-600/15"
        }`}
      />

      {/* Title & Radar Navigation Bar */}
      <div className="flex items-center justify-between border-b border-purple-500/20 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30">
            <Radio className="w-4 h-4 animate-pulse text-purple-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-black text-xs text-purple-200 uppercase tracking-wide">
                BẢN ĐỒ THẦN THỨC & RADAR TRÙM BÍ CẢNH
              </h3>
              <span
                className={`px-2 py-0.2 text-caption font-mono font-bold rounded border uppercase ${
                  isBossDefeated
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : threatLevel === "DANGER"
                    ? "bg-rose-500/25 text-rose-300 border-rose-500/50 animate-pulse"
                    : threatLevel === "ALERT"
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : "bg-purple-500/20 text-purple-300 border-purple-500/30"
                }`}
              >
                {isBossDefeated
                  ? "BÍ CẢNH ĐÃ BÌNH ĐỊNH"
                  : threatLevel === "DANGER"
                  ? "CỰC KỲ NGUY HIỂM"
                  : threatLevel === "ALERT"
                  ? "ĐANG TIẾP CẬN BOSS"
                  : "AN TOÀN"}
              </span>
            </div>
            <p className="text-caption text-slate-400 font-mono">
              Định vị tọa độ • Quét yêu khí • Dò tìm phương hướng Boss
            </p>
          </div>
        </div>

        {/* Radar Modes Switch Tabs */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
          <button
            id="tab-radar-360"
            onClick={() => {
              soundEffects.playClick();
              setActiveTab("RADAR");
            }}
            aria-label="Chuyển chế độ Radar 360 độ"
            className={`px-2.5 py-1 rounded-lg text-caption font-serif font-bold transition flex items-center gap-1 cursor-pointer ${
              activeTab === "RADAR"
                ? "bg-purple-600 text-white shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Radio className="w-3 h-3" /> Radar 360°
          </button>
          <button
            id="tab-radar-rooms"
            onClick={() => {
              soundEffects.playClick();
              setActiveTab("ROOMS_GRID");
            }}
            aria-label="Chuyển chế độ Sơ đồ mật thất"
            className={`px-2.5 py-1 rounded-lg text-caption font-serif font-bold transition flex items-center gap-1 cursor-pointer ${
              activeTab === "ROOMS_GRID"
                ? "bg-purple-600 text-white shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Layers className="w-3 h-3" /> Động Phủ Grid
          </button>
        </div>
      </div>

      {/* TOP BOSS RADAR HUD (Direction Arrow, Distance, Spiritual Pressure Bar) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl font-mono text-xs">
        {/* 1. Celestial Direction Needle */}
        <div className="flex items-center gap-2.5 bg-slate-950/80 p-2 rounded-lg border border-purple-500/20">
          <div className="relative w-10 h-10 rounded-full bg-purple-950/60 border border-purple-500/40 flex items-center justify-center shadow-inner shrink-0">
            <Navigation
              className={`w-5 h-5 text-rose-400 transition-transform duration-300 drop-shadow-[0_0_8px_rgba(244,63,94,0.8)] ${
                isBossDefeated ? "text-emerald-400" : ""
              }`}
              style={{ transform: `rotate(${bearingDeg}deg)` }}
            />
            <span className="absolute text-caption font-bold text-slate-500 -top-1">N</span>
          </div>
          <div>
            <span className="text-caption text-slate-400 font-serif block">Phương Hướng Boss:</span>
            <div className="flex items-center gap-1">
              <span className="font-bold text-amber-300 text-xs">{directionText}</span>
              <span className="text-caption text-slate-400 font-mono">({bearingDeg}°)</span>
            </div>
          </div>
        </div>

        {/* 2. Real-Time Distance Tracker */}
        <div className="flex items-center gap-2.5 bg-slate-950/80 p-2 rounded-lg border border-purple-500/20">
          <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
            <Target
              className={`w-5 h-5 ${
                isBossDefeated
                  ? "text-emerald-400"
                  : threatLevel === "DANGER"
                  ? "text-rose-400 animate-bounce"
                  : "text-amber-400"
              }`}
            />
          </div>
          <div>
            <span className="text-caption text-slate-400 font-serif block">Khoảng Cách:</span>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`font-black text-sm font-mono ${
                  isBossDefeated
                    ? "text-emerald-300"
                    : threatLevel === "DANGER"
                    ? "text-rose-400 animate-pulse font-black"
                    : "text-purple-200"
                }`}
              >
                {isBossDefeated ? "0 Trượng" : `${distanceTruong} Trượng`}
              </span>
              <span className="text-caption text-slate-400">
                ({isBossDefeated ? "Đã Triệt Hạ" : `~${distanceMeters}m`})
              </span>
            </div>
          </div>
        </div>

        {/* 3. Spiritual Sense & Pressure Gauge */}
        <div className="flex flex-col justify-center bg-slate-950/80 p-2 rounded-lg border border-purple-500/20">
          <div className="flex justify-between items-center text-caption mb-1">
            <span className="text-slate-400 font-serif flex items-center gap-1">
              <Activity className="w-3 h-3 text-rose-400" /> Khí Áp Yêu Ma:
            </span>
            <span
              className={`font-bold font-mono ${
                isBossDefeated
                  ? "text-emerald-400"
                  : threatLevel === "DANGER"
                  ? "text-rose-400"
                  : "text-amber-300"
              }`}
            >
              {isBossDefeated ? "Thanh Tịnh" : `${Math.max(10, Math.min(100, 100 - distanceMeters))}%`}
            </span>
          </div>
          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                isBossDefeated
                  ? "bg-emerald-500"
                  : threatLevel === "DANGER"
                  ? "bg-gradient-to-r from-rose-600 to-red-500 animate-pulse"
                  : "bg-gradient-to-r from-purple-600 to-amber-500"
              }`}
              style={{
                width: isBossDefeated
                  ? "100%"
                  : `${Math.max(10, Math.min(100, 100 - distanceMeters))}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* MAIN VIEW: RADAR CANVAS OR CHAMBERS MAP */}
      {activeTab === "RADAR" ? (
        <div className="flex flex-col md:flex-row items-center gap-4 bg-slate-950/80 p-3 rounded-xl border border-slate-800">
          {/* Radar Canvas with interactive controls */}
          <div className="relative flex items-center justify-center shrink-0">
            <canvas
              ref={canvasRef}
              width={260}
              height={260}
              className="rounded-full shadow-2xl border-2 border-purple-600/40 bg-slate-950 cursor-crosshair"
              onClick={handlePingSense}
            />

            {/* Quick Ping Radar Overlay Button */}
            <button
              onClick={handlePingSense}
              title="Quét Thần Thức Tỏa Linh Khí"
              className="absolute bottom-2 right-2 p-2 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 shadow-lg backdrop-blur-md transition active:scale-90 flex items-center justify-center cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Radar Legend & Target Intel Panel */}
          <div className="flex-1 w-full space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="font-serif font-bold text-slate-300 text-xs flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-purple-400" /> TỌA ĐỘ VẬT THỂ QUÉT ĐƯỢC:
              </span>
              <button
                onClick={handlePingSense}
                className="px-2.5 py-1 rounded bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 border border-purple-500/30 text-caption font-serif font-bold transition flex items-center gap-1 cursor-pointer"
              >
                <Radio className="w-3 h-3 text-amber-400" /> Quét Thần Thức
              </button>
            </div>

            {/* Targets List */}
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {targets.map((t) => {
                const distToT = Math.round(
                  Math.hypot(t.x - playerPos.x, t.y - playerPos.y) * 0.8
                );
                return (
                  <div
                    key={t.id}
                    onClick={() => {
                      soundEffects.playClick();
                      setSelectedTarget(t);
                    }}
                    className={`p-1.5 rounded-lg border text-caption flex items-center justify-between cursor-pointer transition ${
                      t.type === "BOSS"
                        ? "bg-rose-950/40 border-rose-500/40 hover:bg-rose-950/60"
                        : t.type === "ELITE"
                        ? "bg-amber-950/30 border-amber-500/30 hover:bg-amber-950/50"
                        : "bg-slate-900/60 border-slate-800 hover:bg-slate-900/90"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">
                        {t.type === "BOSS"
                          ? t.defeated
                            ? "👑"
                            : "👹"
                          : t.type === "ELITE"
                          ? "⚔️"
                          : t.type === "TREASURE"
                          ? "🎁"
                          : "👾"}
                      </span>
                      <div>
                        <span
                          className={`font-bold ${
                            t.type === "BOSS"
                              ? "text-rose-300"
                              : t.type === "ELITE"
                              ? "text-amber-300"
                              : "text-slate-200"
                          }`}
                        >
                          {t.name}
                        </span>
                        <span className="text-caption text-slate-500 block">
                          {t.type} {t.element ? `• Hệ ${t.element}` : ""}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-bold text-purple-300 text-caption">
                        {distToT} Trượng
                      </span>
                      <span className="text-caption text-slate-400 block">
                        {t.defeated ? "Đã triệt hạ" : "Chưa diệt"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* CHAMBERS & ROOMS MAP EXPLORATION GRID */
        <div className="space-y-2">
          <div className="text-xs font-serif text-slate-400 font-bold mb-1 flex items-center justify-between">
            <span>SƠ ĐỒ CÁC MẬT THẤT TRONG BÍ CẢNH:</span>
            <span className="text-caption text-amber-300 font-mono">
              Bấm vào mật thất để di chuyển & thăm dò
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 font-mono text-xs">
            {rooms.map((rm, idx) => {
              const isCurrent = rm.id === currentRoomId;
              return (
                <div
                  key={rm.id}
                  onClick={() => handleMoveToRoom(rm)}
                  className={`p-2.5 rounded-xl border flex flex-col justify-between transition cursor-pointer relative overflow-hidden ${
                    isCurrent
                      ? "bg-purple-950/70 border-amber-400 ring-1 ring-amber-400/50 shadow-lg scale-102"
                      : rm.isCleared
                      ? "bg-slate-900/60 border-slate-800 opacity-85 hover:border-slate-700"
                      : rm.type === "BOSS_LAIR"
                      ? "bg-rose-950/40 border-rose-600/50 hover:bg-rose-950/70"
                      : "bg-slate-950/90 border-slate-800 hover:border-purple-500/40"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs">
                        {rm.type === "ENTRANCE" && "⛩️"}
                        {rm.type === "CORRIDOR" && "🌀"}
                        {rm.type === "TREASURE_ROOM" && "🎁"}
                        {rm.type === "CHAMBER" && "⚡"}
                        {rm.type === "BOSS_LAIR" && "👹"}
                      </span>
                      {isCurrent && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-bold text-caption">
                          VỊ TRÍ BẠN
                        </span>
                      )}
                    </div>
                    <h4 className="font-serif font-bold text-xs text-slate-200">{rm.name}</h4>
                    <p className="text-caption text-slate-400 leading-tight mt-1 line-clamp-2">
                      {rm.description}
                    </p>
                  </div>

                  <div className="mt-2 pt-1 border-t border-slate-800/80 flex items-center justify-between text-caption">
                    <span className="text-slate-500">Mật thất #{idx + 1}</span>
                    <span
                      className={`font-bold ${
                        rm.isCleared ? "text-emerald-400" : "text-amber-400"
                      }`}
                    >
                      {rm.isCleared ? "Đã Quét" : `${rm.enemiesCount} Địch`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Proximity Tip banner */}
      <div className="w-full bg-purple-950/30 border border-purple-500/20 rounded-lg px-3 py-1.5 flex items-center justify-between text-caption font-mono text-purple-300">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          {threatLevel === "DANGER"
            ? "Cảnh báo: Yêu khí cực thịnh, Boss bí cảnh đang ở ngay trước mặt bạn!"
            : threatLevel === "ALERT"
            ? "Thần thức đã bắt được dao động linh lực của Boss bí cảnh!"
            : "Sử dụng Radar để điều hướng và tiếp cận sào huyệt Boss bí cảnh an toàn."}
        </span>
        <span className="text-slate-400 text-caption">
          Tọa độ: [{playerPos.x}, {playerPos.y}]
        </span>
      </div>
    </div>
  );
};

export default BossRadarMiniMap;

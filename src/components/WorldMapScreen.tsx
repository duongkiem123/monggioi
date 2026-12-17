/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState, useMemo } from "react";
import { playerProfile } from "../utils/playerProfile";
import { timeWeatherManager, TimeWeatherState } from "../utils/TimeWeatherManager";
import { CITIES, CityInfo } from "../utils/CityData";
import { dungeonManager, DungeonInfo } from "../utils/DungeonManager";
import { soundEffects } from "../utils/SoundEffects";
import {
  Compass,
  MapPin,
  Eye,
  Sun,
  Moon,
  CloudFog,
  ArrowRight,
  Swords,
  Lock,
  Sparkles,
  ShieldAlert,
  Info,
  CheckCircle2,
  X,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  Navigation
} from "lucide-react";

export interface WorldMapScreenProps {
  onOpenCity: (cityId: string) => void;
  onOpenDungeon: (dungeonId: string) => void;
  onOpenInventory: () => void;
  onOpenMonphai: () => void;
  onOpenBossRush?: () => void;
  onOpenForest?: () => void;
  playerLevel?: number;
}

export interface MapMonster {
  id: string;
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  level: number;
  isDead: boolean;
}

export interface WorldLocationDef {
  id: string;
  name: string;
  x: number;
  y: number;
  type: "CITY" | "DUNGEON" | "BOSS_RUSH" | "FOREST";
  requiredLevel: number;
  region: string;
  realmName: string;
  description: string;
}

export const WORLD_LOCATIONS: WorldLocationDef[] = [
  {
    id: "TUONG_DUONG",
    name: "Tương Dương Thành",
    x: 1000,
    y: 900,
    type: "CITY",
    requiredLevel: 0,
    region: "Trung Nguyên",
    realmName: "Luyện Thể",
    description: "Thành trì trung tâm phồn hoa, nơi tụ hội tu sĩ khắp cửu châu."
  },
  {
    id: "HAC_PHONG_LAM",
    name: "Hắc Phong Lâm",
    x: 800,
    y: 1100,
    type: "FOREST",
    requiredLevel: 1,
    region: "Hoang Dã Ngoại Ô",
    realmName: "Luyện Thể Kỳ",
    description: "Khu rừng rậm hoang vu nơi ma thú và lang vương ẩn dật, thu thập da thú và linh thảo."
  },
  {
    id: "LAM_AN",
    name: "Lâm An Thành",
    x: 1400,
    y: 1300,
    type: "CITY",
    requiredLevel: 2,
    region: "Giang Nam",
    realmName: "Luyện Khí Tầng 2",
    description: "Đô thành sông nước Giang Nam thơ mộng, linh thảo ngập tràn."
  },
  {
    id: "THANH_DO",
    name: "Thành Đô Phủ",
    x: 400,
    y: 1300,
    type: "CITY",
    requiredLevel: 4,
    region: "Thục Trung",
    realmName: "Luyện Khí Tầng 4",
    description: "Vùng đất hiểm trở Thục Đạo, nhiều bí mật cổ tu sĩ."
  },
  {
    id: "U_CHAU",
    name: "U Châu Phủ",
    x: 1200,
    y: 300,
    type: "CITY",
    requiredLevel: 6,
    region: "Bắc Địa",
    realmName: "Luyện Khí Tầng 6",
    description: "Phương bắc giá rét nghìn năm, tuyết liên và băng phách kỳ trân."
  },
  {
    id: "LUONG_CHAU",
    name: "Lương Châu Trấn",
    x: 400,
    y: 400,
    type: "CITY",
    requiredLevel: 8,
    region: "Tây Vực",
    realmName: "Luyện Khí Tầng 8",
    description: "Cửa ngõ Tây Vực hoang mạc, cát vàng phong ba vạn dặm."
  },
  {
    id: "DAI_LY_CITY",
    name: "Đại Lý Vương Thành",
    x: 400,
    y: 1600,
    type: "CITY",
    requiredLevel: 10,
    region: "Thục Nam",
    realmName: "Trúc Cơ Sơ Kỳ",
    description: "Cổ thành phương nam kỳ bí, độc môn và dược thảo quý hiếm."
  },
  {
    id: "BOSS_RUSH",
    name: "Cổ Ma Thần Điện",
    x: 1000,
    y: 650,
    type: "BOSS_RUSH",
    requiredLevel: 12,
    region: "Bắc Trung Nguyên",
    realmName: "Trúc Cơ Viên Mãn",
    description: "Cấm địa thượng cổ nơi ma thần tàn hồn tụ tán."
  },
  {
    id: "BONG_LAI",
    name: "Bồng Lai Tiên Đảo",
    x: 1800,
    y: 800,
    type: "CITY",
    requiredLevel: 15,
    region: "Hải Đảo",
    realmName: "Kim Đan Kỳ",
    description: "Hải ngoại tiên cảnh ngập tràn linh khí chí thuần."
  },
];

export const WorldMapScreen: React.FC<WorldMapScreenProps> = ({
  onOpenCity,
  onOpenDungeon,
  onOpenInventory,
  onOpenMonphai,
  onOpenBossRush,
  onOpenForest,
  playerLevel = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Player state
  const [profile, setProfile] = useState(playerProfile.getData());
  const [twState, setTwState] = useState<TimeWeatherState>(timeWeatherManager.getState());

  // Player map coordinates
  const [playerX, setPlayerX] = useState<number>(1000); // Near Tương Dương
  const [playerY, setPlayerY] = useState<number>(900);

  // Vehicle & movement states
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [isJumping, setIsJumping] = useState<boolean>(false);
  const [mp, setMp] = useState<number>(100);
  const [canvasSize, setCanvasSize] = useState<{ w: number; h: number }>({ w: 800, h: 500 });

  // Tap/Click-to-move target & Quick Teleport drawer
  const [targetPos, setTargetPos] = useState<{ x: number; y: number } | null>(null);
  const targetPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastDirRef = useRef<{ dx: number; dy: number }>({ dx: 1, dy: 0 });
  const [showTeleportDrawer, setShowTeleportDrawer] = useState<boolean>(false);

  // Modal / Drawer state for Fog of War Guide
  const [showFogInfoModal, setShowFogInfoModal] = useState<boolean>(false);

  // Proximity interactions
  const [nearbyCity, setNearbyCity] = useState<CityInfo | null>(null);
  const [nearbyDungeon, setNearbyDungeon] = useState<DungeonInfo | null>(null);
  const [nearbyForest, setNearbyForest] = useState<WorldLocationDef | null>(null);
  const [nearBossRush, setNearBossRush] = useState<boolean>(false);
  const [lockedLocationNotice, setLockedLocationNotice] = useState<WorldLocationDef | null>(null);

  // Monsters on map
  const [monsters] = useState<MapMonster[]>([
    { id: "m1", name: "Sói Sa Mạc", x: 400, y: 400, hp: 50, maxHp: 50, level: 2, isDead: false },
    { id: "m2", name: "Trúc Yêu Thục Trung", x: 400, y: 1300, hp: 80, maxHp: 80, level: 3, isDead: false },
    { id: "m3", name: "Thủy Quái Sông Giang Nam", x: 1400, y: 1400, hp: 120, maxHp: 120, level: 4, isDead: false },
    { id: "m4", name: "Bắc Địa Tuyết Lang", x: 1200, y: 300, hp: 150, maxHp: 150, level: 5, isDead: false },
  ]);

  // Actual effective character level
  const effectiveLevel = Math.max(0, playerLevel || profile.level || 0);

  // Locations unlocked by level
  const { unlockedCount, totalCount } = useMemo(() => {
    const unlocked = WORLD_LOCATIONS.filter((l) => effectiveLevel >= l.requiredLevel);
    return {
      unlockedCount: unlocked.length,
      totalCount: WORLD_LOCATIONS.length,
    };
  }, [effectiveLevel]);

  // Player sight radius increases with level
  const sightRadius = useMemo(() => {
    return Math.min(340, 160 + effectiveLevel * 12);
  }, [effectiveLevel]);

  useEffect(() => {
    const unsub1 = playerProfile.subscribe(() => setProfile({ ...playerProfile.getData() }));
    const unsub2 = timeWeatherManager.subscribe(() => setTwState(timeWeatherManager.getState()));
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  // MP Regeneration for Khinh Công
  useEffect(() => {
    const timer = setInterval(() => {
      setMp((prev) => (prev < 100 ? Math.min(100, prev + 4) : prev));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync canvas dimensions on container resize
  useEffect(() => {
    const parent = canvasRef.current?.parentElement;
    if (!parent) return;
    const updateSize = () => {
      setCanvasSize({
        w: Math.max(320, parent.clientWidth || 800),
        h: Math.max(260, parent.clientHeight || 500),
      });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(parent);
    window.addEventListener("resize", updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  // Movement inputs loop (Keyboard + Touch D-pad + Click-to-move)
  const keysPressed = useRef<Record<string, boolean>>({});
  const posRef = useRef<{ x: number; y: number }>({ x: playerX, y: playerY });
  posRef.current = { x: playerX, y: playerY };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    let animationFrameId: number;

    const gameLoop = () => {
      let speed = 4;
      if (isMounted) speed *= 1.5;
      if (twState.weather === "SUONG_MU") speed *= 0.9;
      if (twState.weather === "BAO") speed *= 0.85;

      let dx = 0;
      let dy = 0;
      if (keysPressed.current["ArrowLeft"] || keysPressed.current["a"] || keysPressed.current["A"]) dx -= speed;
      if (keysPressed.current["ArrowRight"] || keysPressed.current["d"] || keysPressed.current["D"]) dx += speed;
      if (keysPressed.current["ArrowUp"] || keysPressed.current["w"] || keysPressed.current["W"]) dy -= speed;
      if (keysPressed.current["ArrowDown"] || keysPressed.current["s"] || keysPressed.current["S"]) dy += speed;

      if (dx !== 0 || dy !== 0) {
        if (targetPosRef.current) {
          targetPosRef.current = null;
          setTargetPos(null);
        }
        const mag = Math.hypot(dx, dy) || 1;
        lastDirRef.current = { dx: dx / mag, dy: dy / mag };
        setPlayerX((prevX) => Math.max(50, Math.min(1950, prevX + dx)));
        setPlayerY((prevY) => Math.max(50, Math.min(1750, prevY + dy)));
      } else if (targetPosRef.current) {
        const cur = posRef.current;
        const t = targetPosRef.current;
        const distX = t.x - cur.x;
        const distY = t.y - cur.y;
        const dist = Math.hypot(distX, distY);
        if (dist <= speed + 2) {
          setPlayerX(t.x);
          setPlayerY(t.y);
          targetPosRef.current = null;
          setTargetPos(null);
        } else {
          const stepX = (distX / dist) * speed;
          const stepY = (distY / dist) * speed;
          lastDirRef.current = { dx: distX / dist, dy: distY / dist };
          setPlayerX(Math.max(50, Math.min(1950, cur.x + stepX)));
          setPlayerY(Math.max(50, Math.min(1750, cur.y + stepY)));
        }
      }

      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isMounted, twState.weather]);

  // Check proximity to cities, dungeons, forests and locked fog regions
  useEffect(() => {
    let foundCity: CityInfo | null = null;
    let foundForest: WorldLocationDef | null = null;
    let lockedNotice: WorldLocationDef | null = null;

    for (const loc of WORLD_LOCATIONS) {
      const dist = Math.hypot(playerX - loc.x, playerY - loc.y);
      if (dist < 85) {
        if (effectiveLevel < loc.requiredLevel) {
          lockedNotice = loc;
        } else if (loc.type === "CITY") {
          const matched = CITIES.find((c) => c.id === loc.id);
          if (matched) foundCity = matched;
        } else if (loc.type === "FOREST") {
          foundForest = loc;
        }
      }
    }

    setNearbyCity(foundCity);
    setNearbyForest(foundForest);
    setLockedLocationNotice(lockedNotice);

    // Check Dungeon
    const activeDungeons = dungeonManager.getDungeonsForDay(twState.gameDay);
    let foundDungeon: DungeonInfo | null = null;
    for (const d of activeDungeons) {
      const dist = Math.hypot(playerX - d.worldX, playerY - d.worldY);
      if (dist < 80) {
        foundDungeon = d;
        break;
      }
    }
    setNearbyDungeon(foundDungeon);

    // Check Boss Rush Portal
    const distBossRush = Math.hypot(playerX - 1000, playerY - 650);
    setNearBossRush(distBossRush < 90 && effectiveLevel >= 12);
  }, [playerX, playerY, twState.gameDay, effectiveLevel]);

  // Continuous Canvas Rendering with Fog-of-War Mask
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvasSize.w;
    canvas.height = canvasSize.h;

    const width = canvas.width;
    const height = canvas.height;

    const cameraX = playerX - width / 2;
    const cameraY = playerY - height / 2;

    // 1. Draw World Background Regions
    ctx.clearRect(0, 0, width, height);

    const regions = [
      { name: "Trung Nguyên", color: "#2d4a1d", x: 600, y: 600, w: 800, h: 600 },
      { name: "Giang Nam", color: "#164e63", x: 1100, y: 1100, w: 850, h: 650 },
      { name: "Thục Trung", color: "#14532d", x: 50, y: 1100, w: 750, h: 650 },
      { name: "Tây Vực", color: "#7c2d12", x: 50, y: 50, w: 750, h: 750 },
      { name: "Bắc Địa", color: "#334155", x: 700, y: 50, w: 1200, h: 600 },
      { name: "Hải Đảo", color: "#0f766e", x: 1550, y: 550, w: 400, h: 800 },
    ];

    regions.forEach((r) => {
      ctx.fillStyle = r.color;
      ctx.fillRect(r.x - cameraX, r.y - cameraY, r.w, r.h);

      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.font = "bold 24px serif";
      ctx.fillText(r.name, r.x + 30 - cameraX, r.y + 60 - cameraY);
    });

    // 2. Draw Locations (Cities & Special Portals)
    WORLD_LOCATIONS.forEach((loc) => {
      const cx = loc.x - cameraX;
      const cy = loc.y - cameraY;
      const isUnlocked = effectiveLevel >= loc.requiredLevel;

      if (loc.type === "BOSS_RUSH") {
        ctx.save();
        ctx.shadowColor = isUnlocked ? "rgba(244, 63, 94, 0.85)" : "rgba(100, 116, 139, 0.5)";
        ctx.shadowBlur = 18;
        ctx.fillStyle = isUnlocked ? "#e11d48" : "#475569";
        ctx.beginPath();
        ctx.arc(cx, cy, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isUnlocked ? "#fbbf24" : "#64748b";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#ffffff";
        ctx.font = "12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(isUnlocked ? "⚔️" : "🔒", cx, cy + 4);

        ctx.fillStyle = isUnlocked ? "#fda4af" : "#94a3b8";
        ctx.font = "bold 10px sans-serif";
        ctx.fillText(isUnlocked ? "CỔ MA ĐIỆN" : `CỔ MA ĐIỆN (Cấp ${loc.requiredLevel})`, cx, cy + 36);
        return;
      }

      if (loc.type === "FOREST") {
        ctx.save();
        ctx.shadowColor = isUnlocked ? "rgba(16, 185, 129, 0.85)" : "rgba(100, 116, 139, 0.5)";
        ctx.shadowBlur = 16;
        ctx.fillStyle = isUnlocked ? "#059669" : "#334155";
        ctx.beginPath();
        ctx.arc(cx, cy, 17, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isUnlocked ? "#34d399" : "#64748b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 21, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#ffffff";
        ctx.font = "13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(isUnlocked ? "🌲" : "🔒", cx, cy + 4);

        ctx.fillStyle = isUnlocked ? "#a7f3d0" : "#94a3b8";
        ctx.font = "bold 10px sans-serif";
        ctx.fillText(isUnlocked ? loc.name : `${loc.name} (Cấp ${loc.requiredLevel})`, cx, cy + 34);
        return;
      }

      // City Icon
      ctx.fillStyle = isUnlocked ? "#f59e0b" : "#475569";
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#020617";
      ctx.font = "bold 12px serif";
      ctx.textAlign = "center";
      ctx.fillText(isUnlocked ? "🏯" : "🔒", cx, cy + 4);

      // City Name Text
      ctx.fillStyle = isUnlocked ? "#fef08a" : "#cbd5e1";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(
        isUnlocked ? loc.name : `${loc.name} (Cấp ${loc.requiredLevel})`,
        cx,
        cy + 32
      );
    });

    // 3. Draw Daily Dungeons (Bí Cảnh)
    const activeDungeons = dungeonManager.getDungeonsForDay(twState.gameDay);
    activeDungeons.forEach((d) => {
      const dx = d.worldX - cameraX;
      const dy = d.worldY - cameraY;

      ctx.fillStyle = d.isCleared ? "#64748b" : "#a855f7";
      ctx.beginPath();
      ctx.arc(dx, dy, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⛩️", dx, dy + 3);

      ctx.fillStyle = "#e9d5ff";
      ctx.font = "bold 10px sans-serif";
      ctx.fillText(d.name, dx, dy + 26);
    });

    // 4. Draw Player Character
    const px = playerX - cameraX;
    const py = playerY - cameraY;
    const jumpOffset = isJumping ? -15 : 0;

    // Player Shadow
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.ellipse(px, py + 10, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Player Body / Horse Icon
    ctx.fillStyle = "#eab308";
    ctx.beginPath();
    ctx.arc(px, py + jumpOffset, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(isMounted ? "🏇" : "🚶", px, py + 4 + jumpOffset);

    // Target Destination Waypoint Indicator (Tap/Click-to-Move)
    if (targetPos) {
      const tx = targetPos.x - cameraX;
      const ty = targetPos.y - cameraY;
      ctx.save();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(tx, ty, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.beginPath();
      ctx.arc(tx, ty, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Player Monphai / Title
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText(profile.monPhai || "Sơ Nhập Môn", px, py - 18 + jumpOffset);

    // ==========================================
    // 5. FOG-OF-WAR (SƯƠNG MÙ KHÁM PHÁ) MASK OVERLAY
    // ==========================================
    ctx.save();
    // Render an offscreen dark mystical fog overlay
    const fogCanvas = document.createElement("canvas");
    fogCanvas.width = width;
    fogCanvas.height = height;
    const fogCtx = fogCanvas.getContext("2d");

    if (fogCtx) {
      // Step A: Fill entire fog layer with dense mystical cloud color
      fogCtx.fillStyle = "rgba(8, 12, 24, 0.93)";
      fogCtx.fillRect(0, 0, width, height);

      // Step B: Use destination-out to carve clear vision openings
      fogCtx.globalCompositeOperation = "destination-out";

      // 1) Player Divine Sense Line-of-Sight (Expands with player level)
      const gradPlayer = fogCtx.createRadialGradient(px, py, sightRadius * 0.45, px, py, sightRadius);
      gradPlayer.addColorStop(0, "rgba(0,0,0,1.0)");
      gradPlayer.addColorStop(0.8, "rgba(0,0,0,0.85)");
      gradPlayer.addColorStop(1, "rgba(0,0,0,0.0)");
      fogCtx.fillStyle = gradPlayer;
      fogCtx.beginPath();
      fogCtx.arc(px, py, sightRadius, 0, Math.PI * 2);
      fogCtx.fill();

      // 2) Unlocked locations radiate permanent clear vision circles
      WORLD_LOCATIONS.forEach((loc) => {
        if (effectiveLevel >= loc.requiredLevel) {
          const lx = loc.x - cameraX;
          const ly = loc.y - cameraY;
          const locRadius = 130;

          const gradLoc = fogCtx.createRadialGradient(lx, ly, locRadius * 0.4, lx, ly, locRadius);
          gradLoc.addColorStop(0, "rgba(0,0,0,1.0)");
          gradLoc.addColorStop(0.85, "rgba(0,0,0,0.75)");
          gradLoc.addColorStop(1, "rgba(0,0,0,0.0)");
          fogCtx.fillStyle = gradLoc;
          fogCtx.beginPath();
          fogCtx.arc(lx, ly, locRadius, 0, Math.PI * 2);
          fogCtx.fill();
        }
      });

      // Step C: Draw fog canvas over main canvas
      ctx.drawImage(fogCanvas, 0, 0);
    }
    ctx.restore();

    // 6. Day / Night Atmospheric Ambient Overlay
    if (twState.isNight) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
      ctx.fillRect(0, 0, width, height);
    }
  }, [
    playerX,
    playerY,
    twState,
    isMounted,
    isJumping,
    profile.monPhai,
    effectiveLevel,
    sightRadius,
    canvasSize,
    targetPos
  ]);

  // Tap / Click on Canvas to Move
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const worldX = Math.max(50, Math.min(1950, clickX + playerX - canvas.width / 2));
    const worldY = Math.max(50, Math.min(1750, clickY + playerY - canvas.height / 2));
    const nextTarget = { x: worldX, y: worldY };
    targetPosRef.current = nextTarget;
    setTargetPos(nextTarget);
  };

  // Directional Qinggong / Khinh Công Dash
  const handleKhinhCong = () => {
    if (mp < 10) {
      soundEffects.playHit();
      return;
    }
    setMp((prev) => Math.max(0, prev - 10));
    setIsJumping(true);
    const dashDistance = isMounted ? 120 : 80;
    const dir = lastDirRef.current;
    targetPosRef.current = null;
    setTargetPos(null);
    setPlayerX((px) => Math.max(50, Math.min(1950, px + dir.dx * dashDistance)));
    setPlayerY((py) => Math.max(50, Math.min(1750, py + dir.dy * dashDistance)));
    soundEffects.playShield();
    setTimeout(() => setIsJumping(false), 450);
  };

  const setTouchDirection = (key: string, pressed: boolean) => {
    keysPressed.current[key] = pressed;
  };

  return (
    <div className="relative w-full flex-1 min-h-[580px] bg-slate-950 text-slate-100 flex flex-col justify-between overflow-hidden select-none tabular-nums">
      {/* Top Header Bar */}
      <div className="relative z-10 w-full bg-slate-900/90 border-b border-amber-500/30 p-3 flex flex-wrap items-center justify-between gap-3 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMonphai}
            className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 font-serif font-bold text-xs border border-amber-500/40 hover:bg-amber-500/30 transition cursor-pointer"
          >
            🏯 MÔN PHÁI
          </button>
          <div>
            <h1 className="text-xs md:text-sm font-serif font-black text-amber-300 tracking-wide uppercase flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-amber-400" /> BẢN ĐỒ THẾ GIỚI &bull; SƯƠNG MÙ KHÁM PHÁ
            </h1>
            <p className="text-[11px] text-slate-400 font-mono">
              Đạo Hạnh Cấp: <span className="text-amber-300 font-bold">{effectiveLevel}</span> • Tọa Độ: [{Math.round(playerX)}, {Math.round(playerY)}]
            </p>
          </div>
        </div>

        {/* FOG OF WAR EXPLORATION PROGRESS PILL */}
        <button
          onClick={() => setShowFogInfoModal(true)}
          className="flex items-center gap-2 bg-slate-950/80 px-3.5 py-1.5 rounded-xl border border-amber-500/40 hover:border-amber-400 hover:bg-slate-900 transition cursor-pointer shadow-md"
        >
          <CloudFog className="w-4 h-4 text-sky-400 shrink-0" />
          <div className="text-left">
            <div className="text-[9.5px] font-mono text-slate-400 uppercase tracking-wider">Sương Mù Khám Phá</div>
            <div className="text-xs font-serif font-bold text-amber-300 flex items-center gap-1">
              <span>Đã Mở: {unlockedCount}/{totalCount} Địa Điểm</span>
              <span className="text-[10px] text-slate-400 font-mono">({Math.round((unlockedCount / totalCount) * 100)}%)</span>
            </div>
          </div>
        </button>

        {/* Time & Weather Status Badge */}
        <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
          {twState.isNight ? <Moon className="w-4 h-4 text-purple-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
          <span className="text-xs font-mono font-bold text-amber-300">{twState.timeLabel}</span>
          <span className="text-slate-600">•</span>
          <span className="text-xs font-serif font-bold text-cyan-300">{twState.weatherName}</span>
        </div>

        <div className="flex items-center gap-2">
          {onOpenForest && (
            <button
              onClick={onOpenForest}
              className="px-3 py-1.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/90 text-emerald-300 font-serif font-bold text-xs border border-emerald-500/40 shadow-md flex items-center gap-1.5 cursor-pointer transition hover:border-emerald-400"
            >
              <span>🌲</span> HẮC PHONG LÂM
            </button>
          )}
          {onOpenBossRush && effectiveLevel >= 12 && (
            <button
              onClick={onOpenBossRush}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:brightness-110 text-white font-serif font-black text-xs border border-rose-400 shadow-lg shadow-rose-950/60 flex items-center gap-1.5 cursor-pointer"
            >
              <Swords className="w-4 h-4 text-amber-300" /> BOSS RUSH (VƯỢT ẢI)
            </button>
          )}
          <button
            onClick={onOpenInventory}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-serif font-bold text-xs border border-slate-700 cursor-pointer"
          >
            🎒 TÚI ĐỒ
          </button>
        </div>
      </div>

      {/* Main Continuous Canvas Viewport */}
      <div className="relative flex-1 w-full h-full bg-slate-950 flex items-center justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="w-full h-full block cursor-crosshair"
        />

        {/* Proximity Interaction Prompt (City) */}
        {nearbyCity && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-[calc(100vw-1.5rem)] bg-slate-900/95 border-2 border-amber-500 p-3 sm:p-4 rounded-2xl shadow-2xl flex flex-wrap items-center justify-center gap-3 animate-fade-in z-20">
            <div className="text-center sm:text-left">
              <h3 className="text-xs font-serif font-bold text-amber-300 uppercase">ĐÃ ĐẾN {nearbyCity.name}</h3>
              <p className="text-[10px] text-slate-400 font-mono">{nearbyCity.description}</p>
            </div>
            <button
              onClick={() => onOpenCity(nearbyCity.id)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider hover:from-amber-400 transition flex items-center gap-1 shadow-lg cursor-pointer whitespace-nowrap"
            >
              VÀO THÀNH PHỐ <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Proximity Interaction Prompt (Locked Location Under Fog) */}
        {lockedLocationNotice && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-[calc(100vw-1.5rem)] bg-slate-950/95 border-2 border-rose-500/80 p-3 sm:p-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-fade-in z-20">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-300 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-serif font-bold text-rose-300 uppercase flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                {lockedLocationNotice.name} Bị Sương Mù & Cấm Chế Khóa Kín!
              </h3>
              <p className="text-[10px] text-slate-300 font-mono mt-0.5">
                Cần đạt đạo hạnh: <strong className="text-amber-300">Cấp {lockedLocationNotice.requiredLevel} ({lockedLocationNotice.realmName})</strong> để xua tan sương mù và mở khóa địa điểm này.
              </p>
            </div>
          </div>
        )}

        {/* Proximity Interaction Prompt (Dungeon) */}
        {nearbyDungeon && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-[calc(100vw-1.5rem)] bg-purple-950/95 border-2 border-purple-500 p-3 sm:p-4 rounded-2xl shadow-2xl flex flex-wrap items-center justify-center gap-3 animate-fade-in z-20">
            <div className="text-center sm:text-left">
              <h3 className="text-xs font-serif font-bold text-purple-300 uppercase">PHÁT HIỆN {nearbyDungeon.name}</h3>
              <p className="text-[10px] text-purple-200 font-mono">{nearbyDungeon.description}</p>
            </div>
            <button
              onClick={() => onOpenDungeon(nearbyDungeon.id)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-purple-400 text-white font-serif font-black text-xs uppercase tracking-wider hover:from-purple-400 transition flex items-center gap-1 shadow-lg cursor-pointer whitespace-nowrap"
            >
              TIẾN VÀO BÍ CẢNH <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Proximity Interaction Prompt (Forest / Hắc Phong Lâm) */}
        {nearbyForest && onOpenForest && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-[calc(100vw-1.5rem)] bg-emerald-950/95 border-2 border-emerald-500 p-3 sm:p-4 rounded-2xl shadow-2xl flex flex-wrap items-center justify-center gap-3 animate-fade-in z-20">
            <div className="text-center sm:text-left">
              <h3 className="text-xs font-serif font-bold text-emerald-300 uppercase flex items-center gap-1.5 justify-center sm:justify-start">
                <span>🌲</span> PHÁT HIỆN {nearbyForest.name} (SĂN BẮN DÃ THÚ)
              </h3>
              <p className="text-[10px] text-emerald-200 font-mono">
                {nearbyForest.description}
              </p>
            </div>
            <button
              onClick={onOpenForest}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-serif font-black text-xs uppercase tracking-wider hover:brightness-110 transition flex items-center gap-1 shadow-lg cursor-pointer whitespace-nowrap"
            >
              TIẾN VÀO RỪNG SĂN <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Proximity Interaction Prompt (Boss Rush) */}
        {nearBossRush && onOpenBossRush && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-[calc(100vw-1.5rem)] bg-rose-950/95 border-2 border-rose-500 p-3 sm:p-4 rounded-2xl shadow-2xl flex flex-wrap items-center justify-center gap-3 animate-fade-in z-20">
            <div className="text-center sm:text-left">
              <h3 className="text-xs font-serif font-bold text-rose-300 uppercase flex items-center gap-1.5 justify-center sm:justify-start">
                <Swords className="w-4 h-4 text-amber-300" /> PHÁT HIỆN CỔ MA THẦN ĐIỆN (BOSS RUSH)
              </h3>
              <p className="text-[10px] text-rose-200 font-mono">
                Khiêu chiến chuỗi đại boss đã trảm • Đoạt bảo vật Linh Phách giới hạn
              </p>
            </div>
            <button
              onClick={onOpenBossRush}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white font-serif font-black text-xs uppercase tracking-wider hover:brightness-110 transition flex items-center gap-1 shadow-lg cursor-pointer whitespace-nowrap"
            >
              TIẾN VÀO BOSS RUSH <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Mobile / Touch Virtual D-Pad */}
        <div className="md:hidden absolute bottom-4 left-4 z-20 grid grid-cols-3 gap-1 w-32 h-32 p-1.5 rounded-2xl bg-slate-950/75 border border-slate-700/70 backdrop-blur-md shadow-xl">
          <div />
          <button
            aria-label="Di chuyển lên"
            onPointerDown={() => setTouchDirection("ArrowUp", true)}
            onPointerUp={() => setTouchDirection("ArrowUp", false)}
            onPointerLeave={() => setTouchDirection("ArrowUp", false)}
            onPointerCancel={() => setTouchDirection("ArrowUp", false)}
            className="flex items-center justify-center rounded-xl bg-slate-800/90 active:bg-amber-500 active:text-slate-950 text-slate-200 border border-slate-700"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <div />
          <button
            aria-label="Di chuyển trái"
            onPointerDown={() => setTouchDirection("ArrowLeft", true)}
            onPointerUp={() => setTouchDirection("ArrowLeft", false)}
            onPointerLeave={() => setTouchDirection("ArrowLeft", false)}
            onPointerCancel={() => setTouchDirection("ArrowLeft", false)}
            className="flex items-center justify-center rounded-xl bg-slate-800/90 active:bg-amber-500 active:text-slate-950 text-slate-200 border border-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center justify-center rounded-xl bg-slate-900/80 text-[10px] font-mono text-amber-400">
            ✦
          </div>
          <button
            aria-label="Di chuyển phải"
            onPointerDown={() => setTouchDirection("ArrowRight", true)}
            onPointerUp={() => setTouchDirection("ArrowRight", false)}
            onPointerLeave={() => setTouchDirection("ArrowRight", false)}
            onPointerCancel={() => setTouchDirection("ArrowRight", false)}
            className="flex items-center justify-center rounded-xl bg-slate-800/90 active:bg-amber-500 active:text-slate-950 text-slate-200 border border-slate-700"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <div />
          <button
            aria-label="Di chuyển xuống"
            onPointerDown={() => setTouchDirection("ArrowDown", true)}
            onPointerUp={() => setTouchDirection("ArrowDown", false)}
            onPointerLeave={() => setTouchDirection("ArrowDown", false)}
            onPointerCancel={() => setTouchDirection("ArrowDown", false)}
            className="flex items-center justify-center rounded-xl bg-slate-800/90 active:bg-amber-500 active:text-slate-950 text-slate-200 border border-slate-700"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <div />
        </div>

        {/* Quick Teleport Floating Drawer */}
        {showTeleportDrawer && (
          <div className="absolute bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-30 bg-slate-950/95 border-2 border-amber-500/50 rounded-2xl p-4 shadow-2xl backdrop-blur-xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-serif font-black text-amber-300 uppercase">
                  TRUYỀN TỐNG TRẬN PHÁP (DỊCH CHUYỂN NHANH)
                </h4>
              </div>
              <button
                onClick={() => setShowTeleportDrawer(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
              {WORLD_LOCATIONS.map((loc) => {
                const isUnlocked = effectiveLevel >= loc.requiredLevel;
                return (
                  <button
                    key={loc.id}
                    disabled={!isUnlocked}
                    onClick={() => {
                      if (!isUnlocked) return;
                      soundEffects.playShield();
                      targetPosRef.current = null;
                      setTargetPos(null);
                      setPlayerX(loc.x);
                      setPlayerY(loc.y);
                      setShowTeleportDrawer(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition ${
                      isUnlocked
                        ? "bg-slate-900/90 border-slate-700 hover:border-amber-400 hover:bg-slate-800 cursor-pointer"
                        : "bg-slate-950/60 border-slate-800/70 opacity-55 cursor-not-allowed"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-serif font-bold text-amber-200">{loc.name}</div>
                      <div className="text-[10px] font-mono text-slate-400">{loc.region} • Yêu cầu Cấp {loc.requiredLevel}</div>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-300 shrink-0">
                      {isUnlocked ? "Dịch chuyển" : `🔒 Lv.${loc.requiredLevel}`}
                    </span>
                  </button>
                );
              })}
              {dungeonManager.getDungeonsForDay(twState.gameDay).map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    soundEffects.playShield();
                    targetPosRef.current = null;
                    setTargetPos(null);
                    setPlayerX(d.worldX);
                    setPlayerY(d.worldY);
                    setShowTeleportDrawer(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl border bg-purple-950/40 border-purple-500/40 hover:border-purple-400 hover:bg-purple-900/50 text-left flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-serif font-bold text-purple-200">⚔️ {d.name}</div>
                    <div className="text-[10px] font-mono text-purple-300/80">Bí Cảnh Hôm Nay • Boss Cấp {d.levelReq}</div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-900/70 text-purple-200 shrink-0">
                    Tới Cửa
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mini Fog-of-War Radar / Compass Card in Bottom Right */}
        <div className="absolute bottom-6 right-6 bg-slate-950/85 border border-slate-800 p-3 rounded-2xl backdrop-blur-md shadow-xl text-left hidden sm:block">
          <div className="flex items-center gap-2 mb-1">
            <Eye className="w-4 h-4 text-sky-400" />
            <span className="text-[11px] font-serif font-bold text-slate-200">Thần Thức Thấu Thị</span>
          </div>
          <div className="text-[10px] font-mono text-slate-400 space-y-0.5 tabular-nums">
            <div>Bán Kính Tầm Nhìn: <span className="text-sky-300 font-bold">{Math.round(sightRadius)} dặm</span></div>
            <div>Địa Điểm Khai Mở: <span className="text-amber-300 font-bold">{unlockedCount}/{totalCount}</span></div>
          </div>
        </div>
      </div>

      {/* Bottom Action Controls Bar */}
      <div className="relative z-10 w-full bg-slate-900/90 border-t border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2">
          {/* Mount Toggle Button */}
          <button
            onClick={() => {
              setIsMounted((prev) => !prev);
              soundEffects.playShield();
            }}
            className={`px-3 sm:px-4 py-2 rounded-xl font-serif font-bold text-xs flex items-center gap-1.5 transition cursor-pointer border whitespace-nowrap ${
              isMounted
                ? "bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20"
                : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750"
            }`}
          >
            <span>🏇</span>
            <span>{isMounted ? "Xuống Ngựa" : "Cưỡi Linh Thú (+50%)"}</span>
          </button>

          {/* Khinh Công Button */}
          <button
            onClick={handleKhinhCong}
            disabled={mp < 10}
            className={`px-3 sm:px-4 py-2 rounded-xl font-serif font-bold text-xs flex items-center gap-1.5 transition shadow-lg whitespace-nowrap tabular-nums ${
              mp >= 10
                ? "bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/40 cursor-pointer"
                : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
            }`}
          >
            <span>💨</span>
            <span>Khinh Công (10 MP • {mp}/100)</span>
          </button>

          {/* Quick Teleport Drawer Toggle */}
          <button
            onClick={() => {
              soundEffects.playClick();
              setShowTeleportDrawer((prev) => !prev);
            }}
            className={`px-3 sm:px-4 py-2 rounded-xl font-serif font-bold text-xs flex items-center gap-1.5 transition border cursor-pointer whitespace-nowrap ${
              showTeleportDrawer
                ? "bg-amber-500/25 border-amber-400 text-amber-200"
                : "bg-slate-800 border-slate-700 text-amber-300 hover:border-amber-500/50"
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Dịch Chuyển Nhanh</span>
          </button>
        </div>

        {/* Movement Direction Instruction Hint */}
        <div className="text-right text-[11px] text-slate-400 font-mono hidden lg:block">
          Nhấp lên bản đồ hoặc dùng <strong className="text-amber-400">WASD / Mũi Tên</strong> để di chuyển
        </div>
      </div>

      {/* FOG-OF-WAR UNLOCK GUIDE MODAL */}
      {showFogInfoModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <CloudFog className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-serif font-bold text-amber-200">
                    SƯƠNG MÙ KHÁM PHÁ (FOG OF WAR)
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400">
                    Càng nâng cao cấp độ nhân vật, thần thức càng bao la và xua tan chướng khí thế giới!
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowFogInfoModal(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {WORLD_LOCATIONS.map((loc) => {
                const isUnlocked = effectiveLevel >= loc.requiredLevel;
                return (
                  <div
                    key={loc.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                      isUnlocked
                        ? "bg-emerald-950/20 border-emerald-500/30 text-slate-200"
                        : "bg-slate-950/60 border-slate-800 text-slate-500"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold border ${
                          isUnlocked
                            ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                            : "bg-slate-800 text-slate-600 border-slate-700"
                        }`}
                      >
                        {isUnlocked ? "✓" : "🔒"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`font-serif font-bold text-xs ${isUnlocked ? "text-amber-300" : "text-slate-400"}`}>
                            {loc.name}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                            {loc.region}
                          </span>
                        </div>
                        <p className="text-[10px] font-mono text-slate-400 line-clamp-1">
                          {loc.description}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                          isUnlocked
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                        }`}
                      >
                        {isUnlocked ? "ĐÃ MỞ KHÓA" : `CẤP ${loc.requiredLevel}+`}
                      </span>
                      <div className="text-[9.5px] font-mono text-slate-500 mt-0.5">
                        {loc.realmName}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowFogInfoModal(false)}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold text-xs cursor-pointer"
              >
                Đã Rõ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorldMapScreen;

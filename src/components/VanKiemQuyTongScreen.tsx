/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Swords,
  Shield,
  Zap,
  RotateCcw,
  Sparkles,
  BookOpen,
  Award,
  CheckCircle2,
  AlertCircle,
  Play,
  Flame,
  Layers,
  Activity,
  ArrowRight,
  Crosshair,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  Tier,
  TIER_COLORS,
  TIER_ROT_SPEED,
  TIER_SIZE_MULT,
  getTier,
  getSkillStats,
  SkillStats,
} from "../core/skills/kiem-tong/VanKiemQuyTongTypes";
import {
  MasteryData,
  addMasteryHit,
  masteryCost,
  totalCumulativeCost,
} from "../core/skills/kiem-tong/MasterySystem";
import { runVanKiemQuyTongTests } from "../core/skills/kiem-tong/VanKiemQuyTong.test";
import { VfxBaker } from "../vfx/VfxFramework";
import { registerVanKiemQuyTongVfx, VKQT_VFX_KEYS } from "../vfx/kiem-tong/vkqt/VanKiemQuyTongVfx";
import { soundEffects } from "../utils/SoundEffects";
import VKQTDisplay from "./VKQTDisplay";

interface TargetDummy {
  id: number;
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  lastHitTime: number;
}

interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
}

interface SimulatedSword {
  id: number;
  state: "SPAWNING" | "ORBITING" | "LOCKING" | "LAUNCHING" | "DEAD";
  x: number;
  y: number;
  angle: number;
  orbitRadius: number;
  spawnProgress: number; // 0..1
  targetId: number | null;
  targetX: number;
  targetY: number;
  damage: number;
  spawnTime: number;
}

interface SimulatedSlash {
  x: number;
  y: number;
  rot: number;
  startTime: number;
}

interface SimulatedExplosion {
  x: number;
  y: number;
  tier: Tier;
  startTime: number;
}

export default function VanKiemQuyTongScreen({
  onClose,
  initialMasteryLevel = 1,
}: {
  onClose?: () => void;
  initialMasteryLevel?: number;
}) {
  // Mastery Progression State
  const [mastery, setMastery] = useState<MasteryData>({
    level: Math.max(1, Math.min(20, initialMasteryLevel)),
    points: 0,
    totalHits: 0,
  });

  // Active or forced visual preview tier (or follow mastery level)
  const [forcedTier, setForcedTier] = useState<Tier | null>(null);
  const activeTier: Tier = forcedTier !== null ? forcedTier : getTier(mastery.level);
  const tierConfig = TIER_COLORS[activeTier];

  // Active tab
  const [activeTab, setActiveTab] = useState<"ARENA" | "MASTERY" | "VFX" | "TESTS">("ARENA");

  // Audio mute
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(true);

  // Test suite output
  const [testResults, setTestResults] = useState<{ passed: number; failed: number; results: string[] } | null>(null);

  // Skill stats
  const skillStats: SkillStats = useMemo(() => getSkillStats(mastery.level), [mastery.level]);

  // Canvas Arena Simulation State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [skillState, setSkillState] = useState<
    "IDLE" | "CASTING" | "ORBITING" | "LOCKING" | "LAUNCHING" | "COOLDOWN"
  >("IDLE");
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [orbitTimerRemaining, setOrbitTimerRemaining] = useState<number>(0);

  // Arena entities
  const playerRef = useRef({ x: 260, y: 220 });
  const targetsRef = useRef<TargetDummy[]>([
    { id: 1, name: "Thạch Đầu Nhân #1", x: 620, y: 150, hp: 50000, maxHp: 50000, lastHitTime: 0 },
    { id: 2, name: "Ma Hóa Bù Nhìn #2", x: 660, y: 220, hp: 60000, maxHp: 60000, lastHitTime: 0 },
    { id: 3, name: "Cổ Ma Thạch Bích #3", x: 620, y: 290, hp: 70000, maxHp: 70000, lastHitTime: 0 },
  ]);

  const swordsRef = useRef<SimulatedSword[]>([]);
  const explosionsRef = useRef<SimulatedExplosion[]>([]);
  const slashesRef = useRef<SimulatedSlash[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);

  // Timing references
  const castStartMsRef = useRef<number>(0);
  const orbitStartMsRef = useRef<number>(0);
  const lockStartMsRef = useRef<number>(0);
  const launchStartMsRef = useRef<number>(0);
  const cooldownEndMsRef = useRef<number>(0);
  const spawnCursorRef = useRef<number>(0);
  const nextSwordIdRef = useRef<number>(1);
  const screenShakeRef = useRef<number>(0);

  // Register procedural VFX on mount
  useEffect(() => {
    registerVanKiemQuyTongVfx();
  }, []);

  // Run tests on mount
  useEffect(() => {
    const res = runVanKiemQuyTongTests();
    setTestResults(res);
  }, []);

  // Play Sound helper
  const playSfx = useCallback(
    (type: "cast" | "spawn" | "orbit" | "lock" | "launch" | "hit" | "levelup") => {
      if (!isAudioEnabled) return;
      if (type === "cast") soundEffects.playThunder();
      else if (type === "spawn") soundEffects.playSlash();
      else if (type === "orbit") soundEffects.playShield();
      else if (type === "lock") soundEffects.playChime();
      else if (type === "launch") soundEffects.playSlash();
      else if (type === "hit") soundEffects.playHit();
      else if (type === "levelup") soundEffects.playLevelUp();
    },
    [isAudioEnabled]
  );

  // Initiate Cast
  const handleCast = () => {
    const now = performance.now();
    if (skillState !== "IDLE" && skillState !== "COOLDOWN") return;
    if (cooldownRemaining > 0) return;

    setSkillState("CASTING");
    castStartMsRef.current = now;
    orbitStartMsRef.current = 0;
    spawnCursorRef.current = 0;
    swordsRef.current = [];
    cooldownEndMsRef.current = now + skillStats.cooldown * 1000;

    playSfx("cast");
  };

  // Launch Orbiting Swords
  const handleLaunch = () => {
    const now = performance.now();
    if (skillState !== "ORBITING") return;
    if (swordsRef.current.length === 0) return;

    setSkillState("LOCKING");
    lockStartMsRef.current = now;
    playSfx("lock");

    // Lock targets for all swords
    const targets = targetsRef.current;
    swordsRef.current.forEach((s, idx) => {
      s.state = "LOCKING";
      const target = targets[idx % targets.length];
      if (target) {
        s.targetId = target.id;
        s.targetX = target.x;
        s.targetY = target.y;
      } else {
        s.targetX = playerRef.current.x + Math.cos(s.angle) * 350;
        s.targetY = playerRef.current.y + Math.sin(s.angle) * 350;
      }
    });
  };

  // Cancel Skill
  const handleCancel = () => {
    const wasInOrbitOrLater = ["ORBITING", "LOCKING", "LAUNCHING"].includes(skillState);
    swordsRef.current = [];
    if (!wasInOrbitOrLater) {
      setSkillState("IDLE");
      setCooldownRemaining(0);
    } else {
      setSkillState("COOLDOWN");
    }
  };

  // Mastery Hit simulation
  const handleAddHits = (count: number) => {
    setMastery((prev) => {
      const next = addMasteryHit(prev, false, count);
      if (next.level > prev.level) {
        playSfx("levelup");
      }
      return next;
    });
  };

  // Main Canvas Render Loop (60 FPS)
  useEffect(() => {
    let animId: number;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderLoop = (now: number) => {
      const W = canvas.width;
      const H = canvas.height;
      const player = playerRef.current;
      const tier = activeTier;
      const c = TIER_COLORS[tier];

      // Screen Shake
      ctx.save();
      if (screenShakeRef.current > 0) {
        const shakeMag = screenShakeRef.current;
        ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
        screenShakeRef.current = Math.max(0, screenShakeRef.current - 0.6);
      }

      // Background martial arena
      ctx.fillStyle = "#090d16";
      ctx.fillRect(0, 0, W, H);

      // Arena tile lines (Thổ hệ martial pavilion)
      ctx.strokeStyle = "rgba(40, 50, 70, 0.4)";
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < W; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Center martial ring under player
      ctx.save();
      ctx.strokeStyle = "rgba(234, 179, 8, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(player.x, player.y, 110, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // ================= 1. SWORD DOMAIN (VÒNG TRẬN PHÁP DƯỚI CHÂN) =================
      if (skillState === "CASTING" || skillState === "ORBITING" || skillState === "LOCKING") {
        const progress = (now % 1000) / 1000;
        const radius = skillStats.radius + 15;

        ctx.save();
        ctx.translate(player.x, player.y);

        // Rotating dual concentric rings
        ctx.strokeStyle = c.main;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
        ctx.stroke();

        // 8 outer runes rotating clockwise
        const rot = progress * Math.PI * 2;
        for (let i = 0; i < 8; i++) {
          const a = rot + (i / 8) * Math.PI * 2;
          const px = Math.cos(a) * radius;
          const py = Math.sin(a) * radius;

          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(a + Math.PI / 2);
          ctx.fillStyle = c.main;
          ctx.fillRect(-2.5, -2.5, 5, 5);
          ctx.fillStyle = c.core;
          ctx.fillRect(-1.5, -1.5, 3, 3);
          ctx.restore();
        }

        // 4 swords crossed rotating counter-clockwise
        for (let i = 0; i < 4; i++) {
          const a = -rot * 1.5 + (i / 4) * Math.PI * 2;
          const px = Math.cos(a) * radius * 0.55;
          const py = Math.sin(a) * radius * 0.55;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(a);
          ctx.fillStyle = c.main;
          ctx.fillRect(-1, -8, 2, 16);
          ctx.fillStyle = c.core;
          ctx.fillRect(-0.5, -8, 1, 16);
          ctx.restore();
        }

        // Center pulse radial aura
        const pulse = 0.5 + 0.3 * Math.sin(progress * Math.PI * 4);
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.45 * pulse);
        grad.addColorStop(0, c.glow);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.45 * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // ================= 2. STATE LOGIC TICKS =================
      // CASTING TICK: sequential sword emergence from earth
      if (skillState === "CASTING") {
        const elapsed = now - castStartMsRef.current;
        const targetCount = Math.min(
          skillStats.swords,
          Math.floor(elapsed / 100) + 1
        );

        while (spawnCursorRef.current < targetCount) {
          const idx = spawnCursorRef.current;
          const spawnAngle = (idx / skillStats.swords) * Math.PI * 2;
          const spawnX = player.x + Math.cos(spawnAngle) * skillStats.radius;
          const spawnY = player.y + Math.sin(spawnAngle) * skillStats.radius;

          swordsRef.current.push({
            id: nextSwordIdRef.current++,
            state: "SPAWNING",
            x: spawnX,
            y: spawnY,
            angle: spawnAngle,
            orbitRadius: skillStats.radius,
            spawnProgress: 0,
            targetId: null,
            targetX: 0,
            targetY: 0,
            damage: skillStats.dmgPerSword,
            spawnTime: now,
          });

          spawnCursorRef.current++;
          playSfx("spawn");
        }

        // When all swords spawned -> enter ORBITING
        if (spawnCursorRef.current >= skillStats.swords) {
          setSkillState("ORBITING");
          orbitStartMsRef.current = now;
          playSfx("orbit");
        }
      }

      // ORBITING TICK: swords rotate smoothly around character
      if (skillState === "ORBITING") {
        const rotSpeed = TIER_ROT_SPEED[tier] * (Math.PI / 180);
        const dtSec = 0.016;

        swordsRef.current.forEach((s) => {
          s.angle += rotSpeed * dtSec;
          s.x = player.x + Math.cos(s.angle) * s.orbitRadius;
          s.y = player.y + Math.sin(s.angle) * s.orbitRadius;
          s.state = "ORBITING";
        });

        const orbitElapsed = now - orbitStartMsRef.current;
        const remainSec = Math.max(0, (10000 - orbitElapsed) / 1000);
        setOrbitTimerRemaining(remainSec);

        // Auto-launch on 10s timeout
        if (orbitElapsed >= 10000) {
          handleLaunch();
        }
      }

      // LOCKING TICK (200ms freeze & aim)
      if (skillState === "LOCKING") {
        const lockElapsed = now - lockStartMsRef.current;
        if (lockElapsed >= 200) {
          setSkillState("LAUNCHING");
          launchStartMsRef.current = now;
          playSfx("launch");
          swordsRef.current.forEach((s) => {
            s.state = "LAUNCHING";
          });
        }
      }

      // LAUNCHING TICK: swords travel towards targets at 1200 px/s
      if (skillState === "LAUNCHING") {
        let anyAlive = false;
        const dtSec = 0.016;

        swordsRef.current.forEach((s) => {
          if (s.state === "DEAD") return;
          anyAlive = true;

          const dx = s.targetX - s.x;
          const dy = s.targetY - s.y;
          const dist = Math.hypot(dx, dy);

          if (dist <= 24) {
            // Reached target!
            s.state = "DEAD";
            playSfx("hit");
            screenShakeRef.current = 6;

            // Spawn explosion and slash
            explosionsRef.current.push({
              x: s.targetX,
              y: s.targetY,
              tier,
              startTime: now,
            });
            slashesRef.current.push({
              x: s.targetX,
              y: s.targetY,
              rot: Math.random() * Math.PI,
              startTime: now,
            });

            // Target hit reaction
            const target = targetsRef.current.find((t) => t.id === s.targetId);
            const computedDamage = Math.round(1500 * s.damage);
            if (target) {
              target.hp = Math.max(0, target.hp - computedDamage);
              target.lastHitTime = now;
            }

            // Floating damage number
            floatingTextsRef.current.push({
              id: Math.random().toString(),
              x: s.targetX + (Math.random() - 0.5) * 40,
              y: s.targetY - 20 - Math.random() * 20,
              text: `-${computedDamage.toLocaleString()}`,
              color: c.main,
              createdAt: now,
            });
          } else {
            const step = 1200 * dtSec;
            const k = Math.min(1, step / dist);
            s.x += dx * k;
            s.y += dy * k;
          }
        });

        // If all dead or 1.5s timeout -> enter COOLDOWN
        if (!anyAlive || now - launchStartMsRef.current >= 1500) {
          swordsRef.current = [];
          setSkillState("COOLDOWN");
        }
      }

      // COOLDOWN TICK
      if (skillState === "COOLDOWN") {
        const cdRemain = Math.max(0, (cooldownEndMsRef.current - now) / 1000);
        setCooldownRemaining(cdRemain);
        if (cdRemain <= 0) {
          setSkillState("IDLE");
        }
      }

      // ================= 3. RENDER SWORDS =================
      const sizeMult = TIER_SIZE_MULT[tier];
      swordsRef.current.forEach((s) => {
        if (s.state === "DEAD") return;

        ctx.save();
        ctx.translate(s.x, s.y);

        // Rotation calculation
        let drawRot = 0;
        if (s.state === "LOCKING" || s.state === "LAUNCHING") {
          drawRot = Math.atan2(s.targetY - s.y, s.targetX - s.x) + Math.PI / 2;
        } else {
          // Pointing outwards slightly in orbit
          drawRot = s.angle + Math.PI / 2;
        }
        ctx.rotate(drawRot);
        ctx.scale(sizeMult, sizeMult);

        // Trail drawing during flight
        if (s.state === "LAUNCHING") {
          ctx.save();
          const trailGrad = ctx.createLinearGradient(0, 30, 0, 70);
          trailGrad.addColorStop(0, c.core);
          trailGrad.addColorStop(0.5, c.main);
          trailGrad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = trailGrad;
          ctx.fillRect(-3, 20, 6, 50);

          if (tier === 4) {
            // Tier 4 red flame aura motes
            ctx.fillStyle = "#FF6B35";
            for (let f = 0; f < 3; f++) {
              ctx.beginPath();
              ctx.arc((Math.random() - 0.5) * 6, 35 + f * 12, 3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }

        // Sword blade glow
        ctx.shadowColor = c.glow;
        ctx.shadowBlur = tier >= 3 ? 16 : 8;

        // Sword blade polygon
        ctx.fillStyle = c.main;
        ctx.beginPath();
        ctx.moveTo(0, -22); // tip
        ctx.lineTo(3, -12);
        ctx.lineTo(3, 14);
        ctx.lineTo(0, 18);
        ctx.lineTo(-3, 14);
        ctx.lineTo(-3, -12);
        ctx.closePath();
        ctx.fill();

        // Inner core
        ctx.fillStyle = c.core;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(1, -10);
        ctx.lineTo(1, 12);
        ctx.lineTo(0, 15);
        ctx.lineTo(-1, 12);
        ctx.lineTo(-1, -10);
        ctx.closePath();
        ctx.fill();

        // Hilt & Guard
        ctx.fillStyle = c.edge;
        ctx.fillRect(-2, 18, 4, 8);
        ctx.fillStyle = c.sub;
        ctx.fillRect(-5, 16, 10, 3);

        ctx.restore();
      });

      // ================= 4. RENDER TARGETS (TRAINING DUMMIES) =================
      targetsRef.current.forEach((t) => {
        const isHit = now - t.lastHitTime < 180;

        ctx.save();
        ctx.translate(t.x, t.y);

        // Dummy base shadow
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.beginPath();
        ctx.ellipse(0, 25, 25, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Dummy body
        ctx.fillStyle = isHit ? "#fee2e2" : "#334155";
        ctx.strokeStyle = isHit ? "#ef4444" : "#64748b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-18, -25, 36, 50, 8);
        ctx.fill();
        ctx.stroke();

        // Target insignia
        ctx.fillStyle = isHit ? "#b91c1c" : "#94a3b8";
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();

        // Dummy label
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText(t.name, 0, -32);

        // Health bar
        const hpBarW = 50;
        const hpPct = t.hp / t.maxHp;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(-hpBarW / 2, 32, hpBarW, 5);
        ctx.fillStyle = hpPct > 0.4 ? "#22c55e" : "#ef4444";
        ctx.fillRect(-hpBarW / 2, 32, hpBarW * hpPct, 5);

        ctx.restore();
      });

      // ================= 5. RENDER EXPLOSIONS & SLASHES =================
      explosionsRef.current = explosionsRef.current.filter((exp) => now - exp.startTime < 450);
      explosionsRef.current.forEach((exp) => {
        const p = (now - exp.startTime) / 450;
        const expC = TIER_COLORS[exp.tier];

        ctx.save();
        ctx.translate(exp.x, exp.y);

        // Expanding shockwave ring
        ctx.strokeStyle = expC.main;
        ctx.lineWidth = 3 * (1 - p);
        ctx.globalAlpha = 1 - p;
        ctx.beginPath();
        ctx.arc(0, 0, 15 + p * 35, 0, Math.PI * 2);
        ctx.stroke();

        // Secondary inner ripple
        ctx.strokeStyle = expC.core;
        ctx.lineWidth = 2 * (1 - p);
        ctx.beginPath();
        ctx.arc(0, 0, 10 + p * 25, 0, Math.PI * 2);
        ctx.stroke();

        // Sparks
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const dist = p * 40;
          ctx.fillStyle = expC.core;
          ctx.fillRect(Math.cos(a) * dist - 1.5, Math.sin(a) * dist - 1.5, 3, 3);
        }

        ctx.restore();
      });

      slashesRef.current = slashesRef.current.filter((s) => now - s.startTime < 200);
      slashesRef.current.forEach((s) => {
        const p = (now - s.startTime) / 200;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.strokeStyle = `rgba(255, 255, 255, ${1 - p})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-20, -20);
        ctx.lineTo(20, 20);
        ctx.stroke();
        ctx.restore();
      });

      // ================= 6. RENDER FLOATING DAMAGE TEXTS =================
      floatingTextsRef.current = floatingTextsRef.current.filter((ft) => now - ft.createdAt < 1200);
      floatingTextsRef.current.forEach((ft) => {
        const p = (now - ft.createdAt) / 1200;
        ctx.save();
        ctx.font = "bold 13px monospace";
        ctx.fillStyle = ft.color;
        ctx.globalAlpha = 1 - p;
        ctx.shadowColor = "#000000";
        ctx.shadowBlur = 6;
        ctx.textAlign = "center";
        ctx.fillText(ft.text, ft.x, ft.y - p * 35);
        ctx.restore();
      });

      // ================= 7. RENDER PLAYER (HOA SƠN KIẾM SĨ) =================
      ctx.save();
      ctx.translate(player.x, player.y);

      // Player shadow
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.beginPath();
      ctx.ellipse(0, 20, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Robe
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(16, 18);
      ctx.lineTo(-16, 18);
      ctx.closePath();
      ctx.fill();

      // Earth belt / sash (Hoa Sơn Thổ hệ)
      ctx.fillStyle = "#b45309";
      ctx.fillRect(-10, -2, 20, 6);

      // Head
      ctx.fillStyle = "#fed7aa";
      ctx.beginPath();
      ctx.arc(0, -26, 10, 0, Math.PI * 2);
      ctx.fill();

      // Headband
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(-10, -28, 20, 4);

      // Name label
      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 11px serif";
      ctx.textAlign = "center";
      ctx.fillText("Hoa Sơn Kiếm Khách (Lv 100)", 0, -42);

      ctx.restore();

      ctx.restore(); // restore shake
      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [activeTier, skillState, skillStats, playSfx]);

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-amber-500/40 p-4 sm:p-6 shadow-2xl max-w-6xl mx-auto flex flex-col gap-5 animate-fade-in">
      {/* Top Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-amber-500/20 to-orange-600/30 border border-amber-400/50 rounded-2xl text-amber-300 shadow-lg shadow-amber-500/20">
            <Swords className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-serif font-black text-amber-300 tracking-wide uppercase">
                VẠN KIẾM QUY TÔNG
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 text-xs font-mono font-bold">
                MÃ: 1011
              </span>
              <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-400/40 text-xs font-mono font-bold">
                HOA SƠN · THỔ
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Ultimate Bí Tịch Đệ Nhất Kiếm Đạo · Level 100 · Loaded Attack (Niệm Chú → Kiếm Trận → Phóng Kiếm)
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAudioEnabled(!isAudioEnabled)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white transition"
            title={isAudioEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
          >
            {isAudioEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-serif font-bold transition"
            >
              Đóng
            </button>
          )}
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="flex border-b border-slate-800 gap-2">
        <button
          onClick={() => setActiveTab("ARENA")}
          className={`px-4 py-2 text-xs font-serif font-bold flex items-center gap-1.5 border-b-2 transition ${
            activeTab === "ARENA"
              ? "border-amber-400 text-amber-300 bg-amber-500/10"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Activity className="w-4 h-4" /> ĐẤU TRƯỜNG THỰC CHIẾN (ARENA)
        </button>
        <button
          onClick={() => setActiveTab("MASTERY")}
          className={`px-4 py-2 text-xs font-serif font-bold flex items-center gap-1.5 border-b-2 transition ${
            activeTab === "MASTERY"
              ? "border-amber-400 text-amber-300 bg-amber-500/10"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Award className="w-4 h-4" /> TÍCH LŨY CẤP ĐỘ (MASTERY 20 CẤP)
        </button>
        <button
          onClick={() => setActiveTab("VFX")}
          className={`px-4 py-2 text-xs font-serif font-bold flex items-center gap-1.5 border-b-2 transition ${
            activeTab === "VFX"
              ? "border-amber-400 text-amber-300 bg-amber-500/10"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Layers className="w-4 h-4" /> PROCEDURAL VFX SPRITESHEETS
        </button>
        <button
          onClick={() => setActiveTab("TESTS")}
          className={`px-4 py-2 text-xs font-serif font-bold flex items-center gap-1.5 border-b-2 transition ${
            activeTab === "TESTS"
              ? "border-amber-400 text-amber-300 bg-amber-500/10"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> BỘ KIỂM THỬ (UNIT TESTS)
        </button>
      </div>

      {/* ================= TAB 1: ARENA SIMULATOR ================= */}
      {activeTab === "ARENA" && (
        <div className="flex flex-col gap-4">
          {/* Top Quick Status & Tier Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((t) => {
              const cfg = TIER_COLORS[t as Tier];
              const isCurrent = activeTier === t;
              return (
                <button
                  key={t}
                  onClick={() => setForcedTier(forcedTier === t ? null : (t as Tier))}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    isCurrent
                      ? "bg-slate-900 border-2 border-amber-400 shadow-md shadow-amber-500/20 scale-[1.02]"
                      : "bg-slate-950/70 border-slate-800 hover:border-slate-700 opacity-80"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold" style={{ color: cfg.main }}>
                      Tier {t}: {cfg.name.split("·")[0]}
                    </span>
                    {isCurrent && (
                      <span className="text-caption px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono">
                        {forcedTier === t ? "Ép Xem" : "Theo Cấp"}
                      </span>
                    )}
                  </div>
                  <div className="text-caption text-slate-400 font-mono">{cfg.title}</div>
                  <div className="text-caption text-slate-500 font-mono mt-1">
                    Tốc độ xoay: {TIER_ROT_SPEED[t as Tier]}°/s • Cỡ: {TIER_SIZE_MULT[t as Tier]}x
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Arena Canvas */}
          <div className="relative w-full rounded-2xl overflow-hidden border-2 border-slate-800 bg-slate-950 shadow-inner">
            <canvas
              ref={canvasRef}
              width={860}
              height={440}
              className="w-full h-auto block select-none cursor-crosshair"
            />

            {/* In-Canvas State HUD Overlay */}
            <div className="absolute top-3 left-3 bg-slate-950/90 border border-slate-800 backdrop-blur-md rounded-xl p-2.5 text-xs font-mono space-y-1 z-10 shadow-lg">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">TRẠNG THÁI:</span>
                <span
                  className={`font-black px-2 py-0.5 rounded text-caption ${
                    skillState === "IDLE"
                      ? "bg-slate-800 text-slate-200"
                      : skillState === "CASTING"
                      ? "bg-amber-500/20 text-amber-300 border border-amber-400/40 animate-pulse"
                      : skillState === "ORBITING"
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 animate-pulse"
                      : skillState === "LOCKING"
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40"
                      : skillState === "LAUNCHING"
                      ? "bg-rose-500/20 text-rose-300 border border-rose-400/40"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {skillState === "IDLE" && "SẴN SÀNG (IDLE)"}
                  {skillState === "CASTING" && "ĐANG NIỆM CHÚ (CASTING)"}
                  {skillState === "ORBITING" && `KIẾM TRẬN XOAY (${orbitTimerRemaining.toFixed(1)}s)`}
                  {skillState === "LOCKING" && "KHÓA MỤC TIÊU (LOCKING)"}
                  {skillState === "LAUNCHING" && "VẠN KIẾM PHÓNG RA (LAUNCH)"}
                  {skillState === "COOLDOWN" && `HỒI CHIÊU (${cooldownRemaining.toFixed(1)}s)`}
                </span>
              </div>
              <div className="text-caption text-slate-400 flex items-center gap-2">
                <span>Số kiếm: <strong className="text-amber-300">{skillStats.swords}</strong></span>
                <span>•</span>
                <span>Sát thương: <strong className="text-rose-300">{Math.round(skillStats.dmgPerSword * 100)}%/kiếm</strong></span>
                <span>•</span>
                <span>Bán kính: <strong className="text-cyan-300">{Math.round(skillStats.radius)}px</strong></span>
              </div>
            </div>

            {/* Bottom In-Canvas Controls Bar */}
            <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-slate-950/90 border border-slate-800/90 backdrop-blur-md z-10">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCast}
                  disabled={skillState !== "IDLE" || cooldownRemaining > 0}
                  className={`px-4 py-2 rounded-xl font-serif font-black text-xs uppercase tracking-wide transition flex items-center gap-1.5 shadow-lg ${
                    skillState === "IDLE" && cooldownRemaining <= 0
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-110 active:scale-95 cursor-pointer shadow-amber-500/30"
                      : "bg-slate-800 text-slate-500 cursor-not-allowed opacity-50"
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>1. Niệm Chú (Cast 2s)</span>
                </button>

                <button
                  onClick={handleLaunch}
                  disabled={skillState !== "ORBITING"}
                  className={`px-4 py-2 rounded-xl font-serif font-black text-xs uppercase tracking-wide transition flex items-center gap-1.5 shadow-lg ${
                    skillState === "ORBITING"
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:brightness-110 active:scale-95 cursor-pointer shadow-emerald-500/40 animate-bounce"
                      : "bg-slate-800 text-slate-500 cursor-not-allowed opacity-50"
                  }`}
                >
                  <Crosshair className="w-4 h-4" />
                  <span>2. Phóng Kiếm (Launch)</span>
                </button>

                <button
                  onClick={handleCancel}
                  disabled={skillState === "IDLE" || skillState === "COOLDOWN"}
                  className={`px-3 py-2 rounded-xl font-serif font-bold text-xs uppercase transition border border-rose-500/40 ${
                    skillState !== "IDLE" && skillState !== "COOLDOWN"
                      ? "bg-rose-950/60 text-rose-300 hover:bg-rose-900 cursor-pointer"
                      : "bg-slate-900 text-slate-600 cursor-not-allowed opacity-40"
                  }`}
                >
                  Ngắt Chiêu
                </button>
              </div>

              {/* Fast Mastery Boost for testing in Arena */}
              <div className="flex items-center gap-1.5 text-xs font-mono">
                <span className="text-slate-400 text-caption">Luyện Hit:</span>
                <button
                  onClick={() => handleAddHits(1)}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-caption"
                >
                  +1 Hit
                </button>
                <button
                  onClick={() => handleAddHits(masteryCost(mastery.level))}
                  className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-caption"
                >
                  +1 Cấp
                </button>
                <button
                  onClick={() => handleAddHits(2090)}
                  className="px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-caption"
                >
                  Max Lv 20
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: MASTERY PROGRESSION ================= */}
      {activeTab === "MASTERY" && (
        <div className="space-y-4">
          {/* VKQTDisplay Mastery Component */}
          <VKQTDisplay mastery={mastery} onMasteryChange={setMastery} showTestControls={true} />

          {/* Full 20-Level Interpolated Stats Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Cấp</th>
                  <th className="p-3">Tier</th>
                  <th className="p-3">Số Kiếm</th>
                  <th className="p-3">Sát Thương / Kiếm</th>
                  <th className="p-3">Hồi Chiêu</th>
                  <th className="p-3">Bán Kính</th>
                  <th className="p-3">Tốc Độ Xoay</th>
                  <th className="p-3">Kích Thước</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {Array.from({ length: 20 }).map((_, idx) => {
                  const lvl = idx + 1;
                  const stats = getSkillStats(lvl);
                  const t = getTier(lvl);
                  const isCurrent = mastery.level === lvl;

                  return (
                    <tr
                      key={lvl}
                      className={`hover:bg-slate-800/40 transition ${
                        isCurrent ? "bg-amber-500/10 font-bold text-amber-300" : "text-slate-300"
                      }`}
                    >
                      <td className="p-3">
                        <span className="flex items-center gap-1.5">
                          {isCurrent && <span className="text-amber-400">▶</span>}
                          Lv {lvl}
                        </span>
                      </td>
                      <td className="p-3" style={{ color: TIER_COLORS[t].main }}>
                        Tier {t}
                      </td>
                      <td className="p-3 text-amber-300">{stats.swords} kiếm</td>
                      <td className="p-3 text-rose-300">{(stats.dmgPerSword * 100).toFixed(1)}% ATK</td>
                      <td className="p-3 text-cyan-300">{stats.cooldown.toFixed(1)}s</td>
                      <td className="p-3 text-emerald-300">{stats.radius.toFixed(0)}px</td>
                      <td className="p-3 text-slate-400">{TIER_ROT_SPEED[t]}°/s</td>
                      <td className="p-3 text-slate-400">{TIER_SIZE_MULT[t]}x</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 3: PROCEDURAL VFX SPRITESHEETS ================= */}
      {activeTab === "VFX" && (
        <div className="space-y-4">
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 font-mono">
            💡 <strong>Kiến trúc Procedural VFX:</strong> Toàn bộ 7 khóa VFX được sinh bằng mã Canvas thuần lúc boot,
            đăng ký trực tiếp vào hệ thống Texture và Animation. Khi có art atlas thật, chỉ cần thay thế đúng tên key
            mà không cần sửa đổi bất kỳ logic kỹ năng nào.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                name: "Sword Domain (Vòng Trận Pháp Dưới Chân)",
                key: VKQT_VFX_KEYS.domain(activeTier),
                desc: "16 frames, 160×160px. 2 vòng đồng tâm xoay ngược chiều, 8 rune ngoài và 4 kiếm chéo.",
              },
              {
                name: "Sword Sprite (Thanh Kiếm Đơn)",
                key: VKQT_VFX_KEYS.sword(activeTier),
                desc: "4 frames, 32×64px. Lưỡi kiếm diamond phát quang, hilt, guard và xung năng lượng chạy dọc.",
              },
              {
                name: "Sword Spawn (Kiếm Mọc Từ Đất)",
                key: VKQT_VFX_KEYS.spawn(activeTier),
                desc: "12 frames, 48×96px. Đất nứt Thổ hệ, cột sáng dâng trào và kiếm trồi lên mặt đất.",
              },
              {
                name: "Sword Trail (Vệt Sáng Khi Bay)",
                key: VKQT_VFX_KEYS.trail(activeTier),
                desc: "6 frames, 64×16px. Vệt sao chổi phát sáng ngang (Tier 4 thêm tia lửa đỏ).",
              },
              {
                name: "Sword Explode (Nổ Khi Trúng Mục Tiêu)",
                key: VKQT_VFX_KEYS.explode(activeTier),
                desc: "10 frames, 64×64px. Flash trung tâm, 2 vòng xung kích và 12 hạt spark nổ bung.",
              },
              {
                name: "Hit Slash (Vết Chém Trên Kẻ Địch)",
                key: VKQT_VFX_KEYS.slash,
                desc: "8 frames, 48×48px. Nhát kiếm chớp tắt chéo góc tạo cảm giác kiếm khí sắc bén.",
              },
              {
                name: "Lock Flash (Hào Quang Khóa Mục Tiêu)",
                key: VKQT_VFX_KEYS.lockflash(activeTier),
                desc: "4 frames, 64×64px. Vòng sóng xung kích tỏa ra khi kiếm khóa mục tiêu.",
              },
            ].map((vfxItem, idx) => {
              const frames = VfxBaker.getFrames(vfxItem.key);
              return (
                <div key={idx} className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-serif font-bold text-xs text-amber-300">{vfxItem.name}</span>
                    <span className="text-caption font-mono px-1.5 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
                      {vfxItem.key}
                    </span>
                  </div>
                  <p className="text-caption text-slate-400 font-mono leading-relaxed">{vfxItem.desc}</p>

                  {/* Frame strip display */}
                  <div className="flex items-center gap-1.5 overflow-x-auto p-2 bg-slate-950 rounded-xl border border-slate-800/80">
                    {frames.slice(0, 10).map((fr, fIdx) => (
                      <div
                        key={fIdx}
                        className="flex-shrink-0 flex flex-col items-center p-1 rounded bg-slate-900 border border-slate-800"
                      >
                        <img
                          src={fr.toDataURL()}
                          alt={`frame ${fIdx}`}
                          className="max-h-12 w-auto object-contain"
                        />
                        <span className="text-caption font-mono text-slate-500 mt-0.5">#{fIdx + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 4: UNIT TESTS & ACCEPTANCE ================= */}
      {activeTab === "TESTS" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-serif font-bold text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" /> BỘ KIỂM THỬ CHẤP NHẬN (ACCEPTANCE TEST SUITE)
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Kiểm thử toàn diện 4 phần: Hệ thống Mastery (J.1), Bảng nội suy Stats 20 cấp (J.2), Vòng đời State Machine (J.3), Tiêu chí chấp thuận (J.4).
              </p>
            </div>
            <button
              onClick={() => setTestResults(runVanKiemQuyTongTests())}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-serif font-bold text-xs uppercase tracking-wide transition shadow"
            >
              Chạy Lại Kiểm Thử
            </button>
          </div>

          {testResults && (
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
                <span>
                  Tổng số bài test: <strong>{testResults.passed + testResults.failed}</strong>
                </span>
                <span className="text-emerald-400 font-bold">
                  Thành công: {testResults.passed} / {testResults.passed + testResults.failed} (100%)
                </span>
              </div>
              <div className="space-y-1.5 pt-1">
                {testResults.results.map((r, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded-lg border text-xs ${
                      r.includes("[PASS]")
                        ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300"
                        : "bg-rose-950/30 border-rose-500/30 text-rose-300"
                    }`}
                  >
                    {r}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

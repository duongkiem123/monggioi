/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import { soundEffects } from "../utils/SoundEffects";
import { playerProfile } from "../utils/playerProfile";
import { combatSyncManager } from "../utils/CombatSyncManager";
import { calculateCharacterSheet } from "../utils/CharacterSheetEngine";
import { Item, PlayerStats, ElementType, Rarity, EquipmentSlotType } from "../types";
import { createRandomItem } from "../utils/gameData";
import {
  Sword,
  Shield,
  Award,
  CheckCircle2,
  ArrowLeft,
  Flame,
  Zap,
  Sparkles,
  RotateCcw,
  Skull,
  Play,
  Pause,
  Backpack,
  Compass,
  ChevronRight,
  Clover,
  TreePine,
  Feather,
  Coins
} from "lucide-react";

export interface ForestScreenProps {
  onReturnToSect: () => void;
  onWolvesDefeated?: () => void;
  onGoToCombat?: () => void;
  playerStats?: PlayerStats;
  equippedItems?: Item[];
  onAddRewards?: (exp: number, gold: number, stone: number, herb: number, items: Item[], killedEnemyName?: string) => void;
}

export interface WildernessMonster {
  id: string;
  name: string;
  icon: string;
  level: number;
  maxHp: number;
  hp: number;
  atk: number;
  element: ElementType;
  isBoss: boolean;
  dropDaThu: number;
  dropXuongThu: number;
  expReward: number;
  goldReward: number;
  isDead: boolean;
}

interface DamagePopup {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

const MONSTER_TEMPLATES = [
  { name: "Sói Rừng Hoang", icon: "🐺", baseHp: 45, atk: 12, element: ElementType.KIM, da: 1, xuong: 1, exp: 25, gold: 18 },
  { name: "Hắc Phong Dã Trư", icon: "🐗", baseHp: 70, atk: 15, element: ElementType.THO, da: 2, xuong: 1, exp: 35, gold: 24 },
  { name: "Độc Vĩ Cự Hạt", icon: "🦂", baseHp: 55, atk: 18, element: ElementType.MOC, da: 1, xuong: 2, exp: 30, gold: 22 },
  { name: "Cuồng Nộ Hắc Hổ", icon: "🐯", baseHp: 110, atk: 25, element: ElementType.HOA, da: 3, xuong: 2, exp: 60, gold: 45 },
  { name: "Bạch Lang Tinh Anh", icon: "🐺", baseHp: 130, atk: 28, element: ElementType.THUY, da: 3, xuong: 3, exp: 75, gold: 55 },
];

export const ForestScreen: React.FC<ForestScreenProps> = ({
  onReturnToSect,
  onWolvesDefeated,
  onGoToCombat,
  playerStats,
  equippedItems = [],
  onAddRewards
}) => {
  // Zone selection
  const [currentZone, setCurrentZone] = useState<1 | 2 | 3>(1);
  const [wolvesKilledTotal, setWolvesKilledTotal] = useState<number>(0);
  const [totalMonstersKilled, setTotalMonstersKilled] = useState<number>(0);
  const [isAutoHunting, setIsAutoHunting] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);
  const [damagePopups, setDamagePopups] = useState<DamagePopup[]>([]);
  const [bossSummoned, setBossSummoned] = useState<boolean>(false);

  // Fallback player stats if not passed
  const safeStats: PlayerStats = useMemo(() => {
    if (playerStats) return playerStats;
    return {
      name: "Đạo Hữu Vô Danh",
      element: ElementType.KIM,
      title: "Luyện Khí Tầng 1",
      level: 1,
      exp: 0,
      maxExp: 100,
      hp: 120,
      maxHp: 120,
      mp: 50,
      maxMp: 50,
      gold: 100,
      stones: 2,
      herbs: 0,
      elementPoints: { KIM: 10, MOC: 10, THUY: 10, HOA: 10, THO: 10 },
      baseAtk: 25,
      baseDef: 10,
      baseCrit: 0.08,
      unassignedPoints: 0,
      congPhapLevels: { atk: 1, hp: 1, def: 1, crit: 1 },
      thanThucCapacity: 100
    };
  }, [playerStats]);

  // Compute 4-group character sheet
  const charSheet = useMemo(() => {
    return calculateCharacterSheet(safeStats, equippedItems);
  }, [safeStats, equippedItems]);

  const playerAtk = Math.max(25, charSheet.general.ngoaiCong.max || safeStats.baseAtk || 30);
  const playerCrit = Math.min(85, Math.round(((safeStats.baseCrit || 0.05) * 100) + (charSheet.potential.thanPhap * 0.1)));
  const playerDodge = charSheet.general.dodgePct || 10;

  // Local player HP in the wilderness
  const maxPlayerHp = charSheet.general.hp.max || safeStats.maxHp || 500;
  const [localHp, setLocalHp] = useState<number>(maxPlayerHp);

  // Initialize monster pack based on zone
  const spawnMonsterPack = (zone: 1 | 2 | 3, withBoss = false): WildernessMonster[] => {
    const mult = zone === 1 ? 1.0 : zone === 2 ? 1.8 : 3.0;
    const count = 3;
    const pack: WildernessMonster[] = [];

    for (let i = 0; i < count; i++) {
      const template = MONSTER_TEMPLATES[Math.min(MONSTER_TEMPLATES.length - 1, (zone - 1) * 2 + (i % 2))];
      const maxHp = Math.round(template.baseHp * mult);
      pack.push({
        id: `mob_${Date.now()}_${i}_${Math.random()}`,
        name: template.name + " " + String.fromCharCode(65 + i),
        icon: template.icon,
        level: zone * 10 + i * 2,
        maxHp,
        hp: maxHp,
        atk: Math.round(template.atk * mult),
        element: template.element,
        isBoss: false,
        dropDaThu: Math.round(template.da * mult),
        dropXuongThu: Math.round(template.xuong * mult),
        expReward: Math.round(template.exp * mult),
        goldReward: Math.round(template.gold * mult),
        isDead: false,
      });
    }

    if (withBoss) {
      const bossHp = Math.round(450 * mult);
      pack.push({
        id: `boss_wolf_${Date.now()}`,
        name: "Ngân Lang Yêu Vương (BOSS)",
        icon: "👑",
        level: zone * 15 + 10,
        maxHp: bossHp,
        hp: bossHp,
        atk: Math.round(45 * mult),
        element: ElementType.KIM,
        isBoss: true,
        dropDaThu: 8,
        dropXuongThu: 5,
        expReward: Math.round(300 * mult),
        goldReward: Math.round(250 * mult),
        isDead: false,
      });
    }

    return pack;
  };

  const [monsters, setMonsters] = useState<WildernessMonster[]>(() => spawnMonsterPack(1));

  // Add floating damage popup
  const addDamagePopup = (text: string, color: string) => {
    const id = `pop_${Date.now()}_${Math.random()}`;
    setDamagePopups((prev) => [...prev, { id, x: 50 + (Math.random() - 0.5) * 40, y: 50, text, color }]);
    setTimeout(() => {
      setDamagePopups((prev) => prev.filter((p) => p.id !== id));
    }, 900);
  };

  // Attack a monster
  const handleAttackMonster = (id: string) => {
    const target = monsters.find((m) => m.id === id);
    if (!target || target.isDead) return;

    soundEffects.playSlash();

    // Damage & Crit calculation
    const isCrit = Math.random() * 100 < playerCrit;
    let hitDmg = Math.round(playerAtk * (isCrit ? 1.75 : 1.0) * (0.9 + Math.random() * 0.25));
    
    // Elemental status proc bonus from Group 4 Special Attributes
    if (charSheet.specialOptions.satThuongVatLyFlat > 0) {
      hitDmg += charSheet.specialOptions.satThuongVatLyFlat;
    }

    // Lifesteal
    if (charSheet.specialOptions.hutSinhLucPct > 0) {
      const heal = Math.max(1, Math.round(hitDmg * (charSheet.specialOptions.hutSinhLucPct / 100)));
      setLocalHp((prev) => Math.min(maxPlayerHp, prev + heal));
    }

    addDamagePopup(isCrit ? `💥 BẠO KÍCH! -${hitDmg}` : `-${hitDmg}`, isCrit ? "#fbbf24" : "#ffffff");
    combatSyncManager.recordDamage(hitDmg, "Hắc Phong Lâm", target.name, target.isBoss);

    const nextMonsters = monsters.map((mob) => {
      if (mob.id === id && !mob.isDead) {
        const newHp = Math.max(0, mob.hp - hitDmg);
        const isNowDead = newHp === 0;

        if (isNowDead) {
          combatSyncManager.recordKill(mob.name, mob.isBoss, "Hắc Phong Lâm");
          soundEffects.playHit();
          
          // Material drops
          playerProfile.addMaterials(mob.dropDaThu, mob.dropXuongThu);
          
          // Rewards roll
          let droppedItems: Item[] = [];
          const luckBonus = (charSheet.specialOptions.mayMan || 0) * 0.005;
          const dropChance = mob.isBoss ? 1.0 : 0.12 + luckBonus;
          if (Math.random() < dropChance) {
            const rarity = mob.isBoss ? Rarity.HIEM : Math.random() < 0.2 ? Rarity.TOT : Rarity.THUONG;
            const estItemLevel = Math.max(1, Math.round(mob.maxHp / 45));
            const newItem = createRandomItem(rarity, undefined, undefined, estItemLevel);
            droppedItems.push(newItem);
            addDamagePopup(`🎁 Nhặt được: ${newItem.name}!`, "#38bdf8");
          }

          if (onAddRewards) {
            onAddRewards(mob.expReward, mob.goldReward, mob.isBoss ? 2 : 0, 1, droppedItems, mob.name);
          }

          setTotalMonstersKilled((prev) => prev + 1);

          if (mob.name.includes("Sói Rừng")) {
            setWolvesKilledTotal((prev) => {
              const updated = prev + 1;
              if (updated >= 3) {
                onWolvesDefeated?.();
                setMessage("🎉 Đã hoàn thành mục tiêu: Tiêu diệt 3 con Sói Rừng! Có thể quay về Sư Môn để trả nhiệm vụ.");
              }
              return updated;
            });
          }
        }
        return { ...mob, hp: newHp, isDead: isNowDead };
      }
      return mob;
    });

    setMonsters(nextMonsters);

    // Monster counterattack if not dead
    const aliveMob = nextMonsters.find((m) => m.id === id && !m.isDead);
    if (aliveMob) {
      setTimeout(() => {
        // Evasion check
        if (Math.random() * 100 < playerDodge) {
          soundEffects.playDodge();
          addDamagePopup("💨 NÉ TRÁNH!", "#38bdf8");
          return;
        }

        const rawEnemyDmg = aliveMob.atk;
        const netDmg = Math.max(5, rawEnemyDmg - Math.round(charSheet.potential.sinhKhi * 0.5));
        setLocalHp((prev) => {
          const nextHp = Math.max(1, prev - netDmg);
          if (nextHp <= Math.max(5, Math.round(maxPlayerHp * 0.15))) {
            setIsAutoHunting((hunting) => {
              if (hunting) {
                setMessage("⚠️ Sinh lực nguy kịch! Tự động tạm dừng treo máy — Hãy nhấn [Nghỉ Ngơi Hồi Huyết] trước khi chiến tiếp.");
              }
              return false;
            });
          }
          return nextHp;
        });
        addDamagePopup(`Quái cắn: -${netDmg}`, "#ef4444");
        soundEffects.playHit();

        // Melee Reflect
        if (charSheet.specialOptions.phanDonCanChienPct > 0) {
          const reflectDmg = Math.max(1, Math.round(netDmg * (charSheet.specialOptions.phanDonCanChienPct / 100)));
          setMonsters((prevList) =>
            prevList.map((m) =>
              m.id === id ? { ...m, hp: Math.max(0, m.hp - reflectDmg), isDead: m.hp - reflectDmg <= 0 } : m
            )
          );
          addDamagePopup(`🛡️ Phản đòn -${reflectDmg}`, "#f59e0b");
        }
      }, 350);
    }
  };

  const handleRestHeal = () => {
    soundEffects.playSuccess();
    setLocalHp(maxPlayerHp);
    addDamagePopup(`💚 Hồi Đầy +${maxPlayerHp} HP`, "#34d399");
    setMessage(null);
  };

  // Check if current wave is fully cleared -> spawn fresh pack
  const allDead = monsters.every((m) => m.isDead);

  const handleRespawnPack = () => {
    soundEffects.playSuccess();
    setMonsters(spawnMonsterPack(currentZone, bossSummoned));
    setMessage(null);
  };

  // Summon Boss
  const handleSummonBoss = () => {
    soundEffects.playThunder();
    setBossSummoned(true);
    setMonsters(spawnMonsterPack(currentZone, true));
    setMessage("⚠️ NGÂN LANG YÊU VƯƠNG ĐÃ XUẤT HIỆN! Hãy tập trung toàn lực trảm sát!");
  };

  // Auto-Hunt ticker
  useEffect(() => {
    if (!isAutoHunting) return;
    const interval = setInterval(() => {
      const firstAlive = monsters.find((m) => !m.isDead);
      if (firstAlive) {
        handleAttackMonster(firstAlive.id);
      } else {
        handleRespawnPack();
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [isAutoHunting, monsters, currentZone]);

  return (
    <div className="relative w-full flex-1 bg-slate-950 text-slate-100 flex flex-col items-center justify-between p-3 sm:p-5 select-none">
      {/* Background Forest Graphic */}
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/40 via-slate-950 to-slate-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/15 via-transparent to-transparent pointer-events-none" />

      {/* Header Bar */}
      <div className="relative z-10 w-full max-w-5xl flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 gap-3">
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <button
            onClick={onReturnToSect}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-serif font-bold text-amber-300 border border-slate-700 transition cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" /> TRỞ VỀ SƯ MÔN
          </button>
          
          <div className="flex flex-wrap bg-slate-900 p-1 rounded-xl border border-slate-800 gap-1">
            <button
              onClick={() => {
                setCurrentZone(1);
                setMonsters(spawnMonsterPack(1));
              }}
              className={`px-3 py-1 rounded-lg text-xs font-serif font-bold transition whitespace-nowrap cursor-pointer ${
                currentZone === 1 ? "bg-emerald-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Rìa Rừng (Lv.1-20)
            </button>
            <button
              onClick={() => {
                setCurrentZone(2);
                setMonsters(spawnMonsterPack(2));
              }}
              className={`px-3 py-1 rounded-lg text-xs font-serif font-bold transition whitespace-nowrap cursor-pointer ${
                currentZone === 2 ? "bg-teal-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Rừng Sâu (Lv.21-50)
            </button>
            <button
              onClick={() => {
                setCurrentZone(3);
                setMonsters(spawnMonsterPack(3));
              }}
              className={`px-3 py-1 rounded-lg text-xs font-serif font-bold transition whitespace-nowrap cursor-pointer ${
                currentZone === 3 ? "bg-purple-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Cấm Địa (Lv.51-100)
            </button>
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-lg font-serif font-black text-emerald-300 uppercase tracking-wide flex items-center justify-center gap-2">
            <TreePine className="w-5 h-5 text-emerald-400" />
            <span>HẮC PHONG LÂM (DÃ NGOẠI TRẢM QUÁI)</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Diệt Sói: <span className="text-amber-300 font-bold">{wolvesKilledTotal}/3</span> | Tổng quái đã trảm: <span className="text-emerald-400 font-bold">{totalMonstersKilled}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Auto Hunt Toggle */}
          <button
            onClick={() => {
              soundEffects.playClick();
              setIsAutoHunting(!isAutoHunting);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold flex items-center gap-1.5 transition cursor-pointer shadow-lg ${
              isAutoHunting
                ? "bg-amber-500 text-slate-950 border border-amber-300 shadow-amber-500/30"
                : "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
            }`}
          >
            {isAutoHunting ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isAutoHunting ? "DỪNG TREO MÁY" : "TREO MÁY AUTO"}</span>
          </button>

          {onGoToCombat && (
            <button
              onClick={() => {
                soundEffects.playClick();
                onGoToCombat();
              }}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 text-slate-950 font-serif font-bold text-xs shadow-lg flex items-center gap-1.5 transition cursor-pointer active:scale-95"
            >
              <Sword className="w-4 h-4 text-slate-950" />
              <span>ĐẤU TRƯỜNG</span>
            </button>
          )}
        </div>
      </div>

      {/* Player Stats Mini Bar in Forest */}
      <div className="relative z-10 w-full max-w-5xl my-2 bg-slate-900/80 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 tabular-nums">
          <span className="text-slate-400">Hiệp Khách: <strong className="text-amber-300 font-serif">{safeStats.name}</strong></span>
          <span className="text-slate-400">Tấn Công: <strong className="text-rose-400">{playerAtk}</strong></span>
          <span className="text-slate-400">Bạo Kích: <strong className="text-amber-400">{playerCrit}%</strong></span>
          <span className="text-slate-400">Né Tránh: <strong className="text-sky-400">{playerDodge}%</strong></span>
          {charSheet.specialOptions.mayMan > 0 && (
            <span className="text-emerald-400 flex items-center gap-1">
              <Clover className="w-3.5 h-3.5" /> May Mắn: +{charSheet.specialOptions.mayMan}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2.5 tabular-nums">
          <div className="w-28 sm:w-32 bg-slate-950 h-3 rounded-full border border-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                localHp <= maxPlayerHp * 0.25 ? "bg-gradient-to-r from-rose-600 to-rose-400" : "bg-gradient-to-r from-emerald-600 to-emerald-400"
              }`}
              style={{ width: `${Math.min(100, (localHp / maxPlayerHp) * 100)}%` }}
            />
          </div>
          <span className={`font-bold ${localHp <= maxPlayerHp * 0.25 ? "text-rose-400" : "text-emerald-300"}`}>
            {localHp}/{maxPlayerHp} HP
          </span>
          {localHp < maxPlayerHp && (
            <button
              onClick={handleRestHeal}
              className="px-2.5 py-1 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white font-serif font-bold text-caption flex items-center gap-1 cursor-pointer shadow-sm transition whitespace-nowrap"
              title="Nghỉ ngơi bên suối linh tuyền để hồi đầy sinh lực"
            >
              <span>🌿</span>
              <span>Nghỉ Ngơi Hồi Huyết</span>
            </button>
          )}
        </div>
      </div>

      {/* Monster Pack Fighting Field */}
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 my-4">
        {monsters.map((mob) => (
          <div
            key={mob.id}
            className={`p-4 rounded-2xl border-2 transition-all relative overflow-hidden flex flex-col justify-between ${
              mob.isDead
                ? "bg-slate-900/30 border-slate-800/80 opacity-50"
                : mob.isBoss
                ? "bg-gradient-to-b from-purple-950/40 to-slate-900 border-amber-400 shadow-xl shadow-amber-500/10"
                : "bg-slate-900/90 border-slate-700 hover:border-emerald-500/50 shadow-lg"
            }`}
          >
            {mob.isBoss && (
              <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-caption font-bold text-amber-300 uppercase tracking-wider">
                BOSS
              </div>
            )}

            <div className="flex flex-col items-center text-center">
              <div className={`w-16 h-16 rounded-2xl bg-slate-950 border flex items-center justify-center text-3xl mb-2 ${
                mob.isBoss ? "border-amber-400 shadow-lg shadow-amber-500/20" : "border-slate-800"
              }`}>
                {mob.isDead ? "💀" : mob.icon}
              </div>

              <h3 className={`text-sm font-serif font-bold ${mob.isBoss ? "text-amber-300" : "text-slate-200"}`}>
                {mob.name}
              </h3>
              <span className="text-caption font-mono text-slate-400">Cấp {mob.level} | Hệ {mob.element}</span>

              {/* HP Bar */}
              <div className="w-full bg-slate-950 h-2.5 rounded-full border border-slate-800 my-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    mob.isBoss ? "bg-gradient-to-r from-amber-500 to-rose-500" : "bg-gradient-to-r from-rose-600 to-rose-400"
                  }`}
                  style={{ width: `${(mob.hp / mob.maxHp) * 100}%` }}
                />
              </div>
              <span className="text-caption font-mono text-slate-400">
                {mob.hp}/{mob.maxHp} HP
              </span>

              {/* Drops Preview */}
              <div className="flex items-center gap-2 mt-2 text-caption text-slate-400">
                <span className="text-amber-200/80">+{mob.dropDaThu} Da</span>
                <span className="text-slate-300/80">+{mob.dropXuongThu} Xương</span>
                <span className="text-yellow-400">+{mob.goldReward}v</span>
              </div>
            </div>

            {/* Attack Button */}
            {!mob.isDead ? (
              <button
                onClick={() => handleAttackMonster(mob.id)}
                className={`mt-3 w-full py-2 font-serif font-bold text-xs rounded-xl shadow-lg active:scale-95 transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  mob.isBoss
                    ? "bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-slate-950 font-black hover:brightness-110"
                    : "bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 text-white"
                }`}
              >
                <Sword className="w-3.5 h-3.5" />
                <span>{mob.isBoss ? "TRẢM BOSS" : "TẤN CÔNG"}</span>
              </button>
            ) : (
              <div className="mt-3 py-1.5 text-center text-xs font-serif font-bold text-emerald-400 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> ĐÃ DIỆT
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Floating Damage Number popups */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {damagePopups.map((p) => (
          <div
            key={p.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-sm font-mono font-black animate-fade-out drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
            style={{ left: `${p.x}%`, top: `${p.y}%`, color: p.color }}
          >
            {p.text}
          </div>
        ))}
      </div>

      {/* Bottom Action Controls */}
      <div className="relative z-10 w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
        <div className="flex items-center gap-2">
          {allDead && (
            <button
              onClick={handleRespawnPack}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-serif font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>GỌI ĐỢT QUÁI MỚI</span>
            </button>
          )}

          {!bossSummoned && totalMonstersKilled >= 5 && (
            <button
              onClick={handleSummonBoss}
              className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 text-slate-950 font-serif font-black text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition cursor-pointer active:scale-95"
            >
              <Skull className="w-4 h-4" />
              <span>TRIỆU HỒI LANG VƯƠNG (BOSS)</span>
            </button>
          )}
        </div>

        {/* Completion Toast Banner */}
        {message && (
          <div className="bg-emerald-950/90 border border-emerald-400 px-4 py-2 rounded-xl text-center shadow-lg flex items-center gap-3">
            <span className="text-xs font-serif font-bold text-emerald-200">{message}</span>
            <button
              onClick={onReturnToSect}
              className="px-3 py-1 bg-emerald-400 text-slate-950 text-xs font-serif font-black rounded-lg uppercase tracking-wider hover:bg-emerald-300 cursor-pointer"
            >
              VỀ SƯ MÔN
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForestScreen;

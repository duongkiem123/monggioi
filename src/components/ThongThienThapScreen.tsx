/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from "react";
import {
  Building2,
  Swords,
  Shield,
  Sparkles,
  Flame,
  Crown,
  RotateCcw,
  FastForward,
  CheckCircle2,
  AlertTriangle,
  Zap,
} from "lucide-react";
import { ElementType, EquipmentSlotType, Item, PlayerStats, Rarity } from "../types";
import { calculateCharacterSheet } from "../utils/CharacterSheetEngine";
import { calculateUnifiedCombatPower } from "../utils/UnifiedCombatPower";
import { EquipmentGenerator } from "../utils/EquipmentGenerator";
import { soundEffects } from "../utils/SoundEffects";

export interface SpireBlessing {
  id: string;
  name: string;
  icon: string;
  desc: string;
  atkPct?: number;
  defPct?: number;
  critPct?: number;
  lifestealPct?: number;
  penetrationPct?: number;
  regenPct?: number;
}

const SPIRE_BLESSINGS_POOL: SpireBlessing[] = [
  {
    id: "blessing_kiem_y",
    name: "Kiếm Ý Vô Song",
    icon: "⚔️",
    desc: "+18% Sát Thương Công Kích trong Tháp",
    atkPct: 18,
  },
  {
    id: "blessing_than_quy",
    name: "Thần Quy Hộ Thể",
    icon: "🛡️",
    desc: "+24% Phòng Ngự & Giảm Sát Thương nhận",
    defPct: 24,
  },
  {
    id: "blessing_bao_tam",
    name: "Phá Thiên Bạo Tâm",
    icon: "💥",
    desc: "+14% Tỷ Lệ Chí Mạng trong Tháp",
    critPct: 14,
  },
  {
    id: "blessing_huyet_thuc",
    name: "Huyết Sát Chân Kinh",
    icon: "🩸",
    desc: "+8% Hút Sinh Lực mỗi đòn đánh",
    lifestealPct: 8,
  },
  {
    id: "blessing_xuyen_tam",
    name: "Linh Khí Xuyên Giáp",
    icon: "🎯",
    desc: "+20% Xuyên Giáp mục tiêu",
    penetrationPct: 20,
  },
  {
    id: "blessing_sinh_moc",
    name: "Thanh Mộc Trường Sinh",
    icon: "🌿",
    desc: "Hồi 6% Sinh Lực tối đa mỗi lượt",
    regenPct: 6,
  },
];

type TowerTactic = "CUONG_CONG" | "CAN_BANG" | "THU_KIEN";

interface SpireSaveState {
  highestFloor: number;
  dailySweepsLeft: number;
  lastResetDate: string;
  activeBlessings: string[];
}

interface FloorTurnLog {
  turn: number;
  actor: "PLAYER" | "ENEMY" | "SYSTEM";
  text: string;
  damage?: number;
  isCrit?: boolean;
}

interface FloorBattleOutcome {
  floor: number;
  won: boolean;
  isBoss: boolean;
  enemyName: string;
  turns: number;
  playerHpPct: number;
  logs: FloorTurnLog[];
  rewards: {
    gold: number;
    stones: number;
    herbs: number;
    exp: number;
    breakthroughPills: number;
    items: Item[];
  };
}

const STORAGE_KEY_SPIRE = "tutien_ascension_spire_v1";

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function loadSpireState(): SpireSaveState {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SPIRE);
    if (raw) {
      const parsed = JSON.parse(raw);
      const isSameDay = parsed.lastResetDate === today;
      return {
        highestFloor: Math.max(0, Number(parsed.highestFloor) || 0),
        dailySweepsLeft: isSameDay ? Math.max(0, Number(parsed.dailySweepsLeft) ?? 2) : 2,
        lastResetDate: today,
        activeBlessings: Array.isArray(parsed.activeBlessings) ? parsed.activeBlessings : [],
      };
    }
  } catch {
    // fallback
  }
  return {
    highestFloor: 0,
    dailySweepsLeft: 2,
    lastResetDate: today,
    activeBlessings: [],
  };
}

function saveSpireState(state: SpireSaveState) {
  try {
    localStorage.setItem(STORAGE_KEY_SPIRE, JSON.stringify(state));
  } catch {
    // ignore
  }
}

const ELEMENTS_ROTATION: ElementType[] = [
  ElementType.KIM,
  ElementType.MOC,
  ElementType.THUY,
  ElementType.HOA,
  ElementType.THO,
];

const GUARDIAN_NAMES = [
  "Xích Viêm Tháp Linh",
  "Huyền Băng Kiếm Khôi",
  "Thanh Mộc Cổ Yêu",
  "Thần Lôi Kim Giáp Tướng",
  "Bàn Thạch Ma Tôn",
];

function checkElementCounter(att: ElementType, def: ElementType): boolean {
  return (
    (att === ElementType.KIM && def === ElementType.MOC) ||
    (att === ElementType.MOC && def === ElementType.THO) ||
    (att === ElementType.THO && def === ElementType.THUY) ||
    (att === ElementType.THUY && def === ElementType.HOA) ||
    (att === ElementType.HOA && def === ElementType.KIM)
  );
}

interface ThongThienThapScreenProps {
  playerStats: PlayerStats;
  equippedItems?: Partial<Record<EquipmentSlotType, Item>>;
  selectedLinhCanElement?: ElementType;
  onAddRewards: (exp: number, gold: number, stones: number, herbs: number, items?: Item[]) => void;
  onAddBreakthroughPills?: (count: number) => void;
  onAddMessage?: (msg: string) => void;
}

export default function ThongThienThapScreen({
  playerStats,
  equippedItems,
  selectedLinhCanElement,
  onAddRewards,
  onAddBreakthroughPills,
  onAddMessage,
}: ThongThienThapScreenProps) {
  const [spire, setSpire] = useState<SpireSaveState>(() => loadSpireState());
  const [tactic, setTactic] = useState<TowerTactic>("CAN_BANG");
  const [pendingBlessingChoices, setPendingBlessingChoices] = useState<SpireBlessing[] | null>(null);
  const [lastOutcome, setLastOutcome] = useState<FloorBattleOutcome | null>(null);

  const playerElement = selectedLinhCanElement || playerStats.element || ElementType.KIM;

  const equippedItemsList = useMemo(
    () => Object.values(equippedItems || {}).filter((it): it is Item => Boolean(it)),
    [equippedItems]
  );

  const sheet = useMemo(
    () => calculateCharacterSheet(playerStats, equippedItemsList),
    [playerStats, equippedItemsList]
  );

  const unified = useMemo(
    () => calculateUnifiedCombatPower(playerStats, equippedItemsList, playerElement),
    [playerStats, equippedItemsList, playerElement]
  );

  // Permanent Spire Dao Mastery bonus per 5 floors cleared
  const milestoneTiers = Math.floor(spire.highestFloor / 5);
  const permAtkPct = milestoneTiers * 3;
  const permHpPct = milestoneTiers * 4;

  // Active Blessings aggregation
  const blessingTotals = useMemo(() => {
    const resolved = spire.activeBlessings
      .map((id) => SPIRE_BLESSINGS_POOL.find((b) => b.id === id))
      .filter((b): b is SpireBlessing => Boolean(b));
    return {
      list: resolved,
      atkPct: resolved.reduce((s, b) => s + (b.atkPct || 0), 0),
      defPct: resolved.reduce((s, b) => s + (b.defPct || 0), 0),
      critPct: resolved.reduce((s, b) => s + (b.critPct || 0), 0),
      lifestealPct: resolved.reduce((s, b) => s + (b.lifestealPct || 0), 0),
      penetrationPct: resolved.reduce((s, b) => s + (b.penetrationPct || 0), 0),
      regenPct: resolved.reduce((s, b) => s + (b.regenPct || 0), 0),
    };
  }, [spire.activeBlessings]);

  const currentFloor = spire.highestFloor + 1;

  const getFloorPreview = (floor: number) => {
    const isBoss = floor % 5 === 0;
    const element = ELEMENTS_ROTATION[(floor - 1) % ELEMENTS_ROTATION.length];
    const basePower = 180 + floor * 115 + Math.pow(floor, 1.45) * 28;
    const bossScale = isBoss ? 1.55 : 1.0;
    const enemyHp = Math.round(basePower * 1.9 * bossScale);
    const enemyAtk = Math.round((24 + floor * 12 + Math.pow(floor, 1.32) * 3.8) * (isBoss ? 1.3 : 1.0));
    const enemyDef = Math.round((10 + floor * 5.5 + Math.pow(floor, 1.2) * 1.6) * (isBoss ? 1.25 : 1.0));
    const trait = isBoss
      ? floor % 10 === 0
        ? "Hộ Thuẫn Thần Tướng"
        : "Cuồng Bạo Tháp Chủ"
      : floor % 3 === 0
      ? "Thiết Giáp Tinh Anh"
      : "Thủ Vệ Tháp";
    const name = isBoss
      ? `👹 ${GUARDIAN_NAMES[(Math.floor(floor / 5) - 1) % GUARDIAN_NAMES.length]} (Tầng ${floor})`
      : `${GUARDIAN_NAMES[(floor - 1) % GUARDIAN_NAMES.length]} · Hộ Vệ`;

    return {
      floor,
      isBoss,
      element,
      enemyHp,
      enemyAtk,
      enemyDef,
      trait,
      name,
      recommendedPower: Math.round(enemyAtk * 3.2 + enemyDef * 2.1 + enemyHp * 0.35),
    };
  };

  const floorInfo = getFloorPreview(currentFloor);

  const handleChallengeFloor = () => {
    soundEffects.playClick();
    const f = floorInfo;

    // Combine real player stats + Spire milestone buffs + Run Blessings + Tactic
    const tacticAtkMult = tactic === "CUONG_CONG" ? 1.22 : tactic === "CAN_BANG" ? 1.08 : 0.96;
    const tacticDefMult = tactic === "THU_KIEN" ? 1.28 : tactic === "CAN_BANG" ? 1.08 : 0.9;
    const tacticRegen = tactic === "THU_KIEN" ? 0.05 : 0;

    const pMaxHp = Math.round(unified.totalHp * (1 + permHpPct / 100));
    let pHp = pMaxHp;
    const pAtk = Math.round(unified.totalAtk * (1 + (permAtkPct + blessingTotals.atkPct) / 100) * tacticAtkMult);
    const pDef = Math.round(unified.totalDef * (1 + blessingTotals.defPct / 100) * tacticDefMult);
    const pCritChance = Math.min(0.85, unified.totalCrit + blessingTotals.critPct / 100);
    const pDodgeChance = Math.min(0.45, (sheet.general.dodgePct || 5) / 100);
    const pLifesteal = Math.min(0.45, ((sheet.specialOptions.hutSinhLucPct || 0) + blessingTotals.lifestealPct) / 100);
    const pPenetration = Math.min(0.65, ((sheet.specialOptions.xuyenGiapPct || 0) + blessingTotals.penetrationPct) / 100);
    const pTurnRegen = (blessingTotals.regenPct / 100) + tacticRegen;

    let eHp = f.enemyHp;
    const playerCounters = checkElementCounter(playerElement, f.element);
    const enemyCounters = checkElementCounter(f.element, playerElement);

    const logs: FloorTurnLog[] = [];
    if (playerCounters) {
      logs.push({
        turn: 0,
        actor: "SYSTEM",
        text: `⚡ Ngũ Hành Tương Khắc! [${playerElement}] khắc chế [${f.element}] (+25% Sát Thương).`,
      });
    } else if (enemyCounters) {
      logs.push({
        turn: 0,
        actor: "SYSTEM",
        text: `⚠️ Tháp Linh [${f.element}] khắc chế nhẹ hệ [${playerElement}] của bạn.`,
      });
    }

    let turn = 1;
    const maxTurns = 22;

    while (pHp > 0 && eHp > 0 && turn <= maxTurns) {
      // Player attack
      const isCrit = Math.random() < pCritChance;
      const effectiveEnemyDef = f.enemyDef * (1 - pPenetration);
      let dmg = Math.max(15, pAtk * (isCrit ? 1.85 : 1.0) - effectiveEnemyDef * 0.42);
      if (playerCounters) dmg *= 1.25;
      dmg = Math.round(dmg * (0.93 + Math.random() * 0.14));
      eHp = Math.max(0, eHp - dmg);

      const healFromLifesteal = pLifesteal > 0 ? Math.round(dmg * pLifesteal) : 0;
      const healFromRegen = pTurnRegen > 0 ? Math.round(pMaxHp * pTurnRegen) : 0;
      if (healFromLifesteal + healFromRegen > 0) {
        pHp = Math.min(pMaxHp, pHp + healFromLifesteal + healFromRegen);
      }

      logs.push({
        turn,
        actor: "PLAYER",
        damage: dmg,
        isCrit,
        text: isCrit
          ? `💥 CHÍ MẠNG! Kiếm khí bùng phát chém trúng ${f.name}, gây ${dmg.toLocaleString("vi-VN")} sát thương!`
          : `⚔️ Xuất chiêu tấn công ${f.name}, gây ${dmg.toLocaleString("vi-VN")} sát thương.`,
      });

      if (eHp <= 0) break;

      // Enemy attack
      if (Math.random() < pDodgeChance) {
        logs.push({
          turn,
          actor: "ENEMY",
          damage: 0,
          text: `💨 Thân pháp phiêu dật! Bạn né tránh hoàn toàn đòn phản kích của ${f.name}.`,
        });
      } else {
        const eCrit = Math.random() < (f.isBoss ? 0.22 : 0.12);
        let eDmg = Math.max(8, f.enemyAtk * (eCrit ? 1.55 : 1.0) - pDef * 0.52);
        if (enemyCounters) eDmg *= 1.18;
        eDmg = Math.round(eDmg * (0.92 + Math.random() * 0.16));
        pHp = Math.max(0, pHp - eDmg);

        logs.push({
          turn,
          actor: "ENEMY",
          damage: eDmg,
          isCrit: eCrit,
          text: eCrit
            ? `🔥 ${f.name} kích hoạt [${f.trait}] giáng đòn hiểm, gây ${eDmg.toLocaleString("vi-VN")} sát thương!`
            : `${f.name} phản công gây ${eDmg.toLocaleString("vi-VN")} sát thương.`,
        });
      }

      turn += 1;
    }

    const won = eHp <= 0 && pHp > 0;
    const goldReward = won ? Math.round((160 + f.floor * 55) * (f.isBoss ? 1.8 : 1)) : Math.round(45 + f.floor * 10);
    const stonesReward = won ? (f.isBoss ? 8 + Math.floor(f.floor / 5) : 2 + Math.floor(f.floor / 4)) : 1;
    const herbsReward = won ? (f.isBoss ? 5 : 1 + Math.floor(f.floor / 6)) : 0;
    const expReward = won ? Math.round((120 + f.floor * 48) * (f.isBoss ? 1.7 : 1)) : 35;
    const pillsReward = won && f.isBoss ? 1 : 0;

    const items: Item[] = [];
    if (won && (f.isBoss || Math.random() < 0.28)) {
      const rarity = f.isBoss
        ? f.floor >= 20
          ? Rarity.THAN_THOAI
          : f.floor >= 10
          ? Rarity.HUYEN_THOAI
          : Rarity.HIEM
        : Math.random() < 0.35
        ? Rarity.HIEM
        : Rarity.TOT;
      items.push(EquipmentGenerator.generateRandomDropItem(Math.max(playerStats.level, f.floor + 2), rarity));
    }

    onAddRewards(expReward, goldReward, stonesReward, herbsReward, items);
    if (pillsReward > 0 && onAddBreakthroughPills) {
      onAddBreakthroughPills(pillsReward);
    }

    if (won) {
      soundEffects.playSuccess();
      const nextHighest = Math.max(spire.highestFloor, f.floor);
      const updatedState: SpireSaveState = {
        ...spire,
        highestFloor: nextHighest,
      };
      setSpire(updatedState);
      saveSpireState(updatedState);

      // Offer 1 of 3 Spire Blessings every 2 floors
      if (f.floor % 2 === 0) {
        const shuffled = [...SPIRE_BLESSINGS_POOL].sort(() => Math.random() - 0.5).slice(0, 3);
        setPendingBlessingChoices(shuffled);
      }

      if (onAddMessage) {
        onAddMessage(
          `🗼 Vượt Tầng ${f.floor} Thông Thiên Tháp! +${goldReward.toLocaleString("vi-VN")} Vàng, +${stonesReward} Đá, +${expReward} EXP${items.length > 0 ? ` & Rơi [${items[0].name}]` : ""}!`
        );
      }
    } else {
      soundEffects.playDefeat();
      if (onAddMessage) {
        onAddMessage(`⚠️ Chưa thể vượt Tầng ${f.floor}. Hãy cường hóa trang bị, Khắc Linh Ấn hoặc đổi chiến thuật!`);
      }
    }

    setLastOutcome({
      floor: f.floor,
      won,
      isBoss: f.isBoss,
      enemyName: f.name,
      turns: Math.min(turn, maxTurns),
      playerHpPct: Math.round((pHp / Math.max(1, pMaxHp)) * 100),
      logs,
      rewards: {
        gold: goldReward,
        stones: stonesReward,
        herbs: herbsReward,
        exp: expReward,
        breakthroughPills: pillsReward,
        items,
      },
    });
  };

  const handleSelectBlessing = (b: SpireBlessing) => {
    soundEffects.playBreakthrough();
    const updated: SpireSaveState = {
      ...spire,
      activeBlessings: [...spire.activeBlessings.slice(-5), b.id],
    };
    setSpire(updated);
    saveSpireState(updated);
    setPendingBlessingChoices(null);
    if (onAddMessage) {
      onAddMessage(`✨ Lĩnh ngộ Đạo Ấn Tháp [${b.name}]: ${b.desc}`);
    }
  };

  const handleSweep = () => {
    if (spire.highestFloor <= 0 || spire.dailySweepsLeft <= 0) return;
    soundEffects.playSuccess();
    const sweepGold = 250 + spire.highestFloor * 65;
    const sweepStones = 3 + Math.floor(spire.highestFloor / 3);
    const sweepHerbs = 2 + Math.floor(spire.highestFloor / 4);
    const sweepExp = 180 + spire.highestFloor * 55;

    onAddRewards(sweepExp, sweepGold, sweepStones, sweepHerbs, []);
    const updated: SpireSaveState = {
      ...spire,
      dailySweepsLeft: spire.dailySweepsLeft - 1,
    };
    setSpire(updated);
    saveSpireState(updated);
    if (onAddMessage) {
      onAddMessage(
        `⚡ Càn Quét Tầng ${spire.highestFloor} thành công! +${sweepGold.toLocaleString("vi-VN")} Vàng, +${sweepStones} Đá, +${sweepHerbs} Linh Thảo, +${sweepExp} EXP.`
      );
    }
  };

  const handleResetBlessings = () => {
    soundEffects.playClick();
    const updated: SpireSaveState = {
      ...spire,
      activeBlessings: [],
    };
    setSpire(updated);
    saveSpireState(updated);
    if (onAddMessage) onAddMessage("🔄 Đã làm mới danh sách Đạo Ấn Tháp hiện tại.");
  };

  return (
    <div className="space-y-5 tabular-nums animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950/50 to-slate-950 border border-indigo-500/35 p-5 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-amber-500 flex items-center justify-center text-slate-950 shadow-lg shrink-0">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-serif font-black text-amber-200 tracking-wide">
                THÔNG THIÊN THÁP (VÔ TẬN THÍ LUYỆN)
              </h2>
              <span className="px-2.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 font-mono text-xs font-bold">
                Kỷ Lục: Tầng {spire.highestFloor}
              </span>
            </div>
            <p className="text-xs text-slate-300 font-mono mt-1">
              Mỗi 5 tầng chạm trán Tháp Chủ Boss & nhận Phá Cảnh Đan + Trang bị hiếm. Mỗi 5 tầng tăng vĩnh viễn +3% Công & +4% Sinh Lực!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-2 rounded-xl bg-slate-950/90 border border-emerald-500/30 text-xs font-mono">
            <div className="text-caption text-slate-400">Đạo Tâm Tháp Vĩnh Viễn</div>
            <div className="text-emerald-300 font-bold">+{permAtkPct}% Công · +{permHpPct}% HP</div>
          </div>

          <button
            type="button"
            onClick={handleSweep}
            disabled={spire.highestFloor <= 0 || spire.dailySweepsLeft <= 0}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-serif font-bold flex items-center gap-1.5 transition whitespace-nowrap ${
              spire.highestFloor > 0 && spire.dailySweepsLeft > 0
                ? "bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400 text-emerald-200 cursor-pointer"
                : "bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed"
            }`}
          >
            <FastForward className="w-4 h-4" />
            <span>Càn Quét ({spire.dailySweepsLeft}/2)</span>
          </button>
        </div>
      </div>

      {/* Pending Roguelike Blessing Picker */}
      {pendingBlessingChoices && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-indigo-950/60 border border-amber-400/60 p-4 space-y-3 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-amber-300 font-serif font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>CHỌN 1 ĐẠO ẤN BỔ TRỢ THÁP (Tối đa giữ 6 Đạo Ấn)</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {pendingBlessingChoices.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => handleSelectBlessing(b)}
                className="p-3.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-amber-500/40 hover:border-amber-300 text-left transition cursor-pointer flex flex-col gap-1.5"
              >
                <div className="font-serif font-bold text-amber-200 text-sm flex items-center gap-2">
                  <span>{b.icon}</span>
                  <span>{b.name}</span>
                </div>
                <p className="text-xs font-mono text-emerald-300">{b.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Arena Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Floor Preview, Player Tactic & Blessings */}
        <div className="lg:col-span-5 space-y-4">
          <div className={`rounded-2xl border p-4 space-y-3 ${floorInfo.isBoss ? "bg-rose-950/25 border-rose-500/45" : "bg-slate-900/90 border-slate-800"}`}>
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div>
                <div className="text-caption font-mono text-amber-400 uppercase font-bold">
                  {floorInfo.isBoss ? "🔥 TẦNG BOSS THÁP CHỦ" : `TẦNG HIỆN TẠI #${floorInfo.floor}`}
                </div>
                <h3 className="text-base font-serif font-black text-slate-100 mt-0.5">{floorInfo.name}</h3>
              </div>
              <span className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-cyan-300 font-bold whitespace-nowrap">
                Hệ {floorInfo.element}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between">
                <span className="text-slate-400">HP Địch:</span>
                <span className="text-rose-300 font-bold">{floorInfo.enemyHp.toLocaleString("vi-VN")}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between">
                <span className="text-slate-400">Công Địch:</span>
                <span className="text-amber-300 font-bold">{floorInfo.enemyAtk.toLocaleString("vi-VN")}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between">
                <span className="text-slate-400">Giáp Địch:</span>
                <span className="text-cyan-300 font-bold">{floorInfo.enemyDef.toLocaleString("vi-VN")}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between">
                <span className="text-slate-400">Đặc Tính:</span>
                <span className="text-purple-300 font-bold truncate">{floorInfo.trait}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-mono bg-slate-950/90 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400">Chiến Lực Khuyến Nghị vs Bạn:</span>
              <span className={unified.combatPower >= floorInfo.recommendedPower ? "text-emerald-400 font-bold" : "text-amber-300 font-bold"}>
                {floorInfo.recommendedPower.toLocaleString("vi-VN")} / {unified.combatPower.toLocaleString("vi-VN")}
              </span>
            </div>

            {/* Tactic Selector */}
            <div className="space-y-1.5 pt-1">
              <div className="text-caption font-mono text-slate-400 uppercase font-bold">Chọn Chiến Thuật Trận:</div>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: "CUONG_CONG", label: "Cuồng Công", desc: "+22% Công" },
                  { id: "CAN_BANG", label: "Trung Dung", desc: "+8% Toàn Diện" },
                  { id: "THU_KIEN", label: "Kiên Thủ", desc: "+28% Giáp +5% Hồi" },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      setTactic(t.id);
                    }}
                    className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                      tactic === t.id
                        ? "bg-amber-500/20 border-amber-400 text-amber-200"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div className="text-xs font-serif font-bold">{t.label}</div>
                    <div className="text-caption font-mono text-emerald-300">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleChallengeFloor}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-slate-950 font-serif font-black text-sm shadow-lg transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Swords className="w-4 h-4" />
              <span>Khiêu Chiến Tầng {currentFloor}</span>
            </button>
          </div>

          {/* Active Run Blessings */}
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-indigo-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> Đạo Ấn Đang Kích Hoạt ({blessingTotals.list.length}/6)
              </span>
              {blessingTotals.list.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetBlessings}
                  className="text-caption font-mono text-slate-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Làm mới
                </button>
              )}
            </div>
            {blessingTotals.list.length === 0 ? (
              <p className="text-xs font-mono text-slate-500">
                Vượt mỗi 2 tầng sẽ mở khóa lựa chọn 1 trong 3 Đạo Ấn Bổ Trợ mạnh mẽ.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {blessingTotals.list.map((b, i) => (
                  <div key={`${b.id}_${i}`} className="p-2 rounded-lg bg-slate-950 border border-indigo-500/30 text-xs">
                    <div className="font-bold text-amber-200">{b.icon} {b.name}</div>
                    <div className="text-caption font-mono text-emerald-300">{b.desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Battle Log & Rewards */}
        <div className="lg:col-span-7 rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 flex flex-col gap-3 min-h-[380px]">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h3 className="text-sm font-serif font-bold text-amber-300 flex items-center gap-2">
              <Crown className="w-4 h-4" /> DIỄN BIẾN CHIẾN ĐẤU THÔNG THIÊN THÁP
            </h3>
            {lastOutcome && (
              <span
                className={`px-2.5 py-0.5 rounded text-xs font-mono font-bold flex items-center gap-1 ${
                  lastOutcome.won
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                }`}
              >
                {lastOutcome.won ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                {lastOutcome.won ? `THẮNG TẦNG ${lastOutcome.floor} (${lastOutcome.turns} lượt)` : `THẤT BẠI TẦNG ${lastOutcome.floor}`}
              </span>
            )}
          </div>

          {!lastOutcome ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 space-y-2 py-10">
              <Building2 className="w-10 h-10 text-indigo-400/60" />
              <p className="text-sm font-serif text-slate-300">Sẵn sàng leo Thông Thiên Tháp!</p>
              <p className="text-xs font-mono text-slate-500 max-w-md">
                Toàn bộ chỉ số Trang Bị, Khắc Linh Ấn, Bộ Môn Phái, Thiên Phú và Thành Tựu đều được tính trực tiếp trong từng lượt đánh.
              </p>
            </div>
          ) : (
            <>
              <div className="flex-1 max-h-[260px] overflow-y-auto space-y-1.5 pr-1 font-mono text-xs">
                {lastOutcome.logs.map((log, i) => (
                  <div
                    key={i}
                    className={`p-2 rounded-lg border ${
                      log.actor === "SYSTEM"
                        ? "bg-indigo-950/40 border-indigo-500/30 text-indigo-200"
                        : log.actor === "PLAYER"
                        ? log.isCrit
                          ? "bg-amber-950/35 border-amber-500/40 text-amber-200"
                          : "bg-slate-950 border-slate-800 text-slate-200"
                        : "bg-rose-950/25 border-rose-500/25 text-rose-200"
                    }`}
                  >
                    {log.turn > 0 && <span className="text-slate-500 mr-1.5">[L{log.turn}]</span>}
                    {log.text}
                  </div>
                ))}
              </div>

              {/* Outcome Loot Banner */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center gap-3 text-xs font-mono">
                <span className="text-slate-400 font-bold">Thu Hoạch:</span>
                <span className="text-amber-300 font-bold">+{lastOutcome.rewards.gold.toLocaleString("vi-VN")} Vàng</span>
                <span className="text-cyan-300 font-bold">+{lastOutcome.rewards.stones} Đá</span>
                {lastOutcome.rewards.herbs > 0 && (
                  <span className="text-emerald-300 font-bold">+{lastOutcome.rewards.herbs} Linh Thảo</span>
                )}
                <span className="text-purple-300 font-bold">+{lastOutcome.rewards.exp} EXP</span>
                {lastOutcome.rewards.breakthroughPills > 0 && (
                  <span className="text-rose-300 font-bold">+{lastOutcome.rewards.breakthroughPills} Phá Cảnh Đan</span>
                )}
                {lastOutcome.rewards.items.map((it) => (
                  <span key={it.id} className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 font-bold">
                    🎁 {it.name}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

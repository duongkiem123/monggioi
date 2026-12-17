/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  Swords,
  Globe,
  Castle,
  Backpack,
  Sparkles,
  Sprout,
  Crown,
  LayoutGrid,
  Hammer,
  RefreshCw,
  Flame,
  User,
  Zap,
  Compass,
  BookOpen,
  Trophy,
  Users,
  PawPrint,
  FlaskConical,
  Soup,
  Fish,
  Landmark,
  Skull,
  Crosshair,
  Award,
} from "lucide-react";
import { soundEffects } from "../utils/SoundEffects";

export type PillarId =
  | "COMBAT"
  | "WORLD"
  | "MONPHAI"
  | "FORGE"
  | "CULTIVATION"
  | "PROFESSION"
  | "SOCIAL";

interface SubNavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  type: "GAME_STATE" | "NAV_TAB";
  target: string;
  badgeCount?: number;
  badgeText?: string;
}

interface UnifiedGameNavProps {
  gameState: string;
  activeNavTab: string;
  onNavigateTab: (tab: string) => void;
  onNavigateState: (state: string) => void;
  onOpenAllFeaturesModal: () => void;
  inventoryCount: number;
  unclaimedQuestsCount: number;
  unassignedPointsCount: number;
  readyCauldronsCount: number;
}

const getActivePillar = (gameState: string, activeNavTab: string): PillarId => {
  if (gameState === "MONPHAI") return "MONPHAI";
  if (["WORLD_MAP", "CITY", "DUNGEON", "BOSS_RUSH", "FOREST"].includes(gameState)) return "WORLD";
  if (gameState === "CRAFTING") return "FORGE";
  if (gameState === "PRACTICE_DUMMY") return "CULTIVATION";

  switch (activeNavTab) {
    case "INVENTORY":
    case "ENHANCE":
    case "REFORGE":
      return "FORGE";
    case "MEDITATION":
    case "CHAR_STATS":
    case "MERIDIAN":
    case "DANDIEN":
    case "LIBRARY":
    case "VKQT":
      return "CULTIVATION";
    case "GARDEN":
    case "ALCHEMY":
    case "COOKING":
    case "FISHING":
    case "CHESS":
    case "EXPEDITIONS":
      return "PROFESSION";
    case "LEADERBOARD":
    case "QUESTS":
    case "ACHIEVEMENTS":
    case "COMPANIONS":
    case "PETS":
    case "ARENA":
      return "SOCIAL";
    case "TOWER":
    case "COMBAT":
    default:
      return "COMBAT";
  }
};

export const UnifiedGameNav: React.FC<UnifiedGameNavProps> = ({
  gameState,
  activeNavTab,
  onNavigateTab,
  onNavigateState,
  onOpenAllFeaturesModal,
  inventoryCount,
  unclaimedQuestsCount,
  unassignedPointsCount,
  readyCauldronsCount,
}) => {
  const activePillar = getActivePillar(gameState, activeNavTab);

  const pillars: {
    id: PillarId;
    label: string;
    icon: React.ElementType;
    defaultType: "GAME_STATE" | "NAV_TAB";
    defaultTarget: string;
    badgeCount?: number;
  }[] = [
    { id: "COMBAT", label: "Chiến Đấu", icon: Swords, defaultType: "NAV_TAB", defaultTarget: "COMBAT" },
    { id: "WORLD", label: "Thế Giới", icon: Globe, defaultType: "GAME_STATE", defaultTarget: "WORLD_MAP" },
    { id: "MONPHAI", label: "Môn Phái", icon: Castle, defaultType: "GAME_STATE", defaultTarget: "MONPHAI" },
    { id: "FORGE", label: "Túi & Rèn", icon: Backpack, defaultType: "NAV_TAB", defaultTarget: "INVENTORY" },
    {
      id: "CULTIVATION",
      label: "Tu Luyện",
      icon: Sparkles,
      defaultType: "NAV_TAB",
      defaultTarget: "MEDITATION",
      badgeCount: unassignedPointsCount > 0 ? unassignedPointsCount : undefined,
    },
    {
      id: "PROFESSION",
      label: "Bách Nghệ",
      icon: Sprout,
      defaultType: "NAV_TAB",
      defaultTarget: "GARDEN",
      badgeCount: readyCauldronsCount > 0 ? readyCauldronsCount : undefined,
    },
    {
      id: "SOCIAL",
      label: "Bảng Vàng",
      icon: Crown,
      defaultType: "NAV_TAB",
      defaultTarget: "LEADERBOARD",
      badgeCount: unclaimedQuestsCount > 0 ? unclaimedQuestsCount : undefined,
    },
  ];

  const subNavMap: Record<PillarId, SubNavItem[]> = {
    COMBAT: [
      { id: "sub_combat", label: "Trận Pháp Chiến Đấu", icon: Swords, type: "NAV_TAB", target: "COMBAT" },
      { id: "sub_tower", label: "Thông Thiên Tháp", icon: Trophy, type: "NAV_TAB", target: "TOWER", badgeText: "LEO THÁP" },
      { id: "sub_arena", label: "Lôi Đài", icon: Crown, type: "NAV_TAB", target: "ARENA" },
      { id: "sub_dummy", label: "Mộc Nhân (DPS)", icon: Crosshair, type: "GAME_STATE", target: "PRACTICE_DUMMY" },
      { id: "sub_bossrush", label: "Boss Rush", icon: Flame, type: "GAME_STATE", target: "BOSS_RUSH" },
      { id: "sub_inv_q", label: "Túi Đồ", icon: Backpack, type: "NAV_TAB", target: "INVENTORY", badgeText: `${inventoryCount}/36` },
      { id: "sub_quests_q", label: "Nhiệm Vụ", icon: BookOpen, type: "NAV_TAB", target: "QUESTS", badgeCount: unclaimedQuestsCount },
      { id: "sub_stats_q", label: "Bảng C", icon: User, type: "NAV_TAB", target: "CHAR_STATS", badgeCount: unassignedPointsCount },
    ],
    WORLD: [
      { id: "world_map", label: "Bản Đồ Đại Lục", icon: Globe, type: "GAME_STATE", target: "WORLD_MAP" },
      { id: "world_forest", label: "Hắc Phong Lâm", icon: Skull, type: "GAME_STATE", target: "FOREST" },
      { id: "world_bossrush", label: "Khiêu Chiến Boss", icon: Swords, type: "GAME_STATE", target: "BOSS_RUSH" },
      { id: "world_dungeon", label: "Bí Cảnh Phó Bản", icon: Compass, type: "GAME_STATE", target: "DUNGEON" },
      { id: "world_tower", label: "Thông Thiên Tháp", icon: Trophy, type: "NAV_TAB", target: "TOWER" },
      { id: "world_city", label: "Thành Thị Giao Thương", icon: Landmark, type: "GAME_STATE", target: "CITY" },
    ],
    MONPHAI: [
      { id: "sect_hall", label: "Đại Điện Sư Môn", icon: Castle, type: "GAME_STATE", target: "MONPHAI" },
      { id: "sect_forest", label: "Rừng Săn Sói", icon: Skull, type: "GAME_STATE", target: "FOREST" },
      { id: "sect_forge", label: "Xưởng Rèn Sư Môn", icon: Hammer, type: "GAME_STATE", target: "CRAFTING" },
      { id: "sect_inv", label: "Túi Trữ Vật", icon: Backpack, type: "NAV_TAB", target: "INVENTORY", badgeText: `${inventoryCount}/36` },
      { id: "sect_meridian", label: "Kinh Mạch Chân Khí", icon: Zap, type: "NAV_TAB", target: "MERIDIAN" },
    ],
    FORGE: [
      { id: "forge_inv", label: "Túi Đồ & Trang Bị", icon: Backpack, type: "NAV_TAB", target: "INVENTORY", badgeText: `${inventoryCount}/36` },
      { id: "forge_craft", label: "Xưởng Rèn Thần Binh", icon: Hammer, type: "GAME_STATE", target: "CRAFTING" },
      { id: "forge_enhance", label: "Cường Hóa (+12)", icon: Flame, type: "NAV_TAB", target: "ENHANCE" },
      { id: "forge_reforge", label: "Tẩy Luyện Dòng", icon: RefreshCw, type: "NAV_TAB", target: "REFORGE" },
    ],
    CULTIVATION: [
      { id: "cult_meditation", label: "Thiền Định", icon: Sparkles, type: "NAV_TAB", target: "MEDITATION" },
      { id: "cult_stats", label: "Bảng C Chỉ Số", icon: User, type: "NAV_TAB", target: "CHAR_STATS", badgeCount: unassignedPointsCount },
      { id: "cult_meridian", label: "Kinh Mạch", icon: Zap, type: "NAV_TAB", target: "MERIDIAN" },
      { id: "cult_dandien", label: "Đan Điền", icon: Flame, type: "NAV_TAB", target: "DANDIEN" },
      { id: "cult_library", label: "Tàng Kinh Các", icon: BookOpen, type: "NAV_TAB", target: "LIBRARY" },
      { id: "cult_vkqt", label: "Vạn Kiếm Quy Tông", icon: Award, type: "NAV_TAB", target: "VKQT" },
      { id: "cult_dummy", label: "Mộc Nhân (DPS)", icon: Crosshair, type: "GAME_STATE", target: "PRACTICE_DUMMY" },
    ],
    PROFESSION: [
      { id: "prof_garden", label: "Linh Điền", icon: Sprout, type: "NAV_TAB", target: "GARDEN" },
      { id: "prof_alchemy", label: "Luyện Đan", icon: FlaskConical, type: "NAV_TAB", target: "ALCHEMY", badgeCount: readyCauldronsCount },
      { id: "prof_cooking", label: "Nấu Ăn", icon: Soup, type: "NAV_TAB", target: "COOKING" },
      { id: "prof_fishing", label: "Câu Cá", icon: Fish, type: "NAV_TAB", target: "FISHING" },
      { id: "prof_chess", label: "Cờ Tướng", icon: Compass, type: "NAV_TAB", target: "CHESS" },
      { id: "prof_expeditions", label: "Thám Hiểm", icon: Globe, type: "NAV_TAB", target: "EXPEDITIONS" },
    ],
    SOCIAL: [
      { id: "soc_arena", label: "Lôi Đài PvP", icon: Swords, type: "NAV_TAB", target: "ARENA" },
      { id: "soc_lb", label: "Bảng Xếp Hạng", icon: Crown, type: "NAV_TAB", target: "LEADERBOARD" },
      { id: "soc_quests", label: "Nhiệm Vụ", icon: BookOpen, type: "NAV_TAB", target: "QUESTS", badgeCount: unclaimedQuestsCount },
      { id: "soc_achiev", label: "Thành Tựu", icon: Trophy, type: "NAV_TAB", target: "ACHIEVEMENTS" },
      { id: "soc_comp", label: "Đồng Hành", icon: Users, type: "NAV_TAB", target: "COMPANIONS" },
      { id: "soc_pets", label: "Linh Thú", icon: PawPrint, type: "NAV_TAB", target: "PETS" },
    ],
  };

  const handleGo = (type: "GAME_STATE" | "NAV_TAB", target: string) => {
    soundEffects.playClick();
    if (type === "GAME_STATE") {
      onNavigateState(target);
    } else {
      onNavigateTab(target);
    }
  };

  const isSubActive = (item: SubNavItem) => {
    if (item.type === "GAME_STATE") return gameState === item.target;
    return gameState === "GAME_WORLD" && activeNavTab === item.target;
  };

  const currentSubs = subNavMap[activePillar] || [];

  return (
    <nav
      aria-label="Điều hướng chính"
      className="sticky top-0 z-30 w-full bg-slate-950/92 backdrop-blur-xl border-b border-slate-800/90 shadow-lg select-none"
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4">
        {/* Primary Row: 7 Core Pillars + Directory Modal Trigger */}
        <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-800/70">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none flex-1 min-w-0">
            {pillars.map((p) => {
              const IconComp = p.icon;
              const isActive = activePillar === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleGo(p.defaultType, p.defaultTarget)}
                  className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-serif font-bold transition cursor-pointer ${
                    isActive
                      ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                      : "text-slate-300 hover:text-amber-300 hover:bg-slate-900"
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5 shrink-0" />
                  <span>{p.label}</span>
                  {p.badgeCount !== undefined && p.badgeCount > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-black tabular-nums leading-tight ${
                        isActive ? "bg-slate-950 text-amber-300" : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      }`}
                    >
                      {p.badgeCount > 99 ? "99+" : p.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              onOpenAllFeaturesModal();
            }}
            className="shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 sm:py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-amber-500/35 text-amber-300 text-xs font-serif font-bold transition cursor-pointer"
            title="Mở toàn bộ danh mục 20+ tính năng & tìm kiếm nhanh"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Danh Mục</span>
          </button>
        </div>

        {/* Secondary Row: Contextual Sub-Navigation */}
        {currentSubs.length > 0 && (
          <div className="flex items-center gap-1.5 py-1 overflow-x-auto scrollbar-none">
            {currentSubs.map((sub) => {
              const SubIcon = sub.icon;
              const active = isSubActive(sub);
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleGo(sub.type, sub.target)}
                  className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold transition cursor-pointer border ${
                    active
                      ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-200"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                  }`}
                >
                  <SubIcon className={`w-3 h-3 shrink-0 ${active ? "text-emerald-300" : "text-slate-500"}`} />
                  <span>{sub.label}</span>
                  {sub.badgeText && (
                    <span className="text-[10px] text-amber-300/90 tabular-nums">({sub.badgeText})</span>
                  )}
                  {sub.badgeCount !== undefined && sub.badgeCount > 0 && (
                    <span className="px-1 rounded bg-amber-500 text-slate-950 text-[9.5px] font-black tabular-nums leading-tight">
                      {sub.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
};

export default UnifiedGameNav;

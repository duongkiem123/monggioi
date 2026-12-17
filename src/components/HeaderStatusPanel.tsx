import React, { useEffect, useRef, useState } from "react";
import { PlayerStats, LinhCanConfig, ElementType, Item } from "../types";
import { Coins, Heart, Zap, Sparkles, Volume2, VolumeX, RotateCcw, ShieldAlert, Minimize2, Maximize2, Eye, EyeOff, Swords, X, HelpCircle, Info, Shield, Award, Medal, ChevronRight, CheckCircle2, Map, ScrollText, HardDrive } from "lucide-react";
import { getPetSynergy } from "../utils/petSynergy";
import { playerProfileManager } from "../utils/playerProfile";
import { calculateElementalResonance } from "../utils/ElementalResonance";
import { getRealmInfo } from "../utils/gameData";
import { calculateUnifiedCombatPower } from "../utils/UnifiedCombatPower";
import { getUnclaimedMilestones } from "../utils/freeTalentsSystem";
import { parseTitleComponents } from "../utils/titleUtils";
import { useSoundscape } from "../utils/SoundscapeManager";
import { playerLevelManager } from "../models/PlayerLevelManager";

export interface CultivationRealmDef {
  id: string;
  name: string;
  levelRange: string;
  minLevel: number;
  maxLevel: number;
  icon: string;
  desc: string;
  perks: string;
  color: string;
  textColor: string;
  badgeBorder: string;
}

export const CULTIVATION_REALMS: CultivationRealmDef[] = [
  {
    id: "luyen_the",
    name: "Luyện Thể Kỳ",
    levelRange: "Cấp 0 (Phàm Nhân)",
    minLevel: 0,
    maxLevel: 0,
    icon: "🧘‍♂️",
    desc: "Căn bản phàm trần, tôi luyện gân cốt huyết khí, chuẩn bị dẫn khí nhập thể.",
    perks: "Mở đầu hành trình tu đạo.",
    color: "from-stone-700 to-stone-500",
    textColor: "text-stone-300",
    badgeBorder: "border-stone-500/50",
  },
  {
    id: "luyen_khi",
    name: "Luyện Khí Kỳ",
    levelRange: "Cấp 1 - 10 (Tầng 1 - 10)",
    minLevel: 1,
    maxLevel: 10,
    icon: "🌱",
    desc: "Dẫn linh khí thiên địa nhập vào kinh mạch đan điền, thức tỉnh linh căn ngũ hành.",
    perks: "+5 Điểm thuộc tính/cấp, mở khóa Kỹ năng Ngũ Hành Cơ Bản.",
    color: "from-emerald-700 to-teal-500",
    textColor: "text-emerald-300",
    badgeBorder: "border-emerald-500/50",
  },
  {
    id: "truc_co",
    name: "Trúc Cơ Kỳ",
    levelRange: "Cấp 11 - 20 (Tầng 1 - 10)",
    minLevel: 11,
    maxLevel: 20,
    icon: "🏛️",
    desc: "Đúc thành Đạo Đài vạn trượng, chân nguyên hóa dịch lỏng dồi dào, thọ nguyên 200 năm.",
    perks: "Mở khóa Linh Thú Chiến Sủng, Khí Huyết & Chân Nguyên tăng mạnh.",
    color: "from-sky-700 to-blue-500",
    textColor: "text-sky-300",
    badgeBorder: "border-sky-500/50",
  },
  {
    id: "kim_dan",
    name: "Kim Đan Kỳ",
    levelRange: "Cấp 21 - 30 (Tầng 1 - 10)",
    minLevel: 21,
    maxLevel: 30,
    icon: "✨",
    desc: "Ngưng kết Bất Hoại Kim Đan, đan hỏa rực cháy, thọ nguyên 500 năm ngạo thị quần hùng.",
    perks: "Mở khóa Thần Thông Chủ Động & Luyện Khí Tẩy Tủy cao cấp.",
    color: "from-amber-600 to-yellow-400",
    textColor: "text-amber-300",
    badgeBorder: "border-amber-400/60",
  },
  {
    id: "nguyen_anh",
    name: "Nguyên Anh Kỳ",
    levelRange: "Cấp 31 - 40 (Tầng 1 - 10)",
    minLevel: 31,
    maxLevel: 40,
    icon: "🔮",
    desc: "Phá đan hóa Nguyên Anh, thần thông tự sinh, di sơn đảo hải, thọ nguyên ngàn năm.",
    perks: "Thần thức khuếch đại, mở khóa Tiên Duyên Kỳ Ngộ cao cấp.",
    color: "from-purple-700 to-indigo-500",
    textColor: "text-purple-300",
    badgeBorder: "border-purple-400/50",
  },
  {
    id: "hoa_than",
    name: "Hóa Thần Kỳ",
    levelRange: "Cấp 41 - 50 (Tầng 1 - 10)",
    minLevel: 41,
    maxLevel: 50,
    icon: "🔥",
    desc: "Thần thức bao trùm vạn dặm, nguyên thần xuất khiếu du ngoạn cửu thiên thập địa.",
    perks: "Sát thương bùng nổ, mở khóa Bí Kíp Công Pháp Tông Môn Đỉnh Phong.",
    color: "from-rose-700 to-orange-500",
    textColor: "text-rose-300",
    badgeBorder: "border-rose-400/50",
  },
  {
    id: "luyen_hu",
    name: "Luyện Hư Kỳ",
    levelRange: "Cấp 51 - 60 (Tầng 1 - 10)",
    minLevel: 51,
    maxLevel: 60,
    icon: "🌌",
    desc: "Phản phác quy chân, chưởng khống pháp tắc không gian, hòa nhập thiên địa chi lực.",
    perks: "Kháng sát thương nguyên tố toàn diện, tăng tỷ lệ bạo kích cực hạn.",
    color: "from-cyan-700 to-teal-400",
    textColor: "text-cyan-300",
    badgeBorder: "border-cyan-400/50",
  },
  {
    id: "hop_the",
    name: "Hợp Thể Kỳ",
    levelRange: "Cấp 61 - 70 (Tầng 1 - 10)",
    minLevel: 61,
    maxLevel: 70,
    icon: "⚡",
    desc: "Nhục thân cùng Nguyên Anh dung hợp nhất thể viên mãn, thân hóa hư vô bất tử bất diệt.",
    perks: "Tăng mạnh toàn bộ thuộc tính cơ bản và công lực chiêu thức.",
    color: "from-violet-700 to-fuchsia-500",
    textColor: "text-violet-300",
    badgeBorder: "border-violet-400/50",
  },
  {
    id: "dai_thua",
    name: "Đại Thừa Kỳ",
    levelRange: "Cấp 71 - 80 (Tầng 1 - 10)",
    minLevel: 71,
    maxLevel: 80,
    icon: "👑",
    desc: "Đỉnh phong nhân giới, chuẩn bị tinh thần nghênh đón Cửu Trọng Thiên Kiếp.",
    perks: "Đạt cực hạn uy lực trang bị Huyền Thoại và Đan Dược Thượng Phẩm.",
    color: "from-amber-500 to-orange-600",
    textColor: "text-amber-200",
    badgeBorder: "border-amber-400/60",
  },
  {
    id: "do_kiep",
    name: "Độ Kiếp / Phi Thăng",
    levelRange: "Cấp 81 - 200 (Chân Tiên)",
    minLevel: 81,
    maxLevel: 200,
    icon: "☀️",
    desc: "Vượt qua Lôi Kiếp tẩy lễ, vũ hóa phi thăng Tiên Giới, thành tựu Tiên Nhân trường sinh!",
    perks: "Mở khóa Chuyển Sinh, nhận +10 Tất Cả Thuộc Tính Vĩnh Viễn.",
    color: "from-yellow-400 via-amber-500 to-red-600",
    textColor: "text-yellow-200",
    badgeBorder: "border-yellow-300/80",
  },
];

interface HeaderStatusPanelProps {
  playerStats: PlayerStats;
  equippedItems?: Item[];
  selectedLinhCan?: LinhCanConfig | null;
  elementColorName: string;
  breakthroughPillCount?: number;
  onOpenBreakthroughModal: () => void;
  isDailyRewardAvailable: boolean;
  onOpenDailyLoginModal: () => void;
  onOpenAllFeaturesModal?: () => void;
  onOpenEnhanceTab?: () => void;
  onOpenFreeTalentsModal?: () => void;
  onOpenBackupModal?: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onResetGame: () => void;
}

const ELEMENT_THEMES: Record<string, {
  name: string;
  elementName: string;
  symbol: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  ringColor: string;
  glowShadow: string;
  gradientBar: string;
  avatarBg: string;
  desc: string;
}> = {
  KIM: {
    name: "Hệ Kim (Kim Cương Kiếm Ý)",
    elementName: "Hệ Kim",
    symbol: "⚔️",
    badgeBg: "bg-amber-500/20 hover:bg-amber-500/30",
    badgeText: "text-amber-300",
    badgeBorder: "border-amber-400/50",
    ringColor: "ring-2 ring-amber-400/80 border-amber-300",
    glowShadow: "shadow-[0_0_15px_rgba(251,191,36,0.6)]",
    gradientBar: "from-amber-500 via-yellow-300 to-amber-600",
    avatarBg: "from-amber-950 via-slate-950 to-amber-900",
    desc: "Sức mạnh kiếm tu chí cao: Gia tăng 15% Tỷ lệ Chí Mạng & +20% Sát thương Kiếm Ý.",
  },
  MOC: {
    name: "Hệ Mộc (Vạn Vật Sinh Linh)",
    elementName: "Hệ Mộc",
    symbol: "🍃",
    badgeBg: "bg-emerald-500/20 hover:bg-emerald-500/30",
    badgeText: "text-emerald-300",
    badgeBorder: "border-emerald-400/50",
    ringColor: "ring-2 ring-emerald-400/80 border-emerald-300",
    glowShadow: "shadow-[0_0_15px_rgba(52,211,153,0.6)]",
    gradientBar: "from-emerald-500 via-teal-300 to-emerald-600",
    avatarBg: "from-emerald-950 via-slate-950 to-teal-900",
    desc: "Sức mạnh Mộc y thuật: Tăng tốc độ tự hồi sinh lực HP & giải độc trường sinh.",
  },
  THUY: {
    name: "Hệ Thủy (Thủy Lưu Triều Cường)",
    elementName: "Hệ Thủy",
    symbol: "💧",
    badgeBg: "bg-cyan-500/20 hover:bg-cyan-500/30",
    badgeText: "text-cyan-300",
    badgeBorder: "border-cyan-400/50",
    ringColor: "ring-2 ring-cyan-400/80 border-cyan-300",
    glowShadow: "shadow-[0_0_15px_rgba(34,211,238,0.6)]",
    gradientBar: "from-cyan-500 via-blue-300 to-cyan-600",
    avatarBg: "from-cyan-950 via-slate-950 to-blue-900",
    desc: "Sức mạnh Thủy pháp: Giảm tiêu hao MP, hồi phục pháp lực & khống chế ngưng băng.",
  },
  HOA: {
    name: "Hệ Hỏa (Tam Muội Chân Hỏa)",
    elementName: "Hệ Hỏa",
    symbol: "🔥",
    badgeBg: "bg-rose-500/20 hover:bg-rose-500/30",
    badgeText: "text-rose-300",
    badgeBorder: "border-rose-400/50",
    ringColor: "ring-2 ring-rose-500/80 border-rose-400",
    glowShadow: "shadow-[0_0_15px_rgba(244,63,94,0.6)]",
    gradientBar: "from-rose-500 via-orange-400 to-red-600",
    avatarBg: "from-rose-950 via-slate-950 to-orange-900",
    desc: "Sức mạnh Hỏa viêm: Sát thương bùng nổ cực hạn thiêu rụi mọi kẻ địch.",
  },
  THO: {
    name: "Hệ Thổ (Kim Cang Bất Hoại)",
    elementName: "Hệ Thổ",
    symbol: "⛰️",
    badgeBg: "bg-amber-700/25 hover:bg-amber-700/35",
    badgeText: "text-amber-300",
    badgeBorder: "border-amber-600/50",
    ringColor: "ring-2 ring-amber-600/80 border-amber-500",
    glowShadow: "shadow-[0_0_15px_rgba(217,119,6,0.6)]",
    gradientBar: "from-amber-600 via-yellow-500 to-amber-800",
    avatarBg: "from-amber-950 via-slate-950 to-stone-900",
    desc: "Sức mạnh Thổ phòng thủ: Kiên như bàn thạch, giảm 20% sát thương gánh chịu.",
  },
};

export default function HeaderStatusPanel({
  playerStats,
  equippedItems,
  selectedLinhCan,
  elementColorName,
  breakthroughPillCount,
  onOpenBreakthroughModal,
  isDailyRewardAvailable,
  onOpenDailyLoginModal,
  onOpenAllFeaturesModal,
  onOpenEnhanceTab,
  onOpenFreeTalentsModal,
  onOpenBackupModal,
  soundEnabled,
  onToggleSound,
  onResetGame,
}: HeaderStatusPanelProps) {
  const soundscape = useSoundscape();
  const [, setLevelManagerTick] = useState<number>(0);

  useEffect(() => {
    const unsub = playerLevelManager.subscribe(() => setLevelManagerTick((t) => t + 1));
    return () => unsub();
  }, []);

  // Glow Pulse animation trigger states
  const [isHpPulsing, setIsHpPulsing] = useState<boolean>(false);
  const [isMpPulsing, setIsMpPulsing] = useState<boolean>(false);
  const [isExpPulsing, setIsExpPulsing] = useState<boolean>(false);

  // Previous value references
  const prevHpRef = useRef<number | undefined>(undefined);
  const prevMpRef = useRef<number | undefined>(undefined);
  const prevExpRef = useRef<number | undefined>(undefined);

  // Timers to reset pulse animation
  const hpTimerRef = useRef<NodeJS.Timeout | null>(null);
  const mpTimerRef = useRef<NodeJS.Timeout | null>(null);
  const expTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Minimize & Permanent Visibility toggle states
  const [isMinimized, setIsMinimized] = useState<boolean>(() => {
    try {
      return localStorage.getItem("header_panel_minimized") === "true";
    } catch {
      return false;
    }
  });

  const [isHidden, setIsHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem("header_panel_hidden") === "true";
    } catch {
      return false;
    }
  });

  // Minimize helper text banner state
  const [showMinimizedHelper, setShowMinimizedHelper] = useState<boolean>(false);

  // Cultivation Realm Roadmap Modal state
  const [showRealmRoadmapModal, setShowRealmRoadmapModal] = useState<boolean>(false);

  // Free Talents calculation
  const unclaimedTalents = getUnclaimedMilestones(playerStats.level, playerStats.selectedTalents);
  const hasUnclaimedTalents = unclaimedTalents.length > 0;

  // Realm Title with visible prefix
  const titleComponents = parseTitleComponents(playerStats.title, playerStats.level);

  // Trigger timer to hide minimize helper text after 7 seconds
  useEffect(() => {
    if (isMinimized) {
      setShowMinimizedHelper(true);
      const timer = setTimeout(() => {
        setShowMinimizedHelper(false);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [isMinimized]);

  // HP pulse trigger
  useEffect(() => {
    if (prevHpRef.current !== undefined && prevHpRef.current !== playerStats.hp) {
      setIsHpPulsing(true);
      if (hpTimerRef.current) clearTimeout(hpTimerRef.current);
      hpTimerRef.current = setTimeout(() => {
        setIsHpPulsing(false);
      }, 800);
    }
    prevHpRef.current = playerStats.hp;
  }, [playerStats.hp, playerStats.maxHp]);

  // MP pulse trigger
  useEffect(() => {
    if (prevMpRef.current !== undefined && prevMpRef.current !== playerStats.mp) {
      setIsMpPulsing(true);
      if (mpTimerRef.current) clearTimeout(mpTimerRef.current);
      mpTimerRef.current = setTimeout(() => {
        setIsMpPulsing(false);
      }, 800);
    }
    prevMpRef.current = playerStats.mp;
  }, [playerStats.mp, playerStats.maxMp]);

  // EXP pulse trigger
  useEffect(() => {
    if (prevExpRef.current !== undefined && prevExpRef.current !== playerStats.exp) {
      setIsExpPulsing(true);
      if (expTimerRef.current) clearTimeout(expTimerRef.current);
      expTimerRef.current = setTimeout(() => {
        setIsExpPulsing(false);
      }, 800);
    }
    prevExpRef.current = playerStats.exp;
  }, [playerStats.exp, playerStats.maxExp]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (hpTimerRef.current) clearTimeout(hpTimerRef.current);
      if (mpTimerRef.current) clearTimeout(mpTimerRef.current);
      if (expTimerRef.current) clearTimeout(expTimerRef.current);
    };
  }, []);

  // Safe percentage calculations
  const hpPercent = Math.max(0, Math.min(100, Math.round((playerStats.hp / (playerStats.maxHp || 1)) * 100)));
  const mpPercent = Math.max(0, Math.min(100, Math.round((playerStats.mp / (playerStats.maxMp || 1)) * 100)));
  const expPercent = Math.max(0, Math.min(100, Math.round((playerStats.exp / (playerStats.maxExp || 1)) * 100)));

  // Mastery Gauge calculation (fills as player levels up & accumulates experience)
  const rawMastery = ((playerStats.level - 1) * 10) + ((playerStats.exp / (playerStats.maxExp || 1)) * 10);
  const masteryPercent = Math.min(100, Math.max(0, Math.floor(rawMastery)));

  // Determine current elemental theme
  const currentElemKey = (selectedLinhCan?.element || "KIM") as keyof typeof ELEMENT_THEMES;
  const theme = ELEMENT_THEMES[currentElemKey] || ELEMENT_THEMES.KIM;

  // Active Pet Synergy calculation for top UI alert badge
  const petSynergy = getPetSynergy(playerStats.equippedPetId, selectedLinhCan?.element || ElementType.KIM);

  // Combat Readiness calculation (comparing gear level vs Cultivation level)
  const profileData = playerProfileManager.getData();
  const equippedMap = profileData?.equippedItems || {};
  const profileEquippedList = Object.values(equippedMap).filter(Boolean) as Item[];
  const equippedList = equippedItems !== undefined ? equippedItems : profileEquippedList;
  const totalEquippedSlots = equippedList.length;
  const totalEnhanceLevel = equippedList.reduce((acc, item) => acc + (item.level || 0), 0);
  const avgEnhanceLevel = totalEquippedSlots > 0 ? totalEnhanceLevel / totalEquippedSlots : 0;
  const targetEnhanceLevel = Math.max(1, Math.floor(playerStats.level / 2));
  const isCombatReadinessLow = playerStats.level >= 2 && (totalEquippedSlots < 3 || avgEnhanceLevel < targetEnhanceLevel);

  // Sect Rank Calculation based on Cultivation Level Threshold
  const getSectRank = (level: number) => {
    if (level >= 51) {
      return {
        fullName: "Thái Thượng Trưởng Lão",
        shortName: "Thái Thượng",
        badgeClass: "bg-purple-950/90 border-purple-400/80 text-purple-300 shadow-[0_0_12px_rgba(192,132,252,0.5)]",
        icon: "👑",
        nextReq: "Đã đạt vị thế Tối Cao Môn Phái!",
      };
    } else if (level >= 31) {
      return {
        fullName: "Trưởng Lão Môn Phái",
        shortName: "Trưởng Lão",
        badgeClass: "bg-amber-950/90 border-amber-400/80 text-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.5)]",
        icon: "🔱",
        nextReq: `Cần Level 51 để thăng Thái Thượng Trưởng Lão (còn ${51 - level} level)`,
      };
    } else if (level >= 16) {
      return {
        fullName: "Chân Truyền Đệ Tử",
        shortName: "Chân Truyền",
        badgeClass: "bg-rose-950/90 border-rose-400/80 text-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.5)]",
        icon: "⚔️",
        nextReq: `Cần Level 31 để thăng Trưởng Lão (còn ${31 - level} level)`,
      };
    } else if (level >= 6) {
      return {
        fullName: "Nội Môn Đệ Tử",
        shortName: "Nội Môn",
        badgeClass: "bg-cyan-950/90 border-cyan-400/80 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.5)]",
        icon: "🛡️",
        nextReq: `Cần Level 16 để thăng Chân Truyền (còn ${16 - level} level)`,
      };
    } else {
      return {
        fullName: "Ngoại Môn Đệ Tử",
        shortName: "Ngoại Môn",
        badgeClass: "bg-emerald-950/90 border-emerald-400/80 text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.4)]",
        icon: "🌱",
        nextReq: `Cần Level 6 để nhập Nội Môn (còn ${6 - level} level)`,
      };
    }
  };
  const sectRank = getSectRank(playerStats.level);

  // Elemental Resonance Calculation & Dynamic Border Glow for Level Indicator
  const playerElem = selectedLinhCan?.element || ElementType.KIM;
  const resonance = calculateElementalResonance(equippedList, playerElem);
  const isResonanceActive = resonance.matchingCount > 0;

  const getLevelGlowClass = () => {
    if (!isResonanceActive) {
      return "border border-amber-400/60 bg-amber-500/25 text-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.3)] transition-all duration-700 ease-in-out";
    }
    switch (playerElem) {
      case ElementType.MOC:
        return "border-2 border-emerald-400 bg-emerald-500/35 text-emerald-100 shadow-[0_0_18px_rgba(52,211,153,0.9)] animate-pulse ring-2 ring-emerald-400/60 transition-all duration-700 ease-in-out";
      case ElementType.THUY:
        return "border-2 border-cyan-400 bg-cyan-500/35 text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.9)] animate-pulse ring-2 ring-cyan-400/60 transition-all duration-700 ease-in-out";
      case ElementType.HOA:
        return "border-2 border-rose-400 bg-rose-500/35 text-rose-100 shadow-[0_0_18px_rgba(244,63,94,0.9)] animate-pulse ring-2 ring-rose-400/60 transition-all duration-700 ease-in-out";
      case ElementType.THO:
        return "border-2 border-amber-600 bg-amber-700/35 text-amber-100 shadow-[0_0_18px_rgba(217,119,6,0.9)] animate-pulse ring-2 ring-amber-600/60 transition-all duration-700 ease-in-out";
      case ElementType.KIM:
      default:
        return "border-2 border-amber-300 bg-amber-400/35 text-amber-100 shadow-[0_0_18px_rgba(251,191,36,0.95)] animate-pulse ring-2 ring-amber-300/60 transition-all duration-700 ease-in-out";
    }
  };

  // Quick Stats Calculation (Base Stats + Equipment + Resonance Modifiers)
  const unified = calculateUnifiedCombatPower(playerStats, equippedList, playerElem);
  const baseAtk = playerStats.baseAtk || 20;
  const baseDef = playerStats.baseDef || 10;
  const baseCritPct = (playerStats.baseCrit || 0.05) * 100;

  const equipAtk = equippedList.reduce((acc, item) => acc + (item.atk || 0) + Math.round((item.level || 0) * (item.atk || 0) * 0.15), 0);
  const equipDef = equippedList.reduce((acc, item) => acc + (item.def || 0) + Math.round((item.level || 0) * (item.def || 0) * 0.15), 0);
  const equipCritPct = equippedList.reduce((acc, item) => acc + (item.crit || 0) + ((item.level || 0) * 0.01), 0) * 100;

  const resAtkBonus = Math.round(baseAtk * (resonance.atkBonusPct || 0));
  const resDefBonus = Math.round(baseDef * (resonance.defBonusPct || 0));
  const resCritBonus = (resonance.critBonusPct || 0) * 100;

  const totalAtk = unified.totalAtk;
  const totalDef = unified.totalDef;
  const totalCrit = unified.totalCrit;
  const combatPower = unified.combatPower;

  // Breakthrough Probability Calculation
  const pillsAvailable = breakthroughPillCount ?? 0;
  const baseSuccessRate = Math.max(25, Math.min(95, 95 - (playerStats.level * 3)));
  const pillBonusRate = pillsAvailable * 20;
  const totalBreakthroughChance = Math.min(100, baseSuccessRate + pillBonusRate);

  // If user toggled complete permanent hidden view
  if (isHidden) {
    return (
      <div className="fixed top-3 right-3 z-50 animate-fade-in">
        <button
          onClick={() => {
            setIsHidden(false);
            localStorage.setItem("header_panel_hidden", "false");
          }}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/95 hover:bg-slate-800 border border-amber-500/60 text-amber-300 hover:text-amber-200 text-xs font-serif font-bold shadow-2xl backdrop-blur-md cursor-pointer transition active:scale-95 group"
          title="Bật lại thanh trạng thái nhân vật"
        >
          <Eye className="w-4 h-4 text-amber-400 group-hover:scale-110 transition" />
          <span>Hiện Thanh Trạng Thái</span>
        </button>
      </div>
    );
  }

  // If user minimized status bar into a compact floating pill icon bar
  if (isMinimized) {
    return (
      <div className="relative z-40">
        <header className="w-full max-w-full bg-slate-950/85 border-b border-emerald-500/30 shadow-[0_4px_25px_rgba(16,185,129,0.18)] px-3 sm:px-4 py-2 backdrop-blur-xl select-none animate-fade-in ring-1 ring-emerald-500/20 relative">
          {/* Top Glossy Jade Luster Beam */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-600 via-teal-300 via-amber-300 to-emerald-600 opacity-90 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
          
          <div className="max-w-7xl mx-auto w-full min-w-0 flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs font-mono">
            {/* Left: Avatar + Identity with Glowing Elemental Aura + Mini HP/MP/Gold */}
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap min-w-0 max-w-full">
                <div className={`p-1 rounded-full bg-gradient-to-r ${theme.gradientBar} relative group shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.3)]`}>
                  <div className={`absolute -inset-1 rounded-full bg-gradient-to-r ${theme.gradientBar} opacity-50 blur-xs pointer-events-none`} />
                  <span className="text-sm sm:text-base relative z-10">{theme.symbol || "⚡"}</span>
                </div>

                {/* Level / Title / Sect Rank Badge with Dynamic Glowing Elemental Aura Backdrop */}
                <div className="relative group/minlevel px-2 sm:px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-emerald-500/40 flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 cursor-help shadow-[0_0_12px_rgba(16,185,129,0.2)] max-w-full min-w-0">
                  {/* Dynamic Elemental Glowing Aura */}
                  <div className={`absolute -inset-1 rounded-full bg-gradient-to-r ${theme.gradientBar} opacity-35 blur-xs pointer-events-none`} />
                  
                  <div className="flex items-center gap-1 relative z-10 min-w-0 max-w-full">
                    <span className="font-serif font-black px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-400/60 text-amber-300 text-[9px] sm:text-[10px] tracking-wide shrink-0 leading-none">
                      [{titleComponents.realmPrefix}]
                    </span>
                    <span className="font-bold text-amber-200 text-[11px] sm:text-xs truncate min-w-0">
                      {titleComponents.baseTitle}
                    </span>
                  </div>
                  
                  {/* Sect Rank Badge in Minimized View */}
                  <span className={`text-[8.5px] sm:text-[9.5px] font-serif font-extrabold px-1.5 py-0.5 rounded-full border relative z-10 shrink-0 leading-none ${sectRank.badgeClass}`}>
                    {sectRank.icon} {sectRank.shortName}
                  </span>

                  <span className={`text-[9px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded-full relative z-10 transition-all tabular-nums ${getLevelGlowClass()}`}>
                    Lv.{playerStats.level}
                  </span>

                  {/* Level & Milestone Tooltip on Hover */}
                  <div className="absolute left-0 top-full mt-2 hidden group-hover/minlevel:block z-50 w-72 max-w-[calc(100vw-1.5rem)] p-3 bg-slate-950/98 border border-amber-500/40 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none transition-all text-left">
                    <div className="font-serif font-bold text-amber-300 flex items-center gap-1.5 pb-1 mb-1 border-b border-slate-800">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>CẢNH GIỚI TU VI & MÔN PHÁI</span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-300 leading-relaxed">
                      {getRealmInfo(playerStats.level).fullName} ({playerStats.exp}/{playerStats.maxExp} EXP)
                    </p>
                    <p className="text-[10.5px] font-mono text-amber-300 mt-0.5">
                      Chức vị: <strong className="text-amber-200">{sectRank.fullName}</strong>
                    </p>
                    {isResonanceActive && (
                      <p className="mt-1 text-[10.5px] font-mono text-emerald-300">
                        ✨ Cộng hưởng Linh Căn {theme.elementName}: Kích hoạt!
                      </p>
                    )}
                    <p className="mt-1 text-[11px] font-mono text-emerald-300">
                      {playerStats.exp >= playerStats.maxExp
                        ? "⚡ Đã tích lũy đầy Linh Khí! Hãy Đột Phá ngay!"
                        : playerStats.level >= 100
                        ? "👑 Đã đạt Cảnh Giới Độ Kiếp Viên Mãn Cấp 100!"
                        : `🌱 Căn cơ tiếp theo: Cần ${playerStats.maxExp - playerStats.exp} Linh Khí để Đột Phá Tầng ${playerStats.level + 1}.`}
                    </p>
                  </div>
                </div>

                {/* Combat Readiness Low Alert Indicator in Minimized Bar */}
                {isCombatReadinessLow && (
                  <div
                    onClick={onOpenEnhanceTab || onOpenAllFeaturesModal}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/80 text-rose-300 text-[10px] font-bold cursor-pointer shadow-[0_0_8px_rgba(244,63,94,0.4)]"
                    title="Cảnh báo Sức Chiến Đấu: Trang bị hiện tại quá thấp so với Tu Vi! Nhấp để mở Cường Hóa & Tẩy Luyện"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                    <span className="hidden sm:inline">Trang Bị Yếu</span>
                  </div>
                )}
              </div>

              <div className="hidden md:flex items-center gap-2 flex-wrap border-l border-slate-800 pl-3 min-w-0">
                {/* Quick Stats Pill in Minimized Bar */}
                <div className="group/minStats relative flex items-center gap-1.5 bg-slate-950 px-2 py-0.5 rounded-full border border-amber-500/30 cursor-help">
                  <Swords className="w-3 h-3 text-amber-400" />
                  <span className="text-[10.5px] font-mono text-amber-200 font-bold">{totalAtk}</span>
                  <span className="text-slate-600">/</span>
                  <span className="text-[10.5px] font-mono text-sky-200 font-bold">{totalDef}</span>

                  {/* Tooltip */}
                  <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 hidden group-hover/minStats:block z-50 w-60 p-2.5 bg-slate-950/98 border border-amber-500/40 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none text-left">
                    <div className="font-serif font-bold text-amber-300 pb-1 mb-1 border-b border-slate-800">
                      ⚔️ CHỈ SỐ BỘ TRANG BỊ
                    </div>
                    <div className="space-y-1 font-mono text-[10.5px]">
                      <div>ATK: <span className="text-amber-300 font-bold">{totalAtk}</span></div>
                      <div>DEF: <span className="text-sky-300 font-bold">{totalDef}</span></div>
                      <div>CRIT: <span className="text-rose-300 font-bold">{totalCrit}%</span></div>
                    </div>
                  </div>
                </div>

                {/* Breakthrough Probability Pill in Minimized Bar */}
                <div
                  onClick={onOpenBreakthroughModal}
                  className="group/minBreak relative flex items-center gap-1 bg-slate-950 px-2 py-0.5 rounded-full border border-emerald-500/40 text-emerald-300 text-[10.5px] font-mono font-bold cursor-pointer"
                  title="Xác suất Đột Phá dự đoán"
                >
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>{totalBreakthroughChance}%</span>
                </div>

                {/* Free Talents Pill in Minimized Bar */}
                {playerStats.level >= 5 && onOpenFreeTalentsModal && (
                  <button
                    id="min-btn-free-talents"
                    onClick={onOpenFreeTalentsModal}
                    className={`relative flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-serif font-bold transition border cursor-pointer ${
                      hasUnclaimedTalents
                        ? "bg-amber-500/25 text-amber-200 border-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
                        : "bg-slate-900/80 text-slate-300 border-slate-750 hover:border-amber-500/50"
                    }`}
                    title="Thiên Phú Tự Tại: Chọn bị động mốc Lv 5, 10, 15"
                  >
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Thiên Phú</span>
                    {hasUnclaimedTalents && (
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    )}
                  </button>
                )}

                {/* HP Pill */}
                <div className={`flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-full border transition-all duration-300 ${
                  hpPercent < 30
                    ? "border-rose-500 bg-rose-950/70 text-rose-300 animate-pulse shadow-[0_0_12px_rgba(244,63,94,0.6)] ring-1 ring-rose-500/50"
                    : "border-rose-500/30"
                }`}>
                  <Heart className={`w-3 h-3 text-rose-400 fill-rose-400 ${hpPercent < 30 ? "animate-bounce" : ""}`} />
                  <span className={`font-bold text-[11px] ${hpPercent < 30 ? "text-rose-200 font-black" : "text-rose-300"}`}>
                    {playerStats.hp}/{playerStats.maxHp}
                  </span>
                  {hpPercent < 30 && <span className="text-[9px] font-mono font-black text-rose-400 animate-pulse uppercase">YẾU</span>}
                </div>

                {/* MP Pill */}
                <div className={`flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-full border transition-all duration-300 ${
                  mpPercent < 30
                    ? "border-sky-500 bg-sky-950/70 text-sky-300 animate-pulse shadow-[0_0_12px_rgba(56,189,248,0.6)] ring-1 ring-sky-500/50"
                    : "border-sky-500/30"
                }`}>
                  <Zap className={`w-3 h-3 text-sky-400 fill-sky-400 ${mpPercent < 30 ? "animate-bounce" : ""}`} />
                  <span className={`font-bold text-[11px] ${mpPercent < 30 ? "text-sky-200 font-black" : "text-sky-300"}`}>
                    {playerStats.mp}/{playerStats.maxMp}
                  </span>
                  {mpPercent < 30 && <span className="text-[9px] font-mono font-black text-sky-400 animate-pulse uppercase">CẠN</span>}
                </div>

                {/* Gold Pill */}
                <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-full border border-amber-500/30">
                  <Coins className="w-3 h-3 text-amber-400" />
                  <span className="text-amber-300 font-bold text-[11px]">{playerStats.gold.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Right: Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
              {/* Breakthrough Trigger Button with Particles if available */}
              {playerStats.exp >= playerStats.maxExp && (
                <div className="relative flex items-center shrink-0">
                  {/* Rotating Aura Ring */}
                  <div className="absolute -inset-1 rounded bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-500 opacity-85 blur-xs animate-breakthrough-aura pointer-events-none" />
                  
                  {/* Ascending Floating Sparkles */}
                  <div className="absolute inset-0 pointer-events-none overflow-visible">
                    <span className="absolute -top-1 left-0 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#fde047] animate-breakthrough-sparkle" style={{ animationDelay: '0s' }} />
                    <span className="absolute -top-1 right-0 w-1.5 h-1.5 rounded-full bg-yellow-200 shadow-[0_0_6px_#fef08a] animate-breakthrough-sparkle" style={{ animationDelay: '0.5s' }} />
                  </div>

                  <button
                    onClick={onOpenBreakthroughModal}
                    className="relative z-10 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 px-2.5 py-0.5 rounded text-[10px] font-serif font-black tracking-wider shadow-xl shadow-amber-500/50 cursor-pointer animate-breakthrough-btn uppercase flex items-center gap-1 border border-yellow-200"
                    title="⚡ Linh Khí Viên Mãn! Nhấp để Đột Phá cảnh giới"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-slate-950 animate-spin" />
                    <span>ĐỘT PHÁ ⚡</span>
                  </button>
                </div>
              )}

              {/* Expand Button */}
              <button
                onClick={() => {
                  setIsMinimized(false);
                  localStorage.setItem("header_panel_minimized", "false");
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 hover:text-amber-200 transition cursor-pointer flex items-center gap-1 text-xs font-serif font-bold"
                title="Phóng to mở rộng thanh trạng thái đầy đủ"
              >
                <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">Mở Rộng</span>
              </button>

              {/* Permanent Hide Button */}
              <button
                onClick={() => {
                  setIsHidden(true);
                  localStorage.setItem("header_panel_hidden", "true");
                }}
                className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer"
                title="Ẩn hoàn toàn thanh trạng thái"
              >
                <EyeOff className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        </header>

        {/* Minimize Helper Text Banner */}
        {showMinimizedHelper && (
          <div className="max-w-7xl mx-auto px-4 py-2 mt-1 bg-gradient-to-r from-amber-950/95 via-slate-950/98 to-purple-950/95 border border-amber-500/60 rounded-xl text-xs font-mono text-amber-200 flex items-center justify-between gap-3 shadow-2xl animate-fade-in backdrop-blur-md relative z-30">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
              <span>
                💡 <strong className="text-amber-300">Thanh trạng thái đã thu nhỏ:</strong> Tu Vi hiện tại:{" "}
                <strong className="text-amber-200">{getRealmInfo(playerStats.level).fullName}</strong> ({playerStats.exp}/{playerStats.maxExp} EXP)
                {" • "}
                {playerStats.exp >= playerStats.maxExp ? (
                  <strong className="text-amber-300 animate-pulse">⚡ Linh Khí đong đầy, sẵn sàng ĐỘT PHÁ!</strong>
                ) : (
                  <span className="text-emerald-300">
                    {playerStats.level >= 100
                      ? "👑 Cảnh Giới Đỉnh Phong Cấp 100"
                      : `🌱 Cột mốc kế tiếp: Cần ${playerStats.maxExp - playerStats.exp} EXP để Đột Phá Tầng ${playerStats.level + 1}`}
                  </span>
                )}
              </span>
            </div>

            <button
              onClick={() => setShowMinimizedHelper(false)}
              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer shrink-0"
              title="Đóng thông báo"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <header className="w-full max-w-full bg-slate-950/85 backdrop-blur-xl border-b border-emerald-500/30 shadow-[0_8px_32px_rgba(16,185,129,0.12)] relative z-40 px-2.5 sm:px-4 py-2 sm:py-2.5 select-none overflow-visible ring-1 ring-emerald-500/20">
      {/* Dynamic Jade & Elemental Top Energy Beam */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-600 via-teal-300 via-amber-300 to-emerald-600 opacity-90 transition-all duration-700 shadow-[0_0_12px_rgba(52,211,153,0.7)]" />
      {/* Bottom Jade Hairline Accent */}
      <div className="absolute -bottom-[1px] left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto w-full min-w-0 flex flex-col xl:flex-row items-center justify-center xl:justify-between gap-2.5 sm:gap-3.5 text-center xl:text-left">
        
        {/* Left: Avatar & Cultivator Identity with Dynamic Elemental Aura Backdrop */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-center xl:justify-start gap-2.5 sm:gap-3 w-full xl:w-auto xl:flex-1 xl:max-w-[520px] min-w-0">
          {/* Avatar with Elemental Ring & Orb Badge */}
          <div className="relative group shrink-0">
            {/* Outer elemental glow backdrop */}
            <div className={`absolute -inset-1 rounded-full bg-gradient-to-r ${theme.gradientBar} opacity-50 blur-md transition-all duration-700`} />

            {/* Avatar Circle */}
            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 bg-gradient-to-br ${theme.avatarBg} flex items-center justify-center text-amber-200 font-serif font-black shadow-lg ${theme.ringColor} relative z-10 transition-all duration-500 text-sm sm:text-base`}>
              {playerStats.name.charAt(0)}

              {/* Mini Elemental Orb Badge */}
              <div className={`absolute -bottom-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-slate-950 border ${theme.badgeBorder} flex items-center justify-center text-[10px] sm:text-xs shadow-md ${theme.glowShadow} z-20`}>
                {theme.symbol}
              </div>
            </div>
          </div>

          {/* Level / Title / Tu Vi Block Wrapper with Dynamic Glowing Elemental Aura */}
          <div className="relative group/aura p-2 sm:p-2.5 rounded-xl border border-emerald-500/30 bg-slate-950/70 backdrop-blur-md transition-all duration-500 hover:border-emerald-400/60 shadow-[0_0_15px_rgba(16,185,129,0.15)] min-w-0 max-w-full w-full sm:w-auto flex-1 xl:flex-initial">
            <div className={`absolute -inset-1 rounded-xl bg-gradient-to-r ${theme.gradientBar} opacity-25 blur-md pointer-events-none transition-all duration-700 -z-10`} />

            <div className="flex flex-col items-center xl:items-start relative z-10 w-full min-w-0">
              <div className="flex flex-wrap items-center justify-center xl:justify-start gap-1.5 sm:gap-2 w-full min-w-0">
                <h2 className="text-sm sm:text-base font-serif font-bold text-amber-200 leading-none drop-shadow">
                  {playerStats.name}
                </h2>

                {/* Realm-prefixed Title Badge */}
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900/90 border border-amber-500/40 text-[10px] sm:text-[11px] shadow-sm max-w-full min-w-0">
                  <span className="font-serif font-black px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-400 text-amber-300 shrink-0 whitespace-nowrap leading-none">
                    [{titleComponents.realmPrefix}]
                  </span>
                  <span
                    className="font-bold text-slate-200 truncate min-w-0"
                    title={titleComponents.baseTitle}
                  >
                    {titleComponents.baseTitle}
                  </span>
                </div>
                
                {/* Sect Rank Visual Badge */}
                <div className={`group/sectRank relative flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full border text-[9px] sm:text-[10.5px] font-serif font-bold cursor-help transition-all ${sectRank.badgeClass}`}>
                  <span>{sectRank.icon}</span>
                  <span>{sectRank.shortName}</span>

                  {/* Tooltip detailing Sect Rank */}
                  <div className="absolute left-1/2 -translate-x-1/2 xl:left-0 xl:translate-x-0 top-full mt-2 hidden group-hover/sectRank:block z-50 w-64 max-w-[calc(100vw-1.5rem)] p-3 bg-slate-950/98 border border-amber-500/40 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none transition-all text-left">
                    <div className="font-serif font-bold text-amber-300 flex items-center justify-between pb-1 mb-1 border-b border-slate-800">
                      <span className="flex items-center gap-1">
                        <span>{sectRank.icon}</span>
                        <span>CHỨC VỊ MÔN PHÁI</span>
                      </span>
                      <span className="text-[10px] text-amber-400 font-mono font-bold">{sectRank.fullName}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-mono leading-relaxed">
                      Độ danh vọng và vị thế môn phái tự động thăng tiến dựa vào Tu Vi Cảnh Giới.
                    </p>
                    <div className="mt-1.5 text-[10.5px] font-mono text-emerald-300 border-t border-slate-800/80 pt-1">
                      {sectRank.nextReq}
                    </div>
                  </div>
                </div>

                {/* Dynamic Elemental Indicator Badge */}
                <div
                  className={`group relative flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full border text-[9.5px] sm:text-[11px] font-serif font-bold transition-all duration-300 cursor-help ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder} ${theme.glowShadow}`}
                >
                  <span className="text-xs">{theme.symbol}</span>
                  <span>{selectedLinhCan?.className || theme.elementName}</span>

                  {/* Hover Tooltip detailing Elemental Power */}
                  <div className="absolute left-1/2 -translate-x-1/2 xl:left-0 xl:translate-x-0 top-full mt-2 hidden group-hover:block z-50 w-64 max-w-[calc(100vw-1.5rem)] p-3 bg-slate-950/95 border border-amber-500/30 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none transition-all text-left">
                    <div className="font-serif font-bold text-amber-300 flex items-center gap-1.5 mb-1 pb-1 border-b border-slate-800">
                      <span>{theme.symbol}</span>
                      <span>Linh Căn Chân Nguyên: {theme.name}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
                      {theme.desc}
                    </p>
                  </div>
                </div>

                {/* Quick Stats Tooltip Pill */}
                <div className="group/quickStats relative flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-emerald-500/30 hover:border-emerald-400/70 transition cursor-help select-none tabular-nums">
                  <Swords className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-amber-400" />
                  <span className="text-[9.5px] sm:text-[10.5px] font-mono font-bold text-slate-200">
                    ATK <strong className="text-amber-300">{totalAtk}</strong>
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="text-[9.5px] sm:text-[10.5px] font-mono font-bold text-slate-200">
                    DEF <strong className="text-sky-300">{totalDef}</strong>
                  </span>
                  <span className="text-slate-600 hidden sm:inline">|</span>
                  <span className="text-[9.5px] sm:text-[10.5px] font-mono font-bold text-slate-200 hidden sm:inline">
                    CRIT <strong className="text-rose-300">{totalCrit}%</strong>
                  </span>

                  {/* Quick Stats Hover Tooltip */}
                  <div className="absolute left-1/2 -translate-x-1/2 xl:left-0 xl:translate-x-0 top-full mt-2 hidden group-hover/quickStats:block z-50 w-72 max-w-[calc(100vw-1.5rem)] p-3 bg-slate-950/98 border border-amber-500/40 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none transition-all text-left">
                    <div className="font-serif font-bold text-amber-300 flex items-center justify-between pb-1.5 mb-2 border-b border-slate-800">
                      <span className="flex items-center gap-1.5">
                        <Swords className="w-4 h-4 text-amber-400" />
                        <span>SỨC MẠNH BỘ TRANG BỊ & TU VI</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                        TỔNG HỢP
                      </span>
                    </div>

                    <div className="space-y-1.5 text-[11px] font-mono">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">🔥 Lực Chiến (CP):</span>
                        <span className="text-amber-400 font-bold">{combatPower.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">⚔️ Tấn Công (ATK):</span>
                        <span className="text-amber-300 font-bold">{totalAtk} <span className="text-[10px] font-normal text-slate-400">({baseAtk} + {equipAtk + resAtkBonus})</span></span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">🛡️ Phòng Thủ (DEF):</span>
                        <span className="text-sky-300 font-bold">{totalDef} <span className="text-[10px] font-normal text-slate-400">({baseDef} + {equipDef + resDefBonus})</span></span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">🎯 Bạo Kích (CRIT):</span>
                        <span className="text-rose-300 font-bold">{totalCrit}% <span className="text-[10px] font-normal text-slate-400">({baseCritPct}% + {(equipCritPct + resCritBonus).toFixed(1)}%)</span></span>
                      </div>
                    </div>

                    {isResonanceActive ? (
                      <div className="mt-2.5 pt-2 border-t border-slate-800 text-[10.5px] font-mono bg-emerald-950/40 p-2 rounded-lg border border-emerald-500/30 shadow-[0_0_10px_rgba(52,211,153,0.15)]">
                        <div className="font-bold font-serif text-emerald-300 flex items-center justify-between pb-1 border-b border-emerald-800/60">
                          <span className="flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                            <span>CỘNG HƯỞNG LINH CĂN {theme.elementName.toUpperCase()}</span>
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/30 text-emerald-200">
                            {resonance.matchingCount} Trang Bị
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1 text-[10.5px] pt-1 text-slate-200">
                          <div>⚡ ATK Buff: <strong className="text-emerald-300">+{(resonance.atkBonusPct * 100).toFixed(0)}%</strong></div>
                          <div>🛡️ DEF Buff: <strong className="text-cyan-300">+{(resonance.defBonusPct * 100).toFixed(0)}%</strong></div>
                          <div>🎯 CRIT Buff: <strong className="text-rose-300">+{(resonance.critBonusPct * 100).toFixed(1)}%</strong></div>
                          <div>✨ Hệ Đồng Bộ: <strong className="text-amber-300">{theme.elementName}</strong></div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 pt-1.5 border-t border-slate-800 text-[10px] font-mono text-slate-400 italic">
                        💡 Mẹo: Trang bị cùng hệ {theme.elementName} với Linh Căn để kích hoạt +10%~30% ATK/DEF & Bạo kích!
                      </div>
                    )}
                  </div>
                </div>

                {/* Breakthrough Probability Indicator Badge */}
                <div
                  onClick={onOpenBreakthroughModal}
                  className={`group/breakthroughProb relative flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10.5px] font-mono font-bold cursor-pointer transition select-none ${
                    totalBreakthroughChance >= 80
                      ? "bg-emerald-950/80 border-emerald-500/60 text-emerald-300 hover:bg-emerald-900/80 shadow-[0_0_10px_rgba(52,211,153,0.3)]"
                      : totalBreakthroughChance >= 50
                      ? "bg-amber-950/80 border-amber-500/60 text-amber-300 hover:bg-amber-900/80 shadow-[0_0_10px_rgba(251,191,36,0.3)]"
                      : "bg-rose-950/80 border-rose-500/60 text-rose-300 hover:bg-rose-900/80 shadow-[0_0_10px_rgba(244,63,94,0.3)]"
                  }`}
                  title="Nhấp để tiến hành Đột Phá"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="hidden sm:inline font-serif uppercase tracking-wider font-bold">Tỉ Lệ Đột Phá:</span>
                  <span className="text-xs font-black tabular-nums">{totalBreakthroughChance}%</span>

                  {/* Tooltip */}
                  <div className="absolute left-1/2 -translate-x-1/2 xl:left-0 xl:translate-x-0 top-full mt-2 hidden group-hover/breakthroughProb:block z-50 w-72 max-w-[calc(100vw-1.5rem)] p-3 bg-slate-950/98 border border-amber-500/40 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none transition-all text-left">
                    <div className="font-serif font-bold text-amber-300 flex items-center justify-between pb-1.5 mb-2 border-b border-slate-800">
                      <span className="flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-amber-400" />
                        <span>DỰ ĐOÁN XÁC SUẤT ĐỘT PHÁ</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                        Tầng {playerStats.level}
                      </span>
                    </div>

                    <div className="space-y-1 text-[11px] font-mono text-slate-300 tabular-nums">
                      <div className="flex justify-between">
                        <span>• Căn cơ cơ bản:</span>
                        <span className="text-amber-300 font-bold">{baseSuccessRate}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>• Phá Cảnh Đan (có {pillsAvailable} đan):</span>
                        <span className="text-emerald-300 font-bold">+{pillBonusRate}%</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-800 pt-1 mt-1 font-bold">
                        <span>⚡ Tỉ lệ thành công tổng hợp:</span>
                        <span className={totalBreakthroughChance >= 80 ? "text-emerald-400" : "text-amber-400"}>
                          {totalBreakthroughChance}%
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 text-[10.5px] font-serif italic text-amber-200 bg-amber-950/60 p-1.5 rounded border border-amber-500/30 flex items-center justify-between">
                      <span>👉 Nhấp để mở Đột Phá Cảnh Giới</span>
                      <span className="font-mono font-bold text-amber-300">Mở ⚡</span>
                    </div>
                  </div>
                </div>

                {/* Elemental Synergy Bonus Alert Badge */}
                {petSynergy.synergyType !== "NONE" && petSynergy.pet && (
                  <div className="group relative flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border-amber-400/80 shadow-[0_0_12px_rgba(251,191,36,0.5)] cursor-help shrink-0">
                    <span className="text-sm">{petSynergy.pet.icon}</span>
                    <span className="hidden sm:inline font-serif uppercase tracking-wider">Cộng Hưởng:</span>
                    <span className="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 font-extrabold text-[10px]">
                      +{((petSynergy.synergyMultiplier - 1) * 100).toFixed(0)}%
                    </span>

                    {/* Tooltip detailing Pet Synergy Bonus */}
                    <div className="absolute left-1/2 -translate-x-1/2 xl:left-0 xl:translate-x-0 top-full mt-2 hidden group-hover:block z-50 w-64 max-w-[calc(100vw-1.5rem)] p-3 bg-slate-950/95 border-2 border-amber-400/80 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none transition-all text-left">
                      <div className="font-serif font-bold text-amber-300 flex items-center justify-between pb-1 mb-1 border-b border-slate-800">
                        <span className="flex items-center gap-1">
                          <span>✨</span> CỘNG HƯỞNG LINH THÚ
                        </span>
                        <span className="px-2 py-0.5 rounded bg-amber-500/30 text-amber-300 font-mono font-bold text-[10px]">
                          +{((petSynergy.synergyMultiplier - 1) * 100).toFixed(0)}% STATS
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
                        Linh thú <strong className="text-amber-200">[{petSynergy.pet.name}]</strong> đang trợ chiến, bứt phá sức mạnh chiến đấu!
                      </p>
                      <div className="mt-1.5 text-[10px] text-emerald-400 font-bold font-mono">
                        {petSynergy.synergyType === "SAME_ELEMENT" ? "🔥 Đồng Hệ Ngũ Hành (+50% Buff)" : "⚔️ Khác Hệ Trợ Chiến (+15% Buff)"}
                      </div>
                    </div>
                  </div>
                )}

                {/* Combat Readiness Indicator Badge */}
                {isCombatReadinessLow && (
                  <div
                    onClick={onOpenEnhanceTab || onOpenAllFeaturesModal}
                    className="group relative flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border-rose-400/80 shadow-[0_0_12px_rgba(244,63,94,0.5)] cursor-pointer shrink-0 hover:bg-rose-500/30 transition"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                    <span className="hidden sm:inline font-serif uppercase tracking-wider font-extrabold text-rose-200">
                      Rèn Luyện Thấp
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-rose-500 text-slate-950 font-extrabold text-[9px] uppercase">
                      +{targetEnhanceLevel} Cần
                    </span>

                    {/* Hover Tooltip detailing Combat Readiness Warning */}
                    <div className="absolute left-1/2 -translate-x-1/2 xl:left-0 xl:translate-x-0 top-full mt-2 hidden group-hover:block z-50 w-72 max-w-[calc(100vw-1.5rem)] p-3 bg-slate-950/98 border-2 border-rose-500/80 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none transition-all text-left">
                      <div className="font-serif font-bold text-rose-300 flex items-center justify-between pb-1 mb-1 border-b border-rose-500/30">
                        <span className="flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-rose-400" />
                          <span>CẢNH BÁO SỨC CHIẾN ĐẤU</span>
                        </span>
                        <span className="px-2 py-0.5 rounded bg-rose-500/30 text-rose-200 font-mono font-bold text-[10px]">
                          {totalEquippedSlots} Món (+{avgEnhanceLevel.toFixed(1)})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
                        Trang bị hiện tại đang quá thấp so với Cảnh Giới Tu Vi (<strong className="text-amber-300">Luyện Khí Tầng {playerStats.level}</strong>). Mức cường hóa khuyến nghị: <strong className="text-emerald-300">+{targetEnhanceLevel}</strong>.
                      </p>
                      <div className="mt-2 p-1.5 rounded bg-rose-950/80 border border-rose-500/40 text-[10.5px] text-rose-200 font-serif flex items-center justify-between">
                        <span>👉 Nhấp để mở Cường Hóa / Tẩy Luyện</span>
                        <span className="text-amber-300 font-mono font-bold">Mở ⚡</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="text-[10px] text-slate-300 font-mono mt-1 text-center xl:text-left flex items-center justify-center xl:justify-start gap-1.5 flex-wrap max-w-full">
                <span className="text-slate-400">Tu Vi:</span>
                
                {/* Level Indicator with Dynamic Elemental Border Glow Animation */}
                <span className={`group/levelGlow relative font-serif font-black px-2.5 py-0.5 rounded cursor-help transition-all ${getLevelGlowClass()}`}>
                  Luyện Khí Tầng {playerStats.level}

                  {/* Resonance Glow Tooltip */}
                  <div className="absolute left-1/2 -translate-x-1/2 xl:left-0 xl:translate-x-0 top-full mt-2 hidden group-hover/levelGlow:block z-50 w-64 max-w-[calc(100vw-1.5rem)] p-3 bg-slate-950/98 border border-amber-500/40 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none transition-all text-left">
                    <div className="font-serif font-bold text-amber-300 flex items-center justify-between pb-1 mb-1 border-b border-slate-800">
                      <span className="flex items-center gap-1">
                        <span>{theme.symbol}</span>
                        <span>CỘNG HƯỞNG TRANG BỊ</span>
                      </span>
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${isResonanceActive ? "bg-emerald-500/30 text-emerald-300" : "bg-slate-800 text-slate-400"}`}>
                        {isResonanceActive ? "KÍCH HOẠT" : "CHƯA KÍCH HOẠT"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-mono leading-relaxed">
                      {isResonanceActive
                        ? `Trang bị mang nguyên tố ${theme.elementName} đang cộng hưởng trực tiếp với Linh Căn nhân vật, tỏa ra hào quang ${theme.elementName} bảo hộ.`
                        : `Trang bị chưa đồng bộ với Linh Căn ${theme.elementName}. Hãy trang bị món đồ cùng hệ để kích hoạt hào quang cộng hưởng!`}
                    </p>
                  </div>
                </span>

                <span className="text-slate-500">|</span>
                <span className="text-slate-400">Chân Nguyên:</span>
                <span className={`font-extrabold ${theme.badgeText} drop-shadow`}>
                  {theme.elementName} ({elementColorName})
                </span>
              </div>

              {/* Visual Linh Căn Mastery Gauge */}
              <div className="mt-1.5 flex flex-wrap items-center justify-center xl:justify-start gap-2 group/mastery relative cursor-help max-w-full">
                <div className="flex items-center gap-1 text-[10px] font-serif font-bold text-amber-300 shrink-0">
                  <span className="text-xs">{theme.symbol}</span>
                  <span>Thành Thục:</span>
                </div>

                {/* Gauge Bar */}
                <div className="w-28 h-2.5 bg-slate-950 rounded-full border border-amber-500/30 overflow-hidden relative shadow-inner">
                  <div
                    className={`h-full bg-gradient-to-r ${theme.gradientBar} transition-all duration-500 rounded-full relative ${
                      masteryPercent >= 100
                        ? "animate-pulse shadow-[0_0_12px_rgba(251,191,36,0.9)]"
                        : isExpPulsing
                        ? "brightness-125 scale-[1.02]"
                        : ""
                    }`}
                    style={{ width: `${masteryPercent}%` }}
                  >
                    {(isExpPulsing || masteryPercent >= 100) && (
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shine-sweep pointer-events-none" />
                    )}
                  </div>
                </div>

                {/* Percentage & Max Badge */}
                <div className="flex items-center gap-1 text-[10px] font-mono font-bold tabular-nums">
                  <span className={masteryPercent >= 100 ? "text-amber-300 font-black" : "text-slate-300"}>
                    {masteryPercent}%
                  </span>
                  {masteryPercent >= 100 ? (
                    <span className="bg-amber-500/25 text-amber-300 border border-amber-400/60 rounded text-[9px] px-1.5 py-0.2 uppercase font-serif font-black shadow-[0_0_10px_rgba(251,191,36,0.6)]">
                      MAX ⚡
                    </span>
                  ) : (
                    <span className="text-[9px] text-emerald-400 font-serif">
                      (+{(masteryPercent * 0.15).toFixed(1)}%)
                    </span>
                  )}
                </div>

                {/* Detailed Tooltip on Hover */}
                <div className="absolute left-1/2 -translate-x-1/2 xl:left-0 xl:translate-x-0 top-full mt-2 hidden group-hover/mastery:block z-50 w-72 max-w-[calc(100vw-1.5rem)] p-3 bg-slate-950/98 border border-amber-500/40 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none transition-all text-left">
                  <div className="font-serif font-bold text-amber-300 flex items-center justify-between pb-1.5 mb-1.5 border-b border-amber-500/20">
                    <div className="flex items-center gap-1.5">
                      <span>{theme.symbol}</span>
                      <span>Thành Thục Linh Căn ({selectedLinhCan?.className || theme.elementName})</span>
                    </div>
                    <span className="text-amber-400 font-mono font-bold">{masteryPercent}%</span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-relaxed font-mono mb-2">
                    Tích lũy Linh Khí (EXP) và vượt qua các tầng cảnh giới để nâng cao độ nhuần nhuyễn nội công Linh Căn.
                  </p>

                  <div className={`p-2 rounded-lg border text-[11px] font-mono leading-tight ${
                    masteryPercent >= 100
                      ? "bg-amber-500/20 border-amber-400/60 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.3)]"
                      : "bg-slate-900/90 border-slate-800 text-slate-300"
                  }`}>
                    <div className="font-serif font-bold text-xs mb-1 text-amber-300 flex items-center gap-1">
                      <span>{masteryPercent >= 100 ? "👑 ĐẠT CỰC HẠN CÔNG LỰC (100%):" : "✨ NỘI CÔNG THÀNH THỤC (100%):"}</span>
                    </div>
                    <div className="space-y-1 text-[10.5px]">
                      <div className="flex items-center gap-1.5">
                        <span className={masteryPercent >= 100 ? "text-amber-400 font-bold" : "text-emerald-400"}>✓</span>
                        <span>Thưởng Thuộc Tính Nền: <strong className="text-amber-300">+{masteryPercent >= 100 ? 15 : (masteryPercent * 0.15).toFixed(1)}%</strong> ({theme.elementName})</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={masteryPercent >= 100 ? "text-amber-400 font-bold" : "text-emerald-400"}>✓</span>
                        <span>Thưởng Bạo Kích: <strong className="text-amber-300">+{masteryPercent >= 100 ? "10%" : `${(masteryPercent * 0.1).toFixed(1)}%`}</strong></span>
                      </div>
                    </div>
                    {masteryPercent < 100 && (
                      <div className="mt-1.5 text-[10px] text-amber-400/90 font-serif italic border-t border-slate-800 pt-1">
                        Còn {100 - masteryPercent}% kinh nghiệm để kích hoạt Cực Hạn Linh Căn 100%!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Stat Bars (HP, MP, EXP) with Low Resource Pulse & Breakthrough Action */}
        <div className="flex-1 w-full max-w-xl xl:min-w-[260px] min-w-0 flex flex-col gap-1.5 justify-center">
          
          {/* Mini HP & MP Bars Row in Expanded Header */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3 w-full">
            {/* HP Bar */}
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center justify-between text-[8px] sm:text-[9.5px] font-serif gap-1">
                <span className="text-rose-400 font-bold flex items-center gap-0.5 sm:gap-1 truncate">
                  <Heart className={`w-2.5 h-2.5 text-rose-400 fill-rose-400 shrink-0 ${hpPercent < 30 ? "animate-bounce text-rose-300" : ""}`} />
                  <span className="truncate">Khí Huyết (HP)</span>
                </span>
                <span className={`font-mono font-bold text-[8px] sm:text-[9.5px] tabular-nums shrink-0 whitespace-nowrap ${hpPercent < 30 ? "text-rose-400 font-black animate-pulse" : "text-slate-300"}`}>
                  {playerStats.hp}/{playerStats.maxHp} ({hpPercent}%)
                </span>
              </div>
              <div className={`relative h-1.5 sm:h-2 bg-slate-950 rounded-full border overflow-hidden transition-all duration-300 ${
                hpPercent < 30 ? "border-rose-500/80 animate-pulse ring-1 ring-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.5)]" : "border-rose-500/30"
              }`}>
                <div
                  className={`h-full bg-gradient-to-r from-rose-700 via-rose-500 to-red-400 rounded-full transition-all duration-300 ${
                    hpPercent < 30 ? "animate-pulse" : ""
                  }`}
                  style={{ width: `${hpPercent}%` }}
                />
              </div>
            </div>

            {/* MP Bar */}
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center justify-between text-[8px] sm:text-[9.5px] font-serif gap-1">
                <span className="text-sky-400 font-bold flex items-center gap-0.5 sm:gap-1 truncate">
                  <Zap className={`w-2.5 h-2.5 text-sky-400 fill-sky-400 shrink-0 ${mpPercent < 30 ? "animate-bounce text-sky-300" : ""}`} />
                  <span className="truncate">Chân Nguyên (MP)</span>
                </span>
                <span className={`font-mono font-bold text-[8px] sm:text-[9.5px] tabular-nums shrink-0 whitespace-nowrap ${mpPercent < 30 ? "text-sky-400 font-black animate-pulse" : "text-slate-300"}`}>
                  {playerStats.mp}/{playerStats.maxMp} ({mpPercent}%)
                </span>
              </div>
              <div className={`relative h-1.5 sm:h-2 bg-slate-950 rounded-full border overflow-hidden transition-all duration-300 ${
                mpPercent < 30 ? "border-sky-500/80 animate-pulse ring-1 ring-sky-500/50 shadow-[0_0_10px_rgba(56,189,248,0.5)]" : "border-sky-500/30"
              }`}>
                <div
                  className={`h-full bg-gradient-to-r from-sky-700 via-sky-500 to-cyan-400 rounded-full transition-all duration-300 ${
                    mpPercent < 30 ? "animate-pulse" : ""
                  }`}
                  style={{ width: `${mpPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* EXP Bar (Linh Khí) with Breakthrough Action & Cultivation Realm Roadmap Hover */}
          <div className="flex flex-col gap-0.5 relative group/realmRoadmap min-w-0">
            <div className="flex items-center justify-between text-[8px] sm:text-[9.5px] font-serif gap-1">
              <button
                onClick={() => setShowRealmRoadmapModal(true)}
                className="text-amber-400 font-bold flex items-center gap-1 hover:text-amber-300 transition cursor-pointer truncate min-w-0"
                title="Xem Lộ Trình Cảnh Giới Tu Tiên"
              >
                <Sparkles className="w-2.5 h-2.5 text-amber-400 shrink-0" />
                <span className="truncate">Linh Khí (EXP)</span>
                <span className="text-[7.5px] sm:text-[8.5px] px-1 py-0.2 bg-amber-500/20 text-amber-300 rounded border border-amber-500/40 shrink-0">
                  Lộ Trình 📜
                </span>
              </button>
              <span className={`font-mono font-bold text-[8px] sm:text-[9.5px] tabular-nums shrink-0 whitespace-nowrap transition-colors ${isExpPulsing ? "text-amber-200 scale-105" : "text-slate-300"}`}>
                {playerStats.exp}/{playerStats.maxExp} ({expPercent}%)
              </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div
                onClick={() => setShowRealmRoadmapModal(true)}
                className={`flex-1 relative h-2 sm:h-2.5 bg-slate-950 rounded-full border border-emerald-500/30 overflow-hidden transition-all duration-300 cursor-pointer ${
                  isExpPulsing ? "animate-glow-exp scale-[1.02]" : ""
                }`}
                title="Nhấp để xem Bảng Chú Giải Lộ Trình Cảnh Giới Tu Tiên"
              >
                <div
                  className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 transition-all duration-500 ease-out rounded-full relative"
                  style={{ width: `${expPercent}%` }}
                >
                  {/* Shine flare overlay on value change */}
                  {isExpPulsing && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shine-sweep pointer-events-none" />
                  )}
                </div>
              </div>

              {/* Breakthrough Trigger Button with Epic Particle Effects */}
              {playerStats.exp >= playerStats.maxExp ? (
                <div className="relative group/breakthroughBtn flex items-center shrink-0">
                  {/* Rotating Celestial Halo Aura */}
                  <div className="absolute -inset-1 rounded bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-500 opacity-85 blur-xs animate-breakthrough-aura pointer-events-none" />

                  {/* Ascending Floating Celestial Sparks Particles */}
                  <div className="absolute inset-0 pointer-events-none overflow-visible">
                    <span className="absolute -top-1 left-1 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#fde047] animate-breakthrough-sparkle" style={{ animationDelay: '0s' }} />
                    <span className="absolute -top-2 left-1/2 w-1 h-1 rounded-full bg-yellow-200 shadow-[0_0_6px_#fef08a] animate-breakthrough-sparkle" style={{ animationDelay: '0.4s' }} />
                    <span className="absolute -top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24] animate-breakthrough-sparkle" style={{ animationDelay: '0.8s' }} />
                    <span className="absolute bottom-0 left-2 w-1 h-1 rounded-full bg-orange-300 shadow-[0_0_6px_#fdba74] animate-breakthrough-sparkle" style={{ animationDelay: '0.2s' }} />
                    <span className="absolute bottom-0 right-2 w-1.5 h-1.5 rounded-full bg-yellow-100 shadow-[0_0_6px_#fef9c3] animate-breakthrough-sparkle" style={{ animationDelay: '0.6s' }} />
                  </div>

                  {/* Button Body */}
                  <button
                    onClick={onOpenBreakthroughModal}
                    className="relative z-10 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 px-2 sm:px-3 py-0.5 rounded text-[9px] sm:text-[10px] font-serif font-black tracking-wider shadow-xl shadow-amber-500/50 cursor-pointer hover:scale-105 active:scale-95 transition animate-breakthrough-btn uppercase flex items-center gap-1 border border-yellow-200"
                    title="⚡ Linh Khí Viên Mãn! Nhấp để Đột Phá cảnh giới"
                  >
                    <Sparkles className="w-3 h-3 text-slate-950" />
                    <span>ĐỘT PHÁ ⚡</span>
                  </button>
                </div>
              ) : (
                <button
                  disabled
                  className="bg-slate-800 text-slate-500 px-2 sm:px-2.5 py-0.5 rounded text-[9px] sm:text-[10px] font-serif border border-slate-700 shrink-0 select-none uppercase opacity-60"
                  title="Tích lũy đầy Linh khí để Đột phá cảnh giới"
                >
                  Độ Kiếp
                </button>
              )}
            </div>

            {/* EXP Bar Hover Tooltip: Cultivation Realm Roadmap Glossary */}
            <div className="absolute left-1/2 -translate-x-1/2 xl:left-0 xl:translate-x-0 top-full mt-2 hidden group-hover/realmRoadmap:block z-50 w-80 md:w-96 max-w-[calc(100vw-1.5rem)] p-3.5 bg-slate-950/98 border border-amber-500/50 rounded-2xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-xl pointer-events-auto text-left animate-fade-in ring-1 ring-amber-500/30">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-amber-500/20">
                <div className="flex items-center gap-1.5">
                  <span className="text-base">🌌</span>
                  <div>
                    <div className="font-serif font-bold text-amber-300 text-xs tracking-wide">
                      LỘ TRÌNH CẢNH GIỚI TU TIÊN
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Cửu Trọng Thiên Đạo • Hệ Thống Đột Phá
                    </div>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowRealmRoadmapModal(true);
                  }}
                  className="px-2 py-0.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 text-[10px] font-serif font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <span>Chi Tiết</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              {/* Current Realm Status Card */}
              <div className="p-2.5 rounded-xl bg-gradient-to-r from-amber-950/60 to-slate-900 border border-amber-500/40 mb-2.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10.5px] font-serif font-bold text-amber-300 flex items-center gap-1">
                    <span>⚡ CẢNH GIỚI HIỆN TẠI:</span>
                    <span className="text-yellow-200 font-extrabold">{getRealmInfo(playerStats.level).fullName}</span>
                  </span>
                  <span className="text-[9.5px] font-mono text-amber-400 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-500/30">
                    Cấp {playerStats.level}
                  </span>
                </div>
                <div className="text-[10.5px] text-slate-300 flex items-center justify-between">
                  <span>Linh Khí: <b className="text-amber-300">{playerStats.exp}</b> / {playerStats.maxExp}</span>
                  <span className="text-emerald-400 font-bold">{expPercent}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mt-1.5 border border-amber-500/30">
                  <div className="bg-gradient-to-r from-amber-500 to-yellow-300 h-full rounded-full" style={{ width: `${expPercent}%` }} />
                </div>
              </div>

              {/* Realms Quick Timeline list */}
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                {CULTIVATION_REALMS.map((realm) => {
                  const isCurrent = playerStats.level >= realm.minLevel && (realm.maxLevel === 0 ? playerStats.level === 0 : playerStats.level <= realm.maxLevel);
                  const isPassed = realm.maxLevel > 0 && playerStats.level > realm.maxLevel;
                  return (
                    <div
                      key={realm.id}
                      className={`p-1.5 rounded-lg border text-[11px] transition-all flex items-start gap-2 ${
                        isCurrent
                          ? "bg-amber-500/15 border-amber-400/80 shadow-[0_0_10px_rgba(251,191,36,0.3)] ring-1 ring-amber-400/40"
                          : isPassed
                          ? "bg-slate-900/60 border-slate-800 text-slate-400 opacity-75"
                          : "bg-slate-950/40 border-slate-900/80 text-slate-500"
                      }`}
                    >
                      <span className="text-sm shrink-0">{realm.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className={`font-serif font-bold ${isCurrent ? "text-amber-300" : isPassed ? "text-slate-300" : "text-slate-500"}`}>
                            {realm.name}
                          </span>
                          <span className="text-[9px] font-mono text-slate-400 shrink-0">
                            {realm.levelRange}
                          </span>
                        </div>
                        <div className="text-[9.5px] text-slate-400 line-clamp-1 mt-0.5">
                          {realm.desc}
                        </div>
                      </div>
                      {isCurrent && (
                        <span className="text-[8.5px] font-serif font-black px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 shrink-0 uppercase tracking-tighter">
                          Hiện Tại
                        </span>
                      )}
                      {isPassed && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Rules & Stat Gain Reminder */}
              <div className="mt-2.5 pt-2 border-t border-amber-500/20 text-[10px] text-amber-200/90 space-y-1">
                <div className="flex items-center gap-1 text-emerald-400 font-bold">
                  <span>✨</span>
                  <span>Điểm Thuộc Tính: Nhận +5 Điểm Phân Phối khi Đột Phá thành công</span>
                </div>
                <div className="flex items-center gap-1 text-slate-400">
                  <span>⚡</span>
                  <span>Tích lũy đầy Linh Khí để kích hoạt Đột Phá Cảnh Giới.</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right: Currencies & Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full xl:w-auto xl:max-w-[380px] 2xl:max-w-[440px] justify-center xl:justify-end min-w-0">
          {/* Gold Counter */}
          <div className="flex items-center gap-1.5 text-xs font-mono text-amber-400 bg-slate-950 py-1.5 px-3 rounded-full border border-slate-800 shadow-inner tabular-nums">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-bold">{playerStats.gold.toLocaleString()}</span>
          </div>

          {/* Daily Login Button */}
          <button
            onClick={onOpenDailyLoginModal}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-serif font-black transition cursor-pointer border ${
              isDailyRewardAvailable
                ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 border-amber-300 shadow shadow-amber-500/30"
                : "bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-300"
            }`}
            title="Điểm danh nhận quà hằng ngày"
          >
            <span>🎁 Điểm Danh</span>
            {isDailyRewardAvailable && (
              <span className="w-2 h-2 bg-rose-600 rounded-full border border-slate-950 shrink-0" />
            )}
          </button>

          {/* Free Talents (Thiên Phú Tự Tại) Header Button */}
          {playerStats.level >= 5 && onOpenFreeTalentsModal && (
            <button
              id="btn-header-free-talents"
              onClick={onOpenFreeTalentsModal}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-serif font-bold border transition cursor-pointer shadow-sm active:scale-95 shrink-0 ${
                hasUnclaimedTalents
                  ? "bg-amber-500/25 border-amber-400 text-amber-200 shadow-amber-500/25"
                  : "bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30 text-amber-300 hover:text-amber-200"
              }`}
              title="Mở hệ thống Thiên Phú Tự Tại - Lựa chọn bị động mốc Lv 5, 10, 15"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Thiên Phú</span>
              {hasUnclaimedTalents && (
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
              )}
            </button>
          )}
          
          {/* Offline Save Backup Button */}
          {onOpenBackupModal && (
            <button
              id="btn-backup-offline"
              onClick={onOpenBackupModal}
              aria-label="Sao lưu & Khôi phục dữ liệu Offline"
              className="p-2 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 hover:text-cyan-200 transition cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center shadow-sm"
              title="Sao Lưu & Khôi Phục Dữ Liệu Offline (.JSON)"
            >
              <HardDrive className="w-4 h-4" />
            </button>
          )}

          {/* Audio Toggle */}
          <button
            id="btn-toggle-sound"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 hover:border-slate-500 text-slate-400 hover:text-slate-200 transition cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
            title={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Ambient Soundscape Indicator Badge */}
          {soundEnabled && soundscape && (
            <div
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/25 text-xs text-emerald-300 shadow-sm backdrop-blur-sm select-none"
              title={`${soundscape.name}: ${soundscape.ambianceName} — ${soundscape.description}`}
            >
              <span className="text-sm">{soundscape.icon}</span>
              <span className="font-serif tracking-tight truncate max-w-[130px] font-medium">{soundscape.name}</span>
            </div>
          )}

          {/* Minimize Header Status Bar */}
          <button
            id="btn-minimize-header"
            onClick={() => {
              setIsMinimized(true);
              localStorage.setItem("header_panel_minimized", "true");
            }}
            aria-label="Thu nhỏ thanh trạng thái"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 hover:border-slate-500 text-amber-400 hover:text-amber-300 transition cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
            title="Thu nhỏ thanh trạng thái (tiết kiệm chiều cao màn hình)"
          >
            <Minimize2 className="w-4 h-4" />
          </button>

          {/* Hide Header Status Bar Permanently */}
          <button
            id="btn-hide-header"
            onClick={() => {
              setIsHidden(true);
              localStorage.setItem("header_panel_hidden", "true");
            }}
            aria-label="Ẩn thanh trạng thái"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 hover:border-slate-500 text-slate-400 hover:text-slate-200 transition cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
            title="Ẩn hoàn toàn thanh trạng thái"
          >
            <EyeOff className="w-4 h-4" />
          </button>

          {/* Reset Progress */}
          <button
            id="btn-reset-game"
            onClick={onResetGame}
            aria-label="Khởi tạo lại tiến trình tu tiên"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 hover:border-slate-500 text-slate-400 hover:text-slate-200 transition cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
            title="Khởi tạo lại tiến trình tu tiên"
          >
            <RotateCcw className="w-4 h-4 text-rose-400" />
          </button>
        </div>

      </div>

      {/* ================= CULTIVATION REALM ROADMAP MODAL ================= */}
      {showRealmRoadmapModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-950 border border-amber-500/50 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-[0_0_50px_rgba(251,191,36,0.25)] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 border-b border-amber-500/30 bg-gradient-to-r from-amber-950/60 via-slate-900 to-purple-950/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">🌌</span>
                <div>
                  <h3 className="font-serif font-black text-amber-300 text-base md:text-lg tracking-wide flex items-center gap-2">
                    <span>BẢNG LỘ TRÌNH CẢNH GIỚI TU TIÊN</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono">
                      Cửu Trọng Thiên Đạo
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Lộ trình đột phá cảnh giới, quy tắc cộng điểm thuộc tính và đặc quyền tu vi
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowRealmRoadmapModal(false)}
                className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Player Status Banner */}
            <div className="p-4 bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-950 border-b border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Current Realm */}
                <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/40 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-xl shrink-0">
                    ⚡
                  </div>
                  <div>
                    <div className="text-[10.5px] text-slate-400 uppercase font-mono">Cảnh Giới Hiện Tại</div>
                    <div className="font-serif font-black text-amber-300 text-sm">
                      {getRealmInfo(playerStats.level).fullName}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">Cấp độ {playerStats.level}</div>
                  </div>
                </div>

                {/* EXP Progress */}
                <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/40 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-xl shrink-0">
                    ✨
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10.5px] text-slate-400 uppercase font-mono flex items-center justify-between">
                      <span>Linh Khí (EXP)</span>
                      <span className="text-emerald-400 font-bold">{expPercent}%</span>
                    </div>
                    <div className="font-mono font-bold text-amber-200 text-xs truncate">
                      {playerStats.exp} / {playerStats.maxExp}
                    </div>
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mt-1 border border-amber-500/30">
                      <div className="bg-gradient-to-r from-amber-500 to-yellow-300 h-full rounded-full" style={{ width: `${expPercent}%` }} />
                    </div>
                  </div>
                </div>

                {/* Breakthrough Pill Status */}
                <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/40 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xl shrink-0">
                    💊
                  </div>
                  <div>
                    <div className="text-[10.5px] text-slate-400 uppercase font-mono">Đan Dược Đột Phá</div>
                    <div className="font-serif font-bold text-emerald-300 text-sm">
                      {breakthroughPillCount ?? 0} Viên
                    </div>
                    <div className="text-[10px] text-emerald-400/80">+25% tỷ lệ khi dùng</div>
                  </div>
                </div>
              </div>

              {/* Core Rule Notification Box */}
              <div className="mt-3 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-300">Quy tắc Cấp độ & Thuộc tính: </span>
                  <span>
                    Điểm thuộc tính và cấp độ <b>chỉ được trao khi Đột Phá Cảnh Giới thành công</b> (+5 Điểm Phân Phối & +1 Điểm Kỹ Năng mỗi lần). EXP tích lũy chỉ dùng để làm đầy thanh Linh Khí mở cổng Đột Phá.
                  </span>
                </div>
              </div>
            </div>

            {/* Scrollable Realms Roadmap Timeline */}
            <div className="p-4 overflow-y-auto max-h-[48vh] space-y-2.5 custom-scrollbar">
              {CULTIVATION_REALMS.map((realm, idx) => {
                const isCurrent = playerStats.level >= realm.minLevel && (realm.maxLevel === 0 ? playerStats.level === 0 : playerStats.level <= realm.maxLevel);
                const isPassed = realm.maxLevel > 0 && playerStats.level > realm.maxLevel;
                const isFuture = !isCurrent && !isPassed;

                return (
                  <div
                    key={realm.id}
                    className={`p-3 rounded-xl border transition-all relative overflow-hidden ${
                      isCurrent
                        ? "bg-gradient-to-r from-amber-950/60 via-slate-900 to-slate-900 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.25)] ring-1 ring-amber-400/50"
                        : isPassed
                        ? "bg-slate-900/50 border-slate-800 opacity-80"
                        : "bg-slate-950/60 border-slate-900 opacity-65"
                    }`}
                  >
                    {/* Background glow for current realm */}
                    {isCurrent && (
                      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
                    )}

                    <div className="flex items-start gap-3 relative z-10">
                      {/* Realm Icon & Order */}
                      <div className="flex flex-col items-center gap-1 shrink-0">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl border ${
                          isCurrent
                            ? "bg-amber-500/25 border-amber-400 ring-2 ring-amber-400/50"
                            : isPassed
                            ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                            : "bg-slate-900 border-slate-800 text-slate-500"
                        }`}>
                          {realm.icon}
                        </div>
                        <span className="text-[9.5px] font-mono text-slate-400 font-bold">
                          #{idx + 1}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                          <div className="flex items-center gap-2">
                            <span className={`font-serif font-black text-sm md:text-base ${
                              isCurrent ? "text-amber-300" : isPassed ? "text-slate-200" : "text-slate-400"
                            }`}>
                              {realm.name}
                            </span>
                            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-400">
                              {realm.levelRange}
                            </span>
                          </div>

                          {/* Status Badge */}
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-[10.5px] font-serif font-black tracking-wider shadow-md animate-pulse uppercase flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-slate-950" />
                              ĐANG TU LUYỆN
                            </span>
                          )}
                          {isPassed && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-[10.5px] font-mono font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              ĐÃ VƯỢT QUA
                            </span>
                          )}
                          {isFuture && (
                            <span className="text-[10px] font-mono text-slate-600 uppercase">
                              CHƯA ĐẠT ĐẾN
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-300 mb-1.5 leading-relaxed">
                          {realm.desc}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="text-amber-400/90 font-bold flex items-center gap-1">
                            <span>🎁 Đặc quyền:</span>
                            <span className="text-slate-300 font-normal">{realm.perks}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <ScrollText className="w-4 h-4 text-amber-400" />
                <span>Kiên trì tu luyện, tích lũy linh khí để phi thăng đắc đạo!</span>
              </div>

              <div className="flex items-center gap-2">
                {playerStats.exp >= playerStats.maxExp ? (
                  <button
                    onClick={() => {
                      setShowRealmRoadmapModal(false);
                      onOpenBreakthroughModal();
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-serif font-black text-xs shadow-xl shadow-amber-500/40 hover:scale-105 active:scale-95 transition cursor-pointer animate-pulse flex items-center gap-1.5 border border-yellow-200"
                  >
                    <Sparkles className="w-4 h-4 text-slate-950 animate-spin" />
                    <span>TIẾN HÀNH ĐỘT PHÁ NGAY ⚡</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setShowRealmRoadmapModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-serif font-bold transition cursor-pointer border border-slate-700"
                  >
                    Đóng Bảng Lộ Trình
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}


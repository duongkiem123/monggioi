import React from "react";
import { Sparkles, Award, Zap, Sword, ShieldAlert, Shield, Lock } from "lucide-react";
import { ElementType, LinhCanConfig, PlayerStats } from "../types";
import { CONG_PHAP_ACTIVE_SKILLS } from "../utils/gameData";
import { getSkillMastery } from "../utils/skillMastery";

interface RadialCooldownOverlayProps {
  cooldownRemaining: number;
  totalCooldown: number;
  colorClass: string;
  strokeColor: string;
}

const RadialCooldownOverlay: React.FC<RadialCooldownOverlayProps> = ({
  cooldownRemaining,
  totalCooldown,
  colorClass,
  strokeColor,
}) => {
  if (cooldownRemaining <= 0) return null;

  const progress = Math.max(0, Math.min(1, cooldownRemaining / (totalCooldown || 1)));
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[1.5px] rounded-xl flex flex-col items-center justify-center z-20 pointer-events-auto cursor-not-allowed select-none animate-fade-in border border-slate-700/40 shadow-inner">
      {/* Radial Timer Animation */}
      <svg className="w-10 h-10 -rotate-90 transform" viewBox="0 0 40 40">
        <circle
          cx="20"
          cy="20"
          r={radius}
          stroke="rgba(255, 255, 255, 0.12)"
          strokeWidth="3"
          fill="none"
        />
        <circle
          cx="20"
          cy="20"
          r={radius}
          stroke={strokeColor}
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          className="transition-all duration-75"
        />
      </svg>

      {/* Lock status with countdown */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <Lock className={`w-3 h-3 ${colorClass} opacity-90 mb-0.5`} />
        <span className={`text-caption font-mono font-black ${colorClass} leading-none drop-shadow tabular-nums`}>
          {cooldownRemaining >= 1 ? Math.ceil(cooldownRemaining) : cooldownRemaining.toFixed(1)}s
        </span>
      </div>
    </div>
  );
};

interface QuickActionSkillBarProps {
  currentLinhCan: LinhCanConfig;
  playerStats: PlayerStats;
  skill1CD: number;
  skill2CD: number;
  skill3CD: number;
  dashCD: number;
  parryCD: number;
  parryActive?: boolean;
  overdriveCharge?: number;
  overdriveSec?: number;
  comboCount?: number;
  pHP: number;
  pMP: number;
  isMeditating: boolean;
  onSkill1: () => void;
  onSkill2: () => void;
  onSkill3: () => void;
  onDash: () => void;
  onParry: () => void;
  onOverdrive?: () => void;
  onComboFinisher?: () => void;
  onAttack: () => void;
}

export const QuickActionSkillBar: React.FC<QuickActionSkillBarProps> = ({
  currentLinhCan,
  playerStats,
  skill1CD,
  skill2CD,
  skill3CD,
  dashCD,
  parryCD,
  parryActive = false,
  overdriveCharge = 0,
  overdriveSec = 0,
  comboCount = 0,
  pHP,
  pMP,
  isMeditating,
  onSkill1,
  onSkill2,
  onSkill3,
  onDash,
  onParry,
  onOverdrive,
  onComboFinisher,
  onAttack,
}) => {
  const isDeadOrMeditating = pHP <= 0 || isMeditating;
  const finisherReady = comboCount >= 10 && !isDeadOrMeditating;

  // Active Skill 1 (Starting elemental skill)
  const skill1 = currentLinhCan.startingSkill;
  const s1Ready = skill1CD <= 0 && !isDeadOrMeditating && pMP >= (skill1?.mpCost || 0);

  // Active Skill 2 (Ultimate elemental skill)
  const skill2 = currentLinhCan.ultimateSkill;
  const s2Unlocked = playerStats.level >= 10;
  const s2Ready = s2Unlocked && skill2CD <= 0 && !isDeadOrMeditating && pMP >= (skill2?.mpCost || 0);

  // Active Skill 3 (Equipped Thần Thông / Martial Arts Active Skill)
  const skill3 = CONG_PHAP_ACTIVE_SKILLS.find((s) => s.id === playerStats.equippedActiveSkillId);
  const mastery3 = skill3 ? getSkillMastery(playerStats, skill3.id) : null;
  const s3Ready = !!skill3 && skill3CD <= 0 && !isDeadOrMeditating && pMP >= (skill3?.mpCost || 0);

  const dashReady = dashCD <= 0 && !isDeadOrMeditating;
  const parryReady = parryCD <= 0 && !isDeadOrMeditating;
  const overdriveReady = overdriveCharge >= 100 && overdriveSec <= 0 && !isDeadOrMeditating;

  // Element styling
  const elementTheme = {
    [ElementType.KIM]: {
      border: "border-amber-400/60",
      glow: "shadow-amber-500/20",
      accent: "text-amber-300",
      badge: "bg-amber-500/20 text-amber-300 border-amber-500/40",
      icon: "🗡️",
    },
    [ElementType.MOC]: {
      border: "border-emerald-400/60",
      glow: "shadow-emerald-500/20",
      accent: "text-emerald-300",
      badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
      icon: "🌱",
    },
    [ElementType.THUY]: {
      border: "border-cyan-400/60",
      glow: "shadow-cyan-500/20",
      accent: "text-cyan-300",
      badge: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
      icon: "❄️",
    },
    [ElementType.HOA]: {
      border: "border-rose-400/60",
      glow: "shadow-rose-500/20",
      accent: "text-rose-300",
      badge: "bg-rose-500/20 text-rose-300 border-rose-500/40",
      icon: "🔥",
    },
    [ElementType.THO]: {
      border: "border-orange-400/60",
      glow: "shadow-orange-500/20",
      accent: "text-orange-300",
      badge: "bg-orange-500/20 text-orange-300 border-orange-500/40",
      icon: "🪨",
    },
  }[currentLinhCan.element] || {
    border: "border-amber-400/60",
    glow: "shadow-amber-500/20",
    accent: "text-amber-300",
    badge: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    icon: "✨",
  };

  return (
    <div
      id="persistent-quick-action-skill-bar"
      className="flex items-center gap-1.5 sm:gap-2 bg-slate-950/75 backdrop-blur-md p-1.5 sm:p-2 rounded-2xl border border-amber-500/30 shadow-2xl z-20 select-none"
    >
      {/* Skill 1: Starting Elemental Skill */}
      <button
        id="quick-action-skill-1"
        data-tutorial-target="combat-skill-1"
        type="button"
        onClick={onSkill1}
        disabled={!s1Ready}
        aria-label={`${skill1?.name || "Chiêu 1"}`}
        title={`${skill1?.name || "Chiêu 1"} (MP: ${skill1?.mpCost || 0}) - Phím K`}
        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl relative flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden border ${
          s1Ready
            ? `${elementTheme.border} bg-slate-900/80 hover:bg-slate-800/90 active:scale-95 shadow-md ${elementTheme.glow}`
            : "border-slate-800/60 bg-slate-950/60 opacity-60 cursor-not-allowed"
        }`}
      >
        <Sparkles className={`w-4 h-4 ${s1Ready ? elementTheme.accent : "text-slate-500"}`} />
        <span className="text-caption sm:text-caption font-mono text-slate-300 font-bold mt-0.5 leading-none truncate max-w-[40px]">
          CHIÊU 1
        </span>

        {/* Hotkey Badge */}
        <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded text-caption font-mono font-black bg-slate-950/80 border border-slate-700/60 text-slate-300 leading-none">
          K
        </span>

        {/* MP Cost Badge */}
        {skill1 && (
          <span className="absolute bottom-0.5 right-0.5 text-caption font-mono text-cyan-300 font-bold leading-none tabular-nums">
            {skill1.mpCost}m
          </span>
        )}

        <RadialCooldownOverlay
          cooldownRemaining={skill1CD}
          totalCooldown={skill1?.cooldown || 5}
          colorClass={elementTheme.accent}
          strokeColor={
            currentLinhCan.element === ElementType.KIM
              ? "#fbbf24"
              : currentLinhCan.element === ElementType.MOC
              ? "#34d399"
              : currentLinhCan.element === ElementType.THUY
              ? "#38bdf8"
              : currentLinhCan.element === ElementType.HOA
              ? "#fb7185"
              : "#fb923c"
          }
        />
      </button>

      {/* Skill 2: Ultimate Skill */}
      <button
        id="quick-action-skill-2"
        type="button"
        onClick={onSkill2}
        disabled={!s2Ready}
        title={`${skill2?.name || "Tuyệt Kỹ"} ${!s2Unlocked ? "(Mở ở Cấp 10)" : `(MP: ${skill2?.mpCost || 0})`} - Phím L`}
        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl relative flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden border ${
          s2Ready
            ? "border-rose-500/70 bg-gradient-to-b from-slate-900/90 to-rose-950/40 hover:from-slate-850 hover:to-rose-900/50 active:scale-95 shadow-md shadow-rose-500/20"
            : "border-slate-800/60 bg-slate-950/60 opacity-60 cursor-not-allowed"
        }`}
      >
        <Award className={`w-4 h-4 ${s2Ready ? "text-rose-400" : "text-slate-500"}`} />
        <span className="text-caption sm:text-caption font-mono text-rose-300 font-bold mt-0.5 leading-none truncate max-w-[40px]">
          TUYỆT KỸ
        </span>

        {/* Hotkey Badge */}
        <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded text-caption font-mono font-black bg-slate-950/80 border border-slate-700/60 text-slate-300 leading-none">
          L
        </span>

        {/* Locked Overlay for Level < 10 */}
        {!s2Unlocked && (
          <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-0.5 text-center">
            <span className="text-caption font-mono text-slate-400 font-bold">CẤP 10</span>
          </div>
        )}

        {s2Unlocked && (
          <RadialCooldownOverlay
            cooldownRemaining={skill2CD}
            totalCooldown={skill2?.cooldown || 15}
            colorClass="text-rose-400"
            strokeColor="#f43f5e"
          />
        )}
      </button>

      {/* Skill 3: Thần Thông Active Skill */}
      <button
        id="quick-action-skill-3"
        type="button"
        onClick={onSkill3}
        disabled={!s3Ready}
        title={
          skill3
            ? `${skill3.name} (MP: ${skill3.mpCost}) - Phím I`
            : "Chưa trang bị Thần Thông (Mở Tàng Kinh Các để lĩnh ngộ)"
        }
        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl relative flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden border ${
          s3Ready
            ? "border-cyan-400/70 bg-gradient-to-b from-slate-900/90 to-cyan-950/40 hover:from-slate-850 hover:to-cyan-900/50 active:scale-95 shadow-md shadow-cyan-500/20"
            : "border-slate-800/60 bg-slate-950/60 opacity-60 cursor-not-allowed"
        }`}
      >
        {skill3 ? (
          <>
            <span className="text-base leading-none drop-shadow">{skill3.icon}</span>
            <span className="text-caption sm:text-caption font-mono text-cyan-300 font-bold mt-0.5 leading-none truncate max-w-[40px]">
              THẦN THÔNG
            </span>

            {mastery3 && (
              <span className="absolute -top-1 -right-1 bg-amber-400 text-slate-950 font-black text-caption sm:text-caption px-1 rounded-full border border-slate-950 shadow z-10 tabular-nums">
                Lv.{mastery3.level}
              </span>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-500">
            <ShieldAlert className="w-3.5 h-3.5 mb-0.5 opacity-60" />
            <span className="text-caption font-mono uppercase">Trống</span>
          </div>
        )}

        {/* Hotkey Badge */}
        <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded text-caption font-mono font-black bg-slate-950/80 border border-slate-700/60 text-slate-300 leading-none">
          I
        </span>

        {skill3 && (
          <RadialCooldownOverlay
            cooldownRemaining={skill3CD}
            totalCooldown={skill3.cooldown || 12}
            colorClass="text-cyan-300"
            strokeColor="#06b6d4"
          />
        )}
      </button>

      {/* Guard / Perfect Parry (Đỡ Đòn & Phản Kích) */}
      <button
        id="quick-action-parry"
        type="button"
        onClick={onParry}
        disabled={!parryReady}
        title="Hộ Thể & Phản Kích (Canh chuẩn 0.45s đầu để Phản Đòn Chí Mạng + Choáng!) - Phím F"
        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl relative flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden border ${
          parryActive
            ? "border-amber-300 bg-amber-900/60 shadow-lg shadow-amber-400/35"
            : parryReady
            ? "border-amber-500/60 bg-slate-900/85 hover:bg-slate-800 active:scale-95 shadow-md shadow-amber-500/15"
            : "border-slate-800/60 bg-slate-950/60 opacity-55 cursor-not-allowed"
        }`}
      >
        <Shield className={`w-4 h-4 ${parryActive ? "text-amber-200" : parryReady ? "text-amber-300" : "text-slate-500"}`} />
        <span className="text-caption sm:text-caption font-mono text-amber-200 font-bold mt-0.5 leading-none">
          PHẢN ĐÒN
        </span>
        <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded text-caption font-mono font-black bg-slate-950/80 border border-slate-700/60 text-amber-300 leading-none">
          F
        </span>

        <RadialCooldownOverlay
          cooldownRemaining={parryCD}
          totalCooldown={4.5}
          colorClass="text-amber-300"
          strokeColor="#fbbf24"
        />
      </button>

      {/* Elemental Overdrive (Chân Nguyên Bạo Phát - Phím R) */}
      {onOverdrive && (
        <button
          id="quick-action-overdrive"
          type="button"
          onClick={onOverdrive}
          disabled={!overdriveReady}
          title={
            overdriveSec > 0
              ? `Chân Nguyên Bạo Phát đang kích hoạt (${overdriveSec}s): +25% Công, +20% Bạo Kích, Hồi Chiêu nhanh 1.45x`
              : overdriveReady
              ? "Chân Nguyên Bạo Phát (Nổ sát thương 250% + Buff 8s) - Phím R"
              : `Chân Nguyên Ngũ Hành: ${Math.floor(overdriveCharge)}/100% (Đánh quái để nạp)`
          }
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl relative flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden border ${
            overdriveSec > 0
              ? "border-amber-300 bg-gradient-to-b from-amber-900/70 to-rose-950/60 shadow-lg shadow-amber-400/35"
              : overdriveReady
              ? `${elementTheme.border} bg-gradient-to-b from-slate-900 to-amber-950/50 hover:brightness-110 active:scale-95 shadow-lg ${elementTheme.glow}`
              : "border-slate-800/70 bg-slate-950/70 opacity-75 cursor-not-allowed"
          }`}
        >
          <span className="text-sm leading-none">{elementTheme.icon}</span>
          <span className="text-caption sm:text-caption font-mono text-amber-200 font-bold mt-0.5 leading-none tabular-nums">
            {overdriveSec > 0 ? `${overdriveSec}s` : overdriveReady ? "BẠO PHÁT" : `${Math.floor(overdriveCharge)}%`}
          </span>
          <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded text-caption font-mono font-black bg-slate-950/80 border border-slate-700/60 text-amber-300 leading-none">
            R
          </span>
          {overdriveSec <= 0 && overdriveCharge < 100 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-900">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-150"
                style={{ width: `${Math.min(100, Math.max(0, overdriveCharge))}%` }}
              />
            </div>
          )}
        </button>
      )}

      {/* Combo Finisher (Tuyệt Kỹ Liên Trảm - Phím X) */}
      {onComboFinisher && (
        <button
          id="quick-action-combo-finisher"
          type="button"
          onClick={onComboFinisher}
          disabled={!finisherReady}
          title={
            finisherReady
              ? `Tuyệt Kỹ Liên Trảm (Tiêu hao 10 Liên Kích -> Nổ 320%+ AoE & Phá 45% Giáp!) - Phím X`
              : `Liên Trảm: Tích đủ 10 Liên Kích để kích hoạt (${comboCount}/10) - Phím X`
          }
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl relative flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden border ${
            finisherReady
              ? "border-purple-300 bg-gradient-to-b from-purple-900/80 to-rose-950/70 hover:brightness-110 active:scale-95 shadow-lg shadow-purple-500/30"
              : "border-slate-800/70 bg-slate-950/70 opacity-70 cursor-not-allowed"
          }`}
        >
          <span className="text-sm leading-none">⚔️</span>
          <span className="text-caption sm:text-caption font-mono text-purple-200 font-bold mt-0.5 leading-none tabular-nums">
            {finisherReady ? "LIÊN TRẢM" : `${comboCount}/10`}
          </span>
          <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded text-caption font-mono font-black bg-slate-950/80 border border-slate-700/60 text-purple-300 leading-none">
            X
          </span>
          {!finisherReady && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-900">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-rose-400 transition-all duration-150"
                style={{ width: `${Math.min(100, (comboCount / 10) * 100)}%` }}
              />
            </div>
          )}
        </button>
      )}

      {/* Dash / Lướt */}
      <button
        id="quick-action-dash"
        type="button"
        onClick={onDash}
        disabled={!dashReady}
        aria-label="Lướt nhanh"
        title="Lướt Nhanh / Thân Pháp (Hồi 2s) - Phím Space"
        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl relative flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden border ${
          dashReady
            ? "border-slate-600 bg-slate-900/80 hover:bg-slate-800 active:scale-95 shadow-md"
            : "border-slate-800/60 bg-slate-950/60 opacity-50 cursor-not-allowed"
        }`}
      >
        <Zap className="w-3.5 h-3.5 text-slate-300" />
        <span className="text-caption sm:text-caption font-mono text-slate-400 font-bold mt-0.5 leading-none">
          LƯỚT
        </span>
        <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded text-caption font-mono font-black bg-slate-950/80 border border-slate-700/60 text-slate-400 leading-none">
          ␣
        </span>

        <RadialCooldownOverlay
          cooldownRemaining={dashCD}
          totalCooldown={2}
          colorClass="text-slate-200"
          strokeColor="#94a3b8"
        />
      </button>

      {/* Main Attack Trigger (Sword) */}
      <button
        id="quick-action-attack"
        data-tutorial-target="combat-attack"
        type="button"
        onClick={onAttack}
        disabled={isDeadOrMeditating}
        aria-label="Đánh thường"
        title="Đòn Đánh Thường - Phím J"
        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl relative flex flex-col items-center justify-center font-bold transition-all cursor-pointer border-2 ${
          !isDeadOrMeditating
            ? "border-amber-400 bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-slate-950 hover:from-amber-300 hover:to-amber-500 active:scale-95 shadow-xl shadow-amber-500/25"
            : "border-slate-800 bg-slate-950/60 text-slate-600 opacity-50 cursor-not-allowed"
        }`}
      >
        <Sword className="w-5 h-5 sm:w-6 sm:h-6" />
        <span className="text-caption sm:text-caption font-mono font-black uppercase tracking-wider leading-none mt-0.5">
          CHÉM
        </span>
        <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded text-caption font-mono font-black bg-slate-950/80 border border-slate-900 text-amber-300 leading-none">
          J
        </span>
      </button>
    </div>
  );
};

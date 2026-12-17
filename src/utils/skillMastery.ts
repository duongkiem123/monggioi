import { PlayerStats, SkillMasteryData } from "../types";

export const MAX_SKILL_MASTERY_LEVEL = 20;
export const XP_PER_SKILL_USE = 10;

/**
 * Calculates XP needed to reach next level from current level.
 * Level 1 -> Level 2: 30 XP (3 casts)
 * Level 2 -> Level 3: 50 XP (5 casts)
 * Level 3 -> Level 4: 70 XP (7 casts)
 * ...
 */
export function getRequiredSkillMasteryXp(level: number): number {
  if (level >= MAX_SKILL_MASTERY_LEVEL) return 0;
  return 30 + (level - 1) * 20;
}

/**
 * Gets current skill mastery data for a given skillId from playerStats.
 * Defaults to level 1, xp 0 if not present.
 */
export function getSkillMastery(playerStats: PlayerStats, skillId: string): SkillMasteryData {
  if (playerStats.skillMastery && playerStats.skillMastery[skillId]) {
    return playerStats.skillMastery[skillId];
  }
  return { level: 1, xp: 0 };
}

/**
 * Calculates effective damage multiplier for an active skill based on its mastery level.
 * Base multiplier increases by 1% per level.
 * Level 1: baseMultiplier * 1.01 (or +1% bonus)
 * Level 5: baseMultiplier * 1.05 (+5% bonus)
 * Level 20: baseMultiplier * 1.20 (+20% bonus)
 */
export function getEffectiveDamageMultiplier(baseMultiplier: number, level: number): number {
  const bonusMultiplier = level * 0.01;
  return baseMultiplier * (1 + bonusMultiplier);
}

/**
 * Grants XP to a skill and returns updated playerStats with level-up state.
 */
export function addSkillMasteryXp(
  playerStats: PlayerStats,
  skillId: string,
  xpGained: number = XP_PER_SKILL_USE
): { updatedStats: PlayerStats; leveledUp: boolean; newLevel: number; skillId: string } {
  const currentMastery = getSkillMastery(playerStats, skillId);
  let { level, xp } = currentMastery;

  if (level >= MAX_SKILL_MASTERY_LEVEL) {
    return { updatedStats: playerStats, leveledUp: false, newLevel: level, skillId };
  }

  xp += xpGained;
  let leveledUp = false;
  let reqXp = getRequiredSkillMasteryXp(level);

  while (level < MAX_SKILL_MASTERY_LEVEL && xp >= reqXp) {
    xp -= reqXp;
    level += 1;
    leveledUp = true;
    reqXp = getRequiredSkillMasteryXp(level);
  }

  if (level >= MAX_SKILL_MASTERY_LEVEL) {
    xp = 0;
  }

  const newSkillMastery = {
    ...(playerStats.skillMastery || {}),
    [skillId]: { level, xp },
  };

  return {
    updatedStats: {
      ...playerStats,
      skillMastery: newSkillMastery,
    },
    leveledUp,
    newLevel: level,
    skillId,
  };
}

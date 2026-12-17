/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  combatSyncManager,
  CombatStats,
  DungeonDifficulty,
  DifficultyConfig,
  DIFFICULTY_CONFIGS,
} from "../utils/CombatSyncManager";

interface CombatContextType {
  combatStats: CombatStats;
  activeDifficultyConfig: DifficultyConfig;
  setDifficulty: (difficulty: DungeonDifficulty) => void;
  recordDamage: (damage: number, source: string, targetName: string) => void;
  recordKill: (
    enemyName: string,
    isBoss?: boolean,
    source?: string,
    difficulty?: DungeonDifficulty
  ) => void;
  recordDungeonClear: (
    dungeonName: string,
    difficulty: DungeonDifficulty,
    rewardGold: number,
    rewardExp: number
  ) => void;
  setLocation: (location: string) => void;
}

const CombatContext = createContext<CombatContextType | null>(null);

export const CombatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [combatStats, setCombatStats] = useState<CombatStats>(combatSyncManager.getStats());

  useEffect(() => {
    const unsub = combatSyncManager.subscribe((newStats) => {
      setCombatStats(newStats);
    });
    return unsub;
  }, []);

  const activeDifficultyConfig =
    DIFFICULTY_CONFIGS[combatStats.selectedDifficulty] || DIFFICULTY_CONFIGS.NORMAL;

  const value: CombatContextType = {
    combatStats,
    activeDifficultyConfig,
    setDifficulty: (diff) => combatSyncManager.setDifficulty(diff),
    recordDamage: (dmg, src, target) => combatSyncManager.recordDamage(dmg, src, target),
    recordKill: (name, isBoss, src, diff) => combatSyncManager.recordKill(name, isBoss, src, diff),
    recordDungeonClear: (dungeon, diff, gold, exp) =>
      combatSyncManager.recordDungeonClear(dungeon, diff, gold, exp),
    setLocation: (loc) => combatSyncManager.setLocation(loc),
  };

  return <CombatContext.Provider value={value}>{children}</CombatContext.Provider>;
};

export const useCombatSync = (): CombatContextType => {
  const ctx = useContext(CombatContext);
  if (!ctx) {
    // Fallback if accessed outside provider
    const stats = combatSyncManager.getStats();
    return {
      combatStats: stats,
      activeDifficultyConfig: DIFFICULTY_CONFIGS[stats.selectedDifficulty],
      setDifficulty: (diff) => combatSyncManager.setDifficulty(diff),
      recordDamage: (dmg, src, target) => combatSyncManager.recordDamage(dmg, src, target),
      recordKill: (name, isBoss, src, diff) => combatSyncManager.recordKill(name, isBoss, src, diff),
      recordDungeonClear: (dungeon, diff, gold, exp) =>
        combatSyncManager.recordDungeonClear(dungeon, diff, gold, exp),
      setLocation: (loc) => combatSyncManager.setLocation(loc),
    };
  }
  return ctx;
};

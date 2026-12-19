/**
 * Random Encounter System (Sự Kiện Kỳ Ngộ Ngẫu Nhiên & Chuỗi Kỳ Ngộ)
 */
import encountersData from "../data/encounters.json";
import { SectName } from "../types";

export interface EncounterChoiceRequirements {
  minLevel?: number;
  gold?: number;
  stones?: number;
  herbs?: number;
  hpPills?: number;
  minDaoTam?: number;
  maxDaoTam?: number;
  sect?: SectName;
}

export interface EncounterChoiceEffects {
  daoTamDelta?: number;
  setFlags?: string[];
  restoreHpPercent?: number;
  restoreMpPercent?: number;
  shopDiscountPct?: number;
}

export interface EncounterChoice {
  id: string;
  text: string;
  reqText?: string;
  requires?: EncounterChoiceRequirements;
  consume?: {
    gold?: number;
    stones?: number;
    herbs?: number;
    hpPills?: number;
  };
  outcomeText: string;
  rewards?: {
    gold?: number;
    exp?: number;
    stones?: number;
    herbs?: number;
    hpPills?: number;
    companionId?: string;
    librarySecretId?: string;
  };
  penalty?: {
    hpPercentLoss?: number;
    goldLoss?: number;
  };
  effects?: EncounterChoiceEffects;
}

export interface EncounterEvent {
  id: string;
  title: string;
  icon: string;
  description: string;
  locationName: string;
  requires?: {
    minLevel?: number;
  };
  requiresFlags?: string[];
  excludesFlags?: string[];
  choices: EncounterChoice[];
}

export interface EncounterRequirementContext {
  level: number;
  gold: number;
  stones: number;
  herbs: number;
  hpPills: number;
  daoTam: number;
  storyFlags?: Record<string, boolean>;
  sect?: SectName;
}

export const ENCOUNTER_POOL: EncounterEvent[] = encountersData.encounters as EncounterEvent[];

export function checkChoiceRequirements(
  choice: EncounterChoice,
  ctx: EncounterRequirementContext
): { allowed: boolean; reason?: string } {
  const req = choice.requires;
  if (!req) return { allowed: true };

  if (req.minLevel !== undefined && ctx.level < req.minLevel) {
    return { allowed: false, reason: `Cần đạt Cấp ${req.minLevel} (hiện tại Cấp ${ctx.level})` };
  }
  if (req.gold !== undefined && ctx.gold < req.gold) {
    return { allowed: false, reason: `Không đủ Vàng (cần ${req.gold}, hiện có ${ctx.gold})` };
  }
  if (req.stones !== undefined && ctx.stones < req.stones) {
    return { allowed: false, reason: `Không đủ Đá Cường Hóa (cần ${req.stones}, hiện có ${ctx.stones})` };
  }
  if (req.herbs !== undefined && ctx.herbs < req.herbs) {
    return { allowed: false, reason: `Không đủ Linh Thảo (cần ${req.herbs}, hiện có ${ctx.herbs})` };
  }
  if (req.hpPills !== undefined && ctx.hpPills < req.hpPills) {
    return { allowed: false, reason: `Không đủ Hồi Huyết Đan (cần ${req.hpPills}, hiện có ${ctx.hpPills})` };
  }
  if (req.minDaoTam !== undefined && ctx.daoTam < req.minDaoTam) {
    return { allowed: false, reason: `Cần Đạo Tâm tối thiểu ${req.minDaoTam} (hiện tại ${ctx.daoTam})` };
  }
  if (req.maxDaoTam !== undefined && ctx.daoTam > req.maxDaoTam) {
    return { allowed: false, reason: `Yêu cầu Đạo Tâm ≤ ${req.maxDaoTam} (hiện tại ${ctx.daoTam})` };
  }
  if (req.sect !== undefined && ctx.sect !== req.sect) {
    return { allowed: false, reason: `Chỉ dành cho đệ tử ${req.sect}` };
  }
  return { allowed: true };
}

export class EncounterManager {
  private static instance: EncounterManager;

  public static getInstance(): EncounterManager {
    if (!EncounterManager.instance) {
      EncounterManager.instance = new EncounterManager();
    }
    return EncounterManager.instance;
  }

  public getEligibleEncounters(level: number = 1, storyFlags: Record<string, boolean> = {}): EncounterEvent[] {
    return ENCOUNTER_POOL.filter((enc) => {
      if (enc.requires?.minLevel !== undefined && level < enc.requires.minLevel) {
        return false;
      }
      if (enc.requiresFlags && !enc.requiresFlags.every((f) => Boolean(storyFlags[f]))) {
        return false;
      }
      if (enc.excludesFlags && enc.excludesFlags.some((f) => Boolean(storyFlags[f]))) {
        return false;
      }
      return true;
    });
  }

  public getRandomEncounter(level: number = 1, storyFlags: Record<string, boolean> = {}): EncounterEvent {
    const eligible = this.getEligibleEncounters(level, storyFlags);
    if (eligible.length === 0) {
      return ENCOUNTER_POOL[0];
    }
    // Give multi-step follow-up chains (those with requiresFlags) slightly higher priority
    const chainFollowups = eligible.filter((e) => e.requiresFlags && e.requiresFlags.length > 0);
    if (chainFollowups.length > 0 && Math.random() < 0.45) {
      return chainFollowups[Math.floor(Math.random() * chainFollowups.length)];
    }
    return eligible[Math.floor(Math.random() * eligible.length)];
  }
}

export const encounterManager = EncounterManager.getInstance();

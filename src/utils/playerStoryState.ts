import { Rarity } from "../types";

export interface AutoLootFilterConfig {
  enabled: boolean;
  minRarity: Rarity;
  autoSalvageBelowMin: boolean;
}

export interface PlayerStoryStateData {
  daoTam: number; // -100 (Ma Đạo) .. 0 (Tự Tại) .. +100 (Chính Đạo)
  storyFlags: Record<string, boolean>;
  completedStoryNodes: string[];
  activeStoryNodeId: string;
  seenReactions: string[];
  seenBossDialogues: string[];
  bossSetPity: Record<string, number>;
  bossTokens: number;
  autoLootFilter: AutoLootFilterConfig;
  shopDiscountPct: number;
  unlockedSectNodes: string[];
  claimedCompanionQuests: string[];
}

const STORAGE_KEY = "tutien_story_progress_v1";

const DEFAULT_STORY_STATE: PlayerStoryStateData = {
  daoTam: 0,
  storyFlags: {},
  completedStoryNodes: [],
  activeStoryNodeId: "ch1_n1",
  seenReactions: [],
  seenBossDialogues: [],
  bossSetPity: {},
  bossTokens: 0,
  autoLootFilter: {
    enabled: false,
    minRarity: Rarity.TOT,
    autoSalvageBelowMin: false,
  },
  shopDiscountPct: 0,
  unlockedSectNodes: [],
  claimedCompanionQuests: [],
};

export interface DaoTamAlignmentInfo {
  label: "Ma Đạo" | "Tự Tại" | "Chính Đạo";
  badgeColor: string;
  atkBonusPct: number;
  defBonusPct: number;
  critBonusPct: number;
  desc: string;
}

export function getDaoTamAlignment(daoTam: number): DaoTamAlignmentInfo {
  if (daoTam >= 25) {
    return {
      label: "Chính Đạo",
      badgeColor: "text-emerald-300 border-emerald-500/40 bg-emerald-500/15",
      atkBonusPct: 2,
      defBonusPct: 8,
      critBonusPct: 2,
      desc: "Tâm chính khí túc: +8% DEF, +2% ATK, +2% Bạo Kích",
    };
  }
  if (daoTam <= -25) {
    return {
      label: "Ma Đạo",
      badgeColor: "text-rose-300 border-rose-500/40 bg-rose-500/15",
      atkBonusPct: 8,
      defBonusPct: 0,
      critBonusPct: 5,
      desc: "Sát ý tung hoành: +8% ATK, +5% Bạo Kích",
    };
  }
  return {
    label: "Tự Tại",
    badgeColor: "text-cyan-300 border-cyan-500/40 bg-cyan-500/15",
    atkBonusPct: 4,
    defBonusPct: 4,
    critBonusPct: 3,
    desc: "Tiêu dao cân bằng: +4% ATK, +4% DEF, +3% Bạo Kích",
  };
}

class PlayerStoryStateManager {
  private static instance: PlayerStoryStateManager;
  private state: PlayerStoryStateData;
  private listeners: Set<() => void> = new Set();

  private constructor() {
    this.state = this.load();
  }

  public static getInstance(): PlayerStoryStateManager {
    if (!PlayerStoryStateManager.instance) {
      PlayerStoryStateManager.instance = new PlayerStoryStateManager();
    }
    return PlayerStoryStateManager.instance;
  }

  private load(): PlayerStoryStateData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STORY_STATE };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_STORY_STATE,
        ...parsed,
        daoTam: Math.max(-100, Math.min(100, Number(parsed.daoTam) || 0)),
        storyFlags: typeof parsed.storyFlags === "object" && parsed.storyFlags ? parsed.storyFlags : {},
        completedStoryNodes: Array.isArray(parsed.completedStoryNodes) ? parsed.completedStoryNodes : [],
        activeStoryNodeId: typeof parsed.activeStoryNodeId === "string" ? parsed.activeStoryNodeId : "ch1_n1",
        seenReactions: Array.isArray(parsed.seenReactions) ? parsed.seenReactions : [],
        seenBossDialogues: Array.isArray(parsed.seenBossDialogues) ? parsed.seenBossDialogues : [],
        bossSetPity: typeof parsed.bossSetPity === "object" && parsed.bossSetPity ? parsed.bossSetPity : {},
        bossTokens: Math.max(0, Number(parsed.bossTokens) || 0),
        autoLootFilter: {
          ...DEFAULT_STORY_STATE.autoLootFilter,
          ...(parsed.autoLootFilter || {}),
        },
        shopDiscountPct: Math.max(0, Math.min(40, Number(parsed.shopDiscountPct) || 0)),
        unlockedSectNodes: Array.isArray(parsed.unlockedSectNodes) ? parsed.unlockedSectNodes : [],
        claimedCompanionQuests: Array.isArray(parsed.claimedCompanionQuests) ? parsed.claimedCompanionQuests : [],
      };
    } catch {
      return { ...DEFAULT_STORY_STATE };
    }
  }

  private save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {}
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): PlayerStoryStateData {
    return this.state;
  }

  public replaceState(next: Partial<PlayerStoryStateData>) {
    this.state = {
      ...DEFAULT_STORY_STATE,
      ...next,
      daoTam: Math.max(-100, Math.min(100, Number(next.daoTam ?? this.state.daoTam) || 0)),
    };
    this.save();
  }

  public reset() {
    this.state = { ...DEFAULT_STORY_STATE, storyFlags: {}, bossSetPity: {}, autoLootFilter: { ...DEFAULT_STORY_STATE.autoLootFilter } };
    this.save();
  }

  public addDaoTam(delta: number): number {
    if (!delta) return this.state.daoTam;
    this.state = {
      ...this.state,
      daoTam: Math.max(-100, Math.min(100, this.state.daoTam + delta)),
    };
    this.save();
    return this.state.daoTam;
  }

  public setFlag(flag: string, value: boolean = true) {
    this.state = {
      ...this.state,
      storyFlags: { ...this.state.storyFlags, [flag]: value },
    };
    this.save();
  }

  public setFlags(flags: string[]) {
    if (!flags || flags.length === 0) return;
    const nextFlags = { ...this.state.storyFlags };
    flags.forEach((f) => {
      nextFlags[f] = true;
    });
    this.state = { ...this.state, storyFlags: nextFlags };
    this.save();
  }

  public hasFlag(flag: string): boolean {
    return Boolean(this.state.storyFlags[flag]);
  }

  public completeStoryNode(nodeId: string, nextNodeId: string | null) {
    const completed = this.state.completedStoryNodes.includes(nodeId)
      ? this.state.completedStoryNodes
      : [...this.state.completedStoryNodes, nodeId];
    this.state = {
      ...this.state,
      completedStoryNodes: completed,
      activeStoryNodeId: nextNodeId || "COMPLETED",
    };
    this.save();
  }

  public markReactionSeen(reactionKey: string): boolean {
    if (this.state.seenReactions.includes(reactionKey)) return false;
    this.state = {
      ...this.state,
      seenReactions: [...this.state.seenReactions, reactionKey],
    };
    this.save();
    return true;
  }

  public markBossDialogueSeen(bossId: string): boolean {
    if (this.state.seenBossDialogues.includes(bossId)) return false;
    this.state = {
      ...this.state,
      seenBossDialogues: [...this.state.seenBossDialogues, bossId],
    };
    this.save();
    return true;
  }

  public getBossPityCount(bossId: string): number {
    return this.state.bossSetPity[bossId] || 0;
  }

  public incrementBossPity(bossId: string): number {
    const nextCount = (this.state.bossSetPity[bossId] || 0) + 1;
    this.state = {
      ...this.state,
      bossSetPity: { ...this.state.bossSetPity, [bossId]: nextCount },
    };
    this.save();
    return nextCount;
  }

  public resetBossPity(bossId: string) {
    this.state = {
      ...this.state,
      bossSetPity: { ...this.state.bossSetPity, [bossId]: 0 },
    };
    this.save();
  }

  public addBossTokens(amount: number) {
    if (amount <= 0) return;
    this.state = {
      ...this.state,
      bossTokens: this.state.bossTokens + amount,
    };
    this.save();
  }

  public spendBossTokens(amount: number): boolean {
    if (amount <= 0 || this.state.bossTokens < amount) return false;
    this.state = {
      ...this.state,
      bossTokens: this.state.bossTokens - amount,
    };
    this.save();
    return true;
  }

  public setAutoLootFilter(filter: AutoLootFilterConfig) {
    this.state = {
      ...this.state,
      autoLootFilter: { ...filter },
    };
    this.save();
  }

  public grantShopDiscount(pct: number) {
    const nextPct = Math.max(this.state.shopDiscountPct, Math.min(35, pct));
    if (nextPct === this.state.shopDiscountPct) return;
    this.state = { ...this.state, shopDiscountPct: nextPct };
    this.save();
  }

  public unlockSectNode(nodeId: string) {
    if (this.state.unlockedSectNodes.includes(nodeId)) return;
    this.state = {
      ...this.state,
      unlockedSectNodes: [...this.state.unlockedSectNodes, nodeId],
    };
    this.save();
  }

  public claimCompanionQuest(companionId: string) {
    if (this.state.claimedCompanionQuests.includes(companionId)) return;
    this.state = {
      ...this.state,
      claimedCompanionQuests: [...this.state.claimedCompanionQuests, companionId],
    };
    this.save();
  }
}

export const playerStoryState = PlayerStoryStateManager.getInstance();

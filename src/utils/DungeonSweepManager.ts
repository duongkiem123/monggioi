/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Item, Rarity } from "../types";
import { createRandomItem } from "./gameData";
import { dungeonManager, DungeonInfo } from "./DungeonManager";

export interface SweepRoundResult {
  round: number;
  exp: number;
  gold: number;
  stones: number;
  herbs: number;
  equipment?: Item;
  specialDrop?: string;
}

export interface SweepExecutionResult {
  dungeonName: string;
  bossName: string;
  roundsCount: number;
  totalExp: number;
  totalGold: number;
  totalStones: number;
  totalHerbs: number;
  equipments: Item[];
  specialDrops: string[];
  rounds: SweepRoundResult[];
}

const STORAGE_KEY = "tutien_sweep_system_v1";
const MAX_SWEEP_TOKENS = 12;
const RECHARGE_INTERVAL_MS = 20 * 60 * 1000; // 20 minutes per token

interface SavedSweepState {
  tokens: number;
  lastRechargeTimestamp: number;
  clearedDungeonIds: string[];
}

export class DungeonSweepManager {
  private static instance: DungeonSweepManager;
  private tokens: number = 10;
  private lastRechargeTimestamp: number = Date.now();
  private clearedDungeonIds: Set<string> = new Set([
    "dungeon_day_1_0",
    "dungeon_day_1_1" // Default allow sweeping early stages
  ]);
  private listeners: Array<() => void> = [];

  private constructor() {
    this.loadState();
    this.processOfflineRecharge();
  }

  public static getInstance(): DungeonSweepManager {
    if (!DungeonSweepManager.instance) {
      DungeonSweepManager.instance = new DungeonSweepManager();
    }
    return DungeonSweepManager.instance;
  }

  private loadState(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: SavedSweepState = JSON.parse(raw);
        this.tokens = typeof parsed.tokens === "number" ? parsed.tokens : 10;
        this.lastRechargeTimestamp = parsed.lastRechargeTimestamp || Date.now();
        if (Array.isArray(parsed.clearedDungeonIds)) {
          this.clearedDungeonIds = new Set(parsed.clearedDungeonIds);
        }
      }
    } catch (e) {
      console.warn("Failed to load sweep state:", e);
    }
  }

  private saveState(): void {
    try {
      const data: SavedSweepState = {
        tokens: this.tokens,
        lastRechargeTimestamp: this.lastRechargeTimestamp,
        clearedDungeonIds: Array.from(this.clearedDungeonIds)
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      this.notifyListeners();
    } catch (e) {
      console.warn("Failed to save sweep state:", e);
    }
  }

  public processOfflineRecharge(): void {
    const now = Date.now();
    if (this.tokens >= MAX_SWEEP_TOKENS) {
      this.lastRechargeTimestamp = now;
      return;
    }

    const elapsed = now - this.lastRechargeTimestamp;
    const tokensToAdd = Math.floor(elapsed / RECHARGE_INTERVAL_MS);

    if (tokensToAdd > 0) {
      const newTokens = Math.min(MAX_SWEEP_TOKENS, this.tokens + tokensToAdd);
      this.tokens = newTokens;
      // Remainder timestamp
      this.lastRechargeTimestamp = now - (elapsed % RECHARGE_INTERVAL_MS);
      this.saveState();
    }
  }

  public getTokens(): number {
    this.processOfflineRecharge();
    return this.tokens;
  }

  public getTimeUntilNextTokenMs(): number {
    if (this.tokens >= MAX_SWEEP_TOKENS) return 0;
    const now = Date.now();
    const elapsed = now - this.lastRechargeTimestamp;
    return Math.max(0, RECHARGE_INTERVAL_MS - (elapsed % RECHARGE_INTERVAL_MS));
  }

  public markDungeonCleared(dungeonId: string): void {
    this.clearedDungeonIds.add(dungeonId);
    this.saveState();
  }

  public isDungeonCleared(dungeonId: string): boolean {
    return this.clearedDungeonIds.has(dungeonId);
  }

  public buyTokensWithGold(goldCount: number): { success: boolean; cost: number; message: string } {
    const cost = 250;
    if (goldCount < cost) {
      return { success: false, cost: 0, message: `Không đủ Vàng! Cần ${cost} Vàng để mua thêm 5 Lệnh Bài Càn Quét.` };
    }
    this.tokens = Math.min(MAX_SWEEP_TOKENS + 5, this.tokens + 5);
    this.saveState();
    return {
      success: true,
      cost,
      message: `Mua thành công 5 Lệnh Bài Càn Quét! Hiện có ${this.tokens} Lệnh Bài.`
    };
  }

  public consumeSweepTokens(amount: number): boolean {
    this.processOfflineRecharge();
    if (this.tokens < amount) return false;
    this.tokens -= amount;
    this.saveState();
    return true;
  }

  public canSweep(dungeon: DungeonInfo, playerLevel: number, count: number): { can: boolean; reason?: string } {
    this.processOfflineRecharge();
    if (this.tokens < count) {
      return { can: false, reason: `Không đủ Lệnh Bài Càn Quét! Cần ${count} lệnh bài (hiện có ${this.tokens}).` };
    }
    if (playerLevel < dungeon.levelReq) {
      return { can: false, reason: `Cảnh giới chưa đủ! Cần đạt Cấp ${dungeon.levelReq} để càn quét bí cảnh này.` };
    }
    return { can: true };
  }

  public executeSweep(dungeon: DungeonInfo, count: number): SweepExecutionResult {
    this.tokens = Math.max(0, this.tokens - count);
    this.saveState();

    const rounds: SweepRoundResult[] = [];
    let totalExp = 0;
    let totalGold = 0;
    let totalStones = 0;
    let totalHerbs = 0;
    const equipments: Item[] = [];
    const specialDrops: string[] = [];

    const baseExp = Math.round(dungeon.levelReq * 120 + 150);
    const baseGold = Math.round(dungeon.levelReq * 90 + 100);
    const baseStones = Math.max(1, Math.round(dungeon.levelReq * 0.8));
    const baseHerbs = Math.max(1, Math.round(dungeon.levelReq * 1.0));

    for (let r = 1; r <= count; r++) {
      const roundExp = Math.round(baseExp * (0.9 + Math.random() * 0.25));
      const roundGold = Math.round(baseGold * (0.9 + Math.random() * 0.3));
      const roundStones = Math.round(baseStones + (Math.random() < 0.4 ? 1 : 0));
      const roundHerbs = Math.round(baseHerbs + (Math.random() < 0.5 ? 2 : 0));

      totalExp += roundExp;
      totalGold += roundGold;
      totalStones += roundStones;
      totalHerbs += roundHerbs;

      // Equipment chance per round (40% regular, 65% high-level dungeons)
      let droppedItem: Item | undefined;
      const equipChance = dungeon.levelReq >= 10 ? 0.65 : 0.40;
      if (Math.random() < equipChance) {
        const roll = Math.random();
        let rarity = Rarity.TOT;
        if (dungeon.levelReq >= 40) {
          rarity = roll < 0.22 ? Rarity.THAN_THOAI : roll < 0.65 ? Rarity.HUYEN_THOAI : Rarity.HIEM;
        } else if (dungeon.levelReq >= 25) {
          rarity = roll < 0.12 ? Rarity.THAN_THOAI : roll < 0.45 ? Rarity.HUYEN_THOAI : Rarity.HIEM;
        } else if (dungeon.levelReq >= 10) {
          rarity = roll < 0.25 ? Rarity.HUYEN_THOAI : Rarity.HIEM;
        } else {
          rarity = roll < 0.3 ? Rarity.HIEM : Rarity.TOT;
        }
        droppedItem = createRandomItem(rarity, undefined, undefined, Math.max(1, dungeon.levelReq));
        equipments.push(droppedItem);
      }

      // Special Boss drops (Linh Hạch / Tinh Hoa Lôi Kiếp)
      let specialDrop: string | undefined;
      if (dungeon.levelReq >= 10 && Math.random() < 0.5) {
        specialDrop = `Linh Hạch Lôi Kiếp (${dungeon.bossName})`;
        specialDrops.push(specialDrop);
      }

      rounds.push({
        round: r,
        exp: roundExp,
        gold: roundGold,
        stones: roundStones,
        herbs: roundHerbs,
        equipment: droppedItem,
        specialDrop
      });
    }

    return {
      dungeonName: dungeon.name,
      bossName: dungeon.bossName,
      roundsCount: count,
      totalExp,
      totalGold,
      totalStones,
      totalHerbs,
      equipments,
      specialDrops,
      rounds
    };
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach((l) => {
      try {
        l();
      } catch (e) {
        console.error("Dungeon sweep listener error:", e);
      }
    });
  }
}

export const dungeonSweepManager = DungeonSweepManager.getInstance();

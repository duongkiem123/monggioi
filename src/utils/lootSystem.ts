import dropTables from "../data/dropTables.json";
import { ElementType, EquipmentSlotType, Item, Rarity } from "../types";
import { RARITY_ORDER } from "./gameData";
import { createSetEquipment, NAMED_SET_DEFINITIONS } from "./EquipmentCatalog";
import { EquipmentGenerator } from "./EquipmentGenerator";
import { AutoLootFilterConfig } from "./playerStoryState";

export type EnemyTier = "normal" | "elite" | "boss";

export interface LootDropParams {
  enemyTier: EnemyTier;
  mapId?: string;
  bossId?: string;
  luck?: number;
  itemLevel: number;
  playerElement?: ElementType;
  bossPityCount?: number;
  isManualCombat?: boolean;
}

export interface LootDropResult {
  dropped: boolean;
  item: Item | null;
  mountItem: Item | null;
  gotSetItem: boolean;
  nextBossPityCount: number;
  tokensGranted: number;
  pityUsedPct: number;
}

export const BOSS_TOKEN_EXCHANGE_COST = dropTables.boss.tokenExchangeCost;

function pickWeightedRarity(
  weights: Record<string, number>,
  rng: () => number
): Rarity {
  const entries = Object.entries(weights);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  if (total <= 0) return Rarity.THUONG;
  let roll = rng() * total;
  for (const [rarityKey, weight] of entries) {
    roll -= weight;
    if (roll <= 0) {
      return rarityKey as Rarity;
    }
  }
  return entries[entries.length - 1][0] as Rarity;
}

export function rollLootDrop(
  params: LootDropParams,
  rng: () => number = Math.random
): LootDropResult {
  const {
    enemyTier,
    bossId,
    luck = 0,
    itemLevel,
    playerElement,
    bossPityCount = 0,
    isManualCombat = true,
  } = params;

  const safeLevel = Math.max(1, itemLevel);

  if (enemyTier === "boss") {
    const cfg = dropTables.boss;
    const manualQualityBonus = isManualCombat ? 0.12 : 0;
    const setChance = Math.min(
      cfg.maxSetChance,
      cfg.baseSetChance + bossPityCount * cfg.pityIncrementPerMiss + (isManualCombat ? 0.08 : 0)
    );
    const sigMap = cfg.signatureSets as Record<string, string>;
    const sigSetId = bossId ? sigMap[bossId] : undefined;

    let item: Item;
    let gotSetItem = false;
    let nextBossPityCount = bossPityCount;

    if (sigSetId && rng() < setChance) {
      const setDef =
        NAMED_SET_DEFINITIONS.find((s) => s.id === sigSetId) ||
        NAMED_SET_DEFINITIONS[0];
      const pieces = setDef.pieces;
      const pickedPiece = pieces[Math.floor(rng() * pieces.length)];
      const rarity =
        rng() < cfg.mythicChance + manualQualityBonus
          ? Rarity.THAN_THOAI
          : Rarity.HUYEN_THOAI;
      item = createSetEquipment(setDef.id, pickedPiece.slot, rarity, Math.max(10, safeLevel));
      gotSetItem = true;
      nextBossPityCount = 0;
    } else {
      const fallbackRarity =
        rng() < cfg.mythicChance + manualQualityBonus
          ? Rarity.THAN_THOAI
          : rng() < 0.7
          ? Rarity.HUYEN_THOAI
          : Rarity.HIEM;
      item = EquipmentGenerator.generateRandomDropItem(
        safeLevel,
        fallbackRarity,
        playerElement
      );
      nextBossPityCount = bossPityCount + 1;
    }

    const mountItem =
      rng() < cfg.mountDropRate
        ? EquipmentGenerator.generateRareBossMount(safeLevel)
        : null;

    const tokensGranted = isManualCombat
      ? cfg.tokensPerKillManual
      : cfg.tokensPerKillAuto;

    return {
      dropped: true,
      item,
      mountItem,
      gotSetItem,
      nextBossPityCount,
      tokensGranted,
      pityUsedPct: Math.round(setChance * 100),
    };
  }

  const tierCfg = enemyTier === "elite" ? dropTables.elite : dropTables.normal;
  const dropChance = Math.min(
    tierCfg.maxDropRate,
    tierCfg.baseDropRate + Math.max(0, luck) * tierCfg.luckPerPoint + (isManualCombat ? 0.04 : 0)
  );

  if (rng() > dropChance) {
    return {
      dropped: false,
      item: null,
      mountItem: null,
      gotSetItem: false,
      nextBossPityCount: bossPityCount,
      tokensGranted: 0,
      pityUsedPct: 0,
    };
  }

  const rarity = pickWeightedRarity(tierCfg.rarityWeights, rng);
  const item = EquipmentGenerator.generateRandomDropItem(
    safeLevel,
    rarity,
    playerElement
  );

  return {
    dropped: true,
    item,
    mountItem: null,
    gotSetItem: Boolean(item.setId),
    nextBossPityCount: bossPityCount,
    tokensGranted: 0,
    pityUsedPct: 0,
  };
}

export function computeItemGearScore(item: Item): number {
  const lvl = item.level || 0;
  const iAtk = item.atk || 0;
  const iDef = item.def || 0;
  const iHp = item.hp || 0;
  const iCrit = item.crit || 0;
  const gem = item.socketedGem;

  const atk = iAtk + Math.round(lvl * iAtk * 0.15) + lvl * 5 + (gem?.atkBonus || 0);
  const def = iDef + Math.round(lvl * iDef * 0.15) + lvl * 3 + (gem?.defBonus || 0);
  const hp = iHp + Math.round(lvl * iHp * 0.15) + lvl * 20 + (gem?.hpBonus || 0);
  const critPct = iCrit * 100 + lvl + (gem?.critPctBonus || 0);

  return Math.round(
    atk * 3.5 +
      def * 2.8 +
      hp * 0.5 +
      critPct * 15 +
      (item.lines?.length || 0) * 20 +
      (gem ? gem.tier * 120 : 0)
  );
}

export interface ItemComparisonResult {
  target: Item | null;
  scoreDelta: number;
  verdict: "BETTER" | "WORSE" | "EQUAL";
}

export function compareItems(candidate: Item, equippedList: Item[]): ItemComparisonResult {
  const itemType = (candidate as { type?: string }).type;
  if (itemType === "PILL" || itemType === "MATERIAL") {
    return { target: null, scoreDelta: 0, verdict: "EQUAL" };
  }
  if (!Object.values(EquipmentSlotType).includes(candidate.slot)) {
    return { target: null, scoreDelta: 0, verdict: "EQUAL" };
  }
  if (equippedList.some((e) => e.id === candidate.id)) {
    return { target: null, scoreDelta: 0, verdict: "EQUAL" };
  }

  let target: Item | null = null;
  if (
    candidate.slot === EquipmentSlotType.NHAN ||
    candidate.slot === EquipmentSlotType.NHAN_2
  ) {
    const r1 = equippedList.find((e) => e.slot === EquipmentSlotType.NHAN);
    const r2 = equippedList.find((e) => e.slot === EquipmentSlotType.NHAN_2);
    if (r1 && r2) {
      target = computeItemGearScore(r1) <= computeItemGearScore(r2) ? r1 : r2;
    } else {
      target = candidate.slot === EquipmentSlotType.NHAN ? r1 || r2 || null : r2 || r1 || null;
    }
  } else if (
    candidate.slot === EquipmentSlotType.PHAP_BAO_1 ||
    candidate.slot === EquipmentSlotType.PHAP_BAO_2
  ) {
    const p1 = equippedList.find((e) => e.slot === EquipmentSlotType.PHAP_BAO_1);
    const p2 = equippedList.find((e) => e.slot === EquipmentSlotType.PHAP_BAO_2);
    if (p1 && p2) {
      target = computeItemGearScore(p1) <= computeItemGearScore(p2) ? p1 : p2;
    } else {
      target = candidate.slot === EquipmentSlotType.PHAP_BAO_1 ? p1 || p2 || null : p2 || p1 || null;
    }
  } else {
    target = equippedList.find((e) => e.slot === candidate.slot) || null;
  }

  const candScore = computeItemGearScore(candidate);
  const eqScore = target ? computeItemGearScore(target) : 0;
  const scoreDelta = candScore - eqScore;

  return {
    target,
    scoreDelta,
    verdict: scoreDelta > 0 ? "BETTER" : scoreDelta < 0 ? "WORSE" : "EQUAL",
  };
}

export function matchesLootFilter(
  item: Item,
  filter: AutoLootFilterConfig
): boolean {
  if (!filter.enabled) return true;
  const itemIdx = RARITY_ORDER[item.rarity];
  const minIdx = RARITY_ORDER[filter.minRarity];
  if (itemIdx === undefined || minIdx === undefined) return true;
  return itemIdx >= minIdx;
}

export function exchangeBossTokenForSetItem(
  setId: string,
  slot: EquipmentSlotType,
  playerLevel: number
): Item {
  return createSetEquipment(
    setId,
    slot,
    Rarity.HUYEN_THOAI,
    Math.max(10, playerLevel)
  );
}

export interface LootSimulationSummary {
  iterations: number;
  totalEquipmentDropped: number;
  rarityCounts: Record<string, number>;
  setDropCount: number;
  tokenTotal: number;
  maxPityStreakObserved: number;
}

export function simulateLootDrops(
  iterations: number,
  params: Omit<LootDropParams, "bossPityCount">,
  rng: () => number = Math.random
): LootSimulationSummary {
  const rarityCounts: Record<string, number> = {};
  let totalEquipmentDropped = 0;
  let setDropCount = 0;
  let tokenTotal = 0;
  let pity = 0;
  let maxPityStreakObserved = 0;

  for (let i = 0; i < iterations; i++) {
    const res = rollLootDrop({ ...params, bossPityCount: pity }, rng);
    if (res.dropped && res.item) {
      totalEquipmentDropped += 1;
      rarityCounts[res.item.rarity] = (rarityCounts[res.item.rarity] || 0) + 1;
    }
    if (res.gotSetItem) setDropCount += 1;
    tokenTotal += res.tokensGranted;
    pity = res.nextBossPityCount;
    if (pity > maxPityStreakObserved) maxPityStreakObserved = pity;
  }

  return {
    iterations,
    totalEquipmentDropped,
    rarityCounts,
    setDropCount,
    tokenTotal,
    maxPityStreakObserved,
  };
}

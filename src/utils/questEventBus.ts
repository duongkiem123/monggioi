import { ElementType, Quest, QuestCategory, QuestEventType, QuestObjective } from "../types";

export interface GameQuestEventPayload {
  KILL: {
    enemyName?: string;
    mapId?: string;
    element?: ElementType;
    isBoss?: boolean;
    count?: number;
  };
  COLLECT: {
    resource: "HERBS" | "STONES" | "GOLD";
    amount: number;
  };
  ENHANCE: {
    itemLevel: number;
    success: boolean;
  };
  BOSS_KILL: {
    bossId: string;
    bossName: string;
    element?: ElementType;
  };
  REACH_LEVEL: {
    level: number;
  };
  ENCOUNTER: {
    encounterId: string;
    choiceId: string;
  };
  STORY: {
    nodeId: string;
  };
}

type EventListener = (type: QuestEventType, payload: any) => void;

class QuestEventBusImpl {
  private listeners: Set<EventListener> = new Set();

  subscribe(listener: EventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  emit<K extends QuestEventType>(type: K, payload: GameQuestEventPayload[K]): void {
    this.listeners.forEach((listener) => {
      try {
        listener(type, payload);
      } catch (err) {
        console.error("QuestEventBus listener error:", err);
      }
    });
  }
}

export const questEventBus = new QuestEventBusImpl();

function inferObjectiveFromLegacyQuest(q: Quest): QuestObjective {
  if (q.objective) return q.objective;

  if (q.targetType === "BOSS") {
    return {
      event: "BOSS_KILL",
      filter: q.targetName && !q.targetName.includes("Yêu Vương") ? undefined : undefined,
      count: q.targetCount || 1,
    };
  }
  if (q.targetType === "ENHANCE") {
    return { event: "ENHANCE", count: q.targetCount || 1 };
  }
  if (q.targetType === "COLLECT") {
    return {
      event: "COLLECT",
      filter: { resource: "HERBS" },
      count: q.targetCount || 1,
    };
  }
  if (q.targetType === "LEVEL_UP") {
    if (q.targetName === "EnhanceLevel") {
      return { event: "ENHANCE", count: q.targetCount || 1 };
    }
    return { event: "REACH_LEVEL", count: q.targetCount || 1 };
  }
  if (q.targetType === "ENCOUNTER") {
    return { event: "ENCOUNTER", count: q.targetCount || 1 };
  }
  if (q.targetType === "STORY") {
    return { event: "STORY", count: q.targetCount || 1 };
  }

  return {
    event: "KILL",
    filter: q.targetName && q.targetName !== "Yêu Thú" ? { enemyNameMatch: q.targetName } : undefined,
    count: q.targetCount || 1,
  };
}

function matchesKillFilter(
  filter: QuestObjective["filter"],
  payload: GameQuestEventPayload["KILL"]
): boolean {
  if (!filter) return true;
  if (filter.mapId && filter.mapId !== payload.mapId) return false;
  if (filter.element && filter.element !== payload.element) return false;
  if (filter.enemyNameMatch) {
    if (!payload.enemyName) return false;
    const targetLower = filter.enemyNameMatch.toLowerCase();
    const actualLower = payload.enemyName.toLowerCase();
    if (!actualLower.includes(targetLower) && !targetLower.includes(actualLower)) {
      return false;
    }
  }
  return true;
}

export function applyQuestEvent(
  quests: Quest[],
  type: QuestEventType,
  payload: any
): { quests: Quest[]; changed: boolean; newlyCompleted: Quest[] } {
  let changed = false;
  const newlyCompleted: Quest[] = [];

  const nextQuests = quests.map((q) => {
    if (q.status !== "IN_PROGRESS") return q;

    const obj = inferObjectiveFromLegacyQuest(q);
    if (obj.event !== type) return q;

    let nextCount = q.currentCount;

    if (type === "KILL") {
      const p = payload as GameQuestEventPayload["KILL"];
      if (!matchesKillFilter(obj.filter, p)) return q;
      nextCount = Math.min(q.targetCount, q.currentCount + Math.max(1, p.count ?? 1));
    } else if (type === "COLLECT") {
      const p = payload as GameQuestEventPayload["COLLECT"];
      const expectedRes = obj.filter?.resource || "HERBS";
      if (p.resource !== expectedRes || p.amount <= 0) return q;
      nextCount = Math.min(q.targetCount, q.currentCount + p.amount);
    } else if (type === "ENHANCE") {
      const p = payload as GameQuestEventPayload["ENHANCE"];
      if (!p.success) return q;
      if (q.targetName === "EnhanceLevel") {
        nextCount = Math.min(q.targetCount, Math.max(q.currentCount, p.itemLevel));
      } else {
        nextCount = Math.min(q.targetCount, q.currentCount + 1);
      }
    } else if (type === "BOSS_KILL") {
      const p = payload as GameQuestEventPayload["BOSS_KILL"];
      if (obj.filter?.bossId && obj.filter.bossId !== p.bossId) return q;
      nextCount = Math.min(q.targetCount, q.currentCount + 1);
    } else if (type === "REACH_LEVEL") {
      const p = payload as GameQuestEventPayload["REACH_LEVEL"];
      if (p.level < q.currentCount) return q;
      nextCount = Math.min(q.targetCount, p.level);
    } else if (type === "ENCOUNTER") {
      const p = payload as GameQuestEventPayload["ENCOUNTER"];
      if (obj.filter?.encounterId && obj.filter.encounterId !== p.encounterId) return q;
      nextCount = Math.min(q.targetCount, q.currentCount + 1);
    } else if (type === "STORY") {
      const p = payload as GameQuestEventPayload["STORY"];
      if (obj.filter?.nodeId && obj.filter.nodeId !== p.nodeId) return q;
      nextCount = Math.min(q.targetCount, q.currentCount + 1);
    }

    if (nextCount === q.currentCount) return q;

    changed = true;
    const isNowCompleted = nextCount >= q.targetCount;
    const updated: Quest = {
      ...q,
      currentCount: nextCount,
      status: isNowCompleted ? "COMPLETED" : "IN_PROGRESS",
      category: (q.category || "DAILY") as QuestCategory,
    };
    if (isNowCompleted) newlyCompleted.push(updated);
    return updated;
  });

  return { quests: changed ? nextQuests : quests, changed, newlyCompleted };
}

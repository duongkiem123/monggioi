export const MAX_CANVAS_PARTICLES = 600;

export interface ElementRelationEntry {
  counters: string;
  counteredBy?: string;
  counterLabel?: string;
}

export function computeElementalRelationMultiplier(
  attackerEl: string | undefined | null,
  defenderEl: string | undefined | null,
  relations: Record<string, ElementRelationEntry>
): { multiplier: number; label: "KHẮC" | "BỊ KHẮC" | "" } {
  if (!attackerEl || !defenderEl) {
    return { multiplier: 1.0, label: "" };
  }
  const rel = relations[attackerEl];
  if (!rel) {
    return { multiplier: 1.0, label: "" };
  }
  if (rel.counters === defenderEl) {
    return { multiplier: 1.25, label: "KHẮC" };
  }
  const defenderRel = relations[defenderEl];
  if (rel.counteredBy === defenderEl || defenderRel?.counters === attackerEl) {
    return { multiplier: 0.85, label: "BỊ KHẮC" };
  }
  return { multiplier: 1.0, label: "" };
}

export function computeArmorMitigation(
  rawDamage: number,
  def: number,
  resistVal: number,
  maxResistCap: number = 0.7,
  mienStPct: number = 0
): number {
  const safeRaw = Math.max(0, Number.isFinite(rawDamage) ? rawDamage : 0);
  const safeDef = Math.max(0, Number.isFinite(def) ? def : 0);
  const defMitigated = Math.max(safeRaw * 0.22, safeRaw - safeDef * 0.52);
  const safeResist = Math.max(0, Math.min(maxResistCap, Number.isFinite(resistVal) ? resistVal : 0));
  const afterResist = defMitigated * (1 - safeResist);
  const safeMienSt = Math.max(0, Math.min(75, Number.isFinite(mienStPct) ? mienStPct : 0));
  return Math.max(1, Math.floor(afterResist * (1 - safeMienSt / 100)));
}

export function clampHp(hp: number, maxHp: number): number {
  const safeMax = Math.max(1, Number.isFinite(maxHp) ? maxHp : 1);
  const safeHp = Number.isFinite(hp) ? hp : 0;
  return Math.max(0, Math.min(safeMax, safeHp));
}

export function applyBarrierAbsorption(
  rawDamage: number,
  barrier: number
): { remainingDamage: number; absorbed: number; nextBarrier: number } {
  const safeDamage = Math.max(0, Number.isFinite(rawDamage) ? rawDamage : 0);
  const safeBarrier = Math.max(0, Number.isFinite(barrier) ? barrier : 0);
  if (safeBarrier <= 0 || safeDamage <= 0) {
    return { remainingDamage: safeDamage, absorbed: 0, nextBarrier: safeBarrier };
  }
  const absorbed = Math.min(safeBarrier, safeDamage);
  return {
    remainingDamage: safeDamage - absorbed,
    absorbed,
    nextBarrier: safeBarrier - absorbed,
  };
}

export function swapPopAt<T>(arr: T[], idx: number): void {
  const lastIdx = arr.length - 1;
  if (idx < 0 || idx > lastIdx) return;
  if (idx !== lastIdx) {
    arr[idx] = arr[lastIdx];
  }
  arr.pop();
}

export function pushCappedParticle<T>(
  arr: T[],
  particle: T,
  maxParticles: number = MAX_CANVAS_PARTICLES
): void {
  if (arr.length >= maxParticles) {
    // Replace a random existing particle in the oldest half to keep array size fixed without shifting
    const evictIdx = Math.floor(Math.random() * Math.max(1, Math.floor(maxParticles * 0.5)));
    arr[evictIdx] = particle;
    return;
  }
  arr.push(particle);
}

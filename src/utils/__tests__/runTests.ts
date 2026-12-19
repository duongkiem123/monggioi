/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import "./setupMockStorage";
import assert from "node:assert/strict";
import { runVanKiemQuyTongTests } from "../../core/skills/kiem-tong/VanKiemQuyTong.test";
import {
  CURRENT_SAVE_SCHEMA_VERSION,
  migrateSavePayload,
  sanitizePlayerStats,
  normalizeItem,
} from "../DataNormalization";
import { OfflineSaveBackup } from "../OfflineSaveBackup";
import { offlineSeclusionManager } from "../OfflineSeclusionManager";
import {
  MAX_CANVAS_PARTICLES,
  computeElementalRelationMultiplier,
  computeArmorMitigation,
  clampHp,
  applyBarrierAbsorption,
  swapPopAt,
  pushCappedParticle,
} from "../../combat/CombatEngine";
import { ElementType, EquipmentSlotType, Rarity } from "../../types";
import { enqueueToast, inferToastCategory, MAX_VISIBLE_TOASTS, ToastItem } from "../toastQueue";
import { enqueueModalInOrder, dequeueModal, QueuedModalKind } from "../modalQueue";
import {
  DEFAULT_UI_SETTINGS,
  clampTouchScale,
  shouldShowTouchControls,
  getEffectiveVfxScale,
  getEffectiveShakeMultiplier,
  loadUiSettings,
  saveUiSettings,
} from "../uiSettings";
import {
  isFeatureUnlocked,
  getUnlockRequirementText,
  getUnlockedFeatures,
  getGlossaryEntry,
} from "../featureUnlock";
import {
  routeToHash,
  parseHashToRoute,
  getMainTabForRoute,
  isSameRoute,
} from "../routeNavigation";
import { applyQuestEvent, questEventBus } from "../questEventBus";
import { ENCOUNTER_POOL, checkChoiceRequirements, encounterManager } from "../../models/EncounterSystem";
import {
  getStoryHook,
  getChapter1Nodes,
  getAllBossDialogues,
  getSectScene,
  getMapNpc,
} from "../storyEngine";
import {
  TALENT_MILESTONES,
  TALENT_RESPEC_COST,
  calculateTalentBonuses,
} from "../freeTalentsSystem";
import { SectSkillSystem } from "../SectSkillSystem";
import {
  BOSS_TOKEN_EXCHANGE_COST,
  rollLootDrop,
  simulateLootDrops,
  exchangeBossTokenForSetItem,
} from "../lootSystem";
import { BOSSES_LIST, STATIC_QUESTS } from "../gameData";

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`✅ [PASS] ${name}`);
  } catch (err: any) {
    failed++;
    console.error(`❌ [FAIL] ${name}: ${err?.message || err}`);
  }
}

console.log("=== 1. Van Kiem Quy Tong Skill & Mastery Tests ===");
const vkqtResult = runVanKiemQuyTongTests();
vkqtResult.results.forEach((line) => console.log(line));
passed += vkqtResult.passed;
failed += vkqtResult.failed;

console.log("\n=== 2. Save Schema, Normalization & Backup Security Tests ===");
test("migrateSavePayload preserves Lv1 without forced Lv100 boost", () => {
  const legacySave = {
    playerStats: {
      name: "Tân Thủ",
      level: 1,
      exp: 25,
      maxExp: 100,
      hp: 150,
      maxHp: 150,
      mp: 60,
      maxMp: 60,
      gold: 50,
      stones: 0,
      herbs: 0,
      baseAtk: 20,
      baseDef: 10,
      baseCrit: 0.05,
    },
    inventory: [
      {
        id: "old_sword",
        name: "Thiết Kiếm",
        slot: EquipmentSlotType.VU_KHI,
        rarity: Rarity.THUONG,
        element: ElementType.KIM,
        atk: 12,
        def: 2,
        hp: 15,
        crit: 12, // legacy integer 1..100 percentage
      },
    ],
    equippedItems: [],
  };

  const migrated = migrateSavePayload(legacySave);
  assert.equal(migrated.schemaVersion, CURRENT_SAVE_SCHEMA_VERSION);
  assert.equal(migrated.playerStats.level, 1);
  assert.equal(migrated.playerStats.gold, 50);
  assert.equal(migrated.inventory.length, 1);
  assert.ok(Math.abs(migrated.inventory[0].crit - 0.12) < 0.0001, "Legacy integer crit 12 should normalize to 0.12");
});

test("normalizeItem preserves decimal crit in v2+ schema", () => {
  const v2Item = normalizeItem(
    { id: "v2_ring", name: "Ngọc Bội", crit: 0.25, atk: 5, def: 5, hp: 50 },
    EquipmentSlotType.NGOC_BOI,
    false
  );
  assert.ok(Math.abs(v2Item.crit - 0.25) < 0.0001);
});

test("sanitizePlayerStats clamps negative values and caps bossDefeatLogs at 30", () => {
  const logs = Array.from({ length: 45 }, (_, i) => ({
    id: `log_${i}`,
    bossId: "b1",
    bossName: "Yêu Vương",
    timestamp: Date.now(),
    exp: 100,
    gold: 50,
    stones: 1,
    herbs: 1,
    itemsDropped: [],
  }));
  const clean = sanitizePlayerStats({
    level: -5,
    exp: -10,
    hp: 99999,
    maxHp: 200,
    mp: -20,
    maxMp: 80,
    gold: -100,
    bossDefeatLogs: logs,
  });
  assert.equal(clean.level, 1);
  assert.equal(clean.exp, 0);
  assert.equal(clean.hp, 200);
  assert.equal(clean.mp, 0);
  assert.equal(clean.gold, 0);
  assert.equal(clean.bossDefeatLogs?.length, 30);
});

test("OfflineSaveBackup.importSaveFromJson rejects non-whitelisted keys and malformed JSON", () => {
  localStorage.clear();
  localStorage.setItem("tutien_arpg_save", JSON.stringify({ playerStats: { name: "Gốc", level: 3 } }));

  const badApp = OfflineSaveBackup.importSaveFromJson(JSON.stringify({
    header: { app: "WrongApp", version: "1.0", exportedAt: "", characterName: "X", level: 1 },
    storage: {},
  }));
  assert.equal(badApp.success, false);

  const validImport = OfflineSaveBackup.importSaveFromJson(JSON.stringify({
    header: { app: "VoLamTuTienARPG", version: "2.5.0", exportedAt: "", characterName: "Lâm Phong", level: 7 },
    storage: {
      tutien_arpg_save: JSON.stringify({ playerStats: { name: "Lâm Phong", level: 7, maxHp: 300, hp: 300, maxMp: 100, mp: 100 } }),
      malicious_injected_key: "should_not_persist",
    },
  }));
  assert.equal(validImport.success, true);
  assert.equal(localStorage.getItem("malicious_injected_key"), null);
  assert.ok(localStorage.getItem("tutien_pre_import_backup") !== null, "Pre-import snapshot should be saved");
});

test("OfflineSeclusionManager.checkOfflineRewards rejects backward clock manipulation", () => {
  localStorage.clear();
  const futureTimestamp = Date.now() + 3600_000;
  localStorage.setItem("tutien_offline_last_timestamp", String(futureTimestamp));

  const rewards = offlineSeclusionManager.checkOfflineRewards(10);
  assert.equal(rewards, null, "Backward clock timestamps must return null rewards");
});

test("OfflineSeclusionManager.checkOfflineRewards calculates scaled rewards for valid elapsed time", () => {
  localStorage.clear();
  const twoHoursAgo = Date.now() - 2 * 3600_000;
  localStorage.setItem("tutien_offline_last_timestamp", String(twoHoursAgo));
  localStorage.setItem("tutien_offline_seclusion_focus", "THIEN_DINH");

  const rewards = offlineSeclusionManager.checkOfflineRewards(5);
  assert.ok(rewards !== null);
  assert.ok(rewards.exp > 0 && rewards.gold > 0);
  assert.equal(rewards.focus, "THIEN_DINH");
});

console.log("\n=== 3. Combat Engine Pure Math & Pooling Tests ===");
test("Elemental counter multiplier returns 1.25x advantage and 0.85x disadvantage", () => {
  const rels = {
    KIM: { counters: "MOC", counteredBy: "HOA" },
    MOC: { counters: "THO", counteredBy: "KIM" },
  };
  assert.deepEqual(computeElementalRelationMultiplier("KIM", "MOC", rels), { multiplier: 1.25, label: "KHẮC" });
  assert.deepEqual(computeElementalRelationMultiplier("KIM", "HOA", rels), { multiplier: 0.85, label: "BỊ KHẮC" });
  assert.deepEqual(computeElementalRelationMultiplier("KIM", "KIM", rels), { multiplier: 1.0, label: "" });
});

test("Armor mitigation, barrier absorption, and HP clamping preserve invariants", () => {
  const dmg = computeArmorMitigation(1000, 200, 0.5, 0.75, 20);
  assert.ok(dmg >= 1 && dmg < 1000);
  assert.equal(clampHp(999, 500), 500);
  assert.equal(clampHp(-50, 500), 0);

  const abs = applyBarrierAbsorption(300, 120);
  assert.deepEqual(abs, { remainingDamage: 180, absorbed: 120, nextBarrier: 0 });
});

test("swapPopAt removes item in O(1) and pushCappedParticle enforces MAX_CANVAS_PARTICLES", () => {
  const arr = [10, 20, 30, 40];
  swapPopAt(arr, 1);
  assert.equal(arr.length, 3);
  assert.ok(!arr.includes(20));

  const pool: number[] = [];
  for (let i = 0; i < MAX_CANVAS_PARTICLES + 150; i++) {
    pushCappedParticle(pool, i, MAX_CANVAS_PARTICLES);
  }
  assert.equal(pool.length, MAX_CANVAS_PARTICLES);
});

console.log("\n=== 4. UI/UX Navigation, Queues, Settings & Feature Unlock Tests ===");
test("enqueueToast caps visible toasts at 3 and groups repeated messages", () => {
  let list: ToastItem[] = [];
  const t0 = 10000;
  list = enqueueToast(list, "✨ Rơi Huyền Thiết Kiếm", t0).visible;
  list = enqueueToast(list, "✨ Rơi Huyền Thiết Kiếm", t0 + 500).visible;
  assert.equal(list.length, 1);
  assert.equal(list[0].count, 2);
  assert.equal(list[0].category, "loot");

  list = enqueueToast(list, "✅ Đột phá thành công!", t0 + 600).visible;
  list = enqueueToast(list, "⚠️ Không đủ linh thạch", t0 + 700).visible;
  list = enqueueToast(list, "Tin tức môn phái", t0 + 800).visible;
  assert.equal(list.length, MAX_VISIBLE_TOASTS);
  assert.equal(inferToastCategory("⚠️ Cảnh báo"), "warning");
});

test("modalQueue orders OFFLINE_REWARDS -> DAILY_LOGIN -> ENCOUNTER -> BREAKTHROUGH", () => {
  let q: QueuedModalKind[] = [];
  q = enqueueModalInOrder(q, "BREAKTHROUGH");
  q = enqueueModalInOrder(q, "ENCOUNTER");
  q = enqueueModalInOrder(q, "OFFLINE_REWARDS");
  q = enqueueModalInOrder(q, "DAILY_LOGIN");
  assert.deepEqual(q, ["OFFLINE_REWARDS", "DAILY_LOGIN", "ENCOUNTER", "BREAKTHROUGH"]);

  q = dequeueModal(q);
  assert.deepEqual(q, ["DAILY_LOGIN", "ENCOUNTER", "BREAKTHROUGH"]);
  q = dequeueModal(q, "ENCOUNTER");
  assert.deepEqual(q, ["DAILY_LOGIN", "BREAKTHROUGH"]);
});

test("uiSettings clamps touch scale, computes VFX/shake multipliers, and persists", () => {
  localStorage.clear();
  assert.equal(clampTouchScale(0.2), 0.75);
  assert.equal(clampTouchScale(2.5), 1.35);
  assert.equal(clampTouchScale(Number.NaN), 1);

  assert.equal(shouldShowTouchControls({ ...DEFAULT_UI_SETTINGS, touchControlsMode: "ON" }), true);
  assert.equal(shouldShowTouchControls({ ...DEFAULT_UI_SETTINGS, touchControlsMode: "OFF" }), false);

  assert.equal(getEffectiveVfxScale({ ...DEFAULT_UI_SETTINGS, vfxQuality: "LOW" }), 0.35);
  assert.equal(getEffectiveVfxScale({ ...DEFAULT_UI_SETTINGS, vfxQuality: "MEDIUM" }), 0.7);
  assert.equal(getEffectiveVfxScale({ ...DEFAULT_UI_SETTINGS, vfxQuality: "HIGH" }), 1);
  assert.equal(
    getEffectiveShakeMultiplier({ ...DEFAULT_UI_SETTINGS, reduceScreenShake: true }),
    0
  );

  saveUiSettings({
    vfxQuality: "MEDIUM",
    reduceScreenShake: true,
    showCombatHud: false,
    touchControlScale: 1.2,
    completedTutorial: true,
  });
  const loaded = loadUiSettings();
  assert.equal(loaded.vfxQuality, "MEDIUM");
  assert.equal(loaded.reduceScreenShake, true);
  assert.equal(loaded.showCombatHud, false);
  assert.equal(loaded.touchControlScale, 1.2);
  assert.equal(loaded.completedTutorial, true);
});

test("featureUnlock gates endgame features by level and resolves glossary entries", () => {
  assert.equal(isFeatureUnlocked("COMBAT", 1), true);
  assert.equal(isFeatureUnlocked("MERIDIAN", 1), false);
  assert.equal(isFeatureUnlocked("MERIDIAN", 8), true);
  assert.equal(getUnlockRequirementText("MERIDIAN"), "Mở khóa tại Cấp 8");
  assert.ok(getUnlockedFeatures(1).length < getUnlockedFeatures(20).length);
  assert.equal(getGlossaryEntry("linh_can")?.term, "Linh Căn");
});

test("routeNavigation round-trips hashes and maps routes to 5 primary tabs", () => {
  const combatRoute = { gameState: "GAME_WORLD" as const, navTab: "COMBAT" as const };
  const worldRoute = { gameState: "WORLD_MAP" as const, navTab: "COMBAT" as const };
  const forgeRoute = { gameState: "GAME_WORLD" as const, navTab: "ENHANCE" as const };

  assert.equal(getMainTabForRoute(combatRoute), "COMBAT");
  assert.equal(getMainTabForRoute(worldRoute), "WORLD");
  assert.equal(getMainTabForRoute(forgeRoute), "FORGE");

  const parsedWorld = parseHashToRoute(routeToHash(worldRoute));
  assert.ok(parsedWorld && isSameRoute(parsedWorld, worldRoute));

  const parsedForge = parseHashToRoute(routeToHash(forgeRoute));
  assert.ok(parsedForge && isSameRoute(parsedForge, forgeRoute));
  assert.equal(parseHashToRoute("#/invalid/route"), null);
});

console.log("\n=== 5. Content, Progression, Story, Loot & Quest Bus Overhaul Tests ===");

test("migrateSavePayload v3 preserves storyState alongside Lv1 progression", () => {
  const v3Payload = {
    schemaVersion: 3,
    playerStats: { name: "Mộng Tân", level: 1, exp: 10, maxExp: 100, hp: 120, maxHp: 120, mp: 50, maxMp: 50 },
    storyState: { daoTam: 35, bossTokens: 4, storyFlags: { help_merchant: true } },
  };
  const migrated = migrateSavePayload(v3Payload);
  assert.equal(migrated.schemaVersion, CURRENT_SAVE_SCHEMA_VERSION);
  assert.equal(migrated.playerStats.level, 1);
  assert.equal(migrated.storyState.daoTam, 35);
  assert.equal(migrated.storyState.bossTokens, 4);
  assert.equal(migrated.storyState.storyFlags.help_merchant, true);
});

test("questEventBus & applyQuestEvent accurately filter targets without false increments", () => {
  const sampleQuests = STATIC_QUESTS.map((q) => ({ ...q }));
  // quest_5_kim specifically targets enemies containing "Mộc" or on Linh Đài — killing Hổ Dữ must NOT advance it
  const unmatchedKill = applyQuestEvent(sampleQuests, "KILL", { enemyName: "Hổ Dữ" });
  const q5AfterUnmatched = unmatchedKill.quests.find((q) => q.id === "quest_5_kim");
  assert.equal(q5AfterUnmatched?.currentCount, 0, "Killing Hổ Dữ must NOT advance Mộc/Linh Đài sect quest");

  // quest_2 is general KILL (5 yêu thú)
  const matchedKill = applyQuestEvent(sampleQuests, "KILL", { enemyName: "Hắc Lang Tinh", count: 2 });
  const q2AfterMatched = matchedKill.quests.find((q) => q.id === "quest_2");
  assert.equal(q2AfterMatched?.currentCount, 2);

  let emittedType = "";
  const unsub = questEventBus.subscribe((t) => {
    emittedType = t;
  });
  questEventBus.emit("BOSS_KILL", { bossId: "boss_id_99", bossName: "Huyết Sát Yêu Vương" });
  unsub();
  assert.equal(emittedType, "BOSS_KILL");
});

test("OfflineSeclusionManager applies diminishing returns beyond 8 hours", () => {
  localStorage.clear();
  const now = Date.now();
  localStorage.setItem("tutien_offline_last_timestamp", String(now - 8 * 3600_000));
  const at8h = offlineSeclusionManager.checkOfflineRewards(10);

  localStorage.setItem("tutien_offline_last_timestamp", String(now - 16 * 3600_000));
  const at16h = offlineSeclusionManager.checkOfflineRewards(10);

  assert.ok(at8h && at16h);
  // 16h = 8h * 1.0 + 8h * 0.35 = 10.8 effective hours (ratio ~1.35x vs 2.0x)
  const ratio = at16h.gold / at8h.gold;
  assert.ok(ratio > 1.25 && ratio < 1.5, `Expected diminishing gold ratio ~1.35, got ${ratio.toFixed(2)}`);
});

test("EncounterSystem checks requirements, follow-up flag chains, and enc_suoi_tien 100% heal", () => {
  const merchantEnc = ENCOUNTER_POOL.find((e) => e.id === "enc_chain_merchant_1");
  assert.ok(merchantEnc);
  const rescueChoice = merchantEnc.choices.find((c) => c.requires?.hpPills);
  assert.ok(rescueChoice);
  assert.equal(
    checkChoiceRequirements(rescueChoice, { level: 5, gold: 0, stones: 0, herbs: 0, hpPills: 0, daoTam: 0 }).allowed,
    false
  );
  assert.equal(
    checkChoiceRequirements(rescueChoice, { level: 5, gold: 0, stones: 0, herbs: 0, hpPills: 1, daoTam: 0 }).allowed,
    true
  );

  // Follow-up chain gated behind merchant_ally flag
  const withoutFlag = encounterManager.getEligibleEncounters(15, {});
  const withFlag = encounterManager.getEligibleEncounters(15, { merchant_ally: true });
  assert.equal(withoutFlag.some((e) => e.id === "enc_chain_merchant_2"), false);
  assert.equal(withFlag.some((e) => e.id === "enc_chain_merchant_2"), true);

  const springEnc = ENCOUNTER_POOL.find((e) => e.id === "enc_suoi_tien");
  assert.ok(springEnc);
  assert.equal(springEnc.choices[0].effects?.restoreHpPercent, 100);
});

test("StoryEngine exposes narrative hook, Ch1 branching, 5 sect scenes, map NPCs & all 10 boss dialogues", () => {
  assert.ok(getStoryHook().length > 10);
  const ch1 = getChapter1Nodes();
  assert.ok(ch1.length >= 4);

  const dialogues = getAllBossDialogues();
  BOSSES_LIST.forEach((boss) => {
    const match = dialogues.find((d) => d.bossId === boss.id);
    assert.ok(match, `Missing dialogue lore for boss ${boss.id}`);
    assert.ok(match.preBattleLines.length > 0 && match.postBattleLines.length > 0);
  });

  (["Thiếu Lâm", "Cái Bang", "Đường Môn", "Nga My", "Hoa Sơn"] as const).forEach((sect) => {
    assert.ok(getSectScene(sect), `Missing sect scene for ${sect}`);
  });
  assert.ok(getMapNpc("FOREST", 12)?.currentLine.length);
});

test("freeTalentsSystem uses percentage-point scale up to Lv100 & SectSkillSystem enforces prerequisites", () => {
  assert.ok(TALENT_MILESTONES.some((m) => m.level === 5) && TALENT_MILESTONES.some((m) => m.level === 100));
  assert.ok(TALENT_RESPEC_COST.gold > 0 && TALENT_RESPEC_COST.stones > 0);
  const bonuses = calculateTalentBonuses({ 5: "talent_5_cuong_bao" });
  assert.equal(bonuses.critRateBonus, 12, "critRateBonus should follow 0..100 percentage-point convention");

  const tree = SectSkillSystem.getSkillTreeForSect("Thiếu Lâm");
  assert.equal(tree.length, 9);
  const tier2Node = tree.find((n) => n.tier === 2);
  assert.ok(tier2Node && tier2Node.requiresNodeId);
  const lockedRes = SectSkillSystem.canUnlockTreeNode("Thiếu Lâm", tier2Node.id, {
    level: 50,
    gold: 99999,
    zhenQi: 99999,
    unlockedIds: [],
  });
  assert.equal(lockedRes.ok, false);
  const unlockedRes = SectSkillSystem.canUnlockTreeNode("Thiếu Lâm", tier2Node.id, {
    level: 50,
    gold: 99999,
    zhenQi: 99999,
    unlockedIds: [tier2Node.requiresNodeId],
  });
  assert.equal(unlockedRes.ok, true);
});

test("lootSystem Monte Carlo (10,000 kills) & boss pity guarantee bounded streaks", () => {
  let seed = 1337;
  const seededRng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const mobSim = simulateLootDrops(
    10000,
    { enemyTier: "normal", itemLevel: 12, playerElement: ElementType.KIM, luck: 5, isManualCombat: true },
    seededRng
  );
  assert.equal(mobSim.iterations, 10000);
  assert.ok(mobSim.totalEquipmentDropped > 800 && mobSim.totalEquipmentDropped < 2600);

  // Boss pity guarantee after consecutive misses (0.55 + 8*0.05 + 0.08 = 1.0 capped)
  const pityDrop = rollLootDrop(
    {
      enemyTier: "boss",
      bossId: "boss_id_99",
      itemLevel: 15,
      playerElement: ElementType.KIM,
      bossPityCount: 8,
      isManualCombat: true,
    },
    () => 0.99 // worst possible roll still hits capped 1.0 setChance
  );
  assert.equal(pityDrop.gotSetItem, true);
  assert.equal(pityDrop.nextBossPityCount, 0);
  assert.equal(BOSS_TOKEN_EXCHANGE_COST, 3);
  const exchanged = exchangeBossTokenForSetItem("set_bach_ho", EquipmentSlotType.VU_KHI, 15);
  assert.equal(exchanged.setId, "set_bach_ho");
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}

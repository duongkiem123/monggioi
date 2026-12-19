import storyData from "../data/storyChapters.json";
import { SectName } from "../types";

export interface StoryChoiceRewards {
  exp?: number;
  gold?: number;
  stones?: number;
  herbs?: number;
  bondExp?: number;
}

export interface StoryChoice {
  id: string;
  text: string;
  daoTamDelta: number;
  setFlags?: string[];
  rewards?: StoryChoiceRewards;
  nextNodeId?: string | null;
}

export interface StoryNode {
  id: string;
  chapter: number;
  title: string;
  speaker: string;
  speakerTitle?: string;
  speakerIcon: string;
  text: string;
  sectVariants?: Partial<Record<SectName, string>>;
  choices: StoryChoice[];
}

export interface BossDialogueEntry {
  bossId: string;
  personalName: string;
  motive: string;
  preBattleLines: string[];
  postBattleLines: string[];
}

export interface MapNpcInfo {
  npcId: string;
  name: string;
  title: string;
  icon: string;
  currentLine: string;
  allLines: { minLevel: number; text: string }[];
}

export interface SectSceneData {
  title: string;
  speaker: string;
  speakerIcon: string;
  text: string;
  choices: StoryChoice[];
}

export interface CompanionQuestData {
  companionId: string;
  requiredBondLevel: number;
  title: string;
  prompt: string;
  choices: StoryChoice[];
}

export function getStoryHook(): string {
  return storyData.hook;
}

export function getChapter1Nodes(): StoryNode[] {
  return storyData.chapters as unknown as StoryNode[];
}

export function getStoryNodeById(nodeId: string): StoryNode | null {
  const nodes = getChapter1Nodes();
  return nodes.find((n) => n.id === nodeId) || null;
}

export function resolveStoryNodeText(node: StoryNode, sect?: SectName): string {
  if (sect && node.sectVariants && node.sectVariants[sect]) {
    return `${node.text}\n\n${node.sectVariants[sect]}`;
  }
  return node.text;
}

export function getSectScene(sect: SectName): SectSceneData | null {
  const scenes = storyData.sectScenes as Record<string, SectSceneData>;
  return scenes[sect] || null;
}

export function getBossDialogue(bossId: string): BossDialogueEntry | null {
  const entries = storyData.bossDialogues as Record<string, BossDialogueEntry>;
  return entries[bossId] || null;
}

export function getAllBossDialogues(): BossDialogueEntry[] {
  const entries = storyData.bossDialogues as Record<string, BossDialogueEntry>;
  return Object.values(entries);
}

export function getMapNpc(mapId: string, playerLevel: number): MapNpcInfo | null {
  const npcs = storyData.mapNpcs as Record<
    string,
    { npcId: string; name: string; title: string; icon: string; lines: { minLevel: number; text: string }[] }
  >;
  const npc = npcs[mapId] || npcs["ARENA"];
  if (!npc) return null;

  let chosen = npc.lines[0]?.text || "";
  for (const line of npc.lines) {
    if (playerLevel >= line.minLevel) {
      chosen = line.text;
    }
  }

  return {
    npcId: npc.npcId,
    name: npc.name,
    title: npc.title,
    icon: npc.icon,
    currentLine: chosen,
    allLines: npc.lines,
  };
}

export function getCompanionQuest(companionId: string): CompanionQuestData | null {
  const qMap = storyData.companionQuests as Record<string, CompanionQuestData>;
  return qMap[companionId] || null;
}

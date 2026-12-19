import React from "react";
import { Modal } from "./ui/Modal";
import { BookOpen, Sparkles, Compass, ScrollText, Swords } from "lucide-react";
import { SectName } from "../types";
import {
  StoryChoice,
  StoryNode,
  SectSceneData,
  MapNpcInfo,
  BossDialogueEntry,
  getStoryHook,
  resolveStoryNodeText,
} from "../utils/storyEngine";
import { getDaoTamAlignment } from "../utils/playerStoryState";

export type StoryModalMode =
  | { type: "CHAPTER"; node: StoryNode; sect?: SectName }
  | { type: "SECT_SCENE"; scene: SectSceneData; sect: SectName }
  | { type: "MAP_NPC"; npc: MapNpcInfo; mapName: string }
  | { type: "BOSS_DIALOGUE"; dialogue: BossDialogueEntry; phase: "PRE" | "POST" };

interface StoryDialogueModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: StoryModalMode | null;
  daoTam: number;
  onSelectChoice: (choice: StoryChoice, currentNodeId?: string) => void;
}

export const StoryDialogueModal: React.FC<StoryDialogueModalProps> = ({
  isOpen,
  onClose,
  mode,
  daoTam,
  onSelectChoice,
}) => {
  if (!mode) return null;

  const alignment = getDaoTamAlignment(daoTam);

  let headerTitle = "Cốt Truyện Tu Tiên";
  let speakerIcon = "📜";
  let speakerName = "";
  let speakerSubtitle = "";
  let bodyText = "";
  let choices: StoryChoice[] = [];
  let nodeIdForChoice: string | undefined;

  if (mode.type === "CHAPTER") {
    headerTitle = mode.node.title;
    speakerIcon = mode.node.speakerIcon;
    speakerName = mode.node.speaker;
    speakerSubtitle = mode.node.speakerTitle || "Chương I";
    bodyText = resolveStoryNodeText(mode.node, mode.sect);
    choices = mode.node.choices;
    nodeIdForChoice = mode.node.id;
  } else if (mode.type === "SECT_SCENE") {
    headerTitle = `${mode.sect} · ${mode.scene.title}`;
    speakerIcon = mode.scene.speakerIcon;
    speakerName = mode.scene.speaker;
    speakerSubtitle = `Sự Kiện Môn Phái ${mode.sect}`;
    bodyText = mode.scene.text;
    choices = mode.scene.choices;
  } else if (mode.type === "MAP_NPC") {
    headerTitle = `${mode.mapName} · Đối Thoại`;
    speakerIcon = mode.npc.icon;
    speakerName = mode.npc.name;
    speakerSubtitle = mode.npc.title;
    bodyText = mode.npc.currentLine;
  } else if (mode.type === "BOSS_DIALOGUE") {
    headerTitle =
      mode.phase === "PRE"
        ? `Chạm Trán ${mode.dialogue.personalName}`
        : `Chiến Thắng ${mode.dialogue.personalName}`;
    speakerIcon = "👹";
    speakerName = mode.dialogue.personalName;
    speakerSubtitle = mode.dialogue.motive;
    bodyText = (mode.phase === "PRE" ? mode.dialogue.preBattleLines : mode.dialogue.postBattleLines).join("\n\n");
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={
        <span className="flex items-center gap-2 text-amber-300 font-serif">
          <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="truncate">{headerTitle}</span>
        </span>
      }
      headerRight={
        <span className={`px-2.5 py-1 rounded-lg border text-caption font-mono font-bold ${alignment.badgeColor}`}>
          Đạo Tâm: {daoTam > 0 ? `+${daoTam}` : daoTam} ({alignment.label})
        </span>
      }
    >
      <div className="p-4 sm:p-5 space-y-4">
        {/* Central Narrative Hook Banner */}
        <div className="px-3.5 py-2 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex items-center gap-2 text-caption text-indigo-200">
          <Compass className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>
            <strong className="text-indigo-300">Mạch Truyện Chính:</strong> {getStoryHook()}
          </span>
        </div>

        {/* Speaker Box */}
        <div className="flex items-start gap-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl p-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-amber-500/30 flex items-center justify-center text-3xl shrink-0 shadow-inner">
            {speakerIcon}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="text-title font-serif font-bold text-amber-200">{speakerName}</h3>
            {speakerSubtitle && <p className="text-caption text-slate-400 leading-snug">{speakerSubtitle}</p>}
          </div>
        </div>

        {/* Narrative Text */}
        <div className="bg-slate-950 border border-slate-800/90 rounded-2xl p-4 text-body text-slate-200 leading-relaxed whitespace-pre-line font-serif">
          {bodyText}
        </div>

        {/* Choices or Continue button */}
        {choices.length > 0 ? (
          <div className="space-y-2.5 pt-1">
            <div className="text-caption font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <ScrollText className="w-4 h-4 text-amber-400" /> Lựa chọn định đoạt Đạo Tâm:
            </div>
            {choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChoice(ch, nodeIdForChoice)}
                className="w-full text-left p-3.5 rounded-xl bg-slate-800/90 hover:bg-amber-500/15 border border-slate-700 hover:border-amber-400/60 transition flex flex-col gap-1 cursor-pointer active:scale-[0.99]"
              >
                <span className="text-body font-semibold text-amber-100">{ch.text}</span>
                <div className="flex flex-wrap items-center gap-2 text-caption font-mono text-slate-400">
                  {ch.daoTamDelta !== 0 && (
                    <span className={ch.daoTamDelta > 0 ? "text-emerald-300" : "text-rose-300"}>
                      {ch.daoTamDelta > 0 ? `+${ch.daoTamDelta}` : ch.daoTamDelta} Đạo Tâm
                    </span>
                  )}
                  {ch.rewards?.exp && <span className="text-cyan-300">+{ch.rewards.exp} EXP</span>}
                  {ch.rewards?.gold && <span className="text-amber-300">+{ch.rewards.gold} Vàng</span>}
                  {ch.rewards?.stones && <span className="text-emerald-300">+{ch.rewards.stones} Đá</span>}
                  {ch.rewards?.herbs && <span className="text-lime-300">+{ch.rewards.herbs} Thảo</span>}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-serif font-black text-body flex items-center gap-2 cursor-pointer"
            >
              {mode.type === "BOSS_DIALOGUE" && mode.phase === "PRE" ? (
                <>
                  <Swords className="w-4 h-4" /> Bắt Đầu Quyết Chiến
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Ghi Nhớ &amp; Tiếp Tục
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};

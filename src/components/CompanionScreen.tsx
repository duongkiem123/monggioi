import React, { useState, useEffect } from "react";
import { companionManager, Companion } from "../models/CompanionSystem";
import { soundEffects } from "../utils/SoundEffects";
import {
  Users,
  Shield,
  Sparkles,
  Sword,
  Heart,
  Zap,
  BookOpen,
  UserPlus,
  CheckCircle2,
  Coins,
  Leaf,
  Award,
} from "lucide-react";

import { getCompanionQuest, StoryChoice } from "../utils/storyEngine";
import { playerStoryState } from "../utils/playerStoryState";
import { questEventBus } from "../utils/questEventBus";

interface CompanionScreenProps {
  onClose?: () => void;
  onAddMessage?: (msg: string) => void;
  goldCount?: number;
  herbsCount?: number;
  onConsumeTrainingCost?: (gold: number, herbs: number) => boolean;
  onGrantQuestRewards?: (rewards: { exp?: number; gold?: number; stones?: number; herbs?: number }) => void;
}

export default function CompanionScreen({
  onAddMessage,
  goldCount = 0,
  herbsCount = 0,
  onConsumeTrainingCost,
  onGrantQuestRewards,
}: CompanionScreenProps) {
  const [storyVersion, setStoryVersion] = useState(0);
  const [companions, setCompanions] = useState<Companion[]>(companionManager.getCompanions());
  const [selectedCompanionId, setSelectedCompanionId] = useState<string>(companions[0]?.id || "");
  const [activeTab, setActiveTab] = useState<"ALL" | "PARTY" | "MEDITATING">("ALL");

  useEffect(() => {
    const unsub = companionManager.subscribe(() => {
      setCompanions([...companionManager.getCompanions()]);
    });
    return unsub;
  }, []);

  const refreshData = () => {
    const list = companionManager.getCompanions();
    setCompanions([...list]);
  };

  const selectedCompanion =
    companions.find((c) => c.id === selectedCompanionId) || companions[0];

  const handleToggleParty = (id: string) => {
    soundEffects.playClick();
    const res = companionManager.togglePartyStatus(id);
    if (onAddMessage) onAddMessage(res.message);
    refreshData();
  };

  const handleToggleMeditation = (id: string) => {
    soundEffects.playClick();
    const res = companionManager.toggleMeditatingStatus(id);
    if (onAddMessage) onAddMessage(res.message);
    refreshData();
  };

  const handleRecruit = (id: string) => {
    soundEffects.playBreakthrough();
    const res = companionManager.recruitCompanion(id);
    if (onAddMessage) onAddMessage(res.message);
    refreshData();
  };

  const handleTrain = (mode: "GOLD" | "HERB") => {
    if (!selectedCompanion || !selectedCompanion.unlocked) return;
    const goldCost = mode === "GOLD" ? 300 : 0;
    const herbCost = mode === "HERB" ? 10 : 0;

    if (goldCount < goldCost || herbsCount < herbCost) {
      const err =
        mode === "GOLD"
          ? `❌ Không đủ Vàng! Cần ${goldCost} Vàng để bồi dưỡng.`
          : `❌ Không đủ Linh Thảo! Cần ${herbCost} Linh Thảo để luyện đan bồi dưỡng.`;
      if (onAddMessage) onAddMessage(err);
      return;
    }

    if (onConsumeTrainingCost && !onConsumeTrainingCost(goldCost, herbCost)) {
      return;
    }

    const res = companionManager.trainCompanion(selectedCompanion.id, mode);
    if (res.leveledUp) soundEffects.playLevelUp();
    else soundEffects.playChime();
    if (onAddMessage) onAddMessage(res.message);
    refreshData();
  };

  const filteredCompanions = companions.filter((c) => {
    if (activeTab === "PARTY") return c.status === "IN_PARTY";
    if (activeTab === "MEDITATING") return c.status === "MEDITATING";
    return true;
  });

  const partyCount = companions.filter((c) => c.status === "IN_PARTY").length;
  const meditatingCount = companions.filter((c) => c.status === "MEDITATING").length;
  const synergy = companionManager.getPartySynergyBonuses();

  const curBondLevel = Math.max(1, Number(selectedCompanion?.bondLevel || 1));
  const curBondExp = Number(selectedCompanion?.bondExp || 0);
  const reqBondExp = curBondLevel * 40;

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-4 sm:p-6 shadow-2xl max-w-5xl mx-auto flex flex-col gap-5 animate-fade-in tabular-nums">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-amber-300 tracking-wide flex items-center gap-2">
              TUYỂN MỘ ĐỒNG ĐỘI &amp; HỮU BẰNG
            </h2>
            <p className="text-xs text-slate-400">
              Đồng đội Xuất Chiến (tối đa 2) trực tiếp cộng chỉ số cho chủ nhân và tung Hợp Kích trên chiến trường!
            </p>
          </div>
        </div>

        {/* Summary & Resources */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-2">
            <span className="text-emerald-400 font-bold">Xuất Chiến: {partyCount}/2</span>
            <span className="text-slate-600">·</span>
            <span className="text-indigo-300 font-bold">Luyện Công: {meditatingCount}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-2">
            <span className="text-amber-300">🪙 {goldCount.toLocaleString("vi-VN")}</span>
            <span className="text-slate-600">·</span>
            <span className="text-emerald-300">🌿 {herbsCount.toLocaleString("vi-VN")}</span>
          </div>
        </div>
      </div>

      {/* Party Synergy Buff Summary Banner */}
      <div className="bg-slate-900/90 border border-emerald-500/30 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-serif font-bold text-emerald-300">
          <Award className="w-4 h-4 shrink-0" />
          <span>
            Cộng Hưởng Đội Hình ({synergy.partyCount}/2):{" "}
            <span className="text-slate-200 font-normal">
              {synergy.activeNames.length > 0 ? synergy.activeNames.join(" & ") : "Chưa có đồng đội xuất chiến"}
            </span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-slate-200">
          <span>⚔️ +{synergy.atkBonus} Công</span>
          <span className="text-slate-600">·</span>
          <span>🛡️ +{synergy.defBonus} Thủ</span>
          <span className="text-slate-600">·</span>
          <span>❤️ +{synergy.hpBonus} HP</span>
          <span className="text-slate-600">·</span>
          <span>⚡ +{synergy.critBonusPct}% Bạo</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("ALL")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === "ALL"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200"
          }`}
        >
          <Users className="w-3.5 h-3.5" /> Tất Cả ({companions.length})
        </button>
        <button
          onClick={() => setActiveTab("PARTY")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === "PARTY"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
              : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200"
          }`}
        >
          <Sword className="w-3.5 h-3.5" /> Đang Xuất Chiến ({partyCount})
        </button>
        <button
          onClick={() => setActiveTab("MEDITATING")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === "MEDITATING"
              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
              : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Đang Luyện Công ({meditatingCount})
        </button>
      </div>

      {/* Main Grid: Left Roster List, Right Selected Companion Detail */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left Companion Cards */}
        <div className="md:col-span-5 space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
          {filteredCompanions.map((comp) => {
            const isSelected = selectedCompanion?.id === comp.id;
            return (
              <div
                key={comp.id}
                onClick={() => setSelectedCompanionId(comp.id)}
                className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? "bg-slate-900 border-amber-500/60 ring-1 ring-amber-500/40 shadow-lg"
                    : "bg-slate-950/80 border-slate-800/80 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="text-3xl bg-slate-900 p-2 rounded-xl border border-slate-800 shrink-0">
                    {comp.portrait}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-100 truncate">{comp.name}</span>
                      {comp.unlocked && (
                        <span className="text-caption text-amber-300 font-mono shrink-0">
                          Lv.{comp.level}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-amber-400/80 font-mono truncate">{comp.title}</div>
                    <div className="text-caption text-slate-400 mt-0.5">
                      {comp.sect} · Ăn Ý {comp.bondLevel || 1}/10
                    </div>
                  </div>
                </div>

                {/* Status indicator */}
                <div className="shrink-0 text-xs font-mono">
                  {!comp.unlocked ? (
                    <span className="text-slate-500">Chưa Chiêu Mộ</span>
                  ) : comp.status === "IN_PARTY" ? (
                    <span className="text-emerald-300 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Xuất Chiến
                    </span>
                  ) : comp.status === "MEDITATING" ? (
                    <span className="text-indigo-300 font-bold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Luyện Công
                    </span>
                  ) : (
                    <span className="text-slate-400">Rảnh Rỗi</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Detail Panel */}
        <div className="md:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-5">
          {selectedCompanion ? (
            <>
              <div className="space-y-4">
                {/* Profile Header */}
                <div className="flex items-start gap-4 border-b border-slate-800 pb-4">
                  <div className="text-5xl bg-slate-950 p-3 rounded-2xl border border-slate-800 shadow-inner">
                    {selectedCompanion.portrait}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold text-amber-300 truncate">{selectedCompanion.name}</h3>
                      <span className="text-xs text-amber-300 font-mono font-bold shrink-0">
                        Lv.{selectedCompanion.level} · Ăn Ý {curBondLevel}/10
                      </span>
                    </div>
                    <div className="text-xs text-amber-400 font-mono">{selectedCompanion.title}</div>
                    <div className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                      <span>Môn Phái: <strong className="text-slate-200">{selectedCompanion.sect}</strong></span>
                      <span>·</span>
                      <span>Hệ: <strong className="text-amber-400">{selectedCompanion.element}</strong></span>
                    </div>
                  </div>
                </div>

                {/* EXP & Bond Bars if unlocked */}
                {selectedCompanion.unlocked && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-mono text-slate-400">
                        <span>Kinh Nghiệm</span>
                        <span>{selectedCompanion.exp} / {selectedCompanion.maxExp}</span>
                      </div>
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                          style={{ width: `${Math.min(100, (selectedCompanion.exp / selectedCompanion.maxExp) * 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-mono text-slate-400">
                        <span>Độ Ăn Ý (Tầng {curBondLevel}/10)</span>
                        <span>{curBondLevel >= 10 ? "TỐI ĐA" : `${curBondExp} / ${reqBondExp}`}</span>
                      </div>
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300"
                          style={{
                            width: `${curBondLevel >= 10 ? 100 : Math.min(100, (curBondExp / reqBondExp) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 text-center">
                    <div className="text-caption text-slate-400 flex items-center justify-center gap-1">
                      <Heart className="w-3 h-3 text-rose-400" /> Sinh Lực
                    </div>
                    <div className="text-sm font-bold text-rose-300 font-mono mt-0.5">
                      {selectedCompanion.maxHp}
                    </div>
                  </div>

                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 text-center">
                    <div className="text-caption text-slate-400 flex items-center justify-center gap-1">
                      <Zap className="w-3 h-3 text-sky-400" /> Nội Lực
                    </div>
                    <div className="text-sm font-bold text-sky-300 font-mono mt-0.5">
                      {selectedCompanion.maxMp}
                    </div>
                  </div>

                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 text-center">
                    <div className="text-caption text-slate-400 flex items-center justify-center gap-1">
                      <Sword className="w-3 h-3 text-amber-400" /> Tấn Công
                    </div>
                    <div className="text-sm font-bold text-amber-300 font-mono mt-0.5">
                      {selectedCompanion.atk}
                    </div>
                  </div>

                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 text-center">
                    <div className="text-caption text-slate-400 flex items-center justify-center gap-1">
                      <Shield className="w-3 h-3 text-indigo-400" /> Phòng Thủ
                    </div>
                    <div className="text-sm font-bold text-indigo-300 font-mono mt-0.5">
                      {selectedCompanion.def}
                    </div>
                  </div>
                </div>

                {/* Special Skill Box */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <span className="text-lg">{selectedCompanion.specialSkill.icon}</span>
                    <span>Hợp Kích Chiến Trường: {selectedCompanion.specialSkill.name}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {selectedCompanion.specialSkill.description}
                  </p>
                  <div className="text-caption text-slate-400 font-mono flex items-center gap-3 pt-1">
                    <span>Sát Thương: x{selectedCompanion.specialSkill.damageMultiplier}</span>
                    <span>·</span>
                    <span>Hồi Chiêu: {selectedCompanion.specialSkill.cooldownSeconds}s</span>
                    <span>·</span>
                    <span>Hiệu Suất Ăn Ý: +{((curBondLevel - 1) * 12)}%</span>
                  </div>
                </div>

                {/* Training / Gift Controls */}
                {selectedCompanion.unlocked && (
                  <div className="bg-slate-950/90 p-3 rounded-xl border border-amber-500/25 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-amber-300 font-bold">Bồi Dưỡng &amp; Tăng Độ Ăn Ý</span>
                      <span className="text-slate-400">Tăng cấp &amp; khuếch đại buff đội hình</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleTrain("GOLD")}
                        disabled={goldCount < 300}
                        className="py-2 px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 border border-amber-500/40 text-amber-200 text-xs font-mono font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        <span>Tặng 300 Vàng (+65 EXP)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTrain("HERB")}
                        disabled={herbsCount < 10}
                        className="py-2 px-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-40 border border-emerald-500/40 text-emerald-200 text-xs font-mono font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Leaf className="w-3.5 h-3.5" />
                        <span>10 Linh Thảo (+120 EXP)</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Story */}
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/60 space-y-1">
                  <div className="text-caption font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-amber-400" /> Cốt Truyện Giang Hồ
                  </div>
                  <p className="text-body text-slate-300 italic leading-relaxed">
                    "{selectedCompanion.story}"
                  </p>
                </div>

                {/* Personal Character Quest unlocked at Bond Level >= 2 */}
                {(() => {
                  const compQuest = getCompanionQuest(selectedCompanion.id);
                  if (!compQuest) return null;
                  const claimed = playerStoryState.getState().claimedCompanionQuests.includes(selectedCompanion.id);
                  const isUnlockedByBond = curBondLevel >= compQuest.requiredBondLevel;

                  const handleCompanionChoice = (choice: StoryChoice) => {
                    if (!isUnlockedByBond || claimed) return;
                    if (choice.daoTamDelta) playerStoryState.addDaoTam(choice.daoTamDelta);
                    playerStoryState.claimCompanionQuest(selectedCompanion.id);
                    if (choice.rewards?.bondExp) {
                      companionManager.trainCompanion(selectedCompanion.id, "HERB");
                    }
                    if (onGrantQuestRewards && choice.rewards) {
                      onGrantQuestRewards({
                        exp: choice.rewards.exp,
                        gold: choice.rewards.gold,
                        stones: choice.rewards.stones,
                        herbs: choice.rewards.herbs,
                      });
                    }
                    questEventBus.emit("STORY", { nodeId: `comp_${selectedCompanion.id}` });
                    soundEffects.playLevelUp();
                    setStoryVersion((v) => v + 1);
                    if (onAddMessage) {
                      onAddMessage(`💖 Hoàn thành nhiệm vụ đồng đội "${compQuest.title}" cùng ${selectedCompanion.name}!`);
                    }
                  };

                  return (
                    <div
                      key={`cq_${selectedCompanion.id}_${storyVersion}`}
                      className="bg-indigo-950/30 p-3.5 rounded-xl border border-indigo-500/35 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-caption font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                          <Heart className="w-3.5 h-3.5 text-rose-400" /> Nhiệm Vụ Nhân Vật: {compQuest.title}
                        </span>
                        <span className="text-caption font-mono text-slate-300">
                          {claimed
                            ? "✅ Đã Hoàn Thành"
                            : isUnlockedByBond
                            ? "🔓 Đã Mở Khóa"
                            : `🔒 Cần Ăn Ý Tầng ${compQuest.requiredBondLevel}`}
                        </span>
                      </div>
                      <p className="text-body text-slate-200 leading-relaxed">{compQuest.prompt}</p>
                      {!claimed && isUnlockedByBond && (
                        <div className="space-y-1.5 pt-1">
                          {compQuest.choices.map((ch) => (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => handleCompanionChoice(ch)}
                              className="w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/40 text-body text-indigo-100 font-semibold transition cursor-pointer"
                            >
                              {ch.text}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 border-t border-slate-800 pt-4">
                {!selectedCompanion.unlocked ? (
                  <button
                    onClick={() => handleRecruit(selectedCompanion.id)}
                    className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg whitespace-nowrap cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" /> Chiêu Mộ Vào Đội
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => handleToggleParty(selectedCompanion.id)}
                      className={`flex-1 font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg whitespace-nowrap cursor-pointer ${
                        selectedCompanion.status === "IN_PARTY"
                          ? "bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40"
                          : "bg-emerald-500 hover:bg-emerald-600 text-slate-950"
                      }`}
                    >
                      <Sword className="w-4 h-4" />
                      {selectedCompanion.status === "IN_PARTY" ? "Bỏ Xuất Chiến" : "Xuất Chiến (Tối đa 2)"}
                    </button>

                    <button
                      onClick={() => handleToggleMeditation(selectedCompanion.id)}
                      className={`flex-1 font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-2 border whitespace-nowrap cursor-pointer ${
                        selectedCompanion.status === "MEDITATING"
                          ? "bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border-indigo-500/40"
                          : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                      {selectedCompanion.status === "MEDITATING" ? "Dừng Luyện Công" : "Bế Quan Luyện Công"}
                    </button>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="text-center text-slate-500 py-12">Chọn một đồng đội để xem chi tiết</div>
          )}
        </div>
      </div>
    </div>
  );
}

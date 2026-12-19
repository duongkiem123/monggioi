/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ElementType, EquipmentSlotType, Item, SectName } from "../types";
import { playerProfile } from "../utils/playerProfile";
import { EquipmentGenerator } from "../utils/EquipmentGenerator";
import { soundEffects } from "../utils/SoundEffects";
import { Sparkles, MessageCircle, Shield, Award, Backpack, Sword, ArrowRight, CheckCircle2, Flame, RefreshCw, Zap, BookOpen, Crown, Trophy, Compass } from "lucide-react";
import { SectSkillSystem, SectSkillTreeNode } from "../utils/SectSkillSystem";
import { Skill } from "../models/Skill";
import { getSectBuff } from "../utils/SectBuffs";
import { meridianSystem } from "../models/MeridianSystem";
import { SectSkillTreePanel } from "./SectSkillTreePanel";
import { StoryDialogueModal, StoryModalMode } from "./StoryDialogueModal";
import { getSectScene, StoryChoice } from "../utils/storyEngine";
import { playerStoryState } from "../utils/playerStoryState";
import { questEventBus } from "../utils/questEventBus";

interface MonphaiScreenProps {
  onOpenForest: () => void;
  onOpenCrafting: () => void;
  onOpenInventory: () => void;
  onOpenCanvas: () => void;
  onOpenWorldMap?: () => void;
  onOpenLeaderboard?: () => void;
  playerGold?: number;
  playerLevel?: number;
  equippedItems?: Item[];
  onInitStarterEquipment?: (items: Item[]) => void;
  onQuest1Claimed?: (gold: number, exp: number) => void;
  onReceiveRingItem?: (item: Item) => boolean;
  onConsumeGold?: (costGold: number) => boolean;
  onGrantStoryRewards?: (rewards: { exp?: number; gold?: number; stones?: number; herbs?: number }) => void;
  questStep: number;
  setQuestStep: (step: number) => void;
}

export const MonphaiScreen: React.FC<MonphaiScreenProps> = ({
  onOpenForest,
  onOpenCrafting,
  onOpenInventory,
  onOpenCanvas,
  onOpenWorldMap,
  onOpenLeaderboard,
  playerGold,
  playerLevel,
  equippedItems,
  onInitStarterEquipment,
  onQuest1Claimed,
  onReceiveRingItem,
  onConsumeGold,
  onGrantStoryRewards,
  questStep,
  setQuestStep,
}) => {
  const [profile, setProfile] = useState(playerProfile.getData());
  const [dialogText, setDialogText] = useState<string>("");
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const [selectedSectTab, setSelectedSectTab] = useState<SectName>(
    profile.monPhai || "Thiếu Lâm"
  );
  const [zhenQi, setZhenQi] = useState<number>(meridianSystem.zhenQi);
  const [, setSkillVersion] = useState<number>(0);
  const [storyState, setStoryState] = useState(() => playerStoryState.getState());
  const [sectSceneMode, setSectSceneMode] = useState<StoryModalMode | null>(null);

  const effectiveGold = playerGold !== undefined ? playerGold : profile.gold;
  const effectiveLevel = playerLevel !== undefined ? playerLevel : profile.level;

  const sectList: { name: SectName; element: ElementType; style: string }[] = [
    { name: "Thiếu Lâm", element: ElementType.KIM, style: "text-amber-400 border-amber-500/50 bg-amber-950/30" },
    { name: "Cái Bang", element: ElementType.HOA, style: "text-rose-400 border-rose-500/50 bg-rose-950/30" },
    { name: "Đường Môn", element: ElementType.MOC, style: "text-emerald-400 border-emerald-500/50 bg-emerald-950/30" },
    { name: "Nga My", element: ElementType.THUY, style: "text-cyan-400 border-cyan-500/50 bg-cyan-950/30" },
    { name: "Hoa Sơn", element: ElementType.THO, style: "text-orange-400 border-orange-500/50 bg-orange-950/30" },
  ];

  useEffect(() => {
    const unsubscribeProfile = playerProfile.subscribe(() => {
      setProfile({ ...playerProfile.getData() });
    });
    const unsubscribeMeridian = meridianSystem.subscribe(() => {
      setZhenQi(meridianSystem.zhenQi);
    });
    const unsubscribeStory = playerStoryState.subscribe(() => {
      setStoryState({ ...playerStoryState.getState() });
    });
    return () => {
      unsubscribeProfile();
      unsubscribeMeridian();
      unsubscribeStory();
    };
  }, []);

  const handleOpenSectScene = () => {
    const sect = (profile.monPhai || selectedSectTab) as SectName;
    const scene = getSectScene(sect);
    if (!scene) return;
    soundEffects.playClick();
    setSectSceneMode({ type: "SECT_SCENE", scene, sect });
  };

  const handleSectSceneChoice = (choice: StoryChoice) => {
    if (choice.daoTamDelta) playerStoryState.addDaoTam(choice.daoTamDelta);
    if (choice.setFlags) playerStoryState.setFlags(choice.setFlags);
    if (choice.rewards) {
      if (choice.rewards.gold) playerProfile.addGold(choice.rewards.gold);
      if (choice.rewards.exp) playerProfile.addExp(choice.rewards.exp);
      onGrantStoryRewards?.(choice.rewards);
    }
    questEventBus.emit("STORY", { nodeId: `sect_scene_${profile.monPhai || selectedSectTab}` });
    soundEffects.playSuccess();
    setSectSceneMode(null);
    setShowNotification(
      `Đã lựa chọn "${choice.text}" (${choice.daoTamDelta >= 0 ? `+${choice.daoTamDelta}` : choice.daoTamDelta} Đạo Tâm)!`
    );
  };

  const handleUnlockTreeNode = (node: SectSkillTreeNode) => {
    const check = SectSkillSystem.canUnlockTreeNode(node.sect, node.id, {
      level: effectiveLevel,
      gold: effectiveGold,
      zhenQi,
      unlockedIds: storyState.unlockedSectNodes,
    });
    if (!check.ok) {
      setShowNotification(`❌ ${check.reason}`);
      return;
    }
    if (onConsumeGold && !onConsumeGold(node.cost.gold)) {
      setShowNotification(`❌ Không đủ ${node.cost.gold} Vàng.`);
      return;
    }
    playerProfile.addGold(-node.cost.gold);
    meridianSystem.addZhenQi(-node.cost.zhenQi);
    SectSkillSystem.unlockTreeNode(node.sect, node.id);
    soundEffects.playBreakthrough();
    setShowNotification(`✨ Lĩnh ngộ thành công ${node.name} (${node.effectText})!`);
  };

  const handleUpgradeSkill = (skill: Skill) => {
    const curLevel = SectSkillSystem.getSkillLevel(skill.id);
    if (curLevel >= 10) {
      setShowNotification(`Chiêu thức ${skill.name} đã đạt Cảnh Giới Tối Cao (Cấp 10)!`);
      return;
    }
    const cost = SectSkillSystem.getSkillUpgradeCost(curLevel);
    if (effectiveGold < cost.gold) {
      setShowNotification(`❌ Không đủ Vàng! Cần ${cost.gold} Vàng để tu luyện.`);
      return;
    }
    if (zhenQi < cost.zhenQi) {
      setShowNotification(`❌ Không đủ Chân Khí! Cần ${cost.zhenQi} Chân Khí (Hiện có: ${zhenQi}). Hãy đả thông kinh mạch hoặc tĩnh tọa thiền định để tụ khí.`);
      return;
    }

    if (onConsumeGold && !onConsumeGold(cost.gold)) {
      setShowNotification(`❌ Không đủ Vàng! Cần ${cost.gold} Vàng để tu luyện.`);
      return;
    }
    playerProfile.addGold(-cost.gold);
    meridianSystem.addZhenQi(-cost.zhenQi);
    const newLvl = SectSkillSystem.upgradeSkillLevel(skill.id);
    setSkillVersion((v) => v + 1);
    soundEffects.playChime();
    setShowNotification(`✨ Đột phá thành công ${skill.name} lên Cấp ${newLvl}! Uy lực tăng vọt!`);
  };

  // Initialize Starter Equipment on first load if missing
  useEffect(() => {
    const currentP = playerProfile.getData();
    const hasWeaponInApp = equippedItems?.some((it) => it.slot === EquipmentSlotType.VU_KHI);
    const hasWeaponInProfile = Boolean(currentP.equippedItems[EquipmentSlotType.VU_KHI]);
    if (currentP.monPhai && !hasWeaponInApp && !hasWeaponInProfile) {
      const starterSet = EquipmentGenerator.generateStarterEquipment(currentP.monPhai);
      if (onInitStarterEquipment) {
        onInitStarterEquipment(starterSet);
      } else {
        starterSet.forEach((item) => {
          playerProfile.equipItem(item);
        });
      }
      setShowNotification("Bộ Trang Bị Tân Thủ đã được tự động trang bị cho nhân vật!");
    }
  }, []);

  // Update dialog text based on questStep
  useEffect(() => {
    switch (questStep) {
      case 0: // Quest 1 intro
        setDialogText(
          "Ta đã chờ con. Hãy nhận lấy hành trang và bắt đầu tu luyện! Đầu tiên, con hãy đi vào khu rừng gần làng tiêu diệt 3 con Sói Rừng để rèn luyện võ nghệ."
        );
        break;
      case 1: // Quest 1 return report
        setDialogText(
          "Làm tốt lắm! Con đã tiêu diệt được 3 con sói và thu thập Da thú, Xương thú. Nhận lấy phần thưởng 100 Vàng và 50 EXP này!"
        );
        break;
      case 2: // Quest 2 intro
        setDialogText(
          "Bây giờ, con hãy đến Xưởng Chế Tạo, dùng 3 Da thú + 1 Xương thú vừa thu thập để tự tay chế tạo chiếc Bao Tay Da tinh luyện."
        );
        break;
      case 3: // Quest 2 return report / Quest 3 intro
        setDialogText(
          "Chiếc bao tay da này có thuộc tính ẩn đặc biệt! Ta tặng con chiếc Nhẫn Gỗ Tương Sinh này. Hãy mở Túi Đồ và mặc Nhẫn Gỗ vào để kích hoạt dòng ẩn!"
        );
        break;
      case 4: // Quest 3 completed
        setDialogText(
          "Tốt lắm! Dòng ẩn đã được kích hoạt thành công! Giờ đây con đã nắm vững ngũ hành tương sinh tương khắc. Hãy tiếp tục con đường tu tiên chí tôn!"
        );
        break;
      default:
        setDialogText("Hãy tiếp tục tu luyện để đột phá các tầng cảnh giới tiếp theo!");
    }
  }, [questStep]);

  // Handle Quest 1 claim
  const handleClaimQuest1 = () => {
    soundEffects.playLevelUp();
    playerProfile.addGold(100);
    playerProfile.addExp(50); // Level up to Level 1!
    onQuest1Claimed?.(100, 50);
    setQuestStep(2); // Move to Quest 2
    setShowNotification("Hoàn thành Nhiệm Vụ 1! Nhận 100 Vàng & 50 EXP!");
  };

  // Handle Quest 3 Ring Gift
  const handleReceiveRingAndQuest3 = () => {
    const gloves = profile.equippedItems[EquipmentSlotType.BAO_TAY];
    const glovesElement = gloves?.element || ElementType.MOC;
    const ring = EquipmentGenerator.generateSynergisticRing(glovesElement);

    if (onReceiveRingItem) {
      const added = onReceiveRingItem(ring);
      if (!added) {
        setShowNotification("⚠️ Túi Trữ Vật đã đầy (36/36)! Hãy dọn bớt ô trống trước khi nhận Nhẫn Gỗ Tương Sinh.");
        return;
      }
    }
    playerProfile.addToInventory(ring);
    soundEffects.playSuccess();
    setShowNotification("Nhận thành công Nhẫn Gỗ Tương Sinh! Hãy vào Túi Đồ để trang bị!");
    onOpenInventory();
  };

  return (
    <div className="relative w-full flex-1 bg-slate-950 text-slate-100 flex flex-col items-center justify-between p-3 sm:p-5 select-none">
      {/* Background Sect Landscape visual overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-black opacity-90 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/20 via-transparent to-transparent pointer-events-none" />

      {/* Header Info Bar */}
      <div className="relative z-10 w-full max-w-5xl bg-slate-900/90 border border-amber-500/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-xl font-serif font-black text-amber-300 shrink-0">
            🏯
          </div>
          <div>
            <h1 className="text-base font-serif font-black text-amber-300 tracking-wide">
              MÔN PHÁI: {profile.monPhai || "Sơ Nhập Môn"}
            </h1>
            <p className="text-xs text-slate-400 font-mono tabular-nums">
              Cấp Độ: {effectiveLevel} • Vàng: <span className="text-amber-400 font-bold">{effectiveGold.toLocaleString()}</span>
            </p>
          </div>
        </div>

        {/* Action Shortcuts */}
        <div className="flex flex-wrap items-center gap-2">
          {onOpenWorldMap && (
            <button
              onClick={onOpenWorldMap}
              className="px-3 py-2 rounded-lg bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-500/40 text-xs font-serif font-bold text-cyan-300 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-4 h-4" /> BẢN ĐỒ THẾ GIỚI
            </button>
          )}
          {onOpenLeaderboard && (
            <button
              onClick={onOpenLeaderboard}
              className="px-3 py-2 rounded-lg bg-gradient-to-r from-amber-500/20 to-yellow-500/20 hover:from-amber-500/30 hover:to-yellow-500/30 border border-amber-400/60 text-xs font-serif font-bold text-amber-300 flex items-center gap-1.5 transition shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Crown className="w-4 h-4 text-amber-400" /> BẢNG XẾP HẠNG
            </button>
          )}
          <button
            onClick={handleOpenSectScene}
            className="px-3 py-2 min-h-[40px] rounded-lg bg-indigo-950/80 hover:bg-indigo-900/80 border border-indigo-400/50 text-xs font-serif font-bold text-indigo-200 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-indigo-300" /> SỰ KIỆN MÔN PHÁI
          </button>
          <button
            onClick={onOpenInventory}
            className="px-3 py-2 min-h-[40px] rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-serif font-bold text-amber-300 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <Backpack className="w-4 h-4" /> TÚI ĐỒ TRANG BỊ
          </button>
          <button
            onClick={onOpenCanvas}
            className="px-3 py-2 min-h-[40px] rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 text-xs font-serif font-black flex items-center gap-1.5 transition uppercase tracking-wider cursor-pointer whitespace-nowrap"
          >
            <Sword className="w-4 h-4" /> CHIẾN ĐẤU VÙNG VÂN NAM
          </button>
        </div>
      </div>

      {/* NPC Sư Phụ Dialogue Arena */}
      <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center my-4 sm:my-6">
        {/* Sư Phụ Avatar Card (Left) */}
        <div className="md:col-span-4 bg-slate-900/90 border-2 border-amber-500/40 rounded-2xl p-5 flex flex-col items-center text-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-caption font-serif font-bold uppercase tracking-widest border border-amber-400/30">
            NPC SƯ PHỤ
          </div>

          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 p-1 my-3 shadow-xl shadow-amber-500/20">
            <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-4xl">
              🧙‍♂️
            </div>
          </div>

          <h3 className="text-base font-serif font-black text-amber-300">Chưởng Môn {profile.monPhai}</h3>
          <p className="text-caption text-slate-400 font-serif">Sư Phụ Dẫn Dắt Nhập Môn</p>
        </div>

        {/* Dialogue Bubble & Quest Action Panel (Right) */}
        <div className="md:col-span-8 bg-slate-900/90 border-2 border-slate-800 rounded-2xl p-6 shadow-2xl relative">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2 mb-3">
            <MessageCircle className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-serif font-bold text-amber-300 uppercase tracking-wide">
              NHIỆM VỤ TU TIÊN & CHỈ DẪN SƯ PHỤ
            </span>
          </div>

          {/* Dialog Text */}
          <p className="text-xs md:text-sm text-slate-200 font-serif leading-relaxed bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 min-h-[90px]">
            "{dialogText}"
          </p>

          {/* Quest Action Button according to questStep */}
          <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
            <button
              onClick={onOpenCanvas}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5 transition cursor-pointer active:scale-95"
            >
              <Sword className="w-4 h-4 text-slate-950" /> ĐẤU TRƯỜNG CHIẾN ĐẤU
            </button>

            {questStep === 0 && (
              <button
                onClick={onOpenForest}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 hover:from-emerald-400 transition flex items-center gap-1.5"
              >
                VÀO RỪNG SĂN 3 SÓI <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {questStep === 1 && (
              <button
                onClick={handleClaimQuest1}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 hover:from-amber-400 transition flex items-center gap-1.5"
              >
                <Award className="w-4 h-4" /> TRẢ NHIỆM VỤ 1 (NHẬN 100 VÀNG)
              </button>
            )}

            {questStep === 2 && (
              <button
                onClick={onOpenCrafting}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 hover:from-cyan-400 transition flex items-center gap-1.5"
              >
                MỞ XƯỞNG CHẾ TẠO BAO TAY <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {questStep === 3 && (
              <button
                onClick={handleReceiveRingAndQuest3}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 hover:from-amber-400 transition flex items-center gap-1.5"
              >
                NHẬN NHẪN GỖ & MỞ TÚI ĐỒ KÍCH HOẠT DÒNG ẨN
              </button>
            )}

            {questStep >= 4 && (
              <button
                onClick={onOpenCanvas}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 hover:from-amber-400 transition flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" /> BẮT ĐẦU VẬN CÔNG XUẤT TRẬN
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sect Skills Showcase Panel */}
      <div className="relative z-10 w-full max-w-5xl my-4 bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-2xl backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 mb-4 gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-serif font-black text-amber-300 uppercase tracking-wide">
              BÍ KÍP VÕ HỌC NGŨ HÀNH 5 MÔN PHÁI
            </h3>
          </div>

          {/* Sect Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {sectList.map((sect) => {
              const isSelected = selectedSectTab === sect.name;
              return (
                <button
                  key={sect.name}
                  onClick={() => setSelectedSectTab(sect.name)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-serif font-bold transition flex items-center gap-1.5 ${
                    isSelected
                      ? `${sect.style} ring-2 ring-amber-400/50 scale-102 font-black shadow-lg`
                      : "bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <span>{sect.name}</span>
                  <span className="text-caption font-mono px-1 rounded border border-current opacity-80">
                    {sect.element}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Sect Attribute Scaling Card / Tooltip */}
        {(() => {
          const buff = getSectBuff(selectedSectTab);
          const isCurrentSect = profile.monPhai === selectedSectTab;
          return (
            <div className="bg-gradient-to-r from-amber-950/60 via-slate-900/80 to-purple-950/60 border border-amber-500/40 rounded-xl p-3.5 mb-4 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2 mb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-serif font-black text-amber-300 uppercase tracking-wide">
                    CỘNG HƯỞNG THUỘC TÍNH MÔN PHÁI: {buff.sectName} ({buff.element})
                  </h4>
                </div>
                {isCurrentSect ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-caption font-mono font-bold border border-emerald-500/40 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> ĐANG GIA NHẬP (BUFF KÍCH HOẠT)
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-caption font-mono border border-slate-700">
                    Môn Phái Khác
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-200 font-serif mb-2">
                ✨ <strong>Chỉ số Nội Công:</strong> {buff.title} — <span className="text-amber-300 font-bold">{buff.scalingDesc}</span>
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-caption font-mono">
                {buff.atkBonusPct > 0 && (
                  <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">⚔️ ATK Scaling:</span>
                    <span className="text-amber-300 font-bold">+{(buff.atkBonusPct * 100).toFixed(0)}%</span>
                  </div>
                )}
                {buff.hpBonusPct > 0 && (
                  <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">❤️ HP Scaling:</span>
                    <span className="text-emerald-400 font-bold">+{(buff.hpBonusPct * 100).toFixed(0)}%</span>
                  </div>
                )}
                {buff.defBonusPct > 0 && (
                  <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">🛡️ DEF Scaling:</span>
                    <span className="text-cyan-400 font-bold">+{(buff.defBonusPct * 100).toFixed(0)}%</span>
                  </div>
                )}
                {buff.critBonusPct > 0 && (
                  <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">⚡ CRIT Scaling:</span>
                    <span className="text-purple-400 font-bold">+{(buff.critBonusPct * 100).toFixed(0)}%</span>
                  </div>
                )}
                {buff.mpBonusPct > 0 && (
                  <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">💧 MP Scaling:</span>
                    <span className="text-sky-400 font-bold">+{(buff.mpBonusPct * 100).toFixed(0)}%</span>
                  </div>
                )}
                {buff.speedBonusPct > 0 && (
                  <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">👟 Tốc Độ:</span>
                    <span className="text-amber-200 font-bold">+{(buff.speedBonusPct * 100).toFixed(0)}%</span>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Skills Header & Resource Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
          <div>
            <h3 className="text-xs font-serif font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sword className="w-4 h-4 text-amber-400" /> BÍ KÍP VÕ HỌC & CHIÊU THỨC TRẤN PHÁI
            </h3>
            <p className="text-caption text-slate-400 font-mono">
              Tu luyện gia tăng cấp độ chiêu thức (+10% Uy Lực mỗi cấp, tối đa Cấp 10).
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="bg-amber-950/50 border border-amber-500/30 px-2.5 py-1 rounded-lg text-amber-300 flex items-center gap-1">
              💰 <strong className="text-amber-200">{profile.gold.toLocaleString()}</strong> Vàng
            </span>
            <span className="bg-cyan-950/50 border border-cyan-500/30 px-2.5 py-1 rounded-lg text-cyan-300 flex items-center gap-1">
              🌀 <strong className="text-cyan-200">{zhenQi.toLocaleString()}</strong> Chân Khí
            </span>
          </div>
        </div>

        {/* Skills List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {SectSkillSystem.getSkillsForSect(selectedSectTab).map((skill) => {
            const skillLevel = SectSkillSystem.getSkillLevel(skill.id);
            const isPlayerSect = profile.monPhai === selectedSectTab;
            const upgradeCost = SectSkillSystem.getSkillUpgradeCost(skillLevel);
            const isMaxLevel = skillLevel >= 10;
            const canAfford = profile.gold >= upgradeCost.gold && zhenQi >= upgradeCost.zhenQi;

            const effectiveDmgMult = (skill.damageMultiplier * (1 + (skillLevel - 1) * 0.12)).toFixed(2);
            const passiveBonus = skill.passiveEffect ? (skill.passiveEffect.statValue * (1 + (skillLevel - 1) * 0.1)).toFixed(0) : 0;

            return (
              <div
                key={skill.id}
                className={`p-3.5 rounded-xl border flex flex-col justify-between transition ${
                  skill.isPassive
                    ? "bg-slate-950/90 border-slate-800/90"
                    : "bg-slate-950/90 border-amber-500/20 hover:border-amber-400/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-serif font-bold text-amber-300 flex items-center gap-1">
                      {skill.isPassive ? "🛡️" : "⚔️"} {skill.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-caption font-mono font-black px-1.5 py-0.5 rounded border border-emerald-500/40 bg-emerald-950/60 text-emerald-300">
                        Cấp {skillLevel}/10
                      </span>
                      <span
                        className={`text-caption font-mono font-bold px-1.5 py-0.5 rounded border ${
                          skill.isPassive
                            ? "bg-purple-950/60 border-purple-500/40 text-purple-300"
                            : "bg-amber-950/60 border-amber-500/40 text-amber-300"
                        }`}
                      >
                        {skill.isPassive ? "BỊ ĐỘNG" : skill.category.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>

                  {/* Level progress bar */}
                  <div className="w-full bg-slate-900 rounded-full h-1.5 mb-2 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isMaxLevel
                          ? "bg-gradient-to-r from-amber-400 to-yellow-300"
                          : "bg-gradient-to-r from-emerald-500 to-cyan-400"
                      }`}
                      style={{ width: `${(skillLevel / 10) * 100}%` }}
                    />
                  </div>

                  <p className="text-caption text-slate-300 font-serif leading-snug mb-2">
                    {skill.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-900 space-y-2">
                  {!skill.isPassive ? (
                    <div className="flex items-center justify-between text-caption font-mono text-slate-400">
                      <span>⚡ MP: <strong className="text-cyan-300">{skill.mpCost}</strong></span>
                      <span>⏳ Hồi: <strong className="text-amber-300">{skill.cooldown}s</strong></span>
                      <span>💥 Uy lực: <strong className="text-rose-400">x{effectiveDmgMult}</strong></span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-caption font-mono text-slate-400">
                      <span>🛡️ Hiệu lực: <strong className="text-purple-300">+{passiveBonus}% {skill.passiveEffect?.statName}</strong></span>
                      <span>✨ Bị động vĩnh viễn</span>
                    </div>
                  )}

                  <div className="text-caption font-mono text-amber-400 font-semibold bg-amber-950/30 p-1.5 rounded border border-amber-500/20">
                    ✨ Hiệu ứng: {skill.specialEffect}
                  </div>

                  {/* Cultivation / Upgrade action */}
                  {isPlayerSect && (
                    <div className="pt-1">
                      {isMaxLevel ? (
                        <div className="w-full py-1 text-center text-caption font-mono font-bold text-amber-400/80 bg-amber-950/20 rounded border border-amber-500/20">
                          👑 ĐÃ ĐẠT CẢNH GIỚI VIÊN MÃN
                        </div>
                      ) : (
                        <button
                          onClick={() => handleUpgradeSkill(skill)}
                          className={`w-full py-1.5 px-2 rounded-lg font-serif font-bold text-caption flex items-center justify-center gap-1.5 transition cursor-pointer border shadow-sm ${
                            canAfford
                              ? "bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 border-amber-400 shadow-amber-950/40"
                              : "bg-slate-900 text-slate-500 border-slate-800 hover:border-slate-700"
                          }`}
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>Tu Luyện Thần Thông</span>
                          <span className="font-mono text-caption opacity-90">
                            ({upgradeCost.gold}💰 + {upgradeCost.zhenQi}🌀)
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3-Branch Sect Skill Tree */}
      <div className="relative z-10 w-full max-w-5xl my-2">
        <SectSkillTreePanel
          sect={selectedSectTab}
          isPlayerSect={profile.monPhai === selectedSectTab}
          playerLevel={effectiveLevel}
          playerGold={effectiveGold}
          zhenQi={zhenQi}
          unlockedNodeIds={storyState.unlockedSectNodes}
          onUnlockNode={handleUnlockTreeNode}
        />
      </div>

      {/* Toast Notification */}
      {showNotification && (
        <div className="relative z-10 max-w-md w-full bg-amber-950/90 border border-amber-400 p-3 rounded-xl text-center shadow-2xl mb-4 animate-fade-in">
          <p className="text-xs font-serif font-bold text-amber-200">{showNotification}</p>
          <button
            onClick={() => setShowNotification(null)}
            className="mt-2 text-caption text-amber-400 underline font-mono"
          >
            ĐÓNG THÔNG BÁO
          </button>
        </div>
      )}

      <StoryDialogueModal
        isOpen={Boolean(sectSceneMode)}
        onClose={() => setSectSceneMode(null)}
        mode={sectSceneMode}
        daoTam={storyState.daoTam}
        onSelectChoice={handleSectSceneChoice}
      />
    </div>
  );
};

export default MonphaiScreen;

import React from "react";
import { SectName } from "../types";
import {
  SectSkillSystem,
  SectSkillTreeNode,
  SectTreeBranch,
} from "../utils/SectSkillSystem";
import { playerStoryState } from "../utils/playerStoryState";
import { CheckCircle2, Lock, Sparkles, Swords, Shield, Zap } from "lucide-react";

interface SectSkillTreePanelProps {
  sect: SectName;
  isPlayerSect: boolean;
  playerLevel: number;
  playerGold: number;
  zhenQi: number;
  unlockedNodeIds: string[];
  onUnlockNode: (node: SectSkillTreeNode) => void;
}

const BRANCH_META: Record<
  SectTreeBranch,
  { title: string; subtitle: string; colorClass: string; icon: React.ReactNode }
> = {
  BAO_KICH: {
    title: "Nhánh I: Bạo Kích",
    subtitle: "Dồn sát thương & chí mạng, đánh đổi phòng ngự",
    colorClass: "border-rose-500/40 bg-rose-950/15 text-rose-300",
    icon: <Swords className="w-4 h-4 text-rose-400" />,
  },
  KHONG_CHE: {
    title: "Nhánh II: Khống Chế",
    subtitle: "Choáng & giảm hồi chiêu, đánh đổi MP hoặc sát thương gốc",
    colorClass: "border-cyan-500/40 bg-cyan-950/15 text-cyan-300",
    icon: <Zap className="w-4 h-4 text-cyan-400" />,
  },
  HO_THE: {
    title: "Nhánh III: Hộ Thể",
    subtitle: "Giáp, sinh lực & hút máu bền bỉ, đánh đổi sát thương bùng nổ",
    colorClass: "border-emerald-500/40 bg-emerald-950/15 text-emerald-300",
    icon: <Shield className="w-4 h-4 text-emerald-400" />,
  },
};

export const SectSkillTreePanel: React.FC<SectSkillTreePanelProps> = ({
  sect,
  isPlayerSect,
  playerLevel,
  playerGold,
  zhenQi,
  unlockedNodeIds,
  onUnlockNode,
}) => {
  const nodes = SectSkillSystem.getSkillTreeForSect(sect);
  const activeBonuses = SectSkillSystem.getActiveTreeBonuses(sect, unlockedNodeIds);
  const branches: SectTreeBranch[] = ["BAO_KICH", "KHONG_CHE", "HO_THE"];

  return (
    <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl tabular-nums">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-sm sm:text-base font-serif font-black text-amber-300 uppercase tracking-wide flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            NHÁNH TÂM PHÁP MÔN PHÁI ({sect}) — 3 HƯỚNG TU LUYỆN
          </h3>
          <p className="text-caption text-slate-400 mt-0.5">
            Mỗi tầng mang lại sức mạnh riêng kèm đánh đổi chiến thuật. Đã lĩnh ngộ:{" "}
            <strong className="text-amber-300">{activeBonuses.unlockedCount}/9</strong> tầng.
          </p>
        </div>

        {isPlayerSect && activeBonuses.unlockedCount > 0 && (
          <div className="flex flex-wrap gap-1.5 text-caption font-mono">
            {activeBonuses.atkPct !== 0 && (
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">
                ATK {activeBonuses.atkPct > 0 ? `+${activeBonuses.atkPct}%` : `${activeBonuses.atkPct}%`}
              </span>
            )}
            {activeBonuses.defPct !== 0 && (
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">
                DEF {activeBonuses.defPct > 0 ? `+${activeBonuses.defPct}%` : `${activeBonuses.defPct}%`}
              </span>
            )}
            {activeBonuses.hpPct !== 0 && (
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-emerald-300">
                HP {activeBonuses.hpPct > 0 ? `+${activeBonuses.hpPct}%` : `${activeBonuses.hpPct}%`}
              </span>
            )}
            {activeBonuses.cdReducePct > 0 && (
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-sky-300">
                CDR -{activeBonuses.cdReducePct}%
              </span>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {branches.map((branchKey) => {
          const meta = BRANCH_META[branchKey];
          const branchNodes = nodes
            .filter((n) => n.branch === branchKey)
            .sort((a, b) => a.tier - b.tier);

          return (
            <div
              key={branchKey}
              className={`rounded-xl border p-3.5 space-y-3 ${meta.colorClass}`}
            >
              <div className="border-b border-slate-800/70 pb-2">
                <div className="flex items-center gap-1.5 text-sm font-serif font-bold">
                  {meta.icon}
                  <span>{meta.title}</span>
                </div>
                <p className="text-caption text-slate-300 mt-0.5">{meta.subtitle}</p>
              </div>

              <div className="space-y-2.5">
                {branchNodes.map((node) => {
                  const unlocked = playerStoryState.hasFlag(`sect_node_${node.id}`) || unlockedNodeIds.includes(node.id);
                  const check = SectSkillSystem.canUnlockTreeNode(sect, node.id, {
                    level: playerLevel,
                    gold: playerGold,
                    zhenQi,
                    unlockedIds: unlockedNodeIds,
                  });

                  return (
                    <div
                      key={node.id}
                      className={`p-3 rounded-xl border bg-slate-950/85 space-y-2 ${
                        unlocked
                          ? "border-emerald-500/50"
                          : check.ok && isPlayerSect
                          ? "border-amber-500/50"
                          : "border-slate-800"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-serif font-bold text-slate-100">
                          Tầng {node.tier}: {node.name}
                        </span>
                        <span className="text-caption font-mono text-slate-400">
                          Lv {node.minLevel}+
                        </span>
                      </div>

                      <div className="text-caption font-semibold text-emerald-300">
                        + {node.effectText}
                      </div>
                      <div className="text-caption text-amber-300/90">
                        ⚖️ Đánh đổi: {node.tradeOffText}
                      </div>

                      {unlocked ? (
                        <div className="pt-1 flex items-center gap-1.5 text-caption font-bold text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Đã Lĩnh Ngộ</span>
                        </div>
                      ) : !isPlayerSect ? (
                        <div className="pt-1 flex items-center gap-1.5 text-caption text-slate-500">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Chỉ học được tại bổn phái</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => onUnlockNode(node)}
                          disabled={!check.ok}
                          className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-caption font-bold border transition flex items-center justify-center gap-1.5 ${
                            check.ok
                              ? "bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300 cursor-pointer"
                              : "bg-slate-900 text-slate-400 border-slate-800 cursor-not-allowed"
                          }`}
                        >
                          {check.ok ? (
                            <span>
                              Lĩnh Ngộ ({node.cost.gold}💰 + {node.cost.zhenQi}🌀)
                            </span>
                          ) : (
                            <span>{check.reason}</span>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SectSkillTreePanel;

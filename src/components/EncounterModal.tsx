import React, { useState } from "react";
import {
  EncounterEvent,
  EncounterChoice,
  EncounterRequirementContext,
  checkChoiceRequirements,
} from "../models/EncounterSystem";
import { MapPin, ChevronRight, Lock } from "lucide-react";
import { Modal } from "./ui/Modal";
import { questEventBus } from "../utils/questEventBus";

interface EncounterModalProps {
  encounter: EncounterEvent;
  requirementCtx?: EncounterRequirementContext;
  onClose: () => void;
  onApplyRewards: (
    rewards: EncounterChoice["rewards"],
    penalty: EncounterChoice["penalty"],
    effects?: EncounterChoice["effects"],
    consume?: EncounterChoice["consume"]
  ) => void;
}

export default function EncounterModal({
  encounter,
  requirementCtx,
  onClose,
  onApplyRewards,
}: EncounterModalProps) {
  const [selectedOutcome, setSelectedOutcome] = useState<string | null>(null);

  const effectiveCtx: EncounterRequirementContext = requirementCtx || {
    level: 1,
    gold: 0,
    stones: 0,
    herbs: 0,
    hpPills: 0,
    daoTam: 0,
    storyFlags: {},
  };

  const handleChoice = (choice: EncounterChoice) => {
    const check = checkChoiceRequirements(choice, effectiveCtx);
    if (!check.allowed) return;
    onApplyRewards(choice.rewards, choice.penalty, choice.effects, choice.consume);
    questEventBus.emit("ENCOUNTER", { encounterId: encounter.id, choiceId: choice.id });
    setSelectedOutcome(choice.outcomeText);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      panelClassName="bg-slate-950 border border-amber-500/50 rounded-2xl text-slate-100"
      title={
        <div className="flex items-center gap-3">
          <div className="text-3xl bg-amber-500/10 border border-amber-500/30 p-2 rounded-xl shrink-0">
            {encounter.icon}
          </div>
          <div className="min-w-0">
            <div className="text-title font-bold text-amber-300 truncate">{encounter.title}</div>
            <div className="text-caption text-slate-400 font-mono flex items-center gap-1 mt-0.5 font-normal">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Vị trí: {encounter.locationName}
            </div>
          </div>
        </div>
      }
    >
      <div className="p-5 sm:p-6 flex flex-col gap-5">
        {!selectedOutcome ? (
          <>
            <p className="text-body text-slate-300 leading-relaxed bg-slate-900/80 p-4 rounded-xl border border-slate-800 italic">
              "{encounter.description}"
            </p>

            <div className="space-y-2.5">
              <div className="text-caption font-bold text-slate-400 uppercase tracking-wider">
                Lựa Chọn Quyết Định:
              </div>
              {encounter.choices.map((choice) => {
                const check = checkChoiceRequirements(choice, effectiveCtx);
                const daoTamDelta = choice.effects?.daoTamDelta;

                return (
                  <button
                    key={choice.id}
                    onClick={() => handleChoice(choice)}
                    disabled={!check.allowed}
                    className={`w-full min-h-[44px] border p-3.5 rounded-xl text-body font-bold text-left transition flex items-center justify-between gap-3 shadow ${
                      check.allowed
                        ? "bg-slate-900 hover:bg-slate-800 border-slate-800 hover:border-amber-500/50 text-slate-200 cursor-pointer"
                        : "bg-slate-950/80 border-slate-800/70 text-slate-500 opacity-65 cursor-not-allowed"
                    }`}
                  >
                    <div className="space-y-1">
                      <div>{choice.text}</div>
                      <div className="flex flex-wrap items-center gap-2 text-caption font-mono">
                        {choice.reqText && (
                          <span className={check.allowed ? "text-emerald-400" : "text-rose-400"}>
                            {check.allowed ? `✓ ${choice.reqText}` : `🔒 ${check.reason || choice.reqText}`}
                          </span>
                        )}
                        {!choice.reqText && !check.allowed && check.reason && (
                          <span className="text-rose-400">🔒 {check.reason}</span>
                        )}
                        {daoTamDelta !== undefined && daoTamDelta !== 0 && (
                          <span className={daoTamDelta > 0 ? "text-emerald-300" : "text-rose-300"}>
                            {daoTamDelta > 0 ? `+${daoTamDelta}` : daoTamDelta} Đạo Tâm
                          </span>
                        )}
                        {choice.effects?.restoreHpPercent && (
                          <span className="text-cyan-300">Hồi {choice.effects.restoreHpPercent}% HP/MP</span>
                        )}
                        {choice.effects?.shopDiscountPct && (
                          <span className="text-amber-300">Giảm giá Cửa Hàng -{choice.effects.shopDiscountPct}%</span>
                        )}
                      </div>
                    </div>
                    {check.allowed ? (
                      <ChevronRight className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="bg-amber-500/10 border border-amber-500/40 p-4 rounded-xl text-body text-amber-200 leading-relaxed font-mono">
              ✨ {selectedOutcome}
            </div>

            <button
              onClick={onClose}
              className="w-full min-h-[44px] bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3 rounded-xl text-body transition shadow-lg cursor-pointer"
            >
              Tiếp Tục Hành Trình
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

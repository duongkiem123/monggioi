import React, { useState } from "react";
import { EncounterEvent, EncounterChoice } from "../models/EncounterSystem";
import { Sparkles, MapPin, ChevronRight, X } from "lucide-react";

interface EncounterModalProps {
  encounter: EncounterEvent;
  onClose: () => void;
  onApplyRewards: (rewards: EncounterChoice["rewards"], penalty: EncounterChoice["penalty"]) => void;
}

export default function EncounterModal({ encounter, onClose, onApplyRewards }: EncounterModalProps) {
  const [selectedOutcome, setSelectedOutcome] = useState<string | null>(null);

  const handleChoice = (choice: EncounterChoice) => {
    onApplyRewards(choice.rewards, choice.penalty);
    setSelectedOutcome(choice.outcomeText);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-slate-950 text-slate-100 rounded-2xl border border-amber-500/50 p-6 shadow-2xl max-w-xl w-full flex flex-col gap-5 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 p-1 rounded-lg bg-slate-900 border border-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title Header */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4 pr-8">
          <div className="text-4xl bg-amber-500/10 border border-amber-500/30 p-2.5 rounded-2xl">
            {encounter.icon}
          </div>
          <div>
            <h3 className="text-lg font-bold text-amber-300 flex items-center gap-2">
              {encounter.title}
            </h3>
            <div className="text-xs text-slate-400 font-mono flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-amber-400" /> Vị trí: {encounter.locationName}
            </div>
          </div>
        </div>

        {/* Story Description */}
        {!selectedOutcome ? (
          <>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/80 p-4 rounded-xl border border-slate-800 italic">
              "{encounter.description}"
            </p>

            {/* Choices */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lựa Chọn Quyết Định:</div>
              {encounter.choices.map((choice) => (
                <button
                  key={choice.id}
                  onClick={() => handleChoice(choice)}
                  className="w-full bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 p-3.5 rounded-xl text-xs font-bold text-slate-200 text-left transition flex items-center justify-between gap-3 shadow"
                >
                  <div className="space-y-0.5">
                    <div>{choice.text}</div>
                    {choice.reqText && <div className="text-xxs text-amber-400 font-mono">{choice.reqText}</div>}
                  </div>
                  <ChevronRight className="w-4 h-4 text-amber-400 shrink-0" />
                </button>
              ))}
            </div>
          </>
        ) : (
          /* Outcome View */
          <div className="space-y-4">
            <div className="bg-amber-500/10 border border-amber-500/40 p-4 rounded-xl text-xs text-amber-200 leading-relaxed font-mono">
              ✨ {selectedOutcome}
            </div>

            <button
              onClick={onClose}
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3 rounded-xl text-xs transition shadow-lg"
            >
              Tiếp Tục Hành Trình
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

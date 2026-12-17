import React, { useState, useEffect } from "react";
import { petManager, Mount, Pet } from "../models/PetSystem";
import { ElementType } from "../types";
import { getPetSynergy } from "../utils/petSynergy";
import { soundEffects } from "../utils/SoundEffects";
import { Sparkles, Heart, Shield, Sword, Zap, Navigation, Award, ChevronRight, Utensils, Bell, Info } from "lucide-react";
import { PetExpeditionScreen } from "./PetExpeditionScreen";

interface PetScreenProps {
  onClose?: () => void;
  onAddMessage?: (msg: string) => void;
  playerElement?: ElementType;
  playerLevel?: number;
  onAddRewards?: (exp: number, gold: number, stones: number, herbs: number, items: any[]) => void;
}

/* ================= EVOLUTION EXPLOSION PARTICLE EMITTER ================= */
function PetEvolutionExplosion({ trigger }: { trigger: boolean }) {
  if (!trigger) return null;
  const particles = Array.from({ length: 28 }, (_, i) => {
    const angle = (i * 360) / 28 + (Math.random() * 10 - 5);
    const dist = 60 + Math.random() * 85;
    const rad = (angle * Math.PI) / 180;
    const dx = Math.cos(rad) * dist;
    const dy = Math.sin(rad) * dist;
    const size = 6 + Math.random() * 10;
    const colors = ["#fbbf24", "#34d399", "#f472b6", "#38bdf8", "#eab308", "#a855f7"];
    const color = colors[i % colors.length];

    return { id: i, dx, dy, size, color };
  });

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-30">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full animate-evolution-burst"
          style={{
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            ["--tw-translate-x" as string]: `${p.dx}px`,
            ["--tw-translate-y" as string]: `${p.dy}px`,
          }}
        />
      ))}
    </div>
  );
}

/* ================= SYNERGY DISPLAY COMPONENT ================= */
function PetSynergyDisplay({
  pet,
  playerElement = ElementType.KIM,
}: {
  pet: Pet;
  playerElement?: ElementType;
}) {
  const synergy = getPetSynergy(pet.id, playerElement);
  const isSame = synergy.synergyType === "SAME_ELEMENT";
  const isGenerating = synergy.synergyType === "GENERATING_ELEMENT";

  const statBars = [
    { label: "Tấn Công (ATK)", pct: Math.round(synergy.bonusAtkPct * 100), color: "from-amber-500 to-yellow-400", icon: <Sword className="w-3.5 h-3.5 text-amber-400" /> },
    { label: "Phòng Thủ (DEF)", pct: Math.round(synergy.bonusDefPct * 100), color: "from-blue-500 to-cyan-400", icon: <Shield className="w-3.5 h-3.5 text-cyan-400" /> },
    { label: "Sinh Lực (HP)", pct: Math.round(synergy.bonusHpPct * 100), color: "from-emerald-500 to-green-400", icon: <Heart className="w-3.5 h-3.5 text-emerald-400" /> },
    { label: "Bạo Kích (CRIT)", pct: Math.round(synergy.bonusCritPct * 100), color: "from-purple-500 to-pink-400", icon: <Zap className="w-3.5 h-3.5 text-purple-400" /> },
  ];

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Cộng Hưởng Ngũ Hành Linh Căn</h4>
            <p className="text-[10px] text-slate-400">Linh Thú {pet.element} ⚡ Linh Căn {playerElement}</p>
          </div>
        </div>

        <span
          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shadow-sm ${
            isSame
              ? "animate-pet-synergy-same border-amber-400/80 text-amber-300 bg-amber-500/10"
              : isGenerating
              ? "animate-pet-synergy-generating border-emerald-400/80 text-emerald-300 bg-emerald-500/10"
              : "animate-pet-synergy-neutral border-cyan-400/70 text-cyan-300 bg-cyan-500/10"
          }`}
        >
          {synergy.synergyName}
        </span>
      </div>

      {/* Animated Stat Boost Bars */}
      <div className="grid grid-cols-2 gap-2.5">
        {statBars.map((st, idx) => (
          <div key={idx} className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="flex items-center gap-1 text-slate-300 font-semibold">
                {st.icon} {st.label}
              </span>
              <span className="font-bold text-amber-300">+{st.pct}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className={`h-full bg-gradient-to-r ${st.color} transition-all duration-500 rounded-full shadow-sm`}
                style={{ width: `${Math.min(100, Math.max(10, st.pct * 2))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-slate-400 leading-relaxed italic border-t border-slate-800/60 pt-2">
        💡 {synergy.description}
      </p>
    </div>
  );
}

/* ================= HOVER SYNERGY PREVIEW TOOLTIP ================= */
function SynergyPreviewTooltip({
  pet,
  playerElement = ElementType.KIM,
}: {
  pet: Pet;
  playerElement?: ElementType;
}) {
  const synergy = getPetSynergy(pet.id, playerElement);

  return (
    <div className="mt-1 w-full bg-slate-900/95 border border-amber-500/40 rounded-lg p-2.5 shadow-lg space-y-1.5 animate-fade-in pointer-events-none">
      <div className="flex items-center justify-between border-b border-slate-800 pb-1">
        <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" /> Dự Kiến Cộng Hưởng
        </span>
        <span
          className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold border"
          style={{ color: synergy.synergyColor, backgroundColor: `${synergy.synergyColor}18`, borderColor: synergy.synergyColor }}
        >
          {synergy.synergyName}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10px] font-mono tabular-nums">
        <div className="flex justify-between text-slate-300">
          <span>ATK:</span>
          <span className="text-amber-300 font-bold">+{Math.round(synergy.bonusAtkPct * 100)}%</span>
        </div>
        <div className="flex justify-between text-slate-300">
          <span>DEF:</span>
          <span className="text-cyan-300 font-bold">+{Math.round(synergy.bonusDefPct * 100)}%</span>
        </div>
        <div className="flex justify-between text-slate-300">
          <span>HP:</span>
          <span className="text-emerald-300 font-bold">+{Math.round(synergy.bonusHpPct * 100)}%</span>
        </div>
        <div className="flex justify-between text-slate-300">
          <span>CRIT:</span>
          <span className="text-purple-300 font-bold">+{Math.round(synergy.bonusCritPct * 100)}%</span>
        </div>
      </div>
      <div className="text-[9px] text-slate-400 pt-1 border-t border-slate-800 flex items-center justify-between font-mono">
        <span>Linh Thú ({pet.element})</span>
        <span className="text-amber-400 font-bold">➔</span>
        <span>Linh Căn ({playerElement})</span>
      </div>
    </div>
  );
}

function getPetRarityBorderColor(stage: number): {
  borderClass: string;
  badgeBg: string;
  textClass: string;
  rarityName: string;
} {
  switch (stage) {
    case 0:
      return {
        borderClass: "border-slate-700/80 bg-slate-950/80 shadow-slate-950/50",
        badgeBg: "bg-slate-800 text-slate-300 border-slate-700",
        textClass: "text-slate-300",
        rarityName: "Sơ Cấp (Phổ Thông)",
      };
    case 1:
      return {
        borderClass: "border-cyan-500/80 bg-cyan-950/25 shadow-cyan-500/20 ring-1 ring-cyan-500/40",
        badgeBg: "bg-cyan-500/20 text-cyan-300 border-cyan-400/50",
        textClass: "text-cyan-300",
        rarityName: "Trung Cấp (Linh Thú)",
      };
    case 2:
      return {
        borderClass: "border-purple-500/90 bg-purple-950/30 shadow-purple-500/30 ring-2 ring-purple-500/60 animate-pulse",
        badgeBg: "bg-purple-500/25 text-purple-300 border-purple-400/60",
        textClass: "text-purple-300",
        rarityName: "Cao Cấp (Thần Cổ)",
      };
    case 3:
    default:
      return {
        borderClass: "border-amber-400 bg-amber-950/35 shadow-amber-500/50 ring-2 ring-amber-400/80 animate-pet-mastery-evolved",
        badgeBg: "bg-amber-500/30 text-amber-300 border-amber-400/80",
        textClass: "text-amber-300",
        rarityName: "Cực Hạn (Thần Thoại)",
      };
  }
}

export default function PetScreen({
  onClose,
  onAddMessage,
  playerElement = ElementType.KIM,
  playerLevel = 1,
  onAddRewards,
}: PetScreenProps) {
  const [activeSubTab, setActiveSubTab] = useState<"MOUNTS" | "PETS" | "EXPEDITIONS">("MOUNTS");
  const [mounts, setMounts] = useState<Mount[]>(petManager.getMounts());
  const [pets, setPets] = useState<Pet[]>(petManager.getPets());
  const [activeMount, setActiveMount] = useState<Mount | null>(petManager.getActiveMount());
  const [activePet, setActivePet] = useState<Pet | null>(petManager.getActivePet());
  const [isMounted, setIsMounted] = useState<boolean>(petManager.getIsMounted());

  const [selectedPet, setSelectedPet] = useState<Pet>(pets[0]);
  const [hoveredPetId, setHoveredPetId] = useState<string | null>(null);

  const [triggerExplosion, setTriggerExplosion] = useState<boolean>(false);
  const [isEvolving, setIsEvolving] = useState<boolean>(false);
  const [rankUpTransition, setRankUpTransition] = useState<{
    active: boolean;
    petName: string;
    petIcon: string;
    oldStage: number;
    newStage: number;
    oldRarityName: string;
    newRarityName: string;
  } | null>(null);

  const [notificationToast, setNotificationToast] = useState<{
    title: string;
    message: string;
    stats: string;
  } | null>(null);

  // Training Stamina Recovery map & passive recovery timer
  const [trainingStaminaMap, setTrainingStaminaMap] = useState<Record<string, number>>({});
  const [showDetailedSynergy, setShowDetailedSynergy] = useState<boolean>(false);

  useEffect(() => {
    // Initialize stamina for pets
    const initialStamina: Record<string, number> = {};
    pets.forEach((p) => {
      initialStamina[p.id] = Math.min(100, 70 + p.level * 2 + (p.affection % 30));
    });
    setTrainingStaminaMap(initialStamina);

    // Passive leveling stamina recovery interval (+1% every 1.5s)
    const interval = setInterval(() => {
      setTrainingStaminaMap((prev) => {
        const next = { ...prev };
        let updated = false;
        Object.keys(next).forEach((id) => {
          if (next[id] < 100) {
            next[id] = Math.min(100, next[id] + 1);
            updated = true;
          }
        });
        return updated ? next : prev;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  const refreshData = () => {
    setMounts([...petManager.getMounts()]);
    const updatedPets = petManager.getPets();
    setPets([...updatedPets]);
    setActiveMount(petManager.getActiveMount());
    setActivePet(petManager.getActivePet());
    setIsMounted(petManager.getIsMounted());

    const found = updatedPets.find((p) => p.id === selectedPet.id);
    if (found) setSelectedPet(found);
  };

  const handleToggleRide = () => {
    const res = petManager.toggleRideMount();
    if (onAddMessage) onAddMessage(res.message);
    refreshData();
  };

  const handleSelectMount = (id: string) => {
    const res = petManager.setActiveMount(id);
    if (onAddMessage) onAddMessage(res.message);
    refreshData();
  };

  const handleSelectPet = (id: string) => {
    const res = petManager.setActivePet(id);
    if (onAddMessage) onAddMessage(res.message);
    refreshData();
  };

  const handleFeed = (foodType: "NORMAL" | "RARE" | "EPIC") => {
    if (!selectedPet) return;
    const oldStage = selectedPet.evolutionStage;
    
    // Activate magical evolution shimmer overlay effect
    setIsEvolving(true);
    setTimeout(() => setIsEvolving(false), 2500);

    const res = petManager.feedPet(selectedPet.id, foodType);

    if (onAddMessage) onAddMessage(res.message);
    refreshData();

    // Check if pet evolved to new stage
    const updatedPets = petManager.getPets();
    const updatedPet = updatedPets.find((p) => p.id === selectedPet.id);
    if (updatedPet && updatedPet.evolutionStage > oldStage) {
      soundEffects.playChime(); // Play celestial chime sound effect!
      setTriggerExplosion(true);
      setTimeout(() => setTriggerExplosion(false), 1800);

      const oldRarity = getPetRarityBorderColor(oldStage);
      const newRarity = getPetRarityBorderColor(updatedPet.evolutionStage);

      setRankUpTransition({
        active: true,
        petName: updatedPet.name,
        petIcon: updatedPet.icon,
        oldStage,
        newStage: updatedPet.evolutionStage,
        oldRarityName: oldRarity.rarityName,
        newRarityName: newRarity.rarityName,
      });

      setTimeout(() => setRankUpTransition(null), 3600);

      const isMax = updatedPet.evolutionStage >= 3;
      const toastData = {
        title: isMax ? "🏆 ĐẠT MỐC TIẾN HÓA CỰC ĐẠI!" : "🎉 LINH THÚ THĂNG HẠNG TIẾN HÓA!",
        message: `Linh thú [${updatedPet.name}] đột phá cấp độ, thăng hạng phẩm chất từ ${oldRarity.rarityName} ➔ ${newRarity.rarityName}!`,
        stats: `Giai đoạn ${updatedPet.evolutionStage}: Gia tăng +30% ATK, +25% DEF, +20% HP & viền linh thú nâng cấp sang ${newRarity.rarityName}!`,
      };
      setNotificationToast(toastData);
      if (onAddMessage) onAddMessage(toastData.message + " " + toastData.stats);
    }
  };

  const triggerManualExplosion = () => {
    setIsEvolving(true);
    setTimeout(() => setIsEvolving(false), 2500);
    setTriggerExplosion(true);
    setTimeout(() => setTriggerExplosion(false), 1600);
  };

  const getEvolutionProgress = (level: number, stage: number) => {
    if (stage === 1) {
      const target = 10;
      const pct = Math.min(100, Math.round((level / target) * 100));
      return { current: level, target: 10, pct, label: "Mốc Tiến Hóa Giai Đoạn 2 (Cấp 10)" };
    } else if (stage === 2) {
      const target = 25;
      const pct = Math.min(100, Math.round(((level - 10) / (target - 10)) * 100));
      return { current: level, target: 25, pct, label: "Mốc Tiến Hóa Giai Đoạn 3 (Cấp 25)" };
    } else {
      return { current: level, target: 25, pct: 100, label: "Đã Tiến Hóa Cực Đại (Giai Đoạn 3)" };
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-4 sm:p-6 shadow-2xl max-w-5xl mx-auto flex flex-col gap-5 animate-fade-in relative overflow-hidden">
      {/* Subtle Magical Evolution Shimmer Overlay */}
      {isEvolving && <div className="animate-pet-shimmer-overlay rounded-2xl" />}

      {/* System Notification Toast */}
      {notificationToast && (
        <div className="fixed bottom-5 right-4 sm:right-6 left-4 sm:left-auto z-[85] bg-slate-900 border-2 border-amber-400 rounded-2xl p-4 shadow-2xl sm:max-w-sm animate-fade-in flex items-start gap-3 backdrop-blur-lg">
          <div className="p-2.5 bg-amber-500/20 rounded-xl text-amber-300 border border-amber-500/40 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="text-xs font-bold text-amber-300 uppercase tracking-wide flex items-center justify-between">
              <span>THÔNG BÁO TIẾN HÓA</span>
              <button onClick={() => setNotificationToast(null)} className="text-slate-400 hover:text-slate-200 text-xs font-bold cursor-pointer">✕</button>
            </div>
            <div className="text-xs font-semibold text-slate-100">{notificationToast.title}</div>
            <div className="text-[11px] text-slate-300 leading-snug">{notificationToast.message}</div>
            <div className="text-[10px] text-amber-400 font-mono font-bold pt-1 border-t border-slate-800/80">{notificationToast.stats}</div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
            <Sparkles className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-amber-300 tracking-wide flex items-center gap-2">
              THÚ CƯỠI & LINH THÚ THẦN THOẠI
            </h2>
            <p className="text-xs text-slate-400">
              Cưỡi thần thú di chuyển siêu tốc độ, cho linh thú ăn để tiến hóa và xuất chiến hỗ trợ bệ hạ!
            </p>
          </div>
        </div>

        {/* Quick Mounted Indicator & Ride Button */}
        <div className="flex items-center gap-3 bg-slate-900 p-2 rounded-xl border border-slate-800">
          <div className="text-xs font-mono">
            <div className="text-slate-400 text-xxs">Thú Cưỡi Hiện Tại</div>
            <div className="text-amber-300 font-bold flex items-center gap-1">
              <span>{activeMount ? activeMount.icon : "🚫"}</span>
              <span>{activeMount ? activeMount.name : "Chưa cưỡi"}</span>
            </div>
          </div>
          <button
            onClick={handleToggleRide}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              isMounted
                ? "bg-rose-500 hover:bg-rose-600 text-slate-950"
                : "bg-amber-500 hover:bg-amber-600 text-slate-950"
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            {isMounted ? "Xuống Thú" : "Cưỡi Ngay"}
          </button>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab("MOUNTS")}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === "MOUNTS"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200"
          }`}
        >
          🐎 THÚ CƯỠI ({mounts.length})
        </button>
        <button
          onClick={() => setActiveSubTab("PETS")}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === "PETS"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
              : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200"
          }`}
        >
          🐾 LINH THÚ TRỢ CHIẾN ({pets.length})
        </button>
        <button
          onClick={() => setActiveSubTab("EXPEDITIONS")}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === "EXPEDITIONS"
              ? "bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-lg shadow-purple-500/20"
              : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200"
          }`}
        >
          🗺️ LINH THÚ TẦM BẢO (OFFLINE)
        </button>
      </div>

      {/* Mounts Subscreen */}
      {activeSubTab === "MOUNTS" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {mounts.map((m) => {
            const isSelected = activeMount?.id === m.id;
            return (
              <div
                key={m.id}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-4 transition ${
                  isSelected
                    ? "bg-slate-900 border-amber-500/60 ring-1 ring-amber-500/40"
                    : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-4xl bg-slate-950 p-2 rounded-xl border border-slate-800">{m.icon}</span>
                    <span className="text-xs px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono font-bold">
                      +{Math.round((m.speedMultiplier - 1) * 100)}% Tốc Độ
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-100">{m.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{m.description}</p>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between">
                  <span className="text-xxs text-slate-400 font-mono">
                    {m.isFlying ? "🚀 Bay Cực Nhanh" : "🐎 Chạy Trên Đất"}
                  </span>

                  {isSelected ? (
                    <span className="text-xs px-3 py-1 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold">
                      Đang Chọn
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSelectMount(m.id)}
                      className="text-xs px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold transition border border-slate-700"
                    >
                      Chọn Cưỡi
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pets Subscreen */}
      {activeSubTab === "PETS" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left Pet List */}
          <div className="md:col-span-5 space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {pets.map((pet) => {
              const isSelected = selectedPet.id === pet.id;
              const isActivePet = activePet?.id === pet.id;
              const evoProg = getEvolutionProgress(pet.level, pet.evolutionStage);
              const isMasteryEvolved = evoProg.pct === 100;
              const rarityStyle = getPetRarityBorderColor(pet.evolutionStage);
              const isLegendary = pet.evolutionStage >= 2;

              return (
                <div
                  key={pet.id}
                  onClick={() => setSelectedPet(pet)}
                  onMouseEnter={() => setHoveredPetId(pet.id)}
                  onMouseLeave={() => setHoveredPetId(null)}
                  className={`p-3 rounded-xl border transition cursor-pointer flex flex-col gap-2 relative ${
                    isLegendary ? "pet-card-legendary-border" : ""
                  } ${
                    isSelected
                      ? `ring-2 ring-emerald-400/80 shadow-lg ${rarityStyle.borderClass}`
                      : `${rarityStyle.borderClass} hover:border-slate-500`
                  }`}
                >
                  {/* Hover Synergy Preview Tooltip */}
                  {hoveredPetId === pet.id && (
                    <SynergyPreviewTooltip pet={pet} playerElement={playerElement} />
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`text-3xl bg-slate-950 p-2 rounded-xl border border-slate-800 transition-all ${isMasteryEvolved ? "animate-pet-mastery-evolved ring-1 ring-amber-400/50" : ""}`}>
                        {pet.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-100">{pet.name}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                            isMasteryEvolved ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "bg-slate-800 text-emerald-400"
                          }`}>
                            GĐ {pet.evolutionStage}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 font-mono mt-0.5">
                          Cấp {pet.level} | Thân thiết: {pet.affection}/100
                        </div>
                      </div>
                    </div>

                    {isActivePet && (
                      <span className="text-xxs px-2 py-1 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold shrink-0">
                        Đang Trợ Chiến
                      </span>
                    )}
                  </div>

                  {/* Evolution Stage Mini Progress Bar in List Card */}
                  <div className="w-full bg-slate-950/90 p-2 rounded-lg border border-slate-800/80 space-y-1">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-amber-400 font-semibold flex items-center gap-1">
                        <Award className="w-3 h-3 text-amber-400" /> Tiến Hóa GĐ {pet.evolutionStage}
                      </span>
                      <span className="text-amber-300 font-bold">{evoProg.pct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 via-rose-500 to-purple-500 animate-evolution-bar transition-all duration-300"
                        style={{ width: `${evoProg.pct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Pet Detail & Feeding */}
          <div className={`md:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-5 relative ${
            selectedPet && selectedPet.evolutionStage >= 2 ? "pet-card-legendary-border" : ""
          }`}>
            {selectedPet ? (() => {
              const evoProg = getEvolutionProgress(selectedPet.level, selectedPet.evolutionStage);
              const isMasteryEvolved = evoProg.pct === 100;
              const petSynergy = getPetSynergy(selectedPet.id, playerElement);
              const isSynergyActive = petSynergy.synergyType !== "NONE";
              const staminaVal = trainingStaminaMap[selectedPet.id] ?? Math.min(100, 70 + selectedPet.level * 2);

              const hoveredPet = hoveredPetId ? pets.find((p) => p.id === hoveredPetId) : null;
              const isHoveredInactivePet = hoveredPet && (!activePet || hoveredPet.id !== activePet.id);
              const projectedSynergy = isHoveredInactivePet ? getPetSynergy(hoveredPet.id, playerElement) : null;
              const activeSynergy = activePet ? getPetSynergy(activePet.id, playerElement) : null;

              const activeSynergiesCount = [
                petSynergy.synergyType !== "NEUTRAL" && petSynergy.synergyType !== "NONE" ? 1 : 0,
                petSynergy.bonusAtkPct > 0 ? 1 : 0,
                petSynergy.bonusCritPct > 0 ? 1 : 0,
                petSynergy.bonusDefPct > 0 ? 1 : 0,
                petSynergy.bonusHpPct > 0 ? 1 : 0,
              ].reduce((a, b) => a + b, 0);

              return (
                <div className="space-y-4 relative">
                  {/* Particle Explosion Emitter overlay when evolution triggers */}
                  <PetEvolutionExplosion trigger={triggerExplosion} />

                  {/* PROJECTED SYNERGY OVERLAY BANNER FOR HOVERED INACTIVE PET */}
                  {isHoveredInactivePet && hoveredPet && projectedSynergy && (() => {
                    const proj = projectedSynergy;
                    const curr = activeSynergy;
                    const atkDiff = proj.bonusAtkPct - (curr?.bonusAtkPct || 0);
                    const defDiff = proj.bonusDefPct - (curr?.bonusDefPct || 0);
                    const hpDiff = proj.bonusHpPct - (curr?.bonusHpPct || 0);
                    const critDiff = proj.bonusCritPct - (curr?.bonusCritPct || 0);

                    return (
                      <div className="w-full bg-gradient-to-r from-emerald-950/95 via-slate-950 to-emerald-950/95 border-2 border-emerald-400/90 rounded-xl p-3 space-y-2 shadow-2xl shadow-emerald-500/20 animate-fade-in font-mono text-xs relative z-30">
                        <div className="flex items-center justify-between border-b border-emerald-500/40 pb-1.5">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
                            <span className="font-serif font-bold text-emerald-300 text-xs uppercase tracking-wide">
                              🔮 DỰ PHÓNG CỘNG HƯỞNG KHI THAY THẾ LINH THÚ [{hoveredPet.name}]
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 font-bold text-[10px]">
                            {proj.synergyName} (x{proj.synergyMultiplier.toFixed(2)})
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                          <div className="bg-slate-900/90 p-1.5 rounded-lg border border-slate-800 flex flex-col gap-0.5">
                            <span className="text-slate-400 text-[10px]">⚔️ Tấn Công:</span>
                            <div className="flex items-center justify-between font-bold">
                              <span className="text-emerald-400">+{(proj.bonusAtkPct * 100).toFixed(0)}%</span>
                              {atkDiff !== 0 && (
                                <span className={`text-[10px] ${atkDiff > 0 ? "text-emerald-300" : "text-rose-400"}`}>
                                  {atkDiff > 0 ? `▲+${(atkDiff * 100).toFixed(0)}%` : `▼${(atkDiff * 100).toFixed(0)}%`}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="bg-slate-900/90 p-1.5 rounded-lg border border-slate-800 flex flex-col gap-0.5">
                            <span className="text-slate-400 text-[10px]">🛡️ Phòng Thủ:</span>
                            <div className="flex items-center justify-between font-bold">
                              <span className="text-cyan-400">+{(proj.bonusDefPct * 100).toFixed(0)}%</span>
                              {defDiff !== 0 && (
                                <span className={`text-[10px] ${defDiff > 0 ? "text-emerald-300" : "text-rose-400"}`}>
                                  {defDiff > 0 ? `▲+${(defDiff * 100).toFixed(0)}%` : `▼${(defDiff * 100).toFixed(0)}%`}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="bg-slate-900/90 p-1.5 rounded-lg border border-slate-800 flex flex-col gap-0.5">
                            <span className="text-slate-400 text-[10px]">❤️ Sinh Lực:</span>
                            <div className="flex items-center justify-between font-bold">
                              <span className="text-rose-400">+{(proj.bonusHpPct * 100).toFixed(0)}%</span>
                              {hpDiff !== 0 && (
                                <span className={`text-[10px] ${hpDiff > 0 ? "text-emerald-300" : "text-rose-400"}`}>
                                  {hpDiff > 0 ? `▲+${(hpDiff * 100).toFixed(0)}%` : `▼${(hpDiff * 100).toFixed(0)}%`}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="bg-slate-900/90 p-1.5 rounded-lg border border-slate-800 flex flex-col gap-0.5">
                            <span className="text-slate-400 text-[10px]">⚡ Bạo Kích:</span>
                            <div className="flex items-center justify-between font-bold">
                              <span className="text-purple-400">+{(proj.bonusCritPct * 100).toFixed(0)}%</span>
                              {critDiff !== 0 && (
                                <span className={`text-[10px] ${critDiff > 0 ? "text-emerald-300" : "text-rose-400"}`}>
                                  {critDiff > 0 ? `▲+${(critDiff * 100).toFixed(0)}%` : `▼${(critDiff * 100).toFixed(0)}%`}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Pet Header */}
                  <div className="flex items-start gap-4 border-b border-slate-800 pb-4">
                    <div className="flex flex-col items-center gap-2">
                      {/* Glowing Evolved Badge label above pet sprite */}
                      {isMasteryEvolved && (
                        <div
                          onClick={triggerManualExplosion}
                          className="badge-legendary-evolved border border-amber-400/90 text-amber-300 bg-gradient-to-r from-amber-500/25 via-yellow-400/20 to-amber-500/25 shadow-lg shadow-amber-500/20 px-3 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 uppercase tracking-wider cursor-pointer hover:scale-105 transition"
                          title="Click để kích hoạt hiệu ứng Nổ Năng Lượng Thần Thoại!"
                        >
                          <Sparkles className="w-3 h-3 text-amber-300 animate-spin" />
                          EVOLVED GĐ {selectedPet.evolutionStage}
                        </div>
                      )}

                      {/* Small Synergy Counter Label next to active pet avatar */}
                      <div
                        onClick={() => {
                          setShowDetailedSynergy(!showDetailedSynergy);
                          soundEffects.playClick();
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/90 border shadow-md text-[10px] font-mono font-bold cursor-pointer transition ${
                          isHoveredInactivePet
                            ? "border-emerald-400 bg-emerald-500/20 text-emerald-300 ring-2 ring-emerald-400/80 animate-pulse"
                            : "border-amber-500/50 text-amber-300 hover:bg-amber-500/10"
                        }`}
                        title="Click để bật/tắt xem bảng chi tiết chỉ số cộng hưởng!"
                      >
                        <Zap className={`w-3 h-3 ${isHoveredInactivePet ? "text-emerald-400" : "text-amber-400"} animate-pulse`} />
                        <span>Synergy:</span>
                        {isHoveredInactivePet && hoveredPet && projectedSynergy ? (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-200 font-extrabold border border-emerald-400/80">
                            ⚡ Dự phóng [{hoveredPet.name}]: {projectedSynergy.synergyName} (x{projectedSynergy.synergyMultiplier.toFixed(2)})
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-extrabold border border-amber-400/40">
                            {activeSynergiesCount} Active
                          </span>
                        )}
                      </div>

                      {/* Pet Avatar Container with hover tooltip & click toggle */}
                      <div
                        onClick={() => {
                          setShowDetailedSynergy(!showDetailedSynergy);
                          soundEffects.playClick();
                        }}
                        className={`group relative text-5xl bg-slate-950 p-3.5 rounded-2xl border border-slate-800 shadow-inner flex items-center justify-center transition-all cursor-pointer hover:border-amber-400/80 hover:scale-105 ${
                          isMasteryEvolved ? "animate-pet-mastery-evolved ring-2 ring-amber-400/80 shadow-amber-500/20" : ""
                        } ${
                          isSynergyActive ? "animate-pet-synergy-active" : ""
                        }`}
                        title="Click vào Linh Thú để bật/tắt xem bảng chi tiết chỉ số cộng hưởng Ngũ Hành!"
                      >
                        <span>{selectedPet.icon}</span>

                        {/* Info Icon Floating Badge */}
                        <div className="absolute -top-1.5 -left-1.5 bg-slate-900 border border-amber-400/70 text-amber-300 rounded-full p-1 shadow-md hover:bg-amber-500 hover:text-slate-950 transition">
                          <Info className="w-3 h-3" />
                        </div>

                        {isMasteryEvolved && (
                          <span className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded-full shadow-md animate-pulse">
                            MAX EVO
                          </span>
                        )}

                        {/* Hover Tooltip displaying summary of active synergy bonuses */}
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 hidden group-hover:flex flex-col z-50 w-60 p-3 bg-slate-950/95 border-2 border-amber-400/80 rounded-xl shadow-2xl text-xs font-sans text-slate-200 backdrop-blur-md pointer-events-none transition-all">
                          <div className="font-serif font-bold text-amber-300 flex items-center justify-between pb-1 mb-1.5 border-b border-slate-800">
                            <span className="flex items-center gap-1">
                              <Zap className="w-3.5 h-3.5 text-amber-400" /> TỔNG QUAN CỘNG HƯỞNG
                            </span>
                            <span className="text-[10px] text-emerald-400 font-mono font-bold">
                              {petSynergy.synergyName}
                            </span>
                          </div>
                          <div className="space-y-1 font-mono text-[10.5px]">
                            <p className="text-slate-300 flex justify-between">
                              <span>Bội số Ngũ Hành:</span>
                              <strong className="text-amber-300">x{petSynergy.synergyMultiplier.toFixed(2)}</strong>
                            </p>
                            {petSynergy.bonusAtkPct > 0 && (
                              <p className="text-emerald-400 flex justify-between">
                                <span>⚔️ Thưởng Tấn Công:</span>
                                <strong>+{(petSynergy.bonusAtkPct * 100).toFixed(1)}%</strong>
                              </p>
                            )}
                            {petSynergy.bonusCritPct > 0 && (
                              <p className="text-purple-400 flex justify-between">
                                <span>⚡ Thưởng Bạo Kích:</span>
                                <strong>+{(petSynergy.bonusCritPct * 100).toFixed(1)}%</strong>
                              </p>
                            )}
                            {petSynergy.bonusDefPct > 0 && (
                              <p className="text-cyan-400 flex justify-between">
                                <span>🛡️ Thưởng Phòng Thủ:</span>
                                <strong>+{(petSynergy.bonusDefPct * 100).toFixed(1)}%</strong>
                              </p>
                            )}
                            {petSynergy.bonusHpPct > 0 && (
                              <p className="text-rose-400 flex justify-between">
                                <span>❤️ Thưởng Sinh Lực:</span>
                                <strong>+{(petSynergy.bonusHpPct * 100).toFixed(1)}%</strong>
                              </p>
                            )}
                          </div>
                          <p className="text-[9px] text-amber-300/80 italic mt-2 text-center border-t border-slate-800/80 pt-1">
                            💡 Click vào Linh Thú để xem bảng chi tiết!
                          </p>
                        </div>
                      </div>

                      {/* Small Training Stamina Progress Bar below pet image */}
                      <div className="w-32 space-y-1 text-center mt-1">
                        <div className="flex justify-between items-center text-[9.5px] font-mono text-amber-300 font-bold px-0.5">
                          <span className="flex items-center gap-0.5">
                            ⚡ Thể Lực:
                          </span>
                          <span className="text-emerald-400 font-extrabold">{staminaVal}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-amber-500/40 p-0.5 relative shadow-inner">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 animate-pulse transition-all duration-500"
                            style={{ width: `${staminaVal}%` }}
                          />
                        </div>
                        <p className="text-[8.5px] text-slate-400 font-mono italic">Tự động hồi thể lực...</p>
                      </div>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-emerald-300 flex items-center gap-2">
                          {selectedPet.name}
                          {isMasteryEvolved && (
                            <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono font-bold animate-pulse">
                              ✨ Đột Phá Đạt Mốc Tối Đa
                            </span>
                          )}
                        </h3>
                        <span className="text-xs px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono font-bold">
                          Cấp {selectedPet.level} (GĐ {selectedPet.evolutionStage})
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{selectedPet.description}</p>
                    </div>
                  </div>

                  {/* TOGGLED DETAILED SYNERGY STATS VIEW PANEL */}
                  {showDetailedSynergy && (
                    <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border-2 border-amber-400/80 rounded-xl p-4 space-y-3 shadow-2xl relative animate-fadeIn">
                      <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-amber-400 animate-bounce" />
                          <h4 className="font-serif font-bold text-amber-300 text-sm">
                            BẢNG CHI TIẾT CỘNG HƯỞNG NGŨ HÀNH TRỢ CHIẾN
                          </h4>
                        </div>
                        <button
                          onClick={() => {
                            setShowDetailedSynergy(false);
                            soundEffects.playClick();
                          }}
                          className="text-xs text-slate-400 hover:text-amber-300 px-2 py-0.5 rounded bg-slate-800 border border-slate-700"
                        >
                          ✕ Đóng
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 flex flex-col gap-1">
                          <span className="text-slate-400 text-[10px]">Loại Cộng Hưởng:</span>
                          <span className="text-amber-300 font-bold">{petSynergy.synergyName}</span>
                        </div>
                        <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 flex flex-col gap-1">
                          <span className="text-slate-400 text-[10px]">Bội Số Gia Tăng:</span>
                          <span className="text-emerald-400 font-bold">x{petSynergy.synergyMultiplier.toFixed(2)} ({petSynergy.synergyMultiplier * 100}%)</span>
                        </div>
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="text-[11px] font-bold text-amber-200/90 font-serif flex items-center justify-between">
                          <span>TỔNG CHỈ SỐ GIA TĂNG THỰC TẾ</span>
                          <span className="text-[10px] text-slate-400 font-mono">({activeSynergiesCount} Hiệu Ứng Active)</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                          <div className="bg-slate-950 p-2 rounded border border-slate-800 flex justify-between">
                            <span className="text-slate-400">⚔️ ATK:</span>
                            <span className="text-emerald-400 font-bold">+{(petSynergy.bonusAtkPct * 100).toFixed(1)}%</span>
                          </div>
                          <div className="bg-slate-950 p-2 rounded border border-slate-800 flex justify-between">
                            <span className="text-slate-400">⚡ CRIT:</span>
                            <span className="text-purple-400 font-bold">+{(petSynergy.bonusCritPct * 100).toFixed(1)}%</span>
                          </div>
                          <div className="bg-slate-950 p-2 rounded border border-slate-800 flex justify-between">
                            <span className="text-slate-400">🛡️ DEF:</span>
                            <span className="text-cyan-400 font-bold">+{(petSynergy.bonusDefPct * 100).toFixed(1)}%</span>
                          </div>
                          <div className="bg-slate-950 p-2 rounded border border-slate-800 flex justify-between">
                            <span className="text-slate-400">❤️ HP:</span>
                            <span className="text-rose-400 font-bold">+{(petSynergy.bonusHpPct * 100).toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-300 font-sans leading-relaxed bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20 italic">
                        {petSynergy.description}
                      </p>
                    </div>
                  )}

                  {/* SYNERGY DISPLAY COMPONENT */}
                  <PetSynergyDisplay pet={selectedPet} playerElement={playerElement} />

                  {/* NEXT EVOLUTION STAGE STATS PREVIEW CONTAINER */}
                  <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-3.5 space-y-2 shadow-xl relative overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                      <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5 font-serif">
                        <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                        <span>Xem Trước Tiến Hóa Giai Đoạn {selectedPet.evolutionStage < 3 ? selectedPet.evolutionStage + 1 : 3}</span>
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/50 font-bold">
                        {selectedPet.evolutionStage < 3 ? `Yêu Cầu Cấp ${evoProg.target}` : "ĐÃ ĐẠT CỰC ĐẠI"}
                      </span>
                    </div>

                    {selectedPet.evolutionStage < 3 ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                          <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800/80 flex justify-between items-center">
                            <span className="text-slate-400">⚔️ Tấn Công:</span>
                            <span className="text-emerald-400 font-bold">+30% ATK</span>
                          </div>
                          <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800/80 flex justify-between items-center">
                            <span className="text-slate-400">🛡️ Phòng Thủ:</span>
                            <span className="text-cyan-400 font-bold">+25% DEF</span>
                          </div>
                          <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800/80 flex justify-between items-center">
                            <span className="text-slate-400">❤️ Sinh Lực:</span>
                            <span className="text-rose-400 font-bold">+20% HP</span>
                          </div>
                          <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800/80 flex justify-between items-center">
                            <span className="text-slate-400">⚡ Bạo Kích:</span>
                            <span className="text-purple-400 font-bold">+10% CRIT</span>
                          </div>
                        </div>
                        <div className="text-[10px] font-mono text-amber-200/90 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20 flex items-center justify-between">
                          <span>✨ Phẩm chất viền: <strong className="text-amber-300">{getPetRarityBorderColor(selectedPet.evolutionStage + 1).rarityName}</strong></span>
                          <span className="text-emerald-400 font-bold">Hào Quang Thần Thoại ⚡</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-amber-300 font-serif text-center py-1">
                        🏆 Linh thú đã thăng hạng tới cảnh giới Thần Thoại cao nhất, bế quan đắc đạo 100% công lực!
                      </p>
                    )}
                  </div>

                  {/* EXP, Affection & EVOLUTION STAGE Progress Bars */}
                  <div className="space-y-3">
                    {/* Evolution Stage Highlight Progress Bar */}
                    <div className={`bg-slate-950 p-3.5 rounded-xl border transition-all space-y-1.5 shadow-lg relative overflow-hidden ${
                      isEvolving ? "border-amber-400 ring-2 ring-amber-400/40 shadow-amber-500/20" : "border-amber-500/30"
                    }`}>
                      {/* Shimmer Overlay when evolving */}
                      {isEvolving && <div className="animate-pet-shimmer-overlay rounded-xl" />}

                      <div className="flex justify-between items-center text-xs font-mono relative z-10">
                        <span className="text-amber-300 font-bold flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-amber-400 animate-pulse" />
                          Tiến Hóa Giai Đoạn ({evoProg.label})
                        </span>
                        <div className="flex items-center gap-2">
                          {isEvolving && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/50 animate-pulse">
                              ✨ Hấp Thu Linh Khí...
                            </span>
                          )}
                          <span className="text-amber-400 font-extrabold text-sm">{evoProg.pct}%</span>
                        </div>
                      </div>
                      <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5 relative z-10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-emerald-400 animate-evolution-bar transition-all duration-500 shadow-md"
                          style={{ width: `${evoProg.pct}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-slate-400 pt-0.5 relative z-10">
                        <span>Cấp Hiện Tại: {selectedPet.level}</span>
                        <span>Mục Tiêu: Cấp {evoProg.target}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                        <div className="flex justify-between text-xs font-mono text-slate-400">
                          <span>Kinh Nghiệm (EXP)</span>
                          <span>{selectedPet.exp} / {selectedPet.maxExp}</span>
                        </div>
                        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="h-full bg-emerald-400 transition-all duration-300"
                            style={{ width: `${Math.min(100, (selectedPet.exp / selectedPet.maxExp) * 100)}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                        <div className="flex justify-between text-xs font-mono text-slate-400">
                          <span>Độ Thân Thiết</span>
                          <span className="text-rose-400 font-bold">{selectedPet.affection} / 100</span>
                        </div>
                        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="h-full bg-rose-500 transition-all duration-300"
                            style={{ width: `${selectedPet.affection}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pet Skills */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-300 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-400" /> Kỹ Năng Hỗ Trợ Chiến Đấu
                    </div>
                    {selectedPet.skills.map((sk, idx) => (
                      <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center gap-3">
                        <span className="text-2xl">{sk.icon}</span>
                        <div className="flex-1">
                          <div className="text-xs font-bold text-amber-300">{sk.name}</div>
                          <div className="text-xxs text-slate-400 leading-snug">{sk.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Feeding Action Panel */}
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                    <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <Utensils className="w-4 h-4 text-amber-400" /> Nuôi Dưỡng Linh Thú (Cho Ăn)
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleFeed("NORMAL")}
                        className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 py-2 rounded-lg text-xs font-bold transition flex flex-col items-center gap-0.5"
                      >
                        <span>🌾 Thức Ăn Thường</span>
                        <span className="text-xxs text-slate-400 font-mono">+20 EXP</span>
                      </button>
                      <button
                        onClick={() => handleFeed("RARE")}
                        className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 py-2 rounded-lg text-xs font-bold transition flex flex-col items-center gap-0.5"
                      >
                        <span>🌿 Cỏ Linh Dược</span>
                        <span className="text-xxs text-amber-400 font-mono">+50 EXP</span>
                      </button>
                      <button
                        onClick={() => handleFeed("EPIC")}
                        className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 py-2 rounded-lg text-xs font-bold transition flex flex-col items-center gap-0.5"
                      >
                        <span>🍖 Thịt Yêu Vương</span>
                        <span className="text-xxs text-emerald-400 font-mono">+120 EXP</span>
                      </button>
                    </div>
                  </div>

                  {/* Action button */}
                  <button
                    onClick={() => handleSelectPet(selectedPet.id)}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Sparkles className="w-4 h-4" />
                    {activePet?.id === selectedPet.id ? "Đang Trợ Chiến" : "Chọn Linh Thú Trợ Chiến"}
                  </button>
                </div>
              );
            })() : null}
          </div>
        </div>
      )}

      {/* Pet Expeditions Subscreen (Linh Thú Tầm Bảo Ngoại Tuyến) */}
      {activeSubTab === "EXPEDITIONS" && (
        <div className="py-2 animate-fade-in">
          <PetExpeditionScreen
            playerLevel={playerLevel}
            onAddRewards={onAddRewards}
            onAddMessage={onAddMessage}
          />
        </div>
      )}

      {/* Rank Up Transition Overlay Banner Modal */}
      {rankUpTransition && rankUpTransition.active && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border-2 border-amber-400/90 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-rank-up-glow flex flex-col items-center text-center gap-4 relative overflow-hidden">
            {/* Background glowing light sweep */}
            <div className="absolute inset-0 bg-gradient-to-b from-amber-500/10 via-purple-500/10 to-transparent pointer-events-none" />

            {/* Rank Up Title */}
            <div className="flex items-center gap-2 text-amber-300 font-serif font-black text-xl tracking-wider uppercase animate-bounce">
              <Sparkles className="w-6 h-6 text-amber-400 animate-spin" />
              <span>THĂNG HẠNG TIẾN HÓA LINH THÚ!</span>
              <Sparkles className="w-6 h-6 text-amber-400 animate-spin" />
            </div>

            {/* Pet Icon with glowing aura */}
            <div className="relative text-6xl bg-slate-950 p-4 rounded-3xl border-2 border-amber-400 shadow-2xl animate-pulse my-2">
              <span>{rankUpTransition.petIcon}</span>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-serif font-bold text-slate-100">{rankUpTransition.petName}</h3>
              <p className="text-xs text-amber-300 font-mono font-bold">
                Độ đột phá thăng hạng: Giai Đoạn {rankUpTransition.oldStage} ➔ <span className="text-emerald-400 text-sm">Giai Đoạn {rankUpTransition.newStage}</span>
              </p>
            </div>

            {/* Rarity Border Upgrade Badge Transition */}
            <div className="w-full bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between text-xs font-mono">
              <div className="flex flex-col items-center gap-1">
                <span className="text-[10px] text-slate-400">Phẩm Chất Cũ</span>
                <span className="px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-bold">
                  {rankUpTransition.oldRarityName}
                </span>
              </div>
              <span className="text-amber-400 font-bold text-lg animate-pulse">➔</span>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[10px] text-amber-300 font-bold">Phẩm Chất Mới</span>
                <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/80 font-extrabold shadow-lg shadow-amber-500/20">
                  {rankUpTransition.newRarityName}
                </span>
              </div>
            </div>

            <p className="text-xs text-emerald-300 font-mono leading-relaxed bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-xl">
              ✨ Khung viền linh thú nâng cấp sang tông màu thần thoại! Mở khóa +30% Tấn Công, +25% Phòng Thủ, +20% Sinh Lực!
            </p>

            <button
              onClick={() => setRankUpTransition(null)}
              className="mt-2 px-6 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-serif font-black text-xs uppercase shadow-lg shadow-amber-500/30 hover:scale-105 active:scale-95 transition cursor-pointer"
            >
              XÁC NHẬN BẤT ĐẦU KỶ NGUYÊN MỚI ⚡
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


import React, { useState, useEffect, useRef } from "react";
import { Waves, Award, RefreshCw, Trophy, Sparkles } from "lucide-react";

interface FishingScreenProps {
  onClose?: () => void;
  onAddMessage?: (msg: string) => void;
  onRewardGold?: (amount: number) => void;
}

export default function FishingScreen({ onClose, onAddMessage, onRewardGold }: FishingScreenProps) {
  const [gameState, setGameState] = useState<"IDLE" | "WAITING" | "HOOKED" | "RESULT">("IDLE");
  const [markerPos, setMarkerPos] = useState<number>(0); // 0 - 100
  const [targetZone, setTargetZone] = useState<{ start: number; end: number }>({ start: 40, end: 60 });
  const [lastFish, setLastFish] = useState<{ name: string; rarity: string; gold: number; icon: string } | null>(null);
  const [tournamentScore, setTournamentScore] = useState<number>(0);

  const animationRef = useRef<number | null>(null);
  const directionRef = useRef<number>(1);

  // Handle timing bar movement during HOOKED state
  useEffect(() => {
    if (gameState === "HOOKED") {
      const animate = () => {
        setMarkerPos((prev) => {
          let next = prev + directionRef.current * 2.5;
          if (next >= 100) {
            next = 100;
            directionRef.current = -1;
          } else if (next <= 0) {
            next = 0;
            directionRef.current = 1;
          }
          return next;
        });
        animationRef.current = requestAnimationFrame(animate);
      };
      animationRef.current = requestAnimationFrame(animate);
    } else {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [gameState]);

  const startFishing = () => {
    setGameState("WAITING");
    setLastFish(null);

    // Random wait between 1.5 - 3 seconds
    const waitTime = Math.floor(Math.random() * 1500) + 1500;
    setTimeout(() => {
      // Randomize target zone size based on difficulty
      const size = Math.floor(Math.random() * 15) + 15; // 15 - 30 width
      const start = Math.floor(Math.random() * (80 - size)) + 10;
      setTargetZone({ start, end: start + size });
      setMarkerPos(0);
      directionRef.current = 1;
      setGameState("HOOKED");
    }, waitTime);
  };

  const catchFish = () => {
    if (gameState !== "HOOKED") return;

    // Check if marker is inside targetZone
    const isSuccess = markerPos >= targetZone.start && markerPos <= targetZone.end;

    if (isSuccess) {
      const fishTypes = [
        { name: "Cá Chép Thường", rarity: "Thường", gold: 30, icon: "🐟" },
        { name: "Cá Lăng Linh Khí", rarity: "Hiếm", gold: 80, icon: "🐠" },
        { name: "Cá Rồng Hoàng Kim", rarity: "Huyền Thoại", gold: 200, icon: "🐡" },
        { name: "Thượng Cổ Cá Thần", rarity: "Thần Thoại", gold: 500, icon: "🐉" },
      ];

      const rolled = Math.random();
      let fish = fishTypes[0];
      if (rolled > 0.95) fish = fishTypes[3];
      else if (rolled > 0.8) fish = fishTypes[2];
      else if (rolled > 0.5) fish = fishTypes[1];

      setLastFish(fish);
      setTournamentScore((prev) => prev + fish.gold);
      if (onRewardGold) onRewardGold(fish.gold);
      if (onAddMessage) onAddMessage(`🎣 Bạn câu thành công ${fish.name} (${fish.rarity})! Nhận +${fish.gold} Vàng!`);
    } else {
      setLastFish(null);
      if (onAddMessage) onAddMessage("❌ Cá đã cắn câu nhưng bạn giật hụt, cá bơi mất rồi!");
    }

    setGameState("RESULT");
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-5 shadow-2xl max-w-3xl mx-auto flex flex-col gap-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-sky-500/10 border border-sky-500/30 rounded-xl text-sky-400">
            <Waves className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-sky-300 tracking-wide">GIẢI ĐẤU CÂU CÁ BẮC HẢI</h2>
            <p className="text-xs text-slate-400">Thả câu thư giãn, căn thời điểm cá cắn câu để nhận thưởng Vàng & Điểm Giải Đấu!</p>
          </div>
        </div>

        <div className="bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-mono text-amber-300 font-bold">Điểm Giải Đấu: {tournamentScore}</span>
        </div>
      </div>

      {/* Main Pond Display Canvas Placeholder */}
      <div className="relative h-64 bg-gradient-to-b from-sky-950/80 via-slate-900 to-slate-950 rounded-2xl border border-sky-900/50 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
        {/* Animated ripples */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-sky-400 via-transparent to-transparent animate-pulse"></div>

        {gameState === "IDLE" && (
          <div className="space-y-3">
            <div className="text-5xl animate-bounce">🎣</div>
            <div className="text-sm font-bold text-sky-200">Sẵn sàng thả câu bên bờ suối tiên</div>
            <p className="text-xs text-slate-400 max-w-md">Nhấn "Thả Câu" để bắt đầu. Khi cá cắn câu, nhấn "GIẬT CÂU!" khi thanh trượt di chuyển vào vùng xanh!</p>
          </div>
        )}

        {gameState === "WAITING" && (
          <div className="space-y-3">
            <div className="text-5xl animate-spin">🌊</div>
            <div className="text-sm font-bold text-sky-300 animate-pulse">Đang đợi cá cắn câu... Yên tĩnh...</div>
          </div>
        )}

        {gameState === "HOOKED" && (
          <div className="w-full max-w-md space-y-4">
            <div className="text-lg font-bold text-amber-300 animate-bounce flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" /> CÁ ĐÃ CẮN CÂU! GIẬT CÂU NGAY!
            </div>

            {/* Slider bar */}
            <div className="relative w-full h-8 bg-slate-900 rounded-xl border border-slate-700 overflow-hidden shadow-inner">
              {/* Green target zone */}
              <div
                className="absolute top-0 bottom-0 bg-emerald-500/80 border-x-2 border-emerald-300 shadow-md shadow-emerald-500/50"
                style={{
                  left: `${targetZone.start}%`,
                  width: `${targetZone.end - targetZone.start}%`,
                }}
              ></div>

              {/* Moving Marker */}
              <div
                className="absolute top-0 bottom-0 w-3 bg-amber-300 border border-slate-950 shadow-lg"
                style={{ left: `${markerPos}%` }}
              ></div>
            </div>

            <button
              onClick={catchFish}
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold py-3 rounded-xl text-sm transition shadow-lg animate-pulse"
            >
              🎣 GIẬT CÂU NGAY!
            </button>
          </div>
        )}

        {gameState === "RESULT" && (
          <div className="space-y-3">
            {lastFish ? (
              <>
                <div className="text-6xl animate-bounce">{lastFish.icon}</div>
                <div className="text-lg font-bold text-emerald-300">
                  Thành công! Câu được {lastFish.name}!
                </div>
                <div className="text-xs text-amber-400 font-mono">
                  Phẩm cấp: {lastFish.rarity} | Thưởng: +{lastFish.gold} Vàng
                </div>
              </>
            ) : (
              <>
                <div className="text-5xl">❌</div>
                <div className="text-sm font-bold text-rose-400">Rất tiếc! Cá đã trốn thoát!</div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={startFishing}
          disabled={gameState === "WAITING" || gameState === "HOOKED"}
          className="bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-slate-950 font-bold py-2.5 px-6 rounded-xl text-xs transition flex items-center gap-2 shadow-lg"
        >
          <RefreshCw className="w-4 h-4" /> {gameState === "RESULT" ? "Câu Tiếp" : "Thả Câu"}
        </button>
      </div>
    </div>
  );
}

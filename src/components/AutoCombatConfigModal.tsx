/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Bot,
  Settings,
  X,
  Heart,
  Zap,
  Sword,
  Shield,
  Sparkles,
  RefreshCw,
  Package,
  CheckCircle2,
  AlertTriangle,
  Play,
  Square
} from "lucide-react";
import {
  autoCombatManager,
  AutoCombatSettings,
  AutoLootFilterType,
  DEFAULT_AUTO_COMBAT_SETTINGS
} from "../utils/AutoCombatManager";
import { soundEffects } from "../utils/SoundEffects";

interface AutoCombatConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onToggleActive?: (active: boolean) => void;
}

export const AutoCombatConfigModal: React.FC<AutoCombatConfigModalProps> = ({
  isOpen,
  onClose,
  onToggleActive
}) => {
  const [config, setConfig] = useState<AutoCombatSettings>(autoCombatManager.getSettings());

  useEffect(() => {
    if (isOpen) {
      setConfig(autoCombatManager.getSettings());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUpdate = (partial: Partial<AutoCombatSettings>) => {
    soundEffects.playClick();
    const updated = autoCombatManager.updateSettings(partial);
    setConfig(updated);
  };

  const handleToggleCombatState = () => {
    soundEffects.playClick();
    const nextVal = autoCombatManager.toggleEnabled();
    setConfig((prev) => ({ ...prev, enabled: nextVal }));
    if (onToggleActive) onToggleActive(nextVal);
  };

  const handleReset = () => {
    soundEffects.playClick();
    const def = autoCombatManager.resetToDefaults();
    setConfig(def);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-md select-none animate-fade-in">
      <div className="relative w-full max-w-lg bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-500/40 rounded-2xl shadow-2xl p-4 sm:p-5 text-slate-100 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 uppercase tracking-wide">
                Thiết Lập Auto & Treo Máy
              </h2>
              <p className="text-[11px] font-mono text-slate-400">
                Tự động hóa xuất chiêu, uống dược đan và lọc chiến lợi phẩm khi AFK
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Master State Switch Banner */}
        <div
          className={`p-3 rounded-xl border flex items-center justify-between transition-all mb-3 ${
            config.enabled
              ? "bg-amber-950/40 border-amber-400/60 shadow-lg shadow-amber-500/10"
              : "bg-slate-900/60 border-slate-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-3 h-3 rounded-full ${
                config.enabled ? "bg-amber-400 animate-ping" : "bg-slate-600"
              }`}
            />
            <div>
              <div className="text-xs font-serif font-black text-amber-200 uppercase tracking-wide">
                Trạng Thái Auto: {config.enabled ? "ĐANG BẬT (HOẠT ĐỘNG)" : "ĐÃ TẮT (TỰ TAY ĐIỀU KHIỂN)"}
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                {config.enabled ? "Nhân vật sẽ tự động tìm quái, thi triển chiêu và nhặt đồ" : "Nhấn nút bên cạnh hoặc phím [T] để bật auto"}
              </div>
            </div>
          </div>
          <button
            onClick={handleToggleCombatState}
            className={`px-3.5 py-1.5 rounded-lg font-serif font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 ${
              config.enabled
                ? "bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-600/30"
                : "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
            }`}
          >
            {config.enabled ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" /> Tắt Auto
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" /> Bật Auto
              </>
            )}
          </button>
        </div>

        {/* Scrollable Configuration Sections */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 text-xs">
          {/* Section 1: Dược Đan Tự Động (HP/MP) */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2.5">
            <div className="text-[11px] font-serif font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800/80 pb-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400" /> Tự Động Dùng Dược Đan Trị Thương
            </div>

            {/* HP Threshold */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-300 flex items-center gap-1">
                  <span>💊</span> Tự dùng <strong className="text-rose-400">Đan Dược HP</strong> khi máu dưới:
                </span>
                <span className="font-mono font-bold text-rose-400">
                  {config.autoHpThreshold === 0 ? "TẮT" : `< ${config.autoHpThreshold}% HP`}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 30, 50, 70].map((val) => (
                  <button
                    key={val}
                    onClick={() => handleUpdate({ autoHpThreshold: val })}
                    className={`py-1 rounded-lg font-mono text-[11px] font-bold border transition cursor-pointer ${
                      config.autoHpThreshold === val
                        ? "bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-600/20"
                        : "bg-slate-950/60 text-slate-400 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {val === 0 ? "Tắt" : `${val}%`}
                  </button>
                ))}
              </div>
            </div>

            {/* MP Threshold */}
            <div className="space-y-1 pt-1">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-300 flex items-center gap-1">
                  <span>🧪</span> Tự dùng <strong className="text-cyan-400">Đan Dược MP</strong> khi nội lực dưới:
                </span>
                <span className="font-mono font-bold text-cyan-400">
                  {config.autoMpThreshold === 0 ? "TẮT" : `< ${config.autoMpThreshold}% MP`}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 30, 50, 70].map((val) => (
                  <button
                    key={val}
                    onClick={() => handleUpdate({ autoMpThreshold: val })}
                    className={`py-1 rounded-lg font-mono text-[11px] font-bold border transition cursor-pointer ${
                      config.autoMpThreshold === val
                        ? "bg-cyan-600 text-white border-cyan-400 shadow-md shadow-cyan-600/20"
                        : "bg-slate-950/60 text-slate-400 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {val === 0 ? "Tắt" : `${val}%`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Kỹ Năng & Thần Thông */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2.5">
            <div className="text-[11px] font-serif font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800/80 pb-1.5">
              <Sword className="w-3.5 h-3.5 text-amber-400" /> Tự Động Thi Triển Chiêu Thức
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
                <input
                  type="checkbox"
                  checked={config.autoSkill1}
                  onChange={(e) => handleUpdate({ autoSkill1: e.target.checked })}
                  className="rounded border-slate-700 text-amber-500 focus:ring-0"
                />
                <div>
                  <div className="font-bold text-slate-200">Chiêu 1 Bản Mệnh (Q)</div>
                  <div className="text-[10px] text-slate-400">Tự tung chiêu khi hồi xong</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
                <input
                  type="checkbox"
                  checked={config.autoSkill2}
                  onChange={(e) => handleUpdate({ autoSkill2: e.target.checked })}
                  className="rounded border-slate-700 text-amber-500 focus:ring-0"
                />
                <div>
                  <div className="font-bold text-slate-200">Tuyệt Kỹ Cấp 10+ (W)</div>
                  <div className="text-[10px] text-slate-400">Xuất chiêu diện rộng liên hoàn</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
                <input
                  type="checkbox"
                  checked={config.autoSkill3}
                  onChange={(e) => handleUpdate({ autoSkill3: e.target.checked })}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                />
                <div>
                  <div className="font-bold text-slate-200">Thần Thông Võ Học (E)</div>
                  <div className="text-[10px] text-slate-400">Kích hoạt chiêu thức trang bị</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
                <input
                  type="checkbox"
                  checked={config.autoBuffTalisman}
                  onChange={(e) => handleUpdate({ autoBuffTalisman: e.target.checked })}
                  className="rounded border-slate-700 text-amber-500 focus:ring-0"
                />
                <div>
                  <div className="font-bold text-slate-200">Phù Lục Tăng Công (3)</div>
                  <div className="text-[10px] text-slate-400">Tự dùng khi gặp Yêu Vương/Boss</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
                <input
                  type="checkbox"
                  checked={config.autoDodge}
                  onChange={(e) => handleUpdate({ autoDodge: e.target.checked })}
                  className="rounded border-slate-700 text-emerald-500 focus:ring-0"
                />
                <div>
                  <div className="font-bold text-slate-200">Thân Pháp Né Tránh (Space)</div>
                  <div className="text-[10px] text-slate-400">Tự lướt khi quái áp sát nguy hiểm</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
                <input
                  type="checkbox"
                  checked={config.autoMountBetweenFights}
                  onChange={(e) => handleUpdate({ autoMountBetweenFights: e.target.checked })}
                  className="rounded border-slate-700 text-amber-500 focus:ring-0"
                />
                <div>
                  <div className="font-bold text-slate-200">Cưỡi Ngựa Di Chuyển (M)</div>
                  <div className="text-[10px] text-slate-400">Tăng 60% tốc độ áp sát mục tiêu</div>
                </div>
              </label>
            </div>
          </div>

          {/* Section 3: Chiến Lợi Phẩm & Rương Đồ */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2.5">
            <div className="text-[11px] font-serif font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800/80 pb-1.5">
              <Package className="w-3.5 h-3.5 text-amber-400" /> Nhặt Đồ & Tự Động Phân Giải Rương
            </div>

            {/* Filter */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-300">Bộ lọc phẩm chất trang bị giữ lại rương:</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: "ALL", label: "Tất Cả" },
                  { id: "TOT_PLUS", label: "Tốt (Lục)+" },
                  { id: "HIEM_PLUS", label: "Hiếm (Lam)+" },
                  { id: "HUYEN_THOAI", label: "H.Thoại (Vàng)" }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleUpdate({ autoLootFilter: item.id as AutoLootFilterType })}
                    className={`py-1.5 rounded-lg font-mono text-[10px] font-bold border transition cursor-pointer text-center leading-tight ${
                      config.autoLootFilter === item.id
                        ? "bg-amber-500 text-slate-950 border-amber-300 font-black shadow-md shadow-amber-500/20"
                        : "bg-slate-950/60 text-slate-400 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Auto Salvage White/Green Gear */}
            <label className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-950/60 border border-amber-500/30 cursor-pointer hover:border-amber-500/50 transition">
              <input
                type="checkbox"
                checked={config.autoSalvageWhiteGreen}
                onChange={(e) => handleUpdate({ autoSalvageWhiteGreen: e.target.checked })}
                className="rounded border-slate-700 text-amber-500 focus:ring-0"
              />
              <div>
                <div className="font-bold text-amber-300 flex items-center gap-1">
                  <span>⚡</span> Tự động Phân Giải Trang Bị Thường (Trắng/Lục)
                </div>
                <div className="text-[10px] text-slate-400">
                  Tự động chuyển đổi thành <strong>Đá Cường Hóa (+2 Đá/món)</strong>, tránh đầy túi đồ khi treo máy dài hạn.
                </div>
              </div>
            </label>

            {/* Auto Meditation when zero HP */}
            <label className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
              <input
                type="checkbox"
                checked={config.autoMeditationOnZeroHp}
                onChange={(e) => handleUpdate({ autoMeditationOnZeroHp: e.target.checked })}
                className="rounded border-slate-700 text-emerald-500 focus:ring-0"
              />
              <div>
                <div className="font-bold text-emerald-300 flex items-center gap-1">
                  <span>🧘</span> Tự Động Nhập Định Hồi Sinh Khi Nguy Cấp
                </div>
                <div className="text-[10px] text-slate-400">
                  Nếu hết máu và hết đan dược, tự động thiền tĩnh tọa hồi phục nguyên thần thay vì ngã xuống.
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
          <button
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono transition flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Mặc Định
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-serif font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition cursor-pointer"
          >
            LƯU & ĐÓNG
          </button>
        </div>
      </div>
    </div>
  );
};

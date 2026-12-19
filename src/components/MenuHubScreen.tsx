import React, { useMemo, useState } from 'react';
import {
  Search,
  Settings,
  BookOpen,
  Bell,
  HelpCircle,
  HardDrive,
  RotateCcw,
  Volume2,
  VolumeX,
  Sliders,
  Compass,
  ChevronRight,
  Lock,
  Sparkles,
  Smartphone,
  Move,
} from 'lucide-react';
import {
  FEATURES,
  CULTIVATION_GLOSSARY,
  isFeatureUnlocked,
  getUnlockedFeatures,
  FeatureDef,
} from '../utils/featureUnlock';
import {
  useUiSettings,
  VfxQuality,
  TouchControlsMode,
} from '../utils/uiSettings';
import { soundEffects } from '../utils/SoundEffects';
import { AppGameState, AppNavTab } from '../utils/routeNavigation';

export interface MenuHubScreenProps {
  playerLevel: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNavigateTab: (tab: AppNavTab) => void;
  onNavigateState: (state: AppGameState) => void;
  onOpenFreeTalentsModal: () => void;
  onOpenStory?: () => void;
  onOpenBackupModal: () => void;
  onOpenToastHistory: () => void;
  onReplayTutorial: () => void;
  onOpenTouchLayoutEditor: () => void;
  onResetGame: () => void;
  toastLogCount: number;
  unclaimedQuestsCount: number;
  readyCauldronsCount: number;
}

type MenuSection = 'DIRECTORY' | 'SETTINGS' | 'GLOSSARY';

const CATEGORY_LABELS: Record<string, string> = {
  ALL: 'Tất cả',
  COMBAT: 'Chiến Đấu',
  CHARACTER: 'Tu Luyện',
  FORGE: 'Túi & Rèn',
  WORLD: 'Thế Giới',
  PROFESSION: 'Bách Nghệ',
  SOCIAL: 'Danh Vọng',
};

export const MenuHubScreen: React.FC<MenuHubScreenProps> = ({
  playerLevel,
  soundEnabled,
  onToggleSound,
  onNavigateTab,
  onNavigateState,
  onOpenFreeTalentsModal,
  onOpenStory,
  onOpenBackupModal,
  onOpenToastHistory,
  onReplayTutorial,
  onOpenTouchLayoutEditor,
  onResetGame,
  toastLogCount,
  unclaimedQuestsCount,
  readyCauldronsCount,
}) => {
  const [section, setSection] = useState<MenuSection>('DIRECTORY');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [uiSettings, updateUiSettings] = useUiSettings();

  const unlockedFeatures = useMemo(() => getUnlockedFeatures(playerLevel), [playerLevel]);
  const lockedCount = Object.keys(FEATURES).length - unlockedFeatures.length;

  const filteredFeatures = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unlockedFeatures.filter((f) => {
      if (selectedCategory !== 'ALL' && f.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.shortDesc.toLowerCase().includes(q) ||
        (f.keywords || []).some((kw) => kw.includes(q))
      );
    });
  }, [unlockedFeatures, query, selectedCategory]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return CULTIVATION_GLOSSARY;
    return CULTIVATION_GLOSSARY.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.shortHint.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  const handleOpenFeature = (feat: FeatureDef) => {
    soundEffects.playClick();
    if (!isFeatureUnlocked(feat.id, playerLevel)) return;
    if (feat.targetType === 'MODAL' && feat.target === 'FREE_TALENTS') {
      onOpenFreeTalentsModal();
      return;
    }
    if (feat.targetType === 'GAME_STATE') {
      onNavigateState(feat.target as AppGameState);
    } else if (feat.targetType === 'NAV_TAB') {
      onNavigateTab(feat.target as AppNavTab);
    }
  };

  const hasCustomTouchOffsets = Object.keys(uiSettings.touchOffsets || {}).length > 0;

  return (
    <div className="max-w-5xl w-full mx-auto px-3 sm:px-5 py-4 space-y-4">
      {/* Top Section Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-3">
        <div>
          <h2 className="text-title sm:text-heading font-serif font-bold text-amber-300">
            Trung Tâm & Cài Đặt
          </h2>
          <p className="text-caption text-slate-400">
            Tìm nhanh tính năng, chỉnh hiệu ứng, hoặc tra cứu từ điển tu tiên.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              setSection('DIRECTORY');
            }}
            className={`px-3 py-2 min-h-[40px] rounded-lg text-caption sm:text-body font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              section === 'DIRECTORY'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Compass className="w-4 h-4" />
            Tính Năng
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              setSection('SETTINGS');
            }}
            className={`px-3 py-2 min-h-[40px] rounded-lg text-caption sm:text-body font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              section === 'SETTINGS'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            Cài Đặt
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              setSection('GLOSSARY');
            }}
            className={`px-3 py-2 min-h-[40px] rounded-lg text-caption sm:text-body font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              section === 'GLOSSARY'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Từ Điển
          </button>
        </div>
      </div>

      {/* Quick Utility Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => {
            soundEffects.playClick();
            onOpenToastHistory();
          }}
          className="flex items-center justify-between gap-2 px-3.5 py-3 min-h-[48px] rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left transition cursor-pointer"
        >
          <span className="flex items-center gap-2 text-caption sm:text-body font-semibold text-slate-200">
            <Bell className="w-4 h-4 text-amber-400 shrink-0" />
            Nhật ký TB
          </span>
          {toastLogCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-caption font-mono font-bold tabular-nums">
              {toastLogCount}
            </span>
          )}
        </button>

        {onOpenStory && (
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              onOpenStory();
            }}
            className="flex items-center gap-2 px-3.5 py-3 min-h-[48px] rounded-xl bg-amber-950/40 hover:bg-amber-950/60 border border-amber-500/40 text-caption sm:text-body font-semibold text-amber-300 transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            Cốt Truyện Ch.I
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            soundEffects.playClick();
            onReplayTutorial();
          }}
          className="flex items-center gap-2 px-3.5 py-3 min-h-[48px] rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-caption sm:text-body font-semibold text-emerald-300 transition cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 shrink-0" />
          Hướng Dẫn Tân Thủ
        </button>

        <button
          type="button"
          onClick={() => {
            soundEffects.playClick();
            onOpenBackupModal();
          }}
          className="flex items-center gap-2 px-3.5 py-3 min-h-[48px] rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-caption sm:text-body font-semibold text-cyan-300 transition cursor-pointer"
        >
          <HardDrive className="w-4 h-4 shrink-0" />
          Sao Lưu Offline
        </button>

        <button
          type="button"
          onClick={onResetGame}
          className="flex items-center gap-2 px-3.5 py-3 min-h-[48px] rounded-xl bg-rose-950/40 hover:bg-rose-950/70 border border-rose-500/30 text-caption sm:text-body font-semibold text-rose-300 transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          Mơ Lại Giấc Mơ
        </button>
      </div>

      {/* SECTION 1: FEATURE DIRECTORY */}
      {section === 'DIRECTORY' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tính năng (ví dụ: Nhiệm vụ, Linh Điền, Rèn...)"
                aria-label="Tìm kiếm tính năng"
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-10 pr-4 py-2 text-body text-slate-100 placeholder-slate-500 outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    soundEffects.playClick();
                    setSelectedCategory(key);
                  }}
                  className={`px-3 py-2 min-h-[40px] rounded-lg text-caption font-semibold whitespace-nowrap transition cursor-pointer ${
                    selectedCategory === key
                      ? 'bg-amber-500/20 border border-amber-400/50 text-amber-300'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredFeatures.map((feat) => {
              const badge =
                feat.id === 'QUESTS' && unclaimedQuestsCount > 0
                  ? `${unclaimedQuestsCount} nhận`
                  : feat.id === 'ALCHEMY' && readyCauldronsCount > 0
                  ? `${readyCauldronsCount} xong`
                  : undefined;

              return (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => handleOpenFeature(feat)}
                  className="group flex items-center justify-between gap-3 p-3.5 min-h-[60px] rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-left transition cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-body font-serif font-bold text-slate-100 group-hover:text-amber-300 truncate">
                        {feat.name}
                      </span>
                      {badge && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-caption font-mono font-bold whitespace-nowrap">
                          {badge}
                        </span>
                      )}
                    </div>
                    <p className="text-caption text-slate-400 mt-0.5 line-clamp-1">
                      {feat.shortDesc}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 shrink-0" />
                </button>
              );
            })}
          </div>

          {filteredFeatures.length === 0 && (
            <div className="py-8 text-center text-body text-slate-400">
              Không tìm thấy tính năng phù hợp với "{query}".
            </div>
          )}

          {lockedCount > 0 && (
            <div className="flex items-center gap-2 pt-2 border-t border-slate-800 text-caption text-slate-400">
              <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                Còn {lockedCount} tính năng cao cấp sẽ tự động mở khóa khi bạn tăng Cảnh Giới (hiện tại Cấp {playerLevel}).
              </span>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: SETTINGS */}
      {section === 'SETTINGS' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h3 className="text-title font-serif font-bold text-slate-100">
              Cài Đặt Hiệu Ứng, Giao Diện & Cảm Ứng
            </h3>
          </div>

          {/* VFX Quality */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/70">
            <div>
              <div className="text-body font-bold text-slate-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Mức Hiệu Ứng Hình Ảnh (VFX)
              </div>
              <p className="text-caption text-slate-400 mt-0.5">
                Giảm xuống "Thấp" để tiết kiệm pin và mượt hơn trên điện thoại cấu hình vừa.
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0">
              {(
                [
                  { id: 'LOW', label: 'Thấp' },
                  { id: 'MEDIUM', label: 'Vừa' },
                  { id: 'HIGH', label: 'Cao' },
                ] as { id: VfxQuality; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEffects.playClick();
                    updateUiSettings({ vfxQuality: opt.id });
                  }}
                  className={`px-3.5 py-2 min-h-[40px] rounded-lg text-caption font-bold transition cursor-pointer ${
                    uiSettings.vfxQuality === opt.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Reduce screen shake */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800/70">
            <div>
              <div className="text-body font-bold text-slate-100">Giảm Rung Màn Hình</div>
              <p className="text-caption text-slate-400 mt-0.5">
                Tắt rung lắc màn hình khi tung chiêu hoặc đánh chí mạng.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={uiSettings.reduceScreenShake}
              onClick={() => {
                soundEffects.playClick();
                updateUiSettings({ reduceScreenShake: !uiSettings.reduceScreenShake });
              }}
              className={`px-4 py-2 min-h-[44px] min-w-[84px] rounded-xl font-bold text-caption transition cursor-pointer border ${
                uiSettings.reduceScreenShake
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-slate-950 border-slate-700 text-slate-300'
              }`}
            >
              {uiSettings.reduceScreenShake ? 'ĐANG BẬT' : 'ĐANG TẮT'}
            </button>
          </div>

          {/* Show Combat HUD */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800/70">
            <div>
              <div className="text-body font-bold text-slate-100">Hiển Thị Thanh Trạng Thái Trên Cùng</div>
              <p className="text-caption text-slate-400 mt-0.5">
                Ẩn bớt thanh thông tin trên cùng để tăng không gian chiến đấu trên màn hình nhỏ.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={uiSettings.showCombatHud}
              onClick={() => {
                soundEffects.playClick();
                updateUiSettings({ showCombatHud: !uiSettings.showCombatHud });
              }}
              className={`px-4 py-2 min-h-[44px] min-w-[84px] rounded-xl font-bold text-caption transition cursor-pointer border ${
                uiSettings.showCombatHud
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-slate-950 border-slate-700 text-slate-300'
              }`}
            >
              {uiSettings.showCombatHud ? 'HIỂN THỊ' : 'ĐÃ ẨN'}
            </button>
          </div>

          {/* Sound Toggle */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800/70">
            <div className="flex items-center gap-2">
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <div>
                <div className="text-body font-bold text-slate-100">Âm Thanh & Nhạc Nền</div>
                <p className="text-caption text-slate-400 mt-0.5">
                  Bật hoặc tắt hiệu ứng âm thanh chiến đấu và nhạc tu tiên.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={soundEnabled}
              onClick={onToggleSound}
              className={`px-4 py-2 min-h-[44px] min-w-[84px] rounded-xl font-bold text-caption transition cursor-pointer border ${
                soundEnabled
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-slate-950 border-slate-700 text-slate-300'
              }`}
            >
              {soundEnabled ? 'ĐANG BẬT' : 'ĐÃ TẮT'}
            </button>
          </div>

          {/* Touch Controls Mode */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-body font-bold text-slate-100 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-cyan-400" />
                  Cần Điều Khiển & Nút Cảm Ứng
                </div>
                <p className="text-caption text-slate-400 mt-0.5">
                  Chế độ "Tự động" sẽ tự hiện joystick đa điểm trên điện thoại và máy tính bảng.
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0">
                {(
                  [
                    { id: 'AUTO', label: 'Tự động' },
                    { id: 'ON', label: 'Luôn bật' },
                    { id: 'OFF', label: 'Tắt' },
                  ] as { id: TouchControlsMode; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      updateUiSettings({ touchControlsMode: opt.id });
                    }}
                    className={`px-3 py-2 min-h-[40px] rounded-lg text-caption font-bold transition cursor-pointer ${
                      uiSettings.touchControlsMode === opt.id
                        ? 'bg-cyan-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Touch Scale */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
              <div>
                <div className="text-body font-semibold text-slate-200">
                  Kích Thước Nút Cảm Ứng ({Math.round(uiSettings.touchControlScale * 100)}%)
                </div>
                <div className="text-caption text-slate-400">
                  Điều chỉnh từ 75% đến 135% cho vừa tay cầm ngang hoặc dọc.
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0.75}
                  max={1.35}
                  step={0.05}
                  value={uiSettings.touchControlScale}
                  aria-label="Kích thước nút cảm ứng"
                  onChange={(e) =>
                    updateUiSettings({ touchControlScale: parseFloat(e.target.value) })
                  }
                  className="w-36 accent-amber-400 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playClick();
                    onOpenTouchLayoutEditor();
                  }}
                  className="px-3 py-2 min-h-[40px] rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-caption font-semibold text-amber-300 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Move className="w-3.5 h-3.5" />
                  Kéo thả vị trí
                </button>
                {hasCustomTouchOffsets && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      updateUiSettings({ touchOffsets: {} });
                    }}
                    className="px-3 py-2 min-h-[40px] rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-caption text-slate-300 whitespace-nowrap cursor-pointer"
                  >
                    Mặc định
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: GLOSSARY */}
      {section === 'GLOSSARY' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-title font-serif font-bold text-amber-300">
                Từ Điển Tu Tiên
              </h3>
              <p className="text-caption text-slate-400">
                Giải thích ngắn gọn các khái niệm Hán Việt thường gặp trong trò chơi.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Tra thuật ngữ..."
                aria-label="Tra cứu thuật ngữ tu tiên"
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-9 pr-3 py-2 text-body text-slate-100 placeholder-slate-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredGlossary.map((entry) => (
              <div
                key={entry.id}
                className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-title font-serif font-bold text-amber-300">{entry.term}</h4>
                  {entry.relatedFeature && (
                    <span className="text-caption text-emerald-300/90 font-mono">
                      {entry.relatedFeature}
                    </span>
                  )}
                </div>
                <p className="text-caption font-semibold text-slate-300">{entry.shortHint}</p>
                <p className="text-body text-slate-400 leading-relaxed">{entry.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuHubScreen;

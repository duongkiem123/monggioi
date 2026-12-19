import React from 'react';
import {
  Swords,
  User,
  Backpack,
  Globe,
  Menu,
  Sparkles,
  Zap,
  Flame,
  PawPrint,
  Users,
  BookOpen,
  Hammer,
  RefreshCw,
  FlaskConical,
  Compass,
  Landmark,
  Skull,
  Castle,
  Crown,
  Trophy,
  Sprout,
  Crosshair,
} from 'lucide-react';
import { soundEffects } from '../utils/SoundEffects';
import {
  AppGameState,
  AppNavTab,
  GameRoute,
  MainTabId,
  getMainTabForRoute,
} from '../utils/routeNavigation';
import { isFeatureUnlocked } from '../utils/featureUnlock';

interface SubTabItem {
  featureId: string;
  label: string;
  icon: React.ElementType;
  type: 'GAME_STATE' | 'NAV_TAB';
  target: string;
  badgeCount?: number;
  badgeText?: string;
}

interface UnifiedGameNavProps {
  route: GameRoute;
  playerLevel: number;
  onNavigateRoute: (next: GameRoute) => void;
  inventoryCount: number;
  unclaimedQuestsCount: number;
  unassignedPointsCount: number;
  readyCauldronsCount: number;
}

export const UnifiedGameNav: React.FC<UnifiedGameNavProps> = ({
  route,
  playerLevel,
  onNavigateRoute,
  inventoryCount,
  unclaimedQuestsCount,
  unassignedPointsCount,
  readyCauldronsCount,
}) => {
  const activeMainTab = getMainTabForRoute(route);

  const mainTabs: {
    id: MainTabId;
    label: string;
    icon: React.ElementType;
    defaultRoute: GameRoute;
    badgeCount?: number;
    tutorialTarget?: string;
  }[] = [
    {
      id: 'COMBAT',
      label: 'Chiến Đấu',
      icon: Swords,
      defaultRoute: { gameState: 'GAME_WORLD', navTab: 'COMBAT' },
    },
    {
      id: 'CHARACTER',
      label: 'Nhân Vật',
      icon: User,
      defaultRoute: { gameState: 'GAME_WORLD', navTab: 'CHAR_STATS' },
      badgeCount: unassignedPointsCount > 0 ? unassignedPointsCount : undefined,
    },
    {
      id: 'FORGE',
      label: 'Túi & Rèn',
      icon: Backpack,
      defaultRoute: { gameState: 'GAME_WORLD', navTab: 'INVENTORY' },
      tutorialTarget: 'nav-forge',
    },
    {
      id: 'WORLD',
      label: 'Thế Giới',
      icon: Globe,
      defaultRoute: {
        gameState: isFeatureUnlocked('WORLD_MAP', playerLevel) ? 'WORLD_MAP' : 'MONPHAI',
        navTab: 'COMBAT',
      },
    },
    {
      id: 'MENU',
      label: 'Menu',
      icon: Menu,
      defaultRoute: { gameState: 'GAME_WORLD', navTab: 'MENU' },
      badgeCount:
        unclaimedQuestsCount + readyCauldronsCount > 0
          ? unclaimedQuestsCount + readyCauldronsCount
          : undefined,
    },
  ];

  const subTabsByMain: Partial<Record<MainTabId, SubTabItem[]>> = {
    CHARACTER: [
      {
        featureId: 'CHAR_STATS',
        label: 'Chỉ Số',
        icon: User,
        type: 'NAV_TAB',
        target: 'CHAR_STATS',
        badgeCount: unassignedPointsCount,
      },
      {
        featureId: 'MEDITATION',
        label: 'Thiền & Công Pháp',
        icon: Sparkles,
        type: 'NAV_TAB',
        target: 'MEDITATION',
      },
      {
        featureId: 'MERIDIAN',
        label: 'Kinh Mạch',
        icon: Zap,
        type: 'NAV_TAB',
        target: 'MERIDIAN',
      },
      {
        featureId: 'DANDIEN',
        label: 'Đan Điền',
        icon: Flame,
        type: 'NAV_TAB',
        target: 'DANDIEN',
      },
      {
        featureId: 'PETS',
        label: 'Linh Thú',
        icon: PawPrint,
        type: 'NAV_TAB',
        target: 'PETS',
      },
      {
        featureId: 'COMPANIONS',
        label: 'Đồng Hành',
        icon: Users,
        type: 'NAV_TAB',
        target: 'COMPANIONS',
      },
      {
        featureId: 'LIBRARY',
        label: 'Tàng Kinh Các',
        icon: BookOpen,
        type: 'NAV_TAB',
        target: 'LIBRARY',
      },
    ],
    FORGE: [
      {
        featureId: 'INVENTORY',
        label: 'Túi Đồ',
        icon: Backpack,
        type: 'NAV_TAB',
        target: 'INVENTORY',
        badgeText: `${inventoryCount}/36`,
      },
      {
        featureId: 'ENHANCE',
        label: 'Cường Hóa',
        icon: Flame,
        type: 'NAV_TAB',
        target: 'ENHANCE',
      },
      {
        featureId: 'REFORGE',
        label: 'Tẩy Luyện',
        icon: RefreshCw,
        type: 'NAV_TAB',
        target: 'REFORGE',
      },
      {
        featureId: 'CRAFTING',
        label: 'Xưởng Rèn',
        icon: Hammer,
        type: 'GAME_STATE',
        target: 'CRAFTING',
      },
      {
        featureId: 'ALCHEMY',
        label: 'Luyện Đan',
        icon: FlaskConical,
        type: 'NAV_TAB',
        target: 'ALCHEMY',
        badgeCount: readyCauldronsCount,
      },
    ],
    WORLD: [
      {
        featureId: 'WORLD_MAP',
        label: 'Bản Đồ',
        icon: Globe,
        type: 'GAME_STATE',
        target: 'WORLD_MAP',
      },
      {
        featureId: 'MONPHAI',
        label: 'Môn Phái',
        icon: Castle,
        type: 'GAME_STATE',
        target: 'MONPHAI',
      },
      {
        featureId: 'FOREST',
        label: 'Hắc Phong Lâm',
        icon: Skull,
        type: 'GAME_STATE',
        target: 'FOREST',
      },
      {
        featureId: 'CITY',
        label: 'Thành Thị',
        icon: Landmark,
        type: 'GAME_STATE',
        target: 'CITY',
      },
      {
        featureId: 'DUNGEON',
        label: 'Bí Cảnh',
        icon: Compass,
        type: 'GAME_STATE',
        target: 'DUNGEON',
      },
      {
        featureId: 'TOWER',
        label: 'Thông Thiên Tháp',
        icon: Trophy,
        type: 'NAV_TAB',
        target: 'TOWER',
      },
      {
        featureId: 'ARENA',
        label: 'Lôi Đài',
        icon: Crown,
        type: 'NAV_TAB',
        target: 'ARENA',
      },
      {
        featureId: 'BOSS_RUSH',
        label: 'Yêu Vương',
        icon: Flame,
        type: 'GAME_STATE',
        target: 'BOSS_RUSH',
      },
      {
        featureId: 'GARDEN',
        label: 'Linh Điền',
        icon: Sprout,
        type: 'NAV_TAB',
        target: 'GARDEN',
      },
      {
        featureId: 'EXPEDITIONS',
        label: 'Thám Hiểm',
        icon: Globe,
        type: 'NAV_TAB',
        target: 'EXPEDITIONS',
      },
      {
        featureId: 'PRACTICE_DUMMY',
        label: 'Mộc Nhân',
        icon: Crosshair,
        type: 'GAME_STATE',
        target: 'PRACTICE_DUMMY',
      },
    ],
  };

  const unlockedSubs = (subTabsByMain[activeMainTab] || []).filter((item) =>
    isFeatureUnlocked(item.featureId, playerLevel)
  );

  const isSubActive = (sub: SubTabItem): boolean => {
    if (sub.type === 'GAME_STATE') return route.gameState === sub.target;
    return route.gameState === 'GAME_WORLD' && route.navTab === sub.target;
  };

  const handleGoSub = (sub: SubTabItem) => {
    soundEffects.playClick();
    if (sub.type === 'GAME_STATE') {
      onNavigateRoute({ gameState: sub.target as AppGameState, navTab: 'COMBAT' });
    } else {
      onNavigateRoute({ gameState: 'GAME_WORLD', navTab: sub.target as AppNavTab });
    }
  };

  return (
    <>
      {/* Optional single-row contextual pills ONLY for multi-screen pillars (Character / Forge / World) */}
      {unlockedSubs.length > 1 && (
        <div
          aria-label="Phân mục hiện tại"
          className="w-full bg-slate-950/90 border-b border-slate-800/80 px-2.5 sm:px-4 py-1.5"
        >
          <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {unlockedSubs.map((sub) => {
              const SubIcon = sub.icon;
              const active = isSubActive(sub);
              return (
                <button
                  key={sub.featureId}
                  type="button"
                  onClick={() => handleGoSub(sub)}
                  className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-caption font-semibold transition cursor-pointer border ${
                    active
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <SubIcon
                    className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-emerald-300' : 'text-slate-400'}`}
                  />
                  <span>{sub.label}</span>
                  {sub.badgeText && (
                    <span className="text-caption text-amber-300 font-mono tabular-nums">
                      ({sub.badgeText})
                    </span>
                  )}
                  {sub.badgeCount !== undefined && sub.badgeCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-caption font-mono font-black tabular-nums leading-none">
                      {sub.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Primary 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Điều hướng chính"
        className="fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800 shadow-[0_-8px_24px_rgba(2,6,23,0.7)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="max-w-3xl mx-auto grid grid-cols-5 h-16 px-1 sm:px-3">
          {mainTabs.map((tab) => {
            const IconComp = tab.icon;
            const active = activeMainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-tutorial-target={tab.tutorialTarget}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  soundEffects.playClick();
                  onNavigateRoute(tab.defaultRoute);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-xl my-1 transition cursor-pointer ${
                  active
                    ? 'text-amber-300 bg-amber-500/12'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <div className="relative">
                  <IconComp className={`w-5 h-5 ${active ? 'text-amber-300' : 'text-slate-400'}`} />
                  {tab.badgeCount !== undefined && tab.badgeCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-slate-950 text-caption font-mono font-black tabular-nums flex items-center justify-center leading-none">
                      {tab.badgeCount > 9 ? '9+' : tab.badgeCount}
                    </span>
                  )}
                </div>
                <span className="text-caption font-semibold whitespace-nowrap leading-none">
                  {tab.label}
                </span>
                {active && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-amber-400" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default UnifiedGameNav;

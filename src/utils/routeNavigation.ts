export type AppGameState =
  | 'AWAKENING'
  | 'DREAM'
  | 'MONPHAI'
  | 'FOREST'
  | 'CRAFTING'
  | 'WORLD_MAP'
  | 'CITY'
  | 'DUNGEON'
  | 'GAME_WORLD'
  | 'BOSS_RUSH'
  | 'PRACTICE_DUMMY';

export type AppNavTab =
  | 'COMBAT'
  | 'LEADERBOARD'
  | 'QUESTS'
  | 'ACHIEVEMENTS'
  | 'INVENTORY'
  | 'MEDITATION'
  | 'CHAR_STATS'
  | 'MERIDIAN'
  | 'DANDIEN'
  | 'ENHANCE'
  | 'REFORGE'
  | 'COMPANIONS'
  | 'PETS'
  | 'LIBRARY'
  | 'VKQT'
  | 'FISHING'
  | 'CHESS'
  | 'COOKING'
  | 'ALCHEMY'
  | 'GARDEN'
  | 'EXPEDITIONS'
  | 'ARENA'
  | 'TOWER'
  | 'MENU';

export type MainTabId = 'COMBAT' | 'CHARACTER' | 'FORGE' | 'WORLD' | 'MENU';

export interface GameRoute {
  gameState: AppGameState;
  navTab: AppNavTab;
}

export const DEFAULT_PLAYABLE_ROUTE: GameRoute = {
  gameState: 'GAME_WORLD',
  navTab: 'COMBAT',
};

export function isSameRoute(a: GameRoute, b: GameRoute): boolean {
  return a.gameState === b.gameState && a.navTab === b.navTab;
}

export function getMainTabForRoute(route: GameRoute): MainTabId {
  const { gameState, navTab } = route;

  if (gameState === 'CRAFTING') return 'FORGE';
  if (
    gameState === 'WORLD_MAP' ||
    gameState === 'MONPHAI' ||
    gameState === 'FOREST' ||
    gameState === 'CITY' ||
    gameState === 'DUNGEON' ||
    gameState === 'BOSS_RUSH'
  ) {
    return 'WORLD';
  }
  if (gameState === 'PRACTICE_DUMMY') return 'COMBAT';

  switch (navTab) {
    case 'COMBAT':
      return 'COMBAT';
    case 'CHAR_STATS':
    case 'MEDITATION':
    case 'MERIDIAN':
    case 'DANDIEN':
    case 'PETS':
    case 'COMPANIONS':
    case 'LIBRARY':
    case 'VKQT':
      return 'CHARACTER';
    case 'INVENTORY':
    case 'ENHANCE':
    case 'REFORGE':
    case 'ALCHEMY':
      return 'FORGE';
    case 'ARENA':
    case 'TOWER':
    case 'GARDEN':
    case 'EXPEDITIONS':
      return 'WORLD';
    case 'MENU':
    case 'QUESTS':
    case 'ACHIEVEMENTS':
    case 'LEADERBOARD':
    case 'FISHING':
    case 'CHESS':
    case 'COOKING':
      return 'MENU';
    default:
      return 'COMBAT';
  }
}

export function routeToHash(route: GameRoute): string {
  if (route.gameState === 'DREAM' || route.gameState === 'AWAKENING') {
    return '#/intro';
  }
  if (route.gameState !== 'GAME_WORLD') {
    return `#/mode/${route.gameState.toLowerCase()}`;
  }
  return `#/tab/${route.navTab.toLowerCase()}`;
}

const VALID_STATES = new Set<string>([
  'MONPHAI',
  'FOREST',
  'CRAFTING',
  'WORLD_MAP',
  'CITY',
  'DUNGEON',
  'GAME_WORLD',
  'BOSS_RUSH',
  'PRACTICE_DUMMY',
]);

const VALID_TABS = new Set<string>([
  'COMBAT',
  'LEADERBOARD',
  'QUESTS',
  'ACHIEVEMENTS',
  'INVENTORY',
  'MEDITATION',
  'CHAR_STATS',
  'MERIDIAN',
  'DANDIEN',
  'ENHANCE',
  'REFORGE',
  'COMPANIONS',
  'PETS',
  'LIBRARY',
  'VKQT',
  'FISHING',
  'CHESS',
  'COOKING',
  'ALCHEMY',
  'GARDEN',
  'EXPEDITIONS',
  'ARENA',
  'TOWER',
  'MENU',
]);

export function parseHashToRoute(hash: string): GameRoute | null {
  if (!hash || !hash.startsWith('#/')) return null;
  const parts = hash.slice(2).split('/');
  if (parts[0] === 'mode' && parts[1]) {
    const upper = parts[1].toUpperCase();
    if (VALID_STATES.has(upper) && upper !== 'GAME_WORLD') {
      return { gameState: upper as AppGameState, navTab: 'COMBAT' };
    }
  }
  if (parts[0] === 'tab' && parts[1]) {
    const upper = parts[1].toUpperCase();
    if (VALID_TABS.has(upper)) {
      return { gameState: 'GAME_WORLD', navTab: upper as AppNavTab };
    }
  }
  return null;
}

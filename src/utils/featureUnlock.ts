export type FeatureCategory =
  | 'COMBAT'
  | 'CHARACTER'
  | 'FORGE'
  | 'WORLD'
  | 'PROFESSION'
  | 'SOCIAL';

export interface FeatureDef {
  id: string;
  name: string;
  shortDesc: string;
  minLevel: number;
  category: FeatureCategory;
  targetType: 'GAME_STATE' | 'NAV_TAB' | 'MODAL';
  target: string;
  keywords?: string[];
}

export const FEATURES: Record<string, FeatureDef> = {
  COMBAT: {
    id: 'COMBAT',
    name: 'Chiến Đấu',
    shortDesc: 'Săn yêu thú, luyện cấp và thu thập trang bị',
    minLevel: 1,
    category: 'COMBAT',
    targetType: 'NAV_TAB',
    target: 'COMBAT',
    keywords: ['danh quai', 'luyen cong', 'ban do'],
  },
  INVENTORY: {
    id: 'INVENTORY',
    name: 'Túi Trữ Vật',
    shortDesc: 'Quản lý trang bị, thay đồ nhanh và phân giải',
    minLevel: 1,
    category: 'FORGE',
    targetType: 'NAV_TAB',
    target: 'INVENTORY',
    keywords: ['tui do', 'trang bi', 'bag'],
  },
  CHAR_STATS: {
    id: 'CHAR_STATS',
    name: 'Chỉ Số Nhân Vật',
    shortDesc: 'Xem thuộc tính chiến đấu và phân phối điểm',
    minLevel: 1,
    category: 'CHARACTER',
    targetType: 'NAV_TAB',
    target: 'CHAR_STATS',
    keywords: ['bang c', 'thong tin', 'diem'],
  },
  MEDITATION: {
    id: 'MEDITATION',
    name: 'Thiền Định & Công Pháp',
    shortDesc: 'Tọa thiền hấp thu linh khí và tu luyện công pháp',
    minLevel: 1,
    category: 'CHARACTER',
    targetType: 'NAV_TAB',
    target: 'MEDITATION',
    keywords: ['tu luyen', 'thien', 'dan dien'],
  },
  QUESTS: {
    id: 'QUESTS',
    name: 'Nhiệm Vụ',
    shortDesc: 'Nhiệm vụ chính tuyến và lịch luyện hằng ngày',
    minLevel: 1,
    category: 'SOCIAL',
    targetType: 'NAV_TAB',
    target: 'QUESTS',
    keywords: ['nv', 'thuong'],
  },
  MONPHAI: {
    id: 'MONPHAI',
    name: 'Môn Phái',
    shortDesc: 'Đại điện sư môn và truyền thừa tông phái',
    minLevel: 1,
    category: 'WORLD',
    targetType: 'GAME_STATE',
    target: 'MONPHAI',
    keywords: ['su mon', 'tong mon'],
  },
  FOREST: {
    id: 'FOREST',
    name: 'Hắc Phong Lâm',
    shortDesc: 'Khu săn linh thú sơ cấp gần môn phái',
    minLevel: 1,
    category: 'WORLD',
    targetType: 'GAME_STATE',
    target: 'FOREST',
    keywords: ['rung soi', 'san thu'],
  },
  WORLD_MAP: {
    id: 'WORLD_MAP',
    name: 'Bản Đồ Đại Lục',
    shortDesc: 'Du ngoạn thành thị, bí cảnh và hiểm địa',
    minLevel: 2,
    category: 'WORLD',
    targetType: 'GAME_STATE',
    target: 'WORLD_MAP',
    keywords: ['map', 'the gioi', 'thanh thi'],
  },
  CITY: {
    id: 'CITY',
    name: 'Thành Thị Giao Thương',
    shortDesc: 'Mua sắm đan dược, trang bị và vật liệu',
    minLevel: 2,
    category: 'WORLD',
    targetType: 'GAME_STATE',
    target: 'CITY',
    keywords: ['cho', 'cua hang', 'shop'],
  },
  ENHANCE: {
    id: 'ENHANCE',
    name: 'Cường Hóa Trang Bị',
    shortDesc: 'Khảm đá cường hóa tăng chỉ số trang bị (+12)',
    minLevel: 2,
    category: 'FORGE',
    targetType: 'NAV_TAB',
    target: 'ENHANCE',
    keywords: ['nang cap', 'dap do'],
  },
  CRAFTING: {
    id: 'CRAFTING',
    name: 'Xưởng Rèn Thần Binh',
    shortDesc: 'Đúc trang bị phẩm cấp cao theo bản vẽ',
    minLevel: 3,
    category: 'FORGE',
    targetType: 'GAME_STATE',
    target: 'CRAFTING',
    keywords: ['ren', 'che tao'],
  },
  DUNGEON: {
    id: 'DUNGEON',
    name: 'Bí Cảnh Phó Bản',
    shortDesc: 'Khiêu chiến bí cảnh săn bảo vật hiếm',
    minLevel: 3,
    category: 'WORLD',
    targetType: 'GAME_STATE',
    target: 'DUNGEON',
    keywords: ['pho ban', 'bi canh'],
  },
  REFORGE: {
    id: 'REFORGE',
    name: 'Tẩy Luyện Dòng',
    shortDesc: 'Đổi lại dòng thuộc tính phụ của trang bị',
    minLevel: 4,
    category: 'FORGE',
    targetType: 'NAV_TAB',
    target: 'REFORGE',
    keywords: ['tay luyen', 'dong phu'],
  },
  PETS: {
    id: 'PETS',
    name: 'Linh Thú',
    shortDesc: 'Thuần hóa và bồi dưỡng linh thú trợ chiến',
    minLevel: 5,
    category: 'CHARACTER',
    targetType: 'NAV_TAB',
    target: 'PETS',
    keywords: ['pet', 'linh sung'],
  },
  GARDEN: {
    id: 'GARDEN',
    name: 'Linh Điền',
    shortDesc: 'Gieo trồng linh thảo quý để luyện đan',
    minLevel: 5,
    category: 'PROFESSION',
    targetType: 'NAV_TAB',
    target: 'GARDEN',
    keywords: ['trong trot', 'duoc thao'],
  },
  ALCHEMY: {
    id: 'ALCHEMY',
    name: 'Luyện Đan',
    shortDesc: 'Luyện chế đan dược hồi phục và đột phá',
    minLevel: 5,
    category: 'FORGE',
    targetType: 'NAV_TAB',
    target: 'ALCHEMY',
    keywords: ['dan duoc', 'lo dan'],
  },
  FREE_TALENTS: {
    id: 'FREE_TALENTS',
    name: 'Thiên Phú Tự Tại',
    shortDesc: 'Chọn thiên phú đột phá tại các mốc cấp 5/10/15',
    minLevel: 5,
    category: 'CHARACTER',
    targetType: 'MODAL',
    target: 'FREE_TALENTS',
    keywords: ['thien phu', 'cot moc'],
  },
  PRACTICE_DUMMY: {
    id: 'PRACTICE_DUMMY',
    name: 'Mộc Nhân Thử Chiêu',
    shortDesc: 'Đo sát thương mỗi giây (DPS) và thử combo',
    minLevel: 4,
    category: 'COMBAT',
    targetType: 'GAME_STATE',
    target: 'PRACTICE_DUMMY',
    keywords: ['dps', 'moc nhan'],
  },
  TOWER: {
    id: 'TOWER',
    name: 'Thông Thiên Tháp',
    shortDesc: 'Vượt tháp thử thách nhận thưởng theo tầng',
    minLevel: 6,
    category: 'COMBAT',
    targetType: 'NAV_TAB',
    target: 'TOWER',
    keywords: ['leo thap', 'thap'],
  },
  COMPANIONS: {
    id: 'COMPANIONS',
    name: 'Đạo Lữ & Đồng Hành',
    shortDesc: 'Chiêu mộ đạo hữu đồng hành và tăng độ thân mật',
    minLevel: 6,
    category: 'SOCIAL',
    targetType: 'NAV_TAB',
    target: 'COMPANIONS',
    keywords: ['dong hanh', 'dao lu'],
  },
  ARENA: {
    id: 'ARENA',
    name: 'Lôi Đài Tỷ Võ',
    shortDesc: 'So tài với các tu sĩ khác trên bảng xếp hạng',
    minLevel: 8,
    category: 'COMBAT',
    targetType: 'NAV_TAB',
    target: 'ARENA',
    keywords: ['pvp', 'loi dai'],
  },
  BOSS_RUSH: {
    id: 'BOSS_RUSH',
    name: 'Khiêu Chiến Yêu Vương',
    shortDesc: 'Đối đầu liên hoàn các Thượng Cổ Yêu Vương',
    minLevel: 8,
    category: 'COMBAT',
    targetType: 'GAME_STATE',
    target: 'BOSS_RUSH',
    keywords: ['boss', 'yeu vuong'],
  },
  MERIDIAN: {
    id: 'MERIDIAN',
    name: 'Kinh Mạch',
    shortDesc: 'Đả thông kỳ kinh bát mạch tăng nội công vĩnh viễn',
    minLevel: 8,
    category: 'CHARACTER',
    targetType: 'NAV_TAB',
    target: 'MERIDIAN',
    keywords: ['chan khi', 'huyet dao'],
  },
  DANDIEN: {
    id: 'DANDIEN',
    name: 'Đan Điền',
    shortDesc: 'Ngưng tụ linh hải và nuôi dưỡng đạo cơ',
    minLevel: 10,
    category: 'CHARACTER',
    targetType: 'NAV_TAB',
    target: 'DANDIEN',
    keywords: ['linh hai', 'dao co'],
  },
  LIBRARY: {
    id: 'LIBRARY',
    name: 'Tàng Kinh Các',
    shortDesc: 'Sưu tầm bí kíp võ học và lĩnh ngộ kiếm ý',
    minLevel: 10,
    category: 'CHARACTER',
    targetType: 'NAV_TAB',
    target: 'LIBRARY',
    keywords: ['bi kip', 'vo hoc'],
  },
  VKQT: {
    id: 'VKQT',
    name: 'Vạn Kiếm Quy Tông',
    shortDesc: 'Đấu trường thử nghiệm kiếm trận đỉnh phong',
    minLevel: 12,
    category: 'COMBAT',
    targetType: 'NAV_TAB',
    target: 'VKQT',
    keywords: ['kiem tran', 'vkqt'],
  },
  EXPEDITIONS: {
    id: 'EXPEDITIONS',
    name: 'Thám Hiểm Ngoại Vực',
    shortDesc: 'Phái đội thám hiểm tìm kiếm bảo vật tự động',
    minLevel: 10,
    category: 'WORLD',
    targetType: 'NAV_TAB',
    target: 'EXPEDITIONS',
    keywords: ['tham hiem', 'uy thac'],
  },
  COOKING: {
    id: 'COOKING',
    name: 'Linh Trù (Nấu Ăn)',
    shortDesc: 'Chế biến linh thiện hồi phục khí huyết và linh lực',
    minLevel: 4,
    category: 'PROFESSION',
    targetType: 'NAV_TAB',
    target: 'COOKING',
    keywords: ['nau an', 'am thuc'],
  },
  FISHING: {
    id: 'FISHING',
    name: 'Câu Cá Linh Hồ',
    shortDesc: 'Thư giãn câu linh ngư đổi vàng và tài nguyên',
    minLevel: 3,
    category: 'PROFESSION',
    targetType: 'NAV_TAB',
    target: 'FISHING',
    keywords: ['cau ca'],
  },
  CHESS: {
    id: 'CHESS',
    name: 'Kỳ Đạo (Cờ Tướng)',
    shortDesc: 'Đấu trí cờ tướng rèn thần thức và nhận thưởng',
    minLevel: 5,
    category: 'PROFESSION',
    targetType: 'NAV_TAB',
    target: 'CHESS',
    keywords: ['co tuong'],
  },
  LEADERBOARD: {
    id: 'LEADERBOARD',
    name: 'Bảng Xếp Hạng',
    shortDesc: 'Phong Thần Bảng ghi danh cao thủ toàn giới',
    minLevel: 1,
    category: 'SOCIAL',
    targetType: 'NAV_TAB',
    target: 'LEADERBOARD',
    keywords: ['top', 'xep hang'],
  },
  ACHIEVEMENTS: {
    id: 'ACHIEVEMENTS',
    name: 'Thành Tựu',
    shortDesc: 'Cột mốc danh vọng và danh hiệu tu tiên',
    minLevel: 1,
    category: 'SOCIAL',
    targetType: 'NAV_TAB',
    target: 'ACHIEVEMENTS',
    keywords: ['danh hieu', 'thanh tich'],
  },
};

export function isFeatureUnlocked(featureKey: string, playerLevel: number): boolean {
  const def = FEATURES[featureKey];
  if (!def) return true;
  return Math.max(1, playerLevel) >= def.minLevel;
}

export function getUnlockRequirementText(featureKey: string): string {
  const def = FEATURES[featureKey];
  if (!def || def.minLevel <= 1) return '';
  return `Mở khóa tại Cấp ${def.minLevel}`;
}

export function getUnlockedFeatures(playerLevel: number): FeatureDef[] {
  return Object.values(FEATURES).filter((f) => isFeatureUnlocked(f.id, playerLevel));
}

export interface GlossaryEntry {
  id: string;
  term: string;
  shortHint: string;
  description: string;
  relatedFeature?: string;
}

export const CULTIVATION_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'linh_can',
    term: 'Linh Căn',
    shortHint: 'Thuộc tính ngũ hành bẩm sinh của tu sĩ.',
    description:
      'Linh Căn quyết định hệ ngũ hành chủ đạo (Kim, Mộc, Thủy, Hỏa, Thổ), ảnh hưởng trực tiếp đến sát thương chiêu thức, tương khắc nguyên tố và khả năng kích hoạt cộng hưởng trang bị.',
    relatedFeature: 'Chỉ Số Nhân Vật',
  },
  {
    id: 'canh_gioi',
    term: 'Cảnh Giới',
    shortHint: 'Thứ bậc tu luyện từ Luyện Thể đến Phi Thăng.',
    description:
      'Khi thanh Tu Vi (EXP) đầy 100%, bạn có thể kích hoạt Đột Phá để tiến vào tầng kế tiếp. Mỗi lần đột phá tăng mạnh Khí Huyết, Chân Nguyên, Công Lực và cấp 5 Điểm Phân Phối.',
    relatedFeature: 'Đột Phá Cảnh Giới',
  },
  {
    id: 'dan_dien',
    term: 'Đan Điền',
    shortHint: 'Bể chứa chân khí và nguyên lực trung tâm.',
    description:
      'Nằm dưới rốn 3 tấc, là nơi tích tụ và tinh luyện linh khí thiên địa thành Chân Khí thuần khiết, giúp duy trì chiêu thức và tăng giới hạn nội lực.',
    relatedFeature: 'Đan Điền (Cấp 10)',
  },
  {
    id: 'kinh_mach',
    term: 'Kinh Mạch',
    shortHint: 'Đường dẫn chân khí lưu thông khắp cơ thể.',
    description:
      'Dùng Chân Khí để đả thông từng huyệt đạo trên Nhâm – Đốc nhị mạch và 12 chính kinh. Mỗi huyệt đạo khai thông mang lại chỉ số vĩnh viễn.',
    relatedFeature: 'Kinh Mạch (Cấp 8)',
  },
  {
    id: 'chan_khi',
    term: 'Chân Khí',
    shortHint: 'Năng lượng tinh thuần dùng để đả thông Kinh Mạch.',
    description:
      'Thu được qua Bế Quan offline, Tọa Thiền, Bí Cảnh hoặc Luyện Đan. Không dùng để tung chiêu trực tiếp (chiêu thức dùng MP), mà dùng để nâng cấp Kinh Mạch và Đan Điền.',
    relatedFeature: 'Kinh Mạch & Thiền Định',
  },
  {
    id: 'than_thuc',
    term: 'Thần Thức',
    shortHint: 'Sức mạnh tinh thần giúp cảm nhận và khống chế.',
    description:
      'Thần Thức tăng theo từng cảnh giới, mở rộng tầm cảm nhận linh khí, tăng độ chính xác, kháng hiệu ứng xấu và mở khóa kỳ ngộ bậc cao.',
    relatedFeature: 'Chỉ Số Nhân Vật',
  },
  {
    id: 'loi_kiep',
    term: 'Lôi Kiếp',
    shortHint: 'Thử thách thiên địa khi đột phá cảnh giới lớn.',
    description:
      'Sức mạnh sấm sét từ trời giáng xuống để tôi luyện thân tâm tu sĩ. Dùng Phá Cảnh Đan trước khi đột phá giúp tăng mạnh tỷ lệ thành công.',
    relatedFeature: 'Đột Phá & Luyện Đan',
  },
  {
    id: 'be_quan',
    term: 'Bế Quan',
    shortHint: 'Tích lũy tu vi và tài nguyên ngay cả khi thoát game.',
    description:
      'Khi bạn đóng trò chơi, hệ thống vẫn ghi nhận thời gian tu luyện để cộng dồn Tu Vi, Vàng, Chân Khí và Đá Cường Hóa khi bạn trở lại.',
    relatedFeature: 'Thu Hoạch Bế Quan',
  },
  {
    id: 'tay_luyen',
    term: 'Tẩy Luyện & Cường Hóa',
    shortHint: 'Hai cách rèn lại trang bị để tăng lực chiến.',
    description:
      'Cường Hóa tăng trực tiếp cấp bậc (+1 đến +12) của trang bị bằng Đá Cường Hóa. Tẩy Luyện giúp xoay lại các dòng chỉ số phụ ngẫu nhiên.',
    relatedFeature: 'Túi & Rèn',
  },
];

export function getGlossaryEntry(id: string): GlossaryEntry | undefined {
  return CULTIVATION_GLOSSARY.find((g) => g.id === id);
}

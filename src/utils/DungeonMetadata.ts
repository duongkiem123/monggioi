/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, Rarity } from "../types";
import { DungeonDifficulty, DIFFICULTY_CONFIGS } from "./CombatSyncManager";

export interface DungeonEnemy {
  id: string;
  name: string;
  type: "MINION" | "ELITE" | "BOSS";
  element: ElementType;
  baseHp: number;
  baseAtk: number;
  speed: number;
  icon: string;
  description: string;
}

export interface DropTableItem {
  name: string;
  rarity: Rarity;
  chance: number; // 0.0 to 1.0
  type: "EQUIPMENT" | "SKILL" | "MOUNT" | "MATERIAL" | "PILL";
  description: string;
}

export interface EnvironmentModifier {
  id: string;
  name: string;
  element: ElementType;
  effectType: "BUFF" | "DEBUFF" | "DOMAIN";
  description: string;
  playerStatModifier?: {
    atkMult?: number;
    critMult?: number;
    speedMult?: number;
  };
  enemyStatModifier?: {
    hpMult?: number;
    atkMult?: number;
  };
  bgGradient: string;
}

export interface DungeonMetadata {
  id: string;
  name: string;
  regionName: string;
  recommendedLevel: number;
  primaryElement: ElementType;
  counterElement: ElementType; // Weakness
  description: string;
  environmentModifier: EnvironmentModifier;
  enemyList: DungeonEnemy[];
  bossInfo: DungeonEnemy;
  dropTable: DropTableItem[];
}

export const DUNGEON_ENV_MODIFIERS: Record<string, EnvironmentModifier> = {
  VAN_HON: {
    id: "env_van_hon",
    name: "Trận Cực Âm MaKhí",
    element: ElementType.KIM,
    effectType: "DOMAIN",
    description: "Âm ma sương mù vây hãm. Tăng 15% Sát Thương Bạo Kích hệ Kim, nhưng giảm 10% Tốc Độ Di Chuyển.",
    playerStatModifier: { critMult: 1.15, speedMult: 0.9 },
    enemyStatModifier: { atkMult: 1.1 },
    bgGradient: "from-purple-950 via-slate-950 to-amber-950",
  },
  THUY_LONG: {
    id: "env_thuy_long",
    name: "Băng Cực Thủy Trận",
    element: ElementType.THUY,
    effectType: "DEBUFF",
    description: "Hàn khí ngưng đọng. Sát thương chiêu thức hệ Thủy tăng 25%, giảm MP tiêu hao đi 15%.",
    playerStatModifier: { atkMult: 1.15 },
    enemyStatModifier: { hpMult: 1.2 },
    bgGradient: "from-cyan-950 via-slate-950 to-blue-950",
  },
  TAY_VUC: {
    id: "env_tay_vuc",
    name: "Sa Mạc Cuồng Bão",
    element: ElementType.THO,
    effectType: "BUFF",
    description: "Cát bụi giăng lối. Tăng 20% Bạo Kích cho pháp sư hệ Thổ, quái vật hồi 1% HP mỗi 5 giây.",
    playerStatModifier: { critMult: 1.2 },
    enemyStatModifier: { hpMult: 1.15 },
    bgGradient: "from-amber-950 via-slate-950 to-rose-950",
  },
  THIEN_KIEP: {
    id: "env_thien_kiep",
    name: "Cửu Trọng Thiên Kiếp Lôi Vực",
    element: ElementType.KIM,
    effectType: "DOMAIN",
    description: "Lôi vân tầng tầng lớp lớp, sấm chớp rền vang. Boss Thiên Kiếp Chi Linh sở hữu tuyệt kỹ Cửu Thiên Cuồng Lôi giáng đòn toàn cục!",
    playerStatModifier: { critMult: 1.25, speedMult: 1.1 },
    enemyStatModifier: { atkMult: 1.35, hpMult: 1.3 },
    bgGradient: "from-indigo-950 via-purple-950 to-slate-950",
  },
  CUU_TIEU_LOI_NGUC: {
    id: "env_cuu_tieu_loi_nguc",
    name: "Cửu Tiêu Lôi Ngục Tuyệt Địa",
    element: ElementType.KIM,
    effectType: "DOMAIN",
    description: "Cấm địa sấm sét tầng thứ hai, lôi điện tím thẫm tụ lại thành thực thể. Cửu Tiêu Lôi Đế tích tụ Năng Lượng Lôi Kiếp để giáng Lôi Phạt Tuyệt Diệt!",
    playerStatModifier: { critMult: 1.3, speedMult: 1.15 },
    enemyStatModifier: { atkMult: 1.5, hpMult: 1.45 },
    bgGradient: "from-purple-950 via-indigo-950 to-slate-950",
  },
  DEFAULT: {
    id: "env_default",
    name: "Linh Khí Thiên Địa",
    element: ElementType.HOA,
    effectType: "BUFF",
    description: "Nơi tụ hội linh khí tự nhiên. Tăng nhẹ khả năng nhận Vàng & EXP.",
    playerStatModifier: { atkMult: 1.05 },
    bgGradient: "from-slate-950 via-purple-950 to-slate-950",
  },
};

export const DUNGEON_METADATA_MAP: Record<string, DungeonMetadata> = {
  "Hang Động Vạn Hồn": {
    id: "hang_dong_van_hon",
    name: "Hang Động Vạn Hồn",
    regionName: "Trung Nguyên",
    recommendedLevel: 1,
    primaryElement: ElementType.KIM,
    counterElement: ElementType.HOA, // Fire counters Metal
    description: "Nơi u tối tích tụ u hồn ngàn năm. Trọng địa luyện công pháp Âm Ma.",
    environmentModifier: DUNGEON_ENV_MODIFIERS.VAN_HON,
    enemyList: [
      {
        id: "mob_u_hon",
        name: "U Hồn Dã Quỷ",
        type: "MINION",
        element: ElementType.KIM,
        baseHp: 65,
        baseAtk: 12,
        speed: 0.9,
        icon: "👻",
        description: "Linh hồn phiêu dạt quấy nhiễu người luyện võ.",
      },
      {
        id: "mob_am_thi",
        name: "Âm Tộc Thiết Thi",
        type: "ELITE",
        element: ElementType.THO,
        baseHp: 130,
        baseAtk: 22,
        speed: 0.7,
        icon: "🧟",
        description: "Cương thi thân thể cứng như sắt thép.",
      },
    ],
    bossInfo: {
      id: "boss_trang_lao",
      name: "Trượng Lao Âm Ma",
      type: "BOSS",
      element: ElementType.KIM,
      baseHp: 180,
      baseAtk: 35,
      speed: 1.0,
      icon: "🧙‍♂️",
      description: "Thao túng vạn hồn chi lực, vây hãm thần trí kẻ thù.",
    },
    dropTable: [
      {
        name: "U Hồn Linh Giới",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.6,
        type: "EQUIPMENT",
        description: "Nhẫn ngọc chứa sức mạnh U Hồn.",
      },
      {
        name: "Bí Kíp: Vạn Hồn Phệ Tâm",
        rarity: Rarity.HIEM,
        chance: 0.8,
        type: "SKILL",
        description: "Chiêu thức sát thương Âm Ma diện rộng.",
      },
      {
        name: "Tụ Linh Đan",
        rarity: Rarity.THUONG,
        chance: 1.0,
        type: "PILL",
        description: "Thăng cấp linh lực cho nhân vật.",
      },
    ],
  },
  "Bí Cảnh Thủy Long Động": {
    id: "bi_canh_thuy_long",
    name: "Bí Cảnh Thủy Long Động",
    regionName: "Giang Nam",
    recommendedLevel: 2,
    primaryElement: ElementType.THUY,
    counterElement: ElementType.THO, // Earth counters Water
    description: "Đáy hang Băng Long ngàn năm, nơi linh khí Thủy nguyên thủy hội tụ.",
    environmentModifier: DUNGEON_ENV_MODIFIERS.THUY_LONG,
    enemyList: [
      {
        id: "mob_bang_dieus",
        name: "Băng Cốt Điểu",
        type: "MINION",
        element: ElementType.THUY,
        baseHp: 85,
        baseAtk: 16,
        speed: 1.2,
        icon: "🦅",
        description: "Chim băng chao lượn phóng ra băng đao.",
      },
      {
        id: "mob_ha_ma",
        name: "Băng Tinh Hà Ma",
        type: "ELITE",
        element: ElementType.THUY,
        baseHp: 170,
        baseAtk: 28,
        speed: 0.8,
        icon: "🐸",
        description: "Cóc băng khổng lồ phun luồng hàn khí đóng băng.",
      },
    ],
    bossInfo: {
      id: "boss_thuy_long",
      name: "Thủy Long Thượng Cổ",
      type: "BOSS",
      element: ElementType.THUY,
      baseHp: 280,
      baseAtk: 48,
      speed: 1.1,
      icon: "🐉",
      description: "Bão băng cuồng bão xé rách vạn vật.",
    },
    dropTable: [
      {
        name: "Băng Long Giáp",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.65,
        type: "EQUIPMENT",
        description: "Giáp rồng băng kháng sát thương cao.",
      },
      {
        name: "Bí Kíp: Thủy Long Băng Trận",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.75,
        type: "SKILL",
        description: "Chiêu thức tạo bão tuyết đóng băng toàn sân.",
      },
      {
        name: "Linh Thú Băng Kỳ Lân",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.35,
        type: "MOUNT",
        description: "Thú cưỡi huyền thoại gia tăng bạo kích.",
      },
    ],
  },
  "Thượng Cổ U Cốc": {
    id: "thuong_co_u_coc",
    name: "Thượng Cổ U Cốc",
    regionName: "Tây Vực",
    recommendedLevel: 3,
    primaryElement: ElementType.THO,
    counterElement: ElementType.MOC, // Wood counters Earth
    description: "Vùng sa mạc u hoang ẩn chứa tàn tích thượng cổ.",
    environmentModifier: DUNGEON_ENV_MODIFIERS.TAY_VUC,
    enemyList: [
      {
        id: "mob_sa_trung_nho",
        name: "Ấu Trùng Sa Mạc",
        type: "MINION",
        element: ElementType.THO,
        baseHp: 110,
        baseAtk: 20,
        speed: 1.0,
        icon: "🐛",
        description: "Côn trùng sa mạc di chuyển dưới lòng cát.",
      },
      {
        id: "mob_bo_cap",
        name: "Huyền Thiết Bọ Cạp",
        type: "ELITE",
        element: ElementType.THO,
        baseHp: 220,
        baseAtk: 38,
        speed: 0.9,
        icon: "🦂",
        description: "Bọ cạp vỏ giáp như đá cứng.",
      },
    ],
    bossInfo: {
      id: "boss_sa_trung",
      name: "Tây Vực Sa Trùng",
      type: "BOSS",
      element: ElementType.THO,
      baseHp: 380,
      baseAtk: 65,
      speed: 1.2,
      icon: "🪱",
      description: "Quái thú khổng lồ thao túng sa mạc bão cát.",
    },
    dropTable: [
      {
        name: "Huyền Thoại Sa Kiếm",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.7,
        type: "EQUIPMENT",
        description: "Thần kiếm sa mạc uy lực áp đảo.",
      },
      {
        name: "Bí Kíp: Sa Mạc Cuồng Bão",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.8,
        type: "SKILL",
        description: "Kỹ năng cuồng bão cuốn phăng đối thủ.",
      },
    ],
  },
  "Bí Cảnh Thiên Kiếp Lôi Vực": {
    id: "bi_canh_thien_kiep_loi_vuc",
    name: "Bí Cảnh Thiên Kiếp Lôi Vực",
    regionName: "Cửu Trọng Thiên",
    recommendedLevel: 10,
    primaryElement: ElementType.KIM,
    counterElement: ElementType.HOA,
    description: "Vực sâu sấm sét thần bí giáng lâm khi tu sĩ đạt Luyện Khí Tầng 10. Nơi ngự trị của Boss tối thượng Thiên Kiếp Chi Linh!",
    environmentModifier: DUNGEON_ENV_MODIFIERS.THIEN_KIEP,
    enemyList: [
      {
        id: "mob_loi_linh_ho",
        name: "Lôi Điện Hộ Vệ",
        type: "MINION",
        element: ElementType.KIM,
        baseHp: 180,
        baseAtk: 35,
        speed: 1.2,
        icon: "⚡",
        description: "Lôi linh thể được sinh ra từ điện quang thiên kiếp.",
      },
      {
        id: "mob_cuong_loi_thu",
        name: "Cuồng Lôi Kỳ Lân",
        type: "ELITE",
        element: ElementType.KIM,
        baseHp: 360,
        baseAtk: 55,
        speed: 1.1,
        icon: "🦄",
        description: "Dị thú hấp thu thiên lôi hộ thể, công kích sắc bén.",
      },
    ],
    bossInfo: {
      id: "boss_thien_kiep_chi_linh",
      name: "Thiên Kiếp Chi Linh",
      type: "BOSS",
      element: ElementType.KIM,
      baseHp: 1200,
      baseAtk: 95,
      speed: 1.3,
      icon: "⚡👑",
      description: "Linh thể tối thượng ngưng tụ từ Lôi Kiếp Thiên Địa, có khả năng triệu hoán Cửu Thiên Cuồng Lôi diện rộng cực kỳ nguy hiểm!",
    },
    dropTable: [
      {
        name: "Cửu Tiêu Lôi Thần Khải",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.9,
        type: "EQUIPMENT",
        description: "Chiến giáp tôi luyện từ sấm sét thiên kiếp, tăng vọt Công & Thủ.",
      },
      {
        name: "Bí Kíp: Cửu Thiên Thần Lôi Quyết",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.95,
        type: "SKILL",
        description: "Tuyệt thế lôi pháp vạn lôi quy tông tàn phá toàn trường.",
      },
      {
        name: "Thiên Kiếp Lôi Tinh Đan",
        rarity: Rarity.HIEM,
        chance: 1.0,
        type: "PILL",
        description: "Đan dược hấp thu lôi kiếp, chuẩn bị đột phá Trúc Cơ.",
      },
    ],
  },
  "Thiên Kiếp Chi Linh": {
    id: "bi_canh_thien_kiep_boss",
    name: "Bí Cảnh Thiên Kiếp Lôi Vực",
    regionName: "Cửu Trọng Thiên",
    recommendedLevel: 10,
    primaryElement: ElementType.KIM,
    counterElement: ElementType.HOA,
    description: "Vực sâu sấm sét thần bí giáng lâm khi tu sĩ đạt Luyện Khí Tầng 10. Nơi ngự trị của Boss tối thượng Thiên Kiếp Chi Linh!",
    environmentModifier: DUNGEON_ENV_MODIFIERS.THIEN_KIEP,
    enemyList: [
      {
        id: "mob_loi_linh_ho",
        name: "Lôi Điện Hộ Vệ",
        type: "MINION",
        element: ElementType.KIM,
        baseHp: 180,
        baseAtk: 35,
        speed: 1.2,
        icon: "⚡",
        description: "Lôi linh thể được sinh ra từ điện quang thiên kiếp.",
      },
    ],
    bossInfo: {
      id: "boss_thien_kiep_chi_linh",
      name: "Thiên Kiếp Chi Linh",
      type: "BOSS",
      element: ElementType.KIM,
      baseHp: 1200,
      baseAtk: 95,
      speed: 1.3,
      icon: "⚡👑",
      description: "Linh thể tối thượng ngưng tụ từ Lôi Kiếp Thiên Địa, có khả năng triệu hoán Cửu Thiên Cuồng Lôi diện rộng cực kỳ nguy hiểm!",
    },
    dropTable: [
      {
        name: "Cửu Tiêu Lôi Thần Khải",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.9,
        type: "EQUIPMENT",
        description: "Chiến giáp tôi luyện từ sấm sét thiên kiếp, tăng vọt Công & Thủ.",
      },
      {
        name: "Bí Kíp: Cửu Thiên Thần Lôi Quyết",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.95,
        type: "SKILL",
        description: "Tuyệt thế lôi pháp vạn lôi quy tông tàn phá toàn trường.",
      },
    ],
  },
  "Bí Cảnh Cửu Tiêu Lôi Ngục": {
    id: "bi_canh_cuu_tieu_loi_nguc",
    name: "Bí Cảnh Cửu Tiêu Lôi Ngục",
    regionName: "Cửu Trọng Thiên",
    recommendedLevel: 12,
    primaryElement: ElementType.KIM,
    counterElement: ElementType.HOA,
    description: "Cấm địa sấm sét tầng thứ hai đầy tử khí và cuồng điện. Nơi ngự trị của Boss Lôi Kiếp thứ hai - Cửu Tiêu Lôi Đế!",
    environmentModifier: DUNGEON_ENV_MODIFIERS.CUU_TIEU_LOI_NGUC,
    enemyList: [
      {
        id: "mob_loi_ma_hon",
        name: "Lôi Ma Thần Tướng",
        type: "ELITE",
        element: ElementType.KIM,
        baseHp: 450,
        baseAtk: 65,
        speed: 1.25,
        icon: "⚡🥷",
        description: "Thần tướng hộ vệ kết tinh từ lôi kiếp ma khí tím thẫm.",
      },
      {
        id: "mob_loi_nguc_thu",
        name: "Lôi Ngục Ma Long",
        type: "ELITE",
        element: ElementType.KIM,
        baseHp: 580,
        baseAtk: 80,
        speed: 1.2,
        icon: "⚡🐉",
        description: "Rồng sấm u linh canh giữ lôi ngục, phóng thích tử điện.",
      },
    ],
    bossInfo: {
      id: "boss_cuu_tieu_loi_de",
      name: "Cửu Tiêu Lôi Đế",
      type: "BOSS",
      element: ElementType.KIM,
      baseHp: 1950,
      baseAtk: 120,
      speed: 1.4,
      icon: "⚡👑⚡",
      description: "Boss Lôi Kiếp thứ hai! Sở hữu cơ chế Năng Lượng Lôi Kiếp và chiêu thức Lôi Phạt Tuyệt Diệt tàn khốc!",
    },
    dropTable: [
      {
        name: "Linh Hạch Lôi",
        rarity: Rarity.HUYEN_THOAI,
        chance: 1.0,
        type: "MATERIAL",
        description: "Linh hạch tinh hoa rơi từ Boss Lôi Kiếp thứ 2, dùng để cường hóa và thăng cấp tất cả kỹ năng chủ động hiện có.",
      },
      {
        name: "Cửu Tiêu Lôi Đế Ấn",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.85,
        type: "EQUIPMENT",
        description: "Pháp ấn thượng cổ của Lôi Đế, gia tăng cực đại Lôi Công và Tỷ lệ Bạo Kích.",
      },
      {
        name: "Bí Kíp: Cửu Tiêu Lôi Phạt",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.9,
        type: "SKILL",
        description: "Kỹ năng Lôi Phạt hủy diệt giáng thiên lôi choáng diện rộng.",
      },
    ],
  },
  "Cửu Tiêu Lôi Đế": {
    id: "boss_cuu_tieu_loi_de_entry",
    name: "Bí Cảnh Cửu Tiêu Lôi Ngục",
    regionName: "Cửu Trọng Thiên",
    recommendedLevel: 12,
    primaryElement: ElementType.KIM,
    counterElement: ElementType.HOA,
    description: "Cấm địa sấm sét tầng thứ hai đầy tử khí và cuồng điện. Nơi ngự trị của Boss Lôi Kiếp thứ hai - Cửu Tiêu Lôi Đế!",
    environmentModifier: DUNGEON_ENV_MODIFIERS.CUU_TIEU_LOI_NGUC,
    enemyList: [
      {
        id: "mob_loi_ma_hon",
        name: "Lôi Ma Thần Tướng",
        type: "ELITE",
        element: ElementType.KIM,
        baseHp: 450,
        baseAtk: 65,
        speed: 1.25,
        icon: "⚡🥷",
        description: "Thần tướng hộ vệ kết tinh từ lôi kiếp ma khí tím thẫm.",
      },
    ],
    bossInfo: {
      id: "boss_cuu_tieu_loi_de",
      name: "Cửu Tiêu Lôi Đế",
      type: "BOSS",
      element: ElementType.KIM,
      baseHp: 1950,
      baseAtk: 120,
      speed: 1.4,
      icon: "⚡👑⚡",
      description: "Boss Lôi Kiếp thứ hai! Sở hữu cơ chế Năng Lượng Lôi Kiếp và chiêu thức Lôi Phạt Tuyệt Diệt tàn khốc!",
    },
    dropTable: [
      {
        name: "Linh Hạch Lôi",
        rarity: Rarity.HUYEN_THOAI,
        chance: 1.0,
        type: "MATERIAL",
        description: "Linh hạch tinh hoa rơi từ Boss Lôi Kiếp thứ 2, dùng để cường hóa và thăng cấp tất cả kỹ năng chủ động hiện có.",
      },
      {
        name: "Cửu Tiêu Lôi Đế Ấn",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.85,
        type: "EQUIPMENT",
        description: "Pháp ấn thượng cổ của Lôi Đế, gia tăng cực đại Lôi Công và Tỷ lệ Bạo Kích.",
      },
    ],
  },
};

export function getDungeonMetadata(dungeonNameOrId: string): DungeonMetadata {
  // Find by direct name match or partial match
  const matchedKey = Object.keys(DUNGEON_METADATA_MAP).find(
    (key) => key === dungeonNameOrId || dungeonNameOrId.includes(key) || key.includes(dungeonNameOrId)
  );

  if (matchedKey && DUNGEON_METADATA_MAP[matchedKey]) {
    return DUNGEON_METADATA_MAP[matchedKey];
  }

  // Fallback metadata generator for dynamically created dungeons
  return {
    id: `dynamic_${dungeonNameOrId}`,
    name: dungeonNameOrId || "Bí Cảnh Vô Danh",
    regionName: "Linh Giới",
    recommendedLevel: 1,
    primaryElement: ElementType.HOA,
    counterElement: ElementType.THUY,
    description: "Bí cảnh thần bí tràn ngập linh khí biến ảo.",
    environmentModifier: DUNGEON_ENV_MODIFIERS.DEFAULT,
    enemyList: [
      {
        id: "mob_dyn_1",
        name: "Hỏa Lăng Tinh Thú",
        type: "MINION",
        element: ElementType.HOA,
        baseHp: 90,
        baseAtk: 18,
        speed: 1.0,
        icon: "🔥",
        description: "Linh thú hỏa hệ bảo vệ bí cảnh.",
      },
    ],
    bossInfo: {
      id: "boss_dyn",
      name: "Hỏa Bạo Ma Vương",
      type: "BOSS",
      element: ElementType.HOA,
      baseHp: 300,
      baseAtk: 50,
      speed: 1.1,
      icon: "👹",
      description: "Trùm bí cảnh thần bí.",
    },
    dropTable: [
      {
        name: "Linh Châu Thượng Cổ",
        rarity: Rarity.HUYEN_THOAI,
        chance: 0.7,
        type: "EQUIPMENT",
        description: "Bảo vật gia tăng linh lực.",
      },
    ],
  };
}

export function getScaledEnemyStats(
  baseHp: number,
  baseAtk: number,
  difficulty: DungeonDifficulty
) {
  const cfg = DIFFICULTY_CONFIGS[difficulty] || DIFFICULTY_CONFIGS.NORMAL;
  return {
    scaledHp: Math.round(baseHp * cfg.hpMult),
    scaledAtk: Math.round(baseAtk * cfg.damageMult),
    expReward: Math.round(100 * cfg.expMult),
    goldReward: Math.round(200 * cfg.goldMult),
  };
}

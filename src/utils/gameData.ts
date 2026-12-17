/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, LinhCanConfig, Rarity, EquipmentSlotType, Item, Quest } from "../types";
import {
  createCatalogEquipment,
  createSetEquipment,
  createUniqueEquipment,
  getUniqueEquipmentPool,
  NAMED_SET_DEFINITIONS,
} from "./EquipmentCatalog";

export const LINH_CAN_LIST: LinhCanConfig[] = [
  {
    element: ElementType.KIM,
    title: "Đệ Nhất Kiếm Tu",
    className: "Kiếm Tu (Metal)",
    weapon: "Cổ Kiếm (Sword)",
    color: "from-amber-100 to-amber-300 text-amber-950",
    glowColor: "rgba(251, 191, 36, 0.5)",
    description: "Tập trung sát thương vật lý cận chiến cực mạnh, tỷ lệ chí mạng cao. Sử dụng phi kiếm đâm xuyên kẻ địch.",
    startingSkill: {
      id: "kim_active_1",
      name: "Thái Ất Kiếm Quyết",
      type: "ACTIVE",
      description: "Ngưng tụ linh khí phóng xuất một đường kiếm quang cực mạnh gây 180% sát thương xuyên thấu.",
      cooldown: 3,
      mpCost: 15,
      damageMultiplier: 1.8,
      unlockedAt: 1
    },
    passiveSkill: {
      id: "kim_passive",
      name: "Kiếm Ý Thần Thông",
      type: "PASSIVE",
      description: "Sức mạnh ngập tràn giúp tăng 15% tỷ lệ Chí mạng và +20% sát thương vật lý.",
      cooldown: 0,
      mpCost: 0,
      damageMultiplier: 0,
      unlockedAt: 5
    },
    ultimateSkill: {
      id: "kim_ultimate",
      name: "Vạn Kiếm Quy Tông",
      type: "ACTIVE",
      description: "Chiêu thức tối thượng! Triệu hồi hàng vạn thanh kiếm phi tiêu diệt mọi kẻ địch xung quanh, gây 400% sát thương ngũ hành hệ Kim.",
      cooldown: 12,
      mpCost: 45,
      damageMultiplier: 4.0,
      unlockedAt: 10
    },
    initialPoints: {
      [ElementType.KIM]: 90,
      [ElementType.MOC]: 10,
      [ElementType.THUY]: 10,
      [ElementType.HOA]: 10,
      [ElementType.THO]: 10
    }
  },
  {
    element: ElementType.MOC,
    title: "Diệu Thủ Y Tiên",
    className: "Y Tu / Đan Sư (Wood)",
    weapon: "Linh Gậy (Staff)",
    color: "from-emerald-100 to-emerald-300 text-emerald-950",
    glowColor: "rgba(52, 211, 153, 0.5)",
    description: "Tinh thông y thuật và thảo dược. Gây độc rút máu liên tục (DoT) và có khả năng hồi trị thương cực cao.",
    startingSkill: {
      id: "moc_active_1",
      name: "Độc Đằng Thúc Phược",
      type: "ACTIVE",
      description: "Kích hoạt dây leo gai độc trói chân kẻ địch trong 2 giây, gây 100% sát thương tức thì và 30% sát thương độc mỗi giây.",
      cooldown: 4,
      mpCost: 12,
      damageMultiplier: 1.0,
      unlockedAt: 1
    },
    passiveSkill: {
      id: "moc_passive",
      name: "Dược Vương Trường Sinh",
      type: "PASSIVE",
      description: "Hồi phục linh lực liên tục. Tự động hồi 3% HP tối đa mỗi 3 giây khi chiến đấu.",
      cooldown: 0,
      mpCost: 0,
      damageMultiplier: 0,
      unlockedAt: 5
    },
    ultimateSkill: {
      id: "moc_ultimate",
      name: "Bách Thảo Vạn Độc Trận",
      type: "ACTIVE",
      description: "Phóng xuất trận pháp dây leo độc trên diện rộng, hút sinh lực kẻ địch và gây 300% sát thương hệ Mộc lên toàn bản đồ.",
      cooldown: 10,
      mpCost: 35,
      damageMultiplier: 3.0,
      unlockedAt: 10
    },
    initialPoints: {
      [ElementType.KIM]: 10,
      [ElementType.MOC]: 90,
      [ElementType.THUY]: 10,
      [ElementType.HOA]: 10,
      [ElementType.THO]: 10
    }
  },
  {
    element: ElementType.THUY,
    title: "Thần Thông Pháp Sư",
    className: "Pháp Sư (Water)",
    weapon: "Băng Pháp Trượng (Wand)",
    color: "from-cyan-100 to-cyan-300 text-cyan-950",
    glowColor: "rgba(34, 211, 238, 0.5)",
    description: "Điều khiển hàn băng chi lực, làm chậm tốc độ kẻ địch, đóng băng và tạo lá chắn bảo vệ linh hoạt.",
    startingSkill: {
      id: "thuy_active_1",
      name: "Băng Tinh Tiễn",
      type: "ACTIVE",
      description: "Bắn ra 3 luồng tuyết cầu băng giá cực mạnh, làm chậm quái 40% và gây 140% sát thương ngũ hành Thủy.",
      cooldown: 3,
      mpCost: 10,
      damageMultiplier: 1.4,
      unlockedAt: 1
    },
    passiveSkill: {
      id: "thuy_passive",
      name: "Hàn Băng Thể Chất",
      type: "PASSIVE",
      description: "Lá chắn lạnh giá bao quanh cơ thể, tăng 20% Giáp và có 15% cơ hội đóng băng quái khi bị tấn công.",
      cooldown: 0,
      mpCost: 0,
      damageMultiplier: 0,
      unlockedAt: 5
    },
    ultimateSkill: {
      id: "thuy_ultimate",
      name: "Vạn Niên Băng Phong",
      type: "ACTIVE",
      description: "Thần thông đóng băng toàn bộ kẻ địch trên màn hình trong 3 giây, gây cực đại 350% sát thương băng giá.",
      cooldown: 12,
      mpCost: 40,
      damageMultiplier: 3.5,
      unlockedAt: 10
    },
    initialPoints: {
      [ElementType.KIM]: 10,
      [ElementType.MOC]: 10,
      [ElementType.THUY]: 90,
      [ElementType.HOA]: 10,
      [ElementType.THO]: 10
    }
  },
  {
    element: ElementType.HOA,
    title: "Liệt Hỏa Thần Quân",
    className: "Khí Sư / Hỏa Nhân (Fire)",
    weapon: "Liệt Hỏa Đao (Greatsword)",
    color: "from-rose-100 to-rose-300 text-rose-950",
    glowColor: "rgba(251, 113, 133, 0.5)",
    description: "Sát thương Phép diện rộng (AoE) cực cao, tích lũy dấu ấn thiêu đốt kẻ thù bùng nổ theo giây.",
    startingSkill: {
      id: "hoa_active_1",
      name: "Liệt Hỏa Chưởng",
      type: "ACTIVE",
      description: "Quét ra một làn sóng lửa phừng phực về phía trước, thiêu cháy kẻ thù gây 160% sát thương và bỏng rát.",
      cooldown: 3,
      mpCost: 15,
      damageMultiplier: 1.6,
      unlockedAt: 1
    },
    passiveSkill: {
      id: "hoa_passive",
      name: "Cửu Dương Chân Hỏa",
      type: "PASSIVE",
      description: "Ngọn lửa thuần dương cuộn trào, tăng 25% Sức mạnh tấn công vật lý và phép thuật.",
      cooldown: 0,
      mpCost: 0,
      damageMultiplier: 0,
      unlockedAt: 5
    },
    ultimateSkill: {
      id: "hoa_ultimate",
      name: "Cửu Thiên Huyền Hỏa",
      type: "ACTIVE",
      description: "Triệu hồi một quả thiên thạch lửa từ chín tầng mây rơi thẳng xuống thiêu rụi toàn bản đồ, gây 450% sát thương hệ Hỏa.",
      cooldown: 14,
      mpCost: 50,
      damageMultiplier: 4.5,
      unlockedAt: 10
    },
    initialPoints: {
      [ElementType.KIM]: 10,
      [ElementType.MOC]: 10,
      [ElementType.THUY]: 10,
      [ElementType.HOA]: 90,
      [ElementType.THO]: 10
    }
  },
  {
    element: ElementType.THO,
    title: "Bất Bại Trận Thần",
    className: "Trận Sư (Earth)",
    weapon: "Bảo Ấn / Khiên (Shield)",
    color: "from-orange-100 to-orange-300 text-orange-950",
    glowColor: "rgba(251, 146, 60, 0.5)",
    description: "Phòng ngự tuyệt đối, tạo lá chắn cát bụi chặn sát thương, hấp thụ năng lượng phản kích và chấn động gây choáng.",
    startingSkill: {
      id: "tho_active_1",
      name: "Địa Chấn Ba",
      type: "ACTIVE",
      description: "Dậm chân mạnh xuống đất tạo cơn địa chấn hất tung quái vật, gây 120% sát thương và làm choáng quái trong 1.5 giây.",
      cooldown: 4,
      mpCost: 12,
      damageMultiplier: 1.2,
      unlockedAt: 1
    },
    passiveSkill: {
      id: "tho_passive",
      name: "Thổ Thần Trì Trọng",
      type: "PASSIVE",
      description: "Lá chắn đất đá vững vàng như núi, tăng 30% HP tối đa và giảm 15% sát thương gánh chịu.",
      cooldown: 0,
      mpCost: 0,
      damageMultiplier: 0,
      unlockedAt: 5
    },
    ultimateSkill: {
      id: "tho_ultimate",
      name: "Hoàng Sa Đại Trận",
      type: "ACTIVE",
      description: "Tạo một kết giới cát bảo vệ bản thân hoàn toàn miễn nhiễm sát thương trong 4 giây, đồng thời liên tục gây 280% sát thương địa chấn xung quanh.",
      cooldown: 15,
      mpCost: 40,
      damageMultiplier: 2.8,
      unlockedAt: 10
    },
    initialPoints: {
      [ElementType.KIM]: 10,
      [ElementType.MOC]: 10,
      [ElementType.THUY]: 10,
      [ElementType.HOA]: 10,
      [ElementType.THO]: 90
    }
  }
];

export const ELEMENT_RELATIONS: Record<ElementType, { counters: ElementType; counterLabel: string }> = {
  [ElementType.KIM]: { counters: ElementType.MOC, counterLabel: "Kim khắc Mộc" },
  [ElementType.MOC]: { counters: ElementType.THO, counterLabel: "Mộc khắc Thổ" },
  [ElementType.THO]: { counters: ElementType.THUY, counterLabel: "Thổ khắc Thủy" },
  [ElementType.THUY]: { counters: ElementType.HOA, counterLabel: "Thủy khắc Hỏa" },
  [ElementType.HOA]: { counters: ElementType.KIM, counterLabel: "Hỏa khắc Kim" }
};

export const INITIAL_ITEMS: Item[] = [
  {
    id: "init_wpn",
    name: "Phàm Nhân Thiết Kiếm",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.THUONG,
    element: ElementType.KIM,
    level: 0,
    atk: 10,
    def: 0,
    hp: 0,
    crit: 0.05,
    description: "Thanh kiếm rèn bằng sắt vụn của phàm nhân, rỉ sét loang lổ.",
    iconName: "Sword"
  },
  {
    id: "init_armor",
    name: "Thô Bố Y Phục",
    slot: EquipmentSlotType.AO,
    rarity: Rarity.THUONG,
    element: ElementType.MOC,
    level: 0,
    atk: 0,
    def: 5,
    hp: 30,
    crit: 0,
    description: "Chiếc áo vải gai mộc mạc che mưa che gió.",
    iconName: "Shirt"
  },
  {
    id: "init_helmet",
    name: "Vải Gai Khăn Đầu",
    slot: EquipmentSlotType.MU,
    rarity: Rarity.THUONG,
    element: ElementType.THO,
    level: 0,
    atk: 0,
    def: 3,
    hp: 15,
    crit: 0,
    description: "Khăn quấn đầu đơn sơ của đệ tử nhập môn.",
    iconName: "Crown"
  }
];

export const STATIC_QUESTS: Quest[] = [
  {
    id: "quest_1",
    title: "Thức Tỉnh Tiên Căn",
    description: "Luyện công đến Luyện Khí Tầng 1 để thấu hiểu năng lượng tiên linh.",
    targetType: "LEVEL_UP",
    targetName: "Level",
    targetCount: 1,
    currentCount: 0,
    rewardExp: 100,
    rewardGold: 100,
    rewardStones: 2,
    status: "IN_PROGRESS"
  },
  {
    id: "quest_2",
    title: "Diệt Trừ Độc Nhãn Yêu Thú",
    description: "Tiêu diệt 5 Độc Nhãn Yêu Thú đang phá hoại thảo mộc linh sơn.",
    targetType: "KILL",
    targetName: "Độc Nhãn Thú",
    targetCount: 5,
    currentCount: 0,
    rewardExp: 350,
    rewardGold: 300,
    rewardStones: 5,
    status: "IN_PROGRESS"
  },
  {
    id: "quest_3",
    title: "Thu Thập Linh Dược Thảo",
    description: "Thu thập 3 Linh Dược từ linh thảo sơn dã hoặc quái vật rơi ra để tiến hành Luyện Đan.",
    targetType: "COLLECT",
    targetName: "Linh Dược Thảo",
    targetCount: 3,
    currentCount: 0,
    rewardExp: 400,
    rewardGold: 200,
    rewardStones: 4,
    status: "IN_PROGRESS"
  },
  {
    id: "quest_4",
    title: "Kiếm Tạo Thần Phong",
    description: "Cường hóa bất kỳ một món trang bị lên cấp +3.",
    targetType: "LEVEL_UP",
    targetName: "EnhanceLevel",
    targetCount: 3,
    currentCount: 0,
    rewardExp: 500,
    rewardGold: 500,
    rewardStones: 8,
    status: "IN_PROGRESS"
  },
  {
    id: "quest_5_kim",
    title: "Bí Cảnh Tìm Thần Kiếm",
    description: "Chỉ dành cho Kiếm Tu: Tiêu diệt Ma Kiếm Thần Quái hệ Mộc cực mạnh.",
    targetType: "KILL",
    targetName: "Thổ Ma Kiếm Quái",
    targetCount: 1,
    currentCount: 0,
    rewardExp: 800,
    rewardGold: 800,
    rewardStones: 10,
    rewardItem: true,
    status: "IN_PROGRESS",
    elementRequirement: ElementType.KIM
  },
  {
    id: "quest_5_moc",
    title: "Bách Thảo Trị Độc",
    description: "Chỉ dành cho Y Tu/Đan Sư: Tiêu diệt Ma Đằng Hắc Thú hệ Thổ đang gây nhiễm độc linh mạch.",
    targetType: "KILL",
    targetName: "Hắc Thần Thổ Quái",
    targetCount: 1,
    currentCount: 0,
    rewardExp: 800,
    rewardGold: 800,
    rewardStones: 10,
    rewardItem: true,
    status: "IN_PROGRESS",
    elementRequirement: ElementType.MOC
  },
  {
    id: "quest_5_thuy",
    title: "Băng Tinh Bí Cảnh",
    description: "Chỉ dành cho Pháp Sư: Chinh phục Tuyết Quái hệ Hỏa tại Băng Cực Bí Cảnh.",
    targetType: "KILL",
    targetName: "Xích Quỷ Hỏa Ma",
    targetCount: 1,
    currentCount: 0,
    rewardExp: 800,
    rewardGold: 800,
    rewardStones: 10,
    rewardItem: true,
    status: "IN_PROGRESS",
    elementRequirement: ElementType.THUY
  },
  {
    id: "quest_5_hoa",
    title: "Lửa Đỏ Tru Ma",
    description: "Chỉ dành cho Khí Sư: Nung nóng lò luyện bằng cách tiêu diệt Hỏa Diễm Ma Điểu hệ Kim.",
    targetType: "KILL",
    targetName: "Kim Giáp Ma Điểu",
    targetCount: 1,
    currentCount: 0,
    rewardExp: 800,
    rewardGold: 800,
    rewardStones: 10,
    rewardItem: true,
    status: "IN_PROGRESS",
    elementRequirement: ElementType.HOA
  },
  {
    id: "quest_5_tho",
    title: "Thổ Sơn Bảo Trận",
    description: "Chỉ dành cho Trận Sư: Củng cố pháp trận bằng cách trấn áp Ma Thủy Giải hệ Thủy.",
    targetType: "KILL",
    targetName: "Thủy Nhãn Ma Cua",
    targetCount: 1,
    currentCount: 0,
    rewardExp: 800,
    rewardGold: 800,
    rewardStones: 10,
    rewardItem: true,
    status: "IN_PROGRESS",
    elementRequirement: ElementType.THO
  },
  {
    id: "quest_6",
    title: "Trừ Yêu Sát BOSS: Kết Thúc Thử Thách",
    description: "Đột phá đạt Luyện Khí Tầng 10 và khiêu chiến thành công BOSS Vạn Niên Yêu Vương.",
    targetType: "BOSS",
    targetName: "BOSS Yêu Vương",
    targetCount: 1,
    currentCount: 0,
    rewardExp: 2000,
    rewardGold: 2000,
    rewardStones: 20,
    status: "IN_PROGRESS"
  }
];

// Helper to generate rich items of any rarity & slot from the Equipment Catalog
export function createRandomItem(
  rarity?: Rarity,
  forceSlot?: EquipmentSlotType,
  fixedElement?: ElementType,
  itemLevel: number = 1
): Item {
  const rarities = [Rarity.THUONG, Rarity.TOT, Rarity.HIEM, Rarity.HUYEN_THOAI];
  const itemRarity = rarity || rarities[Math.floor(Math.random() * rarities.length)];
  const safeLevel = Math.max(1, itemLevel);

  const wearableSlots = [
    EquipmentSlotType.VU_KHI,
    EquipmentSlotType.MU,
    EquipmentSlotType.AO,
    EquipmentSlotType.DAI_LUNG,
    EquipmentSlotType.BAO_TAY,
    EquipmentSlotType.GIAY,
    EquipmentSlotType.DAY_CHUYEN,
    EquipmentSlotType.NHAN,
    EquipmentSlotType.NHAN_2,
    EquipmentSlotType.NGOC_BOI,
    EquipmentSlotType.PHI_PHONG,
    EquipmentSlotType.QUAN_AN,
    EquipmentSlotType.PHAP_BAO_1,
    EquipmentSlotType.PHAP_BAO_2,
  ];
  const isHighRarity =
    itemRarity === Rarity.HIEM ||
    itemRarity === Rarity.HUYEN_THOAI ||
    itemRarity === Rarity.THAN_THOAI;

  const itemSlot =
    forceSlot ||
    (isHighRarity && Math.random() < 0.07
      ? EquipmentSlotType.THU_CUOI
      : wearableSlots[Math.floor(Math.random() * wearableSlots.length)]);

  const elements = [ElementType.KIM, ElementType.MOC, ElementType.THUY, ElementType.HOA, ElementType.THO];
  const itemElement = fixedElement || elements[Math.floor(Math.random() * elements.length)];

  if (isHighRarity) {
    // 30% chance to drop a Named Immortal Set piece
    const matchingSets = NAMED_SET_DEFINITIONS.filter(
      (s) =>
        (!fixedElement || s.element === fixedElement) &&
        s.pieces.some((p) => p.slot === itemSlot)
    );
    if (matchingSets.length > 0 && Math.random() < 0.3) {
      const pickedSet = matchingSets[Math.floor(Math.random() * matchingSets.length)];
      return createSetEquipment(pickedSet.id, itemSlot, itemRarity, safeLevel);
    }

    // 22% chance to drop a Signature Unique Iconic item
    const matchingUniques = getUniqueEquipmentPool({
      slot: itemSlot,
      rarity: itemRarity,
    }).filter((u) => !fixedElement || u.element === fixedElement);
    if (matchingUniques.length > 0 && Math.random() < 0.25) {
      const pickedUnique = matchingUniques[Math.floor(Math.random() * matchingUniques.length)];
      return createUniqueEquipment(pickedUnique.id, Math.max(safeLevel, pickedUnique.recommendedLevel));
    }
  }

  return createCatalogEquipment(itemSlot, itemRarity, itemElement, safeLevel);
}

// Realm conversion helper
export interface RealmConfig {
  realmName: string;
  layer: number;
  fullName: string;
}

export function getRealmInfo(level: number): RealmConfig {
  if (level === 0) {
    return { realmName: "Luyện Thể", layer: 0, fullName: "Luyện Thể Kỳ (Phàm nhân)" };
  }
  const realms = [
    "Luyện Khí",
    "Trúc Cơ",
    "Kim Đan",
    "Nguyên Anh",
    "Hóa Thần",
    "Luyện Hư",
    "Hợp Thể",
    "Đại Thừa",
    "Độ Kiếp",
    "Chân Tiên"
  ];
  const realmIndex = Math.min(realms.length - 1, Math.floor((level - 1) / 10));
  const layer = ((level - 1) % 10) + 1;
  const realmName = realms[realmIndex];
  const isVienMan = level >= 100;
  return {
    realmName,
    layer,
    fullName: isVienMan ? `${realmName} Kỳ Viên Mãn (Cấp 100)` : `${realmName} Tầng ${layer}`
  };
}

// Dynamic skills per realm dictionary
export function getSkillsForLevel(element: ElementType, level: number) {
  const realms = [
    "Luyện Khí",
    "Trúc Cơ",
    "Kim Đan",
    "Nguyên Anh",
    "Hóa Thần",
    "Luyện Hư",
    "Hợp Thể",
    "Đại Thừa"
  ];
  const rIndex = level === 0 ? 0 : Math.min(realms.length - 1, Math.floor((level - 1) / 10));
  const realmName = realms[rIndex];

  // Specific dynamic multipliers
  const mult = 1 + rIndex * 0.4;

  const skillDb: Record<ElementType, Record<string, { active: string, passive: string, activeDesc: string, passiveDesc: string }>> = {
    [ElementType.KIM]: {
      "Luyện Khí": {
        active: "Nhất Kiếm Khai Sơn",
        passive: "Kiếm Tâm Độc Nhất",
        activeDesc: "Ngưng tụ linh lực phóng đường kiếm quang dũng mãnh gây 180% sát thương ngũ hành hệ Kim.",
        passiveDesc: "+15% Chí mạng và tăng 20% sát thương vật lý."
      },
      "Trúc Cơ": {
        active: "Ngự Kiếm Cửu Thiên",
        passive: "Kiếm Ý Cộng Minh",
        activeDesc: "Lái thanh ngự kiếm xuyên thiên kiếp gây 220% sát thương ngũ hành hệ Kim và găm kiếm khí.",
        passiveDesc: "+18% Chí mạng và tăng 25% công kích hệ Kim."
      },
      "Kim Đan": {
        active: "Thiên Kiếm Trận Pháp",
        passive: "Kim Đan Kiếm Hồn",
        activeDesc: "Dàn kiếm trận ngập lôi vũ chém nát kẻ thù gây 260% sát thương ngũ hành sấm chớp.",
        passiveDesc: "+22% Chí mạng và tăng mạnh 30% giáp hộ pháp."
      },
      "Nguyên Anh": {
        active: "Song Kiếm Đồng Hồn",
        passive: "Kiếm Hồn Phụ Thể",
        activeDesc: "Triệu hồn song kiếm hợp nhất chém rực lửa gây 300% sát thương thần thông cực hạn.",
        passiveDesc: "+25% Chí mạng và kháng 15% tất cả sát thương dã ngoại."
      },
      "Hóa Thần": {
        active: "Thiên Kiếm Lĩnh Vực",
        passive: "Kiếm Thần Ý Cảnh",
        activeDesc: "Mở rộng dị giới vô ảnh kiếm băm nát vạn quái gây 340% sát thương diện rộng.",
        passiveDesc: "+30% Chí mạng và tăng tốc chạy thêm 20%."
      },
      "Luyện Hư": {
        active: "Hư Không Kiếm Bộ",
        passive: "Hư Không Kiếm Ý",
        activeDesc: "Dịch chuyển nhanh qua kẻ địch xé rách không gian gây 380% sát thương hư ảnh.",
        passiveDesc: "+35% Chí mạng và tăng 40% ATK gốc."
      },
      "Hợp Thể": {
        active: "Nhân Kiếm Hợp Nhất",
        passive: "Thiên Kiếm Linh Thể",
        activeDesc: "Hóa thành thanh kiếm vạn trượng xuyên thủng mọi BOSS gây 420% sát thương tối thượng.",
        passiveDesc: "+40% Chí mạng và miễn nhiễm bị đẩy lùi từ quái."
      },
      "Đại Thừa": {
        active: "Tru Tiên Kiếm Trận",
        passive: "Vô Thượng Kiếm Đạo",
        activeDesc: "Mở tru tiên đại trận, vạn kiếm tru tà hủy diệt toàn thế giới, gây 500% sát thương hệ Kim sấm sét.",
        passiveDesc: "+50% Chí mạng và tăng gấp đôi tốc độ hồi chiêu né."
      }
    },
    [ElementType.MOC]: {
      "Luyện Khí": {
        active: "Thanh Đằng Triền Thân",
        passive: "Linh Diệp Hộ Thể",
        activeDesc: "Kích hoạt dây leo gai độc trói chân kẻ địch gây 120% sát thương tức thì và độc tố rút máu.",
        passiveDesc: "Tự động hồi 3% HP tối đa mỗi 3 giây."
      },
      "Trúc Cơ": {
        active: "Vạn Mộc Sinh Hoa",
        passive: "Sinh Mệnh Cộng Minh",
        activeDesc: "Bắn ra sóng hoa hồi phục kết hợp nụ hoa độc gây 160% sát thương bùng nổ.",
        passiveDesc: "Tự động hồi phục linh lực cực nhanh và tăng 15% giáp pháp phòng."
      },
      "Kim Đan": {
        active: "Độc Vụ Thiên Lâm",
        passive: "Đan Tâm Bất Diệt",
        activeDesc: "Xả chùm sương độc lan rộng ăn mòn sinh lực quái vật gây 200% sát thương mộc nguyên.",
        passiveDesc: "Tăng 20% lượng thuốc bồi bổ từ thần đan tự chế."
      },
      "Nguyên Anh": {
        active: "Thanh Liên Nguyên Anh",
        passive: "Song Hồn Dưỡng Sinh",
        activeDesc: "Sen xanh thanh khiết nở rộ hất tung vạn tà ác gây 240% sát thương diện rộng.",
        passiveDesc: "+25% Tổng lượng HP tối đa cho tiên thể cứu thế."
      },
      "Hóa Thần": {
        active: "Thần Mộc Lĩnh Vực",
        passive: "Vạn Linh Dưỡng Đạo",
        activeDesc: "Triệu hồi cổ thụ linh thiêng nghiền nát đất đá quái thú gây 280% sát thương.",
        passiveDesc: "Tất cả đồng đội xung quanh (nếu có) được cộng hưởng hồi máu liên tục."
      },
      "Luyện Hư": {
        active: "Hư Không Linh Thụ",
        passive: "Mộc Linh Tuần Hoàn",
        activeDesc: "Gieo mầm hạt hư vô hút cạn linh năng kẻ thù gây 320% sát thương thần bí.",
        passiveDesc: "Chuyển hóa 5% sát thương đánh ra thành sinh mệnh hồi phục tiên thể."
      },
      "Hợp Thể": {
        active: "Thiên Địa Đồng Sinh",
        passive: "Sinh Mệnh Bất Tức",
        activeDesc: "Hòa nhập tiên cơ đại ngàn quật ngã ngàn quỷ quái gây 360% sát thương dồn dập.",
        passiveDesc: "Nhận hiệu ứng miễn tử thụ động (hồi sinh lập tức với 30% HP một lần mỗi 180s)."
      },
      "Đại Thừa": {
        active: "Kiến Mộc Khai Thiên",
        passive: "Vạn Vật Trường Sinh",
        activeDesc: "Triệu hồi thần mộc Kiến Mộc đâm thủng tầng mây quật dập vạn dã quỷ gây 450% sát thương mộc thuật chí tôn.",
        passiveDesc: "Hồi sinh lực bất tử vô song, tăng 50% HP gốc và kháng hoàn toàn độc tố."
      }
    },
    [ElementType.THUY]: {
      "Luyện Khí": {
        active: "Hàn Băng Thần Tiễn",
        passive: "Huyền Băng Thể Chất",
        activeDesc: "Bắn băng tiễn làm chậm quái 40% và gây 140% sát thương thủy tinh khiếu nại.",
        passiveDesc: "Tăng 15% Giáp và phản kích làm chậm dã quái khi bị vây đánh."
      },
      "Trúc Cơ": {
        active: "Băng Hà Kết Giới",
        passive: "Huyền Thủy Tuần Hoàn",
        activeDesc: "Khởi động lồng băng nhốt vạn vật đóng băng 2s gây 180% sát thương thạch băng.",
        passiveDesc: "Tăng 20% MP tối đa và đẩy nhanh tốc độ hồi MP."
      },
      "Kim Đan": {
        active: "Thiên Sơn Tuyết Vũ",
        passive: "Băng Tâm Pháp Trận",
        activeDesc: "Tuyết lở vạn niên trút xuống đầu boss gây 220% sát thương sương giá.",
        passiveDesc: "Đòn đánh thường có 15% cơ hội đóng băng mục tiêu tại chỗ."
      },
      "Nguyên Anh": {
        active: "Kính Hoa Thủy Nguyệt",
        passive: "Huyễn Thủy Đồng Tâm",
        activeDesc: "Phân thân ảo ảnh nước quấy nhiễu quái gây bùng nổ 260% sát thương diện rộng.",
        passiveDesc: "Tăng 15% Tốc độ di chuyển và tăng 20% tỉ lệ Né tránh hoàn hảo."
      },
      "Hóa Thần": {
        active: "Cửu Thiên Hàn Vực",
        passive: "Hàn Nguyệt Đạo Tâm",
        activeDesc: "Thổi tuyết lạnh thấu xương ăn mòn linh lực quái vật gây 300% sát thương.",
        passiveDesc: "+25% Công pháp sát thương phép ngũ hành hệ Thủy."
      },
      "Luyện Hư": {
        active: "Thủy Kính Huyễn Giới",
        passive: "Huyễn Cảnh Chân Nhân",
        activeDesc: "Mở gương ảo thấu thiên linh gây 340% sát thương sấm băng tuyệt sắc.",
        passiveDesc: "Tự động tạo lá chắn băng hấp thụ sát thương bằng 15% HP tối đa mỗi 12 giây."
      },
      "Hợp Thể": {
        active: "Thiên Hà Hóa Thân",
        passive: "Thủy Linh Chi Thể",
        activeDesc: "Hóa thân thành rồng nước khổng lồ càn quét bản đồ gây 380% sát thương cuồng nộ.",
        passiveDesc: "Nhận 30% Miễn nhiễm sát thương hệ Hỏa khắc tinh."
      },
      "Đại Thừa": {
        active: "Vạn Hải Quy Khư",
        passive: "Thái Âm Huyền Thủy",
        activeDesc: "Hút toàn bộ đại dương nhấn chìm vạn ma quỷ vào lòng biển sâu gây cực hạn 450% sát thương.",
        passiveDesc: "Vô hạn chân năng linh lực, sát thương phép hệ Thủy bỏ qua hoàn toàn kháng tính phòng ngự của quái."
      }
    },
    [ElementType.HOA]: {
      "Luyện Khí": {
        active: "Liệt Diễm Hỏa Trảm",
        passive: "Cửu Dương Chân Hỏa",
        activeDesc: "Quét luồng sóng lửa thiêu rụi kẻ địch về phía trước gây 160% sát thương thiêu đốt.",
        passiveDesc: "Tăng 20% Sức mạnh tấn công vật lý và thiêu đốt quái."
      },
      "Trúc Cơ": {
        active: "Xích Viêm Hỏa Luân",
        passive: "Hỏa Mạch Thông Kinh",
        activeDesc: "Quăng bánh xe lửa bùng cháy nghiền nát hàng ngũ yêu quái gây 200% sát thương.",
        passiveDesc: "Gây thêm 10% sát thương bỏng trực tiếp liên tục theo giây."
      },
      "Kim Đan": {
        active: "Thiên Hỏa Vẫn Tinh",
        passive: "Kim Đan Liệt Viêm",
        activeDesc: "Triệu hồi mưa thiên thạch đỏ rơi dồn dập tàn phá dã ngoại gây 240% sát thương.",
        passiveDesc: "Hạ gục một kẻ địch giúp hồi ngay lập tức 5% lượng MP đã tổn hao."
      },
      "Nguyên Anh": {
        active: "Viêm Đế Thần Thể",
        passive: "Hỏa Hồn Đồng Sinh",
        activeDesc: "Bùng phát ngọn lửa đỏ thiêu rụi vạn dã ma xung quanh gây 280% sát thương thần thoại.",
        passiveDesc: "Tăng 25% sát thương đòn đánh bộc phá chí mạng hệ Hỏa."
      },
      "Hóa Thần": {
        active: "Cửu Dương Liệt Giới",
        passive: "Liệt Dương Chi Tâm",
        activeDesc: "Tạo sa mạc dung nham thiêu đốt toàn vẹn quái thú gây 320% sát thương bỏng rát.",
        passiveDesc: "Gia tăng đáng kể +20% tốc độ đánh cận chiến phừng cháy."
      },
      "Luyện Hư": {
        active: "Hư Không Viêm Long",
        passive: "Viêm Hồn Triệu Hồi",
        activeDesc: "Gọi rồng lửa hư không càn quét thiêu rụi trời đất gây 360% sát thương nổ bùng.",
        passiveDesc: "Nhận 15% khả năng phản đòn lửa đốt cháy đối thủ."
      },
      "Hợp Thể": {
        active: "Liệt Diễm Chân Thân",
        passive: "Bất Diệt Viêm Thể",
        activeDesc: "Hóa thành thần lửa khổng lồ giẫm đạp tan nát lôi âm quái gây 400% sát thương.",
        passiveDesc: "Tăng 30% Sức công kích và đòn chí mạng luôn làm choáng kẻ thù trong 0.5s."
      },
      "Đại Thừa": {
        active: "Hồng Liên Diệt Thế",
        passive: "Thái Dương Chân Viêm",
        activeDesc: "Nở ra đóa hoa sen lửa hủy diệt luân hồi tàn phá vạn tà ác, gây cực đại 500% sát thương địa tâm thần hỏa.",
        passiveDesc: "Thiêu rụi vĩnh hằng, đòn đánh giảm 35% phòng ngự vật lý của đối thủ vĩnh viễn."
      }
    },
    [ElementType.THO]: {
      "Luyện Khí": {
        active: "Huyền Thổ Kiên Thuẫn",
        passive: "Thổ Thần Trì Trọng",
        activeDesc: "Dậm chân tạo sóng địa chấn hất tung quái gây 120% sát thương và làm choáng 1.5s.",
        passiveDesc: "Tăng 25% HP tối đa và giảm 10% sát thương nhận vào."
      },
      "Trúc Cơ": {
        active: "Bát Quái Trấn Địa",
        passive: "Địa Mạch Cộng Minh",
        activeDesc: "Khởi tạo vòng bát quái làm choáng diện rộng và đè bẹp yêu thú gây 160% sát thương.",
        passiveDesc: "Khi HP dưới 40%, tự động nhận khiên đất chặn 100 sát thương trong 5 giây (Cooldow 40s)."
      },
      "Kim Đan": {
        active: "Sơn Hà Trấn Ấn",
        passive: "Kim Đan Thạch Tâm",
        activeDesc: "Quăng khối ấn ngọc đè bẹp vạn yêu thú gây 200% sát thương ngũ hành hệ Thổ.",
        passiveDesc: "Kháng hoàn toàn mọi hiệu ứng khống chế từ quái dã ngoại."
      },
      "Nguyên Anh": {
        active: "Huyền Vũ Trấn Hải",
        passive: "Đồng Tâm Hộ Pháp",
        activeDesc: "Triệu linh hồn rùa cổ đại giáp bảo vệ vẹn toàn gây 240% sát thương nén gạch.",
        passiveDesc: "Tăng 35% phòng thủ giáp hộ thân và phản lại 20% sát thương tầm cận."
      },
      "Hóa Thần": {
        active: "Cửu Sơn Kết Giới",
        passive: "Sơn Hải Đạo Tâm",
        activeDesc: "Dựng kết giới đá núi chặn đứng vây hãm yêu quái gây 280% sát thương kẹp nát.",
        passiveDesc: "Khi đứng yên tĩnh tọa, tốc độ hồi phục HP tăng gấp 3 lần bình thường."
      },
      "Luyện Hư": {
        active: "Thiên Địa Thạch Ngục",
        passive: "Địa Linh Phản Chấn",
        activeDesc: "Nhốt kẻ địch trong ngục đá nổ tung gây 320% sát thương nghiền nát.",
        passiveDesc: "Được cộng thêm chỉ số ATK bằng 15% tổng chỉ số Giáp DEF đang mặc."
      },
      "Hợp Thể": {
        active: "Sơn Hà Chân Thân",
        passive: "Bất Động Minh Vương",
        activeDesc: "Hóa thành người đá vạn trượng giẫm vỡ lôi âm ma quỷ gây 360% sát thương.",
        passiveDesc: "Nhận 40% Kháng tất cả các hệ nguyên tố dị giới tấn công."
      },
      "Đại Thừa": {
        active: "Sơn Hà Xã Tắc Đồ",
        passive: "Thiên Địa Bất Động",
        activeDesc: "Trải bức họa sơn hà xã tắc, phong ấn vạn ma quái hóa kiếp phàm trần gây cực đại 450% sát thương nén núi.",
        passiveDesc: "Minh vương hộ thể vĩnh cửu, giảm 50% tất cả các nguồn sát thương ngoại đạo và miễn tử 1 lần."
      }
    }
  };

  const selected = skillDb[element]?.[realmName] || skillDb[ElementType.KIM]["Luyện Khí"];

  return {
    startingSkill: {
      id: `${element.toLowerCase()}_active_lvl`,
      name: selected.active,
      type: "ACTIVE" as const,
      description: selected.activeDesc,
      cooldown: Math.max(2, 3.5 - rIndex * 0.2),
      mpCost: Math.round(10 + rIndex * 4),
      damageMultiplier: parseFloat((1.5 + rIndex * 0.4).toFixed(1)),
      unlockedAt: 1
    },
    passiveSkill: {
      id: `${element.toLowerCase()}_passive_lvl`,
      name: selected.passive,
      type: "PASSIVE" as const,
      description: selected.passiveDesc,
      cooldown: 0,
      mpCost: 0,
      damageMultiplier: 0,
      unlockedAt: 5
    },
    ultimateSkill: {
      id: `${element.toLowerCase()}_ultimate_lvl`,
      name: `Thần Thông: ${selected.active} Kiếp Vũ`,
      type: "ACTIVE" as const,
      description: `Ngưng tụ tu vi ${realmName} kỳ xả hàng ngàn luồng pháp lực cực đại tàn sát vạn vật trên màn hình, gây ${parseFloat((3.0 + rIndex * 0.5).toFixed(1))}x sát thương.`,
      cooldown: Math.max(8, 14 - rIndex * 0.5),
      mpCost: Math.round(30 + rIndex * 6),
      damageMultiplier: parseFloat((3.0 + rIndex * 0.5).toFixed(1)),
      unlockedAt: 10
    }
  };
}

// Spiritual Companion pets database
export interface SpiritPet {
  id: string;
  name: string;
  element: ElementType;
  icon: string;
  atkMultiplier: number;
  critMultiplier: number;
  defMultiplier: number;
  hpMultiplier: number;
  color: string;
  description: string;
  goldCost: number;
}

export const SPIRIT_PETS: SpiritPet[] = [
  {
    id: "pet_phoenix",
    name: "Tiểu Hỏa Phượng (Phoenix)",
    element: ElementType.HOA,
    icon: "🔥",
    atkMultiplier: 0.12,
    critMultiplier: 0.05,
    defMultiplier: 0,
    hpMultiplier: 0,
    color: "#f43f5e",
    description: "Hỏa hệ linh điểu, nung đúc tiên đan hộ thể, gia tăng đòn tấn công ATK thần thông phừng phừng hỏa diễm.",
    goldCost: 800
  },
  {
    id: "pet_tiger",
    name: "Tây Phương Bạch Hổ (White Tiger)",
    element: ElementType.KIM,
    icon: "🐅",
    atkMultiplier: 0.08,
    critMultiplier: 0.15,
    defMultiplier: 0,
    hpMultiplier: 0,
    color: "#fbbf24",
    description: "Thần thú chiến thần, ngưng sát khí làm kiếm ý chí mạng, nâng chí mạng CRIT bùng phát uy lực.",
    goldCost: 1000
  },
  {
    id: "pet_tortoise",
    name: "Huyền Vũ Linh Quy (Black Tortoise)",
    element: ElementType.THO,
    icon: "🐢",
    atkMultiplier: 0,
    critMultiplier: 0,
    defMultiplier: 0.25,
    hpMultiplier: 0.15,
    color: "#f97316",
    description: "Minh vương thạch trận hộ vệ, đắp đá ngọc bảo hộ đan điền dã ngoại, tăng phòng ngự DEF tuyệt đỉnh.",
    goldCost: 750
  },
  {
    id: "pet_dragon",
    name: "Đông Hải Thanh Long (Azure Dragon)",
    element: ElementType.THUY,
    icon: "🐉",
    atkMultiplier: 0.10,
    critMultiplier: 0.03,
    defMultiplier: 0.10,
    hpMultiplier: 0.10,
    color: "#06b6d4",
    description: "Vương long phun sương tuyết vây bọc mục tiêu làm chậm, gia tăng cân bằng mọi chỉ số sinh lực.",
    goldCost: 1200
  }
];

// Materials for the blacksmith forge
export interface ForgeMaterial {
  name: string;
  element: ElementType;
  statBonus: string;
  rarity: string;
}

export const FORGE_MATERIALS = {
  CO_KHUNG: [
    { name: "Thái Ất Tinh Kim (Kim)", element: ElementType.KIM, statBonus: "+ATK, +CRIT", rarity: "Huyền Thoại" },
    { name: "Huyền Thiết Thô (Thổ)", element: ElementType.THO, statBonus: "+DEF, +HP", rarity: "Thường" },
    { name: "Tinh Thần Sa (Kim)", element: ElementType.KIM, statBonus: "+ATK", rarity: "Hiếm" },
    { name: "Cốt Yêu Thú Vạn Niên (Thủy)", element: ElementType.THUY, statBonus: "+ATK, +DEF", rarity: "Hiếm" }
  ],
  MACH_DAN: [
    { name: "Long Huyết Mộc (Mộc)", element: ElementType.MOC, statBonus: "+HP, +Hồi Máu", rarity: "Hiếm" },
    { name: "Gân Yêu Thú Cổ Đại (Kim)", element: ElementType.KIM, statBonus: "+CRIT", rarity: "Hiếm" },
    { name: "Băng Tủy Linh Thạch (Thủy)", element: ElementType.THUY, statBonus: "+MP, +Linh Lực", rarity: "Hiếm" }
  ],
  LOI_LINH: [
    { name: "U Minh Linh Thạch (Thổ)", element: ElementType.THO, statBonus: "+DEF", rarity: "Thường" },
    { name: "Xích Hỏa Tinh Kim (Hỏa)", element: ElementType.HOA, statBonus: "+ATK cực cao", rarity: "Huyền Thoại" },
    { name: "Cửu Thiên Nội Đan (Mộc)", element: ElementType.MOC, statBonus: "+HP cực cao", rarity: "Huyền Thoại" }
  ],
  TOI_LUYEN: [
    { name: "Thiên Linh Tuyền (Thủy)", element: ElementType.THUY, statBonus: "Ổn định tiên cơ", rarity: "Hiếm" },
    { name: "Địa Tâm Thần Hỏa (Hỏa)", element: ElementType.HOA, statBonus: "Bộc phát sát thương", rarity: "Huyền Thoại" }
  ]
};

export interface CongPhapActiveSkill {
  id: string;
  name: string;
  element: ElementType;
  pointCost: number;
  cooldown: number;
  mpCost: number;
  damageMultiplier: number;
  description: string;
  icon: string;
  effectType: "aoe_knockback" | "elemental_burst" | "freeze_wave" | "heal_spikes" | "earth_slam" | "lightning_stun";
  requiredMaterial?: { name: string; count: number };
  stunDuration?: number; // seconds
  stunChance?: number; // 0.0 to 1.0
}

export const CONG_PHAP_ACTIVE_SKILLS: CongPhapActiveSkill[] = [
  {
    id: "loi_phat",
    name: "Lôi Phạt",
    element: ElementType.KIM,
    pointCost: 15,
    cooldown: 7,
    mpCost: 30,
    damageMultiplier: 3.2,
    icon: "⚡",
    effectType: "lightning_stun",
    requiredMaterial: { name: "Đá Lôi Kiếp", count: 3 },
    stunDuration: 1.5,
    stunChance: 0.85,
    description: "Ngưng tụ thiên lôi giáng thế trừng phạt, gây 320% sát thương ngũ hành hệ Kim và có 85% tỉ lệ làm choáng (stun) mục tiêu trong 1.5 giây, vô hiệu hóa hoàn toàn đòn đánh!"
  },
  {
    id: "kim_storm",
    name: "Vạn Kiếm Quy Tông Trận",
    element: ElementType.KIM,
    pointCost: 25,
    cooldown: 8,
    mpCost: 25,
    damageMultiplier: 2.5,
    icon: "🗡️",
    effectType: "aoe_knockback",
    description: "Ngưng kết kiếm quang hộ thể vây quanh chu vi, càn quét hất văng và đẩy lùi mạnh mẽ mọi kẻ địch lân cận, gây 250% sát thương Kim."
  },
  {
    id: "moc_guard",
    name: "Thần Diệu Vạn Mộc Trận",
    element: ElementType.MOC,
    pointCost: 25,
    cooldown: 9,
    mpCost: 20,
    damageMultiplier: 1.5,
    icon: "🌱",
    effectType: "heal_spikes",
    description: "Khơi dậy tiên mộc gai độc từ lòng đất hất tung kẻ địch trong tầm mắt, đồng thời hồi trị thương tức thì 20% HP tối đa cho bản thân."
  },
  {
    id: "thuy_freeze",
    name: "Băng Phong Biển Cả Quyết",
    element: ElementType.THUY,
    pointCost: 25,
    cooldown: 10,
    mpCost: 30,
    damageMultiplier: 2.0,
    icon: "❄️",
    effectType: "freeze_wave",
    description: "Hóa nước thành hàn băng triều dâng quét ngang toàn cõi, đóng băng cứng đơ mọi tà quỷ ác ma trong 3.5 giây và gây 200% sát thương Thủy."
  },
  {
    id: "hoa_burst",
    name: "Cửu Thiên Thần Hỏa Phá",
    element: ElementType.HOA,
    pointCost: 25,
    cooldown: 7,
    mpCost: 35,
    damageMultiplier: 4.5,
    icon: "🔥",
    effectType: "elemental_burst",
    description: "Nhất hỏa phá thiên kiếp! Kích nổ năng lượng mặt trời đỏ thẫm rực cháy siêu tân tinh diện rộng, thiêu đốt gây 450% sát thương Hỏa bạo lực."
  },
  {
    id: "tho_slam",
    name: "Sơn Băng Địa Liệt Kiếp",
    element: ElementType.THO,
    pointCost: 25,
    cooldown: 8,
    mpCost: 25,
    damageMultiplier: 3.0,
    icon: "⛰️",
    effectType: "earth_slam",
    description: "Thần quyền nện đất gây chấn động nứt vỡ trời đất, tạo xung chấn áp chế làm chậm hất văng và làm choáng kẻ địch trong 2.5 giây, gây 300% sát thương Thổ."
  }
];

export interface BossData {
  id: string;
  name: string;
  element: ElementType;
  hp: number;
  atk: number;
  weakness: ElementType;
  description: string;
  rewards: string;
  icon: string;
}

export const BOSSES_LIST: BossData[] = [
  {
    id: "boss_id_99",
    name: "Vạn Niên Yêu Vương (BOSS)",
    element: ElementType.HOA,
    hp: 2500,
    atk: 65,
    weakness: ElementType.THUY,
    description: "Một vị yêu vương tích lũy vạn năm tu vi ngự trị linh sơn lửa, ngọn lửa của hắn có thể thiêu rụi cả bầu trời và làm tan chảy binh khí.",
    rewards: "Tỷ lệ rơi trang bị Huyền Thoại, 1200 Vàng, 600 EXP, 10 Đá Cường Hóa, 5 Linh Dược",
    icon: "👹"
  },
  {
    id: "boss_id_100",
    name: "Cửu Thiên Lôi Bằng (BOSS)",
    element: ElementType.KIM,
    hp: 1800,
    atk: 75,
    weakness: ElementType.HOA,
    description: "Thần điểu sinh ra từ lôi điện chín tầng trời, di chuyển nhanh như chớp giật, móng vuốt mang sức mạnh Kim tàn phá cực đại.",
    rewards: "Tỷ lệ rơi trang bị Huyền Thoại, 1400 Vàng, 700 EXP, 12 Đá Cường Hóa, 6 Linh Dược",
    icon: "🦅"
  },
  {
    id: "boss_id_101",
    name: "Thiên Địa Thụ Yêu (BOSS)",
    element: ElementType.MOC,
    hp: 3200,
    atk: 50,
    weakness: ElementType.KIM,
    description: "Cổ mộc vạn năm hút trọn linh khí thiên địa hóa hình, cơ thể dẻo dai bách độc bất xâm và khả năng tự chữa lành thương tổn đáng sợ.",
    rewards: "Tỷ lệ rơi trang bị Huyền Thoại, 1500 Vàng, 800 EXP, 15 Đá Cường Hóa, 8 Linh Dược",
    icon: "🌲"
  },
  {
    id: "boss_id_102",
    name: "Hắc Hải Thủy Quái (BOSS)",
    element: ElementType.THUY,
    hp: 2400,
    atk: 60,
    weakness: ElementType.THO,
    description: "Cự thú thống trị vùng biển đen sâu thẳm ẩn chứa vạn trượng hàn băng, hơi thở của nó có thể đóng băng kinh mạch của tu sĩ.",
    rewards: "Tỷ lệ rơi trang bị Huyền Thoại, 1300 Vàng, 650 EXP, 11 Đá Cường Hóa, 5 Linh Dược",
    icon: "🐙"
  },
  {
    id: "boss_id_103",
    name: "Thạch Sơn Cự Nhân (BOSS)",
    element: ElementType.THO,
    hp: 4000,
    atk: 45,
    weakness: ElementType.MOC,
    description: "Hộ vệ đất đá cổ xưa thức tỉnh từ khe nứt địa long, toàn thân bọc giáp đá dầy đặc, phòng ngự vững như bàn thạch không thể xuyên phá.",
    rewards: "Tỷ lệ rơi trang bị Huyền Thoại, 1600 Vàng, 900 EXP, 16 Đá Cường Hóa, 10 Linh Dược",
    icon: "🗿"
  },
  {
    id: "boss_id_104",
    name: "Thiên Kiếp Chi Linh (BOSS)",
    element: ElementType.KIM,
    hp: 5500,
    atk: 90,
    weakness: ElementType.HOA,
    description: "Lôi kiếp hóa hình xuất hiện khi tu sĩ đạt Luyện Khí Tầng 10. Chưởng quản Cửu Thiên Thần Lôi, phóng lôi điện diện rộng hủy diệt kinh mạch.",
    rewards: "Trang bị Huyền Thoại Cửu Tiêu Lôi Thần Khải, 3000 Vàng, 2000 EXP, 25 Đá Cường Hóa, 15 Linh Dược",
    icon: "⚡"
  },
  {
    id: "boss_id_105",
    name: "Cửu Tiêu Lôi Đế (BOSS)",
    element: ElementType.KIM,
    hp: 7500,
    atk: 120,
    weakness: ElementType.HOA,
    description: "Boss Lôi Kiếp thứ hai ngự trị tầng Cửu Tiêu Lôi Ngục. Tích tụ Năng Lượng Lôi Kiếp giáng Lôi Phạt Tuyệt Diệt và sở hữu Lôi Giáp phản kích độc nhất vô nhị.",
    rewards: "Linh Hạch Lôi (100%), Cửu Tiêu Lôi Đế Ấn, 4500 Vàng, 3000 EXP, 35 Đá Cường Hóa, 20 Linh Dược",
    icon: "⚡👑⚡"
  },
  {
    id: "boss_id_106",
    name: "Huyền Minh Băng Đế (BOSS)",
    element: ElementType.THUY,
    hp: 9200,
    atk: 135,
    weakness: ElementType.THO,
    description: "Chúa tể Hàn Băng Tuyết Vực ngủ say dưới cực quang vạn năm, hơi thở đóng băng linh mạch và tạo khiên băng vĩnh cửu.",
    rewards: "Trang bị Huyền Thoại/Thần Thoại, 5200 Vàng, 3600 EXP, 40 Đá Cường Hóa, 24 Linh Dược",
    icon: "❄️👑"
  },
  {
    id: "boss_id_107",
    name: "Thái Cổ Kiếm Ma (BOSS)",
    element: ElementType.THO,
    hp: 11800,
    atk: 155,
    weakness: ElementType.MOC,
    description: "Kiếm linh tà ác hợp nhất từ vạn thanh cổ kiếm trong Thượng Cổ Kiếm Trủng, mỗi nhát chém mang kiếm khí xuyên phá phòng ngự.",
    rewards: "Trang bị Thần Thoại Kiếm Trủng, 6500 Vàng, 4400 EXP, 48 Đá Cường Hóa, 28 Linh Dược",
    icon: "⚔️👹"
  },
  {
    id: "boss_id_108",
    name: "Hỗn Độn Thiên Tôn (BOSS)",
    element: ElementType.KIM,
    hp: 15000,
    atk: 180,
    weakness: ElementType.HOA,
    description: "Tàn niệm chí tôn trấn giữ Cửu Trọng Thiên Khuyết, điều khiển Thiên Đạo Lôi Quang để thử thách tu sĩ bước vào Hóa Thần.",
    rewards: "Thần Bảo Tiên Khuyết, 8500 Vàng, 6000 EXP, 60 Đá Cường Hóa, 35 Linh Dược",
    icon: "🏯⚡"
  }
];


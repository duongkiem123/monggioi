/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType } from "../types";

export interface MapMonsterDef {
  name: string;
  element: ElementType;
  hpMult: number;
  atkMult: number;
  speedMult: number;
  isRangedBias?: boolean;
}

export interface CultivationMapBonuses {
  expMult: number;
  goldMult: number;
  stoneDropBonusPct: number;
  herbDropBonusPct: number;
  rareDropBonusPct: number;
  atkBonusPct: number;
  critBonusPct: number;
  cdrBonusPct: number;
  penetrationBonusPct: number;
  allStatBonusPct: number;
}

export interface CultivationMapConfig {
  id: string;
  name: string;
  icon: string;
  badge: string;
  realmLabel: string;
  recommendedLevel: number;
  dominantElement: ElementType | "ALL";
  color: string;
  accentHex: string;
  desc: string;
  fieldMechanicTitle: string;
  fieldMechanicDesc: string;
  auraSummary: string;
  overlayClass: string;
  monsterPowerMult: number;
  guardianBossId: string;
  bonuses: CultivationMapBonuses;
  monsters: MapMonsterDef[];
}

export const CULTIVATION_MAPS: CultivationMapConfig[] = [
  {
    id: "ARENA",
    name: "Đấu Trường Linh Giới",
    icon: "🏔️",
    badge: "Linh Đài",
    realmLabel: "Luyện Khí Sơ Kỳ",
    recommendedLevel: 1,
    dominantElement: "ALL",
    color: "from-amber-500 to-amber-600",
    accentHex: "#f59e0b",
    desc: "Đài thí luyện Tiên Giới, linh khí ngũ hành hài hòa sinh sôi, thích hợp rèn luyện chiêu thức cơ bản.",
    fieldMechanicTitle: "Ngũ Hành Điều Hòa",
    fieldMechanicDesc: "Tăng +10% Công Kích và +5% Bạo Kích toàn hệ khi giao tranh trên Linh Đài.",
    auraSummary: "+10% Công · +5% Bạo · Cân Bằng",
    overlayClass: "overlay-arena-starlight",
    monsterPowerMult: 1.0,
    guardianBossId: "boss_id_100",
    bonuses: {
      expMult: 1.0,
      goldMult: 1.0,
      stoneDropBonusPct: 0,
      herbDropBonusPct: 0,
      rareDropBonusPct: 0,
      atkBonusPct: 10,
      critBonusPct: 5,
      cdrBonusPct: 0,
      penetrationBonusPct: 0,
      allStatBonusPct: 0,
    },
    monsters: [
      { name: "Yêu Linh Thạch Giáp", element: ElementType.THO, hpMult: 1.08, atkMult: 0.95, speedMult: 0.9 },
      { name: "Tán Tu Tà Đạo", element: ElementType.KIM, hpMult: 0.95, atkMult: 1.08, speedMult: 1.05 },
      { name: "Ma Hồn Ám Ảnh", element: ElementType.THUY, hpMult: 0.95, atkMult: 1.0, speedMult: 1.0 },
      { name: "Hỏa Vân Yêu Khuyển", element: ElementType.HOA, hpMult: 1.0, atkMult: 1.05, speedMult: 1.1 },
    ],
  },
  {
    id: "FOREST",
    name: "Vạn Thú Rừng Già",
    icon: "🌲",
    badge: "U Sâm",
    realmLabel: "Luyện Khí Trung Kỳ",
    recommendedLevel: 3,
    dominantElement: ElementType.MOC,
    color: "from-emerald-600 to-teal-700",
    accentHex: "#10b981",
    desc: "Rừng cổ thụ ngút ngàn, đom đóm dạ quang tỏa sáng huyền bí, ẩn chứa vô số linh thảo và mãnh thú.",
    fieldMechanicTitle: "Sinh Cơ Bách Thảo",
    fieldMechanicDesc: "Tự động hồi 1.5% Sinh Lực mỗi 2 giây khi chiến đấu và tăng +25% tỷ lệ rơi Linh Dược.",
    auraSummary: "+15% Kinh Nghiệm · +25% Dược · Hồi Sinh Lực",
    overlayClass: "overlay-forest-enchanted",
    monsterPowerMult: 1.15,
    guardianBossId: "boss_id_101",
    bonuses: {
      expMult: 1.15,
      goldMult: 1.1,
      stoneDropBonusPct: 5,
      herbDropBonusPct: 25,
      rareDropBonusPct: 5,
      atkBonusPct: 0,
      critBonusPct: 0,
      cdrBonusPct: 0,
      penetrationBonusPct: 0,
      allStatBonusPct: 0,
    },
    monsters: [
      { name: "Cự Độc Ma Thao", element: ElementType.MOC, hpMult: 1.05, atkMult: 1.0, speedMult: 1.0 },
      { name: "Bích Ngọc Mãng Xà", element: ElementType.MOC, hpMult: 0.95, atkMult: 1.1, speedMult: 1.15 },
      { name: "Hắc Ám Sói Yêu", element: ElementType.KIM, hpMult: 1.0, atkMult: 1.12, speedMult: 1.2 },
      { name: "U Lâm Mộc Tinh", element: ElementType.MOC, hpMult: 1.2, atkMult: 0.92, speedMult: 0.85 },
    ],
  },
  {
    id: "MEDITATION",
    name: "Thanh Tịnh Thiền Điện",
    icon: "🧘",
    badge: "Tĩnh Tọa",
    realmLabel: "Luyện Tâm Thí Luyện",
    recommendedLevel: 1,
    dominantElement: ElementType.THUY,
    color: "from-cyan-500 to-blue-600",
    accentHex: "#38bdf8",
    desc: "Linh tuyền thanh khiết u tĩnh dưới ánh trăng xanh dịu, nơi tịnh hóa tâm ma và điều tức chân khí.",
    fieldMechanicTitle: "Linh Tuyền Tịnh Tâm",
    fieldMechanicDesc: "Giảm 10% Hồi Chiêu kỹ năng, hồi phục Linh Lực và Chân Khí Hộ Thể đều đặn trong trận.",
    auraSummary: "-10% Hồi Chiêu · Hồi Linh Lực & Chân Khí",
    overlayClass: "overlay-meditation-serene",
    monsterPowerMult: 1.05,
    guardianBossId: "boss_id_102",
    bonuses: {
      expMult: 1.1,
      goldMult: 1.0,
      stoneDropBonusPct: 10,
      herbDropBonusPct: 10,
      rareDropBonusPct: 0,
      atkBonusPct: 0,
      critBonusPct: 0,
      cdrBonusPct: 10,
      penetrationBonusPct: 0,
      allStatBonusPct: 0,
    },
    monsters: [
      { name: "Tâm Ma Huyễn Ảnh", element: ElementType.THUY, hpMult: 0.95, atkMult: 1.02, speedMult: 1.05 },
      { name: "Hàn Băng Khôi Lỗi", element: ElementType.THO, hpMult: 1.15, atkMult: 0.95, speedMult: 0.9 },
      { name: "Thủy Kính Yêu Linh", element: ElementType.THUY, hpMult: 1.0, atkMult: 1.05, speedMult: 1.0 },
    ],
  },
  {
    id: "DUNGEON",
    name: "Bí Cảnh Dung Nham",
    icon: "🌋",
    badge: "Hỏa Ngục",
    realmLabel: "Luyện Khí Hậu Kỳ",
    recommendedLevel: 8,
    dominantElement: ElementType.HOA,
    color: "from-rose-600 to-red-700",
    accentHex: "#f43f5e",
    desc: "Bí cảnh nham thạch rực lửa đỏ thẫm, tàn tro cuộn trào, rèn luyện ý chí chiến đấu giữa địa tâm hỏa ngục.",
    fieldMechanicTitle: "Hỏa Sát Luyện Thể",
    fieldMechanicDesc: "Tăng +15% Công Kích, +20% cơ hội kích hoạt Thiêu Đốt khi đánh thường, +25% Kinh Nghiệm & Đá.",
    auraSummary: "+25% Kinh Nghiệm · +15% Công · Thiêu Đốt",
    overlayClass: "overlay-dungeon-fiery",
    monsterPowerMult: 1.35,
    guardianBossId: "boss_id_99",
    bonuses: {
      expMult: 1.25,
      goldMult: 1.2,
      stoneDropBonusPct: 20,
      herbDropBonusPct: 0,
      rareDropBonusPct: 10,
      atkBonusPct: 15,
      critBonusPct: 5,
      cdrBonusPct: 0,
      penetrationBonusPct: 0,
      allStatBonusPct: 0,
    },
    monsters: [
      { name: "Hỏa Diễm Quỷ", element: ElementType.HOA, hpMult: 1.0, atkMult: 1.12, speedMult: 1.05 },
      { name: "Dung Nham Cự Tích", element: ElementType.HOA, hpMult: 1.22, atkMult: 1.02, speedMult: 0.9 },
      { name: "Xích Thiết Ma Nhân", element: ElementType.KIM, hpMult: 1.1, atkMult: 1.1, speedMult: 1.0 },
      { name: "Viêm Ngục Ma Hồn", element: ElementType.HOA, hpMult: 0.95, atkMult: 1.18, speedMult: 1.15 },
    ],
  },
  {
    id: "THUNDER",
    name: "Thiên Kiếp Lôi Vực",
    icon: "⚡",
    badge: "Thiên Lôi",
    realmLabel: "Trúc Cơ Kỳ",
    recommendedLevel: 14,
    dominantElement: ElementType.KIM,
    color: "from-purple-600 to-indigo-700",
    accentHex: "#a855f7",
    desc: "Đỉnh lôi vân sấm sét cuồn cuộn tím thẫm, lôi quang chớp giật kinh hoàng nơi thiên kiếp tụ hội.",
    fieldMechanicTitle: "Thiên Lôi Dẫn Lôi",
    fieldMechanicDesc: "Mỗi 10 giây Thiên Lôi giáng xuống đánh trúng 1 yêu thú gây 130% Công + Tê Liệt, +40% Kinh Nghiệm.",
    auraSummary: "+40% Kinh Nghiệm · +30% Vàng · Thiên Lôi Đánh",
    overlayClass: "overlay-thunder-celestial",
    monsterPowerMult: 1.65,
    guardianBossId: "boss_id_104",
    bonuses: {
      expMult: 1.4,
      goldMult: 1.3,
      stoneDropBonusPct: 20,
      herbDropBonusPct: 10,
      rareDropBonusPct: 15,
      atkBonusPct: 10,
      critBonusPct: 8,
      cdrBonusPct: 0,
      penetrationBonusPct: 5,
      allStatBonusPct: 0,
    },
    monsters: [
      { name: "Lôi Điện Ác Điểu", element: ElementType.KIM, hpMult: 0.95, atkMult: 1.15, speedMult: 1.25 },
      { name: "Cửu Tiêu Lôi Vệ", element: ElementType.KIM, hpMult: 1.15, atkMult: 1.1, speedMult: 1.0 },
      { name: "Thiên Phạt Lôi Hồn", element: ElementType.THO, hpMult: 1.2, atkMult: 1.05, speedMult: 0.95 },
      { name: "Tử Tiêu Ma Tướng", element: ElementType.KIM, hpMult: 1.1, atkMult: 1.18, speedMult: 1.08 },
    ],
  },
  {
    id: "GLACIER",
    name: "Hàn Băng Tuyết Vực",
    icon: "❄️",
    badge: "Cực Hàn",
    realmLabel: "Kim Đan Sơ Kỳ",
    recommendedLevel: 18,
    dominantElement: ElementType.THUY,
    color: "from-sky-500 to-teal-600",
    accentHex: "#22d3ee",
    desc: "Vùng cực bắc đóng băng vạn năm dưới dải cực quang huyền ảo, linh khí hàn băng tinh thuần rèn luyện thần thức.",
    fieldMechanicTitle: "Hàn Băng Ngưng Thần",
    fieldMechanicDesc: "Giảm 15% Hồi Chiêu kỹ năng; mỗi khi hạ gục yêu thú hồi +12% Chân Khí Hộ Thể, +55% Kinh Nghiệm.",
    auraSummary: "+55% Kinh Nghiệm · -15% Hồi Chiêu · Khiên Hộ Thể",
    overlayClass: "overlay-glacier-aurora",
    monsterPowerMult: 1.95,
    guardianBossId: "boss_id_106",
    bonuses: {
      expMult: 1.55,
      goldMult: 1.45,
      stoneDropBonusPct: 25,
      herbDropBonusPct: 20,
      rareDropBonusPct: 25,
      atkBonusPct: 5,
      critBonusPct: 6,
      cdrBonusPct: 15,
      penetrationBonusPct: 0,
      allStatBonusPct: 5,
    },
    monsters: [
      { name: "Băng Cốt Ma Tướng", element: ElementType.THUY, hpMult: 1.12, atkMult: 1.1, speedMult: 1.0 },
      { name: "Tuyết Vực Bạch Lang", element: ElementType.KIM, hpMult: 0.96, atkMult: 1.18, speedMult: 1.24 },
      { name: "Vạn Niên Huyền Băng Quái", element: ElementType.THO, hpMult: 1.28, atkMult: 1.0, speedMult: 0.85 },
      { name: "Hàn Sương Pháp Linh", element: ElementType.THUY, hpMult: 0.95, atkMult: 1.16, speedMult: 1.05 },
    ],
  },
  {
    id: "ANCIENT_RUINS",
    name: "Thượng Cổ Kiếm Trủng",
    icon: "⚔️",
    badge: "Kiếm Mộ",
    realmLabel: "Nguyên Anh Kỳ",
    recommendedLevel: 24,
    dominantElement: ElementType.THO,
    color: "from-amber-600 to-orange-700",
    accentHex: "#fb923c",
    desc: "Nghĩa địa thần kiếm thượng cổ chìm trong hoàng hôn đỏ thẫm, vạn đạo kiếm ý cổ xưa vẫn rền vang giữa hoang mạc.",
    fieldMechanicTitle: "Vạn Kiếm Dư Ảnh",
    fieldMechanicDesc: "Tăng +12% Xuyên Giáp & +18% Công Kích; khi đánh Bạo Kích có 30% gọi Cổ Kiếm Dư Ảnh truy kích mục tiêu.",
    auraSummary: "+70% Kinh Nghiệm · +18% Công · +12% Xuyên Giáp",
    overlayClass: "overlay-ancient-ruins",
    monsterPowerMult: 2.35,
    guardianBossId: "boss_id_107",
    bonuses: {
      expMult: 1.7,
      goldMult: 1.6,
      stoneDropBonusPct: 35,
      herbDropBonusPct: 15,
      rareDropBonusPct: 30,
      atkBonusPct: 18,
      critBonusPct: 10,
      cdrBonusPct: 5,
      penetrationBonusPct: 12,
      allStatBonusPct: 8,
    },
    monsters: [
      { name: "Cổ Kiếm Vong Hồn", element: ElementType.KIM, hpMult: 1.0, atkMult: 1.22, speedMult: 1.15 },
      { name: "Thạch Ma Thủ Mộ", element: ElementType.THO, hpMult: 1.32, atkMult: 1.02, speedMult: 0.86 },
      { name: "Huyết Sát Kiếm Nô", element: ElementType.HOA, hpMult: 1.05, atkMult: 1.2, speedMult: 1.18 },
      { name: "Bất Tử Chiến Khôi", element: ElementType.THO, hpMult: 1.22, atkMult: 1.12, speedMult: 0.95 },
    ],
  },
  {
    id: "CELESTIAL_REALM",
    name: "Cửu Trọng Thiên Khuyết",
    icon: "🏯",
    badge: "Tiên Khuyết",
    realmLabel: "Hóa Thần Chí Tôn",
    recommendedLevel: 32,
    dominantElement: ElementType.KIM,
    color: "from-indigo-500 to-amber-500",
    accentHex: "#fde047",
    desc: "Đỉnh cao mây trắng tầng trời thứ chín với tiên đảo ngọc bích lơ lửng giữa tinh hà, thánh địa chứng đạo thành tiên.",
    fieldMechanicTitle: "Thiên Đạo Gia Hộ",
    fieldMechanicDesc: "Tăng +15% Toàn Bộ Chỉ Số, +90% Kinh Nghiệm & +80% Vàng; vượt đợt nhận gấp đôi nạp Ngũ Hành Khí.",
    auraSummary: "+90% Kinh Nghiệm · +80% Vàng · +15% Toàn Chỉ Số",
    overlayClass: "overlay-celestial-realm",
    monsterPowerMult: 2.85,
    guardianBossId: "boss_id_108",
    bonuses: {
      expMult: 1.9,
      goldMult: 1.8,
      stoneDropBonusPct: 45,
      herbDropBonusPct: 35,
      rareDropBonusPct: 40,
      atkBonusPct: 15,
      critBonusPct: 12,
      cdrBonusPct: 12,
      penetrationBonusPct: 15,
      allStatBonusPct: 15,
    },
    monsters: [
      { name: "Thiên Cung Kim Giáp Vệ", element: ElementType.KIM, hpMult: 1.2, atkMult: 1.18, speedMult: 1.05 },
      { name: "Huyền Hỏa Phượng Ảnh", element: ElementType.HOA, hpMult: 1.05, atkMult: 1.25, speedMult: 1.2 },
      { name: "Thái Hư Linh Hồn", element: ElementType.THUY, hpMult: 1.08, atkMult: 1.2, speedMult: 1.1 },
      { name: "Hỗn Độn Cổ Thú", element: ElementType.THO, hpMult: 1.35, atkMult: 1.12, speedMult: 0.92 },
    ],
  },
];

export function getCultivationMapById(mapId: string): CultivationMapConfig {
  return CULTIVATION_MAPS.find((m) => m.id === mapId) || CULTIVATION_MAPS[0];
}

export function resolveLocationIdFromName(locationName: string): string {
  const s = (locationName || "").toLowerCase();
  if (s.includes("hàn băng") || s.includes("tuyết vực") || s.includes("cực hàn")) return "GLACIER";
  if (s.includes("kiếm trủng") || s.includes("kiếm mộ") || s.includes("thượng cổ")) return "ANCIENT_RUINS";
  if (s.includes("thiên khuyết") || s.includes("cửu trọng") || s.includes("tiên khuyết")) return "CELESTIAL_REALM";
  if (s.includes("dung nham") || s.includes("bí cảnh") || s.includes("hỏa ngục") || s.includes("dungeon")) return "DUNGEON";
  if (s.includes("thiền") || s.includes("tĩnh tọa") || s.includes("động phủ") || s.includes("thanh tịnh")) return "MEDITATION";
  if (s.includes("rừng") || s.includes("vạn thú") || s.includes("u sâm")) return "FOREST";
  if (s.includes("lôi") || s.includes("thiên kiếp")) return "THUNDER";
  return "ARENA";
}

export function rollMapMonster(map: CultivationMapConfig): MapMonsterDef {
  const pool = map.monsters.length > 0 ? map.monsters : CULTIVATION_MAPS[0].monsters;
  return pool[Math.floor(Math.random() * pool.length)];
}

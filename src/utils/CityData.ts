/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, EquipmentSlotType, Item, Rarity } from "../types";
import { createCatalogEquipment, createSetEquipment, createUniqueEquipment, ELIXIR_CATALOG } from "./EquipmentCatalog";

export interface ShopItem {
  id: string;
  name: string;
  priceGold: number;
  description: string;
  type: "MOUNT" | "BOAT" | "PILL" | "EQUIPMENT" | "MATERIAL";
  iconName: string;
  itemData?: Item;
  equipTemplate?: {
    slot: EquipmentSlotType;
    rarity: Rarity;
    element: ElementType;
    itemLevel: number;
    customName?: string;
    setId?: string;
    uniqueId?: string;
  };
  pillReward?: {
    hpPills?: number;
    mpPills?: number;
    breakthroughPills?: number;
    expGain?: number;
    zhenQiGain?: number;
    petExpGain?: number;
    fullRestore?: boolean;
  };
  materialReward?: {
    stones?: number;
    herbs?: number;
    daThu?: number;
    xuongThu?: number;
  };
}

export interface CityNPC {
  id: string;
  name: string;
  title: string;
  dialog: string;
  role: "SHOPKEEPER" | "BLACKSMITH" | "DOCTOR" | "HUNTER" | "SECT_MASTER" | "NIGHT_MERCHANT";
  shopItems?: ShopItem[];
}

export interface CityInfo {
  id: string;
  name: string;
  regionId: string;
  regionName: string;
  requiredLevel: number;
  unlockedByDefault: boolean;
  colorTheme: string;
  description: string;
  npcs: CityNPC[];
}

export interface RegionInfo {
  id: string;
  name: string;
  colorHex: string;
  description: string;
  bgStyle: string;
  elements: ElementType;
}

function buildEquipShopItem(
  id: string,
  slot: EquipmentSlotType,
  rarity: Rarity,
  element: ElementType,
  itemLevel: number,
  priceGold: number,
  customName?: string,
  setId?: string
): ShopItem {
  const itemData = setId
    ? createSetEquipment(setId, slot, rarity, itemLevel)
    : createCatalogEquipment(slot, rarity, element, itemLevel, customName);
  return {
    id,
    name: `${itemData.icon || "🎁"} ${itemData.name}`,
    priceGold,
    description: itemData.description,
    type: slot === EquipmentSlotType.THU_CUOI ? "MOUNT" : "EQUIPMENT",
    iconName: itemData.iconName,
    itemData,
    equipTemplate: {
      slot: itemData.slot,
      rarity,
      element: itemData.element,
      itemLevel,
      customName: itemData.name,
      setId,
    },
  };
}

function buildUniqueShopItem(
  id: string,
  uniqueId: string,
  priceGold: number,
  overrideLevel?: number
): ShopItem {
  const itemData = createUniqueEquipment(uniqueId, overrideLevel);
  return {
    id,
    name: `${itemData.icon || "🌟"} ${itemData.name}`,
    priceGold,
    description: itemData.description,
    type: itemData.slot === EquipmentSlotType.THU_CUOI ? "MOUNT" : "EQUIPMENT",
    iconName: itemData.iconName,
    itemData,
    equipTemplate: {
      slot: itemData.slot,
      rarity: itemData.rarity,
      element: itemData.element,
      itemLevel: overrideLevel ?? 10,
      customName: itemData.name,
      uniqueId,
    },
  };
}

function buildElixirShopItem(elixirId: string, priceOverride?: number): ShopItem {
  const elixir = ELIXIR_CATALOG.find((e) => e.id === elixirId) || ELIXIR_CATALOG[0];
  const pillReward: ShopItem["pillReward"] = {};

  if (elixir.hpPillsCount) pillReward.hpPills = elixir.hpPillsCount;
  if (elixir.mpPillsCount) pillReward.mpPills = elixir.mpPillsCount;
  if (elixir.breakthroughPillsCount) pillReward.breakthroughPills = elixir.breakthroughPillsCount;
  if (elixir.fullRestore) pillReward.fullRestore = true;
  if (elixir.expGain) pillReward.expGain = elixir.expGain;
  if (elixir.zhenQiGain) pillReward.zhenQiGain = elixir.zhenQiGain;
  if (elixir.petExpGain) pillReward.petExpGain = elixir.petExpGain;

  return {
    id: `shop_${elixir.id}`,
    name: `${elixir.icon} ${elixir.name}`,
    priceGold: priceOverride ?? elixir.priceGold,
    description: `${elixir.effectSummary} — ${elixir.description}`,
    type: "PILL",
    iconName: "Heart",
    pillReward,
  };
}

export const REGIONS: Record<string, RegionInfo> = {
  TRUNG_NGUYEN: {
    id: "TRUNG_NGUYEN",
    name: "Trung Nguyên",
    colorHex: "#3f6212",
    description: "Vùng đất trù phú, trung tâm võ lâm tập trung các giáo phái lớn Tương Dương, Biện Kinh.",
    bgStyle: "from-emerald-950 via-slate-900 to-emerald-900",
    elements: ElementType.KIM,
  },
  GIANG_NAM: {
    id: "GIANG_NAM",
    name: "Giang Nam",
    colorHex: "#0284c7",
    description: "Sông nước hữu tình, quê hương Lâm An & Tô Châu rực rỡ gấm hoa.",
    bgStyle: "from-cyan-950 via-slate-900 to-cyan-900",
    elements: ElementType.THUY,
  },
  THUC_TRUNG: {
    id: "THUC_TRUNG",
    name: "Thục Trung",
    colorHex: "#15803d",
    description: "Rừng trúc hiểm trở, Đường Môn trấn giữ đất Thành Đô vạn trùng núi.",
    bgStyle: "from-green-950 via-slate-900 to-green-900",
    elements: ElementType.MOC,
  },
  DAI_LY: {
    id: "DAI_LY",
    name: "Đại Lý",
    colorHex: "#a855f7",
    description: "Đất Phật linh thiêng, hoa trà khoe sắc bao quanh hoàng thành Đại Lý.",
    bgStyle: "from-purple-950 via-slate-900 to-purple-900",
    elements: ElementType.HOA,
  },
  TAY_VUC: {
    id: "TAY_VUC",
    name: "Tây Vực",
    colorHex: "#ea580c",
    description: "Sa mạc bao la, Lương Châu lộng gió chứa nhiều tàn tích kho báu cổ.",
    bgStyle: "from-orange-950 via-slate-900 to-orange-900",
    elements: ElementType.THO,
  },
  BAC_DIA: {
    id: "BAC_DIA",
    name: "Bắc Địa",
    colorHex: "#64748b",
    description: "Băng tuyết phủ kín quanh năm, U Châu hoang vu khắc nghiệt.",
    bgStyle: "from-slate-950 via-slate-900 to-slate-800",
    elements: ElementType.THUY,
  },
  HAI_DAO: {
    id: "HAI_DAO",
    name: "Hải Đảo",
    colorHex: "#0d9488",
    description: "Bồng Lai Tiên Đảo ẩn hiện trong mây biển, chứa bí mật ngàn năm.",
    bgStyle: "from-teal-950 via-slate-900 to-teal-900",
    elements: ElementType.KIM,
  },
};

export const CITIES: CityInfo[] = [
  {
    id: "TUONG_DUONG",
    name: "Thành Tương Dương",
    regionId: "TRUNG_NGUYEN",
    regionName: "Trung Nguyên",
    requiredLevel: 0,
    unlockedByDefault: true,
    colorTheme: "text-emerald-300 border-emerald-500",
    description: "Thành trì võ lâm quan trọng bậc nhất Trung Nguyên. Nơi giao thương sầm uất.",
    npcs: [
      {
        id: "npc_shop_1",
        name: "Thương Nhân Mã Phu",
        title: "Bán Ngựa & Phương Tiện",
        role: "SHOPKEEPER",
        dialog: "Chào đại hiệp! Ta có Hồng Thố Mã chạy nhanh như gió và Thuyền Gỗ qua sông tiện lợi!",
        shopItems: [
          buildEquipShopItem("mount_hong_tho", EquipmentSlotType.THU_CUOI, Rarity.THUONG, ElementType.KIM, 1, 200, "Hồng Thố Mã (Thường)"),
          buildEquipShopItem("mount_o_truy", EquipmentSlotType.THU_CUOI, Rarity.TOT, ElementType.KIM, 3, 350, "Ô Truy Mã (Tốt)"),
          buildUniqueShopItem("shop_uq_dichlo", "uq_mount_dichlo", 480, 4),
          buildUniqueShopItem("shop_uq_xichtho", "uq_mount_xichtho", 980, 10),
          buildUniqueShopItem("shop_uq_loidinh", "uq_mount_loidinhthienma", 1350, 14),
          {
            id: "boat_item",
            name: "⛵ Thuyền Gỗ Vượt Sông",
            priceGold: 150,
            description: "Thuyền gỗ chắc chắn giúp vượt qua các dòng sông sâu trên bản đồ thế giới.",
            type: "BOAT",
            iconName: "Ship",
          },
          {
            id: "mat_stone_bundle",
            name: "💎 Túi 5 Đá Cường Hóa",
            priceGold: 180,
            description: "Gồm 5 viên Đá Cường Hóa dùng để rèn trang bị và luyện đan.",
            type: "MATERIAL",
            iconName: "Gem",
            materialReward: { stones: 5 },
          },
        ],
      },
      {
        id: "npc_doctor_1",
        name: "Thầy Thuốc Linh Dược",
        title: "Dược Sĩ Tương Dương",
        role: "DOCTOR",
        dialog: "Ta có Đan Dược hồi sinh lực, nội lực và Đại Hoàn Đan giúp đại hiệp xông pha bí cảnh!",
        shopItems: [
          buildElixirShopItem("alchemy_hp", 35),
          buildElixirShopItem("alchemy_mp", 35),
          buildElixirShopItem("alchemy_dai_hoan", 120),
          buildElixirShopItem("alchemy_linh_thu", 180),
          buildElixirShopItem("alchemy_breakthrough", 320),
        ],
      },
      {
        id: "npc_smith_1",
        name: "Thợ Rèn Cương Sắt",
        title: "Binh Khí & Giáp Trụ Tương Dương",
        role: "BLACKSMITH",
        dialog: "Binh khí tốt mới giữ được mạng nơi giang hồ hiểm ác! Xem qua kiếm, giáp và hộ uyển ta vừa xuất lò.",
        shopItems: [
          buildEquipShopItem("td_wp_kim", EquipmentSlotType.VU_KHI, Rarity.TOT, ElementType.KIM, 2, 240),
          buildEquipShopItem("td_ao_tho", EquipmentSlotType.AO, Rarity.TOT, ElementType.THO, 2, 220),
          buildEquipShopItem("td_mu_kim", EquipmentSlotType.MU, Rarity.TOT, ElementType.KIM, 2, 180),
          buildEquipShopItem("td_giay_kim", EquipmentSlotType.GIAY, Rarity.TOT, ElementType.KIM, 2, 170),
          buildEquipShopItem("td_baotay_kim", EquipmentSlotType.BAO_TAY, Rarity.HIEM, ElementType.KIM, 4, 420),
          buildUniqueShopItem("shop_uq_baotay_ht", "uq_baotay_huyenthiet", 680, 8),
          buildEquipShopItem("td_set_thieulam_ao", EquipmentSlotType.AO, Rarity.HIEM, ElementType.KIM, 10, 960, undefined, "set_thieu_lam_kim_cang"),
        ],
      },
      {
        id: "npc_night_1",
        name: "Thương Nhân Bí Ẩn (Chỉ Hiện Ban Đêm / Trời Mưa)",
        title: "Buôn Bán Đồ Hắc Thị",
        role: "NIGHT_MERCHANT",
        dialog: "Hì hì... Đêm tối đan xen, ta bán toàn bảo nhẫn hút huyết và pháp bảo thượng phẩm!",
        shopItems: [
          buildEquipShopItem("night_ring_hoa", EquipmentSlotType.NHAN_2, Rarity.HIEM, ElementType.HOA, 5, 500),
          buildUniqueShopItem("shop_uq_daminh", "uq_nhan_daminh", 780, 12),
          buildEquipShopItem("night_pb1_kim", EquipmentSlotType.PHAP_BAO_1, Rarity.HIEM, ElementType.KIM, 6, 680),
          buildElixirShopItem("alchemy_tu_linh", 240),
          buildElixirShopItem("alchemy_sinh_sinh", 420),
        ],
      },
    ],
  },
  {
    id: "LAM_AN",
    name: "Thành Lâm An",
    regionId: "GIANG_NAM",
    regionName: "Giang Nam",
    requiredLevel: 1,
    unlockedByDefault: false,
    colorTheme: "text-cyan-300 border-cyan-500",
    description: "Kinh đô sông nước Giang Nam rực rỡ gấm hoa, nổi danh tơ lụa đạo bào và trang sức ngọc bích.",
    npcs: [
      {
        id: "npc_laman_1",
        name: "Tô Châu Tú Nương",
        title: "Cửa Hiệu Gấm Vóc & Trang Sức",
        role: "SHOPKEEPER",
        dialog: "Gấm vóc Giang Nam dệt từ tơ tằm băng tủy, vừa thanh tao vừa hộ thể cực tốt!",
        shopItems: [
          buildEquipShopItem("la_ao_thuy", EquipmentSlotType.AO, Rarity.HIEM, ElementType.THUY, 5, 450),
          buildEquipShopItem("la_phiphong_thuy", EquipmentSlotType.PHI_PHONG, Rarity.HIEM, ElementType.THUY, 5, 430),
          buildEquipShopItem("la_daychuyen_thuy", EquipmentSlotType.DAY_CHUYEN, Rarity.TOT, ElementType.THUY, 4, 300),
          buildEquipShopItem("la_ngocboi_thuy", EquipmentSlotType.NGOC_BOI, Rarity.HIEM, ElementType.THUY, 5, 460),
          buildUniqueShopItem("shop_uq_quattien", "uq_wp_quattien", 720, 12),
          buildUniqueShopItem("shop_uq_dailung_thientam", "uq_dailung_thientam", 780, 13),
          buildUniqueShopItem("shop_uq_tithuy", "uq_pb2_tithuy", 920, 16),
          buildUniqueShopItem("shop_uq_ao_bangu", "uq_ao_bangu", 1650, 20),
          buildUniqueShopItem("shop_uq_baotay_ngoctieu", "uq_baotay_ngoctieu", 1850, 21),
        ],
      },
      {
        id: "npc_laman_doctor",
        name: "Nga My Dược Sư",
        title: "Bách Thảo Đan Đường",
        role: "DOCTOR",
        dialog: "Giang Nam linh khí thủy mộc giao hòa, đan dược ở đây tinh thuần hơn hẳn vùng khác.",
        shopItems: [
          buildElixirShopItem("alchemy_hp", 35),
          buildElixirShopItem("alchemy_mp", 35),
          buildElixirShopItem("alchemy_thanh_tam", 190),
          buildElixirShopItem("alchemy_sinh_sinh", 410),
          buildElixirShopItem("alchemy_tu_linh", 220),
          {
            id: "mat_herb_bundle",
            name: "🌿 Bó 8 Linh Dược Thảo",
            priceGold: 160,
            description: "Dùng để luyện chế các loại đan dược cao cấp tại Đan Đường.",
            type: "MATERIAL",
            iconName: "Sparkles",
            materialReward: { herbs: 8 },
          },
        ],
      },
    ],
  },
  {
    id: "THANH_DO",
    name: "Thành Thành Đô",
    regionId: "THUC_TRUNG",
    regionName: "Thục Trung",
    requiredLevel: 2,
    unlockedByDefault: false,
    colorTheme: "text-green-300 border-green-500",
    description: "Thành cổ bao bọc bởi rừng trúc ngút ngàn, hành dinh Đường Môn tinh thông ám khí & độc dược.",
    npcs: [
      {
        id: "npc_thanhdo_smith",
        name: "Đường Môn Cơ Quan Sư",
        title: "Lò Rèn Thục Trung",
        role: "BLACKSMITH",
        dialog: "Binh khí và hộ uyển Đường Môn tẩm tinh hoa linh mộc, xuất chiêu nhanh như gió!",
        shopItems: [
          buildEquipShopItem("td_wp_moc", EquipmentSlotType.VU_KHI, Rarity.HIEM, ElementType.MOC, 8, 620),
          buildUniqueShopItem("shop_uq_dacau", "uq_wp_dacau", 860, 10),
          buildUniqueShopItem("shop_uq_bichhuyet", "uq_wp_bichhuyet", 980, 14),
          buildUniqueShopItem("shop_uq_phidao", "uq_wp_phidao", 1950, 22),
          buildEquipShopItem("td_baotay_moc", EquipmentSlotType.BAO_TAY, Rarity.HIEM, ElementType.MOC, 8, 540),
          buildEquipShopItem("td_dailung_moc", EquipmentSlotType.DAI_LUNG, Rarity.TOT, ElementType.MOC, 6, 360),
          buildEquipShopItem("td_nhan2_moc", EquipmentSlotType.NHAN_2, Rarity.HIEM, ElementType.MOC, 8, 580),
          buildUniqueShopItem("shop_uq_tuha", "uq_ao_tuha", 890, 14),
          buildUniqueShopItem("shop_uq_batquai_mu", "uq_mu_batquai", 820, 15),
          buildUniqueShopItem("shop_uq_phiphong_cuuvi", "uq_phiphong_cuuvi", 2100, 24),
          buildEquipShopItem("td_set_thanhlien_ao", EquipmentSlotType.AO, Rarity.HIEM, ElementType.MOC, 10, 920, undefined, "set_thanh_lien"),
          buildEquipShopItem("td_set_thienco_pb1", EquipmentSlotType.PHAP_BAO_1, Rarity.HIEM, ElementType.MOC, 14, 1280, undefined, "set_thien_co"),
        ],
      },
      {
        id: "npc_thanhdo_doc",
        name: "Đường Môn Dược Độc Sư",
        title: "Bí Dược Thục Trung",
        role: "DOCTOR",
        dialog: "Độc và dược vốn cùng một gốc. Dùng đúng lúc sẽ kích phát tiềm năng tu vi!",
        shopItems: [
          buildElixirShopItem("alchemy_dai_hoan", 120),
          buildElixirShopItem("alchemy_bao_liet", 260),
          buildElixirShopItem("alchemy_thien_nguyen", 340),
          buildElixirShopItem("alchemy_hoi_thien", 360),
          buildElixirShopItem("alchemy_breakthrough", 300),
        ],
      },
    ],
  },
  {
    id: "DAI_LY_CITY",
    name: "Hoàng Thành Đại Lý",
    regionId: "DAI_LY",
    regionName: "Đại Lý",
    requiredLevel: 3,
    unlockedByDefault: false,
    colorTheme: "text-purple-300 border-purple-500",
    description: "Kinh đô Phật giáo linh thiêng của vương quốc Đại Lý, giàu có bảo châu và pháp bảo hộ thân.",
    npcs: [
      {
        id: "npc_daily_jeweler",
        name: "Đại Lý Bảo Ngọc Sư",
        title: "Chuyên Ngọc Bội & Nhẫn Cổ",
        role: "SHOPKEEPER",
        dialog: "Ngọc phỉ thúy Đại Lý nổi danh thiên hạ, có thể hộ mệnh trừ tà và gia tăng linh lực.",
        shopItems: [
          buildEquipShopItem("dl_daychuyen_hoa", EquipmentSlotType.DAY_CHUYEN, Rarity.HIEM, ElementType.HOA, 12, 750),
          buildEquipShopItem("dl_nhan_hoa", EquipmentSlotType.NHAN, Rarity.HIEM, ElementType.HOA, 12, 720),
          buildEquipShopItem("dl_ngocboi_hoa", EquipmentSlotType.NGOC_BOI, Rarity.HUYEN_THOAI, ElementType.HOA, 14, 1450),
          buildUniqueShopItem("shop_uq_thanhvan", "uq_daychuyen_thanhvan", 950, 12),
          buildUniqueShopItem("shop_uq_longphuong", "uq_ngocboi_longphuong", 1120, 15),
          buildUniqueShopItem("shop_uq_lucmach", "uq_wp_lucmach", 1180, 15),
          buildUniqueShopItem("shop_uq_minhnguyet_lien", "uq_daychuyen_minhnguyet", 2150, 23),
          buildUniqueShopItem("shop_uq_ythien", "uq_wp_ythien", 2100, 18),
          buildEquipShopItem("dl_quanan_hoa", EquipmentSlotType.QUAN_AN, Rarity.HIEM, ElementType.HOA, 12, 800),
          buildEquipShopItem("dl_set_chutuoc_vk", EquipmentSlotType.VU_KHI, Rarity.HUYEN_THOAI, ElementType.HOA, 14, 1800, undefined, "set_chu_tuoc"),
          buildEquipShopItem("dl_set_hoason_vk", EquipmentSlotType.VU_KHI, Rarity.HUYEN_THOAI, ElementType.HOA, 18, 2200, undefined, "set_hoa_son_kiem_ton"),
        ],
      },
      {
        id: "npc_daily_monk",
        name: "Thiên Long Tự Cao Tăng",
        title: "Truyền Nhân Phật Môn",
        role: "DOCTOR",
        dialog: "A Di Đà Phật. Bần tăng có Cửu Chuyển Hoàn Hồn Đan và Ngũ Hành Dung Hợp Đan trợ giúp thí chủ độ kiếp.",
        shopItems: [
          buildElixirShopItem("alchemy_breakthrough", 280),
          buildElixirShopItem("alchemy_van_thu_vuong", 620),
          buildElixirShopItem("alchemy_hoi_thien", 350),
          buildElixirShopItem("alchemy_ngu_hanh_don", 780),
          buildElixirShopItem("alchemy_tay_tuy", 680),
        ],
      },
    ],
  },
  {
    id: "LUONG_CHAU",
    name: "Thành Lương Châu",
    regionId: "TAY_VUC",
    regionName: "Tây Vực",
    requiredLevel: 4,
    unlockedByDefault: false,
    colorTheme: "text-orange-300 border-orange-500",
    description: "Trạm dừng chân duy nhất giữa sa mạc Tây Vực lộng gió, nơi hội tụ trọng giáp và thần thú Tây Vực.",
    npcs: [
      {
        id: "npc_luongchau_smith",
        name: "Tây Vực Thiết Tượng",
        title: "Chế Tác Trọng Giáp Sa Mạc",
        role: "BLACKSMITH",
        dialog: "Gió cát Tây Vực khốc liệt, chỉ có trọng giáp hệ Thổ & Hỏa mới đứng vững được!",
        shopItems: [
          buildEquipShopItem("lc_wp_tho", EquipmentSlotType.VU_KHI, Rarity.HUYEN_THOAI, ElementType.THO, 18, 1850),
          buildEquipShopItem("lc_ao_tho", EquipmentSlotType.AO, Rarity.HUYEN_THOAI, ElementType.THO, 18, 1750),
          buildEquipShopItem("lc_mu_tho", EquipmentSlotType.MU, Rarity.HIEM, ElementType.THO, 16, 880),
          buildEquipShopItem("lc_mount_tho", EquipmentSlotType.THU_CUOI, Rarity.HIEM, ElementType.THO, 16, 1200),
          buildUniqueShopItem("shop_uq_cankhon", "uq_dailung_cankhon", 1850, 20),
          buildUniqueShopItem("shop_uq_hacngoc", "uq_ao_hacngoc", 2150, 22),
          buildUniqueShopItem("shop_uq_thattinh_nhan", "uq_nhan_thattinh", 2250, 22),
          buildUniqueShopItem("shop_uq_tudienbao", "uq_mount_tudienbao", 2400, 22),
          buildEquipShopItem("lc_set_banco_dailung", EquipmentSlotType.DAI_LUNG, Rarity.HUYEN_THOAI, ElementType.THO, 18, 1950, undefined, "set_ban_co"),
          buildEquipShopItem("lc_set_huyenvu_ao", EquipmentSlotType.AO, Rarity.HUYEN_THOAI, ElementType.THO, 20, 2250, undefined, "set_huyen_vu"),
          buildEquipShopItem("lc_set_cuutieu_pb1", EquipmentSlotType.PHAP_BAO_1, Rarity.HUYEN_THOAI, ElementType.KIM, 20, 2300, undefined, "set_cuu_tieu"),
        ],
      },
      {
        id: "npc_luongchau_merchant",
        name: "Thương Đội Lạc Đà",
        title: "Vật Tư Tây Vực",
        role: "SHOPKEEPER",
        dialog: "Bọn ta vừa khai quật được đá cường hóa và thảo dược quý từ ốc đảo cổ!",
        shopItems: [
          {
            id: "lc_stones_pack",
            name: "💎 Rương 12 Đá Cường Hóa",
            priceGold: 420,
            description: "Nhận ngay +12 Đá Cường Hóa để đột phá cấp cường hóa trang bị.",
            type: "MATERIAL",
            iconName: "Gem",
            materialReward: { stones: 12 },
          },
          buildElixirShopItem("alchemy_bao_liet", 260),
          buildElixirShopItem("alchemy_hoi_thien", 340),
        ],
      },
    ],
  },
  {
    id: "U_CHAU",
    name: "Thành U Châu",
    regionId: "BAC_DIA",
    regionName: "Bắc Địa",
    requiredLevel: 5,
    unlockedByDefault: false,
    colorTheme: "text-slate-200 border-slate-400",
    description: "Thành trì chịu tuyết giá quanh năm vùng Bắc Địa, nổi danh hàn thiết binh khí và hồ cừu phi phong.",
    npcs: [
      {
        id: "npc_uchau_smith",
        name: "Bắc Địa Hàn Thiết Sư",
        title: "Binh Khí Băng Phách",
        role: "BLACKSMITH",
        dialog: "Hàn thiết vạn năm rèn nên bảo kiếm và phi phong chống lại gió tuyết Bắc Cương!",
        shopItems: [
          buildEquipShopItem("uc_wp_thuy", EquipmentSlotType.VU_KHI, Rarity.HUYEN_THOAI, ElementType.THUY, 24, 2300),
          buildEquipShopItem("uc_phiphong_thuy", EquipmentSlotType.PHI_PHONG, Rarity.HUYEN_THOAI, ElementType.THUY, 24, 2100),
          buildEquipShopItem("uc_giay_thuy", EquipmentSlotType.GIAY, Rarity.HUYEN_THOAI, ElementType.THUY, 24, 1950),
          buildUniqueShopItem("shop_uq_langba", "uq_giay_langba", 2250, 24),
          buildUniqueShopItem("shop_uq_cuukhuc", "uq_wp_cuukhuc", 2680, 25),
          buildUniqueShopItem("shop_uq_tuyetam", "uq_wp_tuyetam", 2550, 24),
          buildUniqueShopItem("shop_uq_cuuduong", "uq_pb1_cuuduong", 2750, 24),
          buildUniqueShopItem("shop_uq_bangphach", "uq_nhan_bangphach", 2050, 22),
          buildEquipShopItem("uc_pb2_thuy", EquipmentSlotType.PHAP_BAO_2, Rarity.HUYEN_THOAI, ElementType.THUY, 24, 2400),
          buildEquipShopItem("uc_set_daotri_ao", EquipmentSlotType.AO, Rarity.HUYEN_THOAI, ElementType.THUY, 24, 2600, undefined, "set_dao_tri"),
          buildEquipShopItem("uc_set_huyenminh_vk", EquipmentSlotType.VU_KHI, Rarity.HUYEN_THOAI, ElementType.THUY, 26, 3200, undefined, "set_huyen_minh"),
        ],
      },
      {
        id: "npc_uchau_night",
        name: "Băng Nguyên Hành Thương",
        title: "Bảo Vật Tuyết Sơn",
        role: "SHOPKEEPER",
        dialog: "Vùng cực bắc tuy lạnh giá nhưng ẩn giấu cực phẩm linh đan và thần thú băng nguyên!",
        shopItems: [
          buildEquipShopItem("uc_mount_thuy", EquipmentSlotType.THU_CUOI, Rarity.HUYEN_THOAI, ElementType.THUY, 24, 2500),
          buildUniqueShopItem("shop_uq_hanbangsu", "uq_mount_hanbangsu", 3200, 24),
          buildUniqueShopItem("shop_uq_huyenvubangquy", "uq_mount_huyenvubangquy", 3500, 26),
          buildElixirShopItem("alchemy_loi_kiep", 960),
          buildElixirShopItem("alchemy_cuu_u_ho_tam", 840),
          buildElixirShopItem("alchemy_ngu_hanh_don", 740),
          buildElixirShopItem("alchemy_tay_tuy", 650),
          buildElixirShopItem("alchemy_breakthrough", 280),
        ],
      },
    ],
  },
  {
    id: "BONG_LAI",
    name: "Tiên Đảo Bồng Lai",
    regionId: "HAI_DAO",
    regionName: "Hải Đảo",
    requiredLevel: 6,
    unlockedByDefault: false,
    colorTheme: "text-teal-300 border-teal-500",
    description: "Tiên đảo ngoài biển xa ẩn chứa thần binh thượng cổ, pháp bảo truyền thuyết và thần thú cấp Thần Thoại.",
    npcs: [
      {
        id: "npc_bonglai_immortal",
        name: "Bồng Lai Kiếm Tiên",
        title: "Chủ Nhân Tiên Đảo",
        role: "SECT_MASTER",
        dialog: "Hữu duyên đặt chân đến Bồng Lai Tiên Đảo, những thần binh và pháp bảo Thần Thoại này đều đang chờ chủ nhân xứng đáng!",
        shopItems: [
          buildUniqueShopItem("shop_uq_dolong", "uq_wp_dolong", 7400, 35),
          buildUniqueShopItem("shop_uq_thientoi", "uq_wp_thientoi", 8400, 36),
          buildUniqueShopItem("shop_uq_phantich", "uq_wp_phantich", 8800, 38),
          buildUniqueShopItem("shop_uq_linhxasongdao", "uq_wp_linhxasongdao", 7800, 34),
          buildUniqueShopItem("shop_uq_ao_kimlu", "uq_ao_kimlu", 7600, 34),
          buildUniqueShopItem("shop_uq_mu_vocuc", "uq_mu_vocuc", 6900, 33),
          buildUniqueShopItem("shop_uq_thienly_giay", "uq_giay_thienly", 6600, 32),
          buildUniqueShopItem("shop_uq_hoathibich", "uq_ngocboi_hoathibich", 6900, 35),
          buildUniqueShopItem("shop_uq_huyethai_nhan2", "uq_nhan2_huyethai", 7300, 35),
          buildUniqueShopItem("shop_uq_honnguyen_quanan", "uq_quanan_honnguyen", 7100, 34),
          buildUniqueShopItem("shop_uq_dinhhaicham", "uq_pb1_dinhhaicham", 7900, 35),
          buildUniqueShopItem("shop_uq_phuchy_cam", "uq_pb1_phuchy", 8100, 36),
          buildUniqueShopItem("shop_uq_cuubao", "uq_pb2_cuubao", 7200, 35),
          buildUniqueShopItem("shop_uq_hoakylan", "uq_mount_hoakylan", 8200, 33),
          buildUniqueShopItem("shop_uq_ngockylan", "uq_mount_ngockylan", 8900, 36),
          buildUniqueShopItem("shop_uq_kimlong", "uq_mount_kimlong", 8500, 35),
          buildEquipShopItem("bl_set_bonglai_hac", EquipmentSlotType.THU_CUOI, Rarity.THAN_THOAI, ElementType.THUY, 35, 7200, undefined, "set_bong_lai"),
          buildEquipShopItem("bl_set_longhoang_vk", EquipmentSlotType.VU_KHI, Rarity.THAN_THOAI, ElementType.HOA, 35, 7600, undefined, "set_long_hoang"),
          buildEquipShopItem("bl_set_thieulam_vk", EquipmentSlotType.VU_KHI, Rarity.THAN_THOAI, ElementType.KIM, 35, 7500, undefined, "set_thieu_lam_kim_cang"),
          buildEquipShopItem("bl_set_hoason_ao", EquipmentSlotType.PHI_PHONG, Rarity.THAN_THOAI, ElementType.HOA, 35, 7100, undefined, "set_hoa_son_kiem_ton"),
          buildEquipShopItem("bl_set_huyenvu_pb2", EquipmentSlotType.PHAP_BAO_2, Rarity.THAN_THOAI, ElementType.THO, 34, 6900, undefined, "set_huyen_vu"),
          buildEquipShopItem("bl_set_thienco_quanan", EquipmentSlotType.QUAN_AN, Rarity.THAN_THOAI, ElementType.MOC, 34, 6800, undefined, "set_thien_co"),
          buildEquipShopItem("bl_set_thaico_vk", EquipmentSlotType.VU_KHI, Rarity.THAN_THOAI, ElementType.KIM, 36, 8200, undefined, "set_thai_co_kiem"),
          buildEquipShopItem("bl_set_hondon_ao", EquipmentSlotType.AO, Rarity.THAN_THOAI, ElementType.THO, 38, 8600, undefined, "set_hon_don_thien"),
          buildEquipShopItem("bl_set_uminh_vk", EquipmentSlotType.VU_KHI, Rarity.THAN_THOAI, ElementType.HOA, 35, 7900, undefined, "set_u_minh_huyet"),
          buildEquipShopItem("bl_set_vanmoc_ao", EquipmentSlotType.AO, Rarity.THAN_THOAI, ElementType.MOC, 35, 7700, undefined, "set_van_moc_truong"),
        ],
      },
      {
        id: "npc_bonglai_alchemist",
        name: "Thái Thượng Lão Quân Đồng Tử",
        title: "Tiên Đan Các Bồng Lai",
        role: "DOCTOR",
        dialog: "Tiên đan của Bồng Lai không chỉ trị thương mà còn tẩy tủy phạt mao, khai thông kinh mạch!",
        shopItems: [
          buildElixirShopItem("alchemy_hong_mong", 2550),
          buildElixirShopItem("alchemy_van_co", 1950),
          buildElixirShopItem("alchemy_thien_dao_do_kiep", 2150),
          buildElixirShopItem("alchemy_thai_co_kim_dan", 1600),
          buildElixirShopItem("alchemy_cuu_u_ho_tam", 820),
          buildElixirShopItem("alchemy_ngu_hanh_don", 720),
          buildElixirShopItem("alchemy_tay_tuy", 600),
        ],
      },
    ],
  },
];

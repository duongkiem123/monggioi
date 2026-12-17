/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, EquipmentSlotType, Item, Rarity } from "../types";
import { EquipmentSystem } from "./EquipmentSystem";

export interface CatalogBlueprint {
  name: string;
  icon: string;
  iconName: string;
  description: string;
  rarity: Rarity;
  element: ElementType;
  slot: EquipmentSlotType;
}

export interface ElixirDefinition {
  id: string;
  name: string;
  icon: string;
  rarity: Rarity;
  category: "HP" | "MP" | "BREAKTHROUGH" | "ZHENQI" | "EXP" | "PET" | "FULL_RESTORE";
  reqHerbs: number;
  reqStones: number;
  priceGold: number;
  effectSummary: string;
  description: string;
  hpRestore?: number;
  mpRestore?: number;
  hpPillsCount?: number;
  mpPillsCount?: number;
  breakthroughPillsCount?: number;
  fullRestore?: boolean;
  zhenQiGain?: number;
  expGain?: number;
  petExpGain?: number;
  breakthroughBonusPct?: number;
  levelReq?: number;
}

export const ELIXIR_CATALOG: ElixirDefinition[] = [
  {
    id: "alchemy_hp",
    name: "Cửu Phẩm Trị Thương Linh Đan",
    icon: "🧪",
    rarity: Rarity.THUONG,
    category: "HP",
    reqHerbs: 2,
    reqStones: 1,
    priceGold: 30,
    effectSummary: "Nhận +1 Thuốc HP (Hồi Sinh Lực)",
    description: "Chưng cất từ bách thảo linh sơn, tích trữ vào túi đan dược để khép miệng vết thương khi chiến đấu.",
    hpRestore: 250,
    hpPillsCount: 1,
  },
  {
    id: "alchemy_mp",
    name: "Thái Ất Hồi Pháp Linh Đan",
    icon: "🔷",
    rarity: Rarity.THUONG,
    category: "MP",
    reqHerbs: 2,
    reqStones: 1,
    priceGold: 30,
    effectSummary: "Nhận +1 Thuốc MP (Hồi Nội Lực)",
    description: "Ngưng tụ thanh linh chi khí giúp đả thông đan điền, dự trữ thuốc hồi nội lực liên tục thi triển tuyệt học.",
    mpRestore: 150,
    mpPillsCount: 1,
  },
  {
    id: "alchemy_dai_hoan",
    name: "Đại Hoàn Sinh Mệnh Đan",
    icon: "❤️‍🔥",
    rarity: Rarity.TOT,
    category: "HP",
    reqHerbs: 4,
    reqStones: 2,
    priceGold: 120,
    effectSummary: "Nhận x3 Thuốc HP & +1 Thuốc MP",
    description: "Danh đan truyền thừa của Thiếu Lâm & Nga My, luyện một lò thu được nhiều viên linh đan hộ mệnh.",
    hpRestore: 600,
    mpRestore: 150,
    hpPillsCount: 3,
    mpPillsCount: 1,
  },
  {
    id: "alchemy_linh_thu",
    name: "Thú Linh Ngưng Hồn Đan",
    icon: "🐾",
    rarity: Rarity.TOT,
    category: "PET",
    reqHerbs: 4,
    reqStones: 2,
    priceGold: 180,
    effectSummary: "+350 Linh Thú EXP & +120 Tu Vi EXP",
    description: "Đan hoàn cô đặc từ linh thảo dã sơn giúp Linh Thú tăng mạnh kinh nghiệm và độ thân thiết.",
    petExpGain: 350,
    expGain: 120,
  },
  {
    id: "alchemy_thanh_tam",
    name: "Thanh Tâm Băng Phách Đan",
    icon: "❄️",
    rarity: Rarity.HIEM,
    category: "MP",
    reqHerbs: 4,
    reqStones: 2,
    priceGold: 190,
    effectSummary: "Nhận x3 Thuốc MP & +80 Chân Khí",
    description: "Hấp thu hàn khí tuyết liên Bắc Cương, vừa bổ sung lượng lớn thuốc nội lực vừa ôn dưỡng kinh mạch.",
    mpPillsCount: 3,
    zhenQiGain: 80,
  },
  {
    id: "alchemy_breakthrough",
    name: "Ngũ Hành Phá Cảnh Đan",
    icon: "🔮",
    rarity: Rarity.HIEM,
    category: "BREAKTHROUGH",
    reqHerbs: 5,
    reqStones: 3,
    priceGold: 280,
    effectSummary: "+1 Phá Cảnh Đan (+25% Tỉ Lệ Đột Phá)",
    description: "Đan dược trân quý dung hòa ngũ hành, giúp tu sĩ phá vỡ bình cảnh khi trùng kích đại cảnh giới.",
    breakthroughPillsCount: 1,
    breakthroughBonusPct: 25,
  },
  {
    id: "alchemy_tu_linh",
    name: "Tụ Linh Chân Khí Đan",
    icon: "🌀",
    rarity: Rarity.HIEM,
    category: "ZHENQI",
    reqHerbs: 4,
    reqStones: 2,
    priceGold: 220,
    effectSummary: "+150 Chân Khí Kinh Mạch",
    description: "Hóa thành luồng chân khí thuần khiết chảy thẳng vào 12 đại kinh mạch, giúp nhanh chóng đả thông huyệt đạo.",
    zhenQiGain: 150,
  },
  {
    id: "alchemy_bao_liet",
    name: "Bạo Liệt Cuồng Tu Đan",
    icon: "🔥",
    rarity: Rarity.HIEM,
    category: "EXP",
    reqHerbs: 5,
    reqStones: 2,
    priceGold: 260,
    effectSummary: "+320 Tu Vi EXP & +60 Chân Khí",
    description: "Kích phát tiềm năng căn cốt trong tích tắc, rút ngắn hàng tháng khổ tu của đệ tử chân truyền.",
    expGain: 320,
    zhenQiGain: 60,
  },
  {
    id: "alchemy_hoi_thien",
    name: "Hồi Thiên Tục Mệnh Đan",
    icon: "❤️‍🩹",
    rarity: Rarity.HIEM,
    category: "FULL_RESTORE",
    reqHerbs: 6,
    reqStones: 3,
    priceGold: 360,
    effectSummary: "Hồi 100% HP/MP + Nhận x2 Thuốc HP & x2 Thuốc MP",
    description: "Bí phương cứu tử hoàn sinh của y tông cổ đại, phục hồi tức thì sinh mệnh nội lực và dự trữ thêm dược đan.",
    hpRestore: 1200,
    mpRestore: 800,
    hpPillsCount: 2,
    mpPillsCount: 2,
    fullRestore: true,
  },
  {
    id: "alchemy_thien_nguyen",
    name: "Thiên Nguyên Bồi Thể Đan",
    icon: "💚",
    rarity: Rarity.HIEM,
    category: "HP",
    reqHerbs: 6,
    reqStones: 3,
    priceGold: 340,
    effectSummary: "Hồi 100% HP/MP + Nhận x4 Thuốc HP & x2 Thuốc MP",
    description: "Bồi bổ nguyên khí ngũ tạng, thích hợp chuẩn bị cho những trận chiến kéo dài trong Bí Cảnh.",
    hpPillsCount: 4,
    mpPillsCount: 2,
    fullRestore: true,
  },
  {
    id: "alchemy_van_thu_vuong",
    name: "Vạn Thú Vương Thức Tỉnh Đan",
    icon: "🦁",
    rarity: Rarity.HUYEN_THOAI,
    category: "PET",
    reqHerbs: 8,
    reqStones: 4,
    priceGold: 620,
    effectSummary: "+1,100 Linh Thú EXP & +140 Chân Khí",
    description: "Thánh đan ngự thú truyền thừa từ Vạn Thú Sơn Trang, giúp Linh Thú đột phá cảnh giới thần tốc.",
    petExpGain: 1100,
    zhenQiGain: 140,
    levelReq: 10,
  },
  {
    id: "alchemy_tay_tuy",
    name: "Cửu Chuyển Tẩy Tủy Hoàn Hồn Đan",
    icon: "👑",
    rarity: Rarity.HUYEN_THOAI,
    category: "FULL_RESTORE",
    reqHerbs: 8,
    reqStones: 4,
    priceGold: 650,
    effectSummary: "Hồi 100% HP/MP, +500 EXP, +100 Chân Khí & +1 Phá Cảnh Đan",
    description: "Thần đan thượng cổ tụ hội nhật nguyệt tinh hoa, cải tạo gân cốt và khôi phục toàn bộ sinh mệnh linh lực.",
    expGain: 500,
    zhenQiGain: 100,
    breakthroughPillsCount: 1,
    fullRestore: true,
    levelReq: 10,
  },
  {
    id: "alchemy_ngu_hanh_don",
    name: "Ngũ Hành Dung Hợp Đan",
    icon: "☯️",
    rarity: Rarity.HUYEN_THOAI,
    category: "ZHENQI",
    reqHerbs: 9,
    reqStones: 5,
    priceGold: 780,
    effectSummary: "+180 Chân Khí, +450 EXP & +1 Phá Cảnh Đan",
    description: "Điều hòa ngũ khí Kim Mộc Thủy Hỏa Thổ trong đan điền, thúc đẩy đột phá kinh mạch nhanh chóng.",
    zhenQiGain: 180,
    expGain: 450,
    breakthroughPillsCount: 1,
    breakthroughBonusPct: 25,
    levelReq: 15,
  },
  {
    id: "alchemy_cuu_u_ho_tam",
    name: "Cửu U Hộ Tâm Tụ Khí Đan",
    icon: "💠",
    rarity: Rarity.HUYEN_THOAI,
    category: "ZHENQI",
    reqHerbs: 10,
    reqStones: 5,
    priceGold: 860,
    effectSummary: "+320 Chân Khí, +680 Tu Vi EXP & +1 Phá Cảnh Đan",
    description: "Ngưng kết tinh hoa địa mạch sâu dưới Cửu U, bộc phát lượng chân khí khổng lồ xung kích kỳ kinh bát mạch.",
    zhenQiGain: 320,
    expGain: 680,
    breakthroughPillsCount: 1,
    levelReq: 18,
  },
  {
    id: "alchemy_thai_co_kim_dan",
    name: "Thái Cổ Vô Thượng Kim Đan",
    icon: "🌟",
    rarity: Rarity.THAN_THOAI,
    category: "FULL_RESTORE",
    reqHerbs: 14,
    reqStones: 8,
    priceGold: 1600,
    effectSummary: "Hồi 100% HP/MP, +1,200 EXP, +300 Chân Khí & +2 Phá Cảnh Đan",
    description: "Cực phẩm tiên đan Cửu Chuyển Kim Đan truyền thuyết, một viên đủ khiến phàm nhân thoát thai hoán cốt thành tiên.",
    expGain: 1200,
    zhenQiGain: 300,
    breakthroughPillsCount: 2,
    breakthroughBonusPct: 50,
    fullRestore: true,
    levelReq: 25,
  },
  {
    id: "alchemy_thien_dao_do_kiep",
    name: "Thiên Đạo Độ Kiếp Tiên Đan",
    icon: "🌠",
    rarity: Rarity.THAN_THOAI,
    category: "BREAKTHROUGH",
    reqHerbs: 16,
    reqStones: 10,
    priceGold: 2200,
    effectSummary: "Hồi 100% HP/MP, +3 Phá Cảnh Đan, +500 Chân Khí & +1,800 EXP",
    description: "Tiên đan tối thượng ẩn chứa đạo vận thiên địa, giúp tu sĩ vượt qua thiên kiếp phi thăng đại cảnh giới.",
    expGain: 1800,
    zhenQiGain: 500,
    breakthroughPillsCount: 3,
    breakthroughBonusPct: 75,
    fullRestore: true,
    levelReq: 30,
  },
  {
    id: "alchemy_sinh_sinh",
    name: "Sinh Sinh Tạo Hóa Đan",
    icon: "🌿",
    rarity: Rarity.HIEM,
    category: "FULL_RESTORE",
    reqHerbs: 7,
    reqStones: 3,
    priceGold: 420,
    effectSummary: "Hồi 100% HP/MP + x3 Thuốc HP/MP & +150 Chân Khí",
    description: "Sinh cơ tạo hóa tụ hội trong một viên đan, vừa bổ sung dược dự trữ vừa khai thông kinh mạch.",
    hpPillsCount: 3,
    mpPillsCount: 3,
    zhenQiGain: 150,
    fullRestore: true,
    levelReq: 12,
  },
  {
    id: "alchemy_loi_kiep",
    name: "Lôi Kiếp Thối Thể Đan",
    icon: "⚡",
    rarity: Rarity.HUYEN_THOAI,
    category: "EXP",
    reqHerbs: 11,
    reqStones: 6,
    priceGold: 980,
    effectSummary: "+1,050 Tu Vi EXP, +260 Chân Khí & +1 Phá Cảnh Đan",
    description: "Luyện chế bằng lôi tinh thảo giữa thiên kiếp, rèn giũa gân cốt tăng vọt tu vi.",
    expGain: 1050,
    zhenQiGain: 260,
    breakthroughPillsCount: 1,
    levelReq: 20,
  },
  {
    id: "alchemy_van_co",
    name: "Vạn Cổ Bất Diệt Tiên Đan",
    icon: "💎",
    rarity: Rarity.THAN_THOAI,
    category: "FULL_RESTORE",
    reqHerbs: 15,
    reqStones: 9,
    priceGold: 1950,
    effectSummary: "Hồi 100% HP/MP + x5 HP/MP, +1,500 Pet EXP & +400 Chân Khí",
    description: "Bất diệt tiên đan truyền thừa vạn cổ, đồng thời cường hóa cả chủ nhân lẫn Linh Thú hộ pháp.",
    hpPillsCount: 5,
    mpPillsCount: 5,
    petExpGain: 1500,
    zhenQiGain: 400,
    fullRestore: true,
    levelReq: 28,
  },
  {
    id: "alchemy_hong_mong",
    name: "Hồng Mông Tử Khí Thần Đan",
    icon: "🌌",
    rarity: Rarity.THAN_THOAI,
    category: "ZHENQI",
    reqHerbs: 18,
    reqStones: 11,
    priceGold: 2600,
    effectSummary: "+780 Chân Khí, +2,400 Tu Vi EXP & +3 Phá Cảnh Đan",
    description: "Ngưng kết một tia Hồng Mông Tử Khí thuở sơ khai, giúp tu sĩ phá cảnh thần tốc không trở ngại.",
    zhenQiGain: 780,
    expGain: 2400,
    breakthroughPillsCount: 3,
    breakthroughBonusPct: 75,
    levelReq: 35,
  },
];

// Thematic equipment names mapped by Slot -> Element -> Rarity Tier
export const SLOT_NAME_TEMPLATES: Record<
  EquipmentSlotType,
  Record<ElementType, { names: [string, string, string, string, string]; icon: string; iconName: string; desc: string }>
> = {
  [EquipmentSlotType.VU_KHI]: {
    [ElementType.KIM]: {
      names: ["Thiết Tinh Cổ Kiếm", "Bạch Hổ Phá Quân Kiếm", "Thái Ất Huyền Kim Kiếm", "Tru Tiên Lôi Kiếm", "Thái Cổ Hiên Viên Thần Kiếm"],
      icon: "⚔️",
      iconName: "Sword",
      desc: "Thần binh hệ Kim sắc bén chém sắt như bùn, ẩn chứa kiếm ý xuyên thấu.",
    },
    [ElementType.MOC]: {
      names: ["Thanh Trúc Linh Trượng", "Độc Đằng Khổng Tước Phiến", "Vạn Mộc Trường Sinh Trượng", "Thanh Liên Dược Vương Trượng", "Thần Mộc Kiến Thiên Thần Trượng"],
      icon: "🪄",
      iconName: "Sword",
      desc: "Pháp trượng chế tác từ linh mộc ngàn năm, sinh khí dồi dào kèm độc tố ẩn tàng.",
    },
    [ElementType.THUY]: {
      names: ["Hàn Thiết Đoản Kiếm", "Thanh Thủy Lưu Ly Phiến", "Băng Phách Tuyết Nguyệt Kiếm", "Thương Hải Giao Long Thương", "Cửu Thiên Huyền Băng Thần Kiếm"],
      icon: "🔱",
      iconName: "Sword",
      desc: "Binh khí ngưng tụ sương tuyết vạn năm, xuất chiêu mang theo hàn khí đóng băng.",
    },
    [ElementType.HOA]: {
      names: ["Xích Đồng Trảm Đao", "Liệt Hỏa Phá Thiên Đao", "Cửu Dương Phần Thành Đao", "Chu Tước Viêm Hoàng Đao", "Hỗn Độn Thần Hỏa Đồ Long Đao"],
      icon: "🗡️",
      iconName: "Sword",
      desc: "Bảo đao rèn trong dung nham địa tâm, mỗi nhát chém bùng phát hỏa diễm thiêu đốt.",
    },
    [ElementType.THO]: {
      names: ["Thạch Phủ Trấn Sơn", "Hoàng Sa Trọng Kiếm", "Hạo Thiên Bàn Cổ Phủ", "Kỳ Lân Trấn Nhạc Thương", "Thái Sơn Khai Thiên Thần Phủ"],
      icon: "🪓",
      iconName: "Sword",
      desc: "Trọng binh nặng tựa thái sơn, uy lực áp đảo chấn động sơn hà.",
    },
  },
  [EquipmentSlotType.MU]: {
    [ElementType.KIM]: {
      names: ["Thiết Nhãn Đầu Khôi", "Bạch Kim Linh Quan", "Thất Tinh Kiếm Tôn Quan", "Lôi Đình Chiến Thần Khôi", "Đế Hoàng Kim Cang Thần Quan"],
      icon: "👑",
      iconName: "Crown",
      desc: "Chiến khôi hệ Kim hộ vệ nguyên thần, chống đỡ các đòn bạo kích chí mạng.",
    },
    [ElementType.MOC]: {
      names: ["Thanh Đằng Mão", "Bích Ngọc Dược Sư Quan", "Vạn Diệp Tiên Quan", "Thanh Loan Linh Mão", "Thượng Cổ Dược Hoàng Thần Quan"],
      icon: "🌿",
      iconName: "Crown",
      desc: "Mũ tiên đan từ linh diệp cổ thụ giúp thanh tâm tĩnh khí, tăng mạnh sinh mệnh.",
    },
    [ElementType.THUY]: {
      names: ["Lưu Thủy Vải Quan", "Băng Tâm Nguyệt Quan", "Bắc Hải Tuyết Tôn Quan", "Thủy Tinh Dao Trì Quan", "Thái Âm Hàn Băng Thần Quan"],
      icon: "❄️",
      iconName: "Crown",
      desc: "Tiên quan băng ngọc trong suốt, hộ thể tâm thần khỏi tà ma xâm nhập.",
    },
    [ElementType.HOA]: {
      names: ["Xích Viêm Khăn Quan", "Hỏa Phượng Linh Quan", "Cửu Dương Diệm Quan", "Phượng Hoàng Niết Bàn Quan", "Chúc Dung Viêm Đế Thần Quan"],
      icon: "🔥",
      iconName: "Crown",
      desc: "Vương miện rực sáng dương khí, gia tăng uy áp tâm linh và sinh lực.",
    },
    [ElementType.THO]: {
      names: ["Hoàng Thổ Mão", "Huyền Nham Bảo Quan", "Bất Động Minh Vương Khôi", "Hậu Thổ Trấn Nhạc Quan", "Bàn Cổ Hạo Thiên Thần Quan"],
      icon: "⛰️",
      iconName: "Crown",
      desc: "Bảo quan vững chãi như thành đồng, bảo vệ đầu lâu trước vạn kiếp.",
    },
  },
  [EquipmentSlotType.AO]: {
    [ElementType.KIM]: {
      names: ["Thanh Thiết Nhuyễn Giáp", "Kim Cang Hộ Tâm Giáp", "Bạch Hổ Chiến Khải", "Thiên Cương Lôi Văn Giáp", "Vạn Kiếm Bất Hoại Thần Khải"],
      icon: "🥋",
      iconName: "Shirt",
      desc: "Chiến giáp đúc từ tinh kim thiết, đao thương khó xâm, phòng ngự kiên cố.",
    },
    [ElementType.MOC]: {
      names: ["Thanh Bố Đạo Bào", "Lục Ngọc Trường Sinh Y", "Vạn Mộc Thanh Liên Bào", "Thần Nông Bách Thảo Y", "Thái Sơ Linh Mộc Tiên Bào"],
      icon: "👘",
      iconName: "Shirt",
      desc: "Đạo bào dệt từ tơ tằm linh mộc, tự động điều hòa khí huyết toàn thân.",
    },
    [ElementType.THUY]: {
      names: ["Thanh Thủy Đạo Y", "Lưu Ly Băng Ti Giáp", "Dao Trì Tuyết Vũ Y", "Thương Hải Giao Ti Bào", "Cửu U Hàn Băng Thần Y"],
      icon: "🩵",
      iconName: "Shirt",
      desc: "Tiên y nhẹ như sương khói nhưng dẻo dai vô song, hóa giải ngoại lực công kích.",
    },
    [ElementType.HOA]: {
      names: ["Xích Hỏa Võ Phục", "Viêm Long Cẩm Bào", "Cửu Dương Hỏa Vũ Y", "Chu Tước Phượng Vũ Khải", "Phần Thiên Viêm Hoàng Thần Bào"],
      icon: "🧥",
      iconName: "Shirt",
      desc: "Chiến bào rực cháy chân hỏa, vừa hộ thân vừa thiêu đốt kẻ dám lại gần.",
    },
    [ElementType.THO]: {
      names: ["Huyền Thổ Trọng Bào", "Hoàng Sa Hộ Thể Khải", "Huyền Vũ Thạch Văn Giáp", "Kỳ Lân Bất Bại Khải", "Thái Cổ Hậu Thổ Thần Giáp"],
      icon: "🛡️",
      iconName: "Shirt",
      desc: "Trọng giáp huyền vũ nặng nề vững chắc, hấp thụ sát thương cực lớn.",
    },
  },
  [EquipmentSlotType.DAI_LUNG]: {
    [ElementType.KIM]: {
      names: ["Thiết Khấu Yêu Đới", "Bạch Hổ Kim Đới", "Thái Ất Tinh Kim Đới", "Thiên Cương Bạch Ngọc Đới", "Tru Tiên Kiếm Khí Thần Đới"],
      icon: "🎗️",
      iconName: "Maximize2",
      desc: "Đai lưng nạm tinh kim tích trữ linh lực và củng cố thể phách.",
    },
    [ElementType.MOC]: {
      names: ["Thanh Đằng Trữ Vật Đới", "Linh Thảo Bảo Đới", "Thanh Liên Ngọc Đới", "Dược Vương Trường Sinh Đới", "Thần Mộc Bất Tử Thần Đới"],
      icon: "🎍",
      iconName: "Maximize2",
      desc: "Yêu đới bện từ dây linh đằng thượng phẩm, tăng cường sinh lực dồi dào.",
    },
    [ElementType.THUY]: {
      names: ["Thủy Văn Bố Đới", "Băng Ngọc Trữ Vật Đới", "Hải Thần Lưu Ly Đới", "Giao Long Minh Nguyệt Đới", "Cửu Tuyền Băng Phách Thần Đới"],
      icon: "💠",
      iconName: "Maximize2",
      desc: "Đai ngọc mát lạnh giúp ổn định chân nguyên khi giao chiến dài lâu.",
    },
    [ElementType.HOA]: {
      names: ["Xích Hồng Yêu Đới", "Hỏa Lân Bảo Đới", "Chu Tước Diệm Văn Đới", "Cửu Dương Chân Hỏa Đới", "Thái Dương Viêm Đế Thần Đới"],
      icon: "🧣",
      iconName: "Maximize2",
      desc: "Đai lưng thêu hỏa phượng, nâng cao thể lực và khí thế chiến đấu.",
    },
    [ElementType.THO]: {
      names: ["Hoàng Da Yêu Đới", "Thạch Ngọc Bảo Đới", "Huyền Vũ Bàn Thạch Đới", "Kỳ Lân Trấn Địa Đới", "Hỗn Nguyên Đại Địa Thần Đới"],
      icon: "🪨",
      iconName: "Maximize2",
      desc: "Thắt lưng khảm đá địa tâm, tăng cường sức bền và kháng cự chấn động.",
    },
  },
  [EquipmentSlotType.BAO_TAY]: {
    [ElementType.KIM]: {
      names: ["Thiết Hộ Uyển", "Tinh Thiết Chiến Thủ", "Bạch Hổ Lôi Trảo", "Thái Ất Kiếm Chỉ Uyển", "Vạn Kiếm Phá Không Thần Uyển"],
      icon: "🥊",
      iconName: "Hand",
      desc: "Hộ uyển hệ Kim giúp xuất chiêu nhanh như điện xẹt, tăng tốc độ đánh.",
    },
    [ElementType.MOC]: {
      names: ["Linh Đằng Hộ Uyển", "Diệp Mộc Thủ Sáo", "Bách Thảo Độc Uyển", "Thanh Loan Diệu Thủ Uyển", "Thần Nông Phục Sinh Thần Uyển"],
      icon: "🧤",
      iconName: "Hand",
      desc: "Bao tay dệt từ da yêu thú kết hợp tinh thảo, khéo léo linh hoạt.",
    },
    [ElementType.THUY]: {
      names: ["Hàn Băng Hộ Uyển", "Tuyết Ti Thủ Sáo", "Dao Trì Băng Ngọc Uyển", "Thương Hải Thần Long Uyển", "Cửu Thiên Hàn Sương Thần Uyển"],
      icon: "🧊",
      iconName: "Hand",
      desc: "Hộ uyển băng tơ giúp thi triển pháp thuật mượt mà không ngừng nghỉ.",
    },
    [ElementType.HOA]: {
      names: ["Xích Diễm Hộ Uyển", "Liệt Hỏa Chiến Thủ", "Cửu Dương Hỏa Trảo", "Chu Tước Phần Không Uyển", "Viêm Hoàng Diệt Thế Thần Uyển"],
      icon: "🔥",
      iconName: "Hand",
      desc: "Bao tay hỏa lân gia tăng tốc độ xuất quyền và sát thương thiêu đốt.",
    },
    [ElementType.THO]: {
      names: ["Hoàng Thổ Hộ Uyển", "Nham Thạch Chiến Thủ", "Huyền Vũ Bàn Sơn Uyển", "Kỳ Lân Phá Thạch Thủ", "Bàn Cổ Chấn Thiên Thần Uyển"],
      icon: "🦾",
      iconName: "Hand",
      desc: "Hộ uyển nặng chắc gia tăng lực nắm và tốc độ tung đòn quyết định.",
    },
  },
  [EquipmentSlotType.GIAY]: {
    [ElementType.KIM]: {
      names: ["Thiết Đế Chiến Ngoa", "Lăng Ba Kim Hài", "Bạch Hổ Tật Phong Ngoa", "Ngự Kiếm Truy Phong Ngoa", "Lôi Đình Súc Địa Thần Ngoa"],
      icon: "👢",
      iconName: "Footprints",
      desc: "Chiến ngoa nhẹ tựa lông hồng, bước đi để lại tàn ảnh kiếm khí.",
    },
    [ElementType.MOC]: {
      names: ["Thảo Đằng Lữ Hài", "Thanh Phong Bộ Ngoa", "Vạn Diệp Đạp Vân Hài", "Thanh Loan Phất Liễu Ngoa", "Tiêu Dao Bách Thảo Thần Hài"],
      icon: "🥾",
      iconName: "Footprints",
      desc: "Đôi hài linh mộc giúp thân pháp nhẹ nhàng lướt trên ngọn cỏ.",
    },
    [ElementType.THUY]: {
      names: ["Thanh Thủy Vải Hài", "Lăng Ba Vi Bộ Ngoa", "Tuyết Vụ Đạp Lãng Hài", "Bắc Hải Đạp Tuyết Ngoa", "Thương Hải Lăng Vân Thần Ngoa"],
      icon: "🥿",
      iconName: "Footprints",
      desc: "Giày lướt sóng băng thanh ngọc khiết, gia tăng tốc độ di chuyển vượt trội.",
    },
    [ElementType.HOA]: {
      names: ["Xích Hỏa Chiến Hài", "Hỏa Vân Đạp Nhật Ngoa", "Chu Tước Liệt Phong Ngoa", "Cửu Dương Lưu Tinh Ngoa", "Phượng Vũ Phi Thiên Thần Ngoa"],
      icon: "👟",
      iconName: "Footprints",
      desc: "Mỗi bước chân bùng cháy tàn ảnh hỏa vân, tiến thoái như chớp.",
    },
    [ElementType.THO]: {
      names: ["Hoàng Thổ Bộ Ngoa", "Trấn Nhạc Chiến Hài", "Huyền Vũ Đạp Sơn Ngoa", "Hậu Thổ Súc Địa Ngoa", "Thái Cổ Đạp Thiên Thần Ngoa"],
      icon: "🥾",
      iconName: "Footprints",
      desc: "Giày hành tẩu giang hồ vững vàng trên mọi địa hình hiểm trở.",
    },
  },
  [EquipmentSlotType.DAY_CHUYEN]: {
    [ElementType.KIM]: {
      names: ["Bạch Ngân Hạng Liên", "Tinh Kim Kiếm Tâm Liên", "Thất Tinh Phá Quân Liên", "Thái Ất Kim Cương Liên", "Cửu Thiên Lôi Kiếm Thần Liên"],
      icon: "📿",
      iconName: "Gem",
      desc: "Dây chuyền tinh kim kích thích huyệt đạo bách hội, nâng cao tỉ lệ bạo kích.",
    },
    [ElementType.MOC]: {
      names: ["Thanh Ngọc Phỉ Thúy Liên", "Bích Diệp Sinh Cơ Liên", "Vạn Thọ Linh Châu Liên", "Thanh Liên Phổ Độ Liên", "Thần Nông Vạn Mộc Thần Liên"],
      icon: "🟢",
      iconName: "Gem",
      desc: "Chuỗi ngọc phỉ thúy tỏa ánh lục dịu nhẹ, bảo hộ mạch máu và bạo kích.",
    },
    [ElementType.THUY]: {
      names: ["Lam Thủy Tinh Hạng Liên", "Băng Tâm Tuyết Liên Châu", "Dao Trì Minh Nguyệt Liên", "Thương Hải Định Tâm Liên", "Thái Âm Băng Phách Thần Liên"],
      icon: "💎",
      iconName: "Gem",
      desc: "Hạng liên băng ngọc hội tụ tinh hoa thủy nguyên, nhìn thấu sơ hở kẻ địch.",
    },
    [ElementType.HOA]: {
      names: ["Chu Sa Hộ Mệnh Liên", "Huyết Phách Hồng Châu Liên", "Cửu Dương Viêm Châu Liên", "Chu Tước Phượng Hồn Liên", "Thái Dương Liệt Nhật Thần Liên"],
      icon: "🏮",
      iconName: "Gem",
      desc: "Chuỗi hạt hồng ngọc rực cháy, khuếch đại uy lực bạo kích chí mạng.",
    },
    [ElementType.THO]: {
      names: ["Hổ Phách Thổ Châu Liên", "Huyền Nham Hộ Thân Liên", "Kỳ Lân Ngọc Phù Liên", "Hoàng Thiên Hậu Thổ Liên", "Hỗn Độn Càn Khôn Thần Liên"],
      icon: "🟠",
      iconName: "Gem",
      desc: "Vòng cổ hổ phách cổ đại mang khí tức trầm ổn và lực bạo phát mạnh mẽ.",
    },
  },
  [EquipmentSlotType.NHAN]: {
    [ElementType.KIM]: {
      names: ["Thiết Tinh Chi Nhẫn", "Bạch Kim Kiếm Giới", "Bạch Hổ Tấn Phong Nhẫn", "Thái Ất Vô Ảnh Giới", "Vạn Kiếm Quy Tông Thần Giới"],
      icon: "💍",
      iconName: "Circle",
      desc: "Nhẫn trái hệ Kim gia tăng độ linh hoạt thân pháp và tỉ lệ né tránh.",
    },
    [ElementType.MOC]: {
      names: ["Thanh Trúc Chi Nhẫn", "Phỉ Thúy Linh Giới", "Vạn Mộc Hồi Xuân Giới", "Thanh Loan Huyễn Ảnh Giới", "Thái Sơ Mộc Linh Thần Giới"],
      icon: "💚",
      iconName: "Circle",
      desc: "Linh giới ngọc xanh giúp người đeo nhẹ nhàng né tránh mọi mũi tên.",
    },
    [ElementType.THUY]: {
      names: ["Thủy Tinh Chi Nhẫn", "Băng Vụ Minh Nguyệt Giới", "Tuyết Ẩn Dao Trì Giới", "Thương Hải Giao Châu Giới", "Huyền Băng Huyễn Mộng Thần Giới"],
      icon: "💍",
      iconName: "Circle",
      desc: "Chiếc nhẫn băng tinh phản chiếu ảo ảnh, khiến đòn đánh kẻ địch trượt mục tiêu.",
    },
    [ElementType.HOA]: {
      names: ["Xích Đồng Chi Nhẫn", "Viêm Vũ Hồng Bảo Giới", "Chu Tước Lưu Tinh Giới", "Cửu Dương Hỏa Ảnh Giới", "Phần Thiên Niết Bàn Thần Giới"],
      icon: "❤️",
      iconName: "Circle",
      desc: "Hỏa giới rực lửa giúp thân pháp bộc phát né tránh trong gang tấc.",
    },
    [ElementType.THO]: {
      names: ["Hoàng Ngọc Chi Nhẫn", "Thạch Anh Linh Giới", "Huyền Vũ Tàng Hình Giới", "Kỳ Lân Độn Thổ Giới", "Bàn Cổ Vô Cực Thần Giới"],
      icon: "💍",
      iconName: "Circle",
      desc: "Linh giới khắc phù chú độn thổ ẩn thân, giảm tối đa sát thương nhận phải.",
    },
  },
  [EquipmentSlotType.NHAN_2]: {
    [ElementType.KIM]: {
      names: ["Huyết Thiết Giới Chỉ", "Sát Phá Lang Chi Nhẫn", "Bạch Hổ Thị Huyết Giới", "Tru Tiên Đoạt Mệnh Giới", "Tu La Sát Thần Huyết Giới"],
      icon: "🩸",
      iconName: "Circle",
      desc: "Nhẫn phải chuyên hút sinh huyết từ kiếm khí chém vào kẻ thù.",
    },
    [ElementType.MOC]: {
      names: ["Hấp Huyết Đằng Giới", "Độc Nha Huyết Thạch Giới", "Vạn Độc Sinh Cơ Giới", "Thanh Liên Phệ Hồn Giới", "Thần Mộc Trường Sinh Huyết Giới"],
      icon: "🐍",
      iconName: "Circle",
      desc: "Linh giới hút cạn tinh lực thảo mộc và sinh mệnh kẻ địch bổ sung cho bản thân.",
    },
    [ElementType.THUY]: {
      names: ["Huyết Giao Chi Nhẫn", "Hàn Huyết Băng Giới", "Bắc Hải Phệ Tinh Giới", "Giao Long Hút Hồn Giới", "Cửu U Minh Huyết Thần Giới"],
      icon: "🌊",
      iconName: "Circle",
      desc: "Chiếc nhẫn huyền bí dẫn lưu huyết khí kẻ địch chuyển hóa thành sinh lực.",
    },
    [ElementType.HOA]: {
      names: ["Xích Huyết Giới Chỉ", "Huyết Phượng Hỏa Giới", "Cửu U Huyết Diễm Giới", "Chu Tước Dục Hỏa Giới", "Hồng Hoang Huyết Đế Thần Giới"],
      icon: "🔴",
      iconName: "Circle",
      desc: "Bảo nhẫn hắc thị hấp thu nhiệt huyết chiến trường để hồi phục bản thể.",
    },
    [ElementType.THO]: {
      names: ["Hổ Phách Huyết Giới", "Địa Tâm Thôn Phệ Giới", "Huyền Vũ Tụ Huyết Giới", "Kỳ Lân Phệ Ma Giới", "Hỗn Nguyên Thôn Thiên Thần Giới"],
      icon: "🟤",
      iconName: "Circle",
      desc: "Nhẫn cổ ẩn chứa trận pháp thôn phệ sinh khí đại địa và yêu ma.",
    },
  },
  [EquipmentSlotType.NGOC_BOI]: {
    [ElementType.KIM]: {
      names: ["Bạch Ngọc Hộ Thân Bội", "Thất Tinh Kiếm Bội", "Bạch Hổ Ngũ Hành Bội", "Thái Ất Trấn Tà Ngọc Bội", "Thiên Đế Thái Cực Thần Bội"],
      icon: "🧿",
      iconName: "Gem",
      desc: "Ngọc bội hộ mệnh cân bằng ngũ hành, tăng mạnh kháng tính toàn diện.",
    },
    [ElementType.MOC]: {
      names: ["Phỉ Thúy Thanh Bội", "Song Ngư Dược Bội", "Thanh Liên Mệnh Phù", "Thần Nông Bách Độc Bội", "Vạn Cổ Trường Xuân Thần Bội"],
      icon: "❇️",
      iconName: "Gem",
      desc: "Ngọc bội bách độc bất xâm, hóa giải tà khí ngũ hành phương ngoại.",
    },
    [ElementType.THUY]: {
      names: ["Băng Thanh Ngọc Bội", "Minh Nguyệt Định Hải Bội", "Dao Trì Băng Tâm Phù", "Thương Hải Long Lân Bội", "Thái Âm Vô Cực Thần Bội"],
      icon: "💠",
      iconName: "Gem",
      desc: "Khối ngọc bội hàn băng thanh khiết giúp kháng cự mọi nguyên tố xung khắc.",
    },
    [ElementType.HOA]: {
      names: ["Hồng Ngọc Hỏa Bội", "Phượng Hoàng Đồng Tâm Bội", "Cửu Dương Chân Phù", "Chu Tước Hộ Mệnh Bội", "Hồng Liên Nghiệp Hỏa Thần Bội"],
      icon: "🏮",
      iconName: "Gem",
      desc: "Ngọc bội ấm nóng bảo vệ kinh mạch khỏi hàn khí và ma chướng.",
    },
    [ElementType.THO]: {
      names: ["Hoàng Long Ngọc Bội", "Càn Khôn Bát Quái Bội", "Huyền Vũ Ngũ Nhạc Phù", "Kỳ Lân Tị Tà Ngọc Bội", "Hỗn Độn Thái Sơ Thần Bội"],
      icon: "☯️",
      iconName: "Gem",
      desc: "Bảo vật hộ thân khắc bát quái trấn áp tà ma và kháng ngũ hành cực cao.",
    },
  },
  [EquipmentSlotType.PHI_PHONG]: {
    [ElementType.KIM]: {
      names: ["Bạch Sa Phi Phong", "Ngân Vũ Kiếm Phong", "Bạch Hổ Tướng Quân Bào", "Thiên Cương Hộ Thể Phi Phong", "Cửu Thiên Lôi Đế Thần Phong"],
      icon: "🧣",
      iconName: "Feather",
      desc: "Áo choàng tung bay theo kiếm khí, kháng cự hiệu ứng khống chế.",
    },
    [ElementType.MOC]: {
      names: ["Thanh Vụ Phi Phong", "Khổng Tước Linh Vũ Bào", "Thanh Loan Tiên Vũ Phong", "Bách Hoa Ngũ Sắc Phi Phong", "Tiêu Dao Bích Lạc Thần Phong"],
      icon: "🦚",
      iconName: "Feather",
      desc: "Phi phong kết từ lông khổng tước linh sơn, giải trừ bùa chú làm chậm và độc.",
    },
    [ElementType.THUY]: {
      names: ["Hàn Sương Phi Phong", "Băng Tuyết Hồ Cừu Bào", "Dao Trì Bạch Hạc Phong", "Thương Hải Lưu Vân Phi Phong", "Quảng Hàn Tiên Tử Thần Phong"],
      icon: "🪽",
      iconName: "Feather",
      desc: "Áo choàng lông tuyết ấm áp thanh tao, miễn nhiễm nhiều hiệu ứng xấu.",
    },
    [ElementType.HOA]: {
      names: ["Xích Lân Phi Phong", "Hỏa Phượng Vũ Bào", "Cửu Dương Chiến Thần Phong", "Chu Tước Diệm Vũ Phi Phong", "Viêm Đế Phá Thiên Thần Phong"],
      icon: "🔥",
      iconName: "Feather",
      desc: "Chiến bào rực đỏ uy nghiêm bậc đế vương, thiêu rụi mọi xiềng xích trói buộc.",
    },
    [ElementType.THO]: {
      names: ["Hoàng Thổ Chiến Phong", "Sơn Hà Cẩm Bào", "Huyền Vũ Thần Quy Phong", "Kỳ Lân Bá Chủ Phi Phong", "Bàn Cổ Hỗn Độn Thần Phong"],
      icon: "🧥",
      iconName: "Feather",
      desc: "Phi phong thêu đồ sơn hà vạn dặm, giúp thân thể bất động trước cuồng phong.",
    },
  },
  [EquipmentSlotType.QUAN_AN]: {
    [ElementType.KIM]: {
      names: ["Môn Đồ Đồng Lệnh", "Thiếu Lâm La Hán Ấn", "Bạch Hổ Chưởng Môn Lệnh", "Thiên Kiếm Minh Chủ Ấn", "Thái Cổ Kiếm Đế Thần Ấn"],
      icon: "📜",
      iconName: "Award",
      desc: "Tông môn lệnh bài gia tăng ngộ tính và kinh nghiệm tu luyện nhận được.",
    },
    [ElementType.MOC]: {
      names: ["Dược Đường Mộc Lệnh", "Đường Môn Ám Khí Ấn", "Vạn Mộc Tông Chủ Lệnh", "Thần Nông Đan Đế Ấn", "Vạn Cổ Trường Sinh Thần Ấn"],
      icon: "🪧",
      iconName: "Award",
      desc: "Ấn tín truyền thừa y đạo, khuếch đại tốc độ tích lũy tu vi.",
    },
    [ElementType.THUY]: {
      names: ["Thanh Thủy Ngọc Lệnh", "Nga My Băng Tâm Ấn", "Dao Trì Chưởng Giáo Lệnh", "Thương Hải Thần Long Ấn", "Thái Âm Tiên Đế Thần Ấn"],
      icon: "💠",
      iconName: "Award",
      desc: "Ngọc ấn băng tinh giúp tâm cảnh sáng suốt, tăng kinh nghiệm khi trảm yêu.",
    },
    [ElementType.HOA]: {
      names: ["Hỏa Diễm Thiết Lệnh", "Cái Bang Hàng Long Ấn", "Cửu Dương Minh Giáo Lệnh", "Chu Tước Thần Hỏa Ấn", "Thái Dương Viêm Đế Thần Ấn"],
      icon: "🔖",
      iconName: "Award",
      desc: "Quan ấn khắc hình rồng lửa, truyền cảm hứng chiến đấu và gia tăng EXP.",
    },
    [ElementType.THO]: {
      names: ["Hoàng Thạch Quan Ấn", "Hoa Sơn Chưởng Môn Ấn", "Ngũ Nhạc Minh Chủ Lệnh", "Kỳ Lân Càn Khôn Ấn", "Hạo Thiên Thượng Đế Thần Ấn"],
      icon: "⚖️",
      iconName: "Award",
      desc: "Tín vật tối cao của võ lâm minh chủ, tụ hội khí vận thiên hạ.",
    },
  },
  [EquipmentSlotType.PHAP_BAO_1]: {
    [ElementType.KIM]: {
      names: ["Thanh Đồng Kiếm Hoàn", "Lôi Kích Mộc Lệnh", "Hạo Thiên Bảo Kính", "Tru Tiên Tứ Kiếm Đồ", "Hỗn Độn Khai Thiên Thần Phiên"],
      icon: "🪞",
      iconName: "Sparkles",
      desc: "Pháp bảo tấn công hệ Kim phóng xuất kiếm khí và thiên lôi diệt địch.",
    },
    [ElementType.MOC]: {
      names: ["Thanh Hồ Lô Dược", "Tử Kim Độc Hồ Lô", "Thần Nông Bách Thảo Đỉnh", "Vạn Mộc Phiên Thiên Ấn", "Bàn Cổ Tạo Hóa Thanh Liên"],
      icon: "🏺",
      iconName: "Sparkles",
      desc: "Pháp bảo linh mộc tích trữ vạn độc và linh dịch cải tử hoàn sinh.",
    },
    [ElementType.THUY]: {
      names: ["Tịnh Thủy Ngọc Bình", "Định Hải Thần Châu", "Sơn Hà Xã Tắc Đồ", "Cửu Thiên Băng Phách Châu", "Hỗn Nguyên Thái Cực Đồ"],
      icon: "🔮",
      iconName: "Sparkles",
      desc: "Bảo châu điều khiển thủy triều và hàn băng đóng băng không gian.",
    },
    [ElementType.HOA]: {
      names: ["Xích Diễm Hỏa Luân", "Cửu Long Thần Hỏa Tráo", "Bát Quái Luyện Thần Đỉnh", "Thái Dương Kim Ô Kính", "Hồng Liên Nghiệp Hỏa Thần Đăng"],
      icon: "🏮",
      iconName: "Sparkles",
      desc: "Linh bảo luyện hóa chân hỏa thuần dương, thiêu rụi mọi ma đầu.",
    },
    [ElementType.THO]: {
      names: ["Trấn Sơn Thạch Ấn", "Phiên Thiên Bảo Ấn", "Càn Khôn Bát Quái Tháp", "Linh Bảo Ngũ Nhạc Đỉnh", "Đông Hoàng Thái Nhất Chung"],
      icon: "🔔",
      iconName: "Sparkles",
      desc: "Thần khí trấn áp địa mạch, một kích giáng xuống như núi đổ.",
    },
  },
  [EquipmentSlotType.PHAP_BAO_2]: {
    [ElementType.KIM]: {
      names: ["Hộ Tâm Đồng Kính", "Kim Cang Bất Hoại Chùy", "Thất Bảo Diệu Thụ", "Lôi Âm Bảo Tháp", "Cửu Thiên Huyền Hoàng Tháp"],
      icon: "🔔",
      iconName: "Shield",
      desc: "Pháp bảo hộ thể tạo kết giới kim quang chặn đứng công kích từ ngoài.",
    },
    [ElementType.MOC]: {
      names: ["Ngọc Thanh Linh Phù", "Trường Sinh Bảo Tháp", "Thiên Địa Linh Căn Châu", "Thanh Liên Bảo Sắc Kỳ", "Thái Sơ Tạo Hóa Ngọc Điệp"],
      icon: "🌿",
      iconName: "Shield",
      desc: "Bảo vật hộ thân sinh sôi bất tận, gia tăng kháng tính và hồi phục.",
    },
    [ElementType.THUY]: {
      names: ["Tị Thủy Linh Châu", "Huyền Nguyên Khống Thủy Kỳ", "Bắc Hải Băng Tinh Tháp", "Thái Âm Tụ Linh Kính", "Tiên Thiên Thủy Nguyên Châu"],
      icon: "💧",
      iconName: "Shield",
      desc: "Pháp bảo tạo màn sương thủy nguyên hấp thụ phản chấn ngũ hành.",
    },
    [ElementType.HOA]: {
      names: ["Tị Hỏa Châu", "Ly Địa Diễm Quang Kỳ", "Phượng Hoàng Hộ Hồn Đăng", "Cửu Dương Bảo Liên", "Thái Dương Chân Hỏa Thần Chung"],
      icon: "🕯️",
      iconName: "Shield",
      desc: "Đèn thần hộ mệnh giữ lửa nguyên thần không bao giờ tắt trước kiếp nạn.",
    },
    [ElementType.THO]: {
      names: ["Hoàng Thổ Phù Lục", "Mậu Kỷ Hạnh Hoàng Kỳ", "Huyền Hoàng Linh Lung Tháp", "Càn Khôn Hộ Thể Ấn", "Hậu Thổ Hỗn Độn Thần Tháp"],
      icon: "⛩️",
      iconName: "Shield",
      desc: "Bảo tháp huyền hoàng vạn pháp bất xâm, bảo hộ chủ nhân vượt lôi kiếp.",
    },
  },
  [EquipmentSlotType.THU_CUOI]: {
    [ElementType.KIM]: {
      names: ["Bạch Ngân Tuấn Mã", "Hãn Huyết Bảo Mã", "Bạch Hổ Chiến Thú", "Thượng Cổ Lôi Long", "Thái Cổ Đế Hoàng Kỳ Lân"],
      icon: "🐎",
      iconName: "Compass",
      desc: "Thần thú cưỡi dũng mãnh lướt gió vượt núi, tăng tốc độ di chuyển và uy lực.",
    },
    [ElementType.MOC]: {
      names: ["Thanh Lộc Linh Thú", "Bích Ngọc Tiên Hạc", "Cửu Vĩ Thanh Hồ", "Vạn Mộc Thần Hạc", "Thanh Long Ngự Vân Cưỡi"],
      icon: "🦌",
      iconName: "Compass",
      desc: "Linh thú tiên sơn thanh nhã phi hành giữa tầng mây, tràn đầy sinh khí.",
    },
    [ElementType.THUY]: {
      names: ["Tuyết Hồ Tuấn Mã", "Băng Sương Linh Lộc", "Bắc Hải Huyền Vũ", "Thương Hải Giao Long", "Cửu Thiên Băng Phượng Cưỡi"],
      icon: "🐺",
      iconName: "Compass",
      desc: "Thần thú băng nguyên tung hoành trên sông biển và đỉnh núi tuyết.",
    },
    [ElementType.HOA]: {
      names: ["Hồng Thố Chiến Mã", "Xích Diễm Hỏa Sư", "Liệt Hỏa Kỳ Lân", "Cửu Thiên Phượng Hoàng", "Thái Dương Tam Túc Kim Ô"],
      icon: "🦁",
      iconName: "Compass",
      desc: "Thần thú mang ngọn lửa thuần dương, bước chân rực cháy ánh hào quang.",
    },
    [ElementType.THO]: {
      names: ["Hoàng Thố Bảo Mã", "Thiết Giáp Tê Ngưu", "U Minh Thần Hổ", "Hoàng Kim Bệ Ngạn", "Hỗn Độn Thao Thiết Thần Thú"],
      icon: "🐅",
      iconName: "Compass",
      desc: "Mãnh thú uy phong lẫm liệt chấn động sơn lâm, hộ chủ bình an.",
    },
  },
};

export function getRarityTierIndex(rarity: Rarity): number {
  switch (rarity) {
    case Rarity.PHU_TRAM:
    case Rarity.THUONG:
      return 0;
    case Rarity.TOT:
      return 1;
    case Rarity.HIEM:
      return 2;
    case Rarity.HUYEN_THOAI:
      return 3;
    case Rarity.THAN_THOAI:
      return 4;
    default:
      return 0;
  }
}

export function getRarityVietnameseTag(rarity: Rarity): string {
  switch (rarity) {
    case Rarity.PHU_TRAM:
      return "Phù Trầm";
    case Rarity.THUONG:
      return "Thường";
    case Rarity.TOT:
      return "Ưu Tú";
    case Rarity.HIEM:
      return "Trân Phẩm";
    case Rarity.HUYEN_THOAI:
      return "Huyền Thoại";
    case Rarity.THAN_THOAI:
      return "Thần Thoại";
    default:
      return "Thường";
  }
}

export function getBlueprintForEquipment(
  slot: EquipmentSlotType,
  element: ElementType,
  rarity: Rarity
): CatalogBlueprint {
  const slotEntry = SLOT_NAME_TEMPLATES[slot] || SLOT_NAME_TEMPLATES[EquipmentSlotType.VU_KHI];
  const elemEntry = slotEntry[element] || slotEntry[ElementType.KIM];
  const tierIdx = getRarityTierIndex(rarity);
  const name = elemEntry.names[tierIdx] || elemEntry.names[0];

  return {
    name,
    icon: elemEntry.icon,
    iconName: elemEntry.iconName,
    description: elemEntry.desc,
    rarity,
    element,
    slot,
  };
}

/**
 * Creates a complete, balanced Item from the Equipment Catalog with full 6-line attribute system.
 */
export function createCatalogEquipment(
  slot: EquipmentSlotType,
  rarity: Rarity,
  element: ElementType,
  itemLevel: number = 1,
  customName?: string
): Item {
  const bp = getBlueprintForEquipment(slot, element, rarity);
  const finalName = customName || bp.name;
  const generated = EquipmentSystem.generateEquipmentItem(
    finalName,
    slot,
    rarity,
    element,
    Math.max(1, itemLevel)
  );

  // Add Thần Thức cost for Pháp Bảo slots
  let thanThucCost: number | undefined;
  if (slot === EquipmentSlotType.PHAP_BAO_1 || slot === EquipmentSlotType.PHAP_BAO_2) {
    const costByRarity: Record<Rarity, number> = {
      [Rarity.PHU_TRAM]: 10,
      [Rarity.THUONG]: 15,
      [Rarity.TOT]: 25,
      [Rarity.HIEM]: 40,
      [Rarity.HUYEN_THOAI]: 60,
      [Rarity.THAN_THOAI]: 85,
    };
    thanThucCost = costByRarity[rarity] || 20;
  }

  // Ensure secondary base stats scale appropriately per slot category
  let atk = generated.atk;
  let def = generated.def;
  let hp = generated.hp;
  let crit = generated.crit;

  const mult =
    rarity === Rarity.THAN_THOAI
      ? 3.1
      : rarity === Rarity.HUYEN_THOAI
      ? 2.2
      : rarity === Rarity.HIEM
      ? 1.6
      : rarity === Rarity.TOT
      ? 1.25
      : rarity === Rarity.PHU_TRAM
      ? 0.85
      : 1.0;
  const lvlScale = 1 + Math.max(0, itemLevel - 1) * 0.08;

  if (slot === EquipmentSlotType.VU_KHI) {
    crit = Math.max(crit, Number((0.03 * mult).toFixed(2)));
  } else if (slot === EquipmentSlotType.AO || slot === EquipmentSlotType.MU) {
    def = Math.max(def, Math.round(10 * mult * lvlScale));
    hp = Math.max(hp, Math.round(45 * mult * lvlScale));
  } else if (slot === EquipmentSlotType.DAI_LUNG || slot === EquipmentSlotType.GIAY || slot === EquipmentSlotType.PHI_PHONG) {
    def = Math.max(def, Math.round(8 * mult * lvlScale));
    hp = Math.max(hp, Math.round(35 * mult * lvlScale));
  } else if (slot === EquipmentSlotType.BAO_TAY) {
    atk = Math.max(atk, Math.round(12 * mult * lvlScale));
    crit = Math.max(crit, Number((0.02 * mult).toFixed(2)));
  } else if (slot === EquipmentSlotType.NHAN || slot === EquipmentSlotType.NHAN_2 || slot === EquipmentSlotType.DAY_CHUYEN) {
    atk = Math.max(atk, Math.round(10 * mult * lvlScale));
    crit = Math.max(crit, Number((0.025 * mult).toFixed(2)));
    hp = Math.max(hp, Math.round(25 * mult * lvlScale));
  } else if (slot === EquipmentSlotType.NGOC_BOI || slot === EquipmentSlotType.QUAN_AN) {
    def = Math.max(def, Math.round(10 * mult * lvlScale));
    hp = Math.max(hp, Math.round(40 * mult * lvlScale));
    atk = Math.max(atk, Math.round(6 * mult * lvlScale));
  } else if (slot === EquipmentSlotType.PHAP_BAO_1 || slot === EquipmentSlotType.PHAP_BAO_2) {
    atk = Math.max(atk, Math.round(18 * mult * lvlScale));
    def = Math.max(def, Math.round(12 * mult * lvlScale));
    hp = Math.max(hp, Math.round(50 * mult * lvlScale));
  } else if (slot === EquipmentSlotType.THU_CUOI) {
    atk = Math.max(atk, Math.round(10 * mult * lvlScale));
    def = Math.max(def, Math.round(10 * mult * lvlScale));
    hp = Math.max(hp, Math.round(60 * mult * lvlScale));
  }

  return {
    id: generated.id,
    name: finalName,
    slot,
    rarity,
    element,
    level: 0,
    atk,
    def,
    hp,
    crit,
    description: `${bp.description} (Hệ ${element} - Phẩm chất ${getRarityVietnameseTag(rarity)})`,
    iconName: bp.iconName,
    icon: bp.icon,
    thanThucCost,
    lines: generated.lines.map((l) => ({
      id: l.id,
      label: l.label,
      statName: l.statName,
      statValue: l.statValue,
      isHidden: l.isHidden,
      isActivated: l.isActivated,
      tier: l.tier,
      specialTag: l.specialTag,
    })),
  };
}

export type NamedSetKeystoneId =
  | "FROST_SHIELD"
  | "SWORD_ECHO"
  | "CELESTIAL_THUNDER"
  | "BLOOD_FRENZY"
  | "ETERNAL_BLOOM";

export interface NamedSetTierBonus {
  requiredPieces: 2 | 4 | 6;
  title: string;
  summary: string;
  atkBonusPct?: number;
  defBonusPct?: number;
  hpBonusPct?: number;
  mpBonusPct?: number;
  critBonusPct?: number;
  critDmgPct?: number;
  bossDmgPct?: number;
  cdReducePct?: number;
  flatHp?: number;
  khangTatCa?: number;
  hutMauPct?: number;
  xuyenGiapPct?: number;
  mienSatThuongPct?: number;
  phanDonPct?: number;
  dodgePct?: number;
  castSpeedPct?: number;
  fireDmg?: number;
  iceDmg?: number;
  poisonDmg?: number;
  thunderDmg?: number;
  keystoneId?: NamedSetKeystoneId;
  keystoneName?: string;
  keystoneDesc?: string;
}

export interface NamedSetDefinition {
  id: string;
  name: string;
  element: ElementType;
  icon: string;
  themeColor: string;
  lore: string;
  pieces: { slot: EquipmentSlotType; name: string }[];
  bonuses: NamedSetTierBonus[];
}

export const NAMED_SET_DEFINITIONS: NamedSetDefinition[] = [
  {
    id: "set_bach_ho",
    name: "Bộ Bạch Hổ Kiếm Tôn",
    element: ElementType.KIM,
    icon: "🐯",
    themeColor: "text-amber-300 border-amber-500/60 bg-amber-950/30",
    lore: "Trang bị truyền thừa của Kiếm Tôn Bạch Hổ Trấn Tây Phương, chuyên công phá giáp và bạo kích liên hoàn.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Bạch Hổ Thái Ất Kiếm" },
      { slot: EquipmentSlotType.AO, name: "Bạch Hổ Kim Cang Khải" },
      { slot: EquipmentSlotType.MU, name: "Bạch Hổ Chiến Thần Khôi" },
      { slot: EquipmentSlotType.BAO_TAY, name: "Bạch Hổ Lôi Trảo Uyển" },
      { slot: EquipmentSlotType.GIAY, name: "Bạch Hổ Truy Phong Ngoa" },
      { slot: EquipmentSlotType.DAY_CHUYEN, name: "Bạch Hổ Phá Quân Liên" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Bạch Hổ Sơ Uy (2/6)",
        summary: "+12% Sát Thương & +5% Chí Mạng",
        atkBonusPct: 0.12,
        critBonusPct: 5,
      },
      {
        requiredPieces: 4,
        title: "Kiếm Cương Phá Giáp (4/6)",
        summary: "+25% Sát Thương & +15% Xuyên Giáp",
        atkBonusPct: 0.25,
        xuyenGiapPct: 15,
      },
      {
        requiredPieces: 6,
        title: "Bạch Hổ Kiếm Tôn Thể (6/6)",
        summary: "+45% Sát Thương, +15% Chí Mạng & +25 Kháng Ngũ Hành",
        atkBonusPct: 0.45,
        critBonusPct: 15,
        khangTatCa: 25,
      },
    ],
  },
  {
    id: "set_thanh_lien",
    name: "Bộ Thanh Liên Dược Vương",
    element: ElementType.MOC,
    icon: "🪷",
    themeColor: "text-emerald-300 border-emerald-500/60 bg-emerald-950/30",
    lore: "Tiên y pháp khí của Dược Vương cốc chủ, sinh cơ bất diệt, hút huyết bền bỉ giữa vạn quân.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Thanh Liên Dược Vương Trượng" },
      { slot: EquipmentSlotType.AO, name: "Thanh Liên Bách Thảo Y" },
      { slot: EquipmentSlotType.MU, name: "Thanh Liên Tiên Quan" },
      { slot: EquipmentSlotType.BAO_TAY, name: "Thanh Liên Diệu Thủ Uyển" },
      { slot: EquipmentSlotType.GIAY, name: "Thanh Liên Đạp Vân Hài" },
      { slot: EquipmentSlotType.NGOC_BOI, name: "Thanh Liên Trường Sinh Bội" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Thanh Liên Sinh Cơ (2/6)",
        summary: "+15% Sinh Lực Tối Đa & +4% Hút Máu",
        hpBonusPct: 0.15,
        hutMauPct: 4,
      },
      {
        requiredPieces: 4,
        title: "Vạn Thảo Hồi Xuân (4/6)",
        summary: "+30% HP, +400 HP & +20 Kháng Tất Cả",
        hpBonusPct: 0.3,
        flatHp: 400,
        khangTatCa: 20,
      },
      {
        requiredPieces: 6,
        title: "Bất Tử Thanh Liên Thể (6/6)",
        summary: "+55% HP, +35% Phòng Ngự & +10% Miễn Sát Thương",
        hpBonusPct: 0.55,
        defBonusPct: 0.35,
        mienSatThuongPct: 10,
      },
    ],
  },
  {
    id: "set_dao_tri",
    name: "Bộ Dao Trì Tuyết Vũ",
    element: ElementType.THUY,
    icon: "❄️",
    themeColor: "text-cyan-300 border-cyan-500/60 bg-cyan-950/30",
    lore: "Bảo vật cung Dao Trì vùng Bắc Địa, tăng mạnh Nội Công, Né Tránh và tốc độ thi triển thần thông.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Dao Trì Huyền Băng Kiếm" },
      { slot: EquipmentSlotType.AO, name: "Dao Trì Tuyết Vũ Tiên Y" },
      { slot: EquipmentSlotType.MU, name: "Dao Trì Minh Nguyệt Quan" },
      { slot: EquipmentSlotType.PHI_PHONG, name: "Dao Trì Hồ Cừu Phong" },
      { slot: EquipmentSlotType.GIAY, name: "Dao Trì Đạp Lãng Hài" },
      { slot: EquipmentSlotType.NHAN, name: "Dao Trì Băng Tâm Giới" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Băng Tâm Ngưng Khí (2/6)",
        summary: "+15% Nội Lực Tối Đa (MP) & +8% Né Tránh",
        mpBonusPct: 0.15,
        dodgePct: 8,
      },
      {
        requiredPieces: 4,
        title: "Tuyết Vũ Lăng Ba (4/6)",
        summary: "+22% Sát Thương & +12% Tốc Độ Xuất Chiêu",
        atkBonusPct: 0.22,
        castSpeedPct: 12,
      },
      {
        requiredPieces: 6,
        title: "Dao Trì Băng Phách Đế (6/6)",
        summary: "+40% Sát Thương, +25 Kháng Ngũ Hành & +12% Chí Mạng",
        atkBonusPct: 0.4,
        khangTatCa: 25,
        critBonusPct: 12,
      },
    ],
  },
  {
    id: "set_chu_tuoc",
    name: "Bộ Chu Tước Phần Thiên",
    element: ElementType.HOA,
    icon: "🐦‍🔥",
    themeColor: "text-rose-300 border-rose-500/60 bg-rose-950/30",
    lore: "Thần trang Chu Tước rèn trong địa tâm hỏa diễm, tối đa hóa Sát Thương Bạo Phát và Hỏa Sát thiêu đốt.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Chu Tước Đồ Long Đao" },
      { slot: EquipmentSlotType.AO, name: "Chu Tước Niết Bàn Khải" },
      { slot: EquipmentSlotType.MU, name: "Chu Tước Phượng Vũ Quan" },
      { slot: EquipmentSlotType.BAO_TAY, name: "Chu Tước Viêm Trảo" },
      { slot: EquipmentSlotType.GIAY, name: "Chu Tước Lưu Tinh Ngoa" },
      { slot: EquipmentSlotType.NHAN_2, name: "Chu Tước Dục Hỏa Giới" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Tam Muội Sơ Khởi (2/6)",
        summary: "+15% Sát Thương & +6% Tỷ Lệ Chí Mạng",
        atkBonusPct: 0.15,
        critBonusPct: 6,
      },
      {
        requiredPieces: 4,
        title: "Liệt Diễm Thiêu Không (4/6)",
        summary: "+28% Sát Thương & +120 Hỏa Sát",
        atkBonusPct: 0.28,
        fireDmg: 120,
      },
      {
        requiredPieces: 6,
        title: "Chu Tước Phần Thiên Thể (6/6)",
        summary: "+50% Sát Thương, +20% Chí Mạng & +8% Hút Máu",
        atkBonusPct: 0.5,
        critBonusPct: 20,
        hutMauPct: 8,
      },
    ],
  },
  {
    id: "set_ban_co",
    name: "Bộ Hỗn Độn Bàn Cổ",
    element: ElementType.THO,
    icon: "🗿",
    themeColor: "text-orange-300 border-orange-500/60 bg-orange-950/30",
    lore: "Cổ bảo khai thiên lập địa của Bàn Cổ Đại Đế, bất hoại phòng ngự, phản chấn lực công kích.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Bàn Cổ Khai Thiên Phủ" },
      { slot: EquipmentSlotType.AO, name: "Bàn Cổ Hạo Thiên Giáp" },
      { slot: EquipmentSlotType.MU, name: "Bàn Cổ Trấn Nhạc Khôi" },
      { slot: EquipmentSlotType.DAI_LUNG, name: "Bàn Cổ Đại Địa Đới" },
      { slot: EquipmentSlotType.PHI_PHONG, name: "Bàn Cổ Sơn Hà Phong" },
      { slot: EquipmentSlotType.PHAP_BAO_1, name: "Đông Hoàng Hỗn Độn Chung" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Bàn Thạch Bất Động (2/6)",
        summary: "+18% Phòng Thủ & +15 Kháng Tất Cả",
        defBonusPct: 0.18,
        khangTatCa: 15,
      },
      {
        requiredPieces: 4,
        title: "Trấn Nhạc Phản Chấn (4/6)",
        summary: "+35% Phòng Thủ, +25% HP & +15% Phản Đòn",
        defBonusPct: 0.35,
        hpBonusPct: 0.25,
        phanDonPct: 15,
      },
      {
        requiredPieces: 6,
        title: "Hỗn Độn Thái Cổ Thần Thể (6/6)",
        summary: "+60% Phòng Thủ, +35% Sát Thương & +18% Miễn Sát Thương",
        defBonusPct: 0.6,
        atkBonusPct: 0.35,
        mienSatThuongPct: 18,
      },
    ],
  },
  {
    id: "set_cuu_tieu",
    name: "Bộ Cửu Tiêu Lôi Đế",
    element: ElementType.KIM,
    icon: "⚡",
    themeColor: "text-yellow-300 border-yellow-400/60 bg-yellow-950/30",
    lore: "Thần trang ngưng tụ từ Cửu Thiên Thần Lôi, kết hợp Song Pháp Bảo và Quan Ấn Tối Thượng giúp bạo kích xuyên giáp cực hạn.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Cửu Tiêu Thần Lôi Kích" },
      { slot: EquipmentSlotType.QUAN_AN, name: "Thiên Đình Lôi Đế Ấn" },
      { slot: EquipmentSlotType.PHAP_BAO_1, name: "Lôi Công Tử Điện Chùy" },
      { slot: EquipmentSlotType.PHAP_BAO_2, name: "Thiên Kiếp Cửu Bảo Kính" },
      { slot: EquipmentSlotType.DAY_CHUYEN, name: "Tử Tiêu Lôi Linh Liên" },
      { slot: EquipmentSlotType.BAO_TAY, name: "Dẫn Lôi Phá Thiên Thủ" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Lôi Đình Sơ Phát (2/6)",
        summary: "+14% Sát Thương & +10% Tốc Độ Xuất Chiêu",
        atkBonusPct: 0.14,
        castSpeedPct: 10,
      },
      {
        requiredPieces: 4,
        title: "Thần Lôi Xuyên Phá (4/6)",
        summary: "+28% Sát Thương, +12% Chí Mạng & +18% Xuyên Giáp",
        atkBonusPct: 0.28,
        critBonusPct: 12,
        xuyenGiapPct: 18,
      },
      {
        requiredPieces: 6,
        title: "Cửu Tiêu Lôi Đế Pháp Thân (6/6)",
        summary: "+52% Sát Thương, +22% Chí Mạng & +20% Kháng Tất Cả",
        atkBonusPct: 0.52,
        critBonusPct: 22,
        khangTatCa: 20,
      },
    ],
  },
  {
    id: "set_bong_lai",
    name: "Bộ Bồng Lai Tiên Đạo",
    element: ElementType.THUY,
    icon: "🦢",
    themeColor: "text-teal-300 border-teal-400/60 bg-teal-950/30",
    lore: "Tiên gia bảo sức cùng Linh Hạc Tọa Kỵ truyền đời tại Tiên Đảo Bồng Lai, bước đi như lướt sóng, né tránh siêu phàm.",
    pieces: [
      { slot: EquipmentSlotType.NGOC_BOI, name: "Bồng Lai Trường Minh Ngọc Bội" },
      { slot: EquipmentSlotType.NHAN, name: "Bồng Lai Thương Hải Giới" },
      { slot: EquipmentSlotType.NHAN_2, name: "Bồng Lai Dạ Nguyệt Giới" },
      { slot: EquipmentSlotType.DAY_CHUYEN, name: "Bồng Lai Châu Ngọc Liên" },
      { slot: EquipmentSlotType.PHI_PHONG, name: "Bồng Lai Tiên Vũ Phi Phong" },
      { slot: EquipmentSlotType.THU_CUOI, name: "Bồng Lai Bạch Ngọc Tiên Hạc" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Hải Thượng Sinh Minh Nguyệt (2/6)",
        summary: "+20% Nội Lực (MP) & +12% Né Tránh",
        mpBonusPct: 0.2,
        dodgePct: 12,
      },
      {
        requiredPieces: 4,
        title: "Ngự Hạc Lăng Ba (4/6)",
        summary: "+25% Phòng Thủ, +18% Tốc Xuất Chiêu & +25 Kháng Ngũ Hành",
        defBonusPct: 0.25,
        castSpeedPct: 18,
        khangTatCa: 25,
      },
      {
        requiredPieces: 6,
        title: "Bồng Lai Tiêu Dao Chân Tiên (6/6)",
        summary: "+38% Sát Thương, +40% HP & +15% Miễn Sát Thương",
        atkBonusPct: 0.38,
        hpBonusPct: 0.4,
        mienSatThuongPct: 15,
      },
    ],
  },
  {
    id: "set_long_hoang",
    name: "Bộ Thái Cổ Long Hoàng",
    element: ElementType.HOA,
    icon: "🐉",
    themeColor: "text-amber-300 border-rose-500/70 bg-gradient-to-br from-rose-950/40 to-amber-950/40",
    lore: "Đế trang tối cao được tôi luyện từ Long Huyết và Chân Hỏa Thái Cổ, ngự Thần Long Tọa Kỵ tung hoành Tam Giới.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Long Hoàng Phần Thiên Thương" },
      { slot: EquipmentSlotType.AO, name: "Long Hoàng Kim Lân Thần Giáp" },
      { slot: EquipmentSlotType.MU, name: "Long Hoàng Đế Vương Quan" },
      { slot: EquipmentSlotType.GIAY, name: "Long Hoàng Đạp Hỏa Chiến Ngoa" },
      { slot: EquipmentSlotType.BAO_TAY, name: "Long Hoàng Xích Lân Trảo" },
      { slot: EquipmentSlotType.THU_CUOI, name: "Thái Cổ Viêm Long Thần Thú" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Long Hồn Thức Tỉnh (2/6)",
        summary: "+18% Sát Thương & +15% Sinh Lực Tối Đa",
        atkBonusPct: 0.18,
        hpBonusPct: 0.15,
      },
      {
        requiredPieces: 4,
        title: "Chân Long Chi Nộ (4/6)",
        summary: "+35% Sát Thương, +160 Hỏa Sát & +10% Hút Máu",
        atkBonusPct: 0.35,
        fireDmg: 160,
        hutMauPct: 10,
      },
      {
        requiredPieces: 6,
        title: "Thái Cổ Long Hoàng Đế Tôn (6/6)",
        summary: "+62% Sát Thương, +25% Chí Mạng & +20% Xuyên Giáp",
        atkBonusPct: 0.62,
        critBonusPct: 25,
        xuyenGiapPct: 20,
      },
    ],
  },
  {
    id: "set_huyen_vu",
    name: "Bộ Huyền Vũ Trấn Hải",
    element: ElementType.THO,
    icon: "🐢",
    themeColor: "text-cyan-200 border-slate-400/60 bg-slate-900/60",
    lore: "Giáp trụ bất hoại mang chân linh Huyền Vũ phương Bắc, phản chấn mọi đòn công kích và bảo hộ nguyên thần.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Huyền Vũ Trấn Hải Trọng Phủ" },
      { slot: EquipmentSlotType.AO, name: "Huyền Vũ Thần Quy Trọng Giáp" },
      { slot: EquipmentSlotType.MU, name: "Huyền Vũ Bàn Thạch Chiến Khôi" },
      { slot: EquipmentSlotType.DAI_LUNG, name: "Huyền Vũ Hậu Thổ Yêu Đới" },
      { slot: EquipmentSlotType.NGOC_BOI, name: "Huyền Vũ Định Hải Ngọc Bội" },
      { slot: EquipmentSlotType.PHAP_BAO_2, name: "Huyền Vũ Băng Quy Bảo Tháp" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Quy Giáp Hộ Thể (2/6)",
        summary: "+18% Phòng Thủ & +15% Sinh Lực Tối Đa",
        defBonusPct: 0.18,
        hpBonusPct: 0.15,
      },
      {
        requiredPieces: 4,
        title: "Hải Triều Phản Chấn (4/6)",
        summary: "+18% Phản Đòn, +350 HP & +25 Kháng Ngũ Hành",
        phanDonPct: 18,
        flatHp: 350,
        khangTatCa: 25,
      },
      {
        requiredPieces: 6,
        title: "Huyền Vũ Bất Hoại Đế Thân (6/6)",
        summary: "+45% Phòng Thủ, +50% Sinh Lực & +16% Miễn Sát Thương",
        defBonusPct: 0.45,
        hpBonusPct: 0.5,
        mienSatThuongPct: 16,
      },
    ],
  },
  {
    id: "set_thien_co",
    name: "Bộ Thiên Cơ Đạo Tôn",
    element: ElementType.MOC,
    icon: "📜",
    themeColor: "text-emerald-200 border-teal-400/60 bg-emerald-950/40",
    lore: "Pháp khí truyền thừa của Thiên Cơ Lão Nhân tinh thông Bát Quái, thi triển thần thông liên miên bất tuyệt.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Thiên Cơ Bát Quái Linh Phiến" },
      { slot: EquipmentSlotType.AO, name: "Thiên Cơ Đạo Tôn Tiên Bào" },
      { slot: EquipmentSlotType.NGOC_BOI, name: "Thiên Cơ Bạch Ngọc Mệnh Bội" },
      { slot: EquipmentSlotType.QUAN_AN, name: "Thiên Cơ Minh Chủ Quan Ấn" },
      { slot: EquipmentSlotType.PHAP_BAO_1, name: "Thiên Cơ Càn Khôn Bảo Kính" },
      { slot: EquipmentSlotType.PHAP_BAO_2, name: "Thiên Cơ Tạo Hóa Ngọc Điệp" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Bát Quái Diễn Sinh (2/6)",
        summary: "+20% Nội Lực (MP) & +12% Tốc Độ Xuất Chiêu",
        mpBonusPct: 0.2,
        castSpeedPct: 12,
      },
      {
        requiredPieces: 4,
        title: "Thiên Cơ Vô Ảnh Trận (4/6)",
        summary: "+25% Sát Thương, +12% Né Tránh & +10% Chí Mạng",
        atkBonusPct: 0.25,
        dodgePct: 12,
        critBonusPct: 10,
      },
      {
        requiredPieces: 6,
        title: "Thiên Cơ Đạo Tôn Pháp Thân (6/6)",
        summary: "+48% Sát Thương, +30% Xuyên Giáp & +25 Kháng Ngũ Hành",
        atkBonusPct: 0.48,
        xuyenGiapPct: 30,
        khangTatCa: 25,
      },
    ],
  },
  {
    id: "set_thieu_lam_kim_cang",
    name: "Bộ La Hán Kim Cang Bất Hoại",
    element: ElementType.KIM,
    icon: "📿",
    themeColor: "text-amber-200 border-yellow-500/60 bg-amber-950/35",
    lore: "Bảo giáp thiền tông trấn sơn Thiếu Lâm Tự, luyện thành Kim Cang Bất Hoại Thân phản đòn và miễn sát thương cực đại.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Phục Ma Kim Cang Thiền Trượng" },
      { slot: EquipmentSlotType.MU, name: "Thất Bảo Tỳ Lô Phật Quan" },
      { slot: EquipmentSlotType.AO, name: "Cà Sa Kim Lũ Bất Hoại Y" },
      { slot: EquipmentSlotType.BAO_TAY, name: "Đại Lực Kim Cang Hộ Uyển" },
      { slot: EquipmentSlotType.NHAN_2, name: "La Hán Phục Ma Huyết Giới" },
      { slot: EquipmentSlotType.NGOC_BOI, name: "Xá Lợi Phật Tâm Ngọc Bội" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Kim Cang Hộ Pháp (2/6)",
        summary: "+18% Phòng Thủ & +20 Kháng Ngũ Hành",
        defBonusPct: 0.18,
        khangTatCa: 20,
      },
      {
        requiredPieces: 4,
        title: "La Hán Phản Chấn (4/6)",
        summary: "+35% Sinh Lực, +16% Phản Đòn & +8% Hút Máu",
        hpBonusPct: 0.35,
        phanDonPct: 16,
        hutMauPct: 8,
      },
      {
        requiredPieces: 6,
        title: "Đại Nhật Như Lai Kim Thân (6/6)",
        summary: "+45% Sát Thương, +50% Phòng Thủ & +20% Miễn Sát Thương",
        atkBonusPct: 0.45,
        defBonusPct: 0.5,
        mienSatThuongPct: 20,
      },
    ],
  },
  {
    id: "set_hoa_son_kiem_ton",
    name: "Bộ Hoa Sơn Tử Hà Kiếm Tiên",
    element: ElementType.HOA,
    icon: "⛰️",
    themeColor: "text-rose-200 border-amber-400/60 bg-rose-950/35",
    lore: "Thần trang của Kiếm Tông Hoa Sơn, hội tụ Độc Cô Cửu Kiếm và Tử Hà Thần Công bạo kích liên hoàn.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Hoa Sơn Tử Hà Thần Kiếm" },
      { slot: EquipmentSlotType.PHI_PHONG, name: "Độc Cô Cửu Kiếm Phi Phong" },
      { slot: EquipmentSlotType.GIAY, name: "Nhạn Hồi Hoa Sơn Chiến Ngoa" },
      { slot: EquipmentSlotType.DAY_CHUYEN, name: "Tử Hà Chân Khí Hạng Liên" },
      { slot: EquipmentSlotType.NHAN, name: "Cửu Kiếm Vô Chiêu Linh Giới" },
      { slot: EquipmentSlotType.QUAN_AN, name: "Ngũ Nhạc Kiếm Phái Minh Chủ Ấn" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Tử Hà Sơ Khởi (2/6)",
        summary: "+16% Sát Thương & +12% Tốc Độ Xuất Chiêu",
        atkBonusPct: 0.16,
        castSpeedPct: 12,
      },
      {
        requiredPieces: 4,
        title: "Độc Cô Cửu Kiếm Ý (4/6)",
        summary: "+32% Sát Thương, +14% Chí Mạng & +20% Xuyên Giáp",
        atkBonusPct: 0.32,
        critBonusPct: 14,
        xuyenGiapPct: 20,
      },
      {
        requiredPieces: 6,
        title: "Hoa Sơn Kiếm Tiên Hợp Nhất (6/6)",
        summary: "+58% Sát Thương, +24% Chí Mạng & +180 Hỏa Sát",
        atkBonusPct: 0.58,
        critBonusPct: 24,
        fireDmg: 180,
      },
    ],
  },
  {
    id: "set_huyen_minh",
    name: "Bộ Huyền Minh Băng Đế",
    element: ElementType.THUY,
    icon: "❄️👑",
    themeColor: "text-sky-200 border-sky-400/70 bg-sky-950/45",
    lore: "Bảo giáp hàn băng ngủ say dưới cực quang Hàn Băng Tuyết Vực, ngưng tụ hàn khí thành thuẫn hộ thể vĩnh cửu.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Huyền Minh Băng Đế Trượng" },
      { slot: EquipmentSlotType.AO, name: "Huyền Minh Tuyết Vực Tiên Bào" },
      { slot: EquipmentSlotType.MU, name: "Huyền Minh Cực Hàn Đế Quan" },
      { slot: EquipmentSlotType.BAO_TAY, name: "Huyền Minh Sương Băng Uyển" },
      { slot: EquipmentSlotType.GIAY, name: "Huyền Minh Đạp Tuyết Ngoa" },
      { slot: EquipmentSlotType.PHAP_BAO_2, name: "Huyền Minh Cực Quang Kính" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Sương Hàn Ngưng Kết (2/6)",
        summary: "+16% Phòng Thủ, +12% MP Tối Đa & +120 Băng Sát",
        defBonusPct: 0.16,
        mpBonusPct: 0.12,
        iceDmg: 120,
      },
      {
        requiredPieces: 4,
        title: "Cực Quang Chuyển Pháp (4/6)",
        summary: "+30% Sát Thương, +12% Giảm Hồi Chiêu & +10% Chí Mạng",
        atkBonusPct: 0.3,
        cdReducePct: 12,
        critBonusPct: 10,
      },
      {
        requiredPieces: 6,
        title: "Băng Đế Giáng Lâm (6/6)",
        summary: "+50% Sát Thương, +35% ST Bạo Kích · Kích hoạt [Hàn Băng Hộ Chủ]",
        atkBonusPct: 0.5,
        critDmgPct: 35,
        iceDmg: 160,
        keystoneId: "FROST_SHIELD",
        keystoneName: "Hàn Băng Hộ Chủ",
        keystoneDesc: "Đòn Chí Mạng đóng băng mục tiêu 1.5s và hồi +8% Chân Khí hộ thể (Hồi 3s).",
      },
    ],
  },
  {
    id: "set_thai_co_kiem",
    name: "Bộ Thái Cổ Kiếm Ma",
    element: ElementType.KIM,
    icon: "⚔️🩸",
    themeColor: "text-amber-200 border-amber-400/75 bg-amber-950/45",
    lore: "Chiến trang hợp nhất từ vạn thanh cổ kiếm tại Thượng Cổ Kiếm Trủng, mỗi nhát chém gọi về kiếm ảnh truy hồn.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Thái Cổ Kiếm Ma Thần Kiếm" },
      { slot: EquipmentSlotType.AO, name: "Thái Cổ Kiếm Ý Huyền Khải" },
      { slot: EquipmentSlotType.PHI_PHONG, name: "Thái Cổ Vạn Kiếm Phi Phong" },
      { slot: EquipmentSlotType.BAO_TAY, name: "Thái Cổ Trảm Hồn Uyển" },
      { slot: EquipmentSlotType.DAY_CHUYEN, name: "Thái Cổ Kiếm Linh Hạng Liên" },
      { slot: EquipmentSlotType.NHAN, name: "Thái Cổ Phá Giáp Giới" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Kiếm Ý Sơ Khai (2/6)",
        summary: "+16% Sát Thương & +10% Chí Mạng",
        atkBonusPct: 0.16,
        critBonusPct: 10,
      },
      {
        requiredPieces: 4,
        title: "Phá Giáp Đoạt Mệnh (4/6)",
        summary: "+34% Sát Thương, +22% Xuyên Giáp & +25% ST Bạo Kích",
        atkBonusPct: 0.34,
        xuyenGiapPct: 22,
        critDmgPct: 25,
      },
      {
        requiredPieces: 6,
        title: "Thái Cổ Kiếm Ma Thể (6/6)",
        summary: "+60% Sát Thương, +20% Chí Mạng, +10% Hút Máu · [Vạn Kiếm Trảm Hồn]",
        atkBonusPct: 0.6,
        critBonusPct: 20,
        hutMauPct: 10,
        keystoneId: "SWORD_ECHO",
        keystoneName: "Vạn Kiếm Trảm Hồn",
        keystoneDesc: "Mỗi 4 đòn đánh/chiêu thức phóng Cổ Kiếm 110% Công gây Xuất Huyết 3s.",
      },
    ],
  },
  {
    id: "set_hon_don_thien",
    name: "Bộ Hỗn Độn Thiên Tôn",
    element: ElementType.THO,
    icon: "🏯⚡",
    themeColor: "text-yellow-200 border-yellow-400/75 bg-stone-950/55",
    lore: "Tiên bào chí tôn trấn giữ Cửu Trọng Thiên Khuyết, mượn Thiên Đạo Lôi Quang hàng phục quần ma và cự thú Thủ Lĩnh.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Hỗn Độn Thiên Tôn Trấn Kích" },
      { slot: EquipmentSlotType.AO, name: "Hỗn Độn Cửu Trọng Đế Bào" },
      { slot: EquipmentSlotType.MU, name: "Hỗn Độn Thiên Đạo Đế Quan" },
      { slot: EquipmentSlotType.QUAN_AN, name: "Hỗn Độn Chí Tôn Đạo Ấn" },
      { slot: EquipmentSlotType.PHAP_BAO_1, name: "Hỗn Độn Khai Thiên Ấn" },
      { slot: EquipmentSlotType.THU_CUOI, name: "Hỗn Độn Thiên Lân Thú" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Hỗn Độn Sơ Thành (2/6)",
        summary: "+18% Sát Thương, +18% Phòng Thủ & +20 Kháng Ngũ Hành",
        atkBonusPct: 0.18,
        defBonusPct: 0.18,
        khangTatCa: 20,
      },
      {
        requiredPieces: 4,
        title: "Thiên Đạo Phá Đế (4/6)",
        summary: "+35% Sinh Lực, +32% Sát Thương Boss & +14% Giảm Hồi Chiêu",
        hpBonusPct: 0.35,
        bossDmgPct: 32,
        cdReducePct: 14,
      },
      {
        requiredPieces: 6,
        title: "Chí Tôn Thiên Khuyết (6/6)",
        summary: "+64% Sát Thương, +45% ST Bạo Kích, +18% Miễn ST · [Thiên Đạo Lôi Phạt]",
        atkBonusPct: 0.64,
        critDmgPct: 45,
        mienSatThuongPct: 18,
        thunderDmg: 180,
        keystoneId: "CELESTIAL_THUNDER",
        keystoneName: "Thiên Đạo Lôi Phạt",
        keystoneDesc: "Kỹ năng có 45% giáng Thiên Lôi diện rộng 95% Công & Tê Liệt 1.5s (Hồi 2.5s).",
      },
    ],
  },
  {
    id: "set_u_minh_huyet",
    name: "Bộ U Minh Huyết Sát",
    element: ElementType.HOA,
    icon: "🩸🔥",
    themeColor: "text-rose-300 border-rose-500/75 bg-rose-950/45",
    lore: "Huyết giáp ma đạo rèn bằng tinh huyết Tu La, càng lâm vào hiểm cảnh càng bộc phát sát khí điên cuồng.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "U Minh Huyết Sát Ma Đao" },
      { slot: EquipmentSlotType.AO, name: "U Minh Tu La Huyết Giáp" },
      { slot: EquipmentSlotType.MU, name: "U Minh Ma Tôn Chiến Khôi" },
      { slot: EquipmentSlotType.GIAY, name: "U Minh Huyết Ảnh Ngoa" },
      { slot: EquipmentSlotType.NHAN_2, name: "U Minh Phệ Huyết Ma Giới" },
      { slot: EquipmentSlotType.PHI_PHONG, name: "U Minh Cuồng Sát Phi Phong" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Huyết Khí Sơ Khởi (2/6)",
        summary: "+15% Sát Thương, +8% Hút Máu & +100 Hỏa Sát",
        atkBonusPct: 0.15,
        hutMauPct: 8,
        fireDmg: 100,
      },
      {
        requiredPieces: 4,
        title: "Tu La Cuồng Bạo (4/6)",
        summary: "+32% Sát Thương, +15% Chí Mạng & +28% Sát Thương Boss",
        atkBonusPct: 0.32,
        critBonusPct: 15,
        bossDmgPct: 28,
      },
      {
        requiredPieces: 6,
        title: "U Minh Huyết Ma Thể (6/6)",
        summary: "+58% Sát Thương, +14% Hút Máu, +40% ST Bạo Kích · [Huyết Sát Cuồng Nộ]",
        atkBonusPct: 0.58,
        hutMauPct: 14,
        critDmgPct: 40,
        keystoneId: "BLOOD_FRENZY",
        keystoneName: "Huyết Sát Cuồng Nộ",
        keystoneDesc: "Khi HP dưới 60% tăng +25% Sát Thương; hạ gục địch hồi ngay 10% HP.",
      },
    ],
  },
  {
    id: "set_van_moc_truong",
    name: "Bộ Vạn Mộc Trường Sinh",
    element: ElementType.MOC,
    icon: "🌿✨",
    themeColor: "text-lime-200 border-emerald-400/75 bg-emerald-950/45",
    lore: "Thánh vật của Bách Thảo Tiên Tông, mượn sinh cơ vạn mộc tự chữa lành vết thương và phản độc hộ thân.",
    pieces: [
      { slot: EquipmentSlotType.VU_KHI, name: "Vạn Mộc Trường Sinh Linh Trượng" },
      { slot: EquipmentSlotType.AO, name: "Vạn Mộc Thanh Đế Pháp Y" },
      { slot: EquipmentSlotType.DAI_LUNG, name: "Vạn Mộc Sinh Cơ Yêu Đới" },
      { slot: EquipmentSlotType.GIAY, name: "Vạn Mộc Tật Phong Hài" },
      { slot: EquipmentSlotType.NGOC_BOI, name: "Vạn Mộc Bất Diệt Ngọc Bội" },
      { slot: EquipmentSlotType.PHAP_BAO_2, name: "Vạn Mộc Tụ Linh Bảo Bình" },
    ],
    bonuses: [
      {
        requiredPieces: 2,
        title: "Mộc Linh Tụ Khí (2/6)",
        summary: "+18% Sinh Lực, +150 Độc Sát & +10% Giảm Hồi Chiêu",
        hpBonusPct: 0.18,
        poisonDmg: 150,
        cdReducePct: 10,
      },
      {
        requiredPieces: 4,
        title: "Thanh Đế Bất Diệt (4/6)",
        summary: "+34% Sinh Lực, +25% Phòng Thủ, +12% Né Tránh & +24 Kháng",
        hpBonusPct: 0.34,
        defBonusPct: 0.25,
        dodgePct: 12,
        khangTatCa: 24,
      },
      {
        requiredPieces: 6,
        title: "Vạn Mộc Trường Sinh Đạo (6/6)",
        summary: "+44% Công, +55% Sinh Lực, +16% Hút Máu · [Trường Sinh Phản Phệ]",
        atkBonusPct: 0.44,
        hpBonusPct: 0.55,
        hutMauPct: 16,
        poisonDmg: 200,
        keystoneId: "ETERNAL_BLOOM",
        keystoneName: "Trường Sinh Phản Phệ",
        keystoneDesc: "Tự động hồi 2% HP mỗi 3s và phản 20% Độc Sát khi chịu đòn.",
      },
    ],
  },
];

export type UniqueEquipmentCategory = "WEAPON" | "ARMOR" | "JEWELRY" | "MOUNT";

export interface UniqueEquipmentBlueprint {
  id: string;
  name: string;
  category: UniqueEquipmentCategory;
  slot: EquipmentSlotType;
  rarity: Rarity;
  element: ElementType;
  recommendedLevel: number;
  icon: string;
  iconName: string;
  lore: string;
  bonusAtk?: number;
  bonusDef?: number;
  bonusHp?: number;
  bonusCrit?: number;
}

export const UNIQUE_EQUIPMENT_CATALOG: UniqueEquipmentBlueprint[] = [
  // ======================== VŨ KHÍ ĐỘC TÔN (6 MÓN) ========================
  {
    id: "uq_wp_ythien",
    name: "Ỷ Thiên Thần Kiếm",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 18,
    icon: "🗡️",
    iconName: "Sword",
    lore: "Thiên hạ đệ nhất bảo kiếm đúc từ Huyền Thiết Tinh Anh, kiếm khí sắc bén chém sắt như bùn.",
    bonusAtk: 55,
    bonusCrit: 0.06,
  },
  {
    id: "uq_wp_dolong",
    name: "Đồ Long Bảo Đao",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.HOA,
    recommendedLevel: 30,
    icon: "🔪",
    iconName: "Sword",
    lore: "Võ lâm chí tôn Đồ Long Đao, hiệu lệnh thiên hạ mạc cảm bất tòng, sát lực bá đạo tuyệt luân.",
    bonusAtk: 95,
    bonusHp: 180,
    bonusCrit: 0.08,
  },
  {
    id: "uq_wp_dacau",
    name: "Đả Cẩu Bích Ngọc Bổng",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.HIEM,
    element: ElementType.MOC,
    recommendedLevel: 10,
    icon: "🎋",
    iconName: "Sword",
    lore: "Tín vật truyền đời của Cái Bang Bang Chủ, thân bổng bằng phỉ thúy ngọc cứng như kim cang.",
    bonusAtk: 34,
    bonusDef: 18,
    bonusHp: 110,
  },
  {
    id: "uq_wp_phidao",
    name: "Tiểu Lý Vô Ảnh Phi Đao",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 22,
    icon: "🗡️",
    iconName: "Sword",
    lore: "Lệ bất hư phát! Đao quang lóe lên như tia chớp, chuyên bạo kích và xuyên phá giáp địch.",
    bonusAtk: 62,
    bonusCrit: 0.1,
  },
  {
    id: "uq_wp_quattien",
    name: "Âm Dương Ngũ Hành Phiến",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.HIEM,
    element: ElementType.THUY,
    recommendedLevel: 12,
    icon: "🪭",
    iconName: "Sword",
    lore: "Quạt ngọc của Tiêu Dao Phái, phất nhẹ cuốn theo hàn khí Ngũ Hành vừa công vừa thủ toàn diện.",
    bonusAtk: 36,
    bonusDef: 20,
    bonusCrit: 0.04,
  },
  {
    id: "uq_wp_khanglong",
    name: "Huyền Thiết Trọng Kiếm",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.THO,
    recommendedLevel: 32,
    icon: "⚔️",
    iconName: "Sword",
    lore: "Trọng kiếm vô phong, đại xảo bất công — nặng sáu mươi tư cân nghiền nát mọi phòng tuyến.",
    bonusAtk: 105,
    bonusDef: 45,
    bonusHp: 240,
  },

  // ======================== QUẦN ÁO / GIÁP TRỤ ĐỘC TÔN (7 MÓN) ========================
  {
    id: "uq_ao_kimty",
    name: "Kim Ty Nhuyễn Vị Giáp",
    category: "ARMOR",
    slot: EquipmentSlotType.AO,
    rarity: Rarity.HIEM,
    element: ElementType.KIM,
    recommendedLevel: 12,
    icon: "🦺",
    iconName: "Shield",
    lore: "Bảo giáp dệt từ tơ vàng ngàn năm và vảy giao long, nhẹ như lụa nhưng đao thương bất nhập.",
    bonusDef: 32,
    bonusHp: 160,
  },
  {
    id: "uq_ao_bangu",
    name: "Tiên Tằm Băng Vũ Y",
    category: "ARMOR",
    slot: EquipmentSlotType.AO,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.THUY,
    recommendedLevel: 20,
    icon: "👘",
    iconName: "Shield",
    lore: "Đạo bào dệt từ kén Thiên Sơn Băng Tằm, tỏa hàn khí hộ thể giúp nội lực hồi phục nhanh chóng.",
    bonusDef: 48,
    bonusHp: 260,
  },
  {
    id: "uq_ao_thiensu",
    name: "Thiên Sư Huyền Đạo Bào",
    category: "ARMOR",
    slot: EquipmentSlotType.AO,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.MOC,
    recommendedLevel: 30,
    icon: "🥋",
    iconName: "Shield",
    lore: "Pháp bào thêu Bát Quái Ngũ Hành bằng chỉ vàng, sinh cơ bất tuyệt, vạn tà bất xâm.",
    bonusDef: 75,
    bonusHp: 420,
  },
  {
    id: "uq_mu_phuongquan",
    name: "Thất Tinh Phượng Vũ Quan",
    category: "ARMOR",
    slot: EquipmentSlotType.MU,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.HOA,
    recommendedLevel: 18,
    icon: "👑",
    iconName: "Crown",
    lore: "Tiên quan khảm bảy viên Xích Châu thất tinh, nâng cao nguyên thần và uy lực hỏa công.",
    bonusDef: 36,
    bonusHp: 220,
    bonusCrit: 0.04,
  },
  {
    id: "uq_baotay_huyenthiet",
    name: "Huyền Thiết Hộ Uyển Tinh Chế",
    category: "ARMOR",
    slot: EquipmentSlotType.BAO_TAY,
    rarity: Rarity.HIEM,
    element: ElementType.KIM,
    recommendedLevel: 8,
    icon: "🥊",
    iconName: "Shield",
    lore: "Cặp hộ uyển rèn từ huyền thiết tinh khiết, xuất quyền nhanh như gió và cộng hưởng tốc độ đánh.",
    bonusAtk: 28,
    bonusCrit: 0.04,
  },
  {
    id: "uq_giay_langba",
    name: "Lăng Ba Truy Phong Ngoa",
    category: "ARMOR",
    slot: EquipmentSlotType.GIAY,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.THUY,
    recommendedLevel: 18,
    icon: "🥾",
    iconName: "Compass",
    lore: "Đôi ngoa khắc trận pháp Lăng Ba Vi Bộ, di chuyển nhẹ như én lướt mặt hồ.",
    bonusDef: 30,
    bonusHp: 170,
  },
  {
    id: "uq_dailung_cankhon",
    name: "Càn Khôn Trữ Vật Yêu Đới",
    category: "ARMOR",
    slot: EquipmentSlotType.DAI_LUNG,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.THO,
    recommendedLevel: 20,
    icon: "🎗️",
    iconName: "Shield",
    lore: "Đai lưng khảm lam điền ngọc, tích chứa không gian trữ vật và tăng cường thể phách bền bỉ.",
    bonusDef: 42,
    bonusHp: 250,
  },

  // ======================== TRANG SỨC & PHÁP BẢO ĐỘC TÔN (8 MÓN) ========================
  {
    id: "uq_ngocboi_hoathibich",
    name: "Hòa Thị Bích Ngọc Bội",
    category: "JEWELRY",
    slot: EquipmentSlotType.NGOC_BOI,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.THUY,
    recommendedLevel: 28,
    icon: "💠",
    iconName: "Gem",
    lore: "Quốc bảo vô giá Hòa Thị Bích, tỏa linh quang dịu mát bảo hộ chủ nhân trước mọi kiếp nạn.",
    bonusDef: 65,
    bonusHp: 380,
    bonusAtk: 40,
  },
  {
    id: "uq_nhan_daminh",
    name: "Dạ Minh Huyết Châu Giới",
    category: "JEWELRY",
    slot: EquipmentSlotType.NHAN_2,
    rarity: Rarity.HIEM,
    element: ElementType.HOA,
    recommendedLevel: 12,
    icon: "🩸",
    iconName: "Gem",
    lore: "Chiếc nhẫn nạm Huyết Châu phát sáng trong đêm tối, hấp thụ sinh lực đối phương.",
    bonusAtk: 30,
    bonusCrit: 0.05,
  },
  {
    id: "uq_nhan_bangphach",
    name: "Băng Phách Thanh Linh Giới",
    category: "JEWELRY",
    slot: EquipmentSlotType.NHAN,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.THUY,
    recommendedLevel: 18,
    icon: "💍",
    iconName: "Gem",
    lore: "Nhẫn ngọc ngàn năm Côn Lôn, giúp tâm cảnh thanh tịnh và né tránh đòn đánh hiểm hóc.",
    bonusAtk: 38,
    bonusDef: 24,
    bonusCrit: 0.05,
  },
  {
    id: "uq_daychuyen_thanhvan",
    name: "Thanh Vân Tụ Khí Hạng Liên",
    category: "JEWELRY",
    slot: EquipmentSlotType.DAY_CHUYEN,
    rarity: Rarity.HIEM,
    element: ElementType.MOC,
    recommendedLevel: 10,
    icon: "📿",
    iconName: "Gem",
    lore: "Chuỗi hạt bồ đề cổ thụ ngàn năm, khuếch đại chí mạng và dưỡng tâm an thần.",
    bonusAtk: 26,
    bonusHp: 140,
    bonusCrit: 0.04,
  },
  {
    id: "uq_quanan_minhchu",
    name: "Võ Lâm Minh Chủ Lệnh Ấn",
    category: "JEWELRY",
    slot: EquipmentSlotType.QUAN_AN,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 30,
    icon: "🏵️",
    iconName: "Award",
    lore: "Ấn tín hiệu lệnh quần hùng Trung Nguyên, gia tăng tu vi tốc độ và uy áp chiến trường.",
    bonusAtk: 60,
    bonusDef: 55,
    bonusHp: 320,
  },
  {
    id: "uq_pb1_thaicuc",
    name: "Thái Cực Hỗn Độn Bảo Kính",
    category: "JEWELRY",
    slot: EquipmentSlotType.PHAP_BAO_1,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 22,
    icon: "🪞",
    iconName: "Sparkles",
    lore: "Bảo kính âm dương phản chiếu thần quang phá tà, gây sát thương xuyên giáp cực mạnh.",
    bonusAtk: 72,
    bonusCrit: 0.06,
  },
  {
    id: "uq_pb2_cuubao",
    name: "Cửu Bảo Linh Lung Tháp",
    category: "JEWELRY",
    slot: EquipmentSlotType.PHAP_BAO_2,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.THO,
    recommendedLevel: 30,
    icon: "🗼",
    iconName: "Shield",
    lore: "Thần tháp chín tầng trấn áp ma khí, dựng kết giới hộ thể bất hoại trước vạn pháp.",
    bonusDef: 85,
    bonusHp: 450,
    bonusAtk: 45,
  },
  {
    id: "uq_pb1_tubaobon",
    name: "Tụ Bảo Bồn Ngũ Hành",
    category: "JEWELRY",
    slot: EquipmentSlotType.PHAP_BAO_1,
    rarity: Rarity.HIEM,
    element: ElementType.THO,
    recommendedLevel: 14,
    icon: "🏺",
    iconName: "Sparkles",
    lore: "Chiếc đỉnh tụ bảo thu nạp tinh hoa đất trời, tăng lượng vàng và cơ duyên rơi bảo vật.",
    bonusAtk: 42,
    bonusDef: 28,
    bonusHp: 160,
  },

  // ======================== THÚ CƯỠI / LINH THÚ ĐỘC TÔN (7 MÓN) ========================
  {
    id: "uq_mount_xichtho",
    name: "Xích Thố Truy Phong Câu",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.HIEM,
    element: ElementType.HOA,
    recommendedLevel: 10,
    icon: "🐎",
    iconName: "Compass",
    lore: "Nhật hành thiên lý, dạ hành bát bách — thần mã lông đỏ rực như lửa chiến trường.",
    bonusAtk: 28,
    bonusHp: 180,
  },
  {
    id: "uq_mount_dichlo",
    name: "Đích Lô Dược Khê Mã",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.TOT,
    element: ElementType.THUY,
    recommendedLevel: 4,
    icon: "🐴",
    iconName: "Compass",
    lore: "Tuấn mã trán trắng tung vó vượt suối Đàn Khê, trung thành hộ chủ giữa vòng vây.",
    bonusDef: 18,
    bonusHp: 120,
  },
  {
    id: "uq_mount_bachhac",
    name: "Bạch Ngọc Tiên Hạc",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.THUY,
    recommendedLevel: 20,
    icon: "🦢",
    iconName: "Compass",
    lore: "Linh hạc nghìn năm tuổi nơi Dao Trì Tiên Cảnh, vỗ cánh vượt mây chín tầng.",
    bonusAtk: 40,
    bonusDef: 35,
    bonusHp: 280,
  },
  {
    id: "uq_mount_hanbangsu",
    name: "Hàn Băng Tuyết Sư",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.THUY,
    recommendedLevel: 24,
    icon: "🦁",
    iconName: "Compass",
    lore: "Sư tử tuyết trắng vùng cực bắc U Châu, tiếng gầm đóng băng hàn khí xung quanh.",
    bonusAtk: 48,
    bonusDef: 45,
    bonusHp: 320,
  },
  {
    id: "uq_mount_tudienbao",
    name: "Tử Điện Lôi Báo",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 22,
    icon: "🐆",
    iconName: "Compass",
    lore: "Thần báo mang lôi văn tím biếc toàn thân, bứt tốc nhanh tựa tia chớp giáng trần.",
    bonusAtk: 56,
    bonusCrit: 0.05,
    bonusHp: 260,
  },
  {
    id: "uq_mount_cuuviho",
    name: "Cửu Vĩ Thiên Hồ",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.MOC,
    recommendedLevel: 32,
    icon: "🦊",
    iconName: "Compass",
    lore: "Thánh thú chín đuôi tu luyện vạn năm, mị lực linh khí gia trì tốc độ và sinh mệnh bất tận.",
    bonusAtk: 75,
    bonusDef: 65,
    bonusHp: 460,
    bonusCrit: 0.07,
  },
  {
    id: "uq_mount_kimlong",
    name: "Thái Cổ Kim Long Cưỡi",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 35,
    icon: "🐉",
    iconName: "Compass",
    lore: "Chân Long thượng cổ hàng phục dưới trướng Tiên Đế, uy chấn bát hoang lục hợp!",
    bonusAtk: 95,
    bonusDef: 80,
    bonusHp: 560,
    bonusCrit: 0.08,
  },
  // ======================== KỲ BẢO & TỌA KỴ BỔ SUNG (14 MÓN) ========================
  {
    id: "uq_wp_lucmach",
    name: "Lục Mạch Thần Kiếm Phù",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.HIEM,
    element: ElementType.THUY,
    recommendedLevel: 15,
    icon: "🗡️",
    iconName: "Sword",
    lore: "Kiếm phù ngưng tụ kiếm khí vô hình của Thiên Long Tự Đại Lý, xuất chiêu liên hoàn xuyên thấu.",
    bonusAtk: 44,
    bonusCrit: 0.05,
  },
  {
    id: "uq_wp_tuyetam",
    name: "Tuyết Ẩm Cuồng Đao",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.THUY,
    recommendedLevel: 24,
    icon: "🔪",
    iconName: "Sword",
    lore: "Bảo đao hàn băng của Nhiếp Gia Bắc Cương, chém ra Ngạo Hàn Lục Quyết đóng băng vạn vật.",
    bonusAtk: 68,
    bonusHp: 150,
    bonusCrit: 0.07,
  },
  {
    id: "uq_wp_phehon",
    name: "Phệ Hồn Ma Bổng",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.HOA,
    recommendedLevel: 26,
    icon: "🔱",
    iconName: "Sword",
    lore: "Huyết luyện chi bảo khảm Phệ Huyết Châu thượng cổ, mỗi đòn đánh cướp đoạt sinh khí địch nhân.",
    bonusAtk: 74,
    bonusHp: 190,
    bonusCrit: 0.06,
  },
  {
    id: "uq_wp_linhxasongdao",
    name: "Linh Xà Kim Tương Song Đao",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 34,
    icon: "⚔️",
    iconName: "Sword",
    lore: "Song đao đúc từ thiên ngoại vẫn thiết, chiêu thức quỷ dị tốc độ nhanh tựa tia chớp giáng xuống.",
    bonusAtk: 108,
    bonusCrit: 0.11,
  },
  {
    id: "uq_ao_tuha",
    name: "Tử Hà Tiên Y",
    category: "ARMOR",
    slot: EquipmentSlotType.AO,
    rarity: Rarity.HIEM,
    element: ElementType.MOC,
    recommendedLevel: 14,
    icon: "👘",
    iconName: "Shirt",
    lore: "Tiên y nhuộm ánh ráng chiều Hoa Sơn, giúp tâm cảnh bình hòa và tăng tốc độ hồi phục nội lực.",
    bonusDef: 38,
    bonusHp: 210,
  },
  {
    id: "uq_ao_hacngoc",
    name: "Hắc Ngọc Huyền Thiết Giáp",
    category: "ARMOR",
    slot: EquipmentSlotType.AO,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.THO,
    recommendedLevel: 22,
    icon: "🛡️",
    iconName: "Shield",
    lore: "Trọng giáp chế tác từ hắc ngọc ngàn năm vùng Tây Vực, chống đỡ bạo kích và sát thương vật lý cực tốt.",
    bonusDef: 58,
    bonusHp: 310,
  },
  {
    id: "uq_mu_batquai",
    name: "Bát Quái Thiên Sư Đạo Quán",
    category: "ARMOR",
    slot: EquipmentSlotType.MU,
    rarity: Rarity.HIEM,
    element: ElementType.MOC,
    recommendedLevel: 15,
    icon: "👑",
    iconName: "Crown",
    lore: "Đạo quán khắc tám quẻ Tiên Thiên Bát Quái, an định nguyên thần và gia tăng linh lực hộ thân.",
    bonusDef: 28,
    bonusHp: 175,
    bonusCrit: 0.03,
  },
  {
    id: "uq_giay_thienly",
    name: "Thần Hành Thiên Lý Ngoa",
    category: "ARMOR",
    slot: EquipmentSlotType.GIAY,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.HOA,
    recommendedLevel: 32,
    icon: "👢",
    iconName: "Footprints",
    lore: "Thần ngoa khắc Phù Chú Súc Địa Thành Thốn, nhật hành vạn dặm để lại tàn ảnh rực lửa.",
    bonusDef: 52,
    bonusHp: 290,
    bonusAtk: 35,
  },
  {
    id: "uq_nhan_thattinh",
    name: "Thất Tinh Long Tuyền Giới",
    category: "JEWELRY",
    slot: EquipmentSlotType.NHAN,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 22,
    icon: "💍",
    iconName: "Gem",
    lore: "Linh giới khắc thất tinh Bắc Đẩu, nâng cao nhãn lực nhìn thấu yếu huyệt đối thủ và né tránh tuyệt đối.",
    bonusAtk: 46,
    bonusDef: 26,
    bonusCrit: 0.06,
  },
  {
    id: "uq_pb2_tithuy",
    name: "Tị Thủy Tụ Linh Bảo Châu",
    category: "JEWELRY",
    slot: EquipmentSlotType.PHAP_BAO_2,
    rarity: Rarity.HIEM,
    element: ElementType.THUY,
    recommendedLevel: 16,
    icon: "💧",
    iconName: "Shield",
    lore: "Minh châu dưới đáy Đông Hải, tự động tạo thủy màn hóa giải độc tố và sát thương ngũ hành.",
    bonusDef: 42,
    bonusHp: 220,
  },
  {
    id: "uq_quanan_honnguyen",
    name: "Hỗn Nguyên Càn Khôn Quyển",
    category: "JEWELRY",
    slot: EquipmentSlotType.QUAN_AN,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.MOC,
    recommendedLevel: 34,
    icon: "📜",
    iconName: "Award",
    lore: "Thiên thư ghi chép đạo pháp Hỗn Nguyên thượng cổ, mở rộng ngộ tính và uy lực công kích toàn diện.",
    bonusAtk: 68,
    bonusDef: 58,
    bonusHp: 350,
    bonusCrit: 0.05,
  },
  {
    id: "uq_pb1_dinhhaicham",
    name: "Định Hải Thần Châm",
    category: "JEWELRY",
    slot: EquipmentSlotType.PHAP_BAO_1,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.THUY,
    recommendedLevel: 35,
    icon: "🔱",
    iconName: "Sparkles",
    lore: "Thần khí trấn áp Tứ Hải nặng vạn cân, biến hóa lớn nhỏ tùy tâm, một kích chấn vỡ càn khôn!",
    bonusAtk: 112,
    bonusDef: 48,
    bonusCrit: 0.07,
  },
  {
    id: "uq_mount_hoakylan",
    name: "Hỏa Kỳ Lân Thần Thú",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.HOA,
    recommendedLevel: 33,
    icon: "🦄",
    iconName: "Compass",
    lore: "Thụy thú Lăng Vân Động toàn thân phủ vảy rồng rực lửa, tung hoành bất bại giữa biển dung nham.",
    bonusAtk: 88,
    bonusDef: 72,
    bonusHp: 510,
    bonusCrit: 0.07,
  },
  {
    id: "uq_mount_huyenvubangquy",
    name: "Bắc Hải Huyền Quy Băng Thú",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.THO,
    recommendedLevel: 26,
    icon: "🐢",
    iconName: "Compass",
    lore: "Linh thú ngàn năm vùng Bắc Hải, mai rùa hàn băng kiên cố tựa thành đồng bảo hộ chủ nhân.",
    bonusAtk: 34,
    bonusDef: 78,
    bonusHp: 440,
  },
  // ======================== KỲ BẢO & TỌA KỴ BỔ SUNG ĐỢT MỚI (16 MÓN) ========================
  {
    id: "uq_wp_bichhuyet",
    name: "Bích Huyết Uyên Ương Song Kiếm",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.HIEM,
    element: ElementType.MOC,
    recommendedLevel: 14,
    icon: "⚔️",
    iconName: "Sword",
    lore: "Song kiếm phỉ thúy dài ngắn phối hợp nhịp nhàng, xuất chiêu liên hoàn tẩm linh khí thanh mộc.",
    bonusAtk: 42,
    bonusHp: 120,
    bonusCrit: 0.05,
  },
  {
    id: "uq_wp_cuukhuc",
    name: "Cửu Khúc Băng Tinh Trường Thương",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.THUY,
    recommendedLevel: 25,
    icon: "🔱",
    iconName: "Sword",
    lore: "Trường thương rèn từ băng tinh vạn năm Côn Lôn, mũi thương xoắn chín khúc xuyên thủng chân khí hộ thể.",
    bonusAtk: 72,
    bonusDef: 24,
    bonusCrit: 0.07,
  },
  {
    id: "uq_wp_thientoi",
    name: "Thiên Tội Tuyệt Thế Thần Binh",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 36,
    icon: "🗡️",
    iconName: "Sword",
    lore: "Hung binh đệ nhất thiên hạ kết từ thiết mẫu tinh anh, sát ý ngút trời khiến yêu ma nghe danh đã khiếp đảm.",
    bonusAtk: 118,
    bonusCrit: 0.12,
  },
  {
    id: "uq_wp_phantich",
    name: "Phần Tịch Liệt Diễm Ma Kiếm",
    category: "WEAPON",
    slot: EquipmentSlotType.VU_KHI,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.HOA,
    recommendedLevel: 38,
    icon: "🔥",
    iconName: "Sword",
    lore: "Hung kiếm thượng cổ phong ấn bảy luồng Phần Thiên Chân Hỏa, mỗi nhát chém thiêu đốt cả thiên địa.",
    bonusAtk: 124,
    bonusHp: 220,
    bonusCrit: 0.1,
  },
  {
    id: "uq_ao_kimlu",
    name: "Kim Lũ Ngọc Y Hoàng Bào",
    category: "ARMOR",
    slot: EquipmentSlotType.AO,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 34,
    icon: "👘",
    iconName: "Shirt",
    lore: "Long bào dệt từ sợi vàng thiên ngoại kết hợp ngọc phiến hộ tâm, vạn pháp bất xâm, thân thể bất hoại.",
    bonusDef: 84,
    bonusHp: 460,
    bonusAtk: 30,
  },
  {
    id: "uq_phiphong_cuuvi",
    name: "Cửu Vĩ Huyễn Vũ Phi Phong",
    category: "ARMOR",
    slot: EquipmentSlotType.PHI_PHONG,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.MOC,
    recommendedLevel: 24,
    icon: "🧣",
    iconName: "Feather",
    lore: "Phi phong thêu lông đuôi thanh loan và cửu vĩ hồ, hóa giải bùa chú khống chế và gia tăng thân pháp.",
    bonusDef: 44,
    bonusHp: 240,
    bonusCrit: 0.05,
  },
  {
    id: "uq_dailung_thientam",
    name: "Thiên Tằm Băng Tinh Yêu Đới",
    category: "ARMOR",
    slot: EquipmentSlotType.DAI_LUNG,
    rarity: Rarity.HIEM,
    element: ElementType.THUY,
    recommendedLevel: 13,
    icon: "🎗️",
    iconName: "Shield",
    lore: "Yêu đới bện từ tơ tằm băng tuyết, giữ cho đan điền thanh mát và nâng cao thể lực bền bỉ.",
    bonusDef: 28,
    bonusHp: 170,
  },
  {
    id: "uq_mu_vocuc",
    name: "Vô Cực Đế Tôn Chiến Khôi",
    category: "ARMOR",
    slot: EquipmentSlotType.MU,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.THO,
    recommendedLevel: 33,
    icon: "👑",
    iconName: "Crown",
    lore: "Chiến khôi hoàng kim khắc trận pháp Thái Cực Vô Cực, bảo hộ nguyên thần bất động trước thiên kiếp.",
    bonusDef: 68,
    bonusHp: 390,
    bonusCrit: 0.05,
  },
  {
    id: "uq_baotay_ngoctieu",
    name: "Ngọc Tiêu Bích Lạc Hộ Uyển",
    category: "ARMOR",
    slot: EquipmentSlotType.BAO_TAY,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.MOC,
    recommendedLevel: 21,
    icon: "🥊",
    iconName: "Hand",
    lore: "Hộ uyển Đào Hoa Đảo điểm ngọc bích, xuất chưởng linh động kèm kiếm khí Bích Hải Triều Sinh.",
    bonusAtk: 46,
    bonusDef: 24,
    bonusCrit: 0.06,
  },
  {
    id: "uq_pb1_cuuduong",
    name: "Cửu Dương Chân Hỏa Thần Châu",
    category: "JEWELRY",
    slot: EquipmentSlotType.PHAP_BAO_1,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.HOA,
    recommendedLevel: 24,
    icon: "🏮",
    iconName: "Sparkles",
    lore: "Linh châu chứa chín tia Thái Dương Chân Hỏa, phát ra ánh sáng thuần dương đốt tan mọi âm sát tà khí.",
    bonusAtk: 78,
    bonusCrit: 0.07,
  },
  {
    id: "uq_pb1_phuchy",
    name: "Phục Hy Bát Quái Thần Cầm",
    category: "JEWELRY",
    slot: EquipmentSlotType.PHAP_BAO_1,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.MOC,
    recommendedLevel: 36,
    icon: "🎶",
    iconName: "Sparkles",
    lore: "Thượng cổ Thần Khí Phục Hy Cầm, gảy một khúc âm luật chấn nhiếp tâm hồn quần ma và trị thương vạn vật.",
    bonusAtk: 108,
    bonusDef: 42,
    bonusHp: 320,
    bonusCrit: 0.08,
  },
  {
    id: "uq_ngocboi_longphuong",
    name: "Long Phượng Song Bội Hòa Ngọc",
    category: "JEWELRY",
    slot: EquipmentSlotType.NGOC_BOI,
    rarity: Rarity.HIEM,
    element: ElementType.HOA,
    recommendedLevel: 15,
    icon: "🧿",
    iconName: "Gem",
    lore: "Song ngọc Long Phượng hòa quyện âm dương ngũ hành, giúp tu sĩ kháng cự mọi nguyên tố xung khắc.",
    bonusAtk: 26,
    bonusDef: 30,
    bonusHp: 185,
  },
  {
    id: "uq_nhan2_huyethai",
    name: "Huyết Hải Tu La Ma Giới",
    category: "JEWELRY",
    slot: EquipmentSlotType.NHAN_2,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.HOA,
    recommendedLevel: 35,
    icon: "🩸",
    iconName: "Gem",
    lore: "Ma giới ngưng tụ từ Huyết Hải Tu La, hấp thu sinh khí kẻ địch sau từng nhát kiếm chí mạng.",
    bonusAtk: 86,
    bonusHp: 240,
    bonusCrit: 0.1,
  },
  {
    id: "uq_daychuyen_minhnguyet",
    name: "Vô Song Minh Nguyệt Bảo Liên",
    category: "JEWELRY",
    slot: EquipmentSlotType.DAY_CHUYEN,
    rarity: Rarity.HUYEN_THOAI,
    element: ElementType.KIM,
    recommendedLevel: 23,
    icon: "📿",
    iconName: "Gem",
    lore: "Chuỗi bảo liên tỏa ánh trăng thanh khiết, giúp thần thức sắc bén nhìn thấu mọi sơ hở trí mạng.",
    bonusAtk: 52,
    bonusHp: 210,
    bonusCrit: 0.08,
  },
  {
    id: "uq_mount_loidinhthienma",
    name: "Lôi Đình Thiên Mã",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.HIEM,
    element: ElementType.KIM,
    recommendedLevel: 14,
    icon: "🐎",
    iconName: "Compass",
    lore: "Thiên mã có bờm ánh sét vàng rực, phi nước đại trên mặt đất như tia chớp xé gió.",
    bonusAtk: 32,
    bonusDef: 24,
    bonusHp: 200,
    bonusCrit: 0.03,
  },
  {
    id: "uq_mount_ngockylan",
    name: "Thái Cổ Ngọc Kỳ Lân",
    category: "MOUNT",
    slot: EquipmentSlotType.THU_CUOI,
    rarity: Rarity.THAN_THOAI,
    element: ElementType.THO,
    recommendedLevel: 36,
    icon: "🐉",
    iconName: "Compass",
    lore: "Thụy thú Ngọc Kỳ Lân đạp mây ngũ sắc giáng thế, che chở chủ nhân bất bại trước muôn trùng kiếp nạn.",
    bonusAtk: 82,
    bonusDef: 92,
    bonusHp: 580,
    bonusCrit: 0.06,
  },
];

export function createUniqueEquipment(uniqueId: string, overrideLevel?: number): Item {
  const bp =
    UNIQUE_EQUIPMENT_CATALOG.find((u) => u.id === uniqueId) || UNIQUE_EQUIPMENT_CATALOG[0];
  const levelToUse = Math.max(1, overrideLevel ?? bp.recommendedLevel);
  const item = createCatalogEquipment(bp.slot, bp.rarity, bp.element, levelToUse, bp.name);

  item.icon = bp.icon;
  item.iconName = bp.iconName;
  item.atk = (item.atk || 0) + (bp.bonusAtk || 0);
  item.def = (item.def || 0) + (bp.bonusDef || 0);
  item.hp = (item.hp || 0) + (bp.bonusHp || 0);
  item.crit = Number(((item.crit || 0) + (bp.bonusCrit || 0)).toFixed(3));
  item.description = `[Kỳ Bảo Độc Tôn] ${bp.lore} (Hệ ${bp.element} - Phẩm chất ${getRarityVietnameseTag(bp.rarity)})`;
  return item;
}

export function getUniqueEquipmentPool(filters?: {
  slot?: EquipmentSlotType;
  category?: UniqueEquipmentCategory;
  rarity?: Rarity;
}): UniqueEquipmentBlueprint[] {
  return UNIQUE_EQUIPMENT_CATALOG.filter((u) => {
    if (filters?.slot && u.slot !== filters.slot) return false;
    if (filters?.category && u.category !== filters.category) return false;
    if (filters?.rarity && u.rarity !== filters.rarity) return false;
    return true;
  });
}

export function createSetEquipment(
  setId: string,
  slot: EquipmentSlotType,
  rarity: Rarity = Rarity.HUYEN_THOAI,
  itemLevel: number = 12
): Item {
  const setDef = NAMED_SET_DEFINITIONS.find((s) => s.id === setId) || NAMED_SET_DEFINITIONS[0];
  const piece = setDef.pieces.find((p) => p.slot === slot) || setDef.pieces[0];
  const item = createCatalogEquipment(piece.slot, rarity, setDef.element, itemLevel, piece.name);
  item.setId = setDef.id;
  item.setName = setDef.name;
  item.description = `[${setDef.name}] ${setDef.lore} (${item.description})`;
  return item;
}

export interface ActiveNamedSetKeystone {
  id: NamedSetKeystoneId;
  name: string;
  setName: string;
  icon: string;
  desc: string;
}

export interface ActiveNamedSetSummary {
  setId: string;
  setName: string;
  icon: string;
  element: ElementType;
  equippedCount: number;
  totalPieces: number;
  activeBonuses: NamedSetTierBonus[];
  keystone?: ActiveNamedSetKeystone;
}

export function evaluateNamedSetBonuses(equippedItems: Item[]): {
  activeSets: ActiveNamedSetSummary[];
  activeKeystones: ActiveNamedSetKeystone[];
  atkBonusPct: number;
  defBonusPct: number;
  hpBonusPct: number;
  mpBonusPct: number;
  critBonusPct: number;
  critDmgPct: number;
  bossDmgPct: number;
  cdReducePct: number;
  flatHp: number;
  khangTatCa: number;
  hutMauPct: number;
  xuyenGiapPct: number;
  mienSatThuongPct: number;
  phanDonPct: number;
  dodgePct: number;
  castSpeedPct: number;
  fireDmg: number;
  iceDmg: number;
  poisonDmg: number;
  thunderDmg: number;
} {
  const countBySetId: Record<string, Set<string>> = {};

  equippedItems.forEach((item) => {
    if (!item) return;
    let resolvedSetId = item.setId;
    if (!resolvedSetId) {
      const matchedDef = NAMED_SET_DEFINITIONS.find((def) =>
        def.pieces.some((p) => p.name === item.name)
      );
      if (matchedDef) resolvedSetId = matchedDef.id;
    }
    if (resolvedSetId) {
      if (!countBySetId[resolvedSetId]) countBySetId[resolvedSetId] = new Set();
      countBySetId[resolvedSetId].add(item.slot);
    }
  });

  const activeSets: ActiveNamedSetSummary[] = [];
  const activeKeystones: ActiveNamedSetKeystone[] = [];
  let atkBonusPct = 0;
  let defBonusPct = 0;
  let hpBonusPct = 0;
  let mpBonusPct = 0;
  let critBonusPct = 0;
  let critDmgPct = 0;
  let bossDmgPct = 0;
  let cdReducePct = 0;
  let flatHp = 0;
  let khangTatCa = 0;
  let hutMauPct = 0;
  let xuyenGiapPct = 0;
  let mienSatThuongPct = 0;
  let phanDonPct = 0;
  let dodgePct = 0;
  let castSpeedPct = 0;
  let fireDmg = 0;
  let iceDmg = 0;
  let poisonDmg = 0;
  let thunderDmg = 0;

  NAMED_SET_DEFINITIONS.forEach((def) => {
    const equippedCount = countBySetId[def.id]?.size || 0;
    if (equippedCount <= 0) return;

    const unlocked = def.bonuses.filter((b) => equippedCount >= b.requiredPieces);
    let setKeystone: ActiveNamedSetKeystone | undefined;

    unlocked.forEach((b) => {
      atkBonusPct += b.atkBonusPct || 0;
      defBonusPct += b.defBonusPct || 0;
      hpBonusPct += b.hpBonusPct || 0;
      mpBonusPct += b.mpBonusPct || 0;
      critBonusPct += b.critBonusPct || 0;
      critDmgPct += b.critDmgPct || 0;
      bossDmgPct += b.bossDmgPct || 0;
      cdReducePct += b.cdReducePct || 0;
      flatHp += b.flatHp || 0;
      khangTatCa += b.khangTatCa || 0;
      hutMauPct += b.hutMauPct || 0;
      xuyenGiapPct += b.xuyenGiapPct || 0;
      mienSatThuongPct += b.mienSatThuongPct || 0;
      phanDonPct += b.phanDonPct || 0;
      dodgePct += b.dodgePct || 0;
      castSpeedPct += b.castSpeedPct || 0;
      fireDmg += b.fireDmg || 0;
      iceDmg += b.iceDmg || 0;
      poisonDmg += b.poisonDmg || 0;
      thunderDmg += b.thunderDmg || 0;
      if (b.keystoneId && b.keystoneName && b.keystoneDesc) {
        setKeystone = {
          id: b.keystoneId,
          name: b.keystoneName,
          setName: def.name,
          icon: def.icon,
          desc: b.keystoneDesc,
        };
        activeKeystones.push(setKeystone);
      }
    });

    activeSets.push({
      setId: def.id,
      setName: def.name,
      icon: def.icon,
      element: def.element,
      equippedCount,
      totalPieces: def.pieces.length,
      activeBonuses: unlocked,
      keystone: setKeystone,
    });
  });

  return {
    activeSets,
    activeKeystones,
    atkBonusPct,
    defBonusPct,
    hpBonusPct,
    mpBonusPct,
    critBonusPct,
    critDmgPct,
    bossDmgPct,
    cdReducePct,
    flatHp,
    khangTatCa,
    hutMauPct,
    xuyenGiapPct,
    mienSatThuongPct,
    phanDonPct,
    dodgePct,
    castSpeedPct,
    fireDmg,
    iceDmg,
    poisonDmg,
    thunderDmg,
  };
}


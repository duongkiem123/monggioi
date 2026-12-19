/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, SectName } from "../types";
import { Skill } from "../models/Skill";
import { playerStoryState } from "./playerStoryState";

export type SectTreeBranch = "BAO_KICH" | "KHONG_CHE" | "HO_THE";

export interface SectTreeStatDelta {
  atkPct?: number;
  defPct?: number;
  hpPct?: number;
  critPct?: number;
  critDmgPct?: number;
  stunChancePct?: number;
  cdReducePct?: number;
  lifestealPct?: number;
  mpCostPct?: number;
}

export interface SectSkillTreeNode {
  id: string;
  sect: SectName;
  branch: SectTreeBranch;
  branchLabel: string;
  tier: 1 | 2 | 3;
  name: string;
  requiresNodeId?: string;
  minLevel: number;
  cost: {
    gold: number;
    zhenQi: number;
  };
  bonuses: SectTreeStatDelta;
  effectText: string;
  tradeOffText: string;
}

export interface AggregatedSectTreeBonuses {
  atkPct: number;
  defPct: number;
  hpPct: number;
  critPct: number;
  critDmgPct: number;
  stunChancePct: number;
  cdReducePct: number;
  lifestealPct: number;
  mpCostPct: number;
  unlockedCount: number;
}

const SECT_BRANCH_FLAVOR: Record<
  SectName,
  {
    prefix: string;
    baoKichNames: [string, string, string];
    khongCheNames: [string, string, string];
    hoTheNames: [string, string, string];
  }
> = {
  "Thiếu Lâm": {
    prefix: "tl",
    baoKichNames: ["Phá Giới Quyền Ý", "Kim Cang Chấn Nhạc", "Đạt Ma Tuyệt Sát"],
    khongCheNames: ["Sư Tử Hống Chấn Nhiếp", "La Hán Phục Ma Trận", "Thiên Thủ Định Thân"],
    hoTheNames: ["Dịch Cân Tẩy Tủy", "Kim Chung Hộ Thể", "Bất Hoại Như Lai"],
  },
  "Cái Bang": {
    prefix: "cb",
    baoKichNames: ["Hàng Long Cuồng Ý", "Tiêu Dao Bạo Liệt", "Thập Bát Long Phá"],
    khongCheNames: ["Tỏa Hầu Trói Mạch", "Đả Cẩu Liên Hoàn", "Hồng Thất Khống Trận"],
    hoTheNames: ["Túy Quyền Hóa Giải", "Nộ Huyết Bất Khuất", "Tiêu Dao Kim Thân"],
  },
  "Đường Môn": {
    prefix: "dm",
    baoKichNames: ["Truy Tâm Xuyên Giáp", "Bạo Vũ Lê Hoa", "Tuyệt Mệnh Ám Khí"],
    khongCheNames: ["Hàn Băng Độc Tỏa", "Thiên La Địa Võng", "Vô Ảnh Định Huyệt"],
    hoTheNames: ["Linh Miêu Thân Pháp", "Tị Độc Tâm Kinh", "Ảnh Độn Thoát Thân"],
  },
  "Nga My": {
    prefix: "nm",
    baoKichNames: ["Hỏa Liên Nộ Phóng", "Ngọc Nữ Phá Băng", "Phật Quang Diệt Tà"],
    khongCheNames: ["Hàn Băng Tĩnh Thức", "Tịnh Tâm Phong Ấn", "Cửu Âm Đông Kết"],
    hoTheNames: ["Từ Hàng Hộ Mạch", "Băng Tâm Bất Động", "Phổ Độ Kim Liên"],
  },
  "Hoa Sơn": {
    prefix: "hs",
    baoKichNames: ["Tử Hà Kiếm Mang", "Độc Cô Phá Chiêu", "Vạn Kiếm Tuyệt Cảnh"],
    khongCheNames: ["Lạc Nhạn Trói Kiếm", "Cửu Kiếm Phong Hầu", "Kiếm Vực Trấn Áp"],
    hoTheNames: ["Phiêu Hốt Né Ảnh", "Hoa Sơn Bất Khuất", "Kiếm Tâm Hộ Chủ"],
  },
};

function buildSectSkillTree(sect: SectName): SectSkillTreeNode[] {
  const f = SECT_BRANCH_FLAVOR[sect];
  const p = f.prefix;
  return [
    // BẠO KÍCH (High burst & crit, trades off DEF)
    {
      id: `${p}_tree_bk_1`,
      sect,
      branch: "BAO_KICH",
      branchLabel: "Bạo Kích",
      tier: 1,
      name: f.baoKichNames[0],
      minLevel: 5,
      cost: { gold: 250, zhenQi: 40 },
      bonuses: { atkPct: 6, critPct: 4, defPct: -2 },
      effectText: "+6% ATK, +4% Bạo Kích",
      tradeOffText: "-2% Phòng Thủ (dồn sát khí vào mũi công)",
    },
    {
      id: `${p}_tree_bk_2`,
      sect,
      branch: "BAO_KICH",
      branchLabel: "Bạo Kích",
      tier: 2,
      name: f.baoKichNames[1],
      requiresNodeId: `${p}_tree_bk_1`,
      minLevel: 15,
      cost: { gold: 650, zhenQi: 110 },
      bonuses: { atkPct: 9, critDmgPct: 20, defPct: -3 },
      effectText: "+9% ATK, +20% Sát Thương Bạo Kích",
      tradeOffText: "-3% Phòng Thủ (mở sơ hở khi xuất toàn lực)",
    },
    {
      id: `${p}_tree_bk_3`,
      sect,
      branch: "BAO_KICH",
      branchLabel: "Bạo Kích",
      tier: 3,
      name: f.baoKichNames[2],
      requiresNodeId: `${p}_tree_bk_2`,
      minLevel: 30,
      cost: { gold: 1400, zhenQi: 240 },
      bonuses: { atkPct: 14, critPct: 6, critDmgPct: 30, hpPct: -5 },
      effectText: "+14% ATK, +6% Bạo Kích, +30% ST Bạo Kích",
      tradeOffText: "-5% Max HP (đánh đổi sinh mệnh lấy cực hạn sát phạt)",
    },

    // KHỐNG CHẾ (Control, stun & haste, trades off flat ATK / MP efficiency)
    {
      id: `${p}_tree_kc_1`,
      sect,
      branch: "KHONG_CHE",
      branchLabel: "Khống Chế",
      tier: 1,
      name: f.khongCheNames[0],
      minLevel: 5,
      cost: { gold: 250, zhenQi: 40 },
      bonuses: { stunChancePct: 6, cdReducePct: 5, mpCostPct: 5 },
      effectText: "+6% Tỷ Lệ Choáng, -5% Hồi Chiêu",
      tradeOffText: "+5% Tiêu hao MP (tốn linh lực duy trì trận pháp)",
    },
    {
      id: `${p}_tree_kc_2`,
      sect,
      branch: "KHONG_CHE",
      branchLabel: "Khống Chế",
      tier: 2,
      name: f.khongCheNames[1],
      requiresNodeId: `${p}_tree_kc_1`,
      minLevel: 15,
      cost: { gold: 650, zhenQi: 110 },
      bonuses: { stunChancePct: 8, cdReducePct: 8, atkPct: -3 },
      effectText: "+8% Tỷ Lệ Choáng, -8% Hồi Chiêu",
      tradeOffText: "-3% ATK (chuyển trọng tâm sang khống chế)",
    },
    {
      id: `${p}_tree_kc_3`,
      sect,
      branch: "KHONG_CHE",
      branchLabel: "Khống Chế",
      tier: 3,
      name: f.khongCheNames[2],
      requiresNodeId: `${p}_tree_kc_2`,
      minLevel: 30,
      cost: { gold: 1400, zhenQi: 240 },
      bonuses: { stunChancePct: 12, cdReducePct: 10, critPct: 4, mpCostPct: 8 },
      effectText: "+12% Choáng, -10% Hồi Chiêu, +4% Bạo Kích",
      tradeOffText: "+8% Tiêu hao MP (kích hoạt đại trận tiêu hao chân khí)",
    },

    // HỘ THỂ (Tankiness & sustain, trades off burst crit/atk)
    {
      id: `${p}_tree_ht_1`,
      sect,
      branch: "HO_THE",
      branchLabel: "Hộ Thể",
      tier: 1,
      name: f.hoTheNames[0],
      minLevel: 5,
      cost: { gold: 250, zhenQi: 40 },
      bonuses: { defPct: 8, hpPct: 8, critPct: -2 },
      effectText: "+8% Phòng Thủ, +8% Max HP",
      tradeOffText: "-2% Bạo Kích (ưu tiên thế thủ vững chãi)",
    },
    {
      id: `${p}_tree_ht_2`,
      sect,
      branch: "HO_THE",
      branchLabel: "Hộ Thể",
      tier: 2,
      name: f.hoTheNames[1],
      requiresNodeId: `${p}_tree_ht_1`,
      minLevel: 15,
      cost: { gold: 650, zhenQi: 110 },
      bonuses: { defPct: 12, hpPct: 12, lifestealPct: 4, atkPct: -4 },
      effectText: "+12% Phòng Thủ, +12% Max HP, +4% Hút Máu",
      tradeOffText: "-4% ATK (lấy thủ làm gốc)",
    },
    {
      id: `${p}_tree_ht_3`,
      sect,
      branch: "HO_THE",
      branchLabel: "Hộ Thể",
      tier: 3,
      name: f.hoTheNames[2],
      requiresNodeId: `${p}_tree_ht_2`,
      minLevel: 30,
      cost: { gold: 1400, zhenQi: 240 },
      bonuses: { defPct: 18, hpPct: 20, lifestealPct: 6, critDmgPct: -10 },
      effectText: "+18% Phòng Thủ, +20% Max HP, +6% Hút Máu",
      tradeOffText: "-10% ST Bạo Kích (trọng tâm trường sinh bền bỉ)",
    },
  ];
}

export class SectSkillSystem {
  /**
   * Complete list of Skills for all 5 Sects as designed
   */
  static readonly SECT_SKILLS: Record<SectName, Skill[]> = {
    "Thiếu Lâm": [
      // 1. Kim Cương Chưởng
      new Skill({
        id: "tl_1",
        name: "Kim Cương Chưởng",
        sect: "Thiếu Lâm",
        category: "TAN_CONG_AOE",
        description: "Vỗ một chưởng lực kim cương trước mặt, gây sát thương hình quạt.",
        mpCost: 20,
        cooldown: 3,
        element: ElementType.KIM,
        specialEffect: "30% gây Choáng 1s.",
        damageMultiplier: 1.2,
        rangeMeters: 3,
      }),
      // 2. La Hán Quyền
      new Skill({
        id: "tl_2",
        name: "La Hán Quyền",
        sect: "Thiếu Lâm",
        category: "TAN_CONG_DON",
        description: "Đấm liên hoàn 3 đòn vào mục tiêu, đòn cuối hất văng.",
        mpCost: 15,
        cooldown: 2,
        element: ElementType.KIM,
        specialEffect: "Tăng 10% chí mạng cho đòn thứ 3.",
        damageMultiplier: 1.1,
        rangeMeters: 2,
      }),
      // 3. Càn Khôn Côn
      new Skill({
        id: "tl_3",
        name: "Càn Khôn Côn",
        sect: "Thiếu Lâm",
        category: "TAN_CONG_DUONG_THANG",
        description: "Vung côn tạo luồng khí dài 5m, đẩy lùi kẻ địch.",
        mpCost: 25,
        cooldown: 5,
        element: ElementType.THO,
        specialEffect: "Gây thêm sát thương nếu địch va vào tường.",
        damageMultiplier: 1.4,
        rangeMeters: 5,
      }),
      // 4. Phật Quang Phổ Chiếu
      new Skill({
        id: "tl_4",
        name: "Phật Quang Phổ Chiếu",
        sect: "Thiếu Lâm",
        category: "HO_TRO",
        description: "Tỏa hào quang hồi máu cho bản thân và đồng đội trong 5m, hồi 5% HP/giây trong 4s.",
        mpCost: 30,
        cooldown: 15,
        element: ElementType.KIM,
        specialEffect: "Tăng 20% kháng hiệu ứng xấu trong thời gian hồi máu.",
        damageMultiplier: 0,
        rangeMeters: 5,
      }),
      // 5. Thiết Bố Sam
      new Skill({
        id: "tl_5",
        name: "Thiết Bố Sam",
        sect: "Thiếu Lâm",
        category: "HO_TRO_TU_BUFF",
        description: "Tăng giáp và phản sát thương cận chiến trong 8s.",
        mpCost: 25,
        cooldown: 12,
        element: ElementType.KIM,
        specialEffect: "Phản 30% sát thương nhận về kẻ tấn công.",
        damageMultiplier: 0,
        rangeMeters: 0,
      }),
      // Passive 1
      new Skill({
        id: "tl_p1",
        name: "Kim Cương Bất Hoại",
        sect: "Thiếu Lâm",
        category: "BI_DONG",
        description: "Tăng 10% giáp gốc của bản thân.",
        mpCost: 0,
        cooldown: 0,
        element: ElementType.KIM,
        specialEffect: "Bị động: +10% Giáp.",
        isPassive: true,
        passiveEffect: { statName: "Giáp", statValue: 10, isPercent: true },
      }),
      // Passive 2
      new Skill({
        id: "tl_p2",
        name: "Tâm Pháp Thiền Định",
        sect: "Thiếu Lâm",
        category: "BI_DONG",
        description: "Khi đứng yên 2s, hồi thêm 2% MP/giây.",
        mpCost: 0,
        cooldown: 0,
        element: ElementType.KIM,
        specialEffect: "Bị động: Hồi 2% MP/s khi tĩnh tâm.",
        isPassive: true,
        passiveEffect: { statName: "Hồi MP", statValue: 2, isPercent: true, condition: "Đứng yên 2s" },
      }),
    ],

    "Cái Bang": [
      // 1. Hàng Long Thập Bát Chưởng
      new Skill({
        id: "cb_1",
        name: "Hàng Long Thập Bát Chưởng",
        sect: "Cái Bang",
        category: "TAN_CONG_DON",
        description: "Tung chưởng long hình lao tới mục tiêu, nổ lan nhỏ.",
        mpCost: 22,
        cooldown: 4,
        element: ElementType.HOA,
        specialEffect: "Tăng 20% sát thương nếu mục tiêu đang bị khống chế.",
        damageMultiplier: 1.5,
        rangeMeters: 4,
      }),
      // 2. Đả Cẩu Bổng Pháp
      new Skill({
        id: "cb_2",
        name: "Đả Cẩu Bổng Pháp",
        sect: "Cái Bang",
        category: "TAN_CONG_AOE",
        description: "Quét gậy ngang 360°, gây sát thương và làm chậm 30% trong 2s.",
        mpCost: 18,
        cooldown: 3,
        element: ElementType.HOA,
        specialEffect: "Kích hoạt nộ khí tăng gấp đôi trong 3s.",
        damageMultiplier: 1.25,
        rangeMeters: 3,
      }),
      // 3. Tỏa Hầu Côn
      new Skill({
        id: "cb_3",
        name: "Tỏa Hầu Côn",
        sect: "Cái Bang",
        category: "HO_TRO_KHONG_CHE",
        description: "Móc gậy kéo mục tiêu về phía mình, gây sát thương và trói chân 1.5s.",
        mpCost: 20,
        cooldown: 6,
        element: ElementType.HOA,
        specialEffect: "Trói chân 1.5s (Tầm xa 6m).",
        damageMultiplier: 1.1,
        rangeMeters: 6,
      }),
      // 4. Tửu Hùng Tâm
      new Skill({
        id: "cb_4",
        name: "Tửu Hùng Tâm",
        sect: "Cái Bang",
        category: "HO_TRO",
        description: "Uống rượu, tăng 20% sát thương và tốc đánh trong 6s, nhưng giảm 10% giáp.",
        mpCost: 15,
        cooldown: 10,
        element: ElementType.HOA,
        specialEffect: "Hồi tức thì 10% HP.",
        damageMultiplier: 0,
        rangeMeters: 0,
      }),
      // 5. Thiên Cơ Biến
      new Skill({
        id: "cb_5",
        name: "Thiên Cơ Biến",
        sect: "Cái Bang",
        category: "HO_TRO_CO_DONG",
        description: "Lộn người ra sau 5m, để lại ảo ảnh gây choáng 0.5s nếu địch chạm vào.",
        mpCost: 10,
        cooldown: 8,
        element: ElementType.HOA,
        specialEffect: "Giải trừ hiệu ứng xấu.",
        damageMultiplier: 0.5,
        rangeMeters: 5,
      }),
      // Passive 1
      new Skill({
        id: "cb_p1",
        name: "Nộ Khí Cuồng Bạo",
        sect: "Cái Bang",
        category: "BI_DONG",
        description: "Khi HP dưới 30%, nộ khí tích lũy nhanh gấp 3.",
        mpCost: 0,
        cooldown: 0,
        element: ElementType.HOA,
        specialEffect: "Bị động: Nộ khí x3 khi HP < 30%.",
        isPassive: true,
        passiveEffect: { statName: "Nộ Khí", statValue: 300, isPercent: true, condition: "HP < 30%" },
      }),
      // Passive 2
      new Skill({
        id: "cb_p2",
        name: "Bổng Pháp Tinh Thông",
        sect: "Cái Bang",
        category: "BI_DONG",
        description: "Tăng 10% tốc đánh khi dùng gậy.",
        mpCost: 0,
        cooldown: 0,
        element: ElementType.HOA,
        specialEffect: "Bị động: +10% Tốc Đánh.",
        isPassive: true,
        passiveEffect: { statName: "Tốc Đánh", statValue: 10, isPercent: true },
      }),
    ],

    "Đường Môn": [
      // 1. Mưa Hoa Châm
      new Skill({
        id: "dm_1",
        name: "Mưa Hoa Châm",
        sect: "Đường Môn",
        category: "TAN_CONG_AOE",
        description: "Bắn ra 8 mũi châm về phía trước, mỗi mũi gây sát thương nhỏ và trúng độc (3s).",
        mpCost: 18,
        cooldown: 4,
        element: ElementType.MOC,
        specialEffect: "Độc cộng dồn tối đa 5 lần, mỗi lần tăng 5% sát thương độc.",
        damageMultiplier: 1.2,
        rangeMeters: 7,
      }),
      // 2. Truy Tâm Tiễn
      new Skill({
        id: "dm_2",
        name: "Truy Tâm Tiễn",
        sect: "Đường Môn",
        category: "TAN_CONG_DON",
        description: "Bắn mũi tên xuyên giáp, bỏ qua 20% phòng thủ.",
        mpCost: 22,
        cooldown: 5,
        element: ElementType.MOC,
        specialEffect: "Gây thêm 50% sát thương nếu mục tiêu dưới 30% HP.",
        damageMultiplier: 1.6,
        rangeMeters: 8,
      }),
      // 3. Băng Tinh Độc
      new Skill({
        id: "dm_3",
        name: "Băng Tinh Độc",
        sect: "Đường Môn",
        category: "TAN_CONG_BAY",
        description: "Đặt bẫy băng tại chỗ, sau 1s kích hoạt gây sát thương và đóng băng 1.5s.",
        mpCost: 25,
        cooldown: 8,
        element: ElementType.MOC,
        specialEffect: "Bẫy tồn tại 10s, tối đa 2 bẫy cùng lúc.",
        damageMultiplier: 1.3,
        rangeMeters: 4,
      }),
      // 4. Ẩn Phục
      new Skill({
        id: "dm_4",
        name: "Ẩn Phục",
        sect: "Đường Môn",
        category: "HO_TRO",
        description: "Tàng hình trong 5s, tăng 30% tốc chạy, đòn đánh phá ẩn gây thêm 50% sát thương.",
        mpCost: 20,
        cooldown: 12,
        element: ElementType.MOC,
        specialEffect: "Tự động biến mất khi tấn công hoặc dùng kỹ năng.",
        damageMultiplier: 0,
        rangeMeters: 0,
      }),
      // 5. Phù Lục Hộ Thể
      new Skill({
        id: "dm_5",
        name: "Phù Lục Hộ Thể",
        sect: "Đường Môn",
        category: "HO_TRO_TU_BUFF",
        description: "Tăng 15% né tránh và 20% kháng hiệu ứng xấu trong 8s.",
        mpCost: 30,
        cooldown: 15,
        element: ElementType.MOC,
        specialEffect: "Xóa 1 hiệu ứng độc/hiệu ứng xấu hiện tại.",
        damageMultiplier: 0,
        rangeMeters: 5,
      }),
      // Passive 1
      new Skill({
        id: "dm_p1",
        name: "Độc Kinh",
        sect: "Đường Môn",
        category: "BI_DONG",
        description: "Đòn đánh thường gây độc nhẹ (1% HP/giây trong 2s).",
        mpCost: 0,
        cooldown: 0,
        element: ElementType.MOC,
        specialEffect: "Bị động: Đánh thường độc 1% HP/s.",
        isPassive: true,
        passiveEffect: { statName: "Sát Thương Độc", statValue: 1, isPercent: true },
      }),
      // Passive 2
      new Skill({
        id: "dm_p2",
        name: "Ám Khí Chuyên Dụng",
        sect: "Đường Môn",
        category: "BI_DONG",
        description: "Tăng 10% tầm bắn cho tất cả kỹ năng ám khí.",
        mpCost: 0,
        cooldown: 0,
        element: ElementType.MOC,
        specialEffect: "Bị động: +10% Tầm Bắn.",
        isPassive: true,
        passiveEffect: { statName: "Tầm Bắn", statValue: 10, isPercent: true },
      }),
    ],

    "Nga My": [
      // 1. Từ Hàng Phổ Độ
      new Skill({
        id: "nm_1",
        name: "Từ Hàng Phổ Độ",
        sect: "Nga My",
        category: "HO_TRO",
        description: "Hồi máu tức thì cho toàn bộ đồng đội trong 8m, lượng hồi = 15% HP tối đa.",
        mpCost: 35,
        cooldown: 12,
        element: ElementType.THUY,
        specialEffect: "Xóa hiệu ứng chảy máu, độc.",
        damageMultiplier: 0,
        rangeMeters: 8,
      }),
      // 2. Phật Nộ Hỏa Liên
      new Skill({
        id: "nm_2",
        name: "Phật Nộ Hỏa Liên",
        sect: "Nga My",
        category: "TAN_CONG_AOE",
        description: "Triệu hồi đóa sen nổ sau 1s, gây sát thương phép diện rộng.",
        mpCost: 28,
        cooldown: 6,
        element: ElementType.THUY,
        specialEffect: "Băng giá 2s, giảm 10% giáp địch.",
        damageMultiplier: 1.45,
        rangeMeters: 5,
      }),
      // 3. Ngọc Nữ Kiếm Pháp
      new Skill({
        id: "nm_3",
        name: "Ngọc Nữ Kiếm Pháp",
        sect: "Nga My",
        category: "TAN_CONG_DON",
        description: "Đâm kiếm liên tiếp 2 nhát, nhát thứ hai hất văng.",
        mpCost: 15,
        cooldown: 3,
        element: ElementType.THUY,
        specialEffect: "Tăng 15% tốc đánh trong 3s sau khi dùng.",
        damageMultiplier: 1.15,
        rangeMeters: 2,
      }),
      // 4. Hồi Môn Tâm Pháp
      new Skill({
        id: "nm_4",
        name: "Hồi Môn Tâm Pháp",
        sect: "Nga My",
        category: "HO_TRO",
        description: "Tạo vòng tròn hồi phục 5m, đồng đội hồi 3% HP và 2% MP/s trong 6s.",
        mpCost: 30,
        cooldown: 18,
        element: ElementType.THUY,
        specialEffect: "Tăng 10% sát thương gây ra khi đứng trong vòng.",
        damageMultiplier: 0,
        rangeMeters: 5,
      }),
      // 5. Tịnh Tâm Chú
      new Skill({
        id: "nm_5",
        name: "Tịnh Tâm Chú",
        sect: "Nga My",
        category: "HO_TRO_GIAI_HIEU_UNG",
        description: "Giải tất cả hiệu ứng khống chế và giảm 50% thời gian hiệu ứng xấu tiếp theo trong 4s.",
        mpCost: 20,
        cooldown: 10,
        element: ElementType.THUY,
        specialEffect: "Hồi 5% HP ngay lập tức cho mục tiêu.",
        damageMultiplier: 0,
        rangeMeters: 4,
      }),
      // Passive 1
      new Skill({
        id: "nm_p1",
        name: "Từ Bi Tâm",
        sect: "Nga My",
        category: "BI_DONG",
        description: "Hiệu quả hồi máu tăng 15%.",
        mpCost: 0,
        cooldown: 0,
        element: ElementType.THUY,
        specialEffect: "Bị động: +15% Hồi Chiêu Hồi Máu.",
        isPassive: true,
        passiveEffect: { statName: "Hiệu Quả Hồi Máu", statValue: 15, isPercent: true },
      }),
      // Passive 2
      new Skill({
        id: "nm_p2",
        name: "Nga My Tâm Pháp",
        sect: "Nga My",
        category: "BI_DONG",
        description: "Khi HP dưới 20%, tự động kích hoạt một lần hồi máu bằng 10% HP (hồi chiêu 60s).",
        mpCost: 0,
        cooldown: 0,
        element: ElementType.THUY,
        specialEffect: "Bị động: Tự hồi 10% HP khi nguy hiểm.",
        isPassive: true,
        passiveEffect: { statName: "Tự Bảo Vệ", statValue: 10, isPercent: true, condition: "HP < 20%" },
      }),
    ],

    "Hoa Sơn": [
      // 1. Tử Hà Thần Công
      new Skill({
        id: "hs_1",
        name: "Tử Hà Thần Công",
        sect: "Hoa Sơn",
        category: "TAN_CONG_DON",
        description: "Lướt kiếm như tia chớp xuyên qua kẻ địch, gây sát thương lớn và tăng 30% chí mạng trong 3s.",
        mpCost: 20,
        cooldown: 5,
        element: ElementType.THO,
        specialEffect: "Nếu hạ gục mục tiêu, hồi chiêu ngay lập tức.",
        damageMultiplier: 1.7,
        rangeMeters: 6,
      }),
      // 2. Hoa Sơn Kiếm Pháp
      new Skill({
        id: "hs_2",
        name: "Hoa Sơn Kiếm Pháp",
        sect: "Hoa Sơn",
        category: "TAN_CONG_AOE",
        description: "Vung kiếm tạo vòng sáng quanh thân, gây sát thương và đẩy lùi.",
        mpCost: 18,
        cooldown: 4,
        element: ElementType.THO,
        specialEffect: "Mỗi mục tiêu trúng đòn tăng 2% né tránh (tối đa 10%).",
        damageMultiplier: 1.3,
        rangeMeters: 3,
      }),
      // 3. Độc Cô Cửu Kiếm
      new Skill({
        id: "hs_3",
        name: "Độc Cô Cửu Kiếm",
        sect: "Hoa Sơn",
        category: "TAN_CONG_COMBO",
        description: "Đánh liên tiếp 3 đường kiếm, đường cuối phá giáp 20%.",
        mpCost: 22,
        cooldown: 6,
        element: ElementType.THO,
        specialEffect: "Có thể kết hợp với né tránh để tung đòn phản kích (không tốn MP).",
        damageMultiplier: 1.8,
        rangeMeters: 3,
      }),
      // 4. Phiêu Hốt Bộ Pháp
      new Skill({
        id: "hs_4",
        name: "Phiêu Hốt Bộ Pháp",
        sect: "Hoa Sơn",
        category: "HO_TRO_CO_DONG",
        description: "Lướt nhanh 8m theo hướng di chuyển, tăng 50% tốc chạy trong 1s.",
        mpCost: 10,
        cooldown: 7,
        element: ElementType.THO,
        specialEffect: "Né tránh mọi đòn đánh trong 0.5s khi lướt.",
        damageMultiplier: 0,
        rangeMeters: 8,
      }),
      // 5. Vô Ảnh Kiếm Ý
      new Skill({
        id: "hs_5",
        name: "Vô Ảnh Kiếm Ý",
        sect: "Hoa Sơn",
        category: "HO_TRO_TU_BUFF",
        description: "Tập trung kiếm ý, tăng 25% chí mạng và 15% hút máu cho bản thân trong 8s.",
        mpCost: 25,
        cooldown: 14,
        element: ElementType.THO,
        specialEffect: "Mỗi đòn chí mạng giảm 1s hồi chiêu kỹ năng.",
        damageMultiplier: 0,
        rangeMeters: 0,
      }),
      // 6. Vạn Kiếm Quy Tông (Ultimate - Bí Tịch Level 100, Mã 1011)
      new Skill({
        id: "1011",
        name: "Vạn Kiếm Quy Tông",
        sect: "Hoa Sơn",
        category: "TAN_CONG_AOE",
        description: "Tuyệt kỹ trấn phái tối thượng Hoa Sơn (Level 100 Ultimate Bí Tịch). Tụ linh kiếm từ lòng đất thành Kiếm Trận xoay quanh thân mình, sau đó phóng toàn bộ linh kiếm dồn sát thương bạo liệt kết liễu kẻ thù.",
        mpCost: 45,
        cooldown: 15,
        element: ElementType.THO,
        specialEffect: "Loaded Attack: Niệm chú sinh kiếm (2s) → Kiếm Trận bay quanh (≤10s) → Phóng kiếm dồn sát thương. 4 Tier màu sắc (Lam/Lục/Kim/Chu Sa), 20 cấp Mastery.",
        damageMultiplier: 2.6,
        rangeMeters: 8,
      }),
      // Passive 1
      new Skill({
        id: "hs_p1",
        name: "Kiếm Ý Lẫm Liệt",
        sect: "Hoa Sơn",
        category: "BI_DONG",
        description: "Tăng 10% sát thương chí mạng.",
        mpCost: 0,
        cooldown: 0,
        element: ElementType.THO,
        specialEffect: "Bị động: +10% Sát Thương Chí Mạng.",
        isPassive: true,
        passiveEffect: { statName: "ST Chí Mạng", statValue: 10, isPercent: true },
      }),
      // Passive 2
      new Skill({
        id: "hs_p2",
        name: "Hoa Sơn Thân Pháp",
        sect: "Hoa Sơn",
        category: "BI_DONG",
        description: "Né tránh tăng 5%, sau khi né thành công phản đòn gây thêm 30% sát thương.",
        mpCost: 0,
        cooldown: 0,
        element: ElementType.THO,
        specialEffect: "Bị động: +5% Né Tránh.",
        isPassive: true,
        passiveEffect: { statName: "Né Tránh", statValue: 5, isPercent: true },
      }),
    ],
  };

  /**
   * Get all skills belonging to a specific Sect
   */
  static getSkillsForSect(sect: SectName): Skill[] {
    return this.SECT_SKILLS[sect] || [];
  }

  /**
   * Get the current level of a sect skill (1 - 10)
   */
  static getSkillLevel(skillId: string): number {
    try {
      const raw = localStorage.getItem("vlkt_sect_skill_levels");
      if (raw) {
        const parsed = JSON.parse(raw);
        return Math.max(1, Math.min(10, parsed[skillId] || 1));
      }
    } catch {}
    return 1;
  }

  /**
   * Upgrade a sect skill by 1 level
   */
  static upgradeSkillLevel(skillId: string): number {
    try {
      const raw = localStorage.getItem("vlkt_sect_skill_levels");
      const current = raw ? JSON.parse(raw) : {};
      const curLvl = current[skillId] || 1;
      if (curLvl >= 10) return 10;
      current[skillId] = curLvl + 1;
      localStorage.setItem("vlkt_sect_skill_levels", JSON.stringify(current));
      return current[skillId];
    } catch {}
    return 1;
  }

  /**
   * Upgrade cost formula
   */
  static getSkillUpgradeCost(level: number): { gold: number; zhenQi: number } {
    return {
      gold: level * 150,
      zhenQi: level * 25,
    };
  }

  /**
   * 3-Branch Sect Skill Tree (Bạo Kích / Khống Chế / Hộ Thể)
   */
  static readonly SECT_SKILL_TREES: Record<SectName, SectSkillTreeNode[]> = {
    "Thiếu Lâm": buildSectSkillTree("Thiếu Lâm"),
    "Cái Bang": buildSectSkillTree("Cái Bang"),
    "Đường Môn": buildSectSkillTree("Đường Môn"),
    "Nga My": buildSectSkillTree("Nga My"),
    "Hoa Sơn": buildSectSkillTree("Hoa Sơn"),
  };

  static getSkillTreeForSect(sect: SectName): SectSkillTreeNode[] {
    return this.SECT_SKILL_TREES[sect] || [];
  }

  static isNodeUnlocked(nodeId: string, unlockedIds?: string[]): boolean {
    const list = unlockedIds || playerStoryState.getState().unlockedSectNodes || [];
    return list.includes(nodeId);
  }

  static canUnlockTreeNode(
    sect: SectName,
    nodeId: string,
    ctx: { level: number; gold: number; zhenQi: number; unlockedIds?: string[] }
  ): { ok: boolean; reason?: string; node?: SectSkillTreeNode } {
    const tree = this.getSkillTreeForSect(sect);
    const node = tree.find((n) => n.id === nodeId);
    if (!node) return { ok: false, reason: "Không tìm thấy nhánh võ học." };
    const unlocked = ctx.unlockedIds || playerStoryState.getState().unlockedSectNodes || [];
    if (unlocked.includes(nodeId)) return { ok: false, reason: "Đã lĩnh ngộ tầng này.", node };
    if (node.requiresNodeId && !unlocked.includes(node.requiresNodeId)) {
      const req = tree.find((n) => n.id === node.requiresNodeId);
      return { ok: false, reason: `Cần mở khóa "${req?.name || node.requiresNodeId}" trước.`, node };
    }
    if (ctx.level < node.minLevel) {
      return { ok: false, reason: `Yêu cầu Cấp ${node.minLevel}.`, node };
    }
    if (ctx.gold < node.cost.gold) {
      return { ok: false, reason: `Cần ${node.cost.gold} Vàng.`, node };
    }
    if (ctx.zhenQi < node.cost.zhenQi) {
      return { ok: false, reason: `Cần ${node.cost.zhenQi} Chân Khí.`, node };
    }
    return { ok: true, node };
  }

  static unlockTreeNode(sect: SectName, nodeId: string): SectSkillTreeNode | null {
    const node = this.getSkillTreeForSect(sect).find((n) => n.id === nodeId);
    if (!node) return null;
    playerStoryState.unlockSectNode(nodeId);
    return node;
  }

  static getActiveTreeBonuses(
    sect?: SectName,
    unlockedIds?: string[]
  ): AggregatedSectTreeBonuses {
    const result: AggregatedSectTreeBonuses = {
      atkPct: 0,
      defPct: 0,
      hpPct: 0,
      critPct: 0,
      critDmgPct: 0,
      stunChancePct: 0,
      cdReducePct: 0,
      lifestealPct: 0,
      mpCostPct: 0,
      unlockedCount: 0,
    };
    if (!sect) return result;
    const unlocked = unlockedIds || playerStoryState.getState().unlockedSectNodes || [];
    const tree = this.getSkillTreeForSect(sect);
    for (const node of tree) {
      if (!unlocked.includes(node.id)) continue;
      result.unlockedCount += 1;
      result.atkPct += node.bonuses.atkPct || 0;
      result.defPct += node.bonuses.defPct || 0;
      result.hpPct += node.bonuses.hpPct || 0;
      result.critPct += node.bonuses.critPct || 0;
      result.critDmgPct += node.bonuses.critDmgPct || 0;
      result.stunChancePct += node.bonuses.stunChancePct || 0;
      result.cdReducePct += node.bonuses.cdReducePct || 0;
      result.lifestealPct += node.bonuses.lifestealPct || 0;
      result.mpCostPct += node.bonuses.mpCostPct || 0;
    }
    return result;
  }
}

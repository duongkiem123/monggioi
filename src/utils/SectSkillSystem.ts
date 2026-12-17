/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, SectName } from "../types";
import { Skill } from "../models/Skill";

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
}

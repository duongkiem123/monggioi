/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Item } from "../types";

export interface SetTierBonus {
  pieceCount: number;
  description: string;
  bonusAtkPercent: number;
  bonusHpPercent: number;
  bonusDefPercent: number;
  bonusCritPercent: number;
  bonusCdReducePercent: number;
}

export interface SetDefinition {
  id: string;
  setName: string;
  icon: string;
  description: string;
  tiers: SetTierBonus[];
}

export const EQUIPMENT_SETS: SetDefinition[] = [
  {
    id: "set_thieu_lam",
    setName: "Thiếu Lâm Kim Cương Bất Hoại",
    icon: "🧘",
    description: "Bộ trang bị thần binh Thiếu Lâm Tự gia tăng thể lực khổng lồ & phòng thủ kim cương.",
    tiers: [
      {
        pieceCount: 3,
        description: "(3 Món) +10% Phòng Thủ, +300 Máu Tối Đa.",
        bonusAtkPercent: 0,
        bonusHpPercent: 10,
        bonusDefPercent: 10,
        bonusCritPercent: 0,
        bonusCdReducePercent: 0,
      },
      {
        pieceCount: 5,
        description: "(5 Món) +15% Sát Thương Ngoại Công, +15% Phòng Thủ.",
        bonusAtkPercent: 15,
        bonusHpPercent: 10,
        bonusDefPercent: 15,
        bonusCritPercent: 0,
        bonusCdReducePercent: 0,
      },
      {
        pieceCount: 7,
        description: "(7 Món) +25% Phòng Thủ, Phản Sát Thương 10% & +20% HP Tối Đa.",
        bonusAtkPercent: 15,
        bonusHpPercent: 20,
        bonusDefPercent: 25,
        bonusCritPercent: 0,
        bonusCdReducePercent: 0,
      },
    ],
  },
  {
    id: "set_cai_bang",
    setName: "Cái Bang Phá Địch Bổng",
    icon: "🎋",
    description: "Bộ trang bị Đả Hổ Bổng Cái Bang tăng sát thương cuồng bạo & đòn chí mạng sắc bén.",
    tiers: [
      {
        pieceCount: 3,
        description: "(3 Món) +10% Sát Thương Tấn Công, +5% Chí Mạng.",
        bonusAtkPercent: 10,
        bonusHpPercent: 0,
        bonusDefPercent: 0,
        bonusCritPercent: 5,
        bonusCdReducePercent: 0,
      },
      {
        pieceCount: 5,
        description: "(5 Món) +18% Sát Thương Tấn Công, +10% Chí Mạng.",
        bonusAtkPercent: 18,
        bonusHpPercent: 0,
        bonusDefPercent: 0,
        bonusCritPercent: 10,
        bonusCdReducePercent: 0,
      },
      {
        pieceCount: 7,
        description: "(7 Món) +30% Sát Thương Chí Mạng & Tốc Đánh Bão Cáp.",
        bonusAtkPercent: 30,
        bonusHpPercent: 0,
        bonusDefPercent: 0,
        bonusCritPercent: 15,
        bonusCdReducePercent: 5,
      },
    ],
  },
  {
    id: "set_nga_my",
    setName: "Nga My Trị Thương Khí",
    icon: "🌸",
    description: "Bộ trang bị Thần Cương Nga My thanh tẩy tâm trí, hồi phục MP & giảm hồi chiêu.",
    tiers: [
      {
        pieceCount: 3,
        description: "(3 Món) +10% Hồi Chiêu, +200 MP Tối Đa.",
        bonusAtkPercent: 0,
        bonusHpPercent: 5,
        bonusDefPercent: 0,
        bonusCritPercent: 0,
        bonusCdReducePercent: 10,
      },
      {
        pieceCount: 5,
        description: "(5 Món) +15% Sát Thương Kỹ Năng & +15% Hồi Chiêu.",
        bonusAtkPercent: 15,
        bonusHpPercent: 10,
        bonusDefPercent: 0,
        bonusCritPercent: 0,
        bonusCdReducePercent: 15,
      },
      {
        pieceCount: 7,
        description: "(7 Món) +25% Hồi Chiêu & Tự Động Hồi 20 MP/Giây.",
        bonusAtkPercent: 20,
        bonusHpPercent: 15,
        bonusDefPercent: 10,
        bonusCritPercent: 0,
        bonusCdReducePercent: 25,
      },
    ],
  },
  {
    id: "set_hoa_son",
    setName: "Hoa Sơn Thần Kiếm Tông",
    icon: "🗡️",
    description: "Tuyệt đỉnh Kiếm Ý Hoa Sơn nâng cao né tránh vạn biến & uy lực thần kiếm.",
    tiers: [
      {
        pieceCount: 3,
        description: "(3 Món) +8% Né Tránh, +10% Sát Thương.",
        bonusAtkPercent: 10,
        bonusHpPercent: 0,
        bonusDefPercent: 0,
        bonusCritPercent: 5,
        bonusCdReducePercent: 0,
      },
      {
        pieceCount: 5,
        description: "(5 Món) +15% Né Tránh & +15% Sát Thương Chí Mạng.",
        bonusAtkPercent: 15,
        bonusHpPercent: 0,
        bonusDefPercent: 5,
        bonusCritPercent: 10,
        bonusCdReducePercent: 5,
      },
      {
        pieceCount: 7,
        description: "(7 Món) +25% Né Tránh, Bỏ Qua 20% Giáp Đối Phương.",
        bonusAtkPercent: 25,
        bonusHpPercent: 5,
        bonusDefPercent: 10,
        bonusCritPercent: 15,
        bonusCdReducePercent: 10,
      },
    ],
  },
  {
    id: "set_duong_mon",
    setName: "Đường Môn Vô Ảnh Ám Khí",
    icon: "🎯",
    description: "Bộ trang bị cơ quan Đường Môn Thục Trung, chuyên ám sát bạo kích, né tránh và xuyên giáp cực hạn.",
    tiers: [
      {
        pieceCount: 3,
        description: "(3 Món) +12% Sát Thương, +6% Chí Mạng.",
        bonusAtkPercent: 12,
        bonusHpPercent: 0,
        bonusDefPercent: 0,
        bonusCritPercent: 6,
        bonusCdReducePercent: 5,
      },
      {
        pieceCount: 5,
        description: "(5 Món) +20% Sát Thương, +12% Né Tránh & +10% Hồi Chiêu.",
        bonusAtkPercent: 20,
        bonusHpPercent: 0,
        bonusDefPercent: 5,
        bonusCritPercent: 12,
        bonusCdReducePercent: 10,
      },
      {
        pieceCount: 7,
        description: "(7 Món) +32% Sát Thương, +18% Chí Mạng & +18% Xuyên Giáp.",
        bonusAtkPercent: 32,
        bonusHpPercent: 5,
        bonusDefPercent: 10,
        bonusCritPercent: 18,
        bonusCdReducePercent: 15,
      },
    ],
  },
  {
    id: "set_con_lon",
    setName: "Côn Lôn Hỗn Nguyên Đạo Tôn",
    icon: "⚡",
    description: "Đạo bào trấn sơn Côn Lôn Phái điều ngự sấm sét và băng sương, rút ngắn thời gian hồi chiêu thần thông.",
    tiers: [
      {
        pieceCount: 3,
        description: "(3 Món) +10% Sát Thương, +12% Hồi Chiêu, +8% HP.",
        bonusAtkPercent: 10,
        bonusHpPercent: 8,
        bonusDefPercent: 5,
        bonusCritPercent: 0,
        bonusCdReducePercent: 12,
      },
      {
        pieceCount: 5,
        description: "(5 Món) +20% Sát Thương, +18% Hồi Chiêu & +10% Né Tránh.",
        bonusAtkPercent: 20,
        bonusHpPercent: 12,
        bonusDefPercent: 10,
        bonusCritPercent: 6,
        bonusCdReducePercent: 18,
      },
      {
        pieceCount: 7,
        description: "(7 Món) +30% Sát Thương, +25% Hồi Chiêu & +15% Phòng Thủ.",
        bonusAtkPercent: 30,
        bonusHpPercent: 18,
        bonusDefPercent: 15,
        bonusCritPercent: 12,
        bonusCdReducePercent: 25,
      },
    ],
  },
];

const SECT_MATCH_TOKENS: Record<string, string[]> = {
  set_thieu_lam: ["thiếu lâm", "thieu lam", "la hán", "kim cang"],
  set_cai_bang: ["cái bang", "cai bang", "đả cẩu", "giáng long"],
  set_nga_my: ["nga my", "nga mi", "dao trì", "thanh liên"],
  set_hoa_son: ["hoa sơn", "hoa son", "tử hà", "độc cô"],
  set_duong_mon: ["đường môn", "duong mon", "vô ảnh", "ám khí", "tiểu lý"],
  set_con_lon: ["côn lôn", "con lon", "hỗn nguyên", "cửu tiêu", "huyền minh"],
};

export class SetBonusManager {
  private static instance: SetBonusManager;

  private constructor() {}

  public static getInstance(): SetBonusManager {
    if (!SetBonusManager.instance) {
      SetBonusManager.instance = new SetBonusManager();
    }
    return SetBonusManager.instance;
  }

  public calculateActiveSetBonuses(equippedItems: (Item | null)[]): {
    activeDescriptions: string[];
    totalAtkPercent: number;
    totalHpPercent: number;
    totalDefPercent: number;
    totalCritPercent: number;
    totalCdReducePercent: number;
    totalDodgePercent: number;
    totalPenetrationPercent: number;
  } {
    // Count items matching each set (by setId, name pattern, or description)
    const setCounts: Record<string, number> = {};

    equippedItems.forEach((item) => {
      if (!item) return;
      const itemNameLower = (item.name || "").toLowerCase();
      const itemDescLower = (item.description || "").toLowerCase();
      const itemSetId = (item.setId || "").toLowerCase();

      EQUIPMENT_SETS.forEach((setDef) => {
        const keyToken = setDef.id.replace("set_", "").replace(/_/g, " ").toLowerCase();
        const setNameLower = setDef.setName.toLowerCase();
        const extraTokens = SECT_MATCH_TOKENS[setDef.id] || [];
        const tokenMatched =
          itemSetId === setDef.id.toLowerCase() ||
          itemNameLower.includes(keyToken) ||
          itemDescLower.includes(setNameLower) ||
          extraTokens.some((tok) => itemNameLower.includes(tok) || itemDescLower.includes(tok));

        if (tokenMatched) {
          setCounts[setDef.id] = (setCounts[setDef.id] || 0) + 1;
        }
      });
    });

    const activeDescriptions: string[] = [];
    let totalAtkPercent = 0;
    let totalHpPercent = 0;
    let totalDefPercent = 0;
    let totalCritPercent = 0;
    let totalCdReducePercent = 0;
    let totalDodgePercent = 0;
    let totalPenetrationPercent = 0;

    EQUIPMENT_SETS.forEach((setDef) => {
      const count = setCounts[setDef.id] || 0;
      setDef.tiers.forEach((tier) => {
        if (count >= tier.pieceCount) {
          activeDescriptions.push(`✨ [${setDef.setName}] ${tier.description}`);
          totalAtkPercent += tier.bonusAtkPercent;
          totalHpPercent += tier.bonusHpPercent;
          totalDefPercent += tier.bonusDefPercent;
          totalCritPercent += tier.bonusCritPercent;
          totalCdReducePercent += tier.bonusCdReducePercent;
          if (setDef.id === "set_hoa_son") {
            if (tier.pieceCount === 3) totalDodgePercent += 8;
            if (tier.pieceCount === 5) totalDodgePercent += 7;
            if (tier.pieceCount === 7) {
              totalDodgePercent += 10;
              totalPenetrationPercent += 20;
            }
          } else if (setDef.id === "set_duong_mon") {
            if (tier.pieceCount === 5) totalDodgePercent += 12;
            if (tier.pieceCount === 7) totalPenetrationPercent += 18;
          } else if (setDef.id === "set_con_lon") {
            if (tier.pieceCount === 5) totalDodgePercent += 10;
          }
        }
      });
    });

    return {
      activeDescriptions,
      totalAtkPercent,
      totalHpPercent,
      totalDefPercent,
      totalCritPercent,
      totalCdReducePercent,
      totalDodgePercent,
      totalPenetrationPercent,
    };
  }
}

export const setBonusManager = SetBonusManager.getInstance();

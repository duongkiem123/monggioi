/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, SectName } from "../types";
import { soundEffects } from "../utils/SoundEffects";
import { calculateUnifiedCombatPower } from "../utils/UnifiedCombatPower";

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  title: string;
  sect: SectName | "Tán Tu" | "Côn Lôn" | "Võ Đang";
  element: ElementType;
  level: number;
  realmName: string;
  combatPower: number;
  atk: number;
  def: number;
  hp: number;
  specialSkill: string;
  motto: string;
  isPlayer?: boolean;
  defeatedByPlayer?: boolean;
}

export interface SparResult {
  won: boolean;
  playerHpLeft: number;
  npcHpLeft: number;
  turns: number;
  combatLogs: string[];
  rewardGold: number;
  rewardExp: number;
  rewardSectContribution: number;
}

export const NPC_MASTERS_SEED: Omit<LeaderboardEntry, "isPlayer" | "defeatedByPlayer">[] = [
  {
    id: "npc_1",
    name: "Độc Cô Cầu Bại",
    avatar: "🗡️",
    title: "Kiếm Ma Đệ Nhất Vô Song",
    sect: "Hoa Sơn",
    element: ElementType.KIM,
    level: 80,
    realmName: "Đại Thừa Tầng 10 (Đỉnh Phong)",
    combatPower: 99999,
    atk: 18500,
    def: 12000,
    hp: 85000,
    specialSkill: "Độc Cô Cửu Kiếm - Phá Vạn Pháp",
    motto: "Tung hoành giang hồ ba mươi năm, giết hết cừu khấu, bại hết anh hùng, thiên hạ không ai địch nổi!"
  },
  {
    id: "npc_2",
    name: "Trương Tam Phong",
    avatar: "☯️",
    title: "Võ Lâm Bắc Đẩu Thái Đẩu",
    sect: "Võ Đang",
    element: ElementType.THO,
    level: 78,
    realmName: "Đại Thừa Tầng 8",
    combatPower: 94500,
    atk: 16800,
    def: 14500,
    hp: 92000,
    specialSkill: "Thái Cực Thần Công - Dĩ Nhu Thắng Cương",
    motto: "Đạo pháp tự nhiên, vô vi mà vô bất vi, âm dương tương tế vạn vật sinh."
  },
  {
    id: "npc_3",
    name: "Đạt Ma Tổ Sư",
    avatar: "🧘‍♂️",
    title: "Thiền Tông Sơ Tổ Thần Tăng",
    sect: "Thiếu Lâm",
    element: ElementType.KIM,
    level: 76,
    realmName: "Đại Thừa Tầng 6",
    combatPower: 91200,
    atk: 16200,
    def: 15000,
    hp: 95000,
    specialSkill: "Dịch Cân Tẩy Tủy Kinh - Bất Hoại Kim Thân",
    motto: "Nhất hoa khai ngũ diệp, kết quả tự nhiên thành."
  },
  {
    id: "npc_4",
    name: "Tiêu Phong",
    avatar: "🐉",
    title: "Cái Bang Bang Chủ - Thần Long Hàng Thế",
    sect: "Cái Bang",
    element: ElementType.HOA,
    level: 68,
    realmName: "Hợp Thể Tầng 8",
    combatPower: 78900,
    atk: 15200,
    def: 9800,
    hp: 72000,
    specialSkill: "Hàng Long Thập Bát Chưởng - Kháng Long Hữu Hối",
    motto: "Đại trượng phu sinh ở cõi trời đất, đỉnh thiên lập địa, thẹn với lòng chi!"
  },
  {
    id: "npc_5",
    name: "Đông Phương Bất Bại",
    avatar: "🪡",
    title: "Nhật Nguyệt Giáo Chủ - Tuyệt Thế Yêu Cơ",
    sect: "Tán Tu",
    element: ElementType.HOA,
    level: 65,
    realmName: "Hợp Thể Tầng 5",
    combatPower: 74200,
    atk: 15800,
    def: 8200,
    hp: 61000,
    specialSkill: "Quỳ Hoa Bảo Điển - Thiên Ngoại Phi Châm",
    motto: "Nhật nguyệt thần giáo, duy ngã độc tôn, thiên thu vạn tải, nhất thống giang hồ."
  },
  {
    id: "npc_6",
    name: "Vô Nhai Tử",
    avatar: "📜",
    title: "Tiêu Dao Chưởng Môn - Bách Nghệ Kỳ Tài",
    sect: "Tán Tu",
    element: ElementType.THUY,
    level: 58,
    realmName: "Luyện Hư Tầng 8",
    combatPower: 63500,
    atk: 12400,
    def: 9100,
    hp: 55000,
    specialSkill: "Bắc Minh Thần Công - Hấp Tinh Đoạt Khí",
    motto: "Cầm kỳ thi họa thông thiên địa, y bốc tinh tướng hiểu càn khôn."
  },
  {
    id: "npc_7",
    name: "Đường Lam Lão Mẫu",
    avatar: "🦂",
    title: "Đường Môn Thái Thượng Trưởng Lão",
    sect: "Đường Môn",
    element: ElementType.MOC,
    level: 54,
    realmName: "Luyện Hư Tầng 4",
    combatPower: 58200,
    atk: 13100,
    def: 7500,
    hp: 48000,
    specialSkill: "Bạo Vũ Lê Hoa Châm - Tuyệt Mệnh Cực Độc",
    motto: "Ám khí xuất thủ vô ảnh tung, độc châm nhập thể quỷ thần sầu."
  },
  {
    id: "npc_8",
    name: "Diệt Tuyệt Sư Thái",
    avatar: "⚔️",
    title: "Nga My Chưởng Môn - Ỷ Thiên Xuất Thế",
    sect: "Nga My",
    element: ElementType.THUY,
    level: 48,
    realmName: "Hóa Thần Tầng 8",
    combatPower: 49800,
    atk: 10800,
    def: 7900,
    hp: 43000,
    specialSkill: "Ỷ Thiên Kiếm Pháp - Trảm Ma Quyết",
    motto: "Chính tà bất lưỡng lập, ma đạo tặc tử gặp mặt tất trảm!"
  },
  {
    id: "npc_9",
    name: "Phong Thanh Dương",
    avatar: "🍃",
    title: "Hoa Sơn Thái Thượng Trưởng Lão",
    sect: "Hoa Sơn",
    element: ElementType.THO,
    level: 45,
    realmName: "Hóa Thần Tầng 5",
    combatPower: 46200,
    atk: 10400,
    def: 7100,
    hp: 39000,
    specialSkill: "Vô Chiêu Thắng Hữu Chiêu",
    motto: "Hành kiếm như hành vân lưu thủy, tùy tâm sở dục bất vượt củ."
  },
  {
    id: "npc_10",
    name: "Huyền Từ Phương Trượng",
    avatar: "📿",
    title: "Thiếu Lâm Đương Nhiệm Phương Trượng",
    sect: "Thiếu Lâm",
    element: ElementType.KIM,
    level: 42,
    realmName: "Hóa Thần Tầng 2",
    combatPower: 42000,
    atk: 8800,
    def: 8600,
    hp: 44000,
    specialSkill: "Đại Lực Kim Cang Chưởng",
    motto: "Từ bi vi hoài, phổ độ chúng sinh, kim cang nộ mục giáng phục yêu ma."
  },
  {
    id: "npc_11",
    name: "Hồng Thất Công",
    avatar: "🍗",
    title: "Cửu Chỉ Thần Cái - Giang Hồ Tiên Du",
    sect: "Cái Bang",
    element: ElementType.HOA,
    level: 38,
    realmName: "Nguyên Anh Tầng 8",
    combatPower: 36500,
    atk: 8500,
    def: 6200,
    hp: 34000,
    specialSkill: "Đả Cẩu Bổng Pháp - Thiên Hạ Vô Cẩu",
    motto: "Rượu ngon thịt béo ngao du thiên hạ, trượng nghĩa hành hiệp bất cầu báo đáp."
  },
  {
    id: "npc_12",
    name: "Lệnh Hồ Xung",
    avatar: "🍶",
    title: "Hoa Sơn Đại Đệ Tử - Tiêu Dao Lãng Tử",
    sect: "Hoa Sơn",
    element: ElementType.THO,
    level: 33,
    realmName: "Nguyên Anh Tầng 3",
    combatPower: 29800,
    atk: 7200,
    def: 4900,
    hp: 27000,
    specialSkill: "Độc Cô Kiếm Ý - Phá Kiếm Thức",
    motto: "Một bầu rượu nhạt một khúc cầm, cười ngạo giang hồ mặc thế nhân."
  },
  {
    id: "npc_13",
    name: "Chu Chỉ Nhược",
    avatar: "🌸",
    title: "Nga My Chân Truyền Đại Đệ Tử",
    sect: "Nga My",
    element: ElementType.THUY,
    level: 28,
    realmName: "Kim Đan Tầng 8",
    combatPower: 22400,
    atk: 5900,
    def: 4200,
    hp: 21000,
    specialSkill: "Cửu Âm Bạch Cốt Trảo",
    motto: "Hoa rơi hữu ý nước chảy vô tình, vấn thế gian tình thị hà vật?"
  },
  {
    id: "npc_14",
    name: "Đường Bất Nhiễm",
    avatar: "🎭",
    title: "Đường Môn Ngũ Độc Tinh Anh",
    sect: "Đường Môn",
    element: ElementType.MOC,
    level: 24,
    realmName: "Kim Đan Tầng 4",
    combatPower: 17800,
    atk: 5200,
    def: 3300,
    hp: 17000,
    specialSkill: "Mạn Thiên Hoa Vũ Xạ Ngũ Độc",
    motto: "Không thấy người đến, chỉ thấy châm bay; một giọt độc nhập, vạn kiếp bất phục."
  },
  {
    id: "npc_15",
    name: "Hư Trúc Tử",
    avatar: "✨",
    title: "Thiếu Lâm La Hán Đường Thủ Tọa",
    sect: "Thiếu Lâm",
    element: ElementType.KIM,
    level: 20,
    realmName: "Trúc Cơ Tầng 10 (Viên Mãn)",
    combatPower: 13900,
    atk: 3900,
    def: 3600,
    hp: 15500,
    specialSkill: "La Hán Phục Hổ Quyền",
    motto: "Thân như bồ đề thụ, tâm như minh kính đài, thời thời cần phất thức."
  },
  {
    id: "npc_16",
    name: "Lâm Bình Chi",
    avatar: "🗡️",
    title: "Hoa Sơn Kiếm Tông Tinh Anh",
    sect: "Hoa Sơn",
    element: ElementType.THO,
    level: 16,
    realmName: "Trúc Cơ Tầng 6",
    combatPower: 9800,
    atk: 3100,
    def: 2100,
    hp: 11000,
    specialSkill: "Tịch Tà Tốc Kiếm",
    motto: "Huyết hải thâm thù khắc tận cốt tủy, không trừ cừu nhân thề không làm người!"
  },
  {
    id: "npc_17",
    name: "Đường Thiếu Vũ",
    avatar: "🎯",
    title: "Đường Môn Ám Khí Thiên Tài",
    sect: "Đường Môn",
    element: ElementType.MOC,
    level: 12,
    realmName: "Trúc Cơ Tầng 2",
    combatPower: 6800,
    atk: 2400,
    def: 1600,
    hp: 8200,
    specialSkill: "Truy Hồn Đoạt Mệnh Phi Tiêu",
    motto: "Khoảng cách mười trượng, sinh tử do ta định đoạt!"
  },
  {
    id: "npc_18",
    name: "Tĩnh Huyền Sư Muội",
    avatar: "🕊️",
    title: "Nga My Kiếm Pháp Tân Tú",
    sect: "Nga My",
    element: ElementType.THUY,
    level: 9,
    realmName: "Luyện Khí Tầng 9",
    combatPower: 4500,
    atk: 1650,
    def: 1200,
    hp: 5800,
    specialSkill: "Thanh Phong Tố Tâm Kiếm",
    motto: "Tâm tĩnh như chỉ thủy, kiếm xuất tựa hàn sương."
  },
  {
    id: "npc_19",
    name: "Hàn Lập",
    avatar: "🌿",
    title: "Thất Huyền Môn Sơ Nhập Đệ Tử",
    sect: "Tán Tu",
    element: ElementType.MOC,
    level: 7,
    realmName: "Luyện Khí Tầng 7",
    combatPower: 3200,
    atk: 1200,
    def: 950,
    hp: 4200,
    specialSkill: "Thanh Nguyên Kiếm Quyết & La Yên Bộ",
    motto: "Cẩn thận bảo vệ tính mạng, giết người đoạt bảo, vững vàng mà tiến."
  },
  {
    id: "npc_20",
    name: "Ngô Lục Phá",
    avatar: "🏮",
    title: "Cái Bang Đại Lực Trưởng Lão Đệ Tử",
    sect: "Cái Bang",
    element: ElementType.HOA,
    level: 6,
    realmName: "Luyện Khí Tầng 6",
    combatPower: 2600,
    atk: 1050,
    def: 820,
    hp: 3600,
    specialSkill: "Cuồng Phong Bổng Pháp",
    motto: "Một gậy quét tan yêu ma quỷ quái, bốn bể giai huynh đệ!"
  },
  {
    id: "npc_21",
    name: "Giác Viễn Tiểu Tăng",
    avatar: "🥣",
    title: "Thiếu Lâm Tàng Kinh Các Thủ Đồng",
    sect: "Thiếu Lâm",
    element: ElementType.KIM,
    level: 4,
    realmName: "Luyện Khí Tầng 4",
    combatPower: 1750,
    atk: 720,
    def: 680,
    hp: 2800,
    specialSkill: "La Hán Trường Quyền Cơ Bản",
    motto: "Quét chùa tụng kinh là tu hành, luyện quyền thủ hộ là đại đạo."
  },
  {
    id: "npc_22",
    name: "Lục Vô Song",
    avatar: "🪶",
    title: "Cổ Mộ Phái Ngoại Môn Đệ Tử",
    sect: "Tán Tu",
    element: ElementType.THUY,
    level: 3,
    realmName: "Luyện Khí Tầng 3",
    combatPower: 1200,
    atk: 520,
    def: 410,
    hp: 2100,
    specialSkill: "Ngọc Nữ Kiếm Pháp Sơ Giai",
    motto: "Gió thổi mây trôi, hồng trần như mộng ảo."
  },
  {
    id: "npc_23",
    name: "Trần Đạo Sinh",
    avatar: "🌱",
    title: "Hoa Sơn Tạp Dịch Đệ Tử",
    sect: "Hoa Sơn",
    element: ElementType.THO,
    level: 2,
    realmName: "Luyện Khí Tầng 2",
    combatPower: 780,
    atk: 340,
    def: 280,
    hp: 1400,
    specialSkill: "Hoa Sơn Cơ Sở Khí Công",
    motto: "Từng bước leo đỉnh Hoa Sơn, khổ luyện mài giũa thành tài."
  },
  {
    id: "npc_24",
    name: "Tiểu Thạch Đầu",
    avatar: "🧒",
    title: "Phàm Trần Sơ Nhập Đạo",
    sect: "Tán Tu",
    element: ElementType.THO,
    level: 1,
    realmName: "Luyện Khí Tầng 1",
    combatPower: 350,
    atk: 150,
    def: 120,
    hp: 800,
    specialSkill: "Căn Bản Khí Lực",
    motto: "Ta muốn trở thành tiên nhân bay lượn trên chín tầng mây!"
  },
  {
    id: "npc_25",
    name: "A Ngưu",
    avatar: "🧑‍🌾",
    title: "Phàm Nhân Rèn Luyện Gân Cốt",
    sect: "Tán Tu",
    element: ElementType.THO,
    level: 0,
    realmName: "Luyện Thể Kỳ (Phàm Nhân)",
    combatPower: 120,
    atk: 50,
    def: 40,
    hp: 400,
    specialSkill: "Quyền Cước Phàm Tục",
    motto: "Ăn no mặc ấm, rèn thân khỏe mạnh rồi tìm cơ duyên tu tiên."
  }
];

const LEADERBOARD_SAVE_KEY = "tutien_leaderboard_data_v1";

export interface LeaderboardStorageData {
  lastClaimDate: string;
  defeatedNpcIds: string[];
  totalDuelsWon: number;
  totalDuelsFought: number;
}

class LeaderboardManager {
  private defeatedNpcIds: Set<string> = new Set();
  private lastClaimDate: string = "";
  private totalDuelsWon: number = 0;
  private totalDuelsFought: number = 0;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem(LEADERBOARD_SAVE_KEY);
      if (raw) {
        const parsed: LeaderboardStorageData = JSON.parse(raw);
        this.defeatedNpcIds = new Set(parsed.defeatedNpcIds || []);
        this.lastClaimDate = parsed.lastClaimDate || "";
        this.totalDuelsWon = parsed.totalDuelsWon || 0;
        this.totalDuelsFought = parsed.totalDuelsFought || 0;
      }
    } catch {
      // ignore
    }
  }

  private saveToStorage() {
    try {
      const data: LeaderboardStorageData = {
        lastClaimDate: this.lastClaimDate,
        defeatedNpcIds: Array.from(this.defeatedNpcIds),
        totalDuelsWon: this.totalDuelsWon,
        totalDuelsFought: this.totalDuelsFought,
      };
      localStorage.setItem(LEADERBOARD_SAVE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }

  /**
   * Generates the combined leaderboard with NPCs and the player dynamically ranked
   */
  public getFullLeaderboard(
    playerName: string,
    playerLevel: number,
    playerSect: SectName | "Tán Tu" | "Côn Lôn" | "Võ Đang" | string | undefined | null,
    playerElement: ElementType,
    playerAtk: number,
    playerDef: number,
    playerHp: number,
    playerRealm: string,
    playerTitle?: string,
    providedCombatPower?: number
  ): { list: LeaderboardEntry[]; playerRank: number; playerEntry: LeaderboardEntry } {
    const playerCombatPower = providedCombatPower !== undefined && providedCombatPower > 0
      ? providedCombatPower
      : Math.round(playerAtk * 3.5 + playerDef * 2.8 + playerHp * 0.5 + playerLevel * 150);

    const playerEntry: LeaderboardEntry = {
      id: "player_self",
      name: playerName || "Đạo Hữu",
      avatar: "👑",
      title: playerTitle || "Truyền Thừa Thiên Kiêu",
      sect: (playerSect as any) || "Tán Tu",
      element: playerElement || ElementType.KIM,
      level: playerLevel,
      realmName: playerRealm,
      combatPower: playerCombatPower,
      atk: playerAtk,
      def: playerDef,
      hp: playerHp,
      specialSkill: "Ngũ Hành Thần Thông Tuyệt Kỹ",
      motto: "Đạo tâm kiên định, ngạo thị quần hùng, nghịch thiên phi thăng!",
      isPlayer: true,
    };

    const npcEntries: LeaderboardEntry[] = NPC_MASTERS_SEED.map((npc) => ({
      ...npc,
      defeatedByPlayer: this.defeatedNpcIds.has(npc.id),
    }));

    // Combine and sort by Combat Power (with Level as tie-breaker)
    const combined = [...npcEntries, playerEntry].sort((a, b) => {
      if (b.combatPower !== a.combatPower) {
        return b.combatPower - a.combatPower;
      }
      return b.level - a.level;
    });

    const playerRank = combined.findIndex((e) => e.isPlayer) + 1;

    return {
      list: combined,
      playerRank,
      playerEntry,
    };
  }

  /**
   * Simulates a sparring duel between Player and NPC
   */
  public executeSparringDuel(
    playerStats: {
      name: string;
      level: number;
      atk: number;
      def: number;
      hp: number;
      element: ElementType;
    },
    targetNpc: LeaderboardEntry
  ): SparResult {
    this.totalDuelsFought++;
    const logs: string[] = [];

    let pCurrentHp = playerStats.hp;
    let npcCurrentHp = targetNpc.hp;

    logs.push(`⚔️ ${playerStats.name} [Cấp ${playerStats.level}] bước lên lôi đài khiêu chiến ${targetNpc.name} (${targetNpc.title})!`);
    logs.push(`📜 Châm ngôn của ${targetNpc.name}: "${targetNpc.motto}"`);

    let turns = 0;
    const maxTurns = 15;

    while (pCurrentHp > 0 && npcCurrentHp > 0 && turns < maxTurns) {
      turns++;

      // Player Turn
      const isPlayerCrit = Math.random() < 0.25;
      const critMultiplier = isPlayerCrit ? 1.8 : 1.0;
      const rawPlayerDmg = Math.max(20, playerStats.atk * 1.15 - targetNpc.def * 0.45);
      const variance = 0.9 + Math.random() * 0.2;
      const pDmg = Math.round(rawPlayerDmg * critMultiplier * variance);

      npcCurrentHp = Math.max(0, npcCurrentHp - pDmg);
      if (isPlayerCrit) {
        logs.push(`⚡ [Hiệp ${turns}] ${playerStats.name} bạo phát Thần Thông BẠO KÍCH, chém ra ${pDmg} sát thương uy lực sấm sét! (Máu ${targetNpc.name}: ${npcCurrentHp}/${targetNpc.hp})`);
      } else {
        logs.push(`⚔️ [Hiệp ${turns}] ${playerStats.name} xuất chiêu tấn công gây ${pDmg} sát thương. (Máu ${targetNpc.name}: ${npcCurrentHp}/${targetNpc.hp})`);
      }

      if (npcCurrentHp <= 0) break;

      // NPC Turn
      const isNpcCrit = Math.random() < 0.2;
      const npcMultiplier = isNpcCrit ? 1.6 : 1.0;
      const rawNpcDmg = Math.max(15, targetNpc.atk * 1.1 - playerStats.def * 0.45);
      const npcDmg = Math.round(rawNpcDmg * npcMultiplier * (0.85 + Math.random() * 0.25));

      pCurrentHp = Math.max(0, pCurrentHp - npcDmg);
      if (isNpcCrit) {
        logs.push(`💥 [Hiệp ${turns}] ${targetNpc.name} tung tuyệt kỹ "${targetNpc.specialSkill}" ĐÒN NẶNG gây ${npcDmg} sát thương! (Máu của bạn: ${pCurrentHp}/${playerStats.hp})`);
      } else {
        logs.push(`🛡️ [Hiệp ${turns}] ${targetNpc.name} phản kích gây ${npcDmg} sát thương. (Máu của bạn: ${pCurrentHp}/${playerStats.hp})`);
      }
    }

    const won = npcCurrentHp <= 0;

    if (won) {
      this.defeatedNpcIds.add(targetNpc.id);
      this.totalDuelsWon++;
      this.saveToStorage();
      logs.push(`🏆 CHIẾN THẮNG VANG DỘI! ${playerStats.name} đã đánh bại ${targetNpc.name} một cách thuyết phục!`);
      soundEffects.playLevelUp();
    } else {
      logs.push(`💀 THẤT BẠI! ${targetNpc.name} công lực quá cao thâm, đạo hữu bị đẩy lùi khỏi lôi đài.`);
      soundEffects.playDefeat();
    }

    // Calculate Rewards based on target power & result
    const rewardGold = won ? Math.max(100, Math.round(targetNpc.level * 80 + 150)) : 20;
    const rewardExp = won ? Math.max(50, Math.round(targetNpc.level * 40 + 80)) : 10;
    const rewardSectContribution = won ? Math.max(10, Math.round(targetNpc.level * 5 + 15)) : 2;

    return {
      won,
      playerHpLeft: pCurrentHp,
      npcHpLeft: npcCurrentHp,
      turns,
      combatLogs: logs,
      rewardGold,
      rewardExp,
      rewardSectContribution,
    };
  }

  /**
   * Check if daily rank reward can be claimed today
   */
  public canClaimDailyReward(): boolean {
    const today = new Date().toISOString().split("T")[0];
    return this.lastClaimDate !== today;
  }

  /**
   * Claim daily rank reward based on rank position
   */
  public claimDailyReward(playerRank: number): { gold: number; stones: number; breakthroughPills: number } | null {
    if (!this.canClaimDailyReward()) return null;

    const today = new Date().toISOString().split("T")[0];
    this.lastClaimDate = today;
    this.saveToStorage();

    let gold = 500;
    let stones = 5;
    let breakthroughPills = 0;

    if (playerRank === 1) {
      gold = 10000;
      stones = 50;
      breakthroughPills = 5;
    } else if (playerRank <= 3) {
      gold = 5000;
      stones = 30;
      breakthroughPills = 3;
    } else if (playerRank <= 10) {
      gold = 2500;
      stones = 20;
      breakthroughPills = 2;
    } else if (playerRank <= 20) {
      gold = 1500;
      stones = 12;
      breakthroughPills = 1;
    } else {
      gold = 800;
      stones = 6;
      breakthroughPills = 0;
    }

    return { gold, stones, breakthroughPills };
  }

  public getStats() {
    return {
      defeatedCount: this.defeatedNpcIds.size,
      totalDuelsWon: this.totalDuelsWon,
      totalDuelsFought: this.totalDuelsFought,
      canClaimToday: this.canClaimDailyReward(),
    };
  }
}

export const leaderboardManager = new LeaderboardManager();

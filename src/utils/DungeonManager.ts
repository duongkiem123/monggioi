/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, EquipmentSlotType, Item, Rarity } from "../types";

export interface DungeonInfo {
  id: string;
  name: string;
  regionId: string;
  worldX: number; // Position on World Map (0-2000)
  worldY: number; // Position on World Map (0-2000)
  levelReq: number;
  description: string;
  isCleared: boolean;
  bossName: string;
  bossHp: number;
  rewardSkillName: string;
  rewardEquipName: string;
  dayCreated: number;
}

class DungeonManagerImpl {
  private currentDungeons: DungeonInfo[] = [];
  private lastGeneratedDay: number = -1;

  getDungeonsForDay(gameDay: number): DungeonInfo[] {
    if (this.lastGeneratedDay !== gameDay || this.currentDungeons.length === 0) {
      this.generateDailyDungeons(gameDay);
      this.lastGeneratedDay = gameDay;
    }
    return this.currentDungeons;
  }

  private generateDailyDungeons(gameDay: number) {
    const dungeonTemplates = [
      {
        name: "Hang Động Vạn Hồn",
        regionId: "TRUNG_NGUYEN",
        levelReq: 1,
        bossName: "Trượng Lao Âm Ma",
        bossHp: 180,
        rewardSkillName: "Bí Kíp: Vạn Hồn Phệ Tâm",
        rewardEquipName: "U Hồn Linh Giới",
        x: 450,
        y: 600,
      },
      {
        name: "Bí Cảnh Thủy Long Động",
        regionId: "GIANG_NAM",
        levelReq: 2,
        bossName: "Thủy Long Thượng Cổ",
        bossHp: 280,
        rewardSkillName: "Bí Kíp: Thủy Long Băng Trận",
        rewardEquipName: "Băng Long Giáp",
        x: 1200,
        y: 850,
      },
      {
        name: "Thượng Cổ U Cốc",
        regionId: "TAY_VUC",
        levelReq: 3,
        bossName: "Tây Vực Sa Trùng",
        bossHp: 380,
        rewardSkillName: "Bí Kíp: Sa Mạc Cuồng Bão",
        rewardEquipName: "Huyền Thoại Sa Kiếm",
        x: 1600,
        y: 350,
      },
      {
        name: "Bí Cảnh Thiên Kiếp Lôi Vực",
        regionId: "THIEN_NGOAI",
        levelReq: 10,
        bossName: "Thiên Kiếp Chi Linh",
        bossHp: 1200,
        rewardSkillName: "Bí Kíp: Cửu Thiên Thần Lôi Quyết",
        rewardEquipName: "Cửu Tiêu Lôi Thần Khải",
        x: 1000,
        y: 250,
      },
      {
        name: "Bí Cảnh Cửu Tiêu Lôi Ngục",
        regionId: "THIEN_NGOAI",
        levelReq: 12,
        bossName: "Cửu Tiêu Lôi Đế",
        bossHp: 1950,
        rewardSkillName: "Bí Kíp: Cửu Tiêu Lôi Phạt",
        rewardEquipName: "Cửu Tiêu Lôi Đế Ấn",
        x: 1050,
        y: 200,
      },
    ];

    // Generate daily dungeons
    this.currentDungeons = dungeonTemplates.map((tpl, idx) => ({
      id: `dungeon_day_${gameDay}_${idx}`,
      name: tpl.name,
      regionId: tpl.regionId,
      worldX: tpl.x + (gameDay * 37) % 80, // slight position offset each day
      worldY: tpl.y + (gameDay * 23) % 80,
      levelReq: tpl.levelReq,
      description: tpl.levelReq >= 12
        ? `⚡ Boss Lôi Kiếp Thứ Hai [${tpl.bossName}]! Cơ chế Năng Lượng Lôi Kiếp & Rơi Linh Hạch Lôi để nâng cấp kỹ năng chủ động!`
        : tpl.levelReq === 10
        ? `⚡ Cảnh Giới Lôi Kiếp Giáng Thế! Chứa Boss Tối Thượng [${tpl.bossName}] dùng Lôi Điện Diện Rộng!`
        : `Bí cảnh thần bí vừa xuất hiện hôm nay! Chứa Boss ${tpl.bossName} & Rương Bí Kíp Võ Học.`,
      isCleared: false,
      bossName: tpl.bossName,
      bossHp: tpl.bossHp,
      rewardSkillName: tpl.rewardSkillName,
      rewardEquipName: tpl.rewardEquipName,
      dayCreated: gameDay,
    }));
  }

  markCleared(dungeonId: string) {
    const dungeon = this.currentDungeons.find((d) => d.id === dungeonId);
    if (dungeon) {
      dungeon.isCleared = true;
    }
  }
}

export const dungeonManager = new DungeonManagerImpl();

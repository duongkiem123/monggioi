/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType, SectName } from "../types";
import { getRealmInfo } from "../utils/gameData";
import { formatTitleWithRealm } from "../utils/titleUtils";

export interface ArenaOpponentSnapshot {
  id: string;
  name: string;
  avatar: string;
  title: string;
  sect: SectName | "Tán Tu" | "Côn Lôn" | "Võ Đang" | "Thiên Kiếm Môn" | "Vạn Độc Môn";
  element: ElementType;
  level: number;
  realmName: string;
  combatPower: number;
  atk: number;
  def: number;
  hp: number;
  maxHp: number;
  signatureSkill: string;
  motto: string;
  difficulty: "EASY" | "NORMAL" | "HARD" | "NIGHTMARE";
  ratingReward: number;
  goldReward: number;
  stonesReward: number;
  expReward: number;
}

export interface ArenaDailyChest {
  id: string;
  winsRequired: number;
  name: string;
  gold: number;
  stones: number;
  breakthroughPills: number;
  arenaPoints: number;
  claimed: boolean;
}

export interface ArenaState {
  dailyTickets: number; // Max 5
  maxTickets: number;
  lastTicketResetTime: number;
  arenaPoints: number;
  tierName: string;
  tierBadge: string;
  totalWins: number;
  totalLosses: number;
  currentStreak: number;
  highestStreak: number;
  dailyWins: number;
  claimedChestIds: string[];
}

export interface ArenaBattleLog {
  turn: number;
  attacker: string;
  defender: string;
  action: string;
  damage: number;
  isCrit: boolean;
  isCounterElement: boolean;
  attackerHpLeft: number;
  defenderHpLeft: number;
}

export interface ArenaBattleResult {
  won: boolean;
  turns: number;
  logs: ArenaBattleLog[];
  playerHpPercent: number;
  opponentHpPercent: number;
  pointsEarned: number;
  goldEarned: number;
  stonesEarned: number;
  expEarned: number;
}

const STORAGE_KEY_ARENA = "tutien_arena_save_v1";

const OPPONENT_NAMES_POOL = [
  { name: "Cơ Hóa Long", avatar: "🐉", sect: "Hoa Sơn", element: ElementType.KIM, skill: "Thiên Cang Thần Kiếm", motto: "Một kiếm đoạn càn khôn, vạn dặm không cản nổi!" },
  { name: "Tô Thanh Trúc", avatar: "🎋", sect: "Nga Mi", element: ElementType.MOC, skill: "Ất Mộc Trường Sinh Quyết", motto: "Cỏ cây kinh mạch, vạn vật đều là linh khí." },
  { name: "Lãnh Nguyệt Thiềm", avatar: "🌙", sect: "Thiên Kiếm Môn", element: ElementType.THUY, skill: "Hàn Băng Thần Chưởng", motto: "Nguyệt chiếu hàn giang, tâm như mặt nước hồ thu." },
  { name: "Viêm Cuồng Đồ", avatar: "🔥", sect: "Cái Bang", element: ElementType.HOA, skill: "Cửu Dương Chân Hỏa", motto: "Rượu ngon một bầu, ngọn lửa thiêu đốt tam giới!" },
  { name: "Thạch Bất Phá", avatar: "⛰️", sect: "Thiếu Lâm", element: ElementType.THO, skill: "Kim Cương Bất Hoại Thể", motto: "Tọa thiền trăm năm, thân như bàn thạch vững chãi." },
  { name: "Diệp Vô Nhai", avatar: "⚡", sect: "Võ Đang", element: ElementType.KIM, skill: "Cửu Tiêu Lôi Phạt", motto: "Kiếm quang phá không, trảm trừ tà ma ngoại đạo." },
  { name: "Bạch Ngọc Thiền", avatar: "🪷", sect: "Côn Lôn", element: ElementType.THUY, skill: "Huyền Thủy Chân Kinh", motto: "Băng tâm ngọc khiết, thấu triệt thiên cơ vạn pháp." },
  { name: "Mộ Dung Bất Bại", avatar: "🦅", sect: "Tán Tu", element: ElementType.HOA, skill: "Đẩu Chuyển Tinh Di", motto: "Gậy ông đập lưng ông, lấy độc trị độc." },
  { name: "Hắc Huyết Lão Quái", avatar: "💀", sect: "Vạn Độc Môn", element: ElementType.MOC, skill: "Hóa Cốt Phệ Hồn Huyết", motto: "Thiên hạ to lớn, ai thoát khỏi một giọt kịch độc của ta?" },
];

export class ArenaManager {
  private state: ArenaState;

  constructor() {
    this.state = this.loadState();
    this.checkDailyReset();
  }

  private loadState(): ArenaState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ARENA);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          dailyTickets: parsed.dailyTickets ?? 5,
          maxTickets: 5,
          lastTicketResetTime: parsed.lastTicketResetTime ?? Date.now(),
          arenaPoints: parsed.arenaPoints ?? 100,
          tierName: this.calculateTier(parsed.arenaPoints ?? 100).name,
          tierBadge: this.calculateTier(parsed.arenaPoints ?? 100).badge,
          totalWins: parsed.totalWins ?? 0,
          totalLosses: parsed.totalLosses ?? 0,
          currentStreak: parsed.currentStreak ?? 0,
          highestStreak: parsed.highestStreak ?? 0,
          dailyWins: parsed.dailyWins ?? 0,
          claimedChestIds: parsed.claimedChestIds ?? []
        };
      }
    } catch {
      // Fallback
    }

    return {
      dailyTickets: 5,
      maxTickets: 5,
      lastTicketResetTime: Date.now(),
      arenaPoints: 100,
      tierName: "Tân Binh Đấu Đài",
      tierBadge: "🥉 Đồng",
      totalWins: 0,
      totalLosses: 0,
      currentStreak: 0,
      highestStreak: 0,
      dailyWins: 0,
      claimedChestIds: []
    };
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEY_ARENA, JSON.stringify(this.state));
    } catch {
      // Ignore
    }
  }

  public checkDailyReset() {
    const now = Date.now();
    const last = new Date(this.state.lastTicketResetTime);
    const curr = new Date(now);

    const isNewDay =
      last.getDate() !== curr.getDate() ||
      last.getMonth() !== curr.getMonth() ||
      last.getFullYear() !== curr.getFullYear() ||
      now - this.state.lastTicketResetTime >= 20 * 60 * 60 * 1000;

    if (isNewDay) {
      this.state.dailyTickets = this.state.maxTickets;
      this.state.dailyWins = 0;
      this.state.claimedChestIds = [];
      this.state.lastTicketResetTime = now;
      this.saveState();
    }
  }

  public getState(): ArenaState {
    this.checkDailyReset();
    return { ...this.state };
  }

  public calculateTier(points: number): { name: string; badge: string; color: string } {
    if (points >= 3000) return { name: "Vô Thượng Tông Sư", badge: "👑 Chí Tôn", color: "text-amber-300" };
    if (points >= 2000) return { name: "Bất Bại Chiến Thần", badge: "💎 Kim Cương", color: "text-cyan-300" };
    if (points >= 1200) return { name: "Đại Sư Lôi Đài", badge: "✨ Bạch Kim", color: "text-purple-300" };
    if (points >= 600) return { name: "Cao Thủ Phong Vân", badge: "🥇 Vàng", color: "text-yellow-400" };
    if (points >= 300) return { name: "Kiêu Dũng Tinh Anh", badge: "🥈 Bạc", color: "text-slate-300" };
    return { name: "Tân Binh Lôi Đài", badge: "🥉 Đồng", color: "text-amber-600" };
  }

  public getDailyChests(): ArenaDailyChest[] {
    this.checkDailyReset();
    return [
      {
        id: "chest_1",
        winsRequired: 1,
        name: "Rương Sơ Khởi Chiến",
        gold: 400,
        stones: 5,
        breakthroughPills: 0,
        arenaPoints: 20,
        claimed: this.state.claimedChestIds.includes("chest_1")
      },
      {
        id: "chest_3",
        winsRequired: 3,
        name: "Rương Tinh Anh Lôi Đài",
        gold: 1000,
        stones: 12,
        breakthroughPills: 1,
        arenaPoints: 50,
        claimed: this.state.claimedChestIds.includes("chest_3")
      },
      {
        id: "chest_5",
        winsRequired: 5,
        name: "Rương Quán Quân Tuyệt Đỉnh",
        gold: 2500,
        stones: 25,
        breakthroughPills: 2,
        arenaPoints: 100,
        claimed: this.state.claimedChestIds.includes("chest_5")
      }
    ];
  }

  public claimChest(chestId: string): { success: boolean; message: string; chest?: ArenaDailyChest } {
    this.checkDailyReset();
    const chests = this.getDailyChests();
    const target = chests.find((c) => c.id === chestId);
    if (!target) return { success: false, message: "Không tìm thấy rương thưởng!" };
    if (target.claimed) return { success: false, message: "Đạo hữu đã mở rương thưởng này hôm nay rồi!" };
    if (this.state.dailyWins < target.winsRequired) {
      return {
        success: false,
        message: `Đạo hữu cần thêm ${target.winsRequired - this.state.dailyWins} trận thắng nữa để mở khóa rương này!`
      };
    }

    this.state.claimedChestIds.push(chestId);
    this.state.arenaPoints += target.arenaPoints;
    const tier = this.calculateTier(this.state.arenaPoints);
    this.state.tierName = tier.name;
    this.state.tierBadge = tier.badge;
    this.saveState();

    return {
      success: true,
      message: `🎉 Đã mở [${target.name}]: +${target.gold} Vàng, +${target.stones} Đá Cường Hóa, +${target.breakthroughPills} Phá Cảnh Đan, +${target.arenaPoints} Điểm Đấu Trường!`,
      chest: target
    };
  }

  /**
   * Generates dynamic opponent snapshots scaled around player's power
   */
  public generateDailyOpponents(playerLevel: number, playerPower: number): ArenaOpponentSnapshot[] {
    const seedLevel = Math.max(1, playerLevel);
    
    // 4 snapshots with escalating difficulties
    const configs: Array<{
      diff: "EASY" | "NORMAL" | "HARD" | "NIGHTMARE";
      lvlOffset: number;
      statMultiplier: number;
      ptsReward: number;
      goldReward: number;
      stonesReward: number;
      expReward: number;
    }> = [
      { diff: "EASY", lvlOffset: -1, statMultiplier: 0.85, ptsReward: 20, goldReward: 250, stonesReward: 3, expReward: 80 },
      { diff: "NORMAL", lvlOffset: 0, statMultiplier: 1.0, ptsReward: 35, goldReward: 450, stonesReward: 6, expReward: 160 },
      { diff: "HARD", lvlOffset: 2, statMultiplier: 1.25, ptsReward: 55, goldReward: 850, stonesReward: 10, expReward: 300 },
      { diff: "NIGHTMARE", lvlOffset: 5, statMultiplier: 1.55, ptsReward: 85, goldReward: 1500, stonesReward: 18, expReward: 600 },
    ];

    return configs.map((cfg, index) => {
      const oppLevel = Math.max(1, seedLevel + cfg.lvlOffset);
      const realmInfo = getRealmInfo(oppLevel);
      const nameObj = OPPONENT_NAMES_POOL[(seedLevel + index * 2) % OPPONENT_NAMES_POOL.length];
      
      const oppHp = Math.round((120 + oppLevel * 45) * cfg.statMultiplier * 1.5);
      const oppAtk = Math.round((25 + oppLevel * 10) * cfg.statMultiplier);
      const oppDef = Math.round((12 + oppLevel * 6) * cfg.statMultiplier);
      const oppPower = Math.round(oppAtk * 2.5 + oppDef * 2 + oppHp * 0.4);

      return {
        id: `arena_opp_${index}_${oppLevel}`,
        name: nameObj.name,
        avatar: nameObj.avatar,
        title: formatTitleWithRealm("Đấu Đài Thiên Kiêu", oppLevel),
        sect: nameObj.sect as any,
        element: nameObj.element,
        level: oppLevel,
        realmName: realmInfo.fullName,
        combatPower: oppPower,
        atk: oppAtk,
        def: oppDef,
        hp: oppHp,
        maxHp: oppHp,
        signatureSkill: nameObj.skill,
        motto: nameObj.motto,
        difficulty: cfg.diff,
        ratingReward: cfg.ptsReward,
        goldReward: cfg.goldReward,
        stonesReward: cfg.stonesReward,
        expReward: cfg.expReward
      };
    });
  }

  /**
   * Executes an Arena Battle between player stats and opponent snapshot
   */
  public executeArenaDuel(
    player: {
      name: string;
      level: number;
      atk: number;
      def: number;
      hp: number;
      element: ElementType;
    },
    opponent: ArenaOpponentSnapshot
  ): ArenaBattleResult {
    this.checkDailyReset();
    if (this.state.dailyTickets > 0) {
      this.state.dailyTickets -= 1;
    }

    let pCurrentHp = player.hp;
    let oppCurrentHp = opponent.hp;
    const logs: ArenaBattleLog[] = [];
    const maxTurns = 20;
    let turn = 1;

    // Check elemental counter: Kim > Mộc > Thổ > Thủy > Hỏa > Kim
    const checkCounter = (att: ElementType, def: ElementType): boolean => {
      if (att === ElementType.KIM && def === ElementType.MOC) return true;
      if (att === ElementType.MOC && def === ElementType.THO) return true;
      if (att === ElementType.THO && def === ElementType.THUY) return true;
      if (att === ElementType.THUY && def === ElementType.HOA) return true;
      if (att === ElementType.HOA && def === ElementType.KIM) return true;
      return false;
    };

    const playerCountersOpponent = checkCounter(player.element, opponent.element);
    const opponentCountersPlayer = checkCounter(opponent.element, player.element);

    while (pCurrentHp > 0 && oppCurrentHp > 0 && turn <= maxTurns) {
      // 1. Player turn
      const isPlayerCrit = Math.random() < 0.22;
      let playerDamage = Math.max(15, player.atk * (isPlayerCrit ? 1.7 : 1.0) - opponent.def * 0.45);
      if (playerCountersOpponent) {
        playerDamage *= 1.25; // +25% elemental counter bonus
      }
      playerDamage = Math.round(playerDamage * (0.9 + Math.random() * 0.2));
      oppCurrentHp = Math.max(0, oppCurrentHp - playerDamage);

      logs.push({
        turn,
        attacker: player.name,
        defender: opponent.name,
        action: isPlayerCrit
          ? `⚡ BẠO KÍCH TUYỆT KỸ! Vung thần kiếm chém rách hộ thể, gây ${playerDamage} sát thương!`
          : `Thi triển chân nguyên ngũ hành, gây ${playerDamage} sát thương!`,
        damage: playerDamage,
        isCrit: isPlayerCrit,
        isCounterElement: playerCountersOpponent,
        attackerHpLeft: pCurrentHp,
        defenderHpLeft: oppCurrentHp
      });

      if (oppCurrentHp <= 0) break;

      // 2. Opponent turn
      const isOppCrit = Math.random() < 0.18;
      let oppDamage = Math.max(12, opponent.atk * (isOppCrit ? 1.6 : 1.0) - player.def * 0.5);
      if (opponentCountersPlayer) {
        oppDamage *= 1.25;
      }
      oppDamage = Math.round(oppDamage * (0.9 + Math.random() * 0.2));
      pCurrentHp = Math.max(0, pCurrentHp - oppDamage);

      logs.push({
        turn,
        attacker: opponent.name,
        defender: player.name,
        action: isOppCrit
          ? `💥 ${opponent.name} gầm lên kích hoạt [${opponent.signatureSkill}]! Sát thương bùng nổ ${oppDamage}!`
          : `${opponent.name} phản đòn hiểm hóc, gây ${oppDamage} sát thương!`,
        damage: oppDamage,
        isCrit: isOppCrit,
        isCounterElement: opponentCountersPlayer,
        attackerHpLeft: oppCurrentHp,
        defenderHpLeft: pCurrentHp
      });

      turn++;
    }

    const won = oppCurrentHp <= 0 && pCurrentHp > 0;

    if (won) {
      this.state.totalWins += 1;
      this.state.dailyWins += 1;
      this.state.currentStreak += 1;
      if (this.state.currentStreak > this.state.highestStreak) {
        this.state.highestStreak = this.state.currentStreak;
      }
      this.state.arenaPoints += opponent.ratingReward;
    } else {
      this.state.totalLosses += 1;
      this.state.currentStreak = 0;
      this.state.arenaPoints = Math.max(50, this.state.arenaPoints - 10);
    }

    const tier = this.calculateTier(this.state.arenaPoints);
    this.state.tierName = tier.name;
    this.state.tierBadge = tier.badge;
    this.saveState();

    return {
      won,
      turns: turn,
      logs,
      playerHpPercent: Math.round((pCurrentHp / player.hp) * 100),
      opponentHpPercent: Math.round((oppCurrentHp / opponent.hp) * 100),
      pointsEarned: won ? opponent.ratingReward : -10,
      goldEarned: won ? opponent.goldReward : Math.round(opponent.goldReward * 0.2),
      stonesEarned: won ? opponent.stonesReward : 1,
      expEarned: won ? opponent.expReward : Math.round(opponent.expReward * 0.25)
    };
  }
}

export const arenaManager = new ArenaManager();

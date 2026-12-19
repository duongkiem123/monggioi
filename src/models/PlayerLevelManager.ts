/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AttributeKey = "SUC_MANH" | "THAN_PHAP" | "NOI_CONG" | "SINH_LUC";

export interface AttributeDefinition {
  key: AttributeKey;
  name: string;
  icon: string;
  description: string;
  bonusText: string;
}

export const ATTRIBUTE_DEFS: Record<AttributeKey, AttributeDefinition> = {
  SUC_MANH: {
    key: "SUC_MANH",
    name: "Sức Mạnh",
    icon: "⚔️",
    description: "Tăng lực tấn công vật lý ngoại công và đáp ứng điều kiện trang bị vũ khí/áo giáp ngoại công.",
    bonusText: "+2.5 Sát Thương Ngoại Công / điểm & Điều kiện Trang Bị Ngoại Công",
  },
  THAN_PHAP: {
    key: "THAN_PHAP",
    name: "Thân Pháp",
    icon: "⚡",
    description: "Tăng độ chính xác, né tránh và đáp ứng điều kiện trang bị (kiếm, đao, áo...).",
    bonusText: "+4 Độ Chính Xác, +0.2% Tỷ Lệ Né Tránh & +0.15% Tốc Đánh / điểm",
  },
  SINH_LUC: {
    key: "SINH_LUC",
    name: "Sinh Khí",
    icon: "❤️",
    description: "Tăng lượng Sinh Lực (máu) tối đa của nhân vật.",
    bonusText: "+20 Sinh Lực (HP) Tối Đa & +5 Thể Lực (Stamina) / điểm",
  },
  NOI_CONG: {
    key: "NOI_CONG",
    name: "Nội Lực",
    icon: "🔮",
    description: "Tăng lượng Nội Lực (mana/khí) tối đa và hỗ trợ nội công.",
    bonusText: "+15 Nội Lực (MP) Tối Đa & +2.5 Sát Thương Nội Công / điểm",
  },
};

export class PlayerAttributes {
  sucManh: number = 10;
  thanPhap: number = 10;
  noiCong: number = 10;
  sinhLuc: number = 10;
  unassignedPoints: number = 0;

  get sinhKhi(): number {
    return this.sinhLuc;
  }
  set sinhKhi(val: number) {
    this.sinhLuc = val;
  }

  get noiLuc(): number {
    return this.noiCong;
  }
  set noiLuc(val: number) {
    this.noiCong = val;
  }

  getBonusAtk(): number {
    return Math.floor(this.sucManh * 2.5 + this.noiCong * 2.5);
  }

  getBonusHp(): number {
    return this.sinhLuc * 20;
  }

  getBonusMp(): number {
    return this.noiCong * 15;
  }

  getBonusDodge(): number {
    return Number((this.thanPhap * 0.2).toFixed(1));
  }

  getBonusAtkSpeed(): number {
    return Number((this.thanPhap * 0.15).toFixed(1));
  }

  getBonusResistance(): number {
    return Number((this.sinhLuc * 0.5).toFixed(1));
  }

  applyAttributePoints(attr: AttributeKey, amount: number = 1): boolean {
    if (this.unassignedPoints < amount) return false;
    this.unassignedPoints -= amount;
    if (attr === "SUC_MANH") this.sucManh += amount;
    else if (attr === "THAN_PHAP") this.thanPhap += amount;
    else if (attr === "NOI_CONG") this.noiCong += amount;
    else if (attr === "SINH_LUC") this.sinhLuc += amount;
    return true;
  }

  resetAttributes(totalEarnedPoints: number): boolean {
    this.sucManh = 10;
    this.thanPhap = 10;
    this.noiCong = 10;
    this.sinhLuc = 10;
    this.unassignedPoints = totalEarnedPoints;
    return true;
  }
}

export class PlayerLevelManager {
  private static instance: PlayerLevelManager;

  level: number = 1;
  maxLevel: number = 200;
  rebirthCount: number = 0; // Chuyển sinh
  exp: number = 0;
  skillPoints: number = 0;
  attributes: PlayerAttributes = new PlayerAttributes();

  private listeners: (() => void)[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  public static getInstance(): PlayerLevelManager {
    if (!PlayerLevelManager.instance) {
      PlayerLevelManager.instance = new PlayerLevelManager();
    }
    return PlayerLevelManager.instance;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.saveToStorage();
    this.listeners.forEach((l) => l());
  }

  public getMaxExpForLevel(lvl: number): number {
    return Math.floor(100 * Math.pow(Math.max(1, lvl), 1.35));
  }

  public getReqExp(): number {
    return this.getMaxExpForLevel(this.level);
  }

  public syncWithPlayerLevel(targetLevel: number): { leveledUp: boolean; pointsGained: number } {
    const validLevel = Math.max(1, targetLevel);
    let pointsGained = 0;
    let leveledUp = false;

    if (validLevel > this.level) {
      const levelDiff = validLevel - this.level;
      this.level = validLevel;
      this.exp = 0;
      pointsGained = levelDiff * 5;
      this.attributes.unassignedPoints += pointsGained;
      this.skillPoints += levelDiff;
      leveledUp = true;
      this.notify();
    } else {
      this.ensurePointsMatchLevel(validLevel);
    }

    return { leveledUp, pointsGained };
  }

  public ensurePointsMatchLevel(targetLevel?: number) {
    if (targetLevel !== undefined && targetLevel > this.level) {
      this.level = Math.max(1, targetLevel);
    }
    const baseAttr = 10 + this.rebirthCount * 10;
    const allocated =
      Math.max(0, this.attributes.sucManh - baseAttr) +
      Math.max(0, this.attributes.thanPhap - baseAttr) +
      Math.max(0, this.attributes.noiCong - baseAttr) +
      Math.max(0, this.attributes.sinhLuc - baseAttr);
    const totalEarned = Math.max(0, (this.level - 1) * 5);
    const currentTotal = allocated + this.attributes.unassignedPoints;
    if (currentTotal < totalEarned) {
      this.attributes.unassignedPoints += totalEarned - currentTotal;
      this.notify();
    }
  }

  public resetAll() {
    this.level = 1;
    this.rebirthCount = 0;
    this.exp = 0;
    this.skillPoints = 0;
    this.attributes = new PlayerAttributes();
    this.notify();
  }

  /**
   * Tích lũy Linh Khí (EXP). EXP chỉ tăng tối đa đến mức yêu cầu đột phá.
   * Cấp độ và Điểm Thuộc Tính CHỈ được tính khi đột phá thành công.
   */
  public addExp(amount: number): { canBreakthrough: boolean; exp: number; reqExp: number } {
    if (amount <= 0) return { canBreakthrough: this.exp >= this.getReqExp(), exp: this.exp, reqExp: this.getReqExp() };
    const reqExp = this.getReqExp();
    this.exp = Math.min(reqExp, this.exp + amount);
    this.notify();
    return { canBreakthrough: this.exp >= reqExp, exp: this.exp, reqExp };
  }

  public canRebirth(): boolean {
    return this.level >= this.maxLevel;
  }

  public rebirth(): boolean {
    if (!this.canRebirth()) return false;
    this.rebirthCount += 1;
    this.level = 1;
    this.exp = 0;
    this.attributes.sucManh = 10 + this.rebirthCount * 10;
    this.attributes.thanPhap = 10 + this.rebirthCount * 10;
    this.attributes.noiCong = 10 + this.rebirthCount * 10;
    this.attributes.sinhLuc = 10 + this.rebirthCount * 10;
    this.attributes.unassignedPoints = 0;
    this.skillPoints += 10;
    this.notify();
    return true;
  }

  public resetAttributes(hasResetPill: boolean): { success: boolean; message: string } {
    if (!hasResetPill) {
      return {
        success: false,
        message: "❌ Bạn cần có 'Đá Tẩy Tủy' (Linh Dược Tẩy Điểm) trong túi đồ để tẩy điểm thuộc tính!",
      };
    }
    const totalEarned = (this.level - 1) * 5;
    this.attributes.resetAttributes(totalEarned);
    this.notify();
    return {
      success: true,
      message: "✨ Tẩy điểm thuộc tính thành công! Đã hoàn trả toàn bộ điểm thuộc tính tự do.",
    };
  }

  public allocatePoints(attrKey: AttributeKey, amount: number = 1): boolean {
    const success = this.attributes.applyAttributePoints(attrKey, amount);
    if (success) this.notify();
    return success;
  }

  public allocateSkillPoint(): boolean {
    if (this.skillPoints <= 0) return false;
    this.skillPoints -= 1;
    this.notify();
    return true;
  }

  private saveToStorage() {
    try {
      const payload = {
        level: this.level,
        rebirthCount: this.rebirthCount,
        exp: this.exp,
        skillPoints: this.skillPoints,
        sucManh: this.attributes.sucManh,
        thanPhap: this.attributes.thanPhap,
        noiCong: this.attributes.noiCong,
        sinhLuc: this.attributes.sinhLuc,
        unassignedPoints: this.attributes.unassignedPoints,
      };
      localStorage.setItem("vlkt_player_level_attributes", JSON.stringify(payload));
    } catch (e) {
      console.error(e);
    }
  }

  public setLevel100(): void {
    this.level = 100;
    this.exp = 0;
    this.ensurePointsMatchLevel(100);
    this.notify();
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem("vlkt_player_level_attributes");
      if (raw) {
        const parsed = JSON.parse(raw);
        this.level = Math.max(1, Number(parsed.level) || 1);
        this.rebirthCount = Number(parsed.rebirthCount) || 0;
        this.exp = Math.max(0, Number(parsed.exp) || 0);
        this.skillPoints = Math.max(0, Number(parsed.skillPoints) || 0);
        this.attributes.sucManh = Number(parsed.sucManh) || 10;
        this.attributes.thanPhap = Number(parsed.thanPhap) || 10;
        this.attributes.noiCong = Number(parsed.noiCong) || 10;
        this.attributes.sinhLuc = Number(parsed.sinhLuc) || 10;
        this.attributes.unassignedPoints = Math.max(0, Number(parsed.unassignedPoints) || 0);
        this.ensurePointsMatchLevel();
      } else {
        this.level = 1;
        this.ensurePointsMatchLevel(1);
      }
    } catch (e) {
      console.error(e);
    }
  }
}

export const playerLevelManager = PlayerLevelManager.getInstance();

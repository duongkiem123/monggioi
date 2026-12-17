/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DanDienLevelInfo {
  level: number;
  title: string;
  maxMpBonus: number;
  mpRegenPerSec: number;
  reqProgress: number;
}

export const DANDIEN_LEVELS: DanDienLevelInfo[] = [
  { level: 1, title: "Sơ Khai Khí Hải", maxMpBonus: 100, mpRegenPerSec: 5, reqProgress: 100 },
  { level: 2, title: "Linh Tuyền Tụ Khí", maxMpBonus: 200, mpRegenPerSec: 10, reqProgress: 250 },
  { level: 3, title: "Tam Thanh Ngũ Khí", maxMpBonus: 350, mpRegenPerSec: 15, reqProgress: 500 },
  { level: 4, title: "Ngũ Hành Dung Hợp", maxMpBonus: 500, mpRegenPerSec: 22, reqProgress: 900 },
  { level: 5, title: "Đan Đền Ngũ Kim", maxMpBonus: 700, mpRegenPerSec: 30, reqProgress: 1400 },
  { level: 6, title: "Thái Ất Tụ Linh", maxMpBonus: 950, mpRegenPerSec: 40, reqProgress: 2000 },
  { level: 7, title: "Bát Quái Đan Điền", maxMpBonus: 1250, mpRegenPerSec: 52, reqProgress: 2800 },
  { level: 8, title: "Hỗn Độn Linh Thai", maxMpBonus: 1600, mpRegenPerSec: 65, reqProgress: 3800 },
  { level: 9, title: "Khí Hải Thần Cảnh", maxMpBonus: 2000, mpRegenPerSec: 80, reqProgress: 5000 },
  { level: 10, title: "Cửu Chuyển Kim Đan", maxMpBonus: 2500, mpRegenPerSec: 100, reqProgress: 7000 },
];

export class DanDienSystem {
  private static instance: DanDienSystem;

  level: number = 1;
  progress: number = 0;
  isMeditating: boolean = false;

  private listeners: (() => void)[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  public static getInstance(): DanDienSystem {
    if (!DanDienSystem.instance) {
      DanDienSystem.instance = new DanDienSystem();
    }
    return DanDienSystem.instance;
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

  public getCurrentLevelInfo(): DanDienLevelInfo {
    const idx = Math.min(this.level - 1, DANDIEN_LEVELS.length - 1);
    return DANDIEN_LEVELS[idx];
  }

  public addProgress(amt: number): { leveledUp: boolean; newLevel: number } {
    this.progress += amt;
    let leveledUp = false;

    while (this.level < 10) {
      const curReq = this.getCurrentLevelInfo().reqProgress;
      if (this.progress >= curReq) {
        this.progress -= curReq;
        this.level += 1;
        leveledUp = true;
      } else {
        break;
      }
    }

    if (this.level >= 10) {
      this.progress = Math.min(this.progress, this.getCurrentLevelInfo().reqProgress);
    }

    this.notify();
    return { leveledUp, newLevel: this.level };
  }

  public meditateTick(zhenQiSpent: number = 5): boolean {
    const gain = zhenQiSpent * 2;
    this.addProgress(gain);
    return true;
  }

  private saveToStorage() {
    try {
      const payload = {
        level: this.level,
        progress: this.progress,
      };
      localStorage.setItem("vlkt_dandien_system", JSON.stringify(payload));
    } catch (e) {
      console.error(e);
    }
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem("vlkt_dandien_system");
      if (raw) {
        const parsed = JSON.parse(raw);
        this.level = parsed.level || 1;
        this.progress = parsed.progress || 0;
      }
    } catch (e) {
      console.error(e);
    }
  }
}

export const danDienSystem = DanDienSystem.getInstance();

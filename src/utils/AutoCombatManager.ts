/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AutoLootFilterType = "ALL" | "TOT_PLUS" | "HIEM_PLUS" | "HUYEN_THOAI";

export interface AutoCombatSettings {
  enabled: boolean;
  autoHpThreshold: number; // 0 = off, 30, 50, 70 (%)
  autoMpThreshold: number; // 0 = off, 30, 50, 70 (%)
  autoSkill1: boolean;     // starting elemental skill
  autoSkill2: boolean;     // ultimate elemental skill
  autoSkill3: boolean;     // than thong martial art skill
  autoBuffTalisman: boolean; // auto use talisman against bosses
  autoDodge: boolean;        // auto dash when enemy is very close
  autoLootFilter: AutoLootFilterType;
  autoSalvageWhiteGreen: boolean; // convert white/green to refinement stones
  autoMeditationOnZeroHp: boolean;
  autoMountBetweenFights: boolean;
}

const STORAGE_KEY = "tutien_auto_combat_config_v1";

export const DEFAULT_AUTO_COMBAT_SETTINGS: AutoCombatSettings = {
  enabled: false,
  autoHpThreshold: 50,
  autoMpThreshold: 30,
  autoSkill1: true,
  autoSkill2: true,
  autoSkill3: true,
  autoBuffTalisman: true,
  autoDodge: true,
  autoLootFilter: "ALL",
  autoSalvageWhiteGreen: false,
  autoMeditationOnZeroHp: true,
  autoMountBetweenFights: true,
};

export class AutoCombatManager {
  private static instance: AutoCombatManager;
  private settings: AutoCombatSettings;
  private listeners: Array<(settings: AutoCombatSettings) => void> = [];

  private constructor() {
    this.settings = this.loadSettings();
  }

  public static getInstance(): AutoCombatManager {
    if (!AutoCombatManager.instance) {
      AutoCombatManager.instance = new AutoCombatManager();
    }
    return AutoCombatManager.instance;
  }

  private loadSettings(): AutoCombatSettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...DEFAULT_AUTO_COMBAT_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn("Failed to load auto-combat settings:", e);
    }
    return { ...DEFAULT_AUTO_COMBAT_SETTINGS };
  }

  public getSettings(): AutoCombatSettings {
    return { ...this.settings };
  }

  public updateSettings(partial: Partial<AutoCombatSettings>): AutoCombatSettings {
    this.settings = { ...this.settings, ...partial };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch (e) {
      console.warn("Failed to save auto-combat settings:", e);
    }
    this.notifyListeners();
    return { ...this.settings };
  }

  public toggleEnabled(): boolean {
    const nextVal = !this.settings.enabled;
    this.updateSettings({ enabled: nextVal });
    return nextVal;
  }

  public setEnabled(enabled: boolean): void {
    if (this.settings.enabled !== enabled) {
      this.updateSettings({ enabled });
    }
  }

  public resetToDefaults(): AutoCombatSettings {
    this.settings = { ...DEFAULT_AUTO_COMBAT_SETTINGS };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch {}
    this.notifyListeners();
    return { ...this.settings };
  }

  public subscribe(listener: (settings: AutoCombatSettings) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => {
      try {
        listener({ ...this.settings });
      } catch (e) {
        console.error("Error in auto combat listener:", e);
      }
    });
  }
}

export const autoCombatManager = AutoCombatManager.getInstance();

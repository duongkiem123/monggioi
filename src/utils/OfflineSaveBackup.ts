/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BackupPayload {
  header: {
    app: string;
    version: string;
    exportedAt: string;
    characterName: string;
    level: number;
  };
  storage: Record<string, string>;
}

const BACKUP_KEYS = [
  "tutien_arpg_save",
  "vlkt_meridian_system",
  "vlkt_dandien_system",
  "vlkt_sect_skill_levels",
  "tutien_quick_sets_v2",
  "vlkt_player_level_attributes",
  "tutien_offline_last_timestamp",
  "tutien_offline_seclusion_focus",
  "tutien_unlocked_talents",
  "tu_tien_achievements_v1",
  "tutien_achievement_data",
  "tutien_companions_data",
  "tutien_pets_data",
  "tutien_library_data",
  "tutien_auto_combat_config_v1",
  "tutien_spirit_garden_v1",
  "tutien_offline_expeditions_v1",
  "tutien_sweep_system_v1",
  "tutien_spirit_array_v1",
  "tutien_spirit_basin_last_claim_v1",
  "tutien_pet_expeditions_v1",
  "tutien_offline_cauldron_v1",
  "tutien_martial_enlightenment_v1",
  "tutien_arena_save_v1",
  "tutien_leaderboard_data_v1",
  "tutien_locked_items",
  "tutien_boss_journal_records",
  "tutien_claimed_streak_milestones",
  "tu_tien_combat_sync_v1",
  "tutien_combat_loadouts_v1",
  "tutien_active_loadout_index",
  "tutien_vkqt_mastery_state",
  "tutien_auto_salvage"
];

export class OfflineSaveBackup {
  public static createBackupData(): BackupPayload {
    const storageData: Record<string, string> = {};
    BACKUP_KEYS.forEach((key) => {
      const val = localStorage.getItem(key);
      if (val !== null) {
        storageData[key] = val;
      }
    });

    let characterName = "VoLamTuSi";
    let level = 1;
    try {
      const saveRaw = localStorage.getItem("tutien_arpg_save");
      if (saveRaw) {
        const parsed = JSON.parse(saveRaw);
        if (parsed.playerStats?.name) characterName = parsed.playerStats.name;
        if (parsed.playerStats?.level) level = parsed.playerStats.level;
      }
    } catch {}

    return {
      header: {
        app: "VoLamTuTienARPG",
        version: "2.5.0",
        exportedAt: new Date().toISOString(),
        characterName,
        level
      },
      storage: storageData
    };
  }

  public static exportSaveToFile(): boolean {
    try {
      const payload = this.createBackupData();
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);

      const dateStr = new Date().toISOString().slice(0, 10);
      const safeName = payload.header.characterName.replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]/g, "_");
      const filename = `VoLamTuTien_${safeName}_Lv${payload.header.level}_${dateStr}.json`;

      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return true;
    } catch (e) {
      console.error("Export save failed:", e);
      return false;
    }
  }

  public static importSaveFromJson(jsonString: string): { success: boolean; message: string } {
    try {
      const parsed: BackupPayload = JSON.parse(jsonString);

      if (!parsed.header || parsed.header.app !== "VoLamTuTienARPG" || !parsed.storage) {
        return {
          success: false,
          message: "Tệp tin không đúng định dạng sao lưu của Võ Lâm Tu Tiên!"
        };
      }

      // Restore each storage key
      Object.entries(parsed.storage).forEach(([k, v]) => {
        if (typeof v === "string") {
          localStorage.setItem(k, v);
        }
      });

      return {
        success: true,
        message: `Khôi phục thành công nhân vật [${parsed.header.characterName}] (Cấp ${parsed.header.level})!`
      };
    } catch (e: any) {
      return {
        success: false,
        message: `Lỗi đọc tệp tin: ${e.message || "Tệp JSON không hợp lệ"}`
      };
    }
  }
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { migrateSavePayload } from "./DataNormalization";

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
  "tutien_auto_salvage",
  "tutien_story_progress_v1"
];

const BACKUP_KEYS_SET = new Set<string>(BACKUP_KEYS);
const MAX_IMPORT_BYTES = 4 * 1024 * 1024; // 4 MB safety guard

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
        if (parsed.playerStats?.name) characterName = String(parsed.playerStats.name);
        if (parsed.playerStats?.level) level = Math.max(1, Number(parsed.playerStats.level) || 1);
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
      if (typeof jsonString !== "string" || jsonString.length === 0) {
        return { success: false, message: "Tệp sao lưu rỗng hoặc không đọc được!" };
      }
      if (jsonString.length > MAX_IMPORT_BYTES) {
        return { success: false, message: "Tệp sao lưu vượt quá giới hạn dung lượng cho phép (4MB)!" };
      }

      const parsed: BackupPayload = JSON.parse(jsonString);

      if (
        !parsed ||
        typeof parsed !== "object" ||
        !parsed.header ||
        parsed.header.app !== "VoLamTuTienARPG" ||
        !parsed.storage ||
        typeof parsed.storage !== "object" ||
        Array.isArray(parsed.storage)
      ) {
        return {
          success: false,
          message: "Tệp tin không đúng định dạng sao lưu của Võ Lâm Tu Tiên!"
        };
      }

      // Filter strictly to whitelisted keys and validate JSON values before touching live storage
      const sanitizedEntries: Array<[string, string]> = [];
      for (const [k, v] of Object.entries(parsed.storage)) {
        if (!BACKUP_KEYS_SET.has(k)) continue;
        if (typeof v !== "string") {
          return { success: false, message: `Dữ liệu khóa [${k}] không hợp lệ!` };
        }

        if (k === "tutien_arpg_save") {
          let rawCore: any;
          try {
            rawCore = JSON.parse(v);
          } catch {
            return { success: false, message: "Dữ liệu nhân vật chính trong file sao lưu bị hỏng!" };
          }
          const migratedCore = migrateSavePayload(rawCore);
          sanitizedEntries.push([k, JSON.stringify(migratedCore)]);
        } else if (k === "tutien_auto_salvage" || k === "tutien_offline_seclusion_focus" || k === "tutien_offline_last_timestamp") {
          sanitizedEntries.push([k, v]);
        } else {
          // Ensure structured storage entries are valid JSON
          try {
            JSON.parse(v);
            sanitizedEntries.push([k, v]);
          } catch {
            // Skip malformed optional subsystem entry instead of corrupting localStorage
            console.warn(`[OfflineSaveBackup] Skipping malformed JSON for key: ${k}`);
          }
        }
      }

      if (sanitizedEntries.length === 0) {
        return { success: false, message: "Không tìm thấy khóa dữ liệu hợp lệ nào trong tệp sao lưu!" };
      }

      // Snapshot current live state before overwriting so user can recover if needed
      try {
        const preImportSnapshot = this.createBackupData();
        localStorage.setItem("tutien_pre_import_backup", JSON.stringify(preImportSnapshot));
      } catch {}

      sanitizedEntries.forEach(([k, v]) => {
        localStorage.setItem(k, v);
      });

      const safeName = String(parsed.header.characterName || "Tu Sĩ");
      const safeLevel = Math.max(1, Math.floor(Number(parsed.header.level) || 1));

      return {
        success: true,
        message: `Khôi phục thành công nhân vật [${safeName}] (Cấp ${safeLevel})!`
      };
    } catch (e: any) {
      return {
        success: false,
        message: `Lỗi đọc tệp tin: ${e.message || "Tệp JSON không hợp lệ"}`
      };
    }
  }
}

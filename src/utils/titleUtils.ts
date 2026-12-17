/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getRealmInfo } from "./gameData";

const KNOWN_REALMS = [
  "Luyện Thể",
  "Luyện Khí",
  "Trúc Cơ",
  "Kim Đan",
  "Nguyên Anh",
  "Hóa Thần",
  "Luyện Hư",
  "Hợp Thể",
  "Đại Thừa",
  "Độ Kiếp",
  "Chân Tiên"
];

const REALM_REGEX = new RegExp(`^(?:\\[(${KNOWN_REALMS.join("|")})\\]\\s*)+`, "i");

/**
 * Extracts the base title without any realm prefix
 */
export function getBaseTitle(title: string | undefined): string {
  if (!title) return "Tu Tiến Giả";
  const stripped = title.replace(REALM_REGEX, "").trim();
  if (!stripped) return "Tu Tiến Giả";
  if (/^Độ Kiếp Kỳ Viên Mãn(\s*\(Cấp \d+\))?$/i.test(stripped)) {
    return "Bất Bại Trận Thần";
  }
  return stripped;
}

/**
 * Formats the title with the player's realm prefix based on character level.
 * Example: "[Trúc Cơ] Đệ Nhất Kiếm Tu"
 */
export function formatTitleWithRealm(baseTitle: string | undefined, level: number): string {
  const realm = getRealmInfo(level).realmName;
  const clean = getBaseTitle(baseTitle);
  return `[${realm}] ${clean}`;
}

/**
 * Parses a title into realm prefix and base title for custom styling
 */
export function parseTitleComponents(title: string | undefined, level: number): {
  realmPrefix: string;
  baseTitle: string;
  fullTitle: string;
} {
  const realm = getRealmInfo(level).realmName;
  const clean = getBaseTitle(title);
  return {
    realmPrefix: realm,
    baseTitle: clean,
    fullTitle: `[${realm}] ${clean}`
  };
}

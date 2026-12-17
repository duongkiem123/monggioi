/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Tier = 1 | 2 | 3 | 4;

export const TIER_COLORS = {
  1: {
    main: "#A8D8F0", // Lam nhạt
    sub: "#4A90D9",  // Xanh dương
    core: "#E0F4FF", // Trắng xanh
    edge: "#1E5F8E", // Xanh đậm
    glow: "rgba(168,216,240,0.6)",
    name: "CƠ BẢN · Lam Nhạt",
    title: "Kiếm Khí Sơ Khai",
  },
  2: {
    main: "#50C878", // Lục bảo
    sub: "#2E8B57",  // Xanh rêu
    core: "#B8F0C8", // Lục sáng
    edge: "#1B5E20", // Lục đậm
    glow: "rgba(80,200,120,0.7)",
    name: "TINH ANH · Lục Bảo",
    title: "Kiếm Khí Thành Hình",
  },
  3: {
    main: "#FFD700", // Vàng kim
    sub: "#DAA520",  // Vàng úa
    core: "#FFF8DC", // Trắng ngà
    edge: "#8B6914", // Nâu vàng
    glow: "rgba(255,215,0,0.8)",
    name: "HUYỀN THOẠI · Vàng Kim",
    title: "Kiếm Khí Thành Thần",
  },
  4: {
    main: "#DC143C", // Đỏ chu sa
    sub: "#8B0000",  // Đỏ sẫm
    core: "#FFB6C1", // Hồng sáng
    edge: "#4A0000", // Đỏ đen
    glow: "rgba(220,20,60,0.9)",
    name: "THẦN THOẠI · Đỏ Chu Sa",
    title: "Kiếm Khí Thành Ma",
  },
} as const;

export const TIER_ROT_SPEED = { 1: 180, 2: 216, 3: 252, 4: 288 } as const; // deg/s
export const TIER_SIZE_MULT = { 1: 1.0, 2: 1.0, 3: 1.0, 4: 1.3 } as const;

export interface SkillStats {
  swords: number;
  dmgPerSword: number; // fraction of ATK (0.40 = 40%)
  cooldown: number;    // seconds
  radius: number;      // px
}

export function getTier(level: number): Tier {
  if (level < 5) return 1;
  if (level < 10) return 2;
  if (level < 15) return 3;
  return 4;
}

const TABLE = [
  { lv: 1, swords: 1, dmg: 0.4, cd: 15.0, radius: 50 },
  { lv: 5, swords: 5, dmg: 0.45, cd: 14.0, radius: 60 },
  { lv: 10, swords: 10, dmg: 0.5, cd: 12.5, radius: 70 },
  { lv: 15, swords: 15, dmg: 0.55, cd: 11.0, radius: 80 },
  { lv: 20, swords: 20, dmg: 0.65, cd: 9.0, radius: 95 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function statsOf(r: (typeof TABLE)[0]): SkillStats {
  return { swords: r.swords, dmgPerSword: r.dmg, cooldown: r.cd, radius: r.radius };
}

export function getSkillStats(level: number): SkillStats {
  // clamp 1..20
  const clvl = Math.max(1, Math.min(20, Math.floor(level)));

  // find surrounding intervals
  let lo = TABLE[0];
  let hi = TABLE[TABLE.length - 1];
  for (let i = 0; i < TABLE.length - 1; i++) {
    if (clvl >= TABLE[i].lv && clvl <= TABLE[i + 1].lv) {
      lo = TABLE[i];
      hi = TABLE[i + 1];
      break;
    }
  }

  if (clvl === lo.lv) return statsOf(lo);
  if (clvl === hi.lv) return statsOf(hi);

  const t = (clvl - lo.lv) / (hi.lv - lo.lv);
  return {
    swords: Math.round(lerp(lo.swords, hi.swords, t)),
    dmgPerSword: lerp(lo.dmg, hi.dmg, t),
    cooldown: lerp(lo.cd, hi.cd, t),
    radius: lerp(lo.radius, hi.radius, t),
  };
}

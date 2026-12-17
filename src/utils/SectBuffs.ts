/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SectName } from "../types";

export interface SectAttributeBuff {
  sectName: SectName;
  title: string;
  element: string;
  scalingDesc: string;
  atkBonusPct: number;
  hpBonusPct: number;
  defBonusPct: number;
  critBonusPct: number;
  mpBonusPct: number;
  speedBonusPct: number;
}

export const SECT_ATTRIBUTE_BUFFS: Record<SectName, SectAttributeBuff> = {
  "Thiếu Lâm": {
    sectName: "Thiếu Lâm",
    title: "Chân Kim Bất Hoại & Thể Chất",
    element: "Hệ Kim",
    scalingDesc: "Tăng +10% Sinh Lực Tối Đa (HP) & +5% Giáp Phòng Thủ (DEF)",
    atkBonusPct: 0,
    hpBonusPct: 0.10,
    defBonusPct: 0.05,
    critBonusPct: 0,
    mpBonusPct: 0,
    speedBonusPct: 0,
  },
  "Cái Bang": {
    sectName: "Cái Bang",
    title: "Cửu Dương Bạo Kích & Sát Thương",
    element: "Hệ Hỏa",
    scalingDesc: "Tăng +8% Sát Thương Vận Công (ATK) & +5% Tỷ Lệ Bạo Kích (CRIT)",
    atkBonusPct: 0.08,
    hpBonusPct: 0,
    defBonusPct: 0,
    critBonusPct: 0.05,
    mpBonusPct: 0,
    speedBonusPct: 0,
  },
  "Đường Môn": {
    sectName: "Đường Môn",
    title: "Ám Khí Bạo Kích & Thần Tốc",
    element: "Hệ Mộc",
    scalingDesc: "Tăng +5% Sát Thương (ATK), +8% Bạo Kích (CRIT) & +5% Tốc Độ Di Chuyển",
    atkBonusPct: 0.05,
    hpBonusPct: 0,
    defBonusPct: 0,
    critBonusPct: 0.08,
    mpBonusPct: 0,
    speedBonusPct: 0.05,
  },
  "Nga My": {
    sectName: "Nga My",
    title: "Băng Tâm Linh Lực & Bảo Hộ",
    element: "Hệ Thủy",
    scalingDesc: "Tăng +10% Chân Khí Tối Đa (MP) & +6% Giáp Phòng Thủ (DEF)",
    atkBonusPct: 0,
    hpBonusPct: 0,
    defBonusPct: 0.06,
    critBonusPct: 0,
    mpBonusPct: 0.10,
    speedBonusPct: 0,
  },
  "Hoa Sơn": {
    sectName: "Hoa Sơn",
    title: "Độc Cô Công Thủ Toàn Diện",
    element: "Hệ Thổ",
    scalingDesc: "Tăng +7% Sát Thương (ATK) & +5% Sinh Lực Tối Đa (HP)",
    atkBonusPct: 0.07,
    hpBonusPct: 0.05,
    defBonusPct: 0,
    critBonusPct: 0,
    mpBonusPct: 0,
    speedBonusPct: 0,
  },
};

export function getSectBuff(sectName?: SectName | null): SectAttributeBuff {
  if (!sectName || !SECT_ATTRIBUTE_BUFFS[sectName]) {
    return SECT_ATTRIBUTE_BUFFS["Thiếu Lâm"];
  }
  return SECT_ATTRIBUTE_BUFFS[sectName];
}

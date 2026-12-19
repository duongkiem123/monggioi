// Hệ Thống "Thiên Phú Tự Tại" (Inherent Free Talents System)
// Cho phép nhân vật chọn 1 trong 3 kỹ năng bị động tại các cột mốc cấp độ (Lv 5, 10, 15)

export type TalentCategory = "OFFENSIVE" | "DEFENSIVE" | "UTILITY";

export type TalentMilestoneLevel = 5 | 10 | 15 | 20 | 30 | 45 | 60 | 80 | 100;

export const TALENT_RESPEC_COST = {
  gold: 500,
  stones: 3,
} as const;

export interface PassiveTalent {
  id: string;
  name: string;
  milestoneLevel: TalentMilestoneLevel;
  category: TalentCategory;
  categoryLabel: string;
  icon: string;
  summary: string;
  description: string;
  combatLore: string;
  tags: string[];
  themeColor: string;
  borderColor: string;
  accentBg: string;
  stats: {
    critRateBonus?: number; // percentage points, e.g. 12 = +12%
    critDmgBonus?: number; // percentage points, e.g. 35 = +35%
    maxHpBonusPercent?: number; // percentage points, e.g. 25 = +25%
    defBonus?: number; // flat DEF, e.g. 20
    moveSpeedBonusPercent?: number; // percentage points, e.g. 15 = +15%
    mpCostReductionPercent?: number; // percentage points, e.g. 25 = 25%
    lifestealPercent?: number; // percentage points, e.g. 10 = 10%
    elementalDmgBonusPercent?: number; // percentage points, e.g. 25 = +25%
    cooldownReductionPercent?: number; // percentage points, e.g. 20 = 20%
    dodgeChancePercent?: number; // percentage points, e.g. 15 = 15%
    totalAtkBonusPercent?: number; // percentage points, e.g. 20 = +20%
    comboDurationBonusSec?: number; // seconds, e.g. 3s
    specialEffects: {
      cuongBaoSplash?: boolean;
      undyingAegisLowHp?: boolean;
      spiritOnHitRegen?: boolean;
      bloodFiendBerserkOnKill?: boolean;
      diamondShieldInterval?: boolean;
      elementalSuperCounter?: boolean;
      executeLowHpTarget?: boolean;
      voidMirageDashInvul?: boolean;
      chaosBladeSurge?: boolean;
      reactionSurge?: boolean; // Lv20: +45% Elemental Reaction damage & heals 4% HP / 6% MP on trigger
      immortalSoul?: boolean; // Lv20: Survive fatal hit at 15% HP + 2s invulnerability (45s CD)
      eternalOverdrive?: boolean; // Lv20: +45% Elemental Overdrive charge rate & +3s Overdrive duration
      echoCooldownReset?: boolean; // Lv30: 30% chance for active skills (K/L/I) to immediately refund cooldown
      shatterMastery?: boolean; // Lv30: +35% damage vs Shielded, Stunned, or Frozen enemies
    };
  };
}

export interface TalentMilestone {
  level: TalentMilestoneLevel;
  tierName: string;
  tierTitle: string;
  realmRequirement: string;
  description: string;
  color: string;
  badge: string;
  talents: PassiveTalent[];
}

export const TALENT_MILESTONES: TalentMilestone[] = [
  // ================= CỘT MỐC CẤP 5 =================
  {
    level: 5,
    tierName: "Tầng 1 - Sơ Ngộ Chân Đạo",
    tierTitle: "Nền Tảng Đạo Cơ",
    realmRequirement: "Đạt Luyện Khí Tầng 5",
    description: "Khai mở thần thức sơ bộ, hấp thu linh khí thiên địa để định hình trường phái tu chân căn bản.",
    color: "#38bdf8",
    badge: "Sơ Kỳ",
    talents: [
      {
        id: "talent_5_cuong_bao",
        name: "Cuồng Bạo Kiếm Ý",
        milestoneLevel: 5,
        category: "OFFENSIVE",
        categoryLabel: "Trảm Kích Bạo Liệt",
        icon: "⚔️",
        summary: "+12% Bạo Kích, Bạo Kích gây nổ kiếm khí diện rộng",
        description: "Tăng 12% Tỷ Lệ Bạo Kích và +35% Sát Thương Bạo Kích. Khi đòn đánh bạo kích sẽ kích phát luồng kiếm khí lan tỏa gây 25% sát thương nổ phụ cho kẻ địch xung quanh.",
        combatLore: "Kiếm khí sắc lẹm xé toạc hư không, nhất kiếm đoạn sơn hà.",
        tags: ["Bạo Kích", "Sát Thương Lan", "Trảm Kích"],
        themeColor: "#fbbf24",
        borderColor: "border-amber-500/50",
        accentBg: "bg-amber-950/30",
        stats: {
          critRateBonus: 12,
          critDmgBonus: 35,
          specialEffects: {
            cuongBaoSplash: true,
          },
        },
      },
      {
        id: "talent_5_bat_diet",
        name: "Bất Diệt Thần Thể",
        milestoneLevel: 5,
        category: "DEFENSIVE",
        categoryLabel: "Hộ Thân Cực Hạn",
        icon: "🛡️",
        summary: "+25% Max HP, +20 Giáp, giảm 25% sát thương khi máu thấp",
        description: "Tôi luyện gân cốt kim cang bất hoại. Tăng 25% Máu tối đa và +20 Giáp phòng ngự. Khi HP tụt xuống dưới 50%, ngưng tụ Hộ Thân Chân Khí giảm ngay 25% toàn bộ sát thương phải chịu.",
        combatLore: "Thân như bàn thạch, đứng trước phong lôi vẫn bất động như núi.",
        tags: ["Tăng Sinh Mệnh", "Giảm Sát Thương", "Phòng Thủ"],
        themeColor: "#10b981",
        borderColor: "border-emerald-500/50",
        accentBg: "bg-emerald-950/30",
        stats: {
          maxHpBonusPercent: 25,
          defBonus: 20,
          specialEffects: {
            undyingAegisLowHp: true,
          },
        },
      },
      {
        id: "talent_5_linh_luu",
        name: "Linh Lưu Hóa Khí",
        milestoneLevel: 5,
        category: "UTILITY",
        categoryLabel: "Chu Thiên Tinh Thông",
        icon: "🌀",
        summary: "-25% Tiêu hao MP, +15% Tốc chạy, đánh trúng hồi phục MP & HP",
        description: "Khai thông 108 khiếu huyệt, linh lực luân chuyển liên miên không dứt. Giảm 25% lượng Pháp Lực (MP) tiêu hao của tất cả kỹ năng, tăng 15% tốc độ di chuyển và mỗi đòn đánh thường hồi phục 3% MP và 1% HP.",
        combatLore: "Linh hải vô tận như trường giang đại hải, cuồn cuộn không ngừng nghỉ.",
        tags: ["Tiết Kiệm MP", "Cơ Động", "Hồi Phục Liên Tục"],
        themeColor: "#38bdf8",
        borderColor: "border-sky-500/50",
        accentBg: "bg-sky-950/30",
        stats: {
          mpCostReductionPercent: 25,
          moveSpeedBonusPercent: 15,
          specialEffects: {
            spiritOnHitRegen: true,
          },
        },
      },
    ],
  },

  // ================= CỘT MỐC CẤP 10 =================
  {
    level: 10,
    tierName: "Tầng 2 - Thông Huyền Xuất Khiếu",
    tierTitle: "Hóa Cảnh Huyền Bí",
    realmRequirement: "Đạt Luyện Khí Tầng 10",
    description: "Đột phá bức tường tu vi, dung hợp lực lượng huyền bí để tạo bước chuyển biến lớn trong phong cách giao chiến.",
    color: "#a855f7",
    badge: "Trung Kỳ",
    talents: [
      {
        id: "talent_10_huyet_ma",
        name: "Huyết Ma Thôn Phệ",
        milestoneLevel: 10,
        category: "OFFENSIVE",
        categoryLabel: "Ma Đạo Đoạt Phách",
        icon: "🩸",
        summary: "10% Hút Máu, diệt quái hồi 8% HP và kích hoạt Huyết Nộ (+15% Tốc Đánh)",
        description: "Hấp thụ tinh hoa sinh mệnh của kẻ địch trong trận chiến. Chuyển hóa 10% sát thương gây ra thành Máu cho bản thân. Mỗi khi trảm sát kẻ địch, hồi ngay 8% Máu tối đa và nhận trạng thái 'Huyết Nộ' tăng 15% tốc độ đánh trong 5 giây.",
        combatLore: "Dĩ huyết dưỡng kiếm, dĩ sát chỉ sát, càng chém giết càng dũng mãnh.",
        tags: ["Hút Máu", "Huyết Nộ", "Diệt Địch Hồi Máu"],
        themeColor: "#f43f5e",
        borderColor: "border-rose-500/50",
        accentBg: "bg-rose-950/30",
        stats: {
          lifestealPercent: 10,
          specialEffects: {
            bloodFiendBerserkOnKill: true,
          },
        },
      },
      {
        id: "talent_10_kim_cuong",
        name: "Kim Cương Hộ Thuẫn",
        milestoneLevel: 10,
        category: "DEFENSIVE",
        categoryLabel: "Phật Môn Kim Chung",
        icon: "🪨",
        summary: "Mỗi 10s tạo Khiên 25% HP, khiên vỡ phát nổ hất văng quái",
        description: "Ngưng tụ kim quang bất diệt bao quanh thân thể. Cứ mỗi 10 giây tự động sinh ra Hộ Thuẫn Kim Cương hấp thụ sát thương bằng 25% Max HP. Khi hộ thuẫn bị kẻ địch phá vỡ, sẽ nổ tung tạo sóng xung kích hất lùi và làm choáng kẻ địch xung quanh.",
        combatLore: "Kim cương tỏa sáng vô cấu, phản phách trảm yêu chấn nhiếp bát hoang.",
        tags: ["Hộ Thuẫn Tự Động", "Hấp Thụ Sát Thương", "Phản Đòn Choáng"],
        themeColor: "#eab308",
        borderColor: "border-yellow-500/50",
        accentBg: "bg-yellow-950/30",
        stats: {
          specialEffects: {
            diamondShieldInterval: true,
          },
        },
      },
      {
        id: "talent_10_ngu_hanh",
        name: "Ngũ Hành Quy Nhất",
        milestoneLevel: 10,
        category: "UTILITY",
        categoryLabel: "Đại Đạo Cộng Minh",
        icon: "☯️",
        summary: "+25% Sát thương Nguyên Tố, -20% Hồi chiêu, tăng mạnh Khắc chế",
        description: "Thấu triệt luân chuyển Ngũ Hành Tương Sinh Tương Khắc. Tăng 25% toàn bộ Sát Thương Nguyên Tố, giảm 20% thời gian hồi chiêu của tất cả kỹ năng chủ động, và sát thương khi Khắc Chế kẻ địch tăng vọt lên 165% (thay vì 135%).",
        combatLore: "Kim sinh Thủy, Thủy dưỡng Mộc, Mộc trợ Hỏa, Hỏa sinh Thổ, Thổ tụ Kim; vạn pháp viên dung.",
        tags: ["Nguyên Tố Tối Thượng", "Giảm Hồi Chiêu", "Khắc Chế Cực Đại"],
        themeColor: "#06b6d4",
        borderColor: "border-cyan-500/50",
        accentBg: "bg-cyan-950/30",
        stats: {
          elementalDmgBonusPercent: 25,
          cooldownReductionPercent: 20,
          specialEffects: {
            elementalSuperCounter: true,
          },
        },
      },
    ],
  },

  // ================= CỘT MỐC CẤP 15 =================
  {
    level: 15,
    tierName: "Tầng 3 - Thiên Địa Tự Tại",
    tierTitle: "Cực Hạn Thần Thông",
    realmRequirement: "Đạt Luyện Khí Tầng 15 (Viên Mãn)",
    description: "Thân tâm hợp nhất với quy luật trời đất, nắm giữ thần thông chí tôn đảo lộn càn khôn.",
    color: "#f59e0b",
    badge: "Đại Thành",
    talents: [
      {
        id: "talent_15_tram_thien",
        name: "Trảm Thiên Tuyệt Mệnh",
        milestoneLevel: 15,
        category: "OFFENSIVE",
        categoryLabel: "Đồ Lục Tuyệt Sát",
        icon: "⚡",
        summary: "+50% Sát thương mục tiêu máu <35%, 25% x2 Sát thương chí mạng lên Boss",
        description: "Vung đòn tất sát định đoạt tử sinh. Khi mục tiêu có HP dưới 35%, sát thương gây ra tăng thêm 50%. Đặc biệt khi tấn công Boss Yêu Vương, có 25% xác suất kích hoạt 'Trảm Mệnh Thần Kích' nhân đôi tổng lượng sát thương gây ra!",
        combatLore: "Dưới mũi kiếm của ta, chư thiên thần ma cũng phải cúi đầu nhận mạng.",
        tags: ["Kết Liễu", "Diệt Boss", "Sát Thương Khủng"],
        themeColor: "#f43f5e",
        borderColor: "border-red-500/50",
        accentBg: "bg-red-950/30",
        stats: {
          specialEffects: {
            executeLowHpTarget: true,
          },
        },
      },
      {
        id: "talent_15_hu_khong",
        name: "Hư Không Độn Ảnh",
        milestoneLevel: 15,
        category: "DEFENSIVE",
        categoryLabel: "Tiên Độn Huyền Ảo",
        icon: "💨",
        summary: "+15% Tỷ Lệ Né Đòn, Dash nhận 1.5s Vô Địch và Đòn Kế Chắc Chắn Bạo Kích",
        description: "Thân hình hư ảo hóa thành tàn ảnh không gian. Tăng 15% tỷ lệ Né Tránh toàn bộ đòn đánh của địch. Mỗi khi bấm Lướt (Dash), nhận ngay 1.5 giây trạng thái Vô Địch (miễn nhiễm sát thương) và đòn tấn công kế tiếp chắc chắn 100% gây Bạo Kích.",
        combatLore: "Đến như gió thoảng, đi như hư vô, vạn trượng kiếm trận không dính bụi trần.",
        tags: ["Né Tránh", "Vô Địch Sau Dash", "Chắc Chắn Bạo Kích"],
        themeColor: "#818cf8",
        borderColor: "border-indigo-500/50",
        accentBg: "bg-indigo-950/30",
        stats: {
          dodgeChancePercent: 15,
          specialEffects: {
            voidMirageDashInvul: true,
          },
        },
      },
      {
        id: "talent_15_hon_don",
        name: "Hỗn Độn Kiếm Trận",
        milestoneLevel: 15,
        category: "UTILITY",
        categoryLabel: "Vạn Kiếm Quy Tông",
        icon: "🌠",
        summary: "+20% Sát thương, Combo kéo dài thêm 3s, mỗi 5 combo phóng Kiếm Hỗn Độn",
        description: "Hòa nhập ý niệm vào Kiếm Trận Hỗn Độn sơ khai. Tăng trực tiếp 20% tổng sát thương công kích, kéo dài thời gian duy trì thanh Liên Kích thêm 3 giây. Cứ mỗi 5 điểm Liên Kích (Combo), triệu hồi một phi kiếm Hỗn Độn tự động truy sát mục tiêu gây sát thương cực lớn.",
        combatLore: "Một kiếm sinh vạn pháp, vạn pháp quy hỗn nguyên, kiếm ý tung hoành bát hoang.",
        tags: ["Tăng Công Toàn Diện", "Combo Vĩnh Cửu", "Phi Kiếm Tự Động"],
        themeColor: "#c084fc",
        borderColor: "border-purple-500/50",
        accentBg: "bg-purple-950/30",
        stats: {
          totalAtkBonusPercent: 20,
          comboDurationBonusSec: 3,
          specialEffects: {
            chaosBladeSurge: true,
          },
        },
      },
    ],
  },

  // ================= CỘT MỐC CẤP 20 =================
  {
    level: 20,
    tierName: "Tầng 4 - Nguyên Anh Phản Phác",
    tierTitle: "Chân Nguyên Hợp Nhất",
    realmRequirement: "Đạt Cấp 20",
    description: "Ngưng tụ Nguyên Anh bất hủ, khuếch đại Phản Ứng Ngũ Hành và giữ mạng trước tuyệt cảnh.",
    color: "#34d399",
    badge: "Nguyên Anh",
    talents: [
      {
        id: "talent_20_phan_ung",
        name: "Ngũ Hành Cộng Chấn",
        milestoneLevel: 20,
        category: "OFFENSIVE",
        categoryLabel: "Bùng Nổ Phản Ứng",
        icon: "☯️",
        summary: "+45% Sát thương Phản Ứng Ngũ Hành, mỗi Phản Ứng hồi 4% HP & 6% MP",
        description: "Mỗi khi kích hoạt Phản Ứng Ngũ Hành (Băng Hỏa, Lôi Băng, Hỏa Thiêu, Quá Tải, Hấp Huyết), sát thương phản ứng tăng thêm 45% và hồi ngay 4% HP + 6% MP.",
        combatLore: "Ngũ khí triều nguyên, một chạm dẫn phát thiên địa cộng minh.",
        tags: ["Phản Ứng Ngũ Hành", "Hồi Phục", "Bùng Nổ"],
        themeColor: "#34d399",
        borderColor: "border-emerald-500/50",
        accentBg: "bg-emerald-950/30",
        stats: {
          elementalDmgBonusPercent: 15,
          specialEffects: {
            reactionSurge: true,
          },
        },
      },
      {
        id: "talent_20_bat_tu",
        name: "Bất Tử Kim Thân",
        milestoneLevel: 20,
        category: "DEFENSIVE",
        categoryLabel: "Hộ Mệnh Tuyệt Thế",
        icon: "🕊️",
        summary: "Chống đòn chí tử (còn 15% HP & bất tử 2s, CD 45s) +25 Giáp",
        description: "Khi gánh chịu sát thương chí tử, Nguyên Anh xuất khiếu hộ thân: giữ lại 15% HP tối đa, miễn nhiễm sát thương trong 2 giây và kích phát sóng đẩy lùi kẻ địch (Hồi chiêu 45s).",
        combatLore: "Nhục thân có thể tan, Nguyên Anh vĩnh viễn bất diệt.",
        tags: ["Bất Tử", "Cứu Mạng", "Phòng Ngự"],
        themeColor: "#fbbf24",
        borderColor: "border-amber-500/50",
        accentBg: "bg-amber-950/30",
        stats: {
          defBonus: 25,
          maxHpBonusPercent: 15,
          specialEffects: {
            immortalSoul: true,
          },
        },
      },
      {
        id: "talent_20_chan_nguyen",
        name: "Chân Nguyên Vĩnh Hằng",
        milestoneLevel: 20,
        category: "UTILITY",
        categoryLabel: "Bạo Phát Cực Hạn",
        icon: "🔥",
        summary: "+45% Tốc độ tích Chân Nguyên (R) & Bạo Phát kéo dài thêm +3 giây",
        description: "Tăng 45% tốc độ tích tụ nguyên khí cho Chân Nguyên Bạo Phát (R), đồng thời kéo dài thời gian trạng thái Bạo Phát từ 8 giây lên 11 giây.",
        combatLore: "Đan điền như biển, chân nguyên cuồn cuộn không bao giờ cạn.",
        tags: ["Chân Nguyên R", "Thời Gian Bạo Phát", "Linh Hoạt"],
        themeColor: "#fb7185",
        borderColor: "border-rose-500/50",
        accentBg: "bg-rose-950/30",
        stats: {
          mpCostReductionPercent: 15,
          specialEffects: {
            eternalOverdrive: true,
          },
        },
      },
    ],
  },

  // ================= CỘT MỐC CẤP 30 =================
  {
    level: 30,
    tierName: "Tầng 5 - Hóa Thần Cực Đạo",
    tierTitle: "Chí Tôn Vô Thượng",
    realmRequirement: "Đạt Cấp 30",
    description: "Bước vào cảnh giới Hóa Thần, nắm giữ pháp tắc thời gian và phá vỡ mọi hộ thuẫn.",
    color: "#f43f5e",
    badge: "Hóa Thần",
    talents: [
      {
        id: "talent_30_sat_than",
        name: "Phá Thiên Diệt Thế",
        milestoneLevel: 30,
        category: "OFFENSIVE",
        categoryLabel: "Phá Khiên Chí Mạng",
        icon: "🔱",
        summary: "+35% Sát thương lên mục tiêu có Khiên, Đang Choáng hoặc Đóng Băng",
        description: "Mọi đòn đánh và kỹ năng nhắm vào kẻ địch đang mang Khiên Hộ Thân, bị Choáng hoặc Đóng Băng đều được khuếch đại thêm 35% tổng sát thương và +25% Sát Thương Bạo Kích.",
        combatLore: "Nhất kích phá vạn pháp, khiên giáp trước mặt cũng hóa tro tàn.",
        tags: ["Phá Khiên", "Khống Chế", "Bạo Kích"],
        themeColor: "#f43f5e",
        borderColor: "border-rose-500/50",
        accentBg: "bg-rose-950/30",
        stats: {
          critDmgBonus: 25,
          specialEffects: {
            shatterMastery: true,
          },
        },
      },
      {
        id: "talent_30_linh_hai",
        name: "Linh Hải Vô Tận",
        milestoneLevel: 30,
        category: "DEFENSIVE",
        categoryLabel: "Vạn Pháp Bất Xâm",
        icon: "💠",
        summary: "+20% Tổng Công, +15% Giảm Hồi Chiêu & +10% Né Tránh",
        description: "Dung hợp thần hồn với thiên địa, tăng toàn diện 20% Tổng Sát Thương, giảm 15% Hồi Chiêu mọi kỹ năng và tăng 10% tỷ lệ Né Tránh đòn địch.",
        combatLore: "Thân ở trong gió, hồn hòa trong mây, muôn chiêu không chạm tới áo.",
        tags: ["Toàn Diện", "Giảm Hồi Chiêu", "Né Tránh"],
        themeColor: "#38bdf8",
        borderColor: "border-cyan-500/50",
        accentBg: "bg-cyan-950/30",
        stats: {
          totalAtkBonusPercent: 20,
          cooldownReductionPercent: 15,
          dodgeChancePercent: 10,
          specialEffects: {},
        },
      },
      {
        id: "talent_30_hu_anh",
        name: "Hư Ảnh Liên Hoàn",
        milestoneLevel: 30,
        category: "UTILITY",
        categoryLabel: "Thời Gian Đảo Ngược",
        icon: "⏳",
        summary: "30% Tỷ lệ Kỹ Năng (K/L/I) hoàn lại hồi chiêu ngay lập tức",
        description: "Khi thi triển Chiêu 1 (K), Tuyệt Kỹ (L) hoặc Thần Thông (I), có 30% xác suất kích hoạt Hư Ảnh Liên Hoàn giúp chiêu thức vừa dùng hoàn tất hồi chiêu tức thì.",
        combatLore: "Một niệm sinh hai ảnh, liên chiêu bất tuyệt phá nát càn khôn.",
        tags: ["Làm Mới Chiêu", "Liên Chiêu", "Cơ Hội"],
        themeColor: "#a855f7",
        borderColor: "border-purple-500/50",
        accentBg: "bg-purple-950/30",
        stats: {
          critRateBonus: 8,
          specialEffects: {
            echoCooldownReset: true,
          },
        },
      },
    ],
  },

  // ================= CỘT MỐC CẤP 45 =================
  {
    level: 45,
    tierName: "Tầng 6 - Hợp Thể Nhập Vi",
    tierTitle: "Nhân Kiếm Hợp Nhất",
    realmRequirement: "Đạt Hợp Thể Kỳ (Cấp 45)",
    description: "Nguyên Thần hòa cùng nhục thân, mỗi chiêu thức đều mang theo uy áp của thiên địa pháp tắc.",
    color: "#38bdf8",
    badge: "Hợp Thể",
    talents: [
      {
        id: "talent_45_kiem_tam",
        name: "Vô Song Kiếm Tâm",
        milestoneLevel: 45,
        category: "OFFENSIVE",
        categoryLabel: "Thần Sát Độc Tôn",
        icon: "🗡️",
        summary: "+18% Tổng Công, +10% Bạo Kích & +25% ST Bạo Kích",
        description: "Ngưng tụ kiếm tâm thanh tịnh, chém xuyên hộ thuẫn của yêu ma cao cấp. Tăng 18% Tổng Tấn Công, +10% Tỷ Lệ Bạo Kích và +25% Sát Thương Bạo Kích.",
        combatLore: "Kiếm tâm thông minh, vạn giáp nan phòng.",
        tags: ["Tổng Công", "Bạo Kích", "Hợp Thể"],
        themeColor: "#f59e0b",
        borderColor: "border-amber-500/50",
        accentBg: "bg-amber-950/30",
        stats: {
          totalAtkBonusPercent: 18,
          critRateBonus: 10,
          critDmgBonus: 25,
          specialEffects: {},
        },
      },
      {
        id: "talent_45_thai_son",
        name: "Thái Sơn Bất Chuyển",
        milestoneLevel: 45,
        category: "DEFENSIVE",
        categoryLabel: "Trấn Nhạc Hộ Thể",
        icon: "⛰️",
        summary: "+30% Max HP, +65 Giáp & +8% Hút Máu",
        description: "Thể phách kiên cố tựa Thái Sơn ngàn năm bất động, hấp thụ tinh huyết chiến trường. Tăng 30% Máu tối đa, +65 Giáp và +8% Hút Máu mỗi đòn đánh.",
        combatLore: "Vạn kiếp bất ma, thân như cự nhạc.",
        tags: ["Sinh Lực", "Phòng Ngự", "Hút Máu"],
        themeColor: "#10b981",
        borderColor: "border-emerald-500/50",
        accentBg: "bg-emerald-950/30",
        stats: {
          maxHpBonusPercent: 30,
          defBonus: 65,
          lifestealPercent: 8,
          specialEffects: {},
        },
      },
      {
        id: "talent_45_thien_hanh",
        name: "Thiên Hành Vô Ngại",
        milestoneLevel: 45,
        category: "UTILITY",
        categoryLabel: "Tốc Hành Thần Pháp",
        icon: "🌪️",
        summary: "-18% Hồi Chiêu, +18% Tốc Chạy & +12% Né Tránh",
        description: "Thân pháp dung nhập thanh phong, xuất chiêu không dấu vết. Giảm 18% hồi chiêu mọi kỹ năng, +18% tốc độ di chuyển và +12% Né Tránh.",
        combatLore: "Đạp gió lướt mây, thoắt ẩn thoắt hiện.",
        tags: ["Giảm Hồi Chiêu", "Tốc Chạy", "Né Tránh"],
        themeColor: "#38bdf8",
        borderColor: "border-sky-500/50",
        accentBg: "bg-sky-950/30",
        stats: {
          cooldownReductionPercent: 18,
          moveSpeedBonusPercent: 18,
          dodgeChancePercent: 12,
          specialEffects: {},
        },
      },
    ],
  },

  // ================= CỘT MỐC CẤP 60 =================
  {
    level: 60,
    tierName: "Tầng 7 - Đại Thừa Phá Hư",
    tierTitle: "Chạm Ngưỡng Thiên Đạo",
    realmRequirement: "Đạt Đại Thừa Kỳ (Cấp 60)",
    description: "Linh lực đạt tới Đại Thừa viên mãn, đủ sức chống lại áp lực từ Thiên Đạo và các Thượng Cổ Yêu Vương.",
    color: "#c084fc",
    badge: "Đại Thừa",
    talents: [
      {
        id: "talent_60_thien_phat",
        name: "Thiên Phạt Lôi Đình",
        milestoneLevel: 60,
        category: "OFFENSIVE",
        categoryLabel: "Lôi Đình Vạn Quân",
        icon: "🌩️",
        summary: "+35% Sát Thương Nguyên Tố & +35% ST Bạo Kích",
        description: "Mỗi chiêu thức dẫn động thiên lôi giáng xuống, khuếch đại 35% toàn bộ Sát Thương Nguyên Tố và +35% Sát Thương Bạo Kích.",
        combatLore: "Thay trời hành đạo, lôi đình chấn nát yêu tà.",
        tags: ["Nguyên Tố", "ST Bạo Kích", "Đại Thừa"],
        themeColor: "#f43f5e",
        borderColor: "border-rose-500/50",
        accentBg: "bg-rose-950/30",
        stats: {
          elementalDmgBonusPercent: 35,
          critDmgBonus: 35,
          specialEffects: {},
        },
      },
      {
        id: "talent_60_huyen_vu",
        name: "Huyền Vũ Trường Sinh",
        milestoneLevel: 60,
        category: "DEFENSIVE",
        categoryLabel: "Bất Diệt Linh Giáp",
        icon: "🐢",
        summary: "+40% Max HP, +110 Giáp & +10% Né Tránh",
        description: "Kế thừa thần lực Huyền Vũ hộ thể, tăng 40% Máu tối đa, +110 Giáp và +10% Né Tránh trước mọi đòn tập kích.",
        combatLore: "Đông hải Huyền Vũ trấn thế, vạn công bất phá.",
        tags: ["Max HP", "Giáp Cao", "Né Tránh"],
        themeColor: "#14b8a6",
        borderColor: "border-teal-500/50",
        accentBg: "bg-teal-950/30",
        stats: {
          maxHpBonusPercent: 40,
          defBonus: 110,
          dodgeChancePercent: 10,
          specialEffects: {},
        },
      },
      {
        id: "talent_60_thai_cuc",
        name: "Thái Cực Luân Hồi",
        milestoneLevel: 60,
        category: "UTILITY",
        categoryLabel: "Âm Dương Điều Hòa",
        icon: "☯️",
        summary: "-22% Tiêu Hao MP, -15% Hồi Chiêu & +12% Hút Máu",
        description: "Âm dương tương sinh tuần hoàn bất tận. Giảm 22% tiêu hao MP, giảm 15% hồi chiêu và chuyển hóa 12% sát thương thành sinh lực.",
        combatLore: "Sinh sinh bất tức, lực kiệt lại đầy.",
        tags: ["Tiết Kiệm MP", "Hồi Chiêu", "Hút Máu"],
        themeColor: "#a855f7",
        borderColor: "border-purple-500/50",
        accentBg: "bg-purple-950/30",
        stats: {
          mpCostReductionPercent: 22,
          cooldownReductionPercent: 15,
          lifestealPercent: 12,
          specialEffects: {},
        },
      },
    ],
  },

  // ================= CỘT MỐC CẤP 80 =================
  {
    level: 80,
    tierName: "Tầng 8 - Độ Kiếp Nghịch Thiên",
    tierTitle: "Nghịch Lôi Đoạt Mệnh",
    realmRequirement: "Đạt Độ Kiếp Kỳ (Cấp 80)",
    description: "Vượt qua tám tầng thiên kiếp, luyện hóa lôi kiếp thành thần thông bản mệnh.",
    color: "#fb7185",
    badge: "Độ Kiếp",
    talents: [
      {
        id: "talent_80_cuu_kieu",
        name: "Cửu Tiêu Trảm Thần",
        milestoneLevel: 80,
        category: "OFFENSIVE",
        categoryLabel: "Nghịch Thiên Nhất Kích",
        icon: "🔥",
        summary: "+25% Tổng Công, +12% Bạo Kích & +45% ST Bạo Kích",
        description: "Tụ linh lực Cửu Tiêu vào mũi kiếm, gia tăng 25% Tổng Tấn Công, +12% Tỷ Lệ Bạo Kích và +45% Sát Thương Bạo Kích.",
        combatLore: "Một kiếm nghịch thiên, chém tan kiếp vân.",
        tags: ["Tổng Công", "Bạo Kích", "Độ Kiếp"],
        themeColor: "#fb7185",
        borderColor: "border-rose-500/50",
        accentBg: "bg-rose-950/30",
        stats: {
          totalAtkBonusPercent: 25,
          critRateBonus: 12,
          critDmgBonus: 45,
          specialEffects: {},
        },
      },
      {
        id: "talent_80_kim_lien",
        name: "Cửu Phẩm Kim Liên",
        milestoneLevel: 80,
        category: "DEFENSIVE",
        categoryLabel: "Liên Hoa Hộ Mệnh",
        icon: "🪷",
        summary: "+50% Max HP, +160 Giáp & +10% Hút Máu",
        description: "Chín cánh Kim Liên tỏa sáng hộ thân trong biển lôi kiếp. Tăng 50% Máu tối đa, +160 Giáp và +10% Hút Máu.",
        combatLore: "Kim liên nở rộ giữa lôi trì, bất nhiễm hồng trần.",
        tags: ["Sinh Mệnh", "Giáp Trụ", "Hút Máu"],
        themeColor: "#fbbf24",
        borderColor: "border-amber-500/50",
        accentBg: "bg-amber-950/30",
        stats: {
          maxHpBonusPercent: 50,
          defBonus: 160,
          lifestealPercent: 10,
          specialEffects: {},
        },
      },
      {
        id: "talent_80_dao_quang",
        name: "Đạo Quang Phổ Chiếu",
        milestoneLevel: 80,
        category: "UTILITY",
        categoryLabel: "Vạn Pháp Thông Minh",
        icon: "✨",
        summary: "+40% ST Nguyên Tố, -18% Hồi Chiêu & +3s Duy Trì Combo",
        description: "Lĩnh ngộ căn nguyên Ngũ Hành thượng cổ: tăng 40% Sát Thương Nguyên Tố, giảm 18% hồi chiêu và kéo dài liên kích thêm 3 giây.",
        combatLore: "Một đạo quang chiếu rọi ngũ hành, muôn chiêu tự hợp.",
        tags: ["Nguyên Tố", "Hồi Chiêu", "Combo"],
        themeColor: "#22d3ee",
        borderColor: "border-cyan-500/50",
        accentBg: "bg-cyan-950/30",
        stats: {
          elementalDmgBonusPercent: 40,
          cooldownReductionPercent: 18,
          comboDurationBonusSec: 3,
          specialEffects: {},
        },
      },
    ],
  },

  // ================= CỘT MỐC CẤP 100 =================
  {
    level: 100,
    tierName: "Tầng 9 - Phi Thăng Chí Tôn",
    tierTitle: "Chân Tiên Đăng Đỉnh",
    realmRequirement: "Đạt Phi Thăng Cảnh (Cấp 100)",
    description: "Siêu thoát phàm trần, bước chân vào cảnh giới Chân Tiên. Ba đại đạo tối thượng mở ra trước mắt.",
    color: "#facc15",
    badge: "Phi Thăng",
    talents: [
      {
        id: "talent_100_de_nhat",
        name: "Chí Tôn Kiếm Đế",
        milestoneLevel: 100,
        category: "OFFENSIVE",
        categoryLabel: "Tuyệt Thế Kiếm Tôn",
        icon: "👑",
        summary: "+35% Tổng Công, +15% Bạo Kích & +60% ST Bạo Kích",
        description: "Đỉnh phong kiếm đạo chư thiên: tăng 35% Tổng Tấn Công, +15% Tỷ Lệ Bạo Kích và +60% Sát Thương Bạo Kích.",
        combatLore: "Nhất kiếm định càn khôn, chư thiên cộng tôn.",
        tags: ["Phi Thăng", "Tối Thượng Công", "Kiếm Đế"],
        themeColor: "#facc15",
        borderColor: "border-yellow-400/60",
        accentBg: "bg-yellow-950/35",
        stats: {
          totalAtkBonusPercent: 35,
          critRateBonus: 15,
          critDmgBonus: 60,
          specialEffects: {},
        },
      },
      {
        id: "talent_100_hong_mong",
        name: "Hồng Mông Bất Diệt",
        milestoneLevel: 100,
        category: "DEFENSIVE",
        categoryLabel: "Tiên Thể Vĩnh Hằng",
        icon: "🛡️",
        summary: "+65% Max HP, +240 Giáp & +15% Né Tránh",
        description: "Nhục thân thành thánh giữa khí Hồng Mông sơ khai. Tăng 65% Máu tối đa, +240 Giáp và +15% Né Tránh.",
        combatLore: "Thân hợp Hồng Mông, nhật nguyệt đồng thọ.",
        tags: ["Phi Thăng", "Bất Diệt", "Thánh Thể"],
        themeColor: "#34d399",
        borderColor: "border-emerald-400/60",
        accentBg: "bg-emerald-950/35",
        stats: {
          maxHpBonusPercent: 65,
          defBonus: 240,
          dodgeChancePercent: 15,
          specialEffects: {},
        },
      },
      {
        id: "talent_100_vo_cuc",
        name: "Vô Cực Đạo Tổ",
        milestoneLevel: 100,
        category: "UTILITY",
        categoryLabel: "Chưởng Khống Pháp Tắc",
        icon: "🌌",
        summary: "+50% ST Nguyên Tố, -20% Hồi Chiêu & +15% Hút Máu",
        description: "Nắm giữ pháp tắc luân chuyển vô cực: +50% Sát Thương Nguyên Tố, giảm 20% Hồi Chiêu và +15% Hút Máu liên tục.",
        combatLore: "Vô cực sinh thái cực, vạn pháp quy tông.",
        tags: ["Phi Thăng", "Pháp Tắc", "Vô Cực"],
        themeColor: "#c084fc",
        borderColor: "border-purple-400/60",
        accentBg: "bg-purple-950/35",
        stats: {
          elementalDmgBonusPercent: 50,
          cooldownReductionPercent: 20,
          lifestealPercent: 15,
          specialEffects: {},
        },
      },
    ],
  },
];

// Array containing all available free talents across milestones
export const ALL_FREE_TALENTS: PassiveTalent[] = TALENT_MILESTONES.flatMap((m) => m.talents);

// Helper to look up a talent by ID
export function getTalentById(id: string): PassiveTalent | undefined {
  for (const milestone of TALENT_MILESTONES) {
    const found = milestone.talents.find((t) => t.id === id);
    if (found) return found;
  }
  return undefined;
}

// Aggregated bonuses derived from selected talents
export interface AggregatedTalentBonuses {
  critRateBonus: number;
  critDmgBonus: number;
  maxHpBonusPercent: number;
  defBonus: number;
  moveSpeedBonusPercent: number;
  mpCostReductionPercent: number;
  lifestealPercent: number;
  elementalDmgBonusPercent: number;
  cooldownReductionPercent: number;
  dodgeChancePercent: number;
  totalAtkBonusPercent: number;
  comboDurationBonusSec: number;
  // Special flags
  cuongBaoSplash: boolean;
  undyingAegisLowHp: boolean;
  spiritOnHitRegen: boolean;
  bloodFiendBerserkOnKill: boolean;
  diamondShieldInterval: boolean;
  elementalSuperCounter: boolean;
  executeLowHpTarget: boolean;
  voidMirageDashInvul: boolean;
  chaosBladeSurge: boolean;
  reactionSurge: boolean;
  immortalSoul: boolean;
  eternalOverdrive: boolean;
  echoCooldownReset: boolean;
  shatterMastery: boolean;
  // Selected talent list
  activeTalents: PassiveTalent[];
}

export function calculateTalentBonuses(
  selectedTalents?: Record<number, string>
): AggregatedTalentBonuses {
  const result: AggregatedTalentBonuses = {
    critRateBonus: 0,
    critDmgBonus: 0,
    maxHpBonusPercent: 0,
    defBonus: 0,
    moveSpeedBonusPercent: 0,
    mpCostReductionPercent: 0,
    lifestealPercent: 0,
    elementalDmgBonusPercent: 0,
    cooldownReductionPercent: 0,
    dodgeChancePercent: 0,
    totalAtkBonusPercent: 0,
    comboDurationBonusSec: 0,
    cuongBaoSplash: false,
    undyingAegisLowHp: false,
    spiritOnHitRegen: false,
    bloodFiendBerserkOnKill: false,
    diamondShieldInterval: false,
    elementalSuperCounter: false,
    executeLowHpTarget: false,
    voidMirageDashInvul: false,
    chaosBladeSurge: false,
    reactionSurge: false,
    immortalSoul: false,
    eternalOverdrive: false,
    echoCooldownReset: false,
    shatterMastery: false,
    activeTalents: [],
  };

  if (!selectedTalents) return result;

  for (const levelStr of Object.keys(selectedTalents)) {
    const talentId = selectedTalents[Number(levelStr)];
    if (!talentId) continue;
    const talent = getTalentById(talentId);
    if (!talent) continue;

    result.activeTalents.push(talent);

    if (talent.stats.critRateBonus) result.critRateBonus += talent.stats.critRateBonus;
    if (talent.stats.critDmgBonus) result.critDmgBonus += talent.stats.critDmgBonus;
    if (talent.stats.maxHpBonusPercent) result.maxHpBonusPercent += talent.stats.maxHpBonusPercent;
    if (talent.stats.defBonus) result.defBonus += talent.stats.defBonus;
    if (talent.stats.moveSpeedBonusPercent) result.moveSpeedBonusPercent += talent.stats.moveSpeedBonusPercent;
    if (talent.stats.mpCostReductionPercent) result.mpCostReductionPercent += talent.stats.mpCostReductionPercent;
    if (talent.stats.lifestealPercent) result.lifestealPercent += talent.stats.lifestealPercent;
    if (talent.stats.elementalDmgBonusPercent) result.elementalDmgBonusPercent += talent.stats.elementalDmgBonusPercent;
    if (talent.stats.cooldownReductionPercent) result.cooldownReductionPercent += talent.stats.cooldownReductionPercent;
    if (talent.stats.dodgeChancePercent) result.dodgeChancePercent += talent.stats.dodgeChancePercent;
    if (talent.stats.totalAtkBonusPercent) result.totalAtkBonusPercent += talent.stats.totalAtkBonusPercent;
    if (talent.stats.comboDurationBonusSec) result.comboDurationBonusSec += talent.stats.comboDurationBonusSec;

    // Special flags
    if (talent.stats.specialEffects.cuongBaoSplash) result.cuongBaoSplash = true;
    if (talent.stats.specialEffects.undyingAegisLowHp) result.undyingAegisLowHp = true;
    if (talent.stats.specialEffects.spiritOnHitRegen) result.spiritOnHitRegen = true;
    if (talent.stats.specialEffects.bloodFiendBerserkOnKill) result.bloodFiendBerserkOnKill = true;
    if (talent.stats.specialEffects.diamondShieldInterval) result.diamondShieldInterval = true;
    if (talent.stats.specialEffects.elementalSuperCounter) result.elementalSuperCounter = true;
    if (talent.stats.specialEffects.executeLowHpTarget) result.executeLowHpTarget = true;
    if (talent.stats.specialEffects.voidMirageDashInvul) result.voidMirageDashInvul = true;
    if (talent.stats.specialEffects.chaosBladeSurge) result.chaosBladeSurge = true;
    if (talent.stats.specialEffects.reactionSurge) result.reactionSurge = true;
    if (talent.stats.specialEffects.immortalSoul) result.immortalSoul = true;
    if (talent.stats.specialEffects.eternalOverdrive) result.eternalOverdrive = true;
    if (talent.stats.specialEffects.echoCooldownReset) result.echoCooldownReset = true;
    if (talent.stats.specialEffects.shatterMastery) result.shatterMastery = true;
  }

  return result;
}

// Check if player has unlocked a milestone tier but hasn't selected a talent for it yet
export function getUnclaimedMilestones(
  currentLevel: number,
  selectedTalents?: Record<number, string>
): number[] {
  const unclaimed: number[] = [];
  const milestones: TalentMilestoneLevel[] = [5, 10, 15, 20, 30, 45, 60, 80, 100];
  for (const lvl of milestones) {
    if (currentLevel >= lvl) {
      if (!selectedTalents || !selectedTalents[lvl]) {
        unclaimed.push(lvl);
      }
    }
  }
  return unclaimed;
}

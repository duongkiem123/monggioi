// Hệ Thống "Thiên Phú Tự Tại" (Inherent Free Talents System)
// Cho phép nhân vật chọn 1 trong 3 kỹ năng bị động tại các cột mốc cấp độ (Lv 5, 10, 15)

export type TalentCategory = "OFFENSIVE" | "DEFENSIVE" | "UTILITY";

export interface PassiveTalent {
  id: string;
  name: string;
  milestoneLevel: 5 | 10 | 15 | 20 | 30;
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
    critRateBonus?: number; // e.g. 0.12 = +12%
    critDmgBonus?: number; // e.g. 0.35 = +35%
    maxHpBonusPercent?: number; // e.g. 0.25 = +25%
    defBonus?: number; // e.g. 20
    moveSpeedBonusPercent?: number; // e.g. 0.15 = +15%
    mpCostReductionPercent?: number; // e.g. 0.25 = 25%
    lifestealPercent?: number; // e.g. 0.10 = 10%
    elementalDmgBonusPercent?: number; // e.g. 0.25 = +25%
    cooldownReductionPercent?: number; // e.g. 0.20 = 20%
    dodgeChancePercent?: number; // e.g. 0.15 = 15%
    totalAtkBonusPercent?: number; // e.g. 0.20 = +20%
    comboDurationBonusSec?: number; // e.g. 3s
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
  level: 5 | 10 | 15 | 20 | 30;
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
          critRateBonus: 0.12,
          critDmgBonus: 0.35,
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
          maxHpBonusPercent: 0.25,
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
          mpCostReductionPercent: 0.25,
          moveSpeedBonusPercent: 0.15,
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
          lifestealPercent: 0.10,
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
          elementalDmgBonusPercent: 0.25,
          cooldownReductionPercent: 0.20,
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
          dodgeChancePercent: 0.15,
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
          totalAtkBonusPercent: 0.20,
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
  const milestones = [5, 10, 15, 20, 30];
  for (const lvl of milestones) {
    if (currentLevel >= lvl) {
      if (!selectedTalents || !selectedTalents[lvl]) {
        unclaimed.push(lvl);
      }
    }
  }
  return unclaimed;
}

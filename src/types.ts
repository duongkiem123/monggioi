/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum ElementType {
  KIM = "KIM", // Metal / Kiếm Tu
  MOC = "MOC", // Wood / Y Tu
  THUY = "THUY", // Water / Pháp Sư
  HOA = "HOA", // Fire / Khí Sư
  THO = "THO", // Earth / Trận Sư
}

export enum Rarity {
  THUONG = "THUONG", // Common (White)
  PHU_TRAM = "PHU_TRAM", // Phù Trầm (Low-tier)
  TOT = "TOT", // Uncommon (Green)
  HIEM = "HIEM", // Rare (Blue)
  HUYEN_THOAI = "HUYEN_THOAI", // Legendary (Gold)
  THAN_THOAI = "THAN_THOAI", // Mythic (Red/Rainbow)
}

export enum EquipmentSlotType {
  VU_KHI = "VU_KHI", // 1. Vũ khí
  MU = "MU", // 2. Mũ
  AO = "AO", // 3. Áo
  DAI_LUNG = "DAI_LUNG", // 4. Đai lưng
  BAO_TAY = "BAO_TAY", // 5. Bao tay
  GIAY = "GIAY", // 6. Giày
  DAY_CHUYEN = "DAY_CHUYEN", // 7. Vòng cổ
  NHAN = "NHAN", // 8. Nhẫn trái
  NHAN_2 = "NHAN_2", // 9. Nhẫn phải
  NGOC_BOI = "NGOC_BOI", // 10. Ngọc bội
  PHI_PHONG = "PHI_PHONG", // 11. Phi phong
  QUAN_AN = "QUAN_AN", // 12. Quan ấn
  THU_CUOI = "THU_CUOI", // 13. Thú cưỡi
  PHAP_BAO_1 = "PHAP_BAO_1",
  PHAP_BAO_2 = "PHAP_BAO_2",
}

export type SectName = "Thiếu Lâm" | "Cái Bang" | "Đường Môn" | "Nga My" | "Hoa Sơn";

export interface ItemLine {
  id: number;
  label: string;
  statName: string;
  statValue: number;
  isHidden: boolean;
  isActivated?: boolean;
  tier?: "THUONG" | "TOT" | "XUAT_SAC";
  specialTag?: string; // "Ký ức Huyền Thoại"
}

export interface ItemImprint {
  id: string;
  name: string;
  element: ElementType;
  statType: "PENETRATION" | "LIFESTEAL" | "CRIT_DMG" | "BOSS_SLAYER" | "IRON_WALL";
  value: number;
  secondaryType?: "FIRE_DMG" | "MP_STEAL" | "CD_REDUCE" | "DAMAGE_REDUCE";
  secondaryValue?: number;
  icon: string;
  desc: string;
}

export interface SocketedGemData {
  id: string;
  gemType: "KIM_CUONG" | "THANH_MOC" | "BANG_TAM" | "XICH_DIEM" | "HAU_THO";
  name: string;
  element: ElementType;
  tier: number;
  icon: string;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  critPctBonus: number;
  specialStatLabel: string;
  specialStatType: "PENETRATION" | "LIFESTEAL" | "CD_REDUCE" | "CRIT_DMG" | "DAMAGE_REDUCE";
  specialStatValue: number;
}

export interface Item {
  id: string;
  name: string;
  slot: EquipmentSlotType;
  rarity: Rarity;
  element: ElementType;
  level: number; // Enhancement level (+0, +1, +2...)
  atk: number;
  def: number;
  hp: number;
  crit: number;
  description: string;
  iconName: string; // Lucide icon or custom drawing ID
  icon?: string;
  thanThucCost?: number; // Thần Thức cost for treasures
  lines?: ItemLine[];
  isLocked?: boolean; // Tủy Đồ (Khóa Dòng)
  quantity?: number; // Stack quantity in inventory
  stackCount?: number; // Stack count alias
  elementalEssenceBonus?: { element: ElementType; stat: string; bonusPercent: number }; // Crafting essence bonus
  imprint?: ItemImprint; // Khắc Linh Ấn (Equipment Rune Imprint)
  socketedGem?: SocketedGemData; // Khảm Bảo Ngọc Ngũ Hành
  inLoiLinhPouch?: boolean; // Hòm đồ riêng Túi Đựng Lôi Linh
  isLoiLinhItem?: boolean; // Vật phẩm thuộc hệ Lôi Kiếp
  setId?: string; // ID bộ trang bị danh môn (Set Bonus)
  setName?: string; // Tên bộ trang bị danh môn
}

export interface SkillMasteryData {
  level: number; // 1 to 20 (max 20)
  xp: number;    // current XP towards next mastery level
}

export interface Skill {
  id: string;
  name: string;
  type: "ACTIVE" | "PASSIVE";
  description: string;
  cooldown: number; // in seconds
  mpCost: number;
  damageMultiplier: number;
  unlockedAt: number; // Level required
}

export type QuestCategory = "MAIN" | "SECT" | "DAILY" | "ENCOUNTER";

export type QuestEventType =
  | "KILL"
  | "COLLECT"
  | "ENHANCE"
  | "BOSS_KILL"
  | "REACH_LEVEL"
  | "ENCOUNTER"
  | "STORY";

export interface QuestObjective {
  event: QuestEventType;
  filter?: {
    mapId?: string;
    enemyNameMatch?: string;
    element?: ElementType;
    bossId?: string;
    resource?: "HERBS" | "STONES" | "GOLD";
    encounterId?: string;
    nodeId?: string;
  };
  count: number;
}

export type EnemyCombatRole = "VANGUARD" | "CASTER" | "ASSASSIN" | "WARDEN";

export interface Quest {
  id: string;
  category?: QuestCategory;
  title: string;
  description: string;
  targetType: "KILL" | "COLLECT" | "LEVEL_UP" | "BOSS" | "ENHANCE" | "ENCOUNTER" | "STORY";
  targetName: string;
  targetCount: number;
  currentCount: number;
  objective?: QuestObjective;
  rewardExp: number;
  rewardGold: number;
  rewardStones: number;
  rewardItem?: boolean;
  status: "IN_PROGRESS" | "COMPLETED" | "CLAIMED";
  elementRequirement?: ElementType;
}

export interface PlayerStats {
  name: string;
  element: ElementType;
  title: string;
  level: number; // 0 = Luyện Thể, 1 = Luyện Khí Tầng 1 ... 10 = Luyện Khí Tầng 10
  exp: number;
  maxExp: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  gold: number;
  stones: number; // Enhancement stones (Đá Cường Hóa)
  herbs: number; // Herbs for Alchemy (Linh Dược)
  elementPoints: Record<ElementType, number>;
  baseAtk: number;
  baseDef: number;
  baseCrit: number; // decimal (0.1 = 10%)
  unassignedPoints: number; // Attributes distribution
  congPhapLevels: {
    atk: number;
    hp: number;
    def: number;
    crit: number;
  };
  equippedPetId?: string; // Equipped spirit companion
  thanThucCapacity: number; // Max capacity constraint for treasures
  unlockedActiveSkills?: string[]; // IDs of unlocked active skills from Cong Phap tree
  equippedActiveSkillId?: string; // Currently equipped active skill ID from Cong Phap tree
  defeatedBossIds?: string[]; // IDs of defeated bosses for the Bestiary
  bossKillsCount?: Record<string, number>; // Total kills per boss
  bossDefeatLogs?: BossDefeatLog[]; // History of boss kills
  claimedMilestoneIds?: string[]; // Milestones already claimed
  skillMastery?: Record<string, SkillMasteryData>; // Mastery levels and XP per active skill
  daLoiKiep?: number; // Đá Lôi Kiếp dùng để mở khóa Thần Thông Lôi Phạt
  linhHachLoi?: number; // Linh Hạch Lôi rơi từ Boss Lôi Kiếp thứ 2 dùng để nâng cấp kỹ năng chủ động
  activeSkillEnhancements?: Record<string, number>; // Bonus level enhancements from Linh Hạch Lôi
  selectedTalents?: Record<number, string>; // Thiên Phú Tự Tại: passive talent choices at milestones
}

export interface BossDefeatLog {
  id: string;
  bossId: string;
  bossName: string;
  timestamp: number;
  exp: number;
  gold: number;
  stones: number;
  herbs: number;
  itemsDropped: { name: string; rarity: Rarity }[];
}

export interface LinhCanConfig {
  element: ElementType;
  title: string;
  className: string;
  weapon: string;
  color: string; // Tailwind color class or hex
  glowColor: string;
  description: string;
  startingSkill: Skill;
  passiveSkill: Skill;
  ultimateSkill: Skill;
  initialPoints: Record<ElementType, number>;
}

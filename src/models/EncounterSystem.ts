/**
 * Random Encounter System (Sự Kiện Kỳ Ngộ Ngẫu Nhiên)
 */

export interface EncounterChoice {
  id: string;
  text: string;
  reqText?: string;
  outcomeText: string;
  rewards?: {
    gold?: number;
    exp?: number;
    stones?: number;
    herbs?: number;
    hpPills?: number;
    companionId?: string;
    librarySecretId?: string;
  };
  penalty?: {
    hpPercentLoss?: number;
    goldLoss?: number;
  };
}

export interface EncounterEvent {
  id: string;
  title: string;
  icon: string;
  description: string;
  locationName: string;
  choices: EncounterChoice[];
}

export const ENCOUNTER_POOL: EncounterEvent[] = [
  {
    id: "enc_cao_nhan",
    title: "Kỳ Ngộ: Cao Nhân Truyền Công",
    icon: "🧘‍♂️",
    description: "Bạn gặp một lão nhân râu tóc bạc phơ đang ngồi xếp bằng trên tảng đá lớn. Lão hé mắt nhìn bạn với ánh mắt đầy thấu hiểu.",
    locationName: "Đỉnh Núi Linh Khí",
    choices: [
      {
        id: "choice_1",
        text: "Kính cẩn bái tạ và thỉnh giáo khẩu quyết tu luyện",
        outcomeText: "Cao nhân gật đầu khen ngợi ngộ tính của bạn, dùng ngón tay chỉ vào trán bạn truyền thụ 300 EXP và 2 Đá Cường Hóa!",
        rewards: { exp: 300, stones: 2 },
      },
      {
        id: "choice_2",
        text: "Mời lão nhân thưởng thức đan dược trị thương",
        reqText: "Cần 1 Linh Đan Trị Thương",
        outcomeText: "Cao nhân cảm động trước lòng hiếu kính, trao cho bạn cuốn bí kíp võ học thượng thừa!",
        rewards: { librarySecretId: "sec_4", exp: 150 },
      },
      {
        id: "choice_3",
        text: "Cúi chào rồi xin phép quay đi",
        outcomeText: "Bạn lặng lẽ rời đi, không quấy rỗ tĩnh tu của tiền bối.",
      },
    ],
  },
  {
    id: "enc_cuu_my_nhan",
    title: "Kỳ Ngộ: Mỹ Nhân Lâm Nạn",
    icon: "🧝‍♀️",
    description: "Bên ven đường, một thiếu nữ áo xanh bị ma thú vây hãm, hơi thở yếu ớt vì trúng độc.",
    locationName: "Rừng Sương Mù",
    choices: [
      {
        id: "choice_1",
        text: "Rút kiếm lao vào đánh đuổi ma thú cứu người!",
        outcomeText: "Bạn dũng cảm tiêu diệt ma thú. Thiếu nữ hóa ra là Lục Môn Yến, nàng trao tặng bạn 500 Vàng và 3 Thảo Dược quý!",
        rewards: { gold: 500, herbs: 3, exp: 200 },
      },
      {
        id: "choice_2",
        text: "Mời nàng gia nhập đội ngũ cùng hành tẩu giang hồ",
        outcomeText: "Thiếu nữ cảm động đồng ý trở thành đồng đội của bạn!",
        rewards: { companionId: "comp_phuong_tuyet_bang", gold: 200 },
      },
      {
        id: "choice_3",
        text: "Đứng xa quan sát né tránh phiền phức",
        outcomeText: "Bạn rời đi né tránh rủi ro.",
      },
    ],
  },
  {
    id: "enc_dong_phu",
    title: "Kỳ Ngộ: Khám Phá Thượng Cổ Động Phủ",
    icon: "🏛️",
    description: "Bạn vô tình phát hiện lối vào một động phủ cổ xưa phủ đầy rêu phong và phù ấn linh quang ẩn hiện.",
    locationName: "Vạn Sâm Cốc",
    choices: [
      {
        id: "choice_1",
        text: "Vận công phá giải phù ấn tiến vào tìm kho báu",
        outcomeText: "Cạm bẫy linh khí nổ tung khiến bạn mất 15% HP, nhưng bên trong là một rương đầy Vàng và Đá Cường Hóa!",
        rewards: { gold: 800, stones: 5 },
        penalty: { hpPercentLoss: 15 },
      },
      {
        id: "choice_2",
        text: "Dùng linh cảm cẩn thận dò dẫm từng bước",
        outcomeText: "Bạn né tránh thành công mọi bẫy ngầm, an toàn thu được 400 Vàng và 2 Dược Đan!",
        rewards: { gold: 400, hpPills: 2 },
      },
      {
        id: "choice_3",
        text: "Ghi chép vị trí và không mạo hiểm",
        outcomeText: "Bạn rút lui an toàn.",
      },
    ],
  },
  {
    id: "enc_suoi_tien",
    title: "Kỳ Ngộ: Suối Tiên Tụ Linh",
    icon: "🌊",
    description: "Một dòng suối linh tuyền bốc hơi nghi ngút, phản chiếu ánh sáng ngũ sắc diệu kỳ.",
    locationName: "U Mê Cốc",
    choices: [
      {
        id: "choice_1",
        text: "Bước xuống suối ngâm mình tu luyện 1 giờ",
        outcomeText: "Linh khí tinh khiết gột rửa kinh mạch! Bạn nhận 400 EXP và hồi phục hoàn toàn HP/MP!",
        rewards: { exp: 400 },
      },
      {
        id: "choice_2",
        text: "Múc nước suối làm trà linh dược",
        outcomeText: "Nước suối làm ngưng đọng linh khí, chế tạo thành công 3 Dược Đan quý!",
        rewards: { hpPills: 3, herbs: 2 },
      },
    ],
  },
  {
    id: "enc_ma_giao",
    title: "Kỳ Ngộ: Phục Kích Ma Giáo",
    icon: "🥷",
    description: "Một toán đệ tử Ma Giáo xuất hiện chặn đường vạn thọ, hăm dọa đòi cướp bóc linh tài!",
    locationName: "Đèo Gió Hú",
    choices: [
      {
        id: "choice_1",
        text: "Khai đao trảm ma diệt trừ hậu họa!",
        outcomeText: "Bạn dũng mãnh đánh tan toán ma giáo! Thu hoạch 600 Vàng và 3 Đá Cường Hóa!",
        rewards: { gold: 600, stones: 3, exp: 250 },
      },
      {
        id: "choice_2",
        text: "Cống nộp 100 Vàng để thoát thân êm đẹp",
        outcomeText: "Bạn giao nộp tiền cướp và rời đi bình an.",
        penalty: { goldLoss: 100 },
      },
    ],
  },
];

export class EncounterManager {
  private static instance: EncounterManager;

  public static getInstance(): EncounterManager {
    if (!EncounterManager.instance) {
      EncounterManager.instance = new EncounterManager();
    }
    return EncounterManager.instance;
  }

  public getRandomEncounter(): EncounterEvent {
    const randomIndex = Math.floor(Math.random() * ENCOUNTER_POOL.length);
    return ENCOUNTER_POOL[randomIndex];
  }
}

export const encounterManager = EncounterManager.getInstance();

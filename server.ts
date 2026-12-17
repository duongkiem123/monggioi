import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper for local level-matched quest fallback generator
function generateFallbackLevelQuests(level: number, realmName: string, element: string, monPhai: string) {
  const currentLvl = Math.max(1, level);
  const monsterNames = [
    "Độc Nhãn Yêu Thú",
    "Ma Kiếm Thần Quái",
    "Xích Quỷ Hỏa Ma",
    "Thủy Nhãn Ma Cua",
    "Địa Yêu Lợn Rừng",
    "Trúc Cơ Ma Điểu",
    "Cửu Phượng Hỏa Môn",
    "Hắc Thần Thổ Quái",
    "Thiên Băng Yêu Hạc",
    "Đại Thừa Yêu Thần"
  ];

  const herbNames = [
    "Linh Dược Thảo",
    "Thái Ất Tinh Kim",
    "Long Huyết Mộc",
    "U Minh Linh Thạch",
    "Băng Tủy Linh Căn"
  ];

  const idx = (currentLvl - 1) % monsterNames.length;
  const mName = monsterNames[idx];
  const hName = herbNames[(currentLvl - 1) % herbNames.length];

  const expBase = 250 + currentLvl * 120;
  const goldBase = 200 + currentLvl * 100;
  const stoneBase = Math.min(25, 3 + Math.floor(currentLvl / 3));

  return [
    {
      id: `ai_quest_${Date.now()}_1`,
      title: `[AI ${realmName}] Trấn Áp ${mName}`,
      description: `Rèn luyện tu vi cảnh giới ${realmName} (Cấp ${currentLvl}). Tiêu diệt 8 ${mName} để thanh tẩy ma khí linh sơn!`,
      targetType: "KILL",
      targetName: mName,
      targetCount: 6 + Math.floor(currentLvl / 2),
      currentCount: 0,
      rewardExp: expBase,
      rewardGold: goldBase,
      rewardStones: stoneBase,
      status: "IN_PROGRESS"
    },
    {
      id: `ai_quest_${Date.now()}_2`,
      title: `[AI ${realmName}] Thu Thập ${hName}`,
      description: `Cần ${hName} chất lượng cao phù hợp với cảnh giới ${realmName} để luyện chế bảo đan tăng tiến linh lực.`,
      targetType: "COLLECT",
      targetName: hName,
      targetCount: 4 + Math.floor(currentLvl / 3),
      currentCount: 0,
      rewardExp: Math.round(expBase * 1.2),
      rewardGold: Math.round(goldBase * 1.1),
      rewardStones: stoneBase + 2,
      status: "IN_PROGRESS"
    },
    {
      id: `ai_quest_${Date.now()}_3`,
      title: `[AI ${realmName}] Cường Hóa Linh Bảo`,
      description: `Nâng cấp cảnh giới đan điền, cường hóa trang bị thêm +${Math.min(10, 3 + Math.floor(currentLvl / 5))} cấp để đủ sức vượt qua kiếp nạn.`,
      targetType: "ENHANCE",
      targetName: "EnhanceLevel",
      targetCount: Math.min(10, 3 + Math.floor(currentLvl / 5)),
      currentCount: 0,
      rewardExp: Math.round(expBase * 1.5),
      rewardGold: Math.round(goldBase * 1.5),
      rewardStones: stoneBase + 4,
      rewardItem: true,
      status: "IN_PROGRESS"
    },
    {
      id: `ai_quest_${Date.now()}_4`,
      title: `[AI ${realmName}] Khiêu Chiến Yêu Vương`,
      description: `Thách thức Thượng Cổ Yêu Vương xứng tầm cấp độ ${currentLvl} để chứng minh đạo tâm kiên định của đệ tử ${monPhai || "chính phái"}!`,
      targetType: "BOSS",
      targetName: "BOSS Yêu Vương",
      targetCount: 1,
      currentCount: 0,
      rewardExp: expBase * 2,
      rewardGold: goldBase * 2,
      rewardStones: stoneBase * 2,
      rewardItem: true,
      status: "IN_PROGRESS"
    }
  ];
}

// API endpoint to generate AI Level-Scaled Cultivation Quests
app.post("/api/generate-quests", async (req, res) => {
  const { level = 1, realmName = "Luyện Khí", element = "KIM", monPhai = "Thiếu Lâm" } = req.body || {};

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.log("GEMINI_API_KEY missing, using level-scaled quest fallback generator.");
      return res.json({ success: true, quests: generateFallbackLevelQuests(level, realmName, element, monPhai), source: "local_generator" });
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    const prompt = `Bạn là hệ thống AI tạo nhiệm vụ game Tu Tiên Kiếm Hiệp (Cultivation RPG).
Hãy tạo 4 nhiệm vụ tu tiên độc đáo, phù hợp với cấp độ nhân vật hiện tại:
- Cấp độ nhân vật: ${level}
- Cảnh giới tu vi: ${realmName}
- Nguyên tố ngũ hành chính: ${element}
- Môn phái: ${monPhai}

Định dạng JSON trả về PHẢI là một mảng JSON 4 phần tử có cấu trúc sau:
[
  {
    "id": "ai_q_1",
    "title": "Tên nhiệm vụ đậm chất tu tiên hán việt",
    "description": "Mô tả nhiệm vụ tu tiên phù hợp cấp độ ${level} và cảnh giới ${realmName}",
    "targetType": "KILL" | "COLLECT" | "ENHANCE" | "BOSS",
    "targetName": "Tên quái vật/linh dược/mục tiêu",
    "targetCount": số_lượng_cần_đạt (ví dụ 5, 8, 3, 1),
    "currentCount": 0,
    "rewardExp": kinh_nghiệm_thưởng (tương đương cấp ${level}, từ ${250 + level * 120} tới ${500 + level * 250}),
    "rewardGold": vàng_thưởng (tương đương cấp ${level}, từ ${200 + level * 100} tới ${400 + level * 200}),
    "rewardStones": đá_cường_hóa_thưởng (ví dụ ${Math.min(25, 3 + Math.floor(level / 3))}),
    "rewardItem": true,
    "status": "IN_PROGRESS"
  }
]
Yêu cầu: Chỉ trả về duy nhất chuỗi JSON hợp lệ, không kèm bất kỳ markdown hay text ngoài JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const jsonText = response.text || "";
    const parsedQuests = JSON.parse(jsonText);

    if (Array.isArray(parsedQuests) && parsedQuests.length > 0) {
      const formattedQuests = parsedQuests.map((q: any, idx: number) => ({
        id: `ai_quest_${Date.now()}_${idx}`,
        title: q.title || `Nhiệm Vụ Tu Tiên Cấp ${level}`,
        description: q.description || `Thử thách tu tiên cấp ${level}`,
        targetType: q.targetType || "KILL",
        targetName: q.targetName || "Độc Nhãn Thú",
        targetCount: Number(q.targetCount) || 5,
        currentCount: 0,
        rewardExp: Number(q.rewardExp) || (200 + level * 100),
        rewardGold: Number(q.rewardGold) || (150 + level * 80),
        rewardStones: Number(q.rewardStones) || (3 + Math.floor(level / 4)),
        rewardItem: Boolean(q.rewardItem),
        status: "IN_PROGRESS" as const
      }));

      return res.json({ success: true, quests: formattedQuests, source: "gemini_ai" });
    }
  } catch (err) {
    console.error("Error generating quests with Gemini API:", err);
  }

  // Fallback if API call fails or yields invalid JSON
  return res.json({ success: true, quests: generateFallbackLevelQuests(level, realmName, element, monPhai), source: "fallback" });
});

// API endpoint for AI Master Guidance & Level Advice ("Chỉ Dẫn Sư Phụ AI")
app.post("/api/master-guidance", async (req, res) => {
  const {
    level = 1,
    realmName = "Luyện Khí",
    element = "KIM",
    monPhai = "Thiếu Lâm",
    baseAtk = 100,
    maxHp = 500,
    gold = 1000,
    userQuestion = ""
  } = req.body || {};

  const expBase = 300 + level * 150;
  const goldBase = 250 + level * 120;
  const stoneBase = Math.min(30, 4 + Math.floor(level / 3));

  // Fallback advice generator
  const getFallbackAdvice = () => {
    let advice = `Khá lắm đệ tử! Ngươi đã đạt tới cảnh giới ${realmName} (Cấp ${level}) của môn phái ${monPhai}. Căn cơ ngũ hành ${element} của ngươi rất vững chắc!`;
    let tip = `Hãy tập trung rèn luyện thần thông ngũ hành ${element} và tinh luyện đan dược để vượt qua kiếp nạn sắp tới.`;
    let priorityAction = "Luyện Đan & Khiêu Chiến Yêu Vương";

    if (level < 5) {
      advice = `Chào con, ta là Chưởng Môn ${monPhai}! Ngươi mới bước chân vào con đường tu tiên cảnh giới ${realmName} (Cấp ${level}). Linh căn ${element} cần thời gian tôi luyện qua các chuyến săn lợn rừng và thu thập linh thảo tại Linh Sơn.`;
      tip = "Vào Rừng Săn Thú thu thập 3 Da Sơ Cấp & 5 Linh Dược Thảo để tích lũy 500 Vàng ban đầu!";
      priorityAction = "Truy Săn Yêu Thú Vân Nam";
    } else if (level < 15) {
      advice = `Con đã đạt cảnh giới ${realmName} (Cấp ${level})! Đã đến lúc khai mở Đan Điền, đả thông 12 Kinh Mạch và rèn luyện thần khí mang thuộc tính ${element}.`;
      tip = "Tới Bảo Điện Tẩy Tủy đả thông Kinh Mạch và mua Bí Kíp Công Pháp để tăng 20% Bạo Kích!";
      priorityAction = "Đả Thông Kinh Mạch Đan Điền";
    } else {
      advice = `Đồ đệ chí tôn! Tu vi ${realmName} (Cấp ${level}) đã chạm ngưỡng đại thành. Hãy sẵn sàng cho trận quyết chiến cùng Thượng Cổ Yêu Vương và lôi kiếp thăng hoa!`;
      tip = "Tẩy Luyện Trang Bị Ngọc Thất Tinh và Đốt Linh Đan Đột Phá để nâng tối đa Công Lực!";
      priorityAction = "Vượt Lôi Kiếp & Tẩy Luyện Ngọc";
    }

    if (userQuestion && userQuestion.trim().length > 0) {
      advice = `Về thắc mắc "${userQuestion}": Đạo pháp tự nhiên, ở cấp ${level} (${realmName}), bí quyết nằm ở sự cân bằng giữa Tấn Công (${baseAtk}) và Sinh Mệnh (${maxHp}). ${advice}`;
    }

    return {
      masterName: `Chưởng Môn ${monPhai}`,
      guidanceText: advice,
      priorityTip: tip,
      recommendedAction: priorityAction,
      masterQuest: {
        id: `master_q_${Date.now()}`,
        title: `[Sư Phụ Truyền Thừa Cấp ${level}] ${priorityAction}`,
        description: `Lời răn dạy từ Chưởng Môn ${monPhai}: Thể hiện tu vi cảnh giới ${realmName} để nhận thần bảo sư môn ban tặng.`,
        targetType: level < 5 ? "KILL" : level < 15 ? "ENHANCE" : "BOSS",
        targetName: level < 5 ? "Yêu Thú Vân Nam" : level < 15 ? "Cường Hóa Đan Điền" : "Thượng Cổ Yêu Vương",
        targetCount: level < 5 ? 8 : level < 15 ? 5 : 1,
        currentCount: 0,
        rewardExp: expBase * 2,
        rewardGold: goldBase * 2,
        rewardStones: stoneBase * 2,
        rewardItem: true,
        status: "IN_PROGRESS"
      }
    };
  };

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({ success: true, advice: getFallbackAdvice(), source: "local_generator" });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const prompt = `Bạn là vị Chưởng Môn Sư Phụ uy nghiêm nhưng ấm áp trong game Tu Tiên Kiếm Hiệp Việt Nam.
Hãy đưa ra lời chỉ dẫn sư phụ (master guidance) và 1 nhiệm vụ sư phụ truyền thừa đặc biệt phù hợp hoàn toàn với chỉ số đệ tử:
- Cấp độ đệ tử: ${level}
- Cảnh giới tu vi: ${realmName}
- Ngũ hành linh căn: ${element}
- Môn phái: ${monPhai}
- Chỉ số Tấn Công: ${baseAtk}, Sinh Mệnh: ${maxHp}, Vàng: ${gold}
- Câu hỏi hoặc yêu cầu đệ tử (nếu có): "${userQuestion || "Xin sư phụ truyền dạy đạo pháp tu tiên phù hợp cấp độ!"}"

Định dạng JSON trả về PHẢI là một JSON object duy nhất như sau:
{
  "masterName": "Chưởng Môn ${monPhai}",
  "guidanceText": "Lời xưng hô sư phụ răn dạy đậm chất kiếm hiệp hán việt (2-3 câu ngắn gọn, súc tích, truyền cảm hứng)",
  "priorityTip": "Lời khuyên quan trọng nhất cho đệ tử ở cấp ${level} (${realmName})",
  "recommendedAction": "Tên hành động ưu tiên (ví dụ: Luyện Đan Đột Phá, Cường Hóa Bối Giáp, Khiêu Chiến Yêu Vương)",
  "masterQuest": {
    "id": "master_ai_q_1",
    "title": "Tên nhiệm vụ sư phụ giao đậm chất kiếm hiệp",
    "description": "Mô tả nhiệm vụ sư phụ giao phù hợp cấp độ ${level}",
    "targetType": "KILL" | "COLLECT" | "ENHANCE" | "BOSS",
    "targetName": "Tên mục tiêu",
    "targetCount": số_lượng,
    "currentCount": 0,
    "rewardExp": ${expBase * 2},
    "rewardGold": ${goldBase * 2},
    "rewardStones": ${stoneBase * 2},
    "rewardItem": true,
    "status": "IN_PROGRESS"
  }
}
Chỉ trả về duy nhất JSON hợp lệ.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const jsonText = response.text || "";
    const parsed = JSON.parse(jsonText);

    if (parsed && parsed.guidanceText) {
      return res.json({
        success: true,
        advice: {
          masterName: parsed.masterName || `Chưởng Môn ${monPhai}`,
          guidanceText: parsed.guidanceText,
          priorityTip: parsed.priorityTip || "Tu luyện chăm chỉ, năng nhặt chặt bị!",
          recommendedAction: parsed.recommendedAction || "Truy Săn Yêu Thú",
          masterQuest: parsed.masterQuest ? {
            ...parsed.masterQuest,
            id: `master_q_${Date.now()}`,
            rewardExp: Number(parsed.masterQuest.rewardExp) || (expBase * 2),
            rewardGold: Number(parsed.masterQuest.rewardGold) || (goldBase * 2),
            rewardStones: Number(parsed.masterQuest.rewardStones) || (stoneBase * 2),
            rewardItem: true,
            status: "IN_PROGRESS"
          } : getFallbackAdvice().masterQuest
        },
        source: "gemini_ai"
      });
    }
  } catch (err) {
    console.error("Master guidance AI error:", err);
  }

  return res.json({ success: true, advice: getFallbackAdvice(), source: "fallback" });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

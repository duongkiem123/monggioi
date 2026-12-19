import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.set("trust proxy", 1);
app.use(express.json({ limit: "32kb" }));

const ALLOWED_ELEMENTS = new Set(["KIM", "MOC", "THUY", "HOA", "THO"]);
const ALLOWED_TARGET_TYPES = new Set(["KILL", "COLLECT", "ENHANCE", "BOSS"]);
type QuestTargetType = "KILL" | "COLLECT" | "ENHANCE" | "BOSS";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const ipRequestTimestamps = new Map<string, number[]>();

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function sanitizeText(val: unknown, maxLen: number, fallback: string): string {
  if (typeof val !== "string") return fallback;
  const cleaned = val.replace(/[\r\n\t\u0000-\u001F\u007F]/g, " ").replace(/[<>`]/g, "").trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLen);
}

function sanitizeElement(val: unknown): string {
  if (typeof val !== "string") return "KIM";
  const upper = val.trim().toUpperCase();
  return ALLOWED_ELEMENTS.has(upper) ? upper : "KIM";
}

function sanitizeTargetType(val: unknown): QuestTargetType {
  if (typeof val === "string") {
    const upper = val.trim().toUpperCase();
    if (ALLOWED_TARGET_TYPES.has(upper)) {
      return upper as QuestTargetType;
    }
  }
  return "KILL";
}

function computeServerQuestRewards(level: number, targetType: QuestTargetType, isMasterQuest = false) {
  const safeLevel = clampInt(level, 1, 200, 1);
  const expBase = 250 + safeLevel * 120;
  const goldBase = 200 + safeLevel * 100;
  const stoneBase = Math.min(25, 3 + Math.floor(safeLevel / 3));

  const typeMult =
    targetType === "BOSS" ? 2.0 :
    targetType === "ENHANCE" ? 1.5 :
    targetType === "COLLECT" ? 1.2 : 1.0;

  const masterMult = isMasterQuest ? 1.35 : 1.0;

  return {
    rewardExp: Math.round(expBase * typeMult * masterMult),
    rewardGold: Math.round(goldBase * typeMult * masterMult),
    rewardStones: Math.min(60, Math.round((stoneBase + (targetType === "ENHANCE" ? 4 : targetType === "COLLECT" ? 2 : 0)) * (targetType === "BOSS" ? 2 : 1) * masterMult)),
    rewardItem: targetType === "ENHANCE" || targetType === "BOSS" || isMasterQuest,
  };
}

function aiRateLimitMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const now = Date.now();
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const existing = ipRequestTimestamps.get(ip) || [];
  const recent = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestTimestamps.set(ip, recent);
    return res.status(429).json({
      success: false,
      error: "Quá nhiều yêu cầu AI trong thời gian ngắn, vui lòng chờ giây lát."
    });
  }

  recent.push(now);
  ipRequestTimestamps.set(ip, recent);

  if (ipRequestTimestamps.size > 500) {
    for (const [key, stamps] of ipRequestTimestamps.entries()) {
      const valid = stamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (valid.length === 0) ipRequestTimestamps.delete(key);
      else ipRequestTimestamps.set(key, valid);
    }
  }

  next();
}

const REAL_ENEMY_TARGETS = [
  { name: "Yêu Thú", enemyNameMatch: undefined, label: "Yêu Thú Dã Ngoại" },
  { name: "Độc Nhãn Thú", enemyNameMatch: "Độc Nhãn", label: "Độc Nhãn Yêu Thú" },
  { name: "Yêu Linh Thạch Giáp", enemyNameMatch: "Thạch Giáp", label: "Yêu Linh Thạch Giáp" },
  { name: "Hỏa Diễm Quỷ", enemyNameMatch: "Hỏa Diễm", label: "Hỏa Diễm Quỷ" },
  { name: "Lôi Điện Ác Điểu", enemyNameMatch: "Lôi Điện", label: "Lôi Điện Ác Điểu" },
  { name: "Băng Tuyết Yêu Hồn", enemyNameMatch: "Băng Tuyết", label: "Băng Tuyết Yêu Hồn" },
];

const REAL_BOSS_TARGETS = [
  { bossId: "boss_id_99", name: "Vạn Niên Yêu Vương" },
  { bossId: "boss_id_100", name: "Cửu Thiên Lôi Bằng" },
  { bossId: "boss_id_101", name: "Thiên Địa Thụ Yêu" },
  { bossId: "boss_id_102", name: "Hắc Hải Thủy Quái" },
  { bossId: "boss_id_103", name: "Thạch Sơn Cự Nhân" },
];

// Helper for local level-matched quest fallback generator
function generateFallbackLevelQuests(level: number, realmName: string, element: string, monPhai: string) {
  const currentLvl = clampInt(level, 1, 200, 1);
  const pickedEnemy = REAL_ENEMY_TARGETS[(currentLvl - 1) % REAL_ENEMY_TARGETS.length];
  const pickedBoss = REAL_BOSS_TARGETS[Math.min(REAL_BOSS_TARGETS.length - 1, Math.floor((currentLvl - 1) / 8))];

  const killCount = Math.min(30, 8 + Math.floor(currentLvl / 4));
  const collectCount = Math.min(25, 5 + Math.floor(currentLvl / 5));
  const enhanceCount = Math.min(6, 2 + Math.floor(currentLvl / 10));

  const killRewards = computeServerQuestRewards(currentLvl, "KILL");
  const collectRewards = computeServerQuestRewards(currentLvl, "COLLECT");
  const enhanceRewards = computeServerQuestRewards(currentLvl, "ENHANCE");
  const bossRewards = computeServerQuestRewards(currentLvl, "BOSS");

  return [
    {
      id: `ai_quest_${Date.now()}_1`,
      category: "DAILY" as const,
      title: `[${realmName}] Trấn Áp ${pickedEnemy.label}`,
      description: `Rèn luyện tu vi cảnh giới ${realmName} (Cấp ${currentLvl}, hệ ${element}). Tiêu diệt ${killCount} ${pickedEnemy.label} để thanh tẩy ma khí linh sơn!`,
      targetType: "KILL" as const,
      targetName: pickedEnemy.name,
      targetCount: killCount,
      currentCount: 0,
      objective: {
        event: "KILL" as const,
        filter: pickedEnemy.enemyNameMatch ? { enemyNameMatch: pickedEnemy.enemyNameMatch } : undefined,
        count: killCount,
      },
      ...killRewards,
      status: "IN_PROGRESS" as const
    },
    {
      id: `ai_quest_${Date.now()}_2`,
      category: "DAILY" as const,
      title: `[${realmName}] Thu Thập Linh Dược Thảo`,
      description: `Thu thập ${collectCount} Linh Dược Thảo từ chiến đấu hoặc Linh Điền để luyện chế bảo đan tăng tiến linh lực.`,
      targetType: "COLLECT" as const,
      targetName: "Linh Dược Thảo",
      targetCount: collectCount,
      currentCount: 0,
      objective: {
        event: "COLLECT" as const,
        filter: { resource: "HERBS" as const },
        count: collectCount,
      },
      ...collectRewards,
      status: "IN_PROGRESS" as const
    },
    {
      id: `ai_quest_${Date.now()}_3`,
      category: "DAILY" as const,
      title: `[${realmName}] Cường Hóa Linh Bảo`,
      description: `Tôi luyện thần binh tại Lò Rèn, cường hóa thành công trang bị ${enhanceCount} lần để tăng công lực vượt kiếp.`,
      targetType: "ENHANCE" as const,
      targetName: "Cường Hóa",
      targetCount: enhanceCount,
      currentCount: 0,
      objective: {
        event: "ENHANCE" as const,
        count: enhanceCount,
      },
      ...enhanceRewards,
      status: "IN_PROGRESS" as const
    },
    {
      id: `ai_quest_${Date.now()}_4`,
      category: "MAIN" as const,
      title: `[${realmName}] Khiêu Chiến ${pickedBoss.name}`,
      description: `Thách thức ${pickedBoss.name} để chứng minh đạo tâm kiên định của đệ tử ${monPhai}!`,
      targetType: "BOSS" as const,
      targetName: pickedBoss.name,
      targetCount: 1,
      currentCount: 0,
      objective: {
        event: "BOSS_KILL" as const,
        filter: { bossId: pickedBoss.bossId },
        count: 1,
      },
      ...bossRewards,
      status: "IN_PROGRESS" as const
    }
  ];
}

// API endpoint to generate AI Level-Scaled Cultivation Quests
app.post("/api/generate-quests", aiRateLimitMiddleware, async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const level = clampInt(body.level, 1, 200, 1);
  const realmName = sanitizeText(body.realmName, 40, "Luyện Khí");
  const element = sanitizeElement(body.element);
  const monPhai = sanitizeText(body.monPhai, 40, "Thiếu Lâm");

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({ success: true, quests: generateFallbackLevelQuests(level, realmName, element, monPhai), source: "local_generator" });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
    const pickedEnemy = REAL_ENEMY_TARGETS[(level - 1) % REAL_ENEMY_TARGETS.length];
    const pickedBoss = REAL_BOSS_TARGETS[Math.min(REAL_BOSS_TARGETS.length - 1, Math.floor((level - 1) / 8))];

    const prompt = `Bạn là hệ thống viết lời văn nhiệm vụ game Tu Tiên Kiếm Hiệp (Cultivation RPG).
Hãy viết title và description đậm chất Hán Việt cho đúng 4 nhiệm vụ cố định sau (KHÔNG thay đổi targetType hay targetName):
1) KILL: mục tiêu "${pickedEnemy.name}" (cần tiêu diệt ${Math.min(30, 8 + Math.floor(level / 4))})
2) COLLECT: mục tiêu "Linh Dược Thảo" (cần thu thập ${Math.min(25, 5 + Math.floor(level / 5))})
3) ENHANCE: mục tiêu "Cường Hóa" (cần cường hóa thành công ${Math.min(6, 2 + Math.floor(level / 10))} lần)
4) BOSS: mục tiêu "${pickedBoss.name}" (cần hạ 1 lần)

Thông tin nhân vật: Cấp ${level}, Cảnh giới ${realmName}, Hệ ${element}, Môn phái ${monPhai}.
Trả về JSON array 4 object: [{"title": "...", "description": "..."}] — chỉ trả JSON hợp lệ, không markdown.`;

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
      // AI writes flavorful text only; templates enforce valid game targets & rewards
      const baseQuests = generateFallbackLevelQuests(level, realmName, element, monPhai);
      const formattedQuests = baseQuests.map((q, idx) => {
        const aiCopy = parsedQuests[idx];
        return {
          ...q,
          title: sanitizeText(aiCopy?.title, 80, q.title),
          description: sanitizeText(aiCopy?.description, 240, q.description),
        };
      });

      return res.json({ success: true, quests: formattedQuests, source: "gemini_ai" });
    }
  } catch (err) {
    console.error("Error generating quests with Gemini API:", err);
  }

  return res.json({ success: true, quests: generateFallbackLevelQuests(level, realmName, element, monPhai), source: "fallback" });
});

// API endpoint for AI Master Guidance & Level Advice ("Chỉ Dẫn Sư Phụ AI")
app.post("/api/master-guidance", aiRateLimitMiddleware, async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const level = clampInt(body.level, 1, 200, 1);
  const realmName = sanitizeText(body.realmName, 40, "Luyện Khí");
  const element = sanitizeElement(body.element);
  const monPhai = sanitizeText(body.monPhai, 40, "Thiếu Lâm");
  const baseAtk = clampInt(body.baseAtk, 1, 1_000_000_000, 100);
  const maxHp = clampInt(body.maxHp, 1, 1_000_000_000, 500);
  const gold = clampInt(body.gold, 0, 1_000_000_000, 1000);
  const userQuestion = sanitizeText(body.userQuestion, 200, "");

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

    if (userQuestion.length > 0) {
      advice = `Về thắc mắc "${userQuestion}": Đạo pháp tự nhiên, ở cấp ${level} (${realmName}), bí quyết nằm ở sự cân bằng giữa Tấn Công (${baseAtk}) và Sinh Mệnh (${maxHp}). ${advice}`;
    }

    const qType: QuestTargetType = level < 5 ? "KILL" : level < 15 ? "ENHANCE" : "BOSS";
    const rewards = computeServerQuestRewards(level, qType, true);

    return {
      masterName: `Chưởng Môn ${monPhai}`,
      guidanceText: advice,
      priorityTip: tip,
      recommendedAction: priorityAction,
      masterQuest: {
        id: `master_q_${Date.now()}`,
        title: `[Sư Phụ Truyền Thừa Cấp ${level}] ${priorityAction}`,
        description: `Lời răn dạy từ Chưởng Môn ${monPhai}: Thể hiện tu vi cảnh giới ${realmName} để nhận thần bảo sư môn ban tặng.`,
        targetType: qType,
        targetName: level < 5 ? "Yêu Thú Vân Nam" : level < 15 ? "Cường Hóa Đan Điền" : "Thượng Cổ Yêu Vương",
        targetCount: level < 5 ? 8 : level < 15 ? 5 : 1,
        currentCount: 0,
        ...rewards,
        status: "IN_PROGRESS" as const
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
          "User-Agent": "aistudio-build",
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
    "title": "Tên nhiệm vụ sư phụ giao đậm chất kiếm hiệp",
    "description": "Mô tả nhiệm vụ sư phụ giao phù hợp cấp độ ${level}",
    "targetType": "KILL" | "COLLECT" | "ENHANCE" | "BOSS",
    "targetName": "Tên mục tiêu",
    "targetCount": số_lượng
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

    if (parsed && typeof parsed.guidanceText === "string" && parsed.guidanceText.trim()) {
      const fallback = getFallbackAdvice();
      const rawMq = parsed.masterQuest;
      const safeType = rawMq ? sanitizeTargetType(rawMq.targetType) : fallback.masterQuest.targetType;
      const safeCount = safeType === "BOSS" ? 1 : clampInt(rawMq?.targetCount, 1, 50, fallback.masterQuest.targetCount);
      const serverRewards = computeServerQuestRewards(level, safeType, true);

      return res.json({
        success: true,
        advice: {
          masterName: sanitizeText(parsed.masterName, 50, `Chưởng Môn ${monPhai}`),
          guidanceText: sanitizeText(parsed.guidanceText, 500, fallback.guidanceText),
          priorityTip: sanitizeText(parsed.priorityTip, 200, "Tu luyện chăm chỉ, năng nhặt chặt bị!"),
          recommendedAction: sanitizeText(parsed.recommendedAction, 80, "Truy Săn Yêu Thú"),
          masterQuest: rawMq ? {
            id: `master_q_${Date.now()}`,
            title: sanitizeText(rawMq.title, 80, fallback.masterQuest.title),
            description: sanitizeText(rawMq.description, 240, fallback.masterQuest.description),
            targetType: safeType,
            targetName: sanitizeText(rawMq.targetName, 50, fallback.masterQuest.targetName),
            targetCount: safeCount,
            currentCount: 0,
            ...serverRewards,
            status: "IN_PROGRESS" as const
          } : fallback.masterQuest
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

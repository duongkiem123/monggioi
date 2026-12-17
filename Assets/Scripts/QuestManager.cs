using UnityEngine;
using System.Collections.Generic;

[System.Serializable]
public class QuestStep
{
    public string stepDescription;
    public int requiredCount;
}

[System.Serializable]
public class QuestData
{
    public string questID;
    public string questName;
    public QuestStep[] steps;
}

[System.Serializable]
public class QuestProgress
{
    public string questID;
    public int currentStepIndex;
    public int[] stepProgress;
}

public class QuestManager : MonoBehaviour
{
    public static QuestManager Instance { get; private set; }

    public System.Action<QuestProgress> onQuestProgressUpdated;

    private Dictionary<string, QuestData> quests = new Dictionary<string, QuestData>();
    private QuestProgress activeProgress;

    void Awake()
    {
        if (Instance != null) { Destroy(gameObject); return; }
        Instance = this;
        DontDestroyOnLoad(gameObject);
        InitializeQuests();
    }

    private void InitializeQuests()
    {
        // Thêm nhiệm vụ mẫu
        QuestData q = new QuestData();
        q.questID = "KietCanhTranhDoat";
        q.questName = "Nghịch Thiên Cải Mệnh";
        q.steps = new QuestStep[] {
            new QuestStep { stepDescription = "Thu thập Linh Thảo hấp thụ nhật nguyệt", requiredCount = 10 },
            new QuestStep { stepDescription = "Luyện hóa đột phá cảnh giới Trúc Cơ", requiredCount = 1 },
            new QuestStep { stepDescription = "Chinh phạt Huyết Ma Yêu Nhện", requiredCount = 1 }
        };
        quests[q.questID] = q;

        // Bắt đầu nhiệm vụ
        activeProgress = new QuestProgress();
        activeProgress.questID = "KietCanhTranhDoat";
        activeProgress.currentStepIndex = 0;
        activeProgress.stepProgress = new int[] { 0, 0, 0 };
    }

    public QuestData GetQuest(string id)
    {
        if (quests.ContainsKey(id)) return quests[id];
        return null;
    }

    public void UpdateProgress(string questID, int stepIndex, int progressValue)
    {
        if (activeProgress != null && activeProgress.questID == questID)
        {
            activeProgress.stepProgress[stepIndex] = progressValue;
            onQuestProgressUpdated?.Invoke(activeProgress);
        }
    }
}

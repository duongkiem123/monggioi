using UnityEngine;

public class BossManager : MonoBehaviour
{
    public static BossManager Instance { get; private set; }

    public System.Action<BossAI> onBossSpawned;
    public System.Action<BossAI> onBossDeath;

    void Awake()
    {
        if (Instance != null) { Destroy(gameObject); return; }
        Instance = this;
        DontDestroyOnLoad(gameObject);
    }

    public BossAI SpawnBoss(string bossID, Vector3 pos)
    {
        GameObject go = new GameObject("Boss_" + bossID);
        go.transform.position = pos;
        BossAI boss = go.AddComponent<BossAI>();
        
        BossAI.BossData data = new BossAI.BossData();
        data.bossName = bossID == "Nhen" ? "Huyết Ma Yêu Nhện (5 Phút)" : "Thiên Kiếp Lôi Tôn (10 Phút)";
        data.baseHp = bossID == "Nhen" ? 5000 : 20000;
        
        boss.Initialize(data);
        onBossSpawned?.Invoke(boss);
        return boss;
    }

    public void OnBossDeath(BossAI boss)
    {
        onBossDeath?.Invoke(boss);
    }
}

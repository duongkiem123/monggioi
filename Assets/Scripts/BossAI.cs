using UnityEngine;

public class BossAI : MonoBehaviour
{
    [System.Serializable]
    public class BossData
    {
        public string bossName;
        public int baseHp;
    }

    public BossData data;
    public int currentHP;
    public int maxHp;

    public System.Action<int, int> OnHPChanged;

    public void Initialize(BossData bossData)
    {
        data = bossData;
        maxHp = bossData.baseHp;
        currentHP = maxHp;
    }

    public void TakeDamage(int dmg)
    {
        currentHP = Mathf.Max(0, currentHP - dmg);
        OnHPChanged?.Invoke(currentHP, maxHp);
        
        if (currentHP <= 0)
        {
            if (BossManager.Instance != null)
            {
                BossManager.Instance.OnBossDeath(this);
            }
            Destroy(gameObject, 0.5f);
        }
    }
}

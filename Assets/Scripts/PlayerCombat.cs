using UnityEngine;

public class PlayerCombat : MonoBehaviour
{
    [Header("Combat Settings")]
    public float baseAttackRange = 2f;
    public float baseAttackCooldown = 0.5f; // Đánh 2 nhát / giây
    
    private float nextAttackTime = 0f;

    void Update()
    {
        if (GameManager.Instance.isPaused || !PlayerManager.Instance.IsAlive()) return;

        // Bấm phím J hoặc Click chuột trái để đánh thường
        if ((Input.GetKeyDown(KeyCode.J) || Input.GetMouseButtonDown(0)) && Time.time >= nextAttackTime)
        {
            PerformBasicAttack();
            nextAttackTime = Time.time + baseAttackCooldown;
        }
    }

    private void PerformBasicAttack()
    {
        // 1. Chạy Animation đánh (Trigger Animator)
        // anim.SetTrigger("Attack");

        // 2. Tìm quái vật gần nhất trong tầm đánh thông qua CombatManager
        EnemyAI targetEnemy = CombatManager.Instance.GetNearestEnemy(transform.position, baseAttackRange);

        if (targetEnemy != null)
        {
            // 3. Thực hiện sát thương
            CombatManager.Instance.PlayerAttackEnemy(targetEnemy);
            
            // Xoay nhân vật về phía quái (Tùy chọn)
            Vector2 direction = (targetEnemy.transform.position - transform.position).normalized;
            // transform.localScale = new Vector3(direction.x > 0 ? 1 : -1, 1, 1);
        }
    }
}

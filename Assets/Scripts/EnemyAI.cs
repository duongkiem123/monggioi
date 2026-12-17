using UnityEngine;
using UnityEngine.UI;

[RequireComponent(typeof(Rigidbody2D))]
public class EnemyAI : MonoBehaviour
{
    public EnemyData enemyData;
    public int currentHP { get; private set; }

    [Header("UI Máu Quái (Tùy chọn)")]
    public Slider hpSlider;

    private Transform playerTransform;
    private Rigidbody2D rb;
    private float nextAttackTime = 0f;
    private bool isDead = false;

    void Start()
    {
        rb = GetComponent<Rigidbody2D>();
        currentHP = Mathf.RoundToInt(enemyData.maxHP);
        
        if (hpSlider != null)
        {
            hpSlider.maxValue = currentHP;
            hpSlider.value = currentHP;
        }

        // Tìm người chơi trong Scene
        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player != null) playerTransform = player.transform;
    }

    void Update()
    {
        if (isDead || GameManager.Instance.isPaused || playerTransform == null) return;

        float distanceToPlayer = Vector2.Distance(transform.position, playerTransform.position);

        if (distanceToPlayer <= enemyData.attackRange)
        {
            // Trong tầm đánh -> Tấn công
            if (Time.time >= nextAttackTime)
            {
                AttackPlayer();
                nextAttackTime = Time.time + enemyData.attackCooldown;
            }
        }
        else if (distanceToPlayer <= 10f) // Tầm nhìn (Aggro range)
        {
            // Đuổi theo người chơi
            Vector2 direction = (playerTransform.position - transform.position).normalized;
            rb.MovePosition(rb.position + direction * enemyData.moveSpeed * Time.deltaTime);
        }
    }

    private void AttackPlayer()
    {
        // Gọi CombatManager tính toán và trừ máu Player
        CombatManager.Instance.EnemyAttackPlayer(enemyData);
    }

    // Hàm này được gọi từ CombatManager khi Player đánh quái
    public void TakeDamage(int damage)
    {
        if (isDead) return;

        currentHP -= damage;
        if (hpSlider != null) hpSlider.value = currentHP;

        // Có thể thêm hiệu ứng bật lùi (Knockback) hoặc Floating Text sát thương ở đây
        Debug.Log($"{enemyData.enemyName} nhận {damage} sát thương! HP còn: {currentHP}");

        if (currentHP <= 0) Die();
    }

    private void Die()
    {
        isDead = true;
        // Quá trình rớt đồ và báo QuestManager đã được xử lý bên trong CombatManager.PlayerAttackEnemy
        
        // Hiệu ứng chết
        Destroy(gameObject, 0.5f); 
    }
}

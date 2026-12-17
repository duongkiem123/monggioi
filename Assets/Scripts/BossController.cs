using UnityEngine;

public class BossController : MonoBehaviour
{
    [Header("--- CHỈ SỐ MÁU BOSS ---")]
    public float maxHP = 1000f;
    public float currentHP;
    private bool isEnraged = false; // Cờ đánh dấu đã hóa điên chưa

    [Header("--- BỘ PHÁT ĐẠN (BULLET HELL EMITTERS) ---")]
    public BulletHellEmitter primaryEmitter;
    public BulletHellEmitter secondaryEmitter; // Dùng cho Phase 2 (xoáy đạn ngược chiều)

    [Header("--- THAM SỐ BIẾN THÂN ---")]
    public float rageHPPercents = 0.3f; // Ngưỡng 30% Máu để tiến vào Phase 2
    public float rageSpeedMultiplier = 1.3f; // Tăng 30% tốc chạy khi cuồng nộ
    public SpriteRenderer bossSprite;

    private Rigidbody2D rb;
    private Transform playerTransform;

    void Start()
    {
        currentHP = maxHP;
        rb = GetComponent<Rigidbody2D>();

        // Tìm người chơi trong Scene để di chuyển/nhắm bắn hướng mục tiêu
        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player != null)
        {
            playerTransform = player.transform;
        }

        // Đảm bảo emitter phụ tắt khi mới vào trận
        if (secondaryEmitter != null)
        {
            secondaryEmitter.gameObject.SetActive(false);
        }
    }

    void Update()
    {
        if (currentHP <= 0 || playerTransform == null) return;

        // Cơ chế bám sát đuổi theo người chơi (Tốc độ bám đuổi tăng lên khi hóa điên)
        float currentSpeed = isEnraged ? 2f * rageSpeedMultiplier : 2f;
        Vector2 direction = (playerTransform.position - transform.position).normalized;
        
        if (rb != null)
        {
            rb.MovePosition(rb.position + direction * currentSpeed * Time.deltaTime);
        }
        else
        {
            transform.position += (Vector3)direction * currentSpeed * Time.deltaTime;
        }
    }

    // Hàm nhận sát thương từ Pháp bảo hoặc đòn tấn công của người chơi gọi vào
    public void TakeDamage(float damageAmount)
    {
        if (currentHP <= 0) return;

        currentHP -= damageAmount;
        Debug.Log($"{gameObject.name} nhận {damageAmount} sát thương! HP còn: {currentHP}/{maxHP}");

        // KIỂM TRA ĐIỀU KIỆN ĐỔI PHASE (MÁU DƯỚI 30% VÀ CHƯA HÓA ĐIÊN)
        if (!isEnraged && (currentHP / maxHP) <= rageHPPercents)
        {
            EnterRageMode();
        }

        if (currentHP <= 0)
        {
            Die();
        }
    }

    // HÀM KÍCH HOẠT PHASE 2: HÓA ĐIÊN NGHỊCH THIÊN
    private void EnterRageMode()
    {
        isEnraged = true;
        Debug.LogError($"[BOSS PHASE 2] {gameObject.name} HÓA ĐIÊN! Tinh huyết thiêu đốt bùng nổ chân nguyên!");

        // 1. Thay đổi ngoại hình trực quan (Phình to bọc ác linh)
        transform.localScale *= 1.2f; 
        if (bossSprite != null)
        {
            // Chuyển sang tông màu đỏ ma mị bùng cháy sấm sét
            bossSprite.color = new Color(1f, 0.3f, 0.3f, 1f); 
        }

        // 2. Tiến hóa ma trận đạn Bullet Hell
        if (primaryEmitter != null)
        {
            primaryEmitter.fireRate *= 0.6f; // Giảm thời gian chờ -> Đạn bắn nhanh hơn 40%
            primaryEmitter.rotationSpeed *= 1.5f; // Luồng xoắn ốc quay nhanh dữ dội hơn
        }

        // 3. Kích hoạt họng súng phụ bắn luồng đạn ngược chiều tạo vòng xoáy kép hung tợn
        if (secondaryEmitter != null)
        {
            secondaryEmitter.gameObject.SetActive(true);
            secondaryEmitter.StartSpiralPattern();
            // Đảo hướng xoay của súng phụ để đan chéo đạn đẹp mắt
            secondaryEmitter.rotationSpeed = -primaryEmitter.rotationSpeed; 
        }

        // 4. Kích hoạt hiệu ứng VFX rung lắc màn hình giả lập để tăng tính kịch tính
        SimulateCameraShake();
    }

    private void SimulateCameraShake()
    {
        Debug.LogWarning("[VFX] Kích hoạt rung lắc màn hình chấn động đất trời khi Thiên Kiếp thức tỉnh Phase 2!");
    }

    private void Die()
    {
        Debug.LogWarning($"[CHÚC MỪNG VƯỢT KIẾP] Đạo hữu đã chém chết {gameObject.name}, hoàn thành vượt ải!");
        // Gọi logic rơi rương báu Kim Đan/Trúc Cơ, rớt nguyên liệu đan dược, tinh thạch thần cấp...
        
        Destroy(gameObject);
    }
}

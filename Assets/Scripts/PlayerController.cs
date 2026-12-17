using UnityEngine;

[RequireComponent(typeof(Rigidbody2D))]
public class PlayerController : MonoBehaviour
{
    public static PlayerController Instance { get; private set; }

    private Rigidbody2D rb;
    private Vector2 movementInput;
    public bool canMove = true; 

    void Awake()
    {
        if (Instance != null) { Destroy(gameObject); return; }
        Instance = this;
        rb = GetComponent<Rigidbody2D>();
    }

    void Update()
    {
        if (!canMove || GameManager.Instance.isPaused || !PlayerManager.Instance.IsAlive()) 
        {
            movementInput = Vector2.zero;
            return;
        }

        // Lấy Input từ bàn phím (WASD hoặc Phím mũi tên)
        movementInput.x = Input.GetAxisRaw("Horizontal");
        movementInput.y = Input.GetAxisRaw("Vertical");
        movementInput = movementInput.normalized; // Tránh đi chéo nhanh hơn đi thẳng
    }

    void FixedUpdate()
    {
        if (movementInput != Vector2.zero)
        {
            // Lấy tốc độ hiện tại từ PlayerManager
            float speed = PlayerManager.Instance.playerData.moveSpeed;
            rb.MovePosition(rb.position + movementInput * speed * Time.fixedDeltaTime);
        }
    }

    // Hàm này để CultivationManager hoặc các hiệu ứng trói chân gọi
    public void SetMovementState(bool state)
    {
        canMove = state;
    }

    public void PerformAttack()
    {
        // Gọi CombatManager để tấn công mục tiêu gần nhất hoặc thực hiện đòn đánh cơ bản
        EnemyAI enemy = CombatManager.Instance.GetNearestEnemy(transform.position, 2f);
        if (enemy != null)
        {
            CombatManager.Instance.PlayerAttackEnemy(enemy);
            Debug.Log($"[CHIẾN ĐẤU] Người chơi tấn công: {enemy.enemyData.enemyName}");
        }
        else
        {
            Debug.Log("[CHIẾN ĐẤU] Vung kiếm chém gió! Không tìm thấy quái xung quanh.");
        }
    }

    public void PerformUltimate()
    {
        // Kiểm tra mana, hồi chiêu... rồi kích hoạt đại chiêu bùng nổ linh lực
        PlayerData data = PlayerManager.Instance.playerData;
        if (data.mp >= 20)
        {
            data.mp -= 20;
            PlayerManager.Instance.onHpMpChanged.Invoke();
            Debug.LogWarning("[ĐẠI CHIÊU] PHÁP THUẬT VÔ SONG - Bách kiếm quy tông càn quét kẻ thù!");
        }
        else
        {
            Debug.Log("[HỒI PHÁP] Không đủ Linh lực (Mana) để triển khai Đại Chiêu!");
        }
    }

    public void Dodge()
    {
        // Thực hiện kỹ thuật Dash lướt tránh né đòn, nhận trạng thái iFrame tạm thời
        Debug.Log("[LƯỚT NÉ] Đạo hữu vận chuyển lăng ba vi bộ, lướt đi thần tốc tránh né thiên kiếp!");
    }

    public void SetAutoMode(bool auto)
    {
        // Bật/tắt trạng thái tự động chiến đấu (AI tự điều khiển bám đuổi và đánh quái)
        Debug.Log($"[CHẾ ĐỘ TỰ ĐỘNG] Trạng thái Auto-Combat: {(auto ? "BẬT" : "TẮT")}");
    }
}

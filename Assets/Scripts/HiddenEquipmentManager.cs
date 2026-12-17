using UnityEngine;

public class HiddenEquipmentManager : MonoBehaviour
{
    public enum Element { Kim, Moc, Thuy, Hoa, Tho }

    [System.Serializable]
    public class InGameTreasure
    {
        public string name;
        public Element element;
        public float baseStatBonus;     // Chỉ số cộng thẳng vào nhân vật khi vào trận
        public int maxUses;             // Giới hạn lượt (-1 là vô hạn)
        public int remainingUses;
        public float attackInterval = 1.5f; // Tốc độ tự động xuất chiêu (Sửa lỗi 1.5s thành 1.5f)
        public GameObject effectPrefab; // VFX xuất chiêu hoặc hộ thân
    }

    [Header("--- THÔNG TIN ĐEO TRÊN NGƯỜI (TỪ MENU PROFILE) ---")]
    public InGameTreasure equippedActiveTreasure;  // Ô Pháp bảo chủ động
    public InGameTreasure equippedSupportTreasure; // Ô Pháp bảo hỗ trợ

    private float activeTimer = 0f;

    private void Start()
    {
        // Khởi tạo số lượt sử dụng khi bắt đầu trận đấu
        if (equippedActiveTreasure != null) equippedActiveTreasure.remainingUses = equippedActiveTreasure.maxUses;
        if (equippedSupportTreasure != null) equippedSupportTreasure.remainingUses = equippedSupportTreasure.maxUses;

        ApplyPermanentStats();
    }

    // 1. CỘNG CHỈ SỐ CỐ ĐỊNH KHI VÀO TRẬN (Như một món trang bị bình thường)
    private void ApplyPermanentStats()
    {
        if (equippedActiveTreasure != null)
        {
            // PlayerStats.Instance.AddBaseATK(equippedActiveTreasure.baseStatBonus);
            Debug.Log($"[TRANG BỊ] Kích hoạt thuộc tính: {equippedActiveTreasure.name} cộng {equippedActiveTreasure.baseStatBonus} Sát thương.");
        }
        if (equippedSupportTreasure != null)
        {
            // PlayerStats.Instance.AddBaseHP(equippedSupportTreasure.baseStatBonus);
            Debug.Log($"[TRANG BỊ] Kích hoạt thuộc tính: {equippedSupportTreasure.name} cộng {equippedSupportTreasure.baseStatBonus} Máu.");
        }
    }

    private void Update()
    {
        // 2. VÒNG LẶP TỰ ĐỘNG TẤN CÔNG CỦA PHÁP BẢO CHỦ ĐỘNG (CHẠY NGẦM)
        if (equippedActiveTreasure != null)
        {
            activeTimer += Time.deltaTime;
            if (activeTimer >= equippedActiveTreasure.attackInterval)
            {
                activeTimer = 0f;
                TriggerActiveTreasure();
            }
        }
    }

    private void TriggerActiveTreasure()
    {
        // Tự động bắn chiêu ra ngoài màn hình
        if (equippedActiveTreasure.effectPrefab != null)
        {
            Instantiate(equippedActiveTreasure.effectPrefab, transform.position, Quaternion.identity);
        }

        // Kiểm tra tiêu hao nếu có giới hạn lượt dùng (ví dụ phù triện tấn công 10 lần)
        if (equippedActiveTreasure.maxUses > 0)
        {
            equippedActiveTreasure.remainingUses--;
            if (equippedActiveTreasure.remainingUses <= 0)
            {
                HandleShatter(true);
            }
        }
    }

    // 3. HÀM TỰ ĐỘNG GỌI KHI NHÂN VẬT BỊ TRÚNG ĐÒN (Dành cho Pháp bảo Hỗ Trợ)
    public void OnPlayerTakeDamage()
    {
        if (equippedSupportTreasure == null || equippedSupportTreasure.remainingUses <= 0) return;

        // Kích hoạt khiên chắn giảm sát thương
        if (equippedSupportTreasure.effectPrefab != null)
        {
            Instantiate(equippedSupportTreasure.effectPrefab, transform.position, transform); // Gắn VFX bảo vệ lên nhân vật
        }

        if (equippedSupportTreasure.maxUses > 0)
        {
            equippedSupportTreasure.remainingUses--;
            Debug.Log($"[HỘ THÂN] {equippedSupportTreasure.name} đỡ đòn! Lượt còn lại: {equippedSupportTreasure.remainingUses}");

            if (equippedSupportTreasure.remainingUses <= 0)
            {
                HandleShatter(false);
            }
        }
    }

    // 4. XỬ LÝ TOÁI BẢO (XÓA KHỎI RUNTIME VÀ TRỪ CHỈ SỐ)
    private void HandleShatter(bool isActiveSlot)
    {
        if (isActiveSlot)
        {
            Debug.LogError($"[TOÁI BẢO] {equippedActiveTreasure.name} nổ tung! Nhân vật bị trừ {equippedActiveTreasure.baseStatBonus} Sát thương.");
            // PlayerStats.Instance.RemoveBaseATK(equippedActiveTreasure.baseStatBonus);
            equippedActiveTreasure = null; // Trống ô chủ động trong trận này
        }
        else
        {
            Debug.LogError($"[TOÁI BẢO] {equippedSupportTreasure.name} vỡ nát! Nhân vật bị trừ {equippedSupportTreasure.baseStatBonus} Máu.");
            // PlayerStats.Instance.RemoveBaseHP(equippedSupportTreasure.baseStatBonus);
            equippedSupportTreasure = null; // Trống ô hỗ trợ trong trận này
        }

        // Sinh ra VFX vỡ vụn lấp lánh quanh nhân vật để thông báo trực quan thay cho UI
        // Instantiate(shatterVFX, transform.position, Quaternion.identity);
    }
}

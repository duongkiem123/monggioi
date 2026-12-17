using UnityEngine;
using System.Collections.Generic;

public class MagicTreasureManager : MonoBehaviour
{
    public enum TreasureType { Attack, Defense }

    [System.Serializable]
    public class MagicTreasure
    {
        public string name;
        public TreasureType type;
        public int thanThucCost;      // Điểm thần thức yêu cầu
        public int maxUses;            // Giới hạn lượt sử dụng (-1 nếu là vô hạn)
        public int remainingUses;
        public float cooldown = 2f;    // Tốc độ kích hoạt tự động
        public GameObject projectilePrefab; // Hiệu ứng chiêu thức bắn ra
    }

    [Header("--- CHỈ SỐ NHÂN VẬT ---")]
    public int maxThanThuc = 100;
    public int currentUsedThanThuc = 0;

    [Header("--- KHO PHÁP BẢO MANG THEO ---")]
    public List<MagicTreasure> equippedTreasures = new List<MagicTreasure>();
    public int activeIndex = 0; // Vị trí pháp bảo đang xuất chiến

    private float fireTimer = 0f;

    // 1. HÀM TRANG BỊ PHÁP BẢO (Kiểm tra sức chứa Thần Thức)
    public bool EquipTreasure(MagicTreasure newTreasure)
    {
        if (currentUsedThanThuc + newTreasure.thanThucCost > maxThanThuc)
        {
            Debug.LogWarning($"[THẦN THỨC YẾU] Không đủ Thần thức để điều khiển {newTreasure.name}!");
            return false;
        }

        newTreasure.remainingUses = newTreasure.maxUses;
        equippedTreasures.Add(newTreasure); // Sửa lỗi .add thành .Add trong C#
        currentUsedThanThuc += newTreasure.thanThucCost;
        Debug.Log($"[THẦN THỨC] Đã nạp {newTreasure.name}. Sức chứa hiện tại: {currentUsedThanThuc}/{maxThanThuc}");
        return true;
    }

    private void Update()
    {
        if (equippedTreasures.Count == 0) return;

        // 2. HỆ THỐNG AUTO-FIRE (TỰ ĐỘNG KÍCH HOẠT THEO THỜI GIAN THỰC)
        fireTimer += Time.deltaTime;
        
        // Đảm bảo activeIndex luôn nằm trong phạm vi danh sách tránh lỗi IndexOutOfRangeException
        if (activeIndex >= equippedTreasures.Count)
        {
            activeIndex = 0;
        }

        MagicTreasure activeTreasure = equippedTreasures[activeIndex];

        if (fireTimer >= activeTreasure.cooldown)
        {
            fireTimer = 0f;
            ExecuteAutoFire(activeTreasure);
        }
    }

    // 3. XỬ LÝ KÍCH HOẠT CHIÊU THỨC TỰ ĐỘNG
    private void ExecuteAutoFire(MagicTreasure treasure)
    {
        // Giả lập bắn ra chiêu thức tấn công hoặc tạo vòng bảo vệ
        Debug.Log($"[AUTO-FIRE] Pháp bảo {treasure.name} tự động xuất chiêu!");
        if (treasure.projectilePrefab != null)
        {
            Instantiate(treasure.projectilePrefab, transform.position, Quaternion.identity);
        }

        // Nếu là pháp bảo giới hạn lượt sử dụng
        if (treasure.maxUses > 0)
        {
            treasure.remainingUses--;
            Debug.Log($"{treasure.name} còn lại {treasure.remainingUses} lần sử dụng.");

            if (treasure.remainingUses <= 0)
            {
                TriggerShatterBlast(treasure);
            }
        }
    }

    // 4. CƠ CHẾ TOÁI BẢO NGHỊCH THIÊN (NỔ TUNG KHI HẾT LƯỢT)
    private void TriggerShatterBlast(MagicTreasure treasure)
    {
        Debug.LogError($"[TOÁI BẢO] {treasure.name} ĐÃ NÁT! Kích hoạt nổ tung thiên địa, dọn sạch màn hình!");
        
        // Tạo hiệu ứng nổ tại đây (Ví dụ: Spawn một vụ nổ sát thương cực đại)
        // Instantiate(shatterExplosionPrefab, transform.position, Quaternion.identity);

        // Giải phóng Thần thức và xóa khỏi danh sách
        currentUsedThanThuc -= treasure.thanThucCost;
        equippedTreasures.Remove(treasure);

        // Tự động chuyển về pháp bảo đầu tiên trong danh sách để tiếp tục chiến đấu
        activeIndex = 0;
    }

    // Hàm chủ động đổi pháp bảo xuất chiến (Dành cho người chơi muốn đổi tay)
    public void SwitchTreasure(int index)
    {
        if (index >= 0 && index < equippedTreasures.Count)
        {
            activeIndex = index;
            fireTimer = 0f; // Reset nhịp bắn để pháp bảo mới ra chiêu luôn
            Debug.Log($"[XUẤT CHIẾN] Đã chuyển sang Pháp bảo: {equippedTreasures[activeIndex].name}");
        }
    }
}

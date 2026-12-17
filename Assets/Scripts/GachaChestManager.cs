using UnityEngine;
using System.Collections.Generic;

public class GachaChestManager : MonoBehaviour
{
    [System.Serializable]
    public class DropItem
    {
        public string itemName;
        public string tier; // "ThuongCo", "HoangKim", "CaoCap"
        public int weight;  // Trọng số tỷ lệ (Càng cao càng dễ ra)
    }

    [Header("--- KHO PHẦN THƯỞNG CẤU HÌNH SẴN ---")]
    public List<DropItem> kimDanLootPool = new List<DropItem>();

    [Header("--- CƠ CHẾ BẢO HIỂM THẦN VẬN ---")]
    public int thinThucPityCount = 0; // Số lần xịt liên tiếp
    private const int MAX_PITY = 10;   // Mốc chắc chắn ra đồ ngon

    // HÀM CHÍNH: MỞ RƯƠNG KIM ĐAN (GỌI KHI BẤM NÚT TRÊN UI SẢNH CHỜ)
    public DropItem OpenKimDanChest()
    {
        // 1. KIỂM TRA BẢO HIỂM TRƯỚC
        if (thinThucPityCount >= MAX_PITY)
        {
            thinThucPityCount = 0; // Reset bảo hiểm
            Debug.LogWarning("[THẦN VẬN NGHỊCH THIÊN] Kích hoạt bảo hiểm! Chắc chắn ra Mảnh Hoàng Kim!");
            return FindSpecificTierItem("HoangKim");
        }

        // 2. THUẬT TOÁN TÍNH TRỌNG SỐ TOÁN HỌC (WEIGHTED RANDOM)
        int totalWeight = 0;
        foreach (var item in kimDanLootPool)
        {
            totalWeight += item.weight;
        }

        int roll = Random.Range(0, totalWeight);
        int currentWeightSum = 0;

        foreach (var item in kimDanLootPool)
        {
            currentWeightSum += item.weight;
            if (roll < currentWeightSum)
            {
                // Kiểm tra xem món vừa trúng có phải Hoàng Kim không để quản lý điểm Pity
                if (item.tier == "HoangKim")
                {
                    Debug.Log($"[GACHA CHÚC MỪNG] Đại vận khí! Mở ra: {item.itemName}");
                    thinThucPityCount = 0; // Reset điểm xịt vì đã trúng đồ ngon
                }
                else
                {
                    thinThucPityCount++;
                    Debug.Log($"[GACHA] Nhận được: {item.itemName}. Điểm Thần Vận tích lũy: {thinThucPityCount}/{MAX_PITY}");
                }
                return item;
            }
        }

        return kimDanLootPool[0]; // Phòng hờ lỗi dữ liệu
    }

    // Hàm bổ trợ: Tìm đại một món đồ thuộc Tier mong muốn khi kích hoạt bảo hiểm
    private DropItem FindSpecificTierItem(string targetTier)
    {
        List<DropItem> validItems = kimDanLootPool.FindAll(x => x.tier == targetTier);
        if (validItems.Count > 0)
        {
            int randomIndex = Random.Range(0, validItems.Count);
            return validItems[randomIndex];
        }
        return kimDanLootPool[0];
    }
}

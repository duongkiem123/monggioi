using UnityEngine;
using System.Collections.Generic;

public class UIInventoryPanel : MonoBehaviour
{
    [Header("References")]
    public Transform contentParent; // Kéo object chứa Grid Layout Group vào đây
    public GameObject inventorySlotPrefab;

    private List<UIInventorySlot> activeSlots = new List<UIInventorySlot>();

    private void OnEnable()
    {
        // Lắng nghe sự kiện từ InventoryManager
        if (InventoryManager.Instance != null)
        {
            InventoryManager.Instance.onInventoryChanged += RefreshInventoryUI;
            RefreshInventoryUI(); // Cập nhật ngay khi vừa mở bảng
        }
    }

    private void OnDisable()
    {
        if (InventoryManager.Instance != null)
        {
            InventoryManager.Instance.onInventoryChanged -= RefreshInventoryUI;
        }
    }

    private void RefreshInventoryUI()
    {
        // Xóa UI cũ
        foreach (var slot in activeSlots)
        {
            Destroy(slot.gameObject);
        }
        activeSlots.Clear();

        // Lấy dữ liệu từ PlayerManager (đã được nạp ở InventoryManager)
        PlayerData data = PlayerManager.Instance.playerData;

        // Sinh UI mới dựa trên số lượng item đang có
        foreach (var inventorySlot in data.inventory)
        {
            GameObject slotGO = Instantiate(inventorySlotPrefab, contentParent);
            UIInventorySlot uiSlot = slotGO.GetComponent<UIInventorySlot>();
            
            uiSlot.SetupSlot(inventorySlot.itemID, inventorySlot.soLuong);
            activeSlots.Add(uiSlot);
        }
    }
}

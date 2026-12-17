using UnityEngine;
using UnityEngine.UI;

public class EquipmentPanel : MonoBehaviour
{
    [System.Serializable]
    public class EquipmentSlotUI
    {
        public Image slotIcon;
        public Button equipButton;
        public Button unequipButton;
        public Button enhanceButton;
    }

    public EquipmentSlotUI[] slots; // Gán từ Inspector, mỗi slot có icon, nút tháo, nút cường hóa

    void Start()
    {
        UpdateSlots();
    }

    public void UpdateSlots()
    {
        // Cập nhật icon cho từng slot dựa trên trang bị hiện tại của nhân vật
        if (PlayerManager.Instance == null || InventoryManager.Instance == null) return;

        string[] equipped = PlayerManager.Instance.playerData.equippedItems;
        for (int i = 0; i < slots.Length; i++)
        {
            if (i < equipped.Length && !string.IsNullOrEmpty(equipped[i]))
            {
                ItemSO itemData = InventoryManager.Instance.GetItemData(equipped[i]);
                if (itemData != null && slots[i].slotIcon != null)
                {
                    slots[i].slotIcon.sprite = itemData.itemIcon;
                    slots[i].slotIcon.enabled = true;
                }
            }
            else
            {
                if (slots[i].slotIcon != null)
                {
                    slots[i].slotIcon.sprite = null;
                    slots[i].slotIcon.enabled = false;
                }
            }
        }
    }

    public void OnSlotClick(int slotIndex)
    {
        /* Mở danh sách trang bị thay thế */
        Debug.Log("Click vào ô trang bị thứ: " + slotIndex);
    }

    public void OnEnhanceClick(int slotIndex)
    {
        if (EquipmentManager.Instance != null)
        {
            EquipmentManager.Instance.EnhanceItem((EquipmentSlotType)slotIndex);
            UpdateSlots();
        }
    }
}

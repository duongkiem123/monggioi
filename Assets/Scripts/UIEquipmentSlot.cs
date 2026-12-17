using UnityEngine;
using UnityEngine.UI;

public class UIEquipmentSlot : MonoBehaviour
{
    public EquipmentSlotType slotType;
    public Image equipmentIcon;
    public Button unequipButton;

    private void Awake()
    {
        unequipButton.onClick.AddListener(OnUnequipClicked);
    }

    public void UpdateSlot(string itemID)
    {
        if (string.IsNullOrEmpty(itemID))
        {
            equipmentIcon.sprite = null;
            equipmentIcon.enabled = false;
        }
        else
        {
            ItemSO itemData = InventoryManager.Instance.GetItemData(itemID);
            if (itemData != null)
            {
                equipmentIcon.sprite = itemData.itemIcon;
                equipmentIcon.enabled = true;
            }
        }
    }

    private void OnUnequipClicked()
    {
        // Gọi thẳng vào PlayerManager để tháo đồ
        PlayerManager.Instance.UnequipItem(slotType);
    }
}

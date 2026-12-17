using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class UIInventorySlot : MonoBehaviour
{
    [Header("UI Components")]
    public Image itemIcon;
    public TextMeshProUGUI quantityText;
    public Button slotButton;

    private string currentItemID;

    public void SetupSlot(string itemID, int quantity)
    {
        currentItemID = itemID;
        ItemSO itemData = InventoryManager.Instance.GetItemData(itemID);

        if (itemData != null)
        {
            itemIcon.sprite = itemData.itemIcon;
            itemIcon.enabled = true;
            quantityText.text = quantity > 1 ? quantity.ToString() : "";
            
            // Xóa sự kiện cũ và gắn sự kiện mới khi click vào item
            slotButton.onClick.RemoveAllListeners();
            slotButton.onClick.AddListener(OnSlotClicked);
        }
    }

    public void ClearSlot()
    {
        currentItemID = null;
        itemIcon.sprite = null;
        itemIcon.enabled = false;
        quantityText.text = "";
        slotButton.onClick.RemoveAllListeners();
    }

    private void OnSlotClicked()
    {
        if (string.IsNullOrEmpty(currentItemID)) return;
        
        ItemSO itemData = InventoryManager.Instance.GetItemData(currentItemID);
        
        // Logic khi click vào item (Ví dụ: Trang bị nếu là vũ khí)
        if (itemData is EquipmentData)
        {
            PlayerManager.Instance.EquipItem(currentItemID);
        }
        else
        {
            // Hiển thị Popup thông tin hoặc dùng vật phẩm (Đan dược)
            Debug.Log("Sử dụng vật phẩm: " + itemData.itemName);
        }
    }
}

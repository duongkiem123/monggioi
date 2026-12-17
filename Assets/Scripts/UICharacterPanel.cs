using UnityEngine;
using TMPro;

public class UICharacterPanel : MonoBehaviour
{
    [Header("Stats Text")]
    public TextMeshProUGUI playerNameText;
    public TextMeshProUGUI realmText;
    public TextMeshProUGUI hpText;
    public TextMeshProUGUI mpText;
    public TextMeshProUGUI attackText;
    public TextMeshProUGUI defenseText;
    public TextMeshProUGUI elementsText; // Hiển thị Linh căn

    [Header("Equipment Slots")]
    public UIEquipmentSlot[] equipmentSlots; // Sắp xếp theo thứ tự Enum EquipmentSlotType

    private void OnEnable()
    {
        PlayerManager.Instance.onHpMpChanged.AddListener(UpdateStatsUI);
        PlayerManager.Instance.onEquipmentChanged.AddListener(UpdateEquipmentUI);
        PlayerManager.Instance.onRealmChanged.AddListener(UpdateRealmUI);
        
        FullRefreshUI();
    }

    private void OnDisable()
    {
        PlayerManager.Instance.onHpMpChanged.RemoveListener(UpdateStatsUI);
        PlayerManager.Instance.onEquipmentChanged.RemoveListener(UpdateEquipmentUI);
        PlayerManager.Instance.onRealmChanged.RemoveListener(UpdateRealmUI);
    }

    private void FullRefreshUI()
    {
        PlayerData data = PlayerManager.Instance.playerData;
        playerNameText.text = data.nhanVatTen;
        elementsText.text = $"Kim: {data.kim} | Mộc: {data.moc} | Thủy: {data.thuy} | Hỏa: {data.hoa} | Thổ: {data.tho}";
        
        UpdateStatsUI();
        UpdateEquipmentUI();
        UpdateRealmUI();
    }

    private void UpdateStatsUI()
    {
        PlayerData data = PlayerManager.Instance.playerData;
        hpText.text = $"HP: {data.hp} / {data.hpMax}";
        mpText.text = $"MP: {data.mp} / {data.mpMax}";
        attackText.text = $"Công: {data.atk}";
        defenseText.text = $"Thủ: {data.def}";
    }

    private void UpdateRealmUI()
    {
        int realmLevel = PlayerManager.Instance.playerData.currentRealmLevel;
        RealmData realmData = CultivationManager.Instance.GetRealmData(realmLevel);
        realmText.text = realmData != null ? $"Cảnh Giới: {realmData.realmName}" : "Cảnh Giới: Phàm Nhân";
    }

    private void UpdateEquipmentUI()
    {
        string[] equipped = PlayerManager.Instance.playerData.equippedItems;
        for (int i = 0; i < equipmentSlots.Length; i++)
        {
            if (i < equipped.Length)
            {
                equipmentSlots[i].UpdateSlot(equipped[i]);
            }
        }
    }
}

using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class CharacterStatsPanel : MonoBehaviour
{
    [Header("Text hiển thị chỉ số")]
    public TextMeshProUGUI atkText;
    public TextMeshProUGUI defText;
    public TextMeshProUGUI hpText;
    public TextMeshProUGUI mpText;
    public TextMeshProUGUI potentialPointsText;

    [Header("Buttons tăng chỉ số")]
    public Button increaseAtkBtn;
    public Button increaseDefBtn;
    public Button increaseHpBtn;
    public Button increaseMpBtn;

    private PlayerData playerData;

    void Start()
    {
        if (PlayerManager.Instance != null)
        {
            playerData = PlayerManager.Instance.playerData;
            UpdateUI();
        }

        if (increaseAtkBtn != null)
            increaseAtkBtn.onClick.AddListener(() => AllocatePoint(ref playerData.atk, 1));
        if (increaseDefBtn != null)
            increaseDefBtn.onClick.AddListener(() => AllocatePoint(ref playerData.def, 1));
        if (increaseHpBtn != null)
            increaseHpBtn.onClick.AddListener(() => { 
                if (playerData != null) {
                    playerData.hpMax += 10; 
                    playerData.hp += 10; 
                    AllocatePoint(ref playerData.hpMax, 0); 
                }
            });
        if (increaseMpBtn != null)
            increaseMpBtn.onClick.AddListener(() => { 
                if (playerData != null) {
                    playerData.mpMax += 10; 
                    playerData.mp += 10; 
                    AllocatePoint(ref playerData.mpMax, 0); 
                }
            });
    }

    void AllocatePoint(ref float stat, float amount)
    {
        if (playerData == null) return;
        if (playerData.skillPoints <= 0) return; // Dùng skillPoints tạm làm điểm tiềm năng
        playerData.skillPoints--;
        stat += amount;
        UpdateUI();
        if (PlayerManager.Instance != null)
        {
            PlayerManager.Instance.onHpMpChanged.Invoke();
            // Lưu game
            PlayerManager.Instance.SavePlayerData();
        }
    }

    void UpdateUI()
    {
        if (playerData == null) return;
        if (atkText != null) atkText.text = "Tấn công: " + playerData.atk;
        if (defText != null) defText.text = "Phòng thủ: " + playerData.def;
        if (hpText != null) hpText.text = "HP: " + playerData.hpMax;
        if (mpText != null) mpText.text = "MP: " + playerData.mpMax;
        if (potentialPointsText != null) potentialPointsText.text = "Điểm tiềm năng: " + playerData.skillPoints;
    }
}

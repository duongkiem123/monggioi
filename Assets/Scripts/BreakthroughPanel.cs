using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class BreakthroughPanel : MonoBehaviour
{
    public Slider expSlider;
    public TextMeshProUGUI realmText;
    public TextMeshProUGUI expText;
    public Button breakthroughBtn;

    void Start()
    {
        if (breakthroughBtn != null)
            breakthroughBtn.onClick.AddListener(OnBreakthrough);
        
        UpdateUI();
        if (PlayerManager.Instance != null)
        {
            PlayerManager.Instance.onExpChanged.AddListener(UpdateUI);
        }
    }

    void OnDestroy()
    {
        if (PlayerManager.Instance != null)
        {
            PlayerManager.Instance.onExpChanged.RemoveListener(UpdateUI);
        }
    }

    void UpdateUI()
    {
        if (PlayerManager.Instance == null || CultivationManager.Instance == null) return;

        var data = PlayerManager.Instance.playerData;
        RealmData current = CultivationManager.Instance.GetRealmData(data.currentRealmLevel);
        RealmData next = CultivationManager.Instance.GetRealmData(data.currentRealmLevel + 1);
        
        if (realmText != null)
            realmText.text = current != null ? current.realmName : "Phàm nhân";

        if (next != null)
        {
            if (expSlider != null)
            {
                expSlider.maxValue = next.expRequired;
                expSlider.value = data.cultivationExp;
            }
            if (expText != null)
                expText.text = $"{data.cultivationExp}/{next.expRequired}";
            if (breakthroughBtn != null)
                breakthroughBtn.interactable = data.cultivationExp >= next.expRequired;
        }
        else
        {
            if (expSlider != null)
            {
                expSlider.maxValue = 1;
                expSlider.value = 1;
            }
            if (expText != null)
                expText.text = "Max";
            if (breakthroughBtn != null)
                breakthroughBtn.interactable = false;
        }
    }

    void OnBreakthrough()
    {
        if (CultivationManager.Instance != null)
        {
            CultivationManager.Instance.AttemptBreakthrough();
        }
    }
}

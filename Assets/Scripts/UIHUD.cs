using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class UIHUD : MonoBehaviour
{
    [Header("Bars")]
    public Slider hpSlider;
    public Slider mpSlider;

    [Header("Texts")]
    public TextMeshProUGUI hpText;
    public TextMeshProUGUI mpText;

    private void OnEnable()
    {
        // Đăng ký lắng nghe sự kiện thay đổi HP/MP từ PlayerManager
        if (PlayerManager.Instance != null)
        {
            PlayerManager.Instance.onHpMpChanged.AddListener(UpdateHUD);
            UpdateHUD(); // Cập nhật ngay khi HUD bật lên
        }
    }

    private void OnDisable()
    {
        // Hủy đăng ký để tránh rò rỉ bộ nhớ (Memory Leak)
        if (PlayerManager.Instance != null)
        {
            PlayerManager.Instance.onHpMpChanged.RemoveListener(UpdateHUD);
        }
    }

    private void UpdateHUD()
    {
        PlayerData data = PlayerManager.Instance.playerData;

        // Cập nhật Slider
        hpSlider.maxValue = data.hpMax;
        hpSlider.value = data.hp;

        mpSlider.maxValue = data.mpMax;
        mpSlider.value = data.mp;

        // Cập nhật Text
        hpText.text = $"{data.hp} / {data.hpMax}";
        mpText.text = $"{data.mp} / {data.mpMax}";
    }
}

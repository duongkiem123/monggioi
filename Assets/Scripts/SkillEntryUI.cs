using UnityEngine;
using TMPro;

public class SkillEntryUI : MonoBehaviour
{
    public TextMeshProUGUI skillNameText;
    public TextMeshProUGUI skillDescriptionText;

    public void Setup(object skillData)
    {
        if (skillData == null) return;

        // Cập nhật thông tin hiển thị của công pháp tại đây
        if (skillNameText != null)
        {
            skillNameText.text = skillData.ToString();
        }
    }
}

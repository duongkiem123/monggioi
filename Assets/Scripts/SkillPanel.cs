using UnityEngine;

public class SkillPanel : MonoBehaviour
{
    public Transform skillListContent;
    public GameObject skillEntryPrefab; // Prefab hiển thị từng skill

    void Start()
    {
        PopulateSkills();
    }

    void PopulateSkills()
    {
        if (SkillManager.Instance == null) return;
        
        foreach (var skill in SkillManager.Instance.allSkills)
        {
            if (skillEntryPrefab != null && skillListContent != null)
            {
                GameObject entryGO = Instantiate(skillEntryPrefab, skillListContent);
                SkillEntryUI entry = entryGO.GetComponent<SkillEntryUI>();
                if (entry != null)
                {
                    entry.Setup(skill);
                }
            }
        }
    }
}

using UnityEngine;

public class PetPanel : MonoBehaviour
{
    public Transform petListContent;
    public GameObject petEntryPrefab;

    void Start()
    {
        PopulatePets();
    }

    void PopulatePets()
    {
        // Hiển thị danh sách linh thú (ownedPets)
        Debug.Log("Đang tải danh sách Linh thú...");
    }
}

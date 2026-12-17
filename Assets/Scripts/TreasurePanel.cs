using UnityEngine;

public class TreasurePanel : MonoBehaviour
{
    public Transform treasureListContent;
    public GameObject treasureEntryPrefab;

    void Start()
    {
        PopulateTreasures();
    }

    void PopulateTreasures()
    {
        // Lấy danh sách pháp bảo từ PlayerData (hoặc hệ thống sở hữu) và hiển thị
        Debug.Log("Đang tải danh sách Pháp bảo của người chơi...");
    }
}

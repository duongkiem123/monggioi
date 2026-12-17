using UnityEngine;

public class UIManager : MonoBehaviour
{
    public static UIManager Instance { get; private set; }

    [Header("UI Panels (Kéo prefab hoặc object đã có sẵn trên Canvas vào)")]
    public GameObject inventoryPanel;
    public GameObject characterPanel;

    [Header("Custom Prefabs & Extra Screens")]
    public GameObject skillBookPanelPrefab;
    public GameObject pausePanelPrefab;
    public GameObject meditationPanelPrefab;
    public GameObject combatCanvasPrefab;

    private GameObject currentActivePanel;
    private GameObject combatCanvasInstance;

    void Awake()
    {
        if (Instance != null) { Destroy(gameObject); return; }
        Instance = this;
        DontDestroyOnLoad(gameObject);
    }

    void Start()
    {
        // Giả lập khởi tạo UI Chiến đấu khi màn hình GameWorld hoạt động
        InitializeCombatUI();
    }

    private void InitializeCombatUI()
    {
        if (combatCanvasInstance == null && combatCanvasPrefab != null)
        {
            combatCanvasInstance = Instantiate(combatCanvasPrefab, transform);
            DontDestroyOnLoad(combatCanvasInstance);
            combatCanvasInstance.SetActive(true);
        }
    }

    void Update()
    {
        // Khóa input nếu game đang pause
        if (GameManager.Instance != null && GameManager.Instance.isPaused) return;

        // Mở túi đồ bằng phím I hoặc B
        if (Input.GetKeyDown(KeyCode.I) || Input.GetKeyDown(KeyCode.B))
        {
            TogglePanel(inventoryPanel);
        }

        // Mở bảng nhân vật bằng phím C
        if (Input.GetKeyDown(KeyCode.C))
        {
            TogglePanel(characterPanel);
        }

        // Mở bảng Nhập Định bằng phím M
        if (Input.GetKeyDown(KeyCode.M))
        {
            if (meditationPanelPrefab != null)
            {
                OpenPanel(meditationPanelPrefab);
            }
        }
    }

    public void TogglePanel(GameObject panel)
    {
        if (panel != null)
        {
            bool isActive = panel.activeSelf;
            panel.SetActive(!isActive);
            
            // Tùy chọn: Bật bảng này lên thì tắt bảng kia nếu không muốn đè nhau
            // if (!isActive && panel == characterPanel) inventoryPanel.SetActive(false);
        }
    }

    public void OpenPanel(GameObject prefab)
    {
        if (prefab == null) return;

        // Ẩn panel hiện tại nếu có
        if (currentActivePanel != null)
        {
            currentActivePanel.SetActive(false);
        }

        // Tạo panel mới từ prefab hoặc tìm xem nó đã được sinh ra chưa
        GameObject panelInstance = GameObject.Find(prefab.name);
        if (panelInstance == null)
        {
            panelInstance = Instantiate(prefab);
            panelInstance.name = prefab.name;
            DontDestroyOnLoad(panelInstance);
        }

        panelInstance.SetActive(true);
        currentActivePanel = panelInstance;
        Debug.Log($"[UI] Đã mở bảng: {prefab.name}");
    }

    public void CloseCurrentPanel()
    {
        if (currentActivePanel != null)
        {
            currentActivePanel.SetActive(false);
            Debug.Log($"[UI] Đã đóng bảng: {currentActivePanel.name}");
            currentActivePanel = null;
        }
    }
}

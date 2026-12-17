using UnityEngine;
using UnityEngine.UI;
using TMPro;
using System.Collections.Generic;

public class MeditationPanel : MonoBehaviour
{
    [System.Serializable]
    public class TabEntry
    {
        public string tabName;
        public Button tabButton;           // Button để chọn tab
        public Image tabBackground;        // Để đổi màu khi active
        public GameObject panelPrefab;     // Prefab của panel con
        [HideInInspector] public GameObject panelInstance;
    }

    [Header("Tabs")]
    public TabEntry[] tabs;               // Gán từ Inspector
    public Transform contentArea;         // Nơi chứa panel con

    [Header("Close")]
    public Button closeButton;

    private TabEntry currentTab;

    void Start()
    {
        if (closeButton != null)
        {
            closeButton.onClick.AddListener(() => {
                // Tắt panel tu luyện này đi
                gameObject.SetActive(false);
            });
        }

        // Khởi tạo tất cả tab button
        foreach (var tab in tabs)
        {
            if (tab.tabButton != null)
            {
                tab.tabButton.onClick.AddListener(() => OnTabSelected(tab));
            }
        }

        // Mặc định chọn tab đầu tiên
        if (tabs != null && tabs.Length > 0)
        {
            OnTabSelected(tabs[0]);
        }
    }

    void OnTabSelected(TabEntry selected)
    {
        if (currentTab == selected) return;

        // Ẩn panel hiện tại
        if (currentTab != null && currentTab.panelInstance != null)
            currentTab.panelInstance.SetActive(false);

        // Hiển thị panel mới
        currentTab = selected;
        if (currentTab.panelPrefab != null)
        {
            if (currentTab.panelInstance == null)
            {
                currentTab.panelInstance = Instantiate(currentTab.panelPrefab, contentArea);
                // Đảm bảo panel con không bị phá hủy khi chuyển tab
            }
            currentTab.panelInstance.SetActive(true);
        }

        // Cập nhật giao diện tab (highlight)
        foreach (var tab in tabs)
        {
            if (tab.tabBackground != null)
            {
                bool isActive = (tab == currentTab);
                tab.tabBackground.color = isActive ? Color.yellow : Color.white;
            }
        }
    }
}

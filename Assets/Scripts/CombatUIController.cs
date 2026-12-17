using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class CombatUIController : MonoBehaviour
{
    [Header("Joystick")]
    public RectTransform joystickBackground;
    public RectTransform joystickHandle;
    public float joystickRadius = 50f;
    private Vector2 inputVector;
    private bool isDragging = false;

    [Header("Action Buttons")]
    public Button attackButton;
    public Button skillButton;
    public Button ultimateButton;
    public Button dodgeButton;

    [Header("Utility Buttons")]
    public Button autoButton;
    public Button pauseButton;
    public TextMeshProUGUI autoButtonText; // "Auto" / "Manual"

    [Header("Boss HP")]
    public GameObject bossHPBarPanel;
    public Slider bossHPSlider;
    public TextMeshProUGUI bossNameText;

    [Header("Quest Tracker")]
    public TextMeshProUGUI questTrackerText;

    private bool isAutoMode = false;
    private PlayerController playerController;

    void Start()
    {
        // Tìm PlayerController (có thể gán qua singleton hoặc FindObjectOfType)
        playerController = FindAnyObjectByType<PlayerController>();
        SetupJoystick();
        SetupButtons();
        
        if (bossHPBarPanel != null) 
            bossHPBarPanel.SetActive(false);

        // Đăng ký sự kiện BossManager
        if (BossManager.Instance != null)
        {
            BossManager.Instance.onBossSpawned += OnBossSpawned;
            BossManager.Instance.onBossDeath += OnBossDeath;
        }

        // Đăng ký cập nhật quest
        if (QuestManager.Instance != null)
        {
            QuestManager.Instance.onQuestProgressUpdated += UpdateQuestTracker;
            UpdateQuestTracker(null);
        }
    }

    void OnDestroy()
    {
        if (BossManager.Instance != null)
        {
            BossManager.Instance.onBossSpawned -= OnBossSpawned;
            BossManager.Instance.onBossDeath -= OnBossDeath;
        }
        if (QuestManager.Instance != null)
        {
            QuestManager.Instance.onQuestProgressUpdated -= UpdateQuestTracker;
        }
    }

    // ==================== JOYSTICK ====================
    void SetupJoystick()
    {
        if (joystickBackground != null && joystickHandle != null)
        {
            var joystickScript = joystickBackground.gameObject.GetComponent<JoystickHandler>();
            if (joystickScript == null)
            {
                joystickScript = joystickBackground.gameObject.AddComponent<JoystickHandler>();
            }
            joystickScript.Initialize(joystickBackground, joystickHandle, joystickRadius,
                (Vector2 dir) => inputVector = dir,
                (bool drag) => isDragging = drag
            );
        }
    }

    public Vector2 GetMovementInput()
    {
        return isDragging ? inputVector : Vector2.zero;
    }

    // ==================== BUTTONS ====================
    void SetupButtons()
    {
        if (attackButton != null) attackButton.onClick.AddListener(OnAttack);
        if (skillButton != null) skillButton.onClick.AddListener(OnSkill);
        if (ultimateButton != null) ultimateButton.onClick.AddListener(OnUltimate);
        if (dodgeButton != null) dodgeButton.onClick.AddListener(OnDodge);
        if (autoButton != null) autoButton.onClick.AddListener(OnToggleAuto);
        if (pauseButton != null) pauseButton.onClick.AddListener(OnPause);
    }

    void OnAttack()
    {
        if (playerController != null) playerController.PerformAttack();
    }

    void OnSkill()
    {
        // Mở panel chọn skill
        if (UIManager.Instance != null)
        {
            UIManager.Instance.OpenPanel(UIManager.Instance.skillBookPanelPrefab);
        }
    }

    void OnUltimate()
    {
        if (playerController != null) playerController.PerformUltimate();
    }

    void OnDodge()
    {
        if (playerController != null) playerController.Dodge();
    }

    void OnToggleAuto()
    {
        isAutoMode = !isAutoMode;
        if (autoButtonText != null)
        {
            autoButtonText.text = isAutoMode ? "Manual" : "Auto";
        }
        if (playerController != null)
        {
            playerController.SetAutoMode(isAutoMode);
        }
    }

    void OnPause()
    {
        if (GameManager.Instance != null)
        {
            GameManager.Instance.PauseGame();
        }
        if (UIManager.Instance != null)
        {
            UIManager.Instance.OpenPanel(UIManager.Instance.pausePanelPrefab);
        }
    }

    // ==================== BOSS HP ====================
    void OnBossSpawned(BossAI boss)
    {
        if (boss == null) return;

        if (bossHPBarPanel != null)
        {
            bossHPBarPanel.SetActive(true);
            if (bossNameText != null) bossNameText.text = boss.data.bossName;
            if (bossHPSlider != null)
            {
                bossHPSlider.maxValue = boss.data.baseHp;
                bossHPSlider.value = boss.currentHP;
            }
            boss.OnHPChanged += UpdateBossHP;
        }
    }

    void UpdateBossHP(int currentHP, int maxHP)
    {
        if (bossHPSlider != null)
        {
            bossHPSlider.maxValue = maxHP;
            bossHPSlider.value = currentHP;
        }
    }

    void OnBossDeath(BossAI boss)
    {
        if (boss == null) return;

        if (bossHPBarPanel != null)
        {
            bossHPBarPanel.SetActive(false);
            boss.OnHPChanged -= UpdateBossHP;
        }
    }

    // ==================== QUEST ====================
    void UpdateQuestTracker(QuestProgress progress)
    {
        if (questTrackerText == null) return;

        if (progress == null)
        {
            questTrackerText.text = "Nhiệm vụ: Tìm Linh Thảo Thượng Cổ";
            return;
        }

        if (QuestManager.Instance == null) return;

        QuestData quest = QuestManager.Instance.GetQuest(progress.questID);
        if (quest != null && progress.currentStepIndex < quest.steps.Length)
        {
            var step = quest.steps[progress.currentStepIndex];
            questTrackerText.text = $"{quest.questName}:\n- {step.stepDescription} ({progress.stepProgress[progress.currentStepIndex]}/{step.requiredCount})";
        }
        else
        {
            questTrackerText.text = quest != null ? quest.questName : "";
        }
    }
}

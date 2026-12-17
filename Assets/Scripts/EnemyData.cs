using UnityEngine;

[CreateAssetMenu(fileName = "NewEnemy", menuName = "Data/Enemy Data")]
public class EnemyData : ScriptableObject
{
    public string enemyID;
    public string enemyName;
    public float maxHP;
    public float atk;
    public float def;
    public float moveSpeed;
    public float attackRange;
    public float attackCooldown;
    
    [Header("Hệ Ngũ Hành")]
    public ElementType element;
}

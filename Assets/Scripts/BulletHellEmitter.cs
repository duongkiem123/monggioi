using UnityEngine;

public class BulletHellEmitter : MonoBehaviour
{
    public enum ShotPattern { Spiral, Ring, Spread, Direct }

    [Header("--- Cấu Hình Đạn ---")]
    public GameObject bulletPrefab;
    public float bulletSpeed = 5f;
    public float bulletLifeTime = 5f;

    [Header("--- Tham Số Bắn ---")]
    public ShotPattern pattern = ShotPattern.Spiral;
    public float fireRate = 0.2f; // Thời gian giãn cách giữa các loạt đạn (giây)
    public float rotationSpeed = 30f; // Tốc độ xoay đầu phát (độ/giây) cho dạng Spiral
    
    [Header("--- Cấu Hình Vòng Tròn (Ring) / Spread ---")]
    public int bulletsPerRing = 12;
    public float spreadAngle = 45f;
    public int spreadCount = 3;

    private float nextFireTime = 0f;
    private float currentAngle = 0f;
    private Transform playerTransform;

    void Start()
    {
        // Tìm kiếm mục tiêu người chơi
        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player != null)
        {
            playerTransform = player.transform;
        }
    }

    void Update()
    {
        // Xoay đầu phát đạn theo thời gian nếu dùng dạng Spiral
        if (pattern == ShotPattern.Spiral)
        {
            currentAngle += rotationSpeed * Time.deltaTime;
            if (currentAngle >= 360f) currentAngle -= 360f;
        }

        // Thực hiện tự động bắn theo chu kỳ thời gian
        if (Time.time >= nextFireTime)
        {
            FirePattern();
            nextFireTime = Time.time + fireRate;
        }
    }

    public void StartSpiralPattern()
    {
        pattern = ShotPattern.Spiral;
        nextFireTime = Time.time;
    }

    private void FirePattern()
    {
        if (bulletPrefab == null) return;

        switch (pattern)
        {
            case ShotPattern.Spiral:
                SpawnBullet(currentAngle);
                break;

            case ShotPattern.Ring:
                float angleStep = 360f / bulletsPerRing;
                for (int i = 0; i < bulletsPerRing; i++)
                {
                    SpawnBullet(i * angleStep);
                }
                break;

            case ShotPattern.Spread:
                float startAngle = transform.eulerAngles.z - (spreadAngle / 2f);
                float step = spreadAngle / Mathf.Max(1, spreadCount - 1);
                for (int i = 0; i < spreadCount; i++)
                {
                    SpawnBullet(startAngle + (i * step));
                }
                break;

            case ShotPattern.Direct:
                if (playerTransform != null)
                {
                    Vector2 direction = (playerTransform.position - transform.position).normalized;
                    float angle = Mathf.Atan2(direction.y, direction.x) * Mathf.Rad2Deg;
                    SpawnBullet(angle);
                }
                else
                {
                    SpawnBullet(transform.eulerAngles.z);
                }
                break;
        }
    }

    private void SpawnBullet(float angle)
    {
        Quaternion rotation = Quaternion.Euler(0f, 0f, angle);
        GameObject bullet = Instantiate(bulletPrefab, transform.position, rotation);
        
        // Gán vận tốc di chuyển cho đạn qua Rigidbody2D nếu có
        Rigidbody2D rb = bullet.GetComponent<Rigidbody2D>();
        if (rb != null)
        {
            Vector2 dir = new Vector2(Mathf.Cos(angle * Mathf.Deg2Rad), Mathf.Sin(angle * Mathf.Deg2Rad));
            rb.linearVelocity = dir * bulletSpeed;
        }
        else
        {
            // Nếu không có Rigidbody2D, gắn một Script di chuyển đơn giản
            BulletMovement movement = bullet.AddComponent<BulletMovement>();
            movement.speed = bulletSpeed;
            movement.angle = angle;
        }

        // Tự động hủy đạn sau một khoảng thời gian sinh tồn tránh tràn bộ nhớ
        Destroy(bullet, bulletLifeTime);
    }
}

// Lớp phụ trợ di chuyển đạn tuyến tính đơn giản
public class BulletMovement : MonoBehaviour
{
    public float speed;
    public float angle;

    void Update()
    {
        Vector3 dir = new Vector3(Mathf.Cos(angle * Mathf.Deg2Rad), Mathf.Sin(angle * Mathf.Deg2Rad), 0f);
        transform.position += dir * speed * Time.deltaTime;
    }
}

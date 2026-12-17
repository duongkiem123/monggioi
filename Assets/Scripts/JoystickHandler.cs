using UnityEngine;
using UnityEngine.EventSystems;

public class JoystickHandler : MonoBehaviour, IPointerDownHandler, IPointerUpHandler, IDragHandler
{
    private RectTransform background;
    private RectTransform handle;
    private float radius;
    private System.Action<Vector2> onInputUpdate;
    private System.Action<bool> onDragState;

    public void Initialize(RectTransform bg, RectTransform h, float r, System.Action<Vector2> inputCallback, System.Action<bool> dragCallback)
    {
        background = bg;
        handle = h;
        radius = r;
        onInputUpdate = inputCallback;
        onDragState = dragCallback;
    }

    public void OnPointerDown(PointerEventData eventData)
    {
        OnDrag(eventData);
        onDragState?.Invoke(true);
    }

    public void OnDrag(PointerEventData eventData)
    {
        Vector2 pos;
        RectTransformUtility.ScreenPointToLocalPointInRectangle(background, eventData.position, eventData.pressEventCamera, out pos);
        pos = Vector2.ClampMagnitude(pos, radius);
        handle.anchoredPosition = pos;
        Vector2 dir = pos / radius;
        onInputUpdate?.Invoke(dir);
    }

    public void OnPointerUp(PointerEventData eventData)
    {
        handle.anchoredPosition = Vector2.zero;
        onInputUpdate?.Invoke(Vector2.zero);
        onDragState?.Invoke(false);
    }
}

using UnityEngine;
using UnityEngine.EventSystems;

// Update 2.1: touch steering wheel + pedals for Android.
// Setup: put this on a Canvas object. Assign the steering-wheel RectTransform
// (a circular UI image, bottom-left) and wire pedal Buttons' PointerDown/Up
// events to OnGasDown/OnGasUp, OnBrakeDown/OnBrakeUp, OnHandbrakeDown/Up.
// Dragging around the wheel rotates it up to +/-135 degrees; releasing it
// auto-centers. Feeds BusController and (if present) BusWheelController.
public class BusTouchControls : MonoBehaviour, IPointerDownHandler, IDragHandler, IPointerUpHandler {
    [SerializeField] RectTransform steeringWheel;
    [SerializeField] float maxWheelDegrees = 135f;
    [SerializeField] float sensitivity = 1f;      // matches the game's steering-sensitivity setting
    [SerializeField] float autoCenterSpeed = 6f;  // how fast the wheel returns to centre
    BusController bus; BusWheelController wheels;
    float wheelDegrees, lastPointerAngle; bool dragging, gas, brake, handbrake;
    public float SteerInput => Mathf.Clamp(wheelDegrees / maxWheelDegrees, -1f, 1f); // +1 = full right

    void Awake() {
        bus = FindObjectOfType<BusController>();
        wheels = FindObjectOfType<BusWheelController>();
    }
    float PointerAngle(PointerEventData e) {
        Vector2 local;
        RectTransformUtility.ScreenPointToLocalPointInRectangle(
            steeringWheel, e.position, e.pressEventCamera, out local);
        return Mathf.Atan2(local.y, local.x) * Mathf.Rad2Deg;
    }
    public void OnPointerDown(PointerEventData e) {
        if (!steeringWheel) return;
        dragging = true; lastPointerAngle = PointerAngle(e);
    }
    public void OnDrag(PointerEventData e) {
        if (!dragging || !steeringWheel) return;
        float a = PointerAngle(e);
        float delta = Mathf.DeltaAngle(lastPointerAngle, a);
        lastPointerAngle = a;
        // Screen-space Y is up, so a clockwise drag gives a negative delta;
        // negate it so clockwise = steer right, like a real wheel.
        wheelDegrees = Mathf.Clamp(wheelDegrees - delta * sensitivity, -maxWheelDegrees, maxWheelDegrees);
    }
    public void OnPointerUp(PointerEventData e) { dragging = false; }
    public void OnGasDown() { gas = true; }
    public void OnGasUp() { gas = false; }
    public void OnBrakeDown() { brake = true; }
    public void OnBrakeUp() { brake = false; }
    public void OnHandbrakeDown() { handbrake = true; }
    public void OnHandbrakeUp() { handbrake = false; }

    void Update() {
        if (!dragging && wheelDegrees != 0f) { // auto-center on release
            wheelDegrees = Mathf.Lerp(wheelDegrees, 0f, Time.deltaTime * autoCenterSpeed);
            if (Mathf.Abs(wheelDegrees) < .5f) wheelDegrees = 0f;
        }
        if (steeringWheel) steeringWheel.localRotation = Quaternion.Euler(0f, 0f, -wheelDegrees);
        float throttle = gas ? 1f : 0f, braking = brake ? 1f : 0f;
        // BusController steer convention: +1 = left (keyboard Horizontal axis),
        // so invert the wheel's right-positive value.
        if (bus) bus.SetInput(throttle, braking, -SteerInput, handbrake);
        if (wheels) wheels.SetInput(throttle, braking, SteerInput, handbrake);
    }
}

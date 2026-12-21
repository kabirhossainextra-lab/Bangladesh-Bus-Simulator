using UnityEngine;

// Update 2.1: WheelCollider-based bus controller with suspension and tire
// grip (the production handling path; BusController stays as the simple
// Rigidbody prototype). Setup: add four WheelColliders (front-left,
// front-right, rear-left, rear-right) as children of the bus, assign them
// and their visual wheel meshes here, keep BusGearbox on the same object.
// Bus forward must be local +Z, up +Y. Drive it from BusInput (keyboard,
// steer +1 = left) or BusTouchControls (steer +1 = right, converted there).
[RequireComponent(typeof(Rigidbody))]
public class BusWheelController : MonoBehaviour {
    [SerializeField] WheelCollider frontLeft, frontRight, rearLeft, rearRight;
    [SerializeField] Transform frontLeftMesh, frontRightMesh, rearLeftMesh, rearRightMesh;
    [SerializeField] float motorTorque = 9000f, brakeTorque = 16000f;
    [SerializeField] float maxSteerAngle = 32f, maxSpeedKmh = 85f, reverseSpeedKmh = 18f;
    [SerializeField] float suspensionSpring = 65000f, suspensionDamper = 6500f, suspensionDistance = .28f;
    [SerializeField] float forwardGrip = 1.6f, sidewaysGrip = 1.9f; // tire friction stiffness
    BusGearbox gearbox; Rigidbody rb;
    float throttle, brake, steer; bool handbrake;
    public float SpeedKmh { get; private set; }
    public float NormalizedSpeed => Mathf.Clamp01(Mathf.Abs(SpeedKmh) / maxSpeedKmh);

    void Awake() {
        rb = GetComponent<Rigidbody>();
        rb.mass = 9500f; rb.drag = .08f; rb.angularDrag = 1.8f;
        rb.centerOfMass = new Vector3(0f, -.85f, .15f);
        gearbox = GetComponent<BusGearbox>();
        foreach (WheelCollider w in new[] { frontLeft, frontRight, rearLeft, rearRight }) {
            if (!w) continue;
            JointSpring spring = w.suspensionSpring;
            spring.spring = suspensionSpring; spring.damper = suspensionDamper;
            spring.targetPosition = .5f;
            w.suspensionSpring = spring;
            w.suspensionDistance = suspensionDistance;
            w.forceAppPointDistance = .12f;
            WheelFrictionCurve fwd = w.forwardFriction;
            fwd.extremumSlip = .4f; fwd.extremumValue = 1f;
            fwd.asymptoteSlip = .8f; fwd.asymptoteValue = .6f;
            fwd.stiffness = forwardGrip;
            w.forwardFriction = fwd;
            WheelFrictionCurve side = w.sidewaysFriction;
            side.extremumSlip = .25f; side.extremumValue = 1f;
            side.asymptoteSlip = .6f; side.asymptoteValue = .65f;
            side.stiffness = sidewaysGrip;
            w.sidewaysFriction = side;
        }
    }
    // steer: +1 = full right, -1 = full left (touch-wheel convention).
    public void SetInput(float t, float b, float s, bool h) {
        throttle = Mathf.Clamp01(t); brake = Mathf.Clamp01(b);
        steer = Mathf.Clamp(s, -1f, 1f); handbrake = h;
    }
    void FixedUpdate() {
        Vector3 lv = transform.InverseTransformDirection(rb.velocity);
        SpeedKmh = lv.z * 3.6f;
        int dir = gearbox ? gearbox.Direction : 1;
        float ratio = gearbox ? gearbox.CurrentRatio : 1f;
        // Speed-sensitive steering: less lock at highway speed.
        float steerAngle = steer * Mathf.Lerp(maxSteerAngle, maxSteerAngle * .28f, NormalizedSpeed);
        if (frontLeft) frontLeft.steerAngle = steerAngle;
        if (frontRight) frontRight.steerAngle = steerAngle;
        float motor = 0f;
        if (throttle > .01f && dir >= 0 && SpeedKmh < maxSpeedKmh)
            motor = throttle * motorTorque * ratio;
        else if (throttle > .01f && dir < 0 && SpeedKmh > -reverseSpeedKmh)
            motor = -throttle * motorTorque * .45f;
        // Rear-wheel drive (city buses), torque split over the rear axle.
        if (rearLeft) rearLeft.motorTorque = motor * .5f;
        if (rearRight) rearRight.motorTorque = motor * .5f;
        float service = brake * brakeTorque;
        foreach (WheelCollider w in new[] { frontLeft, frontRight, rearLeft, rearRight })
            if (w) w.brakeTorque = service;
        if (handbrake) { // locks the rear wheels; loosened sideways grip lets the tail step out
            if (rearLeft) rearLeft.brakeTorque = brakeTorque * 1.6f;
            if (rearRight) rearRight.brakeTorque = brakeTorque * 1.6f;
        }
        SetRearSidewaysGrip(handbrake ? sidewaysGrip * .45f : sidewaysGrip);
        SyncMesh(frontLeft, frontLeftMesh); SyncMesh(frontRight, frontRightMesh);
        SyncMesh(rearLeft, rearLeftMesh); SyncMesh(rearRight, rearRightMesh);
    }
    void SetRearSidewaysGrip(float stiffness) {
        foreach (WheelCollider w in new[] { rearLeft, rearRight }) {
            if (!w) continue;
            WheelFrictionCurve side = w.sidewaysFriction;
            if (Mathf.Abs(side.stiffness - stiffness) > .001f) {
                side.stiffness = stiffness; w.sidewaysFriction = side;
            }
        }
    }
    void SyncMesh(WheelCollider collider, Transform mesh) {
        if (!collider || !mesh) return;
        Vector3 pos; Quaternion rot;
        collider.GetWorldPose(out pos, out rot);
        mesh.position = pos; mesh.rotation = rot;
    }
}

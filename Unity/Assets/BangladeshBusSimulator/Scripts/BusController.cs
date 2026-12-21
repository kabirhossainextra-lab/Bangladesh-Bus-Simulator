using UnityEngine;
[RequireComponent(typeof(Rigidbody))]
public class BusController : MonoBehaviour {
    [SerializeField] float engineForce=18000f, brakeForce=26000f, steerTorque=6500f, maxSpeedKmh=85f, reverseSpeedKmh=18f, downforce=35f;
    BusGearbox gearbox; Rigidbody rb; float throttle, brake, steer; bool handbrake;
    public float SpeedKmh {get; private set;} public float NormalizedSpeed=>Mathf.Clamp01(Mathf.Abs(SpeedKmh)/maxSpeedKmh);
    public float Throttle=>throttle;
    void Awake(){ rb=GetComponent<Rigidbody>(); rb.mass=9500; rb.drag=.08f; rb.angularDrag=1.8f; rb.centerOfMass=new Vector3(0,-.85f,.15f); gearbox=GetComponent<BusGearbox>(); }
    public void SetInput(float t,float b,float s,bool h){throttle=Mathf.Clamp01(t);brake=Mathf.Clamp01(b);steer=Mathf.Clamp(s,-1,1);handbrake=h;}
    void FixedUpdate(){
        Vector3 lv=transform.InverseTransformDirection(rb.velocity); SpeedKmh=lv.z*3.6f;
        int dir=gearbox?gearbox.Direction:1; float ratio=gearbox?gearbox.CurrentRatio:1f;
        if(throttle>.01f && dir>=0 && SpeedKmh<maxSpeedKmh) rb.AddForce(transform.forward*throttle*engineForce*ratio);
        if(throttle>.01f && dir<0 && SpeedKmh>-reverseSpeedKmh) rb.AddForce(-transform.forward*throttle*engineForce*.45f);
        float braking=brake+(handbrake?1:0);
        if(braking>.01f && rb.velocity.sqrMagnitude>.1f) rb.AddForce(-rb.velocity.normalized*brakeForce*Mathf.Clamp01(braking));
        rb.AddTorque(Vector3.up*steer*steerTorque*Mathf.Clamp01(Mathf.Abs(SpeedKmh)/12f));
        rb.AddForce(-transform.up*downforce*rb.velocity.magnitude);
        rb.AddForce(-transform.right*lv.x*3f*rb.mass);
    }
}

using UnityEngine;
// Update 2.2 starter: park inside the marked bay before the timer ends.
public class BusParkingMission : MonoBehaviour {
    [SerializeField] BusController bus;
    [SerializeField] Transform bay;          // bay centre
    [SerializeField] Vector2 bayHalfSize = new Vector2(5.5f, 9f);
    [SerializeField] float timeLimit = 120f;
    public float TimeLeft { get; private set; }
    public bool Done { get; private set; }
    float hold;
    public void Begin(){ TimeLeft = timeLimit; hold = 0f; Done = false; }
    void Update(){
        if(Done || !bus || !bay) return;
        TimeLeft -= Time.deltaTime;
        Vector3 local = bay.InverseTransformPoint(bus.transform.position);
        bool inside = Mathf.Abs(local.x) < bayHalfSize.x && Mathf.Abs(local.z) < bayHalfSize.y;
        if(inside && Mathf.Abs(bus.SpeedKmh) < 1.5f) hold += Time.deltaTime;
        else hold = Mathf.Max(0f, hold - Time.deltaTime * 1.5f);
        if(hold >= 2f){
            Done = true;
            int reward = 800 + Mathf.RoundToInt(Mathf.Max(0f, TimeLeft)) * 10;
            Debug.Log("Parking complete! Reward " + reward); // add to wallet here
        } else if(TimeLeft <= 0f){
            Done = true; Debug.Log("Parking mission: time up.");
        }
    }
}

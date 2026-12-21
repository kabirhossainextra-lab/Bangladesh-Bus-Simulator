using UnityEngine;
// Update 2.2 starter: repair zone + bus wash zone (dirt builds while driving).
public class BusRepairGarage : MonoBehaviour {
    [SerializeField] BusController bus;
    public float Condition { get; set; } = 100f;   // 0..100
    public float Dirt { get; set; } = 0f;          // 0..100, wash resets
    bool insideRepair, insideWash;
    public float RepairCost => Mathf.Round((100f - Condition) * 22f);
    public float WashCost => Mathf.Round(120f + Dirt * 2.2f);
    void Update(){
        if(bus && Mathf.Abs(bus.SpeedKmh) > 2f) Dirt = Mathf.Min(100f, Dirt + Time.deltaTime * 0.05f);
        if(!Input.GetKeyDown(KeyCode.F) || !bus || Mathf.Abs(bus.SpeedKmh) > 1.5f) return;
        if(insideRepair && Condition < 99f){ /* deduct RepairCost from wallet */ Condition = 100f; }
        else if(insideWash && Dirt > 4f){ /* deduct WashCost from wallet */ Dirt = 0f; }
    }
    // Tag your trigger colliders "RepairZone" / "WashZone".
    void OnTriggerEnter(Collider o){
        if(o.CompareTag("RepairZone")) insideRepair = true;
        if(o.CompareTag("WashZone")) insideWash = true;
    }
    void OnTriggerExit(Collider o){
        if(o.CompareTag("RepairZone")) insideRepair = false;
        if(o.CompareTag("WashZone")) insideWash = false;
    }
}

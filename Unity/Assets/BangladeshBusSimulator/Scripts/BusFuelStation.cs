using UnityEngine;
// Update 2.2 starter: drive into the trigger, stop, press F to refuel for money.
// Wire: add a trigger Collider on the filling-station zone, assign bus + wallet.
public class BusFuelStation : MonoBehaviour {
    [SerializeField] BusController bus;
    [SerializeField] float pricePerLitre = 1.6f;
    public float FuelPercent { get; set; } = 100f;
    bool inside;
    void OnTriggerEnter(Collider other){ if(other.attachedRigidbody) inside = true; }
    void OnTriggerExit(Collider other){ inside = false; }
    void Update(){
        if(inside && bus && Mathf.Abs(bus.SpeedKmh) < 1.5f && Input.GetKeyDown(KeyCode.F))
            Refuel();
    }
    public float RefuelCost => Mathf.Round((100f - FuelPercent) * pricePerLitre);
    public bool Refuel(){
        if(FuelPercent >= 99f) return false;
        // TODO: check/deduct wallet money here (server-side in multiplayer).
        FuelPercent = 100f;
        Debug.Log("Refuelled. Cost was " + RefuelCost);
        return true;
    }
}

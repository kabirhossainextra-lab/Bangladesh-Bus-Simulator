using UnityEngine;
// Update 2.2 starter: traffic signal cycle + simple AI compliance check.
// AI vehicles call MustStop(distanceToSignal) each physics step.
public class TrafficSignalAI : MonoBehaviour {
    [SerializeField] float greenTime = 16f, yellowTime = 3f, redTime = 11f;
    [SerializeField] float phaseOffset = 0f;
    public enum State { Green, Yellow, Red }
    public State Current { get; private set; }
    void Update(){
        float cycle = greenTime + yellowTime + redTime;
        float t = (Time.time + phaseOffset) % cycle;
        Current = t < greenTime ? State.Green
                : t < greenTime + yellowTime ? State.Yellow : State.Red;
        // TODO: drive lamp emissive materials from Current.
    }
    // Target speed multiplier for an AI vehicle approaching this signal.
    public float SpeedFactor(float distanceToSignal){
        if(Current == State.Green) return 1f;
        if(Current == State.Yellow && distanceToSignal < 12f) return 1f; // already committed
        if(distanceToSignal < 10f) return 0f;                            // stop line
        return Mathf.Clamp01((distanceToSignal - 8f) / 26f);            // ease to a stop
    }
}

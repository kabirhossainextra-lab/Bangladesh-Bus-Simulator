using UnityEngine;
public class BusAudioController:MonoBehaviour {
    [SerializeField] BusController bus; [SerializeField] AudioSource engineSource,hornSource; [SerializeField] float idlePitch=.75f,maxPitch=1.65f;
    void Awake(){if(!bus)bus=GetComponent<BusController>();}
    void Update(){if(engineSource&&bus){engineSource.pitch=Mathf.Lerp(idlePitch,maxPitch,bus.NormalizedSpeed);engineSource.volume=Mathf.Lerp(.35f,.85f,bus.Throttle);}}
    public void SetHorn(bool on){if(!hornSource)return;if(on&&!hornSource.isPlaying)hornSource.Play();if(!on&&hornSource.isPlaying)hornSource.Stop();}
}

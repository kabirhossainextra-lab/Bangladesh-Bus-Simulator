using UnityEngine;
public class BusGearbox:MonoBehaviour {
    [SerializeField] bool automatic=true; [SerializeField] int gear=1,maxGears=5;
    public bool IsAutomatic=>automatic; public int Direction{get;private set;}=1; public int CurrentGear=>gear;
    public float CurrentRatio=>Direction<0?.45f:gear==1?1f:gear==2?.82f:gear==3?.68f:gear==4?.56f:.46f;
    BusController bus;
    void Awake(){bus=GetComponent<BusController>();}
    void Update(){if(automatic&&bus){float s=Mathf.Abs(bus.SpeedKmh);gear=s>48?5:s>36?4:s>23?3:s>10?2:1;}}
    public void ToggleAutomatic(){automatic=!automatic;}
    public void ShiftUp(){if(automatic)return;Direction=1;gear=Mathf.Clamp(gear+1,1,maxGears);}
    public void ShiftDown(){if(automatic)return;if(gear==1)Direction=-1;else gear=Mathf.Max(1,gear-1);}
}

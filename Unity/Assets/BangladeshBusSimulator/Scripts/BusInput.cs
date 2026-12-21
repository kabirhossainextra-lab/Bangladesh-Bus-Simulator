using UnityEngine;
[RequireComponent(typeof(BusController))]
public class BusInput:MonoBehaviour {
    BusController bus; BusDoorController doors; BusAudioController audioBus; BusGearbox gears; BusCameraRig cameras;
    void Awake(){bus=GetComponent<BusController>();doors=GetComponent<BusDoorController>();audioBus=GetComponent<BusAudioController>();gears=GetComponent<BusGearbox>();cameras=FindObjectOfType<BusCameraRig>();}
    void Update(){
        float t=(Input.GetKey(KeyCode.W)||Input.GetKey(KeyCode.UpArrow))?1:0;
        float b=(Input.GetKey(KeyCode.S)||Input.GetKey(KeyCode.DownArrow))?1:0;
        bus.SetInput(t,b,Input.GetAxisRaw("Horizontal"),Input.GetKey(KeyCode.Space));
        if(Input.GetKeyDown(KeyCode.E)&&doors)doors.ToggleDoors();
        if(Input.GetKeyDown(KeyCode.C)&&cameras)cameras.ToggleCamera();
        if(Input.GetKeyDown(KeyCode.H)&&audioBus)audioBus.SetHorn(true);
        if(Input.GetKeyUp(KeyCode.H)&&audioBus)audioBus.SetHorn(false);
        if(gears){if(Input.GetKeyDown(KeyCode.M))gears.ToggleAutomatic();if(Input.GetKeyDown(KeyCode.LeftBracket))gears.ShiftDown();if(Input.GetKeyDown(KeyCode.RightBracket))gears.ShiftUp();}
    }
}

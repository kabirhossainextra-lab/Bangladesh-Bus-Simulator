using UnityEngine; using TMPro;
public class BusDashboardUI:MonoBehaviour {
    [SerializeField] BusController bus; [SerializeField] BusGearbox gearbox; [SerializeField] TMP_Text speedText,gearText,modeText;
    void Update(){if(bus&&speedText)speedText.text=Mathf.Abs(bus.SpeedKmh).ToString("0")+" km/h";if(gearbox){if(gearText)gearText.text=gearbox.Direction<0?"R":gearbox.CurrentGear.ToString();if(modeText)modeText.text=gearbox.IsAutomatic?"AUTO":"MANUAL";}}
}

using UnityEngine;
public class BusCameraRig:MonoBehaviour {
    [SerializeField] Transform bus; [SerializeField] Camera followCamera,cockpitCamera;
    [SerializeField] Vector3 offset=new Vector3(0,4.5f,-10),lookOffset=new Vector3(0,1.8f,3); [SerializeField] float smooth=5;
    bool cockpit;
    void Start(){Apply();}
    void LateUpdate(){if(!bus||!followCamera||cockpit)return;Vector3 p=bus.TransformPoint(offset);followCamera.transform.position=Vector3.Lerp(followCamera.transform.position,p,Time.deltaTime*smooth);Vector3 target=bus.TransformPoint(lookOffset);followCamera.transform.rotation=Quaternion.Slerp(followCamera.transform.rotation,Quaternion.LookRotation(target-followCamera.transform.position),Time.deltaTime*smooth);}
    public void ToggleCamera(){cockpit=!cockpit;Apply();}
    void Apply(){if(followCamera)followCamera.enabled=!cockpit;if(cockpitCamera)cockpitCamera.enabled=cockpit;}
}

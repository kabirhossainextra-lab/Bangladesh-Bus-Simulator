using UnityEngine; using System.Collections;
public class BusDoorController:MonoBehaviour {
    [SerializeField] Transform frontDoor,rearDoor; [SerializeField] Vector3 openRotation=new Vector3(0,75,0); [SerializeField] float duration=.7f;
    Quaternion fc,rc,fo,ro; bool opened; Coroutine routine;
    public bool IsOpen=>opened;
    void Start(){if(frontDoor)fc=frontDoor.localRotation;if(rearDoor)rc=rearDoor.localRotation;fo=fc*Quaternion.Euler(openRotation);ro=rc*Quaternion.Euler(openRotation);}
    public void ToggleDoors(){opened=!opened;if(routine!=null)StopCoroutine(routine);routine=StartCoroutine(Animate(opened));}
    IEnumerator Animate(bool open){Quaternion fs=frontDoor?frontDoor.localRotation:Quaternion.identity,rs=rearDoor?rearDoor.localRotation:Quaternion.identity;float t=0;while(t<1){t+=Time.deltaTime/Mathf.Max(.01f,duration);if(frontDoor)frontDoor.localRotation=Quaternion.Slerp(fs,open?fo:fc,t);if(rearDoor)rearDoor.localRotation=Quaternion.Slerp(rs,open?ro:rc,t);yield return null;}}
}

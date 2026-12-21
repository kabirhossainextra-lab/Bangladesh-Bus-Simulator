using System.Collections.Generic;
using UnityEngine;
// Update 2.2 starter: route selection with level locks + saved stars.
// Mirrors the Three.js ROUTES table (city / express / full loop).
[System.Serializable]
public class BusRoute {
    public string id; public string displayName;
    public List<string> stops = new List<string>();
    public int unlockLevel = 1;
}
public class BusRouteManager : MonoBehaviour {
    public List<BusRoute> routes = new List<BusRoute>{
        new BusRoute{id="city", displayName="City Short — Uttara to Kuril", unlockLevel=1,
            stops=new List<string>{"Uttara","Airport","Khilkhet","Kuril"}},
        new BusRoute{id="express", displayName="Airport Express — Uttara to Farmgate", unlockLevel=2,
            stops=new List<string>{"Uttara","Airport","Kuril","Banani","Mohakhali","Farmgate"}},
        new BusRoute{id="full", displayName="Full Dhaka Loop", unlockLevel=1,
            stops=new List<string>{"Uttara","Airport","Khilkhet","Kuril","Banani","Mohakhali","Farmgate","Gulistan","Mirpur","Uttara"}},
    };
    public int PlayerLevel = 1;
    public BusRoute Current { get; private set; }
    public int NextStopIndex { get; private set; }
    public bool IsUnlocked(BusRoute r) => PlayerLevel >= r.unlockLevel;
    public bool StartRoute(string id){
        var r = routes.Find(x => x.id == id);
        if(r == null || !IsUnlocked(r)) return false;
        Current = r; NextStopIndex = 1;
        PlayerPrefs.SetString("selectedRoute", id); PlayerPrefs.Save();
        return true;
    }
    // Call when doors close after serving a stop. Returns true when route complete.
    public bool OnStopServed(string stopName){
        if(Current == null || NextStopIndex >= Current.stops.Count) return false;
        if(Current.stops[NextStopIndex] != stopName) return false;
        NextStopIndex++;
        return NextStopIndex >= Current.stops.Count;
    }
    public void SaveStars(string routeId, int stars){
        int best = PlayerPrefs.GetInt("routeStars_" + routeId, 0);
        if(stars > best){ PlayerPrefs.SetInt("routeStars_" + routeId, stars); PlayerPrefs.Save(); }
    }
}

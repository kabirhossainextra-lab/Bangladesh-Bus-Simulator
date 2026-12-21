using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Events;

// Update 2.1: route stops, passenger queue, boarding/alighting and fares.
// Route: Uttara -> Airport -> Khilkhet -> Farmgate -> Gulistan -> Mirpur.
// Setup: add one Stop entry per bus stop (name, Bangla name, stop Transform,
// shelter/queue anchor), assign the bus + BusDoorController, and optionally a
// simple passenger figure prefab for the visible queue. Call TryServeStop()
// when the player opens the doors inside a stop zone; it refuses while the
// bus is moving, mirroring the playable game. Fares: ৳10 + ৳10 per hop.
public class BusPassengerSystem : MonoBehaviour {
    [Serializable]
    public class Stop {
        public string name = "Uttara";
        public string nameBn = "উত্তরা";
        public Transform anchor;          // shelter / queue position
        public int waiting = 6;           // passengers currently in the queue
        [NonSerialized] public float cooldownUntil;
        [NonSerialized] public List<GameObject> queueFigures = new List<GameObject>();
    }
    [SerializeField] Stop[] stops = new Stop[] {
        new Stop { name = "Uttara",    nameBn = "উত্তরা" },
        new Stop { name = "Airport",   nameBn = "বিমানবন্দর" },
        new Stop { name = "Khilkhet",  nameBn = "খিলক্ষেত" },
        new Stop { name = "Farmgate",  nameBn = "ফার্মগেট" },
        new Stop { name = "Gulistan",  nameBn = "গুলিস্তান" },
        new Stop { name = "Mirpur",    nameBn = "মিরপুর" },
    };
    [SerializeField] BusController bus;
    [SerializeField] BusDoorController doors;
    [SerializeField] Transform doorAnchor;        // front-door step position on the bus
    [SerializeField] GameObject passengerPrefab;  // optional simple figure for the queue
    [SerializeField] int capacity = 45;
    [SerializeField] float stopRadius = 26f, boardingInterval = .6f, refillDelay = 45f;
    readonly List<int> onboardDestinations = new List<int>();
    bool serving;
    public int PassengerCount => onboardDestinations.Count;
    public int Capacity => capacity;
    public int TotalFaresEarned { get; private set; }
    public bool IsServing => serving;
    // (stopName, boarded, alighted, groupFareTaka) — hook the fare popup/HUD here.
    public UnityEvent<string, int, int, int> onStopServed = new UnityEvent<string, int, int, int>();

    void Awake() {
        if (!bus) bus = FindObjectOfType<BusController>();
        if (!doors) doors = FindObjectOfType<BusDoorController>();
        foreach (Stop s in stops) RefreshQueueFigures(s);
    }
    public int FareFor(int fromIndex, int toIndex) {
        int hops = (toIndex - fromIndex + stops.Length) % stops.Length;
        if (hops == 0) hops = 1;
        return 10 + hops * 10;
    }
    public int NearestStopIndex(float maxDistance) {
        int best = -1; float bestDist = maxDistance;
        for (int i = 0; i < stops.Length; i++) {
            if (!stops[i].anchor || !bus) continue;
            float d = Vector3.Distance(bus.transform.position, stops[i].anchor.position);
            if (d < bestDist) { bestDist = d; best = i; }
        }
        return best;
    }
    // Call when the doors open. Returns false (with a reason via Debug.Log)
    // when moving, already serving, not at a stop, or nobody to serve.
    public bool TryServeStop() {
        if (serving) return false;
        if (bus && Mathf.Abs(bus.SpeedKmh) > 4f) {
            Debug.Log("Doors blocked — stop the bus first."); return false;
        }
        int idx = NearestStopIndex(stopRadius);
        if (idx < 0) { Debug.Log("No bus stop here."); return false; }
        Stop stop = stops[idx];
        if (Time.time < stop.cooldownUntil) {
            Debug.Log(stop.name + ": next passengers are arriving…"); return false;
        }
        StartCoroutine(ServeStop(idx));
        return true;
    }
    IEnumerator ServeStop(int idx) {
        serving = true;
        Stop stop = stops[idx];
        int alighted = 0, boarded = 0, groupFare = 0;
        // Alighting first, one figure at a time walking away from the door.
        for (int i = onboardDestinations.Count - 1; i >= 0; i--) {
            if (onboardDestinations[i] != idx) continue;
            onboardDestinations.RemoveAt(i); alighted++;
            SpawnWalker(DoorPosition(), QueuePosition(stop, UnityEngine.Random.Range(4, 8)), true);
            yield return new WaitForSeconds(boardingInterval);
        }
        int space = capacity - onboardDestinations.Count;
        int toBoard = Mathf.Min(stop.waiting, space, UnityEngine.Random.Range(3, 10));
        for (int n = 0; n < toBoard; n++) {
            int dest = (idx + UnityEngine.Random.Range(1, stops.Length)) % stops.Length;
            int fare = FareFor(idx, dest);
            onboardDestinations.Add(dest);
            groupFare += fare; boarded++;
            stop.waiting = Mathf.Max(0, stop.waiting - 1);
            GameObject figure = TakeQueueFigure(stop);
            if (figure) StartCoroutine(WalkTo(figure, DoorPosition(), true));
            RefreshQueueFigures(stop); // queue shuffles forward
            yield return new WaitForSeconds(boardingInterval);
        }
        TotalFaresEarned += groupFare;
        stop.cooldownUntil = Time.time + refillDelay;
        onStopServed.Invoke(stop.name, boarded, alighted, groupFare);
        serving = false;
        yield return new WaitForSeconds(6f);
        stop.waiting = UnityEngine.Random.Range(4, 9);
        RefreshQueueFigures(stop);
    }
    Vector3 DoorPosition() {
        if (doorAnchor) return doorAnchor.position;
        return bus ? bus.transform.position + bus.transform.right * -1.8f
                   + bus.transform.forward * 3.5f : Vector3.zero;
    }
    Vector3 QueuePosition(Stop stop, int slot) {
        if (!stop.anchor) return Vector3.zero;
        return stop.anchor.position + stop.anchor.right * (slot * 1.5f - 4.5f);
    }
    void RefreshQueueFigures(Stop stop) {
        if (!passengerPrefab || !stop.anchor) return;
        while (stop.queueFigures.Count < stop.waiting) {
            GameObject f = Instantiate(passengerPrefab, QueuePosition(stop, stop.queueFigures.Count),
                                       stop.anchor.rotation);
            stop.queueFigures.Add(f);
        }
        while (stop.queueFigures.Count > stop.waiting) {
            int last = stop.queueFigures.Count - 1;
            Destroy(stop.queueFigures[last]);
            stop.queueFigures.RemoveAt(last);
        }
        for (int i = 0; i < stop.queueFigures.Count; i++)
            if (stop.queueFigures[i])
                StartCoroutine(WalkTo(stop.queueFigures[i], QueuePosition(stop, i), false));
    }
    GameObject TakeQueueFigure(Stop stop) {
        if (stop.queueFigures.Count == 0) return null;
        GameObject f = stop.queueFigures[0];
        stop.queueFigures.RemoveAt(0);
        return f;
    }
    void SpawnWalker(Vector3 from, Vector3 to, bool destroyAtEnd) {
        if (!passengerPrefab) return;
        GameObject f = Instantiate(passengerPrefab, from, Quaternion.identity);
        StartCoroutine(WalkTo(f, to, destroyAtEnd));
    }
    IEnumerator WalkTo(GameObject figure, Vector3 target, bool destroyAtEnd) {
        while (figure && Vector3.Distance(figure.transform.position, target) > .25f) {
            Vector3 p = figure.transform.position;
            Vector3 next = Vector3.MoveTowards(p, target, 2.6f * Time.deltaTime);
            next.y = Mathf.Abs(Mathf.Sin(Time.time * 9f)) * .09f; // simple walk bob
            figure.transform.position = next;
            Vector3 dir = target - p; dir.y = 0f;
            if (dir.sqrMagnitude > .001f)
                figure.transform.rotation = Quaternion.LookRotation(dir);
            yield return null;
        }
        if (figure && destroyAtEnd) Destroy(figure);
    }
}

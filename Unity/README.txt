# Bangladesh Bus Simulator — Update 2.1
## Unity first playable prototype

**Target:** Unity 2022.3 LTS, URP, Android + Windows. The included input script uses Unity's legacy Input Manager; set Active Input Handling to Both or Input Manager.

### Included C# scripts
- BusController: Rigidbody-based prototype driving and braking.
- BusInput: keyboard controls for desktop testing.
- BusGearbox: simplified automatic/manual gears.
- BusCameraRig: third-person/cockpit camera switching.
- BusDoorController: animated door pivots.
- BusAudioController: engine pitch and horn.
- BusDashboardUI: speed, gear and mode labels using TextMeshPro.
- BusTouchControls (2.1): Android touch steering wheel (drag to rotate,
  +/-135 degrees, auto-centers on release) + gas/brake/handbrake pedals.
- BusWheelController (2.1): WheelCollider controller with suspension
  spring/damper, forward/sideways tire grip, speed-sensitive steering,
  rear-wheel drive and handbrake rear lock.
- BusPassengerSystem (2.1): route stops Uttara -> Airport -> Khilkhet ->
  Farmgate -> Gulistan -> Mirpur, visible passenger queue, boarding/
  alighting walkers, per-hop fares (10 + 10/hop taka) and a group-fare event.

### Scene setup
1. Create a 3D URP project.
2. Create a Bus object. Its forward direction must be local +Z and up +Y.
3. Add Rigidbody, BoxCollider (or child colliders), and all scripts above.
4. Create front and rear door pivot objects at the hinge positions; parent the door meshes under them and assign the pivots.
5. Create Follow and Cockpit cameras. Add BusCameraRig to an empty object and assign the bus and both cameras.
6. Add looping engine AudioSource and horn AudioSource; assign them to BusAudioController.
7. Import TMP Essentials. Create Canvas labels for speed, gear and transmission mode; attach BusDashboardUI to a UI manager and assign references.
8. Make a test road using a Plane and road material. Add colliders to obstacles and road boundaries.
9. Touch controls (2.1): add a Canvas with a circular steering-wheel Image
   (bottom-left) and GAS/BRAKE/HAND Buttons; put BusTouchControls on the
   Canvas, assign the wheel RectTransform, and wire each Button's
   PointerDown/PointerUp events to OnGasDown/OnGasUp etc. The wheel object
   itself receives the drag (it implements the pointer/drag interfaces).
10. WheelColliders (2.1, optional production handling): add four
    WheelColliders as bus children at the wheel positions, assign them and
    the visual wheel meshes on BusWheelController, and remove/disable the
    simple BusController torque driving if you use it (keep BusGearbox).
    Tune suspension spring/damper and tire grip for your bus mass.
11. Passengers (2.1): add BusPassengerSystem, create one empty Transform per
    stop shelter (Uttara, Airport, Khilkhet, Farmgate, Gulistan, Mirpur),
    assign anchors + door anchor, optionally a simple passenger figure
    prefab for the queue, and call TryServeStop() when the doors open.
    Hook onStopServed for the fare popup/HUD.
12. Press Play.

### Keyboard controls
| Key | Action |
|---|---|
| W / Up | Accelerate |
| S / Down | Brake |
| A / D or arrows | Steer |
| Space | Handbrake |
| E | Toggle doors |
| C | Switch camera |
| H | Horn |
| M | Automatic/manual |
| [ / ] | Manual gear down/up |

### Important
This is a starter prototype, not a finished simulator. It contains no 3D bus model, map, textures, audio assets, or multiplayer backend. Update 2.1 adds the touch steering wheel/pedals, a WheelCollider controller and the passenger/stop system as scripts — you still build the scene, UI art and map yourself. Tune suspension/tire values for the chosen bus model. Only use assets you own or are licensed to use.

### Update 2.1 (this release)
1. Android touch controls and steering wheel UI — done (BusTouchControls).
2. WheelCollider suspension and tire grip — done (BusWheelController).
3. Passenger boarding, queue, fares and route stops incl. Khilkhet — done
   (BusPassengerSystem).

### Next roadmap
1. Improved engine RPM, clutch and braking feel.
2. Dhaka road blockout: Uttara → Airport Road → Khilkhet → Farmgate.
3. Traffic AI and Android performance profiling.

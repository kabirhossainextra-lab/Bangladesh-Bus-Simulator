# Development Documentation

The full design blueprint is in this folder as a PDF:

- **Bangladesh-Bus-Simulator-Development-Blueprint.pdf** — game design,
  feature plan and development blueprint (English).

## Architecture

The project has two tracks:

1. **Playable game (`Game/`)** — Three.js 3D game (`src/game.js` +
   `src/index.template.html`), packaged as a single self-contained HTML file
   by `build_standalone.py`, and wrapped for Android with a WebView app
   (`android/`, package `com.kabir.bussimulator`, min Android 7 / API 24,
   landscape, fully offline).
2. **Unity prototype (`Unity/`)** — C# starter scripts for Unity 2022.3 LTS
   URP. Their gameplay features were ported into the playable game:
   - `BusGearbox` → 5-gear AUTOMATIC/MANUAL transmission
   - `BusController` → speed, braking, handbrake, grip and downforce feel
   - `BusDashboardUI` → speed, gear and RPM dashboard
   - `BusDoorController` → animated doors, blocked while moving
   - `BusCameraRig` → smoothed chase/cockpit cameras
   - `BusAudioController` → engine pitch follows RPM
   - `BusInput` → keyboard control scheme

## Update 2.2 highlights

- Map: Kuril (flyover), Banani (towers), Mohakhali (terminal) — 9 stops
- Buses: City Mini Bus + Dhaka Nagar Double-Decker (6 total), showroom
  lineup, flame/wave liveries, destination board, driver figure
- Routes: 3 route cards with level locks + saved stars; parking missions
- Services: fuel / repair / wash + dirt system (🧰/F interaction)
- Career: profile card, editable name, daily reward; handling suspension
  roll/pitch; traffic lane-changing; D/N/R, hazard/indicators, H-shifter,
  cockpit arms + GPS phone, neon dash toggle
- Android versionName 2.2 / versionCode 4, same package/signing/save key;
  save migration defaults new fields
- Unity: BusFuelStation, BusRepairGarage, BusRouteManager,
  BusParkingMission, TrafficSignalAI starter scripts
- Full notes: `Docs/RELEASE_NOTES_2.2.md`

## Update 2.1 highlights

- Touch steering wheel UI in the playable game (drag/rotate ±135°,
  auto-centering, sensitivity setting, Settings toggle) alongside the
  existing ◀ ▶ buttons and keyboard steering
- Khilkhet (খিলক্ষেত) is a real route stop between Airport and Farmgate:
  shelter + Bangla/English signage, passenger queue, fares, minimap and
  nav integration; route is Uttara → Airport → Khilkhet → Farmgate →
  Gulistan → Mirpur → Uttara
- Passenger polish: queue shuffles forward, boarding/alighting walkers,
  running + final group fare popup
- New Unity scripts: `BusTouchControls.cs` (touch wheel + pedals),
  `BusWheelController.cs` (WheelCollider suspension/tire grip) and
  `BusPassengerSystem.cs` (stops/queue/boarding/fares, incl. Khilkhet)
- Android versionName 2.1 / versionCode 3, same package/signing/save key

## Update 2.0 highlights

- 5-gear gearbox with per-gear top speeds and auto-shift points
- Handbrake drift, stronger brakes, lateral grip
- RPM dashboard; engine audio pitch follows RPM and throttle
- Front + rear doors with smooth animation, blocked while moving
- Frame-rate-independent smoothed cameras
- In-game music player with loop and separate volume

## Build & release process

- **CI** (`.github/workflows/ci.yml`) validates the repository structure,
  checks JavaScript/Python syntax and builds the standalone HTML + ZIP
  artifact on every push.
- **Release** (`.github/workflows/release.yml`) runs on version tags
  (`v*`), packages a ZIP build and publishes a GitHub Release.
- Ready-made ZIP builds are also kept in `Builds/`.

## Signing

The Android keystore and its passwords are never committed. `build.sh`
reads `BSS_KEYSTORE_PASSWORD` and `BSS_KEY_PASSWORD` from the environment
and generates a local keystore on first build.

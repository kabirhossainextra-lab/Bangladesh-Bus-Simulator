# 🚌 Bangladesh Bus Simulator

A bus-driving simulator inspired by Dhaka, Bangladesh — drive city routes,
pick up passengers, earn fares, upgrade your bus and build your career.

**Current release: Update 2.1** — playable on Android and in any modern
browser, fully offline, landscape, fictional bus branding only.

## What's in this repository

| Folder | Contents |
| --- | --- |
| [`Unity/`](Unity/) | Unity C# prototype scripts (Unity 2022.3 LTS, URP): bus controller, gearbox, doors, camera rig, dashboard UI, audio, input, touch controls, WheelCollider controller and passenger system |
| [`Game/`](Game/) | The playable game development files — Three.js game source plus the Android WebView wrapper and build scripts |
| [`Docs/`](Docs/) | PDF documentation (development blueprint) and development notes |
| [`Prompts/`](Prompts/) | AI development prompts used to design and build the game |
| [`Builds/`](Builds/) | Ready-to-play ZIP builds (Android APK + standalone HTML) |
| [`.github/workflows/`](.github/workflows/) | GitHub Actions automation: CI validation, ZIP packaging and tagged releases |

## Game features (Update 2.1)

- **Touch steering wheel** — drag/rotate to steer (±135°, auto-centers on
  release, sensitivity setting applies); ◀ ▶ buttons and keyboard still work
- **Dhaka-inspired ring-road district** — Uttara → Airport → Khilkhet →
  Farmgate → Gulistan → Mirpur route with Bangla signs, flyover, footbridge, airport
  terminal, depot and filling station
- **4 buses** — City Local, Green City Coach, Dhaka Metro Double-Decker and
  the unlockable Night Sleeper, with paint colours, upgrades, repair and refuel
- **Driving physics** — 5-gear AUTOMATIC/MANUAL gearbox, handbrake drift,
  RPM dashboard, engine audio that follows RPM, doors blocked while moving
- **Traffic AI** — cars, CNG auto-rickshaws, cycle rickshaws, motorcycles,
  trucks and other buses in left-hand traffic
- **Passengers & career** — visible queue that shuffles forward, passengers
  walk to/from the door, group fare popup, per-passenger fares, money
  (৳), XP/levels/ranks, 7 missions, local save
- **Weather** — Sunny / Rain / Fog / Night / Auto cycle, headlights, wipers
- **Cameras** — chase, cockpit, front and top; touch controls + PC keyboard

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Accelerate / brake | W / S or ↑ / ↓ | Pedals |
| Steer | A / D or ← / → | Steering buttons |
| Handbrake | Space | HAND pedal |
| Doors | E | 🚪 button |
| Camera | C | Camera button |
| Horn / lights | H / L | On-screen buttons |
| AUTO/MANUAL gearbox | M | AUTO/MANUAL button |
| Manual gear down/up | [ / ] | − / + buttons |
| Pause | P / Esc | Pause button |

## Play the build

Download the ZIP from [`Builds/`](Builds/), then either:

- **Android:** install `BangladeshBusSimulator.apk` (Android 7+, landscape,
  offline). It installs over v1.0 keeping your progress.
- **PC / browser:** open `BangladeshBusSimulator.html` — one self-contained
  file, no internet needed.

## Build from source

```bash
# Standalone HTML (embeds Three.js + game; song embedded if present)
python3 Game/build_standalone.py

# Android APK (needs JDK 17 + Android SDK build-tools 34)
export BSS_KEYSTORE_PASSWORD="your-keystore-password"
export BSS_KEY_PASSWORD="your-key-password"
bash Game/android/build.sh
```

The signing keystore is generated locally on first build and is never
committed to this repository.

## Unity prototype

`Unity/Assets/BangladeshBusSimulator/Scripts/` contains the starter C#
scripts for a Unity 2022.3 LTS URP project (Android + Windows). Scene setup
steps are in [`Unity/README.txt`](Unity/README.txt). The Unity scripts are a
prototype foundation — their features (gearbox, doors, dashboard, camera)
were ported into the playable game in `Game/`.

## Honest status

- The playable game is stylised low-poly 3D (Three.js), not photorealistic
  Unity — chosen so one build runs offline on Android and PC.
- The map is one Dhaka-inspired district loop, not the full city.
- Multiplayer is planned for a future update and is **not** faked in 2.1.
- No real bus company names or logos are used.

## Roadmap

1. Larger Dhaka map (Uttara → Airport Road → Khilkhet → Farmgate and beyond)
2. More buses, routes, missions and garage customisation
3. Unity production build using the WheelCollider/touch/passenger scripts
4. Traffic AI and Android performance profiling
5. Real multiplayer with a game server

## License

No license has been granted yet — all rights reserved by the author.
Third-party components keep their own licenses (Three.js is MIT licensed).
Only use assets you own or are licensed to use.

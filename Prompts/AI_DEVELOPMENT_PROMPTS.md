# AI Development Prompts

Reusable prompts for designing and building Bangladesh Bus Simulator with an
AI assistant. Copy a prompt, fill in the bracketed parts, and iterate.

## 1. Master game-development prompt

```text
Act as a senior game developer and game designer. Build a playable
Bangladesh bus simulator game.

Requirements:
- Dhaka-inspired city district with bus stops: Uttara, Airport, Farmgate,
  Gulistan, Mirpur. Bangla signboards, flyover, footbridge, depot,
  filling station. Fictional bus branding only — no real company logos.
- Drive a bus on a fixed route, open doors at stops, pick up and drop off
  passengers, collect fares in taka (৳), earn XP, complete missions.
- Traffic AI: cars, CNG auto-rickshaws, cycle rickshaws, motorcycles,
  trucks and other buses, left-hand traffic, braking at signals.
- Weather: sunny, rain, fog, night. Headlights, horn, indicators, wipers.
- Cameras: chase, cockpit, front, top.
- Touch controls for Android (landscape) and keyboard for PC.
- Fully offline, one build for Android and browser.
- Save progress locally: money, XP, buses, upgrades, settings.

Build it step by step, test every feature yourself, and ship a playable
build — not a mockup. Be honest about anything that is not implemented;
never fake multiplayer or online features.
```

## 2. Unity C# scripts prompt

```text
Write Unity 2022.3 LTS (URP) C# prototype scripts for a bus simulator:
BusController (Rigidbody driving, braking, handbrake, grip), BusGearbox
(5-gear automatic/manual with per-gear top speeds), BusDoorController
(animated door pivots, blocked while moving), BusCameraRig (smoothed
chase and cockpit cameras), BusDashboardUI (speed, gear, RPM with
TextMeshPro), BusAudioController (engine pitch follows RPM, horn) and
BusInput (keyboard: WASD, Space handbrake, E doors, C camera, H horn,
M transmission, [ ] gear shift).
Bus forward must be local +Z, up +Y. Include scene setup instructions.
Keep the code clean, commented and production-structured.
```

## 3. Gameplay feature prompt

```text
Add this feature to the bus simulator: [feature name].
Design it like a real bus game: [describe behaviour, UI, controls,
rewards]. It must work with touch and keyboard, save its state, and not
break existing features (route, passengers, traffic, weather, career).
Test it end to end and report exactly what you verified.
```

## 4. Map / environment prompt

```text
Expand the Dhaka map: add [area/road/landmark]. Keep left-hand traffic,
bus stops with Bangla signs, zebra crossings, traffic signals and
pedestrian-safe pavements. Optimise for low-end Android: reuse geometry
and materials, limit draw calls, and keep a stable frame rate.
```

## 5. UI / menu prompt

```text
Design the main menu and HUD for a Bangladesh bus simulator: Continue,
New Game, Single Player, Garage/Buses, Map, Missions, Multiplayer,
Settings, Profile, Exit. Every button must work. HUD shows speed, RPM,
gear, fuel, condition, money, passengers and a minimap. Premium look,
readable on a phone in landscape, Bangla + English labels.
```

## 6. Traffic AI prompt

```text
Implement traffic AI for a Dhaka bus game: vehicles follow lanes in
left-hand traffic, brake for the player, for red signals and for each
other, and despawn/respawn smoothly. Vehicle types: car, CNG
auto-rickshaw, cycle rickshaw, motorcycle, truck, bus. Add a traffic
density setting (low/medium/high) that actually changes vehicle count.
```

## 7. Performance / optimisation prompt

```text
Profile the game on a low-end Android phone profile. Find the biggest
frame-time costs (draw calls, shadows, particles, physics) and optimise
them without removing features. Add quality settings (low/medium/high)
that measurably change rendering cost. Report before/after numbers.
```

## 8. GitHub repository + Actions prompt

```text
Create a public GitHub repository named Bangladesh-Bus-Simulator with:
Unity C# scripts, game development files, PDF documentation, AI
development prompts, ZIP builds and GitHub Actions automation
(CI validation on push, ZIP packaging, release on version tags).
Never commit keystores, passwords, tokens or private files.
Write a professional README with features, controls, build instructions
and an honest status/roadmap section.
```

## 9. Release prompt

```text
Prepare release [version]: update the version number everywhere, write
release notes (new features, fixes, known limits), build the Android APK
and standalone HTML, package them into a ZIP, verify the build installs
over the previous version keeping save data, and publish the release.
```

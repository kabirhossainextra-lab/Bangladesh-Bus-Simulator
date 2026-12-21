# Bangladesh Bus Simulator — Update 2.2 Release Notes

Version 2.2 (versionCode 4) • package `com.kabir.bussimulator` • Android 7+
(landscape, fullscreen, offline) + standalone HTML for PC browsers.
Installs over 2.1/2.0/1.0 keeping progress (same package, signing key, save key;
save migration adds new fields with safe defaults).

## Implemented and verified (automated self-test + headless screenshots)
- Map: Kuril, Banani, Mohakhali stops/zones (flyover, Banani towers,
  Mohakhali terminal), 9-stop route, Bangla+English signage
- Buses: City Mini Bus + Dhaka Nagar Double-Decker (6 total), garage
  showroom lineup, flame/wave liveries, live destination board, driver figure
- Routes: 3 route cards (city/express/full), level lock (express = Lv 2),
  stars saved per route, objective banner + served/total + progress bar
- Parking mission: timed depot bay, hold-to-complete, reward paid
- Services: fuel / repair / wash transactions verified (money + state change),
  dirt build-up + wash reset, minimap markers, 🧰/F interaction
- Career: profile card + editable name + ranks, daily reward once per day
  (second claim same day correctly refused)
- Handling/AI: suspension roll/pitch, steering return, braking curve,
  traffic lane changes + signal compliance (existing), player avoidance
- HUD/cockpit: D/N/R with real neutral, hazard/indicators, H-pattern
  shifter (manual), arms on wheel, GPS phone mount, neon dash toggle,
  top fuel bar, pedal styling
- Preserved from 2.1: AUTO/MANUAL 5-gear gearbox, handbrake, RPM dash,
  touch steering wheel, Khilkhet stop, passenger queue/fares, weather,
  song player (বাস ড্রাইভার ভাই), missions, career save
- Unity starter scripts for the new systems in `update-2.2-source/`

## Planned but NOT implemented (honest list)
- Online multiplayer — still needs a real server; menu says so, no fake lobby
- Photorealistic graphics / full real Dhaka map — stylised low-poly
  Dhaka-inspired district, not an exact replica
- Unity playable build — Unity side is starter C# scripts only; the playable
  game is Three.js (Android WebView + PC HTML)
- Real bus company branding — fictional names only (licensing)
- Ads / remove-ads / rate-us — deliberately absent (no fake placeholders)

## QA
- `?test=1` automated self-test: no JS errors; boarding/fares at Uttara,
  Airport, Khilkhet, Banani; route advances Khilkhet→Kuril, Banani→Mohakhali;
  new buses drive; refuel/repair/wash paid correctly; parking completes;
  route locks/stars; daily reward once/day; 2.1-save migration; neutral,
  hazard, suspension; gearbox/handbrake/wheel/music regressions pass
- Headless screenshots: menu, garage showroom, route select, cockpit, Banani
- APK signed + verified (apksigner), badging versionName 2.2 / versionCode 4

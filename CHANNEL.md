# Channel: Toonprint (English long-form YouTube, 16:9)

## Brand
- **Name: Toonprint**. From episode 002 on, every video says TOONPRINT: the top chrome bar, the cold-open title card, the outro logo, and the "FILE 00N" series label.
- Episode 001 (Antwerp) keeps "BLUEPRINT FILES". The user chose not to re-render it.
- Wordmark: "TOON" is solid cream with an ink outline, a pink drop shadow and bouncy rotated letters. "PRINT" is an outlined blueprint drawing with construction and dimension lines. Code: `src/v03/brand/Brand.tsx` (`Wordmark`).
- Tagline: "HEISTS · DISASTERS · CRIMES" / "DRAWN LAYER BY LAYER".
- Channel art: `Brand-Banner` (2560×1440) and `Brand-Avatar` (800×800), delivered to `videos/toonprint-*`.
- Channel keywords (YouTube Studio → Settings → Channel; given 2026-12-12, written without vidIQ data because its credits ran out): Toonprint, animated documentary, heist explained, famous heists, biggest heists in history, true crime animated, true story animated, disasters explained, engineering disasters, engineering failures, history explained, animated history, crime documentary, bank heist, diamond heist, how they did it, cartoon documentary, animated explainer, real stories, history documentary
- Palette: blueprint navy (`B.bg0`/`B.bg1`), line `#b8c2ff`, accent pink `#ff3d9a`. Fonts: Bebas Neue, Chakra Petch and IBM Plex Mono.

## Format
- Famous heists and disasters, explained layer by layer.
- Visuals: 2D blueprint SVG plus toon3d cards (`src/v03/h3d`).
- Structure: cold open, then about 6 chapters, about 8–10 minutes in all.
- Real people appear only as name cards: no real faces, no cloned voices.

## 3D lighting (from the user's reference, uploads/ref-lighting-002.mp4)
- The user wants the "premium low-poly" look: one strong low key sun from the side with crisp shadows, a cool sky fill (the sky dome as the environment light), a rim on the edges, warm glows and haze behind.
- Code: `src/v04/h3d/bridge.ts` → `MOODS` (0 day, 1 dusk), `skyMat`, `addRim` (fresnel rim, off on flat road, ground and water), physical materials via the local `toon()`; tone mapping Neutral and the PMREM sky in `Bridge3D.tsx`.
- Dusk mood (purple to peach sky, lamp halos, headlights) for the happy "before" parts; day mood for the disaster.
- Free model sites (kenney.nl) refuse automatic downloads from the cloud; trees and cars are built in code.

## Cars and camera (from the user's reference, uploads/ref-cars-camera-002.mp4)
- Cars: glossy period models with clearcoat paint, chrome, whitewalls, glass and a real interior (`src/v04/h3d/car30.ts`). Characters stay toon; the world and cars are glossy 3D.
- Camera: a cut every 1 to 2 s. Mix drone swoops, low road-level tracking beside a car, POV from the driver seat, push-ins on details, top-down aerials, and a handheld shake on the dramatic beats.
- Close shots get background blur (`dof` in the shot options). Car-mounted moves use `rig` keys local to the car (`Rig` in `bridge.ts`).
- The test reel is `V04-Reel` in `src/v04/Comps.tsx`.

## Videos
| # | Title | Status |
|---|---|---|
| 001 | The Antwerp Diamond Heist | delivered (`videos/03-antwerp-heist`) |
| 002 | The Bridge That Danced Itself to Death (Tacoma Narrows) | delivered 2026-12-10: 8:34, 1080p HEVC (`toonprint-002-youtube.mp4`, 91 MB) + phone 720p; chapters/description in `videos/04-tacoma-bridge/YOUTUBE.md`; 7 chapters in `src/v04/ep`, code-made music + 3D world sound (`ep/audio.py`), render `ep/render.py`, master `ep/finish.py` |

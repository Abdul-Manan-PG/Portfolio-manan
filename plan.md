# Portfolio Redesign Roadmap: Abdul Manan

**Architecture Vision:** "Graphite & Signal" Design System with continuous Bézier Route Spine, persistent dynamic HUD anchors, high-impact micro-widgets, deep engineering chronicles, and standardized interactive labs.

---

## Progress Overview

| Phase | Description | Status | Verification Artifacts |
|---|---|---|---|
| **Phase 1** | Foundation: Graphite & Signal Theme Tokens, Fonts, Responsive Shell, Clean Nav | **COMPLETED** | `27_phase1_desktop_hero.png`<br>`28_phase1_desktop_nav_active.png`<br>`29_phase1_mobile_hero.png` |
| **Phase 2** | Hero & The Route Spine: Bézier Central Circuit, 5 Alternating Stations, 5 Micro-Widgets, Sticky HUD Odometer & Ticker | **COMPLETED** | `30_phase2_desktop_station0_origin.png`<br>`31_phase2_desktop_station1_pointers.png`<br>`32_phase2_desktop_station2_fastgo.png`<br>`33_phase2_desktop_station3_messpro.png`<br>`34_phase2_mobile_station0.png`<br>`35_phase2_mobile_station1.png` |
| **Phase 3** | Flagship Projects, Skills Strip & Terminal Finale: 4 Flagship TiltCards with live metrics, SystemMap topology switcher, double-looping Skills Marquee with live proof callout, Terminal Finale with dynamic SVG signature reveal & action pills | **COMPLETED** | `36_phase3_desktop_flagship_projects.png`<br>`37_phase3_desktop_system_topology.png`<br>`38_phase3_desktop_skills_marquee.png`<br>`39_phase3_desktop_finale_manifesto.png`<br>`40_phase3_mobile_projects.png`<br>`41_phase3_mobile_finale.png` |
| **Phase 4** | Deep Pages & Labs: `/journey` (17 chapters, Git commit badges, chapter HUD), `/projects` (17 cataloged systems, filterable by Systems / Full-Stack / Mobile / AI / Foundations), standardized `LabFrame` with lazy-loading and CS rules | **COMPLETED** | `42_phase4_desktop_journey_header.png`<br>`43_phase4_desktop_journey_labframe_rules.png`<br>`44_phase4_desktop_projects_flagship.png`<br>`45_phase4_desktop_projects_catalog_all.png`<br>`46_phase4_desktop_projects_catalog_systems.png`<br>`47_phase4_desktop_projects_catalog_mobile.png`<br>`48_phase4_mobile_journey.png`<br>`49_phase4_mobile_projects.png` |
| **Phase 5** | Polish & Audits: SEO metadata (OpenGraph, Twitter cards, keywords, Person schema), layout collision verification across all 13 viewports (320px to 1920px), responsive mobile audits | **COMPLETED** | `npm run build` PASS<br>`npm run check:layout` 13/13 PASS |

---

## Key Achievements & Implementation Details

1. **Anti-Reading-Fatigue Design**:
   - Every station on the homepage is strictly limited to 1 sentence (under 15 words) with functional micro-widgets (`OriginDot`, `MemoryBlocks`, `HeapPath`, `LoadBalancer`, `QrBeacon`).
   - Detailed narratives, commit hashes, code blocks, and playable labs are housed in dedicated deep pages (`/journey` and `/projects`).

2. **Graphite & Signal Design Identity**:
   - Single cohesive theme: `#0A0C0F` background, `#11151A` surface, `#242B34` hairline borders, `#4DF0B4` signal green (≤ 5% screen coverage for interactive emphasis), `#E9EDF1` primary ink, `#8C97A3` secondary muted text.
   - Space Grotesk (display), Inter (body), JetBrains Mono (code/HUD).

3. **Standardized LabFrame Component**:
   - Clean instrument frame featuring green pulse indicator, title, CS concept badge, rules drawer disclosure, reset controls, and diagnostic footer.
   - Dynamic lazy-loading with skeleton loader so that heavy interactive game loops and simulations are only mounted on-demand.

4. **13-Viewport Collision Verification**:
   - Verified across all 13 breakpoints from 320x640 to 1920x1080 with 0 horizontal collisions and clean mobile rail layouts.

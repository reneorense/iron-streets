# IRON STREETS  |  Android technical audit

21 December 2026 · Baseline 4.4.1 · Playtest 4.4.2 (442)

## Baseline and recovery

Use IronStreets441-Source.zip for rollback. All 233 files under game/ matched assets/game/ in IronStreets441.apk byte for byte. Both APKs passed the supplied v2 verifier. Package com.ren.ironstreets.neon440 and the original signing certificate are retained. No GitHub changes were made.

| Evidence | Result |
|---|---|
| [main](https://github.com/reneorense/iron-streets/commit/b6c0efb0a39623027390f8e8453b6ececf9b32d7) | 3.6.5 Orion Ricochet |
| development | 5ba8bad, 2.8 |
| [apk-4.4.1](https://github.com/reneorense/iron-streets/commit/e8a9d77b98364a391bcfe74d2d8d1e381e86ec8c) | Distribution workflow and four APK parts. Workflow SHA-256 matches the Library APK. |
| 4.4.1 APK SHA-256 | 7e44f72b520afe60546928e6667ff424a2bb10ae744e7b370e489a0a8af6d4a0 |
| 4.4.1 source SHA-256 | 2f689effb7aa67a06ba3a06dbfe1349632ec59bbedff02f89fc49cda2b49277e |
| 4.4.2 APK SHA-256 | c0e4511aa4fd887c4923639192167f734b07c48117e8a288543602d229a5aadc |

I reviewed the fighter selector screenshot, rainy title artwork, the intro, sampled opening clips and the 4.3.2 movement reel. The latter shows an earlier gait test. No confirmed 4.4.1 live combat capture was identified. The supplied project brief sets the approval criteria. The comparison sheet uses isolated game renderers on a diagnostic background.

## 1. Architecture

The Android WebView loads local HTML, JavaScript, Canvas 2D, audio and video. game/index.html owns input, simulation, collisions, camera, UI and much of the draw order. Modules under game/manila layer newer features over older fallback paths. build.py packages the files with shell.zip. Android Activity source is absent, so native lifecycle changes require recovering that source. Keep this package and simulation for the next animation iteration.

## 2. Character rendering

Ren338.draw tries Restore431, Stride371, Street370 and atlas fallback in sequence. Orion360 has its own cel selection and shares some movement and weapon code. The camera projects a lane and height into a 2D image. Character volume depends on artwork, cut boundaries and relative scaling. A global skeleton change would miss several paths.

## 3. Animation and skeleton

Restore431 uses complete drawings for unarmed Ren. Stride371 builds pieces from imagery. Living430 solves limb endpoints and rotates cutouts for eligible standard thugs. Its Ren path is a comparison mode. Balance420 rigs parts of the wider roster, with exclusions for particular costumes and enemies. A single full-body skinned mesh is absent. Calibrate fist shape, upper arm overlap, boot anchors and guard proportions independently of move timing.

## 4. Combat

| Ren move | Startup | Contact window including impact | Remaining time | Base damage | Reach |
|---|---:|---:|---:|---:|---:|
| Jab | 30 ms | 80 ms | 50 ms | 11 | 84 |
| Cross | 30 ms | 90 ms | 60 ms | 14 | 88 |
| Finishing kick | 50 ms | 130 ms | 100 ms | 28 | 108 |

index.html checks facing, lane, height, reach and a once-per-swing set. Buffered cancels and consecutive hits feed the chain. The game has launch, knockdown, auto-combo and separate super timelines. Orion’s idle trick is distinct from enemy air juggling. After five grounded idle seconds he watches, then starts juggling at about 6.04 seconds if unarmed. Walking resets the timer. No balance, hit-stop, cancel or input edits in 442.

## 5. Biomechanics

In 441 a moving target crossing 78 units could change the punch sheet twice during one held contact. At simulated distances 82, 81, 77, 76 and 80, the jab switched from extended to short and back. In 442 Living430 samples reach once per strike or auto-combo beat. startPlayerAttack resets the latch. Hit detection still follows current positions. A target closing rapidly can now leave the image overextended. Test this against crowds. Guard-to-extension remains abrupt because 30 ms leaves fewer than two 60 Hz ticks before contact. Add an authored shoulder lead and an elbow-first recovery while retaining contact timing.

## 6. Enemy reactions

Impact410 accumulates velocity and Balance420 classifies strikes. Living430 previously applied the same local recoil to both directions. In 442 a rear hit redirects hip, spine, head and trailing leg offsets relative to guard with 74% amplitude, an initial tuning choice. After nine ticks, local hip displacement was −12.89 for both directions in 441 and −12.89 front versus +9.54 rear in 442. This covers upright standard thugs. Knockdown, bosses and other roster paths retain their prior behavior. Check repeated hits and sudden front-to-back changes before applying this to more characters.

## 7. Weapons

Impact410 and Stride371 implement material-specific trajectories and grip transforms. Bat and pipe include support-hand treatment. Blade weapons share a family. The pickup code immediately assigns the item and enters land for 160 ms. Durability decreases on completed swings, including misses. The generic break notice clears the weapon. A full reach, grasp, lift and discard sequence remains missing. Orion doubles base weapon damage against enemies and compensates on props. Ren uses the base table. Preserve this distinction pending a balance decision.

## 8. Camera

camera31 selects walk, fight, boss and climax framing with velocity look-ahead, combo zoom and separate super behavior. Approach framing, projection and reduced-motion handling coexist. Check edge threats and return to normal framing in the six-boss penthouse. No camera changes in this patch.

## 9. Sound

Web Audio mixes music, ambience, recorded banks and Foley410. All 20 embedded WAV clips in that bank decoded for analysis. Wood, steel, glass and edge each have two swing and two impact clips. Swing onset reached 10% of peak at 13–27 ms, impacts at approximately 0 ms. These are file timings only. Ignite, flare, orbit and nova have one sample each. The generic glass impact route lacks a dedicated last-use break event in the durability branch. Separate final shatter from ordinary bottle contact. Check head/body differentiation, repeated hits, overlapping super cues and asset rights before production release.

## 10. Performance

The simulation runs at fixed 1/60 s with interpolated render positions and a 67 ms frame delta cap. budgetFrame350 observes late frames over 0.8 s intervals. The player previously calculated unused articulated poses while full cels were active. 442 skips that work outside comparison mode. Per-tick enemy snapshots, camera filters, sorting, cutout caches and video decode remain profiling targets. No measured Android FPS or latency result. Capture median, p95 and p99 frame times over three identical 60-second crowd fights and repeat after ten minutes of play.

## 11. Outstanding issues and verification

Confirmed gaps include sparse punch poses, immediate pickup, generic break handling and divergent enemy rendering. The pickup handler has ten-second damage and defense buffs at 1.5× outgoing and 0.5× incoming. Rocket and a distinct Bubble Shield were not verified. The 16 stage entries include The Penthouse and The Chairman’s Office. Full traversal and the statue encounter remain untested.

Both versions ran through test442.cjs. All 305 weapon samples per build had finite transforms, all five Orion weapon multipliers passed, idle gating/reset passed, and the newer build passed the directional and reach assertions. All 59 script elements in the updated page parsed. The motion sheet was visually inspected. Weapon grip placement and audio sync require live review.

The supplied Playwright suite could not launch its missing Chromium executable. The separate browser could not reach the local server. No Android device or emulator was available. Launch, intro replay, menu navigation, save migration, multitouch, live combo chaining, specials, camera, stage progression and boss completion are open checks.

## 12. Roadmap

1. Test 442 over 441 on the same phone. Retain saves, skip both openings, enter each fighter, jab a moving target, reverse a thug and test the two-hit trigger. Capture a 60 fps close-up with audio.
2. Author Ren’s jab and cross transition drawings with stable wrists and planted feet. Compare against Orion and the thug at equal scale. Require stable silhouettes, correct contact on the first active tick and no change in damage or cancel timing.
3. Carry the last rendered pose into stagger, fall and recovery for each roster path. Test chained strikes, opposite sides, wall contact and bosses separately.
4. Build hand anchors for reach, carry and release. Review bat, pipe, bottle, dagger and bolo in both directions for both fighters. Align material sounds to contact and breakage.
5. Run the 16-stage regression, profile the heaviest encounters and verify all three power-ups. Recover native shell source and synchronize the verified game tree with GitHub when authorized.

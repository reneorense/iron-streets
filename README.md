# Iron Streets 4.4.2 — Neon Revival

A Manila arcade beat ’em up. Play as Ren or Orion across 16 stages, from the downtown streets to the Chairman’s office.

[Android playtest downloads](https://github.com/reneorense/iron-streets/releases) · [Signing and updates](SIGNING.md) · [Motion audit](AUDIT.md)

### Changes since 4.4.1

- Ren keeps the same punch reach pose throughout each strike or combo beat, even when an enemy moves closer. Hit detection still tracks current positions.
- Standard standing thugs recoil in the direction of the hit. Boss and knockdown behavior is unchanged.
- The renderer skips unused pose calculations. Combat damage, cancel windows and input timing are unchanged.

The game selects a Ren or Orion opening on launch. Tap to skip, or use Reset Game to replay the intro without clearing progress. The fighter selector includes both characters’ combat previews.

### Run locally

Use Node.js 20 or newer and Python 3.

```sh
npm run check
npm run build
python3 -m http.server 8171 --directory www
```

Open http://localhost:8171. The checks parse scripts, validate asset references and exercise combat motion, weapon handling and Orion’s idle behavior. For the optional UI test, install Playwright with H.264-capable Chromium and run `node qa.cjs` while the server is running. Set CHROME_PATH to select a browser executable.

The public build maps the 4.1 weapon and special effects to the existing CC0 contact bank. The signed playtest uses its own embedded mix.

### Android

The signed playtest uses package `com.ren.ironstreets.neon440`, version code 442. Updating a 4.4.0 or 4.4.1 installation requires the same signing certificate. The native WebView shell is compiled in shell.zip. This repository includes its game code and packaging scripts. Signing credentials stay offline. The optional Capacitor debug workflow uses a separate application ID.

## Optional: restore the preview’s Cozy combat mix locally

The public checkout does not contain Spaceyyy’s reusable audio clips. It uses the game’s existing fallback effects where available. The title theme, recorded voices, music, ambience, and 3.4.6 vehicle and street impact recordings remain included. To restore the preview’s Cozy layers in a local game build:

1. Download and extract the WAV packs from [Cozy Combat & Impacts](https://hiimspaceyyy.itch.io/cozy-combat-sfx) and [Cozy Vehicles & Garage](https://hiimspaceyyy.itch.io/cozy-vehicles-sfx) into separate directories **outside** this checkout.
2. With FFmpeg (including `libopus`), Python, NumPy and SciPy installed, run:

   ```sh
   python scripts/mix-cozy-audio.py /path/to/cozy-combat /path/to/cozy-vehicles
   npm run build
   ```

Serve `www/` for this version. This builds the same mix recipe locally; the encoded bytes may vary with FFmpeg. Do not commit the downloaded packs, generated clips, or a `www/` folder containing them.

## Credits

See [music](music/CREDITS.md), [ambience](ambience/CREDITS.md), [combat and vehicles](foley/CONTACT-RIDES346-CREDITS.md), and the other credited sound packs in `foley/`. Third-party assets retain their individual licenses; the repository does not relicense them.


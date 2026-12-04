# Iron Streets

A Manila-set arcade beat ’em up with a '90s feel. Fight as Ren through 16 stages, from the downtown streets to the Chairman's office, to take the city back.

## 3.4.6 Morato Polish Test

Stage 4 takes inspiration from the Tomas Morato–Timog nightlife strip. This build also brings clearer weapon and prop audio, layered venue ambience, more subtle camera motion, animated market vendors, dramatic boss defeats, a refreshed HUD and new vehicle pickups. The story-image sequence is not part of this build.

## Build and test

Requires Node.js 20 or later.

```sh
npm run check
npm run build
python3 -m http.server --directory www 8080
```

Open `http://localhost:8080` and play from the title screen. The game assets are local; the browser game doesn't need third-party network access. For development, the Capacitor Android wrapper uses this same `www/` output. Its debug builds use a different application ID/signing setup from the privately signed Android preview.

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

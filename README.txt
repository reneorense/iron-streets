Iron Streets 4.4.2 — Neon Revival
Android playtest package com.ren.ironstreets.neon440, version code 442.
Use the 4.4.0 signing identity for an in-place update. See SIGNING.md.
Each launch and Reset Game independently picks one of the two intro and loop pairs in cinema. Tap to skip. Returning from a stage resumes the current title loop. Replay preserves saved progress and selected fighter.
The selector uses portraits from the title loops and in-game combat animation on tap.
Run npm run build first. For browser checks install Playwright and Chromium with H.264 support. Run python -m http.server 8171 -d www and in a separate terminal run node qa.cjs. Set CHROME_PATH for a custom Chromium executable. Screenshots are written to /tmp.
The Android WebView shell is supplied as compiled bytecode in shell.zip. No signing credentials are included.

Run node test442.cjs for combat checks. Run node compare442.cjs /path/to/441 output.png with @napi-rs/canvas installed for the diagnostic comparison. See AUDIT.md. Build defaults are 4.4.2 and 442.

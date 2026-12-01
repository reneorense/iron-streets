# Iron Streets — 2.8 Grounded Motion (development)

This branch preserves the tested 2.7 source as the input to a reproducible motion upgrade. The stable `main` branch is unchanged. The Android workflow generates the 2.8 HTML in the build workspace before packaging; the checked-in root index.html is the 2.7 baseline, not the 2.8 preview. 

For a local 2.8 browser build, install Python dependencies numpy 2.2.6, opencv-python-headless 4.12.0.88, Pillow 11.3.0 and run `python scripts/grounded-motion.py` in a disposable working copy. The script is idempotent for 2.8 and rejects other baselines.

21 articulated sprite sets / 252 frames. Walking and running use distance-based progression; the mounted biker retains its original vehicle pose. This is an experimental debug-signed APK; full gameplay and device testing pending.

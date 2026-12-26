# Iron Streets Android signing

The 4.4.0 release established com.ren.ironstreets.neon440 with version code 440.
Use the original RSA 3072 signing identity, alias iron-streets, certificate valid through 2036-12-17 UTC.
Certificate SHA-256
1ffba8cfa4a5c203a9c1de62fe7b0d5c254ce822f891e6f9fe1713dcb39f7bd5

Keep two encrypted backups of IronStreets440.p12 and store the recovery password separately in a password manager. No signing credentials belong in Git, game assets, releases, or source archives. The public PEM is for identification only. Plan certificate continuity well before expiration.

Use this build.py instead of the original test packager. Node.js 20+ and Python 3.10+ with cryptography 44+ is recommended. Set IRON_KEYSTORE to the absolute private path and enter the password when prompted. For automation set IRON_PASSWORD_FILE to a protected file outside this project. Never print the password. The script refuses other signing certificates.

    export IRON_KEYSTORE="$HOME/private/IronStreets440.p12"
    python build.py

For an update, increase the version code beyond every published code, change the release label in the game and test Android installation over the prior release. Example for a future update

    IRON_VERSION=4.4.3 IRON_VERSION_CODE=443 python build.py

The original 440 code is reserved for exact reproduction. The Android shell is included as compiled bytecode. This kit supersedes the signing instructions in the original game assets.

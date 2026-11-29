# Iron Streets 3.0 — Cinematic Edition (candidate)
Based on 2.9 build #5. The original 2.7 HTML is retained as source input; CI applies the 2.8 motion, 2.9 sound and 3.0 presentation generators in sequence. Music byte strings are checked unchanged by the final generator. Camera targets 1.18 exploration, 1.32 combat, 1.39 boss, 1.43 climax, with framing constraints and smooth release. Title poster is a composite of existing art, not a new high-resolution character model; native source resolution is unchanged. New higher-resolution gameplay art remains pending visual testing. Human vocal clips are nonverbal from a public-domain pack, not a bespoke Filipino voice actor. Footstep surface mapping is approximate by level theme, not tile-level. CI requires both verified asset archives; no silent fallback. Original 2.8 and 2.9 branches preserved. Android debug signing still pending.

## Audio credits
Kenney — Impact Sounds, CC0: https://kenney.nl/assets/impact-sounds
HaelDB — Male Grunt/Yelling sounds, CC0 option: https://opengameart.org/content/male-gruntyelling-sounds
CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/
Processed and mixed for Iron Streets. Source packs downloaded only at build time; bundled audio plays offline. Listening/voice selection and physical Android QA required.

### Build #6 correction
Direct archive download returned invalid ZIP content. Build now retrieves 30 individual Kenney Oggs and four original HaelDB vocalist-3 WAVs from pinned redistributions (receptron/mulmocast-media@f6c0179d049fdcebb3b682f7cf2fa15e5c624009; transitive-bullshit/ai-safety-doom@de99fce98d664c218944ec030859251f26c6bccf). Every file is checked against its Git blob SHA and byte size, then decoded before use. No unrelated assets from either repository are included. Only two original grunt takes and two yell takes are used for the hero. Third-party network access remains required for the build, not for gameplay.

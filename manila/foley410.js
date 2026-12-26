// Public game mix. Reuse the CC0 clips credited in foley/CONTACT-RIDES346-CREDITS.md.
// The contact bank loads later in index.html, before the audio engine reads Foley410.
window.Foley410 = {
  get f410_wood_hit() { return window.IRON_CONTACT_RIDES_346.bat_hit; },
  get f410_steel_hit() { return window.IRON_CONTACT_RIDES_346.pipe_hit; },
  get f410_glass_hit() { return window.IRON_CONTACT_RIDES_346.metal_break; },
  get f410_edge_hit() { return window.IRON_CONTACT_RIDES_346.katana_hit; }
};
for (const cue of ['wood_air', 'steel_air', 'glass_air', 'edge_air', 'ignite', 'flare', 'orbit', 'nova']) {
  Object.defineProperty(window.Foley410, 'f410_' + cue, {
    enumerable: true,
    get: () => window.IRON_CONTACT_RIDES_346.katana_wind
  });
}

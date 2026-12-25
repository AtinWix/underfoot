# Underfoot: old maps under your feet

Atin's old-maps app for phones: walk on old maps of London, Hackney or wherever you are.

- Front page: https://atinwix.github.io/underfoot/
- App: https://atinwix.github.io/underfoot/app/

Moved out of `AtinWix/hackney-studio` (the Airbnb site and guest walks) in December 2026. The two are separate.

The Android app (APK) opened the old address, so it needs rebuilding for this one, signed with the same Underfoot key.
When changing the app, raise the version number at the top of `app/sw.js`.

`app/walk/` holds two parts of Hackney rebuilt in 3D from the 1890s Ordnance Survey map: `H` is one joined area from Broadway Market and Well Street up to Hackney Central and St John's churchyard (Duncan Square, Mare Street, Brenthouse Road, Hackney Central; its ground and old map come in two sheets, `-n` being the northern one), `F` is Falkirk Street. `app/walks.js` lists their lost streets for the map.
There, outlines and names come from the map; heights, doors, windows and shop signs are estimates.

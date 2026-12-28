# Underfoot: old maps under your feet

Atin's old-maps app for phones: walk on old maps of London, Hackney or wherever you are.

- Front page: https://atinwix.github.io/underfoot/
- App: https://atinwix.github.io/underfoot/app/

Moved out of `AtinWix/hackney-studio` (the Airbnb site and guest walks) in December 2026. The two are separate.

The Android app (APK) opened the old address, so it needs rebuilding for this one, signed with the same Underfoot key.
When changing the app, raise the version number at the top of `app/sw.js`.

`app/walk/` is one joined 3D map of London in the 1890s, from Highbury to the Thames and from Fleet Street to Bethnal Green, built from the Ordnance Survey map. Hackney (`E`, `H`, `N`, `S`, `W`) was traced by hand. Everything around it was laid out by computer and sits in `d/`, in columns of 256 m blocks that load as you move. `app/walks.js` lists its places and lost streets for the map.
Outlines and names come from the map; heights, doors, windows and shop signs are estimates. Building outlines for the computer-made part: Petitpierre and others, 2026, https://doi.org/10.5281/zenodo.21282700 (CC BY 4.0).

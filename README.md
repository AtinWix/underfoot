# Underfoot: old maps under your feet

Atin's old-maps app for phones: walk on old maps of London, Hackney or wherever you are.

- Front page: https://atinwix.github.io/underfoot/
- App: https://atinwix.github.io/underfoot/app/

Moved out of `AtinWix/hackney-studio` (the Airbnb site and guest walks) in December 2026. The two are separate.

The Android app (APK) opened the old address, so it needs rebuilding for this one, signed with the same Underfoot key.
When changing the app, raise the version number at the top of `app/sw.js`.

`app/walk/` is one joined 3D map of London in the 1890s, from Highbury to the Thames and from Fleet Street to Bethnal Green, built from the Ordnance Survey map. Hackney (`E`, `H`, `N`, `S`, `W`) was traced by hand. Everything around it was laid out by computer and sits in `d/`, in columns of 256 m blocks that load as you move. `app/walks.js` lists its places and lost streets for the map.
Outlines and names come from the map; heights, doors, windows and shop signs are estimates. Building outlines for the computer-made part: Petitpierre and others, 2026, https://doi.org/10.5281/zenodo.21282700 (CC BY 4.0).

`app/time/` is the time slider: the same seven places on every old map from 1746 to today, one picture a year in `m/` (2048 pixels wide, or the place's own `s`). The 1746 and 1830 maps were bent by hand to line up with the later ones, and missing pieces are filled in from another year (the page says where). To add a place, add its pictures, its entry in `P` in `time/index.html`, and its position in `THROUGH_TIME` in `app.js`. `#shoreditch` and so on open one place.

`app/stories/` holds the local stories. `streets.json` has the line of each street and which file its stories are in. Street lines: Overture Maps, from OpenStreetMap (ODbL). A story goes on the street where it happened, never where a witness lived, and the whole street is marked because the records rarely give the exact spot.

`app/placedata.js` lists the lost buildings and `app/places.js` shows them. Each spot was checked against the old map named in `show`, so check any new one the same way. Pictures load from Wikimedia Commons, with their credit.

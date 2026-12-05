# Map: Achraf Academy (Casablanca)

**v2 (`AchrafMap3D`, current):** satellite imagery (Esri World Imagery), globe at the start, dive to Casablanca, 3D buildings rising as the camera tilts, blue light beam and pulse ring at the academy, blue 3D card. 13 s.
Stages: Casablanca outline → Moulay Rachid outline → Bd Cdt Driss El Harti highlighted → Faculté des Sciences Ben M'Sik in 3D → the academy. Boundaries in `src/geo/` (OpenStreetMap via Nominatim); the boulevard comes from the map's street-name layer. `npm run render:3d`.
Colors from the academy logo (photo on Google Maps): navy `#37435B`, yellow `#F7CE76`, white. Set in `BRAND`, `src/AchrafMap3D.tsx`.

**v1 (`AchrafMap`):** flat dark map, yellow pin.

Vertical map animation (1080×1920, 30 fps, 7 s): Morocco → Casablanca → the academy, then a yellow pin and the name card.
Location from the Google Maps link: 33°33'53.6"N 7°32'41.1"W.

## Render

```bash
cd comp
npm i
NODE_USE_ENV_PROXY=1 node tile-relay.mjs &   # Remotion's Chrome bypasses the proxy; map requests go through this relay
npm run render                              # out/achraf-map.mp4
```

- Map: MapLibre with the OpenFreeMap "dark" style; map labels in Latin script only.
- Timing in `src/AchrafMap.tsx`: `ZOOM_START`/`ZOOM_END` (zoom), `PIN_AT` (pin drops), `CARD_AT` (name card).
- WebGL: `--gl=swangle` (`angle` has no WebGL2 in the cloud container).

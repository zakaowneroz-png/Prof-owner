# Map: Achraf Academy (Casablanca)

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

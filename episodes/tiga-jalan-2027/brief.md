# Visual brief — tiga-jalan-2027

- **Framework**: Remotion, real 3D throughout, the flying camera of `src/three/flight.tsx`.
- **Visual subject**: the price itself, as a rollercoaster. No person or institution is central; the story is three real price paths, so the data is the set.
- **Visual concept**: the rails *are* Bitcoin's daily closes (height = price, log scale). A sea of clouds lies at the 1 January 2027 starting price: above it is sunshine, under it a storm over a dark sea. One look tells you whether you are up or down.
- **Different from undur-undur and dua-sentuhan**: bright blue sky and white cloud instead of warm desert or wet night; steel, speed and drops instead of macro nature; a toy rider and a gold coin instead of an insect; brand blue carries the whole set.
- **Hero moves**: over the edge and through the clouds to the sea (0–3 s); up the 2019 climb to the summit (5–8 s); the three victims, one on each road (37–41 s).
- **Opening**: motion graphics first; the car is already tipping over the edge at frame 0. The last frame is the first frame again, so it loops.

## What is real and what is staged
- Rails: real closes (`evidence/scene-data.json`), lightly smoothed so a car can ride them. x is the day of the year, stretched at the start (t^0,62) so January can be seen. The one-day low of 14 January is opened into a bowl the car fits in; its floor stays at the real close.
- The price tag on the car always shows the real close for that day, times the 2026 close. It is labelled "simulasi" on every frame.
- The rider, the one who jumps, the one with the sunglasses and the one who waits are staged figures, not data.

## Stage 3 build (1 Jan 2027)
- Files: `src/episodes/tiga-jalan-2027/` (`track.ts` rails from the data, `air.tsx` clouds, sky, sea, rain and light, `Cart.tsx` car and figures, `Props.tsx` rails, gates and platform, `World.tsx` cameras, `Overlay.tsx` type and price tags).
- `src/three/flight.tsx` gained an optional `keep`: what rides with the camera stays sharp while the world blurs past. Off by default, so older films render the same.
- Stills on ESTIMATED timing in `previews/tiga-jalan-2027/` (not in git), plus a silent half-size clip of the first 9,3 s.

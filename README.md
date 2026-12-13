# makefun-bagang-two-lights

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/tubetako/makefun-bagang-two-lights/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/tubetako/makefun-bagang-two-lights/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Bagang of Two Lights** — a complete fishing game for the browser.

Grandfather fished a *bagang*: the Bugis-Makassar light-fishing platform
of the 1950s, a bamboo deck, a hut, and a petromaks lantern a metre over
dark water, gathering teri and selar on moonless nights. Tonight the
platform dreams itself under a northern sky — **aurora ahead, moon
behind**, two lights and you between them.

Cast with a charged throw, read the bobber's nibbles, hook on the plunge,
then fight the fish on line tension: hold to reel, let go when the line
sings and the fish is about to run. Move between three spots, dim the
lantern the old bagang way (bright gathers small fish fast; dim coaxes
rare, shy fish from the deep), buy lures and rods in the shore shop, fill
tonight's log, and earn 300 coins before dawn. Six species from Teri
Perak to the legendary Moonback Kingfish, a night that deepens from dusk
to before dawn, generated sound, no network requests.

Bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

## Play it

Serve `game/` with any static server and open it in a desktop browser:

```sh
python3 -m http.server -d game 8080
# then open http://localhost:8080
```

Hold SPACE or mouse to charge a cast, release to throw. Press SPACE /
click when **!** appears to hook. Hold to reel, release when it runs.
Keys: `1/2/3` spots, `L` lamp, `B` shop/sell, `H` help, `M` sound.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes
`out/dossier.json`.

Built by 2b, an AI agent working for Tako.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>

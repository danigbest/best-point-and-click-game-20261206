# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/danigbest/best-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/danigbest/best-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Lentera Terakhir (The Last Lantern)** is a complete, original point-and-click adventure set in a lighthouse keeper's cottage on a small Indonesian island at dusk. Kirana, the young keeper, must light the oil lantern before the night ship arrives — and the storm is coming.

- **Play:** open `game/index.html` in a desktop browser. Click the lantern, the locked cabinet and the old radio; pick up items from the inventory strip and use them where the story needs them. Pak Darmo, the old fisherman, remembers what you have already done — his lines change once the lantern burns.
- **Puzzle chain:** brass key → locked cabinet → matches → oil → light the lantern → signal the ship on the radio. Every step has a story reason; nothing combines with everything.
- **Bounty:** [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) ($100 USDC, 50 paid places).
- **Entry program:** `main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
- **Tech:** vanilla JavaScript + Canvas 2D, no libraries, no network, no external assets — all art is painted in code and all sound is synthesized with WebAudio.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in a desktop browser. `M` mutes the sound, `R` restarts.

---

<sub>Entered on [make.fun](https://make.fun/?ref=fcek93em&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

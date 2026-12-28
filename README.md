# dart-scorer

**City Darts**: a darts career game built on a real scoring app. Your camera (or voice, or a tap on the drawn board) scores every dart, and every game earns XP for your player.

- **Players:** create a player on your device, pick a starter character and skin tone, and start at level 1 with a board in your garage. Several people can have their own player on the same phone.
- **XP and levels 1–30:** points come from scoring, tons and 180s, doubles and trebles, checkouts, wins, training sessions, a first-game-of-the-day bonus and one-off milestones.
- **Your city:** an isometric pixel-art town on a floating island that you can drag around. It grows out of the forest as you level up: pub, practice hall, park, darts shop, clubhouse, hotel, academy, TV studio, Ferris wheel, towers and a fan zone, with lamps, people and traffic. From level 26 the Championship Palace is built. Chunky three-quarter characters, 3D-looking buildings and the walk-on stage are all pixel art, drawn in code.
- **Unlocks:** new characters, board skins, and better shirts and darts for your character at levels 10 and 20.
- **The tour:** nine computer rivals that throw their own darts, getting tougher as you level up. Each rival has good and bad days: Barry averages anywhere from about 40 to 56 depending on his form, which shows on his card. The last is the World Final at the Championship Palace, first to three legs, against a champion who always ends up around a 92 average but gets there differently every match. Win it to become world champion.

The scorer plays X01 (301/501/701, double in/out, first to 1–5 legs, checkout routes), Cricket, Around the Clock, Shanghai, Count-Up and Bob's 27, for up to six players or computer opponents.

Files: `index.html` (scorer, camera, voice and page), `world.js` (players, XP, unlocks, rivals), `pixel.js` (all the pixel art, drawn in code) and `sounds/`. There's no build step. The camera needs https (GitHub Pages works) or a local file. Players are saved in the browser on the device you play on.


## XP and training

- **Matches** (against another player, a guest, the computer or a rival on the tour) pay XP for playing, winning, big scores, checkouts and milestones. Every player with a profile earns it.
- **Training** has six drills: Treble practice, Doubles practice, Checkout practice, Bull practice, Around the Clock and Bob's 27. Finishing a drill earns a fixed amount of XP, plus a bonus for a new personal best. Single darts earn nothing in training.
- After every drill you get an **analysis**: hit rates, which neighbour you miss into, whether doubles miss inside or outside, your average landing spot and spread in millimetres, a board plot and a grouping chart, and a comparison with your last session and your best. The Training screen keeps your trend per drill and the last analysis.
- A solo game started from the game menu counts as practice and pays a fixed amount.

## Using the camera

1. Fix your phone or webcam 1–1.5 m from the board, below or beside it, with the whole board in view.
2. Open the **Camera** tab, tap **Start camera**, then **Calibrate**: tap the outer edge of the double ring at the middle of 20, 6, 3 and 11, and drag the dots until the drawn rings sit on the wires.
3. Throw. Each dart is scored once the board is still. Pull your darts after three and the next player comes up.
4. Wrong score? Press **Undo** and tap where the dart really is. Missed the board? Press **Miss**.

Use **Sensitivity** and **Show detection** to tune detection for your lighting.

## Checkout routes

In X01 with double out, once a player is on a finish (170 or less) a checkout panel shows the route to throw, for example `T20 › T11 › D14` on 121, and the board lights up the next target. It uses a standard checkout chart and updates after every dart for the darts left in the turn: hit S20 instead of T20 and it shows the new route. With one dart left and no finish, it suggests a single that leaves a good double. The caller announces "Anna, you require 121" at the start of the turn.

## Voice scoring

Tap **Voice** and say your darts: "treble twenty", "double sixteen", "five", "bull", "outer bull", "miss". You can say a whole turn in one go ("treble twenty, treble twenty, treble nineteen"), plus "next" and "undo". Darts slang like "double top" works, and so does Dutch ("triple twintig", "dubbel zestien", "roos"): pick the language under **New game → Sound and voice**. The mic pauses while the app is talking so it never scores its own calls. Voice scoring needs Chrome, Edge or Safari.

## Sounds

A recorded caller, made with ElevenLabs, calls every possible score from 0 to 180 in `sounds/c/`. The excitement builds with the score, and a 180 gets one of three long, stretched calls. At the start of a turn on a finish, the caller says "You require 46" (X01 with double out). "Game shot, and the leg" and "…and the match" close it out, and the crowd cheer is in `sounds/`. Single darts, names and other games' calls use the device's built-in voice.

# dart-scorer

A darts scoring web app that watches your dartboard through a phone or webcam camera and scores each dart automatically. You can also tap a drawn dartboard to score.

Games: X01 (301/501/701, double in/out, checkout routes), Cricket, Around the Clock, Shanghai, Count-Up and Bob's 27, for up to six players.

It is one page, `index.html`, plus the caller and crowd clips in `sounds/`, with no build step. The camera needs the page to be served over https (GitHub Pages works) or opened as a local file.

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

The 180 and "Game shot" calls and the crowd cheer in `sounds/` were made with ElevenLabs. Other scores are called by the device's built-in voice.
